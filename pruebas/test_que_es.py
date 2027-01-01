"""Qué reconoce la memoria. Aquí, sin librerías de fuera: lo de sympy y numpy está en
`operaciones.mjs`, que pulsa todos los botones con el Python de la web."""

from collections import Counter
from fractions import Fraction

import pytest
import que_es


def mirar(valor):
    return que_es.que_es(valor, repr(valor), {})


@pytest.mark.parametrize(
    ("valor", "clase"),
    [
        ([1, 2.5], "lista"),
        ([Fraction(1, 2), 1], "lista"),
        ([[1, 2], [3, 4]], "matriz"),
        ([[Fraction(1, 2)], [1]], "matriz"),
        ([(1, 2), (3, 4.5)], "puntos"),
        ([["A", "B"], ["B", "C"]], "uniones"),
        ([("A", "B", 3)], "uniones"),
        ([("a", 3), ("b", 1)], "parejas"),
        (["a", "b"], "textos"),
        ([{1}, {2}], "varios"),
        ([1j, 2j], "complejos"),
        (0.5, "decimal"),
        (Fraction(1, 2), "fraccion"),
        (3 + 4j, "complejo"),
        ({1, 2}, "conjunto"),
        ("hola", "texto"),
        (Counter("hola"), "cuentas"),
    ],
)
def test_reconoce(valor, clase):
    assert mirar(valor)["clase"] == clase


@pytest.mark.parametrize(
    "valor",
    [None, True, 5, [], {}, set(), "", float("inf"), float("nan"), {"a": "b"}, len, (1, 2)],
)
def test_no_inventa(valor):
    """De estos no hay nada que decir aquí: o no hay nada que hacer, o se sabe por su tipo."""
    assert mirar(valor) is None


def test_con_filas_de_distinto_ancho_no_es_una_matriz():
    assert mirar([[1, 2], [3]])["clase"] == "varios"


def test_una_matriz_dice_sus_medidas_y_sus_filas():
    m = mirar([[Fraction(1, 2), 1, 0]])
    assert (m["medidas"], m["filas"]) == ([1, 3], [["1/2", "1", "0"]])
    grande = mirar([[0] * 50 for _ in range(50)])
    assert (grande["medidas"], grande["filas"]) == ([50, 50], None)


def test_una_lista_muy_larga_sigue_siendo_una_lista():
    assert mirar(list(range(5000)))["cuantos"] == 5000
    assert mirar([{1}] * 5000) is None  # mirar lo que lleva tardaría


def test_los_complejos_llevan_sus_dos_partes():
    assert mirar(3 + 4j)["partes"] == [[3, 4]]
    assert mirar([1j, complex("nan")])["partes"] == [[0, 1]]


def test_lo_que_no_se_deja_mirar_no_estropea_nada():
    class Rara(list):
        def __len__(self):
            raise ValueError

    assert mirar([Rara()])["clase"] == "varios"
    assert mirar(Rara()) is None


def test_la_memoria_lo_cuenta(ejecutar):
    r = ejecutar("z = 3 + 4j\ndef f(x):\n    return x")
    suyos = {n["nombre"]: n["es"] for n in r["nombres"]}
    assert suyos["z"]["clase"] == "complejo"
    assert suyos["f"] is None
