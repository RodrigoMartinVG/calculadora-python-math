"""Los algoritmos de tablas, comparados con otra forma de llegar al mismo resultado."""

import math
import random

from algoritmos.etapa_3 import (
    pascal,
    producto,
    producto_escalar,
    sumar,
    transpuesta,
    traza,
    vecinos,
    vida,
)

azar = random.Random(3)


def matriz(alto, ancho, desde=-9, hasta=9):
    return [[azar.randint(desde, hasta) for _ in range(ancho)] for _ in range(alto)]


def test_pascal():
    assert pascal(60) == [[math.comb(n, k) for k in range(n + 1)] for n in range(60)]


def test_producto_escalar():
    for largo in range(20):
        [u, v] = matriz(2, largo)
        assert producto_escalar(u, v) == sum(a * b for a, b in zip(u, v, strict=True))


def test_sumar_y_traza():
    for alto in range(1, 7):
        for ancho in range(1, 7):
            a, b = matriz(alto, ancho), matriz(alto, ancho)
            suma = sumar(a, b)
            assert suma == sumar(b, a)
            assert all(suma[i][j] == a[i][j] + b[i][j] for i in range(alto) for j in range(ancho))
        c, d = matriz(alto, alto), matriz(alto, alto)
        assert traza(c) == sum(c[i][i] for i in range(alto)) == traza(transpuesta(c))
        assert traza(producto(c, d)) == traza(producto(d, c))


def test_transpuesta():
    for alto in range(1, 7):
        for ancho in range(1, 7):
            a = matriz(alto, ancho)
            assert transpuesta(a) == [list(columna) for columna in zip(*a, strict=True)]
            assert transpuesta(transpuesta(a)) == a


def test_producto():
    for _ in range(300):
        [m, n, p, q] = [azar.randint(1, 5) for _ in range(4)]
        a, b, c = matriz(m, n), matriz(n, p), matriz(p, q)
        assert producto(a, b) == [
            [sum(a[i][k] * b[k][j] for k in range(n)) for j in range(p)] for i in range(m)
        ]
        assert producto(producto(a, b), c) == producto(a, producto(b, c))
        assert transpuesta(producto(a, b)) == producto(transpuesta(b), transpuesta(a))


def test_vida():
    for _ in range(100):
        alto, ancho = azar.randint(3, 9), azar.randint(3, 9)
        tablero = matriz(alto, ancho, 0, 1)
        antes = [fila[:] for fila in tablero]
        vivas = {(i, j) for i in range(alto) for j in range(ancho) if tablero[i][j]}

        def alrededor(i, j, alto=alto, ancho=ancho):
            lados = [(a, b) for a in (-1, 0, 1) for b in (-1, 0, 1) if a or b]
            return [((i + a) % alto, (j + b) % ancho) for a, b in lados]

        nuevo = vida(tablero)
        assert tablero == antes
        for i in range(alto):
            for j in range(ancho):
                n = sum(casilla in vivas for casilla in alrededor(i, j))
                assert vecinos(tablero, i, j) == n
                assert nuevo[i][j] == (n == 3 or (n == 2 and (i, j) in vivas))


def test_el_planeador_camina():
    tablero = [[0] * 8 for _ in range(8)]
    for i, j in [(0, 1), (1, 2), (2, 0), (2, 1), (2, 2)]:
        tablero[i][j] = 1
    despues = tablero
    for _ in range(4):
        despues = vida(despues)
    corrido = [[tablero[(i - 1) % 8][(j - 1) % 8] for j in range(8)] for i in range(8)]
    assert despues == corrido
