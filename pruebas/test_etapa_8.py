"""Los algoritmos de la etapa 8, y lo que se dice de ellos."""

import random
import re
from fractions import Fraction
from pathlib import Path

import motor
import pytest

import algoritmos
from algoritmos import Fraccion, Polinomio, clases, dividir, es_equivalencia, evaluar, interseccion
from algoritmos.variantes import (
    FraccionConEnteros,
    FraccionDeEnteros,
    FraccionPerezosa,
    PolinomioLimpio,
    clases_con_ejemplo,
    clases_en_cadena,
    clases_por_etiqueta,
    clases_revisadas,
    dividir_en_su_sitio,
    dividir_exacto,
    dividir_recursivo,
    dividir_sin_ceros,
    interseccion_con_listas,
    interseccion_de_filas,
    interseccion_en_orden,
    interseccion_ordenada,
    karatsuba,
    multiplicar_de_golpe,
    multiplicar_por_columnas,
    sumar_fracciones,
)

azar = random.Random(8)
FICHAS = Path(__file__).parent.parent / "fichas" / "etapa-8"


def fraccion():
    return azar.randint(-20, 20), azar.choice([*range(-12, 0), *range(1, 13)])


def coeficientes(menor=-9, hasta=6):
    return [azar.randint(menor, 9) for _ in range(azar.randint(1, hasta))]


def igual(tuya, de_python):
    return (tuya.num, tuya.den) == (de_python.numerator, de_python.denominator)


def test_las_fracciones_dan_lo_mismo_que_las_de_python():
    for _ in range(400):
        (a, b), (c, d) = fraccion(), fraccion()
        x, y = Fraction(a, b), Fraction(c, d)
        assert igual(Fraccion(a, b), x)
        assert igual(Fraccion(a, b) + Fraccion(c, d), x + y)
        assert igual(Fraccion(a, b) * Fraccion(c, d), x * y)
        assert (Fraccion(a, b) == Fraccion(c, d)) == (x == y)
        sin_simplificar = FraccionPerezosa(a, b) + FraccionPerezosa(c, d)
        assert sin_simplificar.den == b * d
        assert igual(sin_simplificar.simplificada(), x + y)
        assert Fraction(*sumar_fracciones(a, b, c, d)) == x + y
        assert igual(FraccionConEnteros(a, b) + c, x + c)
        assert igual(FraccionDeEnteros(a, b) + FraccionDeEnteros(c, d), x + y)
    assert Fraccion(1, 2) + Fraccion(1, 3) + Fraccion(1, 6) == Fraccion(1, 1)
    assert 1 / 2 + 1 / 3 + 1 / 6 != 1
    with pytest.raises(AttributeError):
        Fraccion(1, 2) + 1
    with pytest.raises(TypeError):
        FraccionDeEnteros(0.5, 1)
    for clase in (Fraccion, FraccionConEnteros, FraccionDeEnteros):
        with pytest.raises(ZeroDivisionError):
            clase(1, 0)


def test_multiplicar_polinomios_por_todos_los_caminos():
    for _ in range(300):
        p, q = coeficientes(), coeficientes()
        da = (Polinomio(p) * Polinomio(q)).coeficientes
        assert multiplicar_por_columnas(p, q) == da
        x = azar.randint(-5, 5)
        assert evaluar(da, x) == Polinomio(p)(x) * Polinomio(q)(x)
        limpio = (PolinomioLimpio(p) * PolinomioLimpio(q)).coeficientes
        assert len(limpio) == 1 or limpio[0] != 0
        assert evaluar(limpio, x) == evaluar(da, x)
        p, q = [1, *coeficientes(0)], [1, *coeficientes(0)]
        assert multiplicar_de_golpe(p, q) == (Polinomio(p) * Polinomio(q)).coeficientes
    for k in range(6):
        p, q = ([azar.randint(-9, 9) for _ in range(2**k)] for _ in range(2))
        assert karatsuba(p, q) == multiplicar_por_columnas(p, q)


