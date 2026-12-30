"""Buscar y ordenar, comparado con lo que trae Python y con probarlo todo."""

import random
from itertools import accumulate

import pytest

from algoritmos.etapa_4 import (
    acumular,
    buscar,
    buscar_maximo,
    buscar_ordenada,
    insercion,
    mejor_tramo,
)
from algoritmos.variantes import (
    acumular_desde_cero,
    acumular_en_centimos,
    acumular_por_rondas,
    buscar_a_ojo,
    buscar_con_una_pregunta,
    buscar_la_primera,
    buscar_maximo_con_huecos,
    buscar_maximo_segun,
    insercion_a_mitades,
    insercion_a_saltos,
    insercion_alfabetica,
    maximo_comparando_todos,
    maximo_por_eliminatorias,
    mejor_racha,
    mejor_tramo_con_alguno,
    mejor_tramo_con_el_menor,
    mejor_tramo_con_totales,
    mejor_tramo_probando_todos,
    seleccion,
)

azar = random.Random(4)
LISTAS = [[azar.randrange(-20, 20) for _ in range(azar.randrange(14))] for _ in range(1500)]


def test_buscar():
    for lista in LISTAS:
        for x in range(-21, 21):
            assert buscar(lista, x) == (lista.index(x) if x in lista else None)


def test_buscar_maximo():
    for lista in LISTAS:
        assert buscar_maximo(lista) == (lista.index(max(lista)) if lista else None)


def test_buscar_ordenada():
    for lista in LISTAS:
        lista = sorted(lista)
        for x in range(-21, 21):
            lugar = buscar_ordenada(lista, x)
            assert lista[lugar] == x if x in lista else lugar is None


def test_insercion():
    for lista in LISTAS:
        copia = list(lista)
        assert insercion(lista) == sorted(lista)
        assert lista == copia  # la original no cambia


def test_acumular():
    for lista in LISTAS:
        sumas = acumular(lista)
        assert len(sumas) == len(lista) + 1
        for a in range(len(lista) + 1):
            for b in range(a, len(lista) + 1):
                assert sumas[b] - sumas[a] == sum(lista[a:b])


def test_mejor_tramo():
    for lista in LISTAS:
        n = len(lista)
        assert mejor_tramo(lista) == max(
            sum(lista[a:b]) for a in range(n + 1) for b in range(a, n + 1)
        )


def test_el_maximo_por_otros_caminos():
    for lista in LISTAS:
        assert maximo_comparando_todos(lista) == buscar_maximo(lista)
        assert buscar_maximo_segun(lista, int) == buscar_maximo(lista)
        assert buscar_maximo_segun([str(x) for x in lista], int) == buscar_maximo(lista)
        if lista:
            assert maximo_por_eliminatorias(lista) == buscar_maximo(lista)


def test_el_maximo_con_huecos():
    for lista in LISTAS:
        con_huecos = [x if azar.random() < 0.6 else None for x in lista]
        quedan = [x for x in con_huecos if x is not None]
        esperado = con_huecos.index(max(quedan)) if quedan else None
        assert buscar_maximo_con_huecos(con_huecos) == esperado


def test_buscar_en_orden_por_otros_caminos():
    for lista in LISTAS:
        con_repetidos, sin_repetir = sorted(lista), sorted({*lista})
        for x in range(-21, 21):
            primero = con_repetidos.index(x) if x in lista else None
            assert buscar_la_primera(con_repetidos, x) == primero
            assert buscar_con_una_pregunta(con_repetidos, x) == primero
            assert buscar_a_ojo(sin_repetir, x) == buscar_ordenada(sin_repetir, x)
            lugar = buscar_a_ojo(con_repetidos, x)
            assert con_repetidos[lugar] == x if x in lista else lugar is None


@pytest.mark.parametrize("ordenar", [seleccion, insercion_a_mitades, insercion_a_saltos])
def test_ordenar_por_otros_caminos(ordenar):
    for lista in LISTAS:
        copia = list(lista)
        assert ordenar(lista) == sorted(lista)
        assert lista == copia


def test_el_orden_de_un_diccionario():
    palabras = ["ábaco", "Abeja", "nube", "ñame", "Ñu", "oca", "último", "Uva", "pingüino", "pino"]
    orden = ["ábaco", "Abeja", "nube", "ñame", "Ñu", "oca", "pingüino", "pino", "último", "Uva"]
    for _ in range(50):
        azar.shuffle(palabras)
        assert insercion_alfabetica(palabras) == orden


def test_quien_conserva_los_empates():
    """`insercion` deja a los iguales como estaban. Con saltos largos, no siempre."""

    class Carta:
        def __init__(self, valor, lugar):
            self.valor, self.lugar = valor, lugar

        def __gt__(self, otra):
            return self.valor > otra.valor

        def __le__(self, otra):
            return self.valor <= otra.valor

    def conserva(ordenar, lista):
        orden = ordenar([Carta(x, i) for i, x in enumerate(lista)])
        pares = [(carta.valor, carta.lugar) for carta in orden]
        return pares == sorted(pares)

    assert all(conserva(insercion, lista) for lista in LISTAS)
    assert all(conserva(insercion_a_mitades, lista) for lista in LISTAS)
    assert not all(conserva(insercion_a_saltos, lista) for lista in LISTAS)


def test_acumular_por_otros_caminos():
    for lista in LISTAS:
        assert acumular_desde_cero(lista) == acumular(lista) == acumular_por_rondas(lista)


def test_acumular_dinero_no_pierde_centimos():
    for _ in range(300):
        centimos = [azar.randrange(100_000) for _ in range(azar.randrange(20))]
        precios = [x / 100 for x in centimos]
        assert acumular_en_centimos(precios) == list(accumulate(centimos, initial=0))


def test_el_mejor_tramo_por_otros_caminos():
    for lista in LISTAS:
        esperado = mejor_tramo_probando_todos(lista)
        assert mejor_tramo(lista) == esperado
        assert mejor_tramo_con_totales(lista) == esperado
        assert mejor_tramo_con_el_menor(lista) == esperado
        assert mejor_racha(lista, 3) == mejor_tramo([x - 3 for x in lista])


def test_el_mejor_tramo_con_un_dia_al_menos():
    for lista in LISTAS:
        if lista:
            n = len(lista)
            tramos = [lista[a:b] for a in range(n) for b in range(a + 1, n + 1)]
            assert mejor_tramo_con_alguno(lista) == max(map(sum, tramos))
    with pytest.raises(ValueError):
        mejor_tramo_con_alguno([])
