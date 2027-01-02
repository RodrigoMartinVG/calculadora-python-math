"""Ejecuta los códigos del tour y comprueba que dan lo que dicen, y que cada página es corta."""

import ast
import contextlib
import io
import re
import sys
import tempfile
from pathlib import Path

import pytest

from algoritmos import etapa_1

RAIZ = Path(__file__).parent.parent
ARCHIVOS = sorted((RAIZ / "tour").glob("*.md"), key=lambda ruta: int(ruta.name.split("-")[0]))


BUCLES = (ast.For, ast.While)
D6 = range(1, 7)  # un dado
CLASES = ("adivina", "cambia", "ordena", "sigue", "escribe")


def trozo(texto, clase):
    hallado = re.search(rf"^```{clase}\n(.*?)\n```$", texto, re.M | re.S)
    return hallado and hallado[1]


def campos(texto):
    return dict(linea.split(": ", 1) for linea in texto.splitlines())


def leer_tarea(cuerpo):
    casos = (trozo(cuerpo, "casos") or "").replace(" | ", "\n")
    return {
        **{clase: trozo(cuerpo, clase) for clase in ("python", "salida", "solucion", "lineas")},
        **{clase: campos(trozo(cuerpo, clase) or "") for clase in CLASES},
        "archivos": dict(re.findall(r"^```archivo (\S+)\n(.*?)^```$", cuerpo, re.M | re.S)),
        "casos": re.findall(r"^(.+) => (.+(?:\n(?!.* => ).+)*)", casos, re.M),
        "tabla": [fila.split(" | ") for fila in (trozo(cuerpo, "tabla") or "").splitlines()],
    }


def leer_pagina(texto):
    """Una página es también su primera tarea. Las demás van en «otras»."""
    titulo, _, resto = texto.partition("\n")
    datos, _, cuerpo = resto.strip().partition("\n\n")
    cuerpo, *otras = re.split(r"^### (\d)$", cuerpo, flags=re.M)
    pagina = {
        "titulo": titulo,
        **campos(datos),
        "texto": re.sub(r"^```.*?^```$", "", cuerpo, flags=re.M | re.S).strip(),
        **leer_tarea(cuerpo),
    }
    pagina["otras"] = []
    for numero, suyo in zip(otras[::2], otras[1::2], strict=True):
        tarea = leer_tarea(suyo)
        if not tarea["python"]:  # parte del código de la página
            tarea |= {clase: pagina[clase] for clase in ("python", "salida", "archivos")}
        sobra = re.sub(r"^```.*?^```$", "", suyo, flags=re.M | re.S).strip()
        pagina["otras"].append({**tarea, "id": f"{pagina['id']}/{numero}", "sobra": sobra})
    return pagina


def leer(archivo):
    """Un bloque se lee como una página que lleva otras dentro."""
    cabecera, *paginas = re.split(r"^## ", archivo.read_text(), flags=re.M)
    suyo = leer_pagina(cabecera.removeprefix("# "))
    return {**suyo, "paginas": [leer_pagina(pagina) for pagina in paginas]}


BLOQUES = [leer(archivo) for archivo in ARCHIVOS]
PAGINAS = [pagina for bloque in BLOQUES for pagina in bloque["paginas"]]
TAREAS = [tarea for pagina in PAGINAS for tarea in (pagina, *pagina["otras"])]
# Las páginas sueltas no construyen ningún programa.
CON_PROGRAMA = [bloque for bloque in BLOQUES if "programa" in bloque]
por_bloque = pytest.mark.parametrize("bloque", CON_PROGRAMA, ids=lambda bloque: bloque["titulo"])
por_pagina = pytest.mark.parametrize("pagina", PAGINAS, ids=lambda pagina: pagina["id"])
por_tarea = pytest.mark.parametrize("tarea", TAREAS, ids=lambda tarea: tarea["id"])


class NoAcaba(BaseException):
    """Ha dado demasiados pasos. No es un `Exception`, para que un `except` no se lo quede."""


@contextlib.contextmanager
def carpeta_con(archivos):
    """Una carpeta nueva con esos archivos, donde también se busca lo que se importa."""
    with tempfile.TemporaryDirectory() as carpeta, contextlib.chdir(carpeta):
        for nombre, contenido in archivos.items():
            Path(nombre).write_text(contenido)
        sys.path.insert(0, carpeta)
        try:
            yield
        finally:
            sys.path.remove(carpeta)
            for nombre in archivos:
                sys.modules.pop(nombre.removesuffix(".py"), None)


