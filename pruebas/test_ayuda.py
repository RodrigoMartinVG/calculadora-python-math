"""La ayuda del laboratorio: todo lo que enseña se ejecuta."""

import doctest
import json
import keyword
import re
import sys
from pathlib import Path

import pytest

import algoritmos

RAIZ = Path(__file__).parent.parent
SIN_SALIDA = {"Comparar dos métodos cuando los datos crecen", "Dibujar una gráfica"}
FUERA = {"numpy", "sympy", "matplotlib", "networkx", "scipy", "pandas", "gmpy2"}


def apartados(archivo):
    """El título de cada apartado y sus bloques, con el lenguaje de cada uno."""
    for apartado in (RAIZ / "ayuda" / archivo).read_text().split("\n## ")[1:]:
        titulo, _, resto = apartado.partition("\n")
        yield titulo, re.findall(r"^```([^\n]*)\n(.*?)^```$", resto, re.M | re.S)


RECETAS = dict(apartados("recetas.md"))
LIBRERIAS = dict(apartados("librerias.md"))
PASEO = (RAIZ / "ayuda" / "paseo.md").read_text()


@pytest.mark.parametrize("nombre", algoritmos.__all__)
def test_lo_que_dice_help(nombre):
    funcion = getattr(algoritmos, nombre)
    pruebas = doctest.DocTestFinder().find(funcion, nombre, globs=vars(algoritmos).copy())
    r = doctest.DocTestRunner().run(pruebas[0])
    assert r.attempted and not r.failed
    # El panel la parte en tres: qué hace, ejemplos, y para qué y de qué no fiarse.
    assert len(funcion.__doc__.split("\n\n")) == 3


def test_la_ayuda_llega_entera(pedir):
    ayuda = pedir("ayuda")
    assert list(ayuda) == algoritmos.__all__
    assert "    " not in ayuda["mcd"]  # sin la sangría del código


def test_el_paseo(ejecutar):
    codigos = re.findall(r"^```python\n(.*?)^```$", PASEO, re.M | re.S)
    resultados = [ejecutar(codigo) for codigo in codigos]
    assert [r["error"] for r in resultados] == [None] * len(codigos)
    valores = ["391", "48", "6.0", "6", None, "[[5, 5], [5, 10]]", "12"]
    assert [r["valor"] for r in resultados] == valores
    assert resultados[1]["salida"] == "El área es 144\n"
    assert "máximo común divisor" in resultados[4]["salida"]


@pytest.mark.parametrize("titulo", RECETAS)
def test_las_recetas(titulo, ejecutar):
    bloques = RECETAS[titulo]
    codigo = next(texto for lenguaje, texto in bloques if lenguaje == "python")
    if "matplotlib" in codigo:
        pytest.skip("la ejecuta la prueba del navegador")
    archivos = {
        lenguaje.removeprefix("archivo "): texto
        for lenguaje, texto in bloques
        if lenguaje.startswith("archivo ")
    }
    r = ejecutar(codigo, archivos)
    assert r["error"] is None
    salida = [texto for lenguaje, texto in bloques if lenguaje == "salida"]
    assert bool(salida) != (titulo in SIN_SALIDA)
    if salida:
        assert r["salida"] == salida[0]


@pytest.mark.parametrize("nombre", LIBRERIAS)
def test_las_librerias(nombre, ejecutar):
    ((lenguaje, codigo),) = LIBRERIAS[nombre]
    assert lenguaje == "python"
    assert re.search(rf"^(import|from) {nombre}\b", codigo, re.M)
    if nombre in FUERA:
        pytest.skip("la ejecuta la prueba del navegador")
    assert nombre in sys.stdlib_module_names
    r = ejecutar(codigo)
    assert r["error"] is None and r["valor"]


def test_los_nombres_que_un_archivo_no_puede_tener():
    nombres = set(json.loads((RAIZ / "src/lib/nombres.json").read_text()))
    de_python = {*sys.stdlib_module_names, *keyword.kwlist}
    assert nombres == {n for n in de_python if n[0] != "_"} | FUERA | {"algoritmos", "micropip"}


def test_completar(ejecutar, pedir):
    def nombres(escrito):
        return [propuesta["nombre"] for propuesta in pedir("completar", escrito)]

    ejecutar("mi_lista = [1]\ndef mi_suma(a, b=2):\n    return a + b\n_oculto = 1")
    assert nombres("mi_") == ["mi_lista", "mi_suma"]
    assert pedir("completar", "mi_suma") == [
        {"nombre": "mi_suma", "clase": "function", "datos": "(a, b=2)"}
    ]
    assert pedir("completar", "mc")[0]["datos"] == "(a, b)"
    assert "append" in nombres("mi_lista.a")
    assert nombres("mi_lista.ap") == ["append"]
    assert "sorted" in nombres("sor") and "while" in nombres("wh")
    assert "_oculto" not in nombres("")
    assert nombres("no_existe.a") == []
