"""Buscar y ordenar, comparado con lo que trae Python y con probarlo todo."""

import random

from algoritmos.etapa_4 import (
    acumular,
    buscar,
    buscar_maximo,
    buscar_ordenada,
    insercion,
    mejor_tramo,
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