def ejecutar(codigo, archivos=(), pasos=None):
    """Lo que enseña un programa y, si falla, lo que dice Python."""
    salida = io.StringIO()
    dados = 0

    def contar(*_):
        nonlocal dados
        dados += 1
        if dados > pasos:
            raise NoAcaba
        return contar

    with carpeta_con(dict(archivos)), contextlib.redirect_stdout(salida):
        try:
            if pasos:
                sys.settrace(contar)
            exec(codigo, {"__name__": "__main__"})
        except Exception as error:
            print(f"{type(error).__name__}: {error}")
        finally:
            if pasos:
                sys.settrace(None)
    return salida.getvalue().rstrip("\n")


def lleva(codigo, algo):
    """Como en src/lib/tour/tour.ts: una palabra suelta, no un trozo de otra."""
    return re.search(rf"(?<!\w){re.escape(algo)}(?!\w)", codigo)


def coincide(salida, da):
    """Como en src/lib/tour/tour.ts: `2` y `2.0` son lo mismo."""
    numero = re.compile(r"-?\d+(\.\d+)?")
    suyas, buenas = salida.split("\n"), da.split("\n")
    return len(suyas) == len(buenas) and all(
        suya == buena
        or (numero.fullmatch(suya) and numero.fullmatch(buena) and float(suya) == float(buena))
        for suya, buena in zip(suyas, buenas, strict=True)
    )


def vale(codigo, tarea):
    if tarea["casos"]:
        return all(va_bien(codigo, *caso, tarea["archivos"]) for caso in tarea["casos"])
    pide = tarea["cambia"] or tarea["ordena"]
    return (
        coincide(ejecutar(codigo, tarea["archivos"]), pide["da"].replace(" | ", "\n"))
        and ("con" not in pide or lleva(codigo, pide["con"]))
        and ("sin" not in pide or not lleva(codigo, pide["sin"]))
    )


def por_vueltas(codigo, columnas, archivos, mira=None):
    """Lo que vale cada columna al acabar cada vuelta del primer bucle.

    O, si se dice, cada vez que se ha hecho la línea `mira`.
    """
    suyo = next(nodo for nodo in ast.walk(ast.parse(codigo)) if isinstance(nodo, BUCLES))
    bucle, ultima = suyo.lineno, suyo.end_lineno
    donde = mira or bucle
    vistas, pendientes = [], {}

    def apuntar(marco):
        fila = []
        for columna in columnas:
            if columna == "vuelta":
                fila.append(str(len(vistas) + 1))
                continue
            try:
                fila.append(repr(eval(columna, marco.f_globals, dict(marco.f_locals))))
            except NameError:
                fila.append("")
        vistas.append(fila)

    def mirar(marco, evento, _):
        if marco.f_code.co_filename != "<tour>":
            return None
        # En la línea del bucle, la primera vez todavía no ha dado ninguna vuelta. Y un `return`
        # de dentro acaba la suya.
        if evento in ("line", "return") and pendientes.pop(marco, False):
            dentro = evento == "return" and bucle < marco.f_lineno <= ultima
            if mira or dentro or marco.f_lineno == bucle:
                apuntar(marco)
            elif evento == "line":
                pendientes[marco] = True
        if evento == "line" and marco.f_lineno == donde:
            pendientes[marco] = True
        return mirar

    with carpeta_con(dict(archivos)), contextlib.redirect_stdout(io.StringIO()):
        sys.settrace(mirar)
        try:
            exec(compile(codigo, "<tour>", "exec"), {"__name__": "__main__"})
        finally:
            sys.settrace(None)
    return vistas


def va_bien(codigo, con, da, archivos):
    """Como en src/lib/tour/tour.ts: se cambia una línea, o se llama a la función."""
    nombre = re.match(r"(\w+) = ", con)
    if nombre:
        linea = rf"^{nombre[1]}\s*=(?!=).*$"
        codigo, cambiadas = re.subn(linea, lambda _: con, codigo, count=1, flags=re.M)
        return cambiadas and coincide(ejecutar(codigo, archivos), da)
    lineas = ejecutar(f"{codigo}\nprint({con})", archivos).split("\n")
    return coincide("\n".join(lineas[-len(da.split("\n")) :]), da)


@por_bloque
def test_el_programa_del_bloque_da_lo_que_dice(bloque):
    assert ejecutar(bloque["python"], bloque["archivos"]) == bloque["salida"]


@por_bloque
def test_un_bloque_es_corto_y_acaba_en_la_pagina_en_blanco(bloque):
    assert 6 <= len(bloque["paginas"]) <= 10
    *antes, ultima = bloque["paginas"]
    assert ultima["escribe"] and ultima["titulo"].startswith("Desde cero: ")
    assert not any(pagina["escribe"] for pagina in antes)


