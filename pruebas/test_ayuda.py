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
    # Y los que van de una ficha a otra.
    fichas = {re.sub(r"^\d+-", "", x.stem) for x in (RAIZ / "fichas").glob("etapa-*/[0-9]*.md")}
    for archivo in (RAIZ / "fichas").glob("etapa-*/*.md"):
        enlaces = re.findall(r"\]\(/([^)]*)\)", archivo.read_text())
        assert {*enlaces} <= {f"fichas/{x}" for x in fichas}, archivo.name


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


def test_lo_que_dicen_las_tablas_de_python_basico():
    """Lo que no sale en los ejemplos: los ejecuta `ejemplos.mjs`, pero las tablas no."""
    texto = (RAIZ / "ayuda" / "temas" / "python.md").read_text()

    def dice(*trozos):
        for trozo in trozos:
            assert f"`{trozo}`" in texto, trozo
        return trozos[0]

    # Una clase que solo guarda datos.
    def clase(encima, dato="titulo: str"):
        mundo = {}
        codigo = f"from dataclasses import dataclass, field\n{encima}\nclass A:\n    {dato}"
        exec(codigo, mundo)
        return mundo["A"]

    ordenable = clase(dice("@dataclass(order=True)"), "paginas: int\n    titulo: str")
    assert ordenable(2, "b") < ordenable(3, "a")
    fija = clase(dice("@dataclass(frozen=True)"))
    assert {fija("Momo"): 1}[fija("Momo")] == 1
    with pytest.raises(AttributeError):
        fija("Momo").titulo = "otro"
    suelta = clase("@dataclass", dice("notas: list = field(default_factory=list)"))
    assert suelta().notas == [] and suelta().notas is not suelta().notas
    assert suelta(3).notas == 3  # el tipo no se comprueba
    with pytest.raises(ValueError, match="default_factory"):
        clase("@dataclass", "notas: list = []")

    # Lo que ya sabes, escrito en Python.
    mundo = {"v": [1, 2, 3], "nombre": "Ana", "x": None, "a": 1, "b": 2, "c": False, "i": 0}
    cuentas = {
        "x is None": True,
        "a if c else b": 2,
        "len(v)": 3,
        "[x for x in v if x > 2]": [3],
        'f"Hola, {nombre}"': "Hola, Ana",
    }
    assert {codigo: eval(dice(codigo), mundo) for codigo in cuentas} == cuentas
    assert eval(dice("lambda x: x + 1"))(1) == 2
    assert type(eval(dice("{}"))) is dict
    exec(dice("i += 1"), mundo)
    exec(dice("v.append(4)"), mundo)
    assert (mundo["i"], mundo["v"]) == (1, [1, 2, 3, 4])
    for bucle in ("for i in range(3):", "for x in v:", "if x > 0:"):
        ast.parse(f"{dice(bucle)} pass")

    # Lo que parece igual y no lo es.
    with pytest.raises(TypeError):
        eval(dice('"3" + 4'))
    assert eval(dice('"3" + str(4)')) == "34"
    assert eval(dice("7 // 2")) == 3
    assert all(0 <= n % d < d for n in range(-20, 20) for d in range(1, 9))

    # Cambiar una variable de fuera desde una función.
    mundo = {"vueltas": 0}
    exec(f"def f():\n    {dice('global vueltas')}\n    vueltas += 1\n\nf()", mundo)
    assert mundo["vueltas"] == 1