def test_dividir_deshace_la_multiplicacion():
    for _ in range(300):
        p, q = coeficientes(hasta=7), [azar.choice([-4, -2, -1, 1, 2, 4]), *coeficientes(hasta=3)]
        cociente, resto = dividir(p, q)
        assert dividir_recursivo(p, q) == (cociente, resto)
        if len(p) >= len(q):  # lo pide, y la ficha lo dice
            assert dividir_en_su_sitio(p, q) == (cociente, resto)
        assert dividir_sin_ceros(p, [0, 0, *q]) == (cociente, resto)
        assert len(resto) == min(len(p), len(q) - 1)
        exacto, sobra = dividir_exacto(p, q)
        for x in range(-3, 4):  # p = q · cociente + resto, en cualquier punto
            assert evaluar(q, x) * evaluar(exacto, x) + evaluar(sobra, x) == evaluar(p, x)
    assert dividir_exacto([0.1, 0.3], [0.1]) == ([1, 3], [])


def test_lo_comun_por_todos_los_caminos():
    for _ in range(300):
        a, b = ([azar.randint(0, 12) for _ in range(azar.randint(0, 9))] for _ in range(2))
        da = interseccion(a, b)
        assert da == {x for x in a for y in b if x == y}
        assert set(interseccion_con_listas(a, b)) == da
        assert interseccion_ordenada(sorted({*a}), sorted({*b})) == sorted(da)
        assert interseccion_en_orden(a, b) == [x for x in a if x in da]
        de_uno = interseccion_de_filas([[x] for x in a], [[x] for x in b])
        assert de_uno == {(x,) for x in da}


def test_repartir_por_todos_los_caminos():
    for _ in range(200):
        gente = [azar.randint(-9, 40) for _ in range(azar.randint(0, 9))]
        k = azar.randint(1, 12)

        def etiqueta(x, k=k):
            return x // k

        def van(x, y):
            return etiqueta(x) == etiqueta(y)

        da = clases(gente, van)
        assert es_equivalencia(gente, van)
        assert clases_con_ejemplo(gente, van) == clases_por_etiqueta(gente, etiqueta) == da
        assert clases_revisadas(gente, van) == da
        assert sorted(map(sorted, clases_en_cadena(gente, van))) == sorted(map(sorted, da))
        assert sum(map(len, da)) == len({*gente}) and set().union(*da) == {*gente}

        # Con una regla que no lo es, el orden cambia el resultado, y con las cadenas no.
        def cerca(x, y):
            return abs(x - y) <= 5

        otro = azar.sample(gente, len(gente))
        assert sorted(map(sorted, clases_en_cadena(gente, cerca))) == sorted(
            map(sorted, clases_en_cadena(otro, cerca))
        )
        if not es_equivalencia(gente, cerca):
            with pytest.raises(ValueError):
                clases_revisadas(gente, cerca)


def test_cuantas_veces_se_pregunta_a_la_regla():
    edades = [23, 31, 27, 45, 38, 24]

    def preguntas(funcion, gente, k=10):
        veces = []

        def van(x, y):
            veces.append((x, y))
            return x // k == y // k

        funcion(gente, van)
        return len(veces)

    assert preguntas(clases, edades) == 18
    assert preguntas(es_equivalencia, edades) == 392
    assert preguntas(clases, [*range(100)]) == 1000


def test_el_codigo_que_se_cuenta_es_el_de_la_libreria():
    """`es_equivalencia` se explica en el texto: tiene que ser la misma que se usa."""
    texto = (FICHAS / "5-relaciones.md").read_text()
    contada = re.search(r"^def es_equivalencia.*?\n    return True\n", texto, re.S | re.M)[0]
    modulo = (Path(algoritmos.__file__).parent / "etapa_8.py").read_text()
    assert contada.strip() == motor.extraer(modulo, "es_equivalencia").strip()


def test_la_torre_de_libros():
    """Los números del problema de cierre."""

    def sobresale(libros):
        return sum(Fraction(1, 2 * k) for k in range(1, libros + 1))

    assert sobresale(4) == Fraction(25, 24)
    assert str(sobresale(20)) == "55835135/31039008"
    decimales = sum([1 / (2 * k) for k in range(1, 21)])
    assert decimales == 1.798869828571841
    assert 1e-17 < abs(Fraction(decimales) - sobresale(20)) < 2e-17
    sin_simplificar = 1
    for k in range(1, 21):
        sin_simplificar *= 2 * k
    assert len(str(sin_simplificar)) == 25 and len("31039008") == 8
    assert len(str(sobresale(1000).denominator)) == 434
    for meta, libros in ((1, 4), (2, 31), (3, 227)):
        assert sobresale(libros - 1) <= meta < sobresale(libros)