@por_tarea
def test_el_codigo_da_lo_que_dice(tarea):
    if tarea["salida"]:
        assert ejecutar(tarea["python"], tarea["archivos"]) == tarea["salida"]
    elif tarea["escribe"]:
        assert ejecutar(tarea["python"], tarea["archivos"]) == ""
    elif not tarea["ordena"]:
        with pytest.raises(NoAcaba):
            ejecutar(tarea["python"], pasos=100_000)


@por_tarea
def test_lo_que_se_pide_se_puede_hacer_y_no_viene_hecho(tarea):
    assert sum(bool(tarea[clase]) for clase in CLASES) == 1
    if tarea["adivina"]:
        opciones = tarea["adivina"]["opciones"].split(" | ")
        assert len(set(opciones)) == len(opciones) == 3
        assert tarea["salida"].split("\n")[-1] in opciones
    elif tarea["escribe"]:
        assert len(tarea["casos"]) >= 3
        casos = [(*caso, tarea["archivos"]) for caso in tarea["casos"]]
        assert all(va_bien(tarea["solucion"], *caso) for caso in casos)
        assert not any(va_bien(tarea["python"], *caso) for caso in casos)
        # La primera prueba es la que trae el código.
        assert tarea["casos"][0][0] in tarea["python"]
    elif tarea["ordena"]:
        suyas = [linea for linea in tarea["solucion"].splitlines() if linea]
        lineas = tarea["lineas"].splitlines()
        assert vale("\n".join(suyas), tarea)
        assert not vale(tarea["lineas"], tarea)
        # Están todas, y una más.
        assert all(lineas.count(una) >= suyas.count(una) for una in suyas)
        assert len(lineas) == len(suyas) + 1
        assert 4 <= len(lineas) <= 9
        # No vale con quitar una: hay que mover al menos dos.
        assert not any(
            vale("\n".join(lineas[:i] + lineas[i + 1 :]), tarea) for i in range(len(lineas))
        )
    elif tarea["sigue"]:
        columnas, *filas = tarea["tabla"]
        mira = tarea["sigue"].get("mira")
        vistas = por_vueltas(tarea["python"], columnas, tarea["archivos"], mira and int(mira))
        assert [[casilla.strip("¿?") for casilla in fila] for fila in filas] == vistas
        faltan = [casilla for fila in filas for casilla in fila if casilla.startswith("¿")]
        assert 2 <= len(faltan) <= 9
        # Más filas no caben al lado del código.
        assert 2 <= len(filas) <= 6
        assert not any(casilla.startswith("¿") for casilla in filas[0][:1])
    else:
        assert vale(tarea["solucion"], tarea)
        assert not tarea["salida"] or not vale(tarea["python"], tarea)


@por_pagina
def test_las_tareas_van_de_menos_a_mas(pagina):
    """Una o tres: reconocerlo, ver cómo encaja y escribirlo."""
    otras = pagina["otras"]
    assert [tarea["id"][-2:] for tarea in otras] in ([], ["/2", "/3"])
    assert not any(tarea["sobra"] for tarea in otras), "una tarea no explica nada nuevo"
    if otras:
        assert pagina["adivina"] or pagina["cambia"]
        assert not otras[0]["adivina"] and not otras[0]["escribe"]
        assert otras[1]["escribe"]


@por_pagina
def test_cada_pagina_es_corta(pagina):
    palabras = len(f"{pagina['idea']} {pagina['texto']}".split())
    assert 40 <= palabras <= 100, palabras


@por_tarea
def test_cada_codigo_cabe_en_su_sitio(tarea):
    assert len([linea for linea in tarea["python"].splitlines() if linea]) <= 12
    # Más largas no caben en el editor, y habría que desplazarlo.
    assert max(map(len, tarea["python"].splitlines())) <= 52
    assert max(map(len, (tarea["solucion"] or "").splitlines()), default=0) <= 56
    assert max(map(len, (tarea["lineas"] or "").splitlines()), default=0) <= 48
    pide = next(tarea[clase]["pide"] for clase in CLASES if tarea[clase])
    assert len(pide.split()) <= 48, "lo que se pide tiene que leerse de un vistazo"


@por_bloque
def test_el_programa_del_bloque_cabe_en_su_sitio(bloque):
    assert max(map(len, bloque["python"].splitlines())) <= 56


def de(nombre, clase):
    return next(una for una in TAREAS if una["id"] == nombre)[clase]


def se_acepta(nombre, codigo):
    tarea = next(una for una in TAREAS if una["id"] == nombre)
    return vale(codigo, tarea)


