"""Ejecuta los códigos del tour y comprueba que dan lo que dicen, y que cada página es corta."""

import contextlib
import io
import re
from pathlib import Path

import pytest

from algoritmos import etapa_1

RAIZ = Path(__file__).parent.parent
ARCHIVOS = sorted((RAIZ / "tour").glob("*.md"))


def trozo(texto, clase):
    hallado = re.search(rf"^```{clase}\n(.*?)\n```$", texto, re.M | re.S)
    return hallado and hallado[1]


def campos(texto):
    return dict(linea.split(": ", 1) for linea in texto.splitlines())


def leer(archivo):
    for texto in re.split(r"^## ", archivo.read_text(), flags=re.M)[1:]:
        titulo, _, resto = texto.partition("\n")
        datos, _, cuerpo = resto.strip().partition("\n\n")
        yield {
            "titulo": titulo,
            **campos(datos),
            "texto": re.sub(r"^```.*?^```$", "", cuerpo, flags=re.M | re.S).strip(),
            **{clase: trozo(cuerpo, clase) for clase in ("python", "salida", "solucion")},
            **{clase: campos(trozo(cuerpo, clase) or "") for clase in ("cambia", "adivina")},
        }


PAGINAS = [pagina for archivo in ARCHIVOS for pagina in leer(archivo)]
por_pagina = pytest.mark.parametrize("pagina", PAGINAS, ids=lambda pagina: pagina["id"])


def ejecutar(codigo):
    """Lo que enseña un programa y, si falla, lo que dice Python."""
    salida = io.StringIO()
    with contextlib.redirect_stdout(salida):
        try:
            exec(codigo, {"__name__": "__main__"})
        except Exception as error:
            print(f"{type(error).__name__}: {error}")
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


@por_pagina
def test_el_codigo_da_lo_que_dice(pagina):
    assert ejecutar(pagina["python"]) == pagina["salida"]


@por_pagina
def test_lo_que_se_pide_se_puede_hacer_y_no_viene_hecho(pagina):
    assert bool(pagina["cambia"]) != bool(pagina["adivina"])
    if pagina["adivina"]:
        opciones = pagina["adivina"]["opciones"].split(" | ")
        assert len(set(opciones)) == len(opciones) == 3
        assert pagina["salida"].split("\n")[-1] in opciones
    else:
        assert vale(pagina["solucion"], pagina["cambia"])
        assert not vale(pagina["python"], pagina["cambia"])


@por_pagina
def test_cada_pagina_es_corta(pagina):
    palabras = len(f"{pagina['idea']} {pagina['texto']}".split())
    assert 40 <= palabras <= 100, palabras
    assert len([linea for linea in pagina["python"].splitlines() if linea]) <= 12


def test_las_direcciones_no_se_repiten():
    ids = [pagina["id"] for pagina in PAGINAS]
    assert len({*ids}) == len(ids)
    assert "hasta-aqui" not in ids  # es la pantalla del final


def test_la_hoja_de_ruta_cuenta_las_paginas():
    hoja = (RAIZ / "hoja-de-ruta-tour.md").read_text()
    assert f"«Lo mínimo para empezar»: {len([*leer(ARCHIVOS[0])])} páginas" in hoja


def test_la_primera_ficha_se_lee_con_lo_del_primer_bloque():
    """Lo promete la pantalla del final: seis líneas, y todas se saben leer."""
    fuente = Path(etapa_1.__file__).read_text()
    codigo = re.search(r"^def mcd.*?(?=\n\n\n)", fuente, re.M | re.S)[0]
    assert len(codigo.splitlines()) == 6
    visto = ARCHIVOS[0].read_text()
    signos = re.findall(r"!=|[%=+*<>/-]+|\b(?:def|while|return|for|if|import|in)\b", codigo)
    assert {"while", "!=", "%"} <= {*signos}
    for signo in signos:
        assert f"`{signo}`" in visto, signo


# Lo que afirman los textos y no sale en los códigos.
@pytest.mark.parametrize(
    "codigo, da",
    [
        ("print(2 ** 3)", "8"),
        ("print(17 // 5, 17 % 5)", "3 2"),
        ('nombre = "Ana"\nprint("{nombre}")', "{nombre}"),
        ("print(int('3') + 4, str(3) + '4')", "7 34"),
        ("print(15 <= 15, 1 != 2, not True)", "True True False"),
        ("edad = 15\nprint(edad > 12 and edad <= 15)", "True"),
        ("print(list(range(3)), list(range(4, 7)))", "[0, 1, 2] [4, 5, 6]"),
    ],
)
def test_lo_que_se_dice_de_pasada(codigo, da):
    assert ejecutar(codigo) == da


def de(pagina, clase):
    return next(una for una in PAGINAS if una["id"] == pagina)[clase]


def test_los_casos_que_se_invita_a_probar():
    decidir = de("decidir", "solucion")
    assert [ejecutar(decidir.replace("n = 0", f"n = {n}", 1)) for n in (4, 7)] == ["par", "impar"]
    assert ejecutar(de("funciones", "solucion") + "\nprint(doble(triple(5)))").endswith("\n30")
    guardado = de("dentro", "python").replace("\ndoble(5)", "\ntotal = doble(5)")
    assert ejecutar(guardado) == "10"
    programa = de("programa", "solucion")
    assert ejecutar(programa.replace("range(10)", "range(100)")).endswith("\nSon 25")
