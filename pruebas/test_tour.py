"""Ejecuta los códigos del tour y comprueba que dan lo que dicen, y que cada página es corta."""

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


def trozo(texto, clase):
    hallado = re.search(rf"^```{clase}\n(.*?)\n```$", texto, re.M | re.S)
    return hallado and hallado[1]


def campos(texto):
    return dict(linea.split(": ", 1) for linea in texto.splitlines())


def leer_pagina(texto):
    titulo, _, resto = texto.partition("\n")
    datos, _, cuerpo = resto.strip().partition("\n\n")
    casos = (trozo(cuerpo, "casos") or "").replace(" | ", "\n")
    return {
        "titulo": titulo,
        **campos(datos),
        "texto": re.sub(r"^```.*?^```$", "", cuerpo, flags=re.M | re.S).strip(),
        **{clase: trozo(cuerpo, clase) for clase in ("python", "salida", "solucion")},
        **{clase: campos(trozo(cuerpo, clase) or "") for clase in ("cambia", "adivina", "escribe")},
        "archivos": dict(re.findall(r"^```archivo (\S+)\n(.*?)^```$", cuerpo, re.M | re.S)),
        "casos": re.findall(r"^(.+) => (.+(?:\n(?!.* => ).+)*)", casos, re.M),
    }


def leer(archivo):
    """Un bloque se lee como una página que lleva otras dentro."""
    cabecera, *paginas = re.split(r"^## ", archivo.read_text(), flags=re.M)
    suyo = leer_pagina(cabecera.removeprefix("# "))
    return {**suyo, "paginas": [leer_pagina(pagina) for pagina in paginas]}


BLOQUES = [leer(archivo) for archivo in ARCHIVOS]
PAGINAS = [pagina for bloque in BLOQUES for pagina in bloque["paginas"]]
# Las páginas sueltas no construyen ningún programa.
CON_PROGRAMA = [bloque for bloque in BLOQUES if "programa" in bloque]
por_bloque = pytest.mark.parametrize("bloque", CON_PROGRAMA, ids=lambda bloque: bloque["titulo"])
por_pagina = pytest.mark.parametrize("pagina", PAGINAS, ids=lambda pagina: pagina["id"])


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


def vale(codigo, pagina):
    tarea = pagina["cambia"]
    return (
        coincide(ejecutar(codigo, pagina["archivos"]), tarea["da"].replace(" | ", "\n"))
        and ("con" not in tarea or lleva(codigo, tarea["con"]))
        and ("sin" not in tarea or not lleva(codigo, tarea["sin"]))
    )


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
    assert 6 <= len(bloque["paginas"]) <= 9
    *antes, ultima = bloque["paginas"]
    assert ultima["escribe"] and ultima["titulo"].startswith("Desde cero: ")
    assert not any(pagina["escribe"] for pagina in antes)


@por_pagina
def test_el_codigo_da_lo_que_dice(pagina):
    if pagina["salida"]:
        assert ejecutar(pagina["python"], pagina["archivos"]) == pagina["salida"]
    elif pagina["escribe"]:
        assert ejecutar(pagina["python"]) == ""
    else:
        with pytest.raises(NoAcaba):
            ejecutar(pagina["python"], pasos=100_000)


@por_pagina
def test_lo_que_se_pide_se_puede_hacer_y_no_viene_hecho(pagina):
    assert sum(bool(pagina[clase]) for clase in ("cambia", "adivina", "escribe")) == 1
    if pagina["adivina"]:
        opciones = pagina["adivina"]["opciones"].split(" | ")
        assert len(set(opciones)) == len(opciones) == 3
        assert pagina["salida"].split("\n")[-1] in opciones
    elif pagina["escribe"]:
        assert len(pagina["casos"]) >= 3
        casos = [(*caso, pagina["archivos"]) for caso in pagina["casos"]]
        assert all(va_bien(pagina["solucion"], *caso) for caso in casos)
        assert not any(va_bien(pagina["python"], *caso) for caso in casos)
        # La primera prueba es la que trae el código.
        assert pagina["casos"][0][0] in pagina["python"]
    else:
        assert vale(pagina["solucion"], pagina)
        assert not pagina["salida"] or not vale(pagina["python"], pagina)


@por_pagina
def test_cada_pagina_es_corta(pagina):
    palabras = len(f"{pagina['idea']} {pagina['texto']}".split())
    assert 40 <= palabras <= 100, palabras
    assert len([linea for linea in pagina["python"].splitlines() if linea]) <= 12
    # Más largas no caben en el editor, y habría que desplazarlo.
    assert max(map(len, pagina["python"].splitlines())) <= 52
    assert max(map(len, (pagina["solucion"] or "").splitlines()), default=0) <= 56


@por_bloque
def test_el_programa_del_bloque_cabe_en_su_sitio(bloque):
    assert max(map(len, bloque["python"].splitlines())) <= 56


def de(pagina, clase):
    return next(una for una in PAGINAS if una["id"] == pagina)[clase]


def se_acepta(nombre, codigo):
    pagina = next(una for una in PAGINAS if una["id"] == nombre)
    if pagina["escribe"]:
        return all(va_bien(codigo, *caso, pagina["archivos"]) for caso in pagina["casos"])
    return vale(codigo, pagina)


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
    """La hoja de ruta cuenta las páginas de cada parte, y docs/tour.md, qué es cada bloque."""
    hoja = (RAIZ / "hoja-de-ruta-tour.md").read_text()
    diseño = (RAIZ / "docs" / "tour.md").read_text()
    partes = {}
    for bloque in BLOQUES:
        partes.setdefault(bloque["parte"], []).append(bloque)
        programa = bloque.get("programa", "Ninguno: cada página va por su cuenta")
        fila = f"{bloque['titulo']} | {bloque['pregunta']} | {programa} |"
        assert fila.lower() in diseño.lower()
        suyas = re.search(rf"^\| \*\*\d+\. {bloque['titulo']}\*\* \| (.+) \|$", hoja, re.M)[1]
        assert len(suyas.split(" · ")) == len(bloque["paginas"]), bloque["titulo"]
    for parte, suyos in partes.items():
        paginas = sum(len(bloque["paginas"]) for bloque in suyos)
        bloques = "tres bloques" if len(suyos) == 3 else "un bloque"
        assert f"«{parte}»:** {bloques}, {paginas} páginas" in hoja


def test_la_primera_ficha_se_lee_con_lo_de_la_primera_parte():
    """Lo promete la pantalla del final: seis líneas, y todas se saben leer."""
    fuente = Path(etapa_1.__file__).read_text()
    codigo = re.search(r"^def mcd.*?(?=\n\n\n)", fuente, re.M | re.S)[0]
    assert len(codigo.splitlines()) == 6
    visto = "".join(archivo.read_text() for archivo in ARCHIVOS[:3])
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