@pytest.mark.parametrize(
    "pagina, viejo, nuevo",
    [
        ("horas", "segundos = 4000", "segundos=4000"),
        ("sube-y-baja", "pasos = pasos + 1", "pasos += 1"),
        ("sube-y-baja", "n = 6", "n  =  6"),
        ("mediana", "return v[mitad]", "return v[mitad] / 1"),
        ("linea-a-linea", "print(sum(notas) / len(notas))", "print(8)"),
        ("iguales", "return self", "if 1 != 1:\n            return True\n        return self"),
    ],
)
def test_otra_manera_tambien_vale(pagina, viejo, nuevo):
    solucion = de(pagina, "solucion")
    assert viejo in solucion
    assert se_acepta(pagina, solucion.replace(viejo, nuevo))


@pytest.mark.parametrize(
    "pagina, codigo",
    [
        ("horas", 'segundos = 4000\nprint("1 h, 6 min y 40 s")'),
        ("horas", 'print("1 h, 6 min y 40 s")'),
        ("casos", 'ahorro = 180\nprint("Falta poco")'),
        ("acumular", "print(1683)"),
        ("intentarlo", de("intentarlo", "solucion").replace("except ValueError", "except")),
        ("iguales", de("iguales", "solucion").replace("self.segundos == otra.segundos", "True")),
    ],
)
def test_escribir_la_respuesta_no_vale(pagina, codigo):
    assert not se_acepta(pagina, codigo)


def test_las_sueltas_son_diez_como_mucho():
    sueltas = [bloque for bloque in BLOQUES if bloque not in CON_PROGRAMA]
    assert [bloque["titulo"] for bloque in sueltas] == [BLOQUES[-1]["titulo"]]
    assert len(sueltas[0]["paginas"]) <= 10
    assert not any(pagina["escribe"] for pagina in sueltas[0]["paginas"])


def test_las_direcciones_no_se_repiten():
    ids = [pagina["id"] for pagina in PAGINAS]
    assert len({*ids}) == len(ids)
    assert "hasta-aqui" not in ids  # es la pantalla del final


def test_los_documentos_dicen_lo_mismo():
    """La hoja de ruta cuenta las páginas, y docs/tour.md, qué es cada bloque."""
    hoja = (RAIZ / "hoja-de-ruta-tour.md").read_text()
    diseño = (RAIZ / "docs" / "tour.md").read_text()
    for bloque in BLOQUES:
        programa = bloque.get("programa", "Ninguno: cada página va por su cuenta")
        fila = f"{bloque['titulo']} | {bloque['pregunta']} | {programa} |"
        assert fila.lower() in diseño.lower()
        suyas = re.search(rf"^\| \*\*\d+\. {bloque['titulo']}\*\* \| (.+) \|$", hoja, re.M)[1]
        assert len(suyas.split(" · ")) == len(bloque["paginas"]), bloque["titulo"]
    assert f"Son {len(PAGINAS)} páginas en {len(BLOQUES)} bloques" in hoja


def test_la_primera_ficha_se_lee_con_lo_de_la_primera_parte():
    """Lo promete la pantalla del final: seis líneas, y todas se saben leer."""
    fuente = Path(etapa_1.__file__).read_text()
    codigo = re.search(r"^def mcd.*?(?=\n\n\n)", fuente, re.M | re.S)[0]
    assert len(codigo.splitlines()) == 6
    primera = [archivo for archivo in ARCHIVOS if "\nparte: Empezar\n" in archivo.read_text()]
    visto = "".join(archivo.read_text() for archivo in primera)
    signos = re.findall(r"!=|[%=+*<>/-]+|\b(?:def|while|return|for|if|import|in)\b", codigo)
    assert {"while", "!=", "%"} <= {*signos}
    for signo in signos:
        assert f"`{signo}`" in visto, signo


