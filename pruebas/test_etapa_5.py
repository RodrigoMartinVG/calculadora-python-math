"""Los algoritmos de la etapa 5, y lo que se dice de ellos."""

import math
import random
from decimal import Decimal
from fractions import Fraction
from pathlib import Path

import motor
import pytest

from algoritmos import biseccion, cifras_binarias, heron
from algoritmos.variantes import (
    biseccion_con_signos,
    biseccion_en_diez,
    biseccion_guardando,
    biseccion_que_comprueba,
    biseccion_sin_margen,
    cifras_con_entero,
    cifras_de_un_decimal,
    cifras_de_una_vez,
    heron_seguro,
    heron_sin_margen,
    raiz_cifra_a_cifra,
    raiz_por_mitades,
    regla_falsa,
)

azar = random.Random(5)
FUENTE = (Path(__file__).parent.parent / "algoritmos" / "etapa_5.py").read_text()


def seguir(expresion):
    return motor.Ejecucion(motor.extraer(FUENTE, expresion.split("(")[0]), expresion)


# Herón


def test_la_raiz_por_todos_los_caminos():
    for _ in range(300):
        x = 10 ** azar.uniform(-3, 6)
        lado = 10 ** azar.uniform(-3, 6)
        assert heron(x, lado) == heron_seguro(x, lado) == pytest.approx(math.sqrt(x), rel=1e-10)
        # Esta llega hasta la última cifra, o hasta la de al lado.
        assert abs(heron_sin_margen(x, lado) - math.sqrt(x)) <= math.ulp(math.sqrt(x))
        assert raiz_por_mitades(x, math.sqrt(x) * 3) == pytest.approx(math.sqrt(x), rel=1e-9)
        assert abs(raiz_cifra_a_cifra(x % 1000, 1) - math.sqrt(x % 1000)) < 1e-9


def test_cada_vuelta_dobla_las_cifras_buenas():
    """El error de una vuelta es el de antes al cuadrado, entre el doble del lado."""
    raiz = Decimal(20).sqrt()
    lados = [Decimal(v["valores"]["lado"]) for v in seguir("heron(20, 10)").vueltas]
    errores = [abs(lado - raiz) for lado in lados]
    for (lado, antes), despues in zip(
        zip(lados[:4], errores[:4], strict=True), errores[1:5], strict=True
    ):
        assert float(despues) == pytest.approx(float(antes**2 / (2 * lado)), rel=1e-3)
    # Lo que dice la ficha: 2 décimas, 4 milésimas y 2 millonésimas.
    assert [f"{e:.0e}" for e in errores[2:5]] == ["2e-1", "4e-3", "2e-6"]


def test_la_raiz_esta_siempre_entre_los_dos_lados():
    for _ in range(200):
        x, lado = azar.uniform(0.1, 1000), azar.uniform(0.1, 1000)
        corto, largo = sorted((lado, x / lado))
        assert corto <= math.sqrt(x) * (1 + 1e-12) and largo * (1 + 1e-12) >= math.sqrt(x)


def test_sin_margen_no_se_llega_a_20_justo():
    """Ni el decimal más cercano a la raíz ni los de al lado dan 20 al multiplicarse."""
    raiz = math.sqrt(20)
    for lado in (math.nextafter(raiz, 0), raiz, math.nextafter(raiz, 9)):
        assert lado * lado != 20
    assert (raiz, raiz * raiz) == (4.47213595499958, 20.000000000000004)


def test_lo_que_calculo_heron():
    """La raíz de 720, desde 27: 26 y cinco sextos, que al cuadrado se pasa en 1/36."""
    lado = (27 + Fraction(720, 27)) / 2
    assert lado == 26 + Fraction(5, 6) and lado**2 - 720 == Fraction(1, 36)


def test_con_que_intentos_bastan_tres_vueltas():
    """La ficha lo pregunta: con los lados que se pueden elegir en el dibujo, solo el 4.5."""
    cuantas = {k / 2: seguir(f"heron(20, {k / 2})").total_vueltas for k in range(2, 45)}
    assert [lado for lado, vueltas in cuantas.items() if vueltas == 3] == [4.5]


# Punto flotante


