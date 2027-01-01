"""Lo que dice help(), el paseo y el autocompletado.

Los ejemplos de Consulta los ejecuta `ejemplos.mjs`, con el Python de la web y sus librerías.
"""

import ast
import doctest
import json
import keyword
import re
import sys
from pathlib import Path

import pytest

import algoritmos
from algoritmos import variantes

RAIZ = Path(__file__).parent.parent
FUERA = {"numpy", "sympy", "matplotlib", "networkx", "scipy", "pandas", "gmpy2"}
PASEO = (RAIZ / "ayuda" / "paseo.md").read_text()


@pytest.mark.parametrize("nombre", [*algoritmos.__all__, *variantes.__all__])
def test_lo_que_dice_help(nombre):
    modulo = variantes if nombre in variantes.__all__ else algoritmos
    funcion = getattr(modulo, nombre)
    pruebas = doctest.DocTestFinder().find(funcion, nombre, globs=vars(modulo).copy())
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


def test_ningun_ejemplo_tapa_un_algoritmo():
    """Si se añade a un cuaderno, los bloques de después se quedarían sin la función."""
    for ruta in (RAIZ / "ayuda").rglob("*.md"):
        for codigo in re.findall(r"^```python\n(.*?)^```$", ruta.read_text(), re.M | re.S):
            nombrados = {
                nodo.id
                for nodo in ast.walk(ast.parse(codigo))
                if isinstance(nodo, ast.Name) and isinstance(nodo.ctx, ast.Store)
            }
            assert not nombrados & {*algoritmos.__all__}, (ruta.name, codigo)


def test_los_enlaces_a_consulta_llevan_a_algun_sitio():
    """Uno roto no deja construir la web."""
    paginas = {x.stem for x in (RAIZ / "ayuda" / "temas").glob("*.md")}
    paginas |= {f"libreria/{x.stem}" for x in (RAIZ / "ayuda" / "librerias").glob("*.md")}
    paginas |= {f"algoritmo/{nombre}" for nombre in algoritmos.__all__} | {"python"}
    for carpeta in ("ayuda", "fichas"):
        for archivo in (RAIZ / carpeta).rglob("*.md"):
            enlaces = re.findall(r"\]\(([a-z_]+(?:/\w+)?)(?:#[\w-]+)?\)", archivo.read_text())
            assert {*enlaces} <= paginas, archivo.name


def test_los_nombres_que_un_archivo_no_puede_tener():
    nombres = set(json.loads((RAIZ / "src/lib/nombres.json").read_text()))
    de_python = {*sys.stdlib_module_names, *keyword.kwlist}
    assert nombres == {n for n in de_python if n[0] != "_"} | FUERA | {"algoritmos", "micropip"}


def test_completar(ejecutar, pedir):
    """Lo que tiene algo que ya existe. Lo demás lo sabe el editor: `npm run completar`."""

    def tiene(nombre):
        return {uno["nombre"]: uno["datos"] for uno in pedir("completar", nombre)}

    ejecutar(
        "class Punto:\n    def mover(self, dx, dy=0):\n        self.x = dx\np = Punto()\np.mover(3)"
    )
    assert {"mover", "x"} <= tiene("p").keys()
    assert tiene("Punto")["mover"] == "(self, dx, dy=0)"
    assert "real" in tiene("p.x")
    assert tiene("no_existe") == {}


def test_linaje(ejecutar):
    """Las clases de cada nombre, para saber qué es aunque no se vea en el código."""
    salida = ejecutar("from fractions import Fraction\nq = Fraction(1, 2)\nv = [1]\nsi = True")
    clases = {uno["nombre"]: uno["clases"] for uno in salida["nombres"]}
    assert clases["q"][0] == "fractions.Fraction"
    assert clases["v"] == ["builtins.list"]
    assert clases["si"] == ["builtins.bool", "builtins.int"]