# Lo que afirman los textos y no sale en los códigos.
@pytest.mark.parametrize(
    "codigo, da",
    [
        ("print(2 ** 3)", "8"),
        ("segundos = 500\nsegundos = segundos % 60\nprint(segundos // 60, segundos)", "0 20"),
        ('segundos = 500\nprint("{segundos // 60} min")', "{segundos // 60} min"),
        ("print(int('500') // 60, str(500) + '!')", "8 500!"),
        ("print(200 >= 200, 1 != 2, not True, True or False)", "True True False True"),
        ("print(list(range(1, 4)), list(range(3)))", "[1, 2, 3] [0, 1, 2]"),
        ("def nada():\n    pass\n\n\nprint(nada())", "None"),
        ("v = [3, 5]\nprint(v[2])", "IndexError: list index out of range"),
        ("print([1, 2].append(3))", "None"),
        ("print('lunes'[:3], '7,9,4'.split(','))", "lun ['7', '9', '4']"),
        ("v = [3, 1]\nw = v.copy()\nw.sort()\nprint(v, w, [3, 1][1:3])", "[3, 1] [1, 3] [1]"),
        ("d = {}\nprint(d.get('a', 0), d, list(zip([1, 2], [3])))", "0 {} [(1, 3)]"),
        ("a, b = 1, 2\na = b\nb = a\nprint(a, b)", "2 2"),
        ("total = 5\ntotal += 3\nprint(total)  # una nota", "8"),
        ("print('el' == \"el\")", "True"),
        ("class A:\n    pass\n\n\nprint(str(A()).split(' at ')[0])", "<__main__.A object"),
        (
            "class A:\n    def __repr__(self):\n        return 'r'\n\n\n"
            "class B(A):\n    def __str__(self):\n        return 's'\n\n\nprint(A(), B(), [B()])",
            "r s [r]",
        ),
        (
            "v = range(3)\nprint(sum(v), sum(v))\nv = (n for n in v)\nprint(sum(v), sum(v))",
            "3 3\n3 0",
        ),
        ("print(list(range(0, 20, 5)), round(8.333, 1), 2 + 2**3 * 2)", "[0, 5, 10, 15] 8.3 18"),
        ("linea = '1 2'\nlinea += ' 3'\nprint(linea)", "1 2 3"),
        ("hora = 9\nprint(hora == 9 or 21, 9 <= hora < 21, not True)", "True True False"),
        ("for n in range(1, 10, -1):\n    print(n)", ""),
        ("print({1, 2} & {2, 3}, {1, 2} | {2, 3}, {1, 2} - {2, 3})", "{2} {1, 2, 3} {1}"),
        ("veces = {'a': 1, 'b': 2}\nprint(max(veces, key=veces.get))", "b"),
        ("total = 0\nfor n in range(3, 100, 3):\n    total = total + n\nprint(total)", "1683"),
    ],
)
def test_lo_que_se_dice_de_pasada(codigo, da):
    assert ejecutar(codigo) == da


def test_los_casos_que_se_invita_a_probar():
    decidir = de("decidir", "solucion").replace("ahorro = 180", "ahorro = 250")
    assert ejecutar(decidir) == "Ya llega\nFin"
    # Después del de 100, el caso de 150 no se mira.
    tarde = de("casos", "python").replace(
        "else:", 'elif ahorro >= 150:\n    print("Falta poco")\nelse:'
    )
    assert ejecutar(tarde) == "Vas por la mitad"
    assert ejecutar(de("dentro", "python").replace("\ndoble(5)", "\ntotal = doble(5)")) == "10"
    assert ejecutar(de("por-defecto", "python") + "\nprint(cuantos(hasta=100))") == "4\n25"


def test_los_casos_que_se_invita_a_probar_con_datos():
    semana = de("recorrer", "solucion").replace("t < 20", "t <= 20")
    assert ejecutar(semana) == "18\n19\n20\n14"
    gato = de("no-esta", "solucion").replace('veces["perro"]', 'veces["gato"]')
    assert ejecutar(gato.replace('get("perro"', 'get("gato"')) == "{'el': 2, 'gato': 3}"
    # Con el nombre del fallo, se ve el de verdad.
    visto = ejecutar(de("se-lo-traga", "python").replace("except:", "except ValueError:"))
    assert visto.startswith("NameError: name 'totl' is not defined")
    # Con "w" se pierde lo que había.
    nuevo = de("archivo", "solucion").replace('"a"', '"w"')
    assert ejecutar(nuevo, de("archivo", "archivos")) == "['luis 5']"


def test_los_casos_que_se_invita_a_probar_con_funciones():
    # Sin `key` gana la última por orden alfabético.
    assert max(["uno", "tres", "dos"]) == "uno"
    # Sin recordar, son miles de billones de llamadas; recordando, una por número.
    fib = [0, 1]
    while len(fib) < 82:
        fib.append(fib[-1] + fib[-2])
    assert ejecutar(de("recordar", "solucion")) == str(fib[80])
    assert 10**15 < 2 * fib[81] - 1 < 10**18
    contada = de("recordar", "solucion").replace("def fib(n):", "def fib(n):\n    print(n)")
    assert len(ejecutar(contada).splitlines()) == 81 + 1
    # Guardados al crearla, los minutos se quedan atrás.
    guardados = de("parece-dato", "python").replace(
        "    @property\n    def minutos(self):\n        return self.segundos // 60",
        "        self.minutos = segundos // 60",
    )
    assert ejecutar(guardados) == "8"
    # `in` compara con `==`.
    en_lista = de("iguales", "solucion") + "\nprint(Duracion(5) in [Duracion(4), Duracion(5)])"
    assert ejecutar(en_lista) == "True\nFalse\nTrue"
    # La prueba que nadie llamaba sí encuentra el fallo.
    llamada = de("no-prueba-nada", "python").replace("\nprint(", "\ntest_media()\nprint(")
    assert ejecutar(llamada).startswith("AssertionError")