def test_las_cifras_por_todos_los_caminos():
    for den in range(1, 60):
        for num in range(den):
            cifras = cifras_binarias(num, den, 40)
            assert int(cifras, 2) == num * 2**40 // den
            assert cifras == cifras_de_una_vez(num, den, 40) or num == 0
            assert cifras == cifras_de_un_decimal(num, den, 40)
            assert cifras_con_entero(num, den, 40) == "0." + cifras


def test_con_parte_entera_y_con_signo():
    for num in range(-50, 50):
        cifras = cifras_con_entero(num, 7, 20)
        entero, resto = cifras.lstrip("-").split(".")
        vale = Fraction(int(entero, 2)) + Fraction(int(resto, 2), 2**20)
        assert 0 <= Fraction(abs(num), 7) - vale < Fraction(1, 2**20)
        assert cifras.startswith("-") == (num < 0)


def test_solo_se_acaban_las_que_tienen_solo_doses():
    for den in range(1, 80):
        for num in range(den):
            abajo = Fraction(num, den).denominator
            se_acaba = "1" not in cifras_binarias(num, den, 200)[10:]
            assert se_acaba == (abajo & (abajo - 1) == 0)


def test_lo_que_guarda_python():
    assert (0.1).as_integer_ratio() == (3602879701896397, 2**55)
    guardado = cifras_de_un_decimal(1, 10, 60)
    assert Fraction(int(guardado, 2), 2**60) == Fraction(0.1) > Fraction(1, 10)
    assert guardado.index("1") == 3 and guardado.rindex("1") < 3 + 53
    # Los dos se pasan, y por eso la suma también.
    assert Fraction(0.1) > Fraction(1, 10) and Fraction(0.2) > Fraction(2, 10)
    assert 0.1 + 0.2 == math.nextafter(0.3, 1)


def test_el_reloj_del_patriot():
    """24 cifras contando la de delante de la coma: 100 horas de décimas, 0,34 segundos."""
    decima = Fraction(int(cifras_binarias(1, 10, 23), 2), 2**23)
    assert round(float(100 * 3600 * 10 * (Fraction(1, 10) - decima)), 2) == 0.34


# Bisección

FUNCIONES = [
    (lambda x: 7.3 - x, 0, 10, 7.3),
    (lambda x: x**2 - 2, 0, 2, math.sqrt(2)),
    (lambda x: x**3 - 100, 0, 10, 100 ** (1 / 3)),
    (math.cos, 1, 2, math.pi / 2),
    (lambda x: 4 - 0.02 * x**3, 0, 8, 200 ** (1 / 3)),
]


def test_el_cero_por_todos_los_caminos():
    for f, a, b, cero in FUNCIONES:
        for buscar in (
            biseccion,
            biseccion_en_diez,
            biseccion_guardando,
            biseccion_con_signos,
            biseccion_que_comprueba,
            biseccion_sin_margen,
            regla_falsa,
        ):
            assert buscar(f, a, b) == pytest.approx(cero, abs=1e-10), buscar.__name__


def test_cada_vuelta_parte_el_tramo_por_la_mitad():
    vueltas = seguir("biseccion(lambda x: 11 - x, 0, 16)").vueltas
    anchos = [float(v["valores"]["b"]) - float(v["valores"]["a"]) for v in vueltas]
    assert anchos == [16 / 2**k for k in range(len(anchos))]


def test_cada_vuelta_es_una_cifra_binaria():
    """A la izquierda, un 0; a la derecha, un 1: son las cifras del resultado."""
    for num, den in ((1, 10), (1, 3), (5, 7)):
        a, b, cifras = 0, 1, ""
        for _ in range(30):
            medio = (a + b) / 2
            if num / den < medio:
                b, cifras = medio, cifras + "0"
            else:
                a, cifras = medio, cifras + "1"
        assert cifras == cifras_binarias(num, den, 30)


def test_con_nueve_preguntas_se_sabe_el_minuto():
    a, b = 0, 8
    for _ in range(9):
        medio = (a + b) / 2
        a, b = (medio, b) if 4 - 0.02 * medio**3 > 0 else (a, medio)
    assert (b - a) * 60 < 1
    cero = biseccion(lambda hora: 4 - 0.02 * hora**3, 0, 8)
    assert (int(cero), round(cero % 1 * 60)) == (5, 51)
