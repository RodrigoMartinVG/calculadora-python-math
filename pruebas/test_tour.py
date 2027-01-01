"""Ejecuta los códigos del tour y comprueba que dan lo que dicen, y que cada página es corta."""

import contextlib
import io
import re
import sys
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
        "casos": re.findall(r"^(.+) => (.+(?:\n(?!.* => ).+)*)", casos, re.M),
    }


def leer(archivo):
    """Un bloque se lee como una página que lleva otras dentro."""
    cabecera, *paginas = re.split(r"^## ", archivo.read_text(), flags=re.M)
    suyo = leer_pagina(cabecera.removeprefix("# "))
    return {**suyo, "paginas": [leer_pagina(pagina) for pagina in paginas]}


BLOQUES = [leer(archivo) for archivo in ARCHIVOS]
PAGINAS = [pagina for bloque in BLOQUES for pagina in bloque["paginas"]]
por_bloque = pytest.mark.parametrize("bloque", BLOQUES, ids=lambda bloque: bloque["titulo"])
por_pagina = pytest.mark.parametrize("pagina", PAGINAS, ids=lambda pagina: pagina["id"])


class NoAcaba(BaseException):
    """Ha dado demasiados pasos. No es un `Exception`, para que un `except` no se lo quede."""


def ejecutar(codigo, pasos=None):
    """Lo que enseña un programa y, si falla, lo que dice Python."""
    salida = io.StringIO()
    dados = 0

    def contar(*_):
        nonlocal dados
        dados += 1
        if dados > pasos:
            raise NoAcaba
        return contar

    with contextlib.redirect_stdout(salida):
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


def vale(codigo, tarea):
    return (
        ejecutar(codigo) == tarea["da"].replace(" | ", "\n")
        and ("con" not in tarea or lleva(codigo, tarea["con"]))
        and ("sin" not in tarea or not lleva(codigo, tarea["sin"]))
    )


def va_bien(codigo, con, da):
    """Como en src/lib/tour/tour.ts: se cambia una línea, o se llama a la función."""
    nombre = re.match(r"\w+ = ", con)
    if nombre:
        codigo, cambiadas = re.subn(rf"^{nombre[0]}.*$", lambda _: con, codigo, count=1, flags=re.M)
        return cambiadas and ejecutar(codigo) == da
    lineas = ejecutar(f"{codigo}\nprint({con})").split("\n")
    return "\n".join(lineas[-len(da.split("\n")) :]) == da


@por_bloque
def test_el_programa_del_bloque_da_lo_que_dice(bloque):
    assert ejecutar(bloque["python"]) == bloque["salida"]


@por_bloque
def test_un_bloque_es_corto_y_acaba_en_la_pagina_en_blanco(bloque):
    assert 6 <= len(bloque["paginas"]) <= 9
    *antes, ultima = bloque["paginas"]
    assert ultima["escribe"] and ultima["titulo"].startswith("Desde cero: ")
    assert not any(pagina["escribe"] for pagina in antes)


@por_pagina
def test_el_codigo_da_lo_que_dice(pagina):
    if pagina["salida"]:
        assert ejecutar(pagina["python"]) == pagina["salida"]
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
        assert all(va_bien(pagina["solucion"], *caso) for caso in pagina["casos"])
        assert not any(va_bien(pagina["python"], *caso) for caso in pagina["casos"])
        # La primera prueba es la que trae el código.
        assert pagina["casos"][0][0] in pagina["python"]
    else:
        assert vale(pagina["solucion"], pagina["cambia"])
        assert not pagina["salida"] or not vale(pagina["python"], pagina["cambia"])


@por_pagina
def test_cada_pagina_es_corta(pagina):
    palabras = len(f"{pagina['idea']} {pagina['texto']}".split())
    assert 40 <= palabras <= 100, palabras
    assert len([linea for linea in pagina["python"].splitlines() if linea]) <= 12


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
        fila = f"{bloque['titulo']} | {bloque['pregunta']} | {bloque['programa']} |"
        assert fila.lower() in diseño.lower()
        suyas = re.search(rf"^\| \*\*\d\. {bloque['titulo']}\*\* \| (.+) \|$", hoja, re.M)[1]
        assert len(suyas.split(" · ")) == len(bloque["paginas"]), bloque["titulo"]
    for parte, suyos in partes.items():
        paginas = sum(len(bloque["paginas"]) for bloque in suyos)
        assert f"«{parte}»:** tres bloques, {paginas} páginas" in hoja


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
        ("total = 0\nfor n in range(3, 100, 3):\n    total = total + n\nprint(total)", "1683"),
    ],
)
def test_lo_que_se_dice_de_pasada(codigo, da):
    assert ejecutar(codigo) == da


def de(pagina, clase):
    return next(una for una in PAGINAS if una["id"] == pagina)[clase]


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