def test_los_casos_que_se_invita_a_probar_de_las_sueltas():
    assert f"{1234567:,}" == "1,234,567"
    assert (
        ejecutar(de("asterisco", "python").replace("*v, 1", "v, 1"))
        .split("\n")[-1]
        .startswith("TypeError")
    )
    assert "año".encode().decode("latin-1") == "aÃ±o"
    assert {len(emoji.encode()) for emoji in "✅🙂"} == {3, 4}
    # Con textos, la errata no se nota.
    assert ("pendiente" == "pendinte") is False


def test_los_casos_que_se_invita_a_probar_con_bucles():
    def enseña(nombre, viejo, nuevo):
        solucion = de(nombre, "solucion")
        assert viejo in solucion
        return ejecutar(solucion.replace(viejo, nuevo)).splitlines()

    assert enseña("mas-igual", "total = 1", "total = 0")[-1] == "4 0"
    assert sum(range(1, 11)) == 55 and sum(range(1, 101)) == 5050
    # Sin el `break` salen todos, y a la altura del `if` se acaba el primer día.
    assert enseña("salir", "        break", "") == ["13", "7"]
    assert enseña("salir/2", "        break", "    break") == [""][1:]
    # Todos contra todos, cada pareja dos veces y cada uno contra sí mismo.
    assert enseña("depende/2", "a + 1, 5", "1, 5")[-1] == "16"
    assert enseña("depende/3", "range(a, n + 1)", "range(1, n + 1)") == ["6"]
    assert enseña("dentro-de-otro/3", "meta = 7", "meta = 12") == ["1"]
    assert max(range(2, 13), key=lambda n: sum(a + b == n for a in D6 for b in D6)) == 7
    # El `total = 0` de dentro del todo no suma nada.
    dentro = de("no-vuelve-a-cero", "solucion").replace(
        "    total = 0\n    for columna in range(1, 4):\n",
        "    for columna in range(1, 4):\n        total = 0\n",
    )
    assert ejecutar(dentro).splitlines() == ["1 3", "2 6", "3 9"]
    # Fuera de los dos bucles solo se enseña el último renglón.
    assert enseña("primero-una", "    print(linea)", "print(linea)") == ["6: 1 2 3 6"]
    assert len(enseña("tabla-multiplicar", "n = 3", "n = 100")) == 100


def test_los_casos_que_se_invita_a_probar_con_preguntas():
    # Ninguna hora llega a 21 y a la vez no pasa de 9.
    assert not any(hora >= 21 and hora < 9 for hora in range(24))
    assert all(bool(n) for n in range(-5, 6) if n != 0) and not bool(0)
    bisiestos = [n for n in range(2000, 2400) if (n % 4 == 0 and n % 100) or n % 400 == 0]
    assert len(bisiestos) == 97  # tres menos que uno de cada cuatro


def test_el_numero_que_sube_y_baja():
    n, vistos = 6, []
    while n != 1:
        n = 3 * n + 1 if n % 2 else n // 2
        vistos.append(n)
    assert vistos == [3, 10, 5, 16, 8, 4, 2, 1]
    n, mayor = 27, 27
    while n != 1:
        n = 3 * n + 1 if n % 2 else n // 2
        mayor = max(mayor, n)
    assert mayor == 9232


def test_los_que_tienen_dos_divisores_son_los_primos():
    codigo = de("divisores", "solucion") + "\nprint([n for n in range(20) if divisores(n) == 2])"
    assert ejecutar(codigo).endswith("[2, 3, 5, 7, 11, 13, 17, 19]")


def cambiando(nombre, viejo, nuevo, archivos=()):
    """Lo que da la solución de una tarea con un trozo cambiado."""
    solucion = de(nombre, "solucion")
    assert viejo in solucion, nombre
    return ejecutar(solucion.replace(viejo, nuevo), archivos).splitlines()


