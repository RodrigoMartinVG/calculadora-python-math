"""Los algoritmos de la etapa 9, y lo que se dice de ellos."""

import random
from fractions import Fraction
from math import cos, pi, sin

import pytest

from algoritmos import (
    biseccion,
    determinante,
    determinante_rapido,
    escalonar,
    fibonacci,
    identidad,
    inversa,
    potencia_matriz,
    producto,
    producto_escalar,
    resolver,
    transpuesta,
)
from algoritmos.variantes import (
    determinante_con_decimales,
    determinante_con_euclides,
    determinante_de_lo_escrito,
    inversa_comprobando,
    inversa_con_determinantes,
    inversa_por_columnas,
    mejor_solucion,
    potencia_con_vuelta,
    potencia_matriz_de_una_en_una,
    potencia_matriz_recursiva,
    rango_con_margen,
    rango_de_una_en_una,
    rango_hacia_abajo,
    resolver_hacia_atras,
    resolver_por_vueltas,
)

azar = random.Random(9)


def tabla(filas, columnas, repetida=0.4):
    """Con ceros a menudo y, muchas veces, con una fila que sale de otras dos."""
    a = [[azar.choice([0, 0, *range(-6, 7)]) for _ in range(columnas)] for _ in range(filas)]
    if filas > 2 and azar.random() < repetida:
        una, otra = azar.sample(range(filas - 1), 2)
        a[-1] = [2 * x - y for x, y in zip(a[una], a[otra], strict=True)]
        azar.shuffle(a)
    return a


def cumple(a, x, b):
    return [producto_escalar(fila, x) for fila in a] == b


def test_el_determinante_por_todos_los_caminos():
    for _ in range(300):
        a = tabla(n := azar.randint(1, 5), n)
        copia = [list(fila) for fila in a]
        da = determinante(a)
        assert determinante_rapido(a) == determinante_con_euclides(a) == da
        assert determinante_de_lo_escrito(a) == da
        assert abs(determinante_con_decimales(a) - da) < 1e-6
        assert a == copia
    assert determinante_de_lo_escrito([[0.1, 0.2], [0.3, 0.6]]) == 0


def test_dos_cambios_que_no_tocan_el_determinante_y_uno_que_le_da_la_vuelta():
    for _ in range(100):
        a = tabla(3, 3)
        da, veces = determinante(a), azar.randint(-4, 4)
        quitada = [a[0], [x - veces * y for x, y in zip(a[1], a[0], strict=True)], a[2]]
        assert determinante(quitada) == da
        assert determinante([a[1], a[0], a[2]]) == -da


def test_la_tabla_limpia_dice_lo_mismo_que_la_de_antes():
    for _ in range(300):
        a = tabla(azar.randint(1, 5), azar.randint(1, 5))
        limpia, rango = escalonar(a)
        assert rango_hacia_abajo(a) == rango_de_una_en_una(a) == rango
        assert rango_con_margen(a, 1e-9) == rango
        assert escalonar(transpuesta(a))[1] == rango
        # Los escalones: cada fila empieza por un 1, más a la derecha, y solo en su columna.
        inicios = []
        for fila in limpia[:rango]:
            c = next(c for c, x in enumerate(fila) if x)
            assert fila[c] == 1 and [f[c] for f in limpia].count(0) == len(a) - 1
            inicios.append(c)
        assert inicios == sorted({*inicios})
        assert not any(any(fila) for fila in limpia[rango:])
        assert escalonar(limpia) == (limpia, rango)
        # Las filas de una salen de las de la otra: juntas no dicen nada más.
        assert escalonar(a + limpia)[1] == rango


def test_un_sistema_tiene_una_solucion_ninguna_o_infinitas():
    vistos = set()
    for _ in range(600):
        n = azar.randint(1, 4)
        a = tabla(azar.randint(1, 5), n)
        if azar.random() < 0.6:
            x = [azar.randint(-5, 5) for _ in range(n)]
            b = [producto_escalar(fila, x) for fila in a]
        else:
            b = [azar.randint(-9, 9) for _ in a]
        rango, con_total = (
            escalonar(t)[1] for t in (a, [f + [y] for f, y in zip(a, b, strict=True)])
        )
        if con_total > rango:
            vistos.add("ninguna")
            with pytest.raises(ValueError, match="ninguna"):
                resolver(a, b)
        elif rango < n:
            vistos.add("infinitas")
            with pytest.raises(ValueError, match="infinitas"):
                resolver(a, b)
        else:
            vistos.add("una")
            x = resolver(a, b)
            assert cumple(a, x, b)
            assert mejor_solucion(a, b) == x
            if len(a) == n:
                assert resolver_hacia_atras(a, b) == x
    assert vistos == {"una", "ninguna", "infinitas"}


