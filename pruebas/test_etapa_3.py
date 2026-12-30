"""Los algoritmos de tablas, comparados con otra forma de llegar al mismo resultado."""

import math
import random
from fractions import Fraction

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
from algoritmos.variantes import (
    fila_sola,
    producto_escalar_sin_perder,
    producto_por_filas,
    vida_con_borde,
    vida_repartiendo,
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


def test_una_fila_de_pascal_sin_las_demas():
    for n in range(60):
        assert fila_sola(n) == pascal(n + 1)[n]


def test_la_suma_que_no_pierde_decimales():
    """Frente a la cuenta exacta, con fracciones. La de Python también cuida el producto."""
    perdido, perdido_sin_cuidado = 0, 0
    for _ in range(200):
        u, v = ([azar.uniform(-1, 1) for _ in range(500)] for _ in "uv")
        exacta = sum(Fraction(a) * Fraction(b) for a, b in zip(u, v, strict=True))
        assert math.sumprod(u, v) == float(exacta)
        perdido += abs(producto_escalar_sin_perder(u, v) - exacta)
        perdido_sin_cuidado += abs(producto_escalar(u, v) - exacta)
    assert perdido * 5 < perdido_sin_cuidado


def test_un_codigo_de_barras_descubre_casi_todos_los_cambios_de_sitio():
    """Dos cifras seguidas cambiadas se notan, salvo si se llevan 5."""
    pesos = [1, 3] * 6 + [1]
    for _ in range(300):
        cifras = [azar.randrange(10) for _ in range(12)]
        cifras.append(-producto_escalar(cifras, pesos[:12]) % 10)
        assert producto_escalar(cifras, pesos) % 10 == 0
        for i in range(12):
            otras = [*cifras]
            otras[i], otras[i + 1] = otras[i + 1], otras[i]
            se_nota = producto_escalar(otras, pesos) % 10 != 0
            assert se_nota == (abs(cifras[i] - cifras[i + 1]) not in (0, 5))


def test_por_filas_se_salta_los_ceros():
    for _ in range(100):
        [m, n, p] = [azar.randint(1, 6) for _ in range(3)]
        a, b = matriz(m, n, -1, 1), matriz(n, p)
        assert producto_por_filas(a, b) == producto(a, b)


def test_la_vida_con_borde_y_la_que_reparte():
    for _ in range(100):
        alto, ancho = azar.randint(1, 8), azar.randint(1, 8)
        tablero = matriz(alto, ancho, 0, 1)
        assert vida_repartiendo(tablero) == vida(tablero)
        # Con dos filas y dos columnas vacías alrededor, los bordes no llegan a tocarse.
        vacia = [0] * (ancho + 4)
        grande = [vacia, vacia, *([0, 0, *fila, 0, 0] for fila in tablero), vacia, vacia]
        assert vida_con_borde(tablero) == [fila[2:-2] for fila in vida(grande)[2:-2]]


def test_la_red_del_cierre():
    red = [[0, 1, 1, 0, 0], [1, 0, 1, 1, 0], [1, 1, 0, 0, 1], [0, 1, 0, 0, 1], [0, 0, 1, 1, 0]]
    caminos = red
    for _ in range(5):  # cinco multiplicaciones para llegar a 32 pasos
        caminos = producto(caminos, caminos)
    assert 650_000_000_000 < caminos[0][4] < 660_000_000_000
