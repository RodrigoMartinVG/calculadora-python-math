"""Los algoritmos de la etapa 6, y lo que se dice de ellos."""

import random
from pathlib import Path

import motor
import pytest

from algoritmos import insercion, mergesort, mezclar
from algoritmos.variantes import (
    mergesort_con_insercion,
    mergesort_de_abajo_arriba,
    mergesort_de_uno_en_uno,
    mergesort_mirando_antes,
    mergesort_segun,
)

azar = random.Random(6)
LISTAS = [[azar.randint(-20, 20) for _ in range(n % 40)] for n in range(400)]
CODIGO = (Path(__file__).parent.parent / "algoritmos" / "etapa_6.py").read_text()
FUENTE = motor.extraer(CODIGO, "mezclar", "mergesort")


def seguir(lista, fuente=FUENTE, funcion="mergesort"):
    return motor.Ejecucion(fuente, f"{funcion}({lista})")


def test_mezclar():
    for a, b in zip(LISTAS, LISTAS[7:], strict=False):
        assert mezclar(sorted(a), sorted(b)) == sorted(a + b)


def test_mergesort_por_todos_los_caminos():
    for lista in LISTAS:
        copia = list(lista)
        for ordenar in (
            mergesort,
            mergesort_de_uno_en_uno,
            mergesort_de_abajo_arriba,
            mergesort_con_insercion,
            mergesort_mirando_antes,
        ):
            assert ordenar(lista) == sorted(lista)
            assert lista == copia  # la que recibe no cambia


def test_los_empates_se_quedan_como_estaban():
    for lista in LISTAS:
        parejas = [[abs(x) % 4, i] for i, x in enumerate(lista)]

        def primero(pareja):
            return pareja[0]

        assert mergesort_segun(parejas, primero) == sorted(parejas, key=primero)


def test_cuantas_llamadas_y_cuantas_comparaciones():
    """El doble de cartas menos una, y en cada piso, como mucho una comparación por carta."""
    for lista in filter(None, LISTAS):
        e = seguir(lista)
        n, pisos = len(lista), (len(lista) - 1).bit_length()
        assert e.veces[15] == 2 * n - 1
        assert max(llamada["nivel"] for llamada in e.llamadas) == pisos
        assert e.veces[6] <= n * pisos
    # «Con diez veces más cartas, unas catorce veces más.»
    assert 13 < seguir(list(range(1000, 0, -1))).veces[6] / 356 < 15
    assert (1_000_000 - 1).bit_length() == 20


def test_de_uno_en_uno_es_la_insercion():
    """Compara todas con todas en el peor caso, muy poco en el mejor, y agota las llamadas."""
    variantes = (Path(__file__).parent.parent / "algoritmos" / "variantes.py").read_text()
    propia = motor.extraer(variantes, "mergesort_de_uno_en_uno")
    fuente = f"{motor.extraer(CODIGO, 'mezclar')}\n\n{propia}"
    for n in (5, 12):
        al_reves = seguir(list(range(n, 0, -1)), fuente, "mergesort_de_uno_en_uno")
        en_orden = seguir(list(range(n)), fuente, "mergesort_de_uno_en_uno")
        assert al_reves.veces[6] == n * (n - 1) // 2 and en_orden.veces[6] == n - 1
    with pytest.raises(RecursionError):
        mergesort_de_uno_en_uno(list(range(1000)))
    assert mergesort(list(range(5000, 0, -1))) == list(range(1, 5001))


def test_sin_su_caso_base_la_lista_vacia_no_acaba():
    rota = FUENTE.replace("len(lista) <= 1", "len(lista) == 1")
    assert seguir([3, 1, 2], rota).valor == [1, 2, 3]
    assert seguir([], rota).error["tipo"] == "RecursionError"


def lineas(fuente, funcion, lista):
    e = seguir(lista, fuente, funcion)
    escritas = [n for n, linea in enumerate(fuente.split("\n"), 1) if linea.startswith(" ")]
    return sum(e.veces[n] for n in escritas)


def test_con_pocas_cartas_gana_la_insercion_y_juntas_ganan_a_las_dos():
    raiz = Path(__file__).parent.parent / "algoritmos"
    sola = motor.extraer((raiz / "etapa_4.py").read_text(), "insercion")
    variante = motor.extraer((raiz / "variantes.py").read_text(), "mergesort_con_insercion")
    juntas = f"{motor.extraer(CODIGO, 'mezclar')}\n\n{sola}\n\n{variante}"
    assert lineas(FUENTE, "mergesort", [2, 1]) == 18 and lineas(sola, "insercion", [2, 1]) == 9
    assert insercion([2, 1]) == [1, 2]
    for n in (32, 100, 200):
        lista = azar.sample(range(n), n)
        una, otra = lineas(FUENTE, "mergesort", lista), lineas(sola, "insercion", lista)
        assert lineas(juntas, "mergesort_con_insercion", lista) < min(una, otra)


def test_mirar_antes_no_salva_a_una_lista_larga_y_revuelta():
    variantes = (Path(__file__).parent.parent / "algoritmos" / "variantes.py").read_text()
    propia = motor.extraer(variantes, "mergesort_mirando_antes")
    fuente = f"{motor.extraer(CODIGO, 'mezclar')}\n\n{propia}"
    revuelta = azar.sample(range(30_000), 30_000)
    assert not seguir(list(range(30_000)), fuente, "mergesort_mirando_antes").detenido
    assert seguir(revuelta, fuente, "mergesort_mirando_antes").detenido