def test_lo_que_se_dice_al_cambiar_una_lista():
    # Sin el `break`, con el mayor delante cae también el siguiente.
    sin_parar = de("cambiar-uno/3", "solucion").replace("        break\n", "")
    assert ejecutar(sin_parar.replace("[3, 8, 2, 9]", "[9, 3, 8]")) == "[0, 3, 0]"
    assert cambiando("meter-y-quitar/3", "veces = 2", "veces = 7") == ["[3, 4, 5, 1, 2]"]
    assert cambiando("meter-y-quitar/3", "veces = 2", "veces = 5") == ["[1, 2, 3, 4, 5]"]
    assert ejecutar('print(["ana"].index("ivo"))').startswith("ValueError")
    # Con otra lista, sin dos pares seguidos, habría salido bien.
    assert ejecutar(de("quitar-y-recorrer", "python")).splitlines()[-1] != "[5]"
    aparte = de("quitar-y-recorrer", "python").replace("[4, 4, 5, 6]", "[4, 5, 6, 7]")
    assert ejecutar(aparte).splitlines()[-1] == "[5, 7]"
    fuera = cambiando("funcion-cambia/3", "otra = v.copy()", "otra = v")
    assert fuera == ["[3, 2] [3, 2]"]
    assert ejecutar("a, b = (1, 2, 3)").startswith("ValueError: too many values to unpack")
    buscado = de("sin-respuesta", "solucion").replace("9], 8)", "9], 4)")
    assert "No está" not in ejecutar(buscado)
    assert "No está" in ejecutar(buscado.replace("if sitio is None", "if not sitio"))
    lleno = de("asiento", "solucion") + '\nprint(sentar(["ana"], "eva"))'
    assert ejecutar(lleno).splitlines()[-1] == "None"


