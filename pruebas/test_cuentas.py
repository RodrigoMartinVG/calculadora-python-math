"""La cuenta de cada línea: el código con los valores ya puestos."""

import ast

import pytest
from cuentas import Cuenta
from motor import texto

VALORES = {
    "a": 3,
    "b": -2,
    "xs": [7, 12, 31],
    "i": 0,
    "j": 2,
    "vacia": [],
    "nombre": "ana",
    "tabla": {"x": 1},
    "larga": list(range(50)),
    "M": [[1, 2], [3, 4]],
}


def contar(linea, dadas=(), **otros):
    sentencia = ast.parse(linea).body[0]
    return Cuenta(texto, VALORES | otros, {}, dadas).linea(sentencia)


@pytest.mark.parametrize(
    "linea, cuenta",
    [
        ("xs[j] < a", "31 < 3"),
        ("xs[i + 1] == 12", "12 == 12"),
        ("M[1][i] + M[i][1]", "3 + 2"),
        ("x = a + b", "x = 3 + -2"),
        ("x = a - b * 2", "x = 3 - -2 * 2"),
        ("x = (a + b) ** 2", "x = (3 + -2) ** 2"),
        ("a += xs[0]", "a = 3 + 7"),
        ("xs[j - 1] = a", "xs[1] = 3"),
        ("xs[i], xs[j] = xs[j], xs[i]", "xs[0], xs[2] = 31, 7"),
        ("return a", "return 3"),
        ("return a, b", "return 3, -2"),
        ("return (a, b)", "return 3, -2"),
        ("print(a, len(xs))", "print(3, 3)"),
        ("xs.append(a)", "xs.append(3)"),
        ("not vacia", "not []"),
        ("tabla['x'] + 1", "1 + 1"),
        ("nombre[0] == nombre[-1]", "'a' == 'a'"),
        ("xs[1:]", "[12, 31]"),
        ("a in xs", "3 in [7, 12, 31]"),
        ("assert a == 3", "3 == 3"),
        # Lo largo se queda con su nombre, y lo que hay que ejecutar, como está.
        ("larga[3] + sum(larga)", "3 + 1225"),
        ("f(larga, a)", "f(larga, 3)"),
        ("x = [y for y in xs]", None),
        ("x = 5", None),
        ("print('hola')", None),
        ("nada + 1", None),
        ("xs[9] > 1", None),
        ("pass", None),
        ("for x in xs: pass", None),
    ],
)
def test_una_linea_con_sus_valores(linea, cuenta):
    assert contar(linea) == cuenta


@pytest.mark.parametrize(
    "linea, cuenta",
    [
        ("i > 0 and xs[i - 1] > a", "0 > 0"),
        ("j > 0 and xs[j - 1] > a", "2 > 0 and 12 > 3"),
        ("i == 0 or xs[9] > 1", "0 == 0"),
        ("vacia and vacia[0]", "[]"),
        ("f(a) and b", "f(3) and -2"),  # sin ejecutar `f` no se sabe si llega
    ],
)
def test_llega_hasta_donde_llega_python(linea, cuenta):
    assert contar(linea) == cuenta


def test_pone_lo_que_ya_dieron_las_funciones():
    assert contar("return a * f(a - 1)", [("f", 2)]) == "return 3 * 2"
    assert contar("return f(a) + f(b)", [("f", 9)]) == "return 9 + f(-2)"
    assert contar("return f(f(a))", [("f", 9)]) == "return f(9)"
    assert contar("return f(f(a))", [("f", 9), ("f", 81)]) == "return 81"
    assert contar("if c.cabe(a): pass", [("cabe", True)]) == "True"


def test_mirar_no_ejecuta_nada():
    class Chivato:
        @property
        def dato(self):
            raise AssertionError("no hay que preguntar")

        def __eq__(self, otro):
            raise AssertionError("no hay que comparar")

        def __getitem__(self, i):
            raise AssertionError("no hay que buscar")

        def __repr__(self):
            return "C"

    c = Chivato()
    assert contar("c.dato + a", c=c) == "c.dato + 3"
    assert contar("c == a and a", c=c) == "C == 3 and 3"
    assert contar("c in [1, c]", c=c) == "C in [1, C]"
    assert contar("c[a]", c=c) == "c[3]"