def test_la_solucion_que_menos_falla():
    def fallo(a, x, b):
        return sum((producto_escalar(f, x) - y) ** 2 for f, y in zip(a, b, strict=True))

    for _ in range(80):
        a = [[azar.randint(-5, 5) for _ in range(2)] for _ in range(5)]
        if escalonar(a)[1] < 2:
            continue
        b = [azar.randint(-9, 9) for _ in a]
        mejor = mejor_solucion(a, b)
        minimo = fallo(a, mejor, b)
        for _ in range(20):
            otra = [x + Fraction(azar.randint(-9, 9), 7) for x in mejor]
            assert fallo(a, otra, b) >= minimo


def test_acercarse_a_vueltas_llega_si_manda_la_diagonal():
    for _ in range(50):
        n = azar.randint(1, 5)
        a = [[azar.randint(-3, 3) for _ in range(n)] for _ in range(n)]
        for i in range(n):
            a[i][i] = 1 + sum(map(abs, a[i]))
        b = [azar.randint(-9, 9) for _ in range(n)]
        cerca = resolver_por_vueltas(a, b, 200)
        assert max(abs(x - y) for x, y in zip(cerca, resolver(a, b), strict=True)) < 1e-6


def test_la_inversa_deshace_por_los_dos_lados():
    con, sin_ella = 0, 0
    for _ in range(300):
        a = tabla(n := azar.randint(1, 4), n)
        if determinante(a) == 0:
            sin_ella += 1
            with pytest.raises(ValueError):
                inversa(a)
            continue
        con += 1
        da = inversa(a)
        assert producto(a, da) == producto(da, a) == identidad(n)
        assert inversa(da) == a
        assert inversa_comprobando(a) == inversa_por_columnas(a) == da
        assert inversa_con_determinantes(a) == da
    assert con > 100 and sin_ella > 30
    with pytest.raises(ValueError, match="columnas"):
        inversa_comprobando([[1, 0], [0, 1], [0, 0]])


def test_repetir_una_tabla_por_todos_los_caminos():
    for _ in range(100):
        a = tabla(n := azar.randint(1, 3), n)
        veces, otras = azar.randint(0, 12), azar.randint(0, 12)
        da = potencia_matriz(a, veces)
        assert potencia_matriz_de_una_en_una(a, veces) == potencia_matriz_recursiva(a, veces) == da
        assert potencia_con_vuelta(a, veces) == da
        assert producto(da, potencia_matriz(a, otras)) == potencia_matriz(a, veces + otras)
        if determinante(a):
            assert producto(potencia_con_vuelta(a, -veces), da) == identidad(n)
    for k in range(1, 40):
        assert potencia_matriz([[1, 1], [1, 0]], k)[0][1] == fibonacci(k, {})


def test_las_bicis_se_reparten_igual_vengan_de_donde_vengan():
    """La diferencia entre las dos columnas se queda en la mitad cada noche."""
    for noches in range(1, 30):
        (del_centro, de_la_playa), _ = potencia_matriz([[8, 3], [2, 7]], noches)
        assert Fraction(del_centro - de_la_playa, 10**noches) == Fraction(1, 2**noches)
    # El reparto que ya no cambia sale también de un sistema: 6 de cada 10.
    assert resolver([[-2, 3], [1, 1]], [0, 1]) == [Fraction(3, 5), Fraction(2, 5)]


def test_un_cuarto_de_vuelta_cuatro_veces_no_es_nada():
    vuelta = [[0, -1], [1, 0]]
    assert potencia_matriz(vuelta, 4) == identidad(2)
    assert potencia_matriz(vuelta, 2) == [[-1, 0], [0, -1]]
    octavo = [[cos(pi / 4), -sin(pi / 4)], [sin(pi / 4), cos(pi / 4)]]
    ocho = potencia_matriz(octavo, 8)
    assert all(abs(ocho[i][j] - (i == j)) < 1e-9 for i in range(2) for j in range(2))


def test_las_tres_fotos():
    """Los números del problema de cierre."""
    fotos = [[1, 2240], [2, 2640], [3, 2040]]
    a, b, c = resolver([[t**2, t, 1] for t, _ in fotos], [altura for _, altura in fotos])
    assert (a, b, c) == (-500, 1900, 840)

    def altura(t):
        return a * t**2 + b * t + c

    cae = biseccion(altura, 3, 10)
    assert round(float(cae), 1) == 4.2 and altura(Fraction(42, 10)) == 0
    assert 68 < float(b) * 3600 / 100 / 1000 < 70  # kilómetros por hora
    assert max(altura(Fraction(k, 10)) for k in range(43)) == 2645