def test_lo_que_se_dice_de_las_tablas():
    assert all(divmod(n, 3) == (n // 3, n % 3) and n // 3 * 3 + n % 3 == n for n in range(9))
    assert ejecutar(de("recorrer-tabla", "solucion")) == "5 4"
    traspuesta = (
        de("columna/3", "solucion")
        + "\nt = [[1, 2, 3], [4, 5, 6]]\nprint(columnas(columnas(t)) == t)"
    )
    assert ejecutar(traspuesta).splitlines()[-1] == "True"
    assert {f + c for f in range(8) for c in range(8) if f == 7 - c} == {7}
    # Una copia comparte las filas, y `deepcopy` no.
    copia = "from copy import deepcopy\nt = [[1]]\na, b = t.copy(), deepcopy(t)\nt[0][0] = 9\n"
    assert ejecutar(copia + "print(a, b)") == "[[9]] [[1]]"
    # Con `t.copy()`, preguntar no cambia el tablero. Sin ella, crece.
    veces = "\nprint(len(t))"
    assert ejecutar(de("quien-gana", "solucion") + veces).splitlines()[-1] == "3"
    sin_copia = de("quien-gana", "solucion").replace("t.copy()", "t") + veces
    assert ejecutar(sin_copia).splitlines()[-1] != "3"


def test_lo_que_se_dice_letra_a_letra():
    assert "cia" in "murcia" and "á" != "a"
    assert cambiando("recorrer-texto", "murcia", "murciá")[-1] == "á"
    assert ejecutar('print("ananas".count("a"), "python"[::2])') == "3 pto"
    assert ejecutar('print(int("021"), "hola".find("z"))') == "21 -1"
    assert ejecutar('hora = "9:45"\nprint(hora[-2:])') == "45"
    # Pegando detrás sale la palabra tal como era.
    assert cambiando("construir-texto/2", "letra + reves", "reves + letra") == ["roma"]
    assert sorted(["sol", "casa", "Zoe", "ana"]) == ["Zoe", "ana", "casa", "sol"]
    assert ord("a") == 97 and ord("z") - ord("a") + 1 == 26 and min(map(ord, "ñáéíóú")) > ord("z")
    assert ejecutar('print("" + ord("a"))').startswith("TypeError")
    abad = '\nprint(igual_al_reves("Dábale arroz a la zorra el abad"))'
    assert ejecutar(de("igual-al-reves", "solucion") + abad).splitlines()[-1] == "False"
    assert ejecutar(de("igual-al-reves", "solucion") + abad.replace("á", "a")).endswith("True")


def test_lo_que_se_dice_de_los_diccionarios_que_guardan_mas():
    larga = (
        'grupos = {}\nfor nombre in ["ana", "ivo", "alba"]:\n    if nombre[0] not in grupos:\n'
        "        grupos[nombre[0]] = []\n    grupos[nombre[0]].append(nombre)\nprint(grupos)"
    )
    assert se_acepta("lista-en-cada-clave", larga)
    assert cambiando(
        "lista-en-cada-clave/2", ".setdefault(len(p), []).append(p)", "[len(p)] = p"
    ) == ["{3: 'mar', 4: 'luna'}"]
    assert (
        ejecutar(de("se-crea-sola", "python").replace('grupos["z"]', 'grupos.get("z")'))
        == "None\n1"
    )
    assert type({p for p in "ab"}) is set and {p: 1 for p in "ab"} == {"a": 1, "b": 1}
    assert ejecutar(de("uno-dentro-de-otro", "python") + '\nminutos["mercado"]').endswith(
        "KeyError: 'mercado'"
    )
    # Cambiar el valor de una clave mientras se recorre sí se puede.
    assert ejecutar('d = {"a": 1}\nfor c in d:\n    d[c] = 2\nprint(d)') == "{'a': 2}"


def test_lo_que_se_dice_al_encontrar_y_contar():
    assert cambiando("cruzar", "ana - eva", "eva - ana")[-1] == "['viernes']"
    assert ejecutar("print({1, 2} & {2} == {2} & {1, 2}, {1} | {2} == {2} | {1})") == "True True"
    assert ejecutar('print({"pan": 2}[0])') == "KeyError: 0"


def test_lo_que_se_dice_de_las_que_se_llaman_a_si_mismas():
    # Del 1 pasa al -1 y se salta el 0.
    impar = de("llamarse", "solucion").replace("cuenta_atras(6)", "cuenta_atras(5)")
    assert "RecursionError" in ejecutar(impar)
    assert ejecutar(impar.replace("n == 0", "n <= 0")).splitlines() == ["5", "3", "1", "ya"]
    assert "RecursionError" in ejecutar(de("no-para", "solucion").replace("suma(4)", "suma(5000)"))
    assert sys.getrecursionlimit() >= 1000
    assert cambiando("usar-lo-que-devuelve", "return 1", "return 0") == ["0"]
    # La que sobra se olvida del primero, y da el último.
    assert cambiando("usar-lo-que-devuelve/2", "max(v[0], resto)", "resto") == ["2"]
    assert cambiando("cajas", "[40, [50]]", "[[40], [[50]]]") == ["150"]


def test_lo_que_se_dice_cuando_algo_no_sale():
    assert ejecutar(de("dos-criterios", "python")).splitlines() == ["7 eva", "7 ana", "9 ivo"]
    al_reves = cambiando(
        "dos-criterios", "key=lambda x: (-x[1], x[0])", "key=lambda x: (x[1], x[0]), reverse=True"
    )
    assert al_reves == ["9 ivo", "7 eva", "7 ana"]
    # El mayor, mirado vuelta a vuelta: en la última pierde el 9.
    assert por_vueltas(de("mirar-por-dentro", "python"), ["x", "m"], {}) == [
        ["3", "3"],
        ["9", "9"],
        ["5", "5"],
    ]
    assert ejecutar(
        de("funcion-dato/2", "solucion").replace("mas_tres, 10", "mas_tres(10), 10")
    ).startswith("TypeError: 'int' object is not callable")
    assert list(map(abs, [3, -4])) == [3, 4]


def test_lo_que_se_dice_de_las_familias():
    # `self.total += 1` crea uno propio; con una lista, `append` cambia la de todos.
    assert ejecutar(
        de("la-comparten", "python") + "\nprint(casa.figuras is patio.figuras)"
    ).endswith("True")
    assert cambiando("error-propio", 'print("Hay que comprar tela")', "print('no')") == ["no"]
    assert ejecutar('int("hola")').startswith("ValueError")
    con_nombre = cambiando(
        "error-propio",
        'except NoCabe:\n    print("Hay que comprar tela")',
        "except NoCabe as error:\n    print(error)",
    )
    assert con_nombre == ["faltan 2"]
    tambien = '\nprint("baño" in casa, list(casa), sorted(casa))'
    assert ejecutar(de("se-recorre", "solucion") + tambien).endswith(
        "True ['salón', 'baño'] ['baño', 'salón']"
    )
    largo = [linea for linea in de("hace-falta", "python").splitlines() if linea.strip()]
    corto = [linea for linea in de("hace-falta", "solucion").splitlines() if linea.strip()]
    assert (len(largo), len(corto)) == (6, 3)


def test_lo_que_se_dice_de_las_duraciones():
    extremos = "\nd = [Duracion(90), Duracion(60)]\nprint(min(d), max(d))"
    assert ejecutar(de("iguales/2", "solucion") + extremos).splitlines()[-1] == "60 s 90 s"
    assert cambiando("clase/2", "self.lado ** 3", "lado ** 3") == [
        "NameError: name 'lado' is not defined"
    ]
