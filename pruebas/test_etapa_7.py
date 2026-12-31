"""Los algoritmos de la etapa 7, y lo que se dice de ellos."""

import math
import random
from itertools import product
from pathlib import Path

import motor
import pytest

from algoritmos import distancia, fibonacci, monedas, particiones, subsecuencia
from algoritmos.variantes import (
    distancia_con_tabla,
    distancia_con_tope,
    distancia_sin_apuntar,
    distancia_sin_tildes,
    fibonacci_con_su_cuaderno,
    fibonacci_de_abajo_arriba,
    fibonacci_doblando,
    fibonacci_por_tramos,
    fibonacci_sin_apuntar,
    monedas_de_una_vez,
    monedas_en_centimos,
    monedas_la_mayor_primero,
    monedas_por_rondas,
    particiones_de_euler,
    particiones_por_tamanos,
    particiones_sin_apuntar,
    subsecuencia_en_dos_filas,
    subsecuencia_recortando,
    subsecuencia_sin_apuntar,
    subsecuencia_sin_mayusculas,
)

azar = random.Random(7)
RAIZ = Path(__file__).parent.parent / "algoritmos"
CODIGO = (RAIZ / "etapa_7.py").read_text()
VARIANTES = (RAIZ / "variantes.py").read_text()
PALABRAS = ["".join(azar.choices("abc", k=azar.randint(0, 7))) for _ in range(120)]
PAREJAS = [*zip(PALABRAS, PALABRAS[1:], strict=False), ("", ""), ("ab", ""), ("", "ab")]


def seguir(funcion, *datos, codigo=CODIGO):
    escritos = ", ".join(map(repr, datos))
    return motor.Ejecucion(motor.extraer(codigo, funcion), f"{funcion}({escritos})")


def llamadas(funcion, *datos, codigo=CODIGO):
    return len(seguir(funcion, *datos, codigo=codigo).llamadas)


def test_fibonacci_por_todos_los_caminos():
    antes, ahora = 0, 1
    cuaderno = {}
    for n in range(200):
        for otra in (fibonacci, fibonacci_doblando, fibonacci_por_tramos):
            assert otra(n, {}) == antes
        assert fibonacci_por_tramos(n, cuaderno) == antes  # con el mismo cuaderno, igual
        assert fibonacci_de_abajo_arriba(n) == fibonacci_con_su_cuaderno(n) == antes
        if n < 18:
            assert fibonacci_sin_apuntar(n) == antes
        antes, ahora = ahora, antes + ahora


def test_subir_una_escalera():
    """Las maneras de verdad: todas las listas de pasos de uno y de dos que llegan arriba."""
    for n in range(1, 12):
        listas = [p for k in range(n) for p in product([1, 2], repeat=k) if sum(p) == n - 1]
        assert fibonacci(n, {}) == max(1, len(listas))


def test_cuanto_se_ahorra_en_la_escalera():
    for n in range(2, 18):
        assert llamadas("fibonacci", n, {}) == 2 * n - 1
        sin = seguir("fibonacci_sin_apuntar", n, codigo=VARIANTES)
        assert sin.veces[2] == 2 * fibonacci(n + 1, {}) - 1
    # Sin apuntar, para llegar al 6 se pregunta tres veces por el 3 y cinco por el 2.
    pide = [x["datos"]["n"] for x in seguir("fibonacci_sin_apuntar", 6, codigo=VARIANTES).llamadas]
    assert pide.count("3") == 3 and pide.count("2") == 5
    # «Más de mil trillones de llamadas», y más de treinta millones de años.
    cien = 2 * fibonacci(101, {}) - 1
    assert cien > 1000 * 10**18 and cien / 1e6 / (365.25 * 24 * 3600) > 30_000_000
    assert llamadas("fibonacci_doblando", 400, {}, codigo=VARIANTES) == 37


def repartos(n, mayor):
    """Todas las maneras, escritas de verdad."""
    if n == 0:
        return [[]]
    return [[mesa, *r] for mesa in range(min(n, mayor), 0, -1) for r in repartos(n - mesa, mesa)]


def test_particiones_por_todos_los_caminos():
    for n, mayor in product(range(13), range(13)):
        cuantas = len(repartos(n, mayor))
        assert particiones(n, mayor, {}) == cuantas
        assert particiones_sin_apuntar(n, mayor) == particiones_por_tamanos(n, mayor) == cuantas
    for n in range(80):
        assert particiones_de_euler(n) == particiones(n, n, {})
    assert particiones_de_euler(200) == 3_972_999_029_388


def test_hay_tantos_repartos_sin_repetir_como_con_mesas_impares():
    for n in range(1, 16):
        todos = repartos(n, n)
        distintos = [r for r in todos if len(set(r)) == len(r)]
        impares = [r for r in todos if all(mesa % 2 for mesa in r)]
        assert len(distintos) == len(impares)
        if n == 10:
            assert (len(distintos), len(todos)) == (10, 42)


def test_cuanto_se_ahorra_en_las_mesas():
    for n, sin, con in ((5, 47, 31), (10, 345, 111), (20, 6173, 421), (40, 455_647, 1641)):
        assert seguir("particiones", n, n, {}).veces[2] == con
        if n < 40:
            otra = seguir("particiones_sin_apuntar", n, n, codigo=VARIANTES)
            assert otra.veces[2] == sin
    cuaderno = {}
    particiones(600, 600, cuaderno)
    assert len(cuaderno) == 180_300


def pagar(total, valores):
    """La respuesta de verdad, probando una moneda, dos, tres…"""
    llega = {0}
    for cuantas in range(total + 1):
        if total in llega:
            return cuantas
        llega = {a + v for a in llega for v in valores if a + v <= total}
    return math.inf


def test_monedas_por_todos_los_caminos():
    for _ in range(300):
        valores = sorted(azar.sample(range(1, 13), azar.randint(1, 4)))
        total = azar.randint(0, 40)
        assert monedas(total, valores) == pagar(total, valores)
        assert monedas_por_rondas(total, valores) == pagar(total, valores)


def test_cuando_acierta_la_mayor_primero():
    euros, britanicas = [1, 2, 5, 10, 20, 50], [1, 3, 6, 12, 24, 30]
    for total in range(400):
        assert monedas_la_mayor_primero(total, euros) == monedas(total, euros)
        assert monedas_de_una_vez(total, [1, 5, 10, 25]) == monedas(total, [1, 5, 10, 25])
    assert monedas_la_mayor_primero(48, britanicas) == 3 and monedas(48, britanicas) == 2
    fallan = [
        n for n in range(11) if monedas_la_mayor_primero(n, [1, 3, 4]) > monedas(n, [1, 3, 4])
    ]
    assert fallan == [6, 10]
    assert monedas_en_centimos(0.3, [0.1, 0.2]) == 2


def se_saca_de(corto, largo):
    quedan = iter(largo)
    return all(letra in quedan for letra in corto)


def test_subsecuencia_por_todos_los_caminos():
    for a, b in PAREJAS:
        comun = subsecuencia(a, b)
        assert se_saca_de(comun, a) and se_saca_de(comun, b)
        elegidas = product([0, 1], repeat=len(a))
        todas = ("".join(x for x, si in zip(a, e, strict=True) if si) for e in elegidas)
        assert len(comun) == max(len(una) for una in todas if se_saca_de(una, b))
        for otra in (
            subsecuencia_sin_apuntar,
            subsecuencia_en_dos_filas,
            subsecuencia_recortando,
            subsecuencia_sin_mayusculas,
        ):
            suya = otra(a, b)
            assert len(suya) == len(comun) and se_saca_de(suya, a) and se_saca_de(suya, b)


def test_cuanto_cuesta_no_apuntar_al_comparar_textos():
    fuente = motor.extraer(VARIANTES, "subsecuencia_sin_apuntar")
    for n, sin in ((4, 139), (8, 25_739)):
        llamada = f"subsecuencia_sin_apuntar({'a' * n!r}, {'b' * n!r})"
        assert motor.Ejecucion(fuente, llamada).veces[2] == sin
    # La de diez letras se cuenta sin ejecutarla: cada llamada hace dos más.
    veces = {}
    for i, j in product(range(11), range(11)):
        veces[i, j] = 1 if not i or not j else 1 + veces[i - 1, j] + veces[i, j - 1]
    assert (veces[4, 4], veces[8, 8], veces[10, 10]) == (139, 25_739, 369_511)
    # Mira desde el final: si acaban igual casi no hay nada que hacer, y si no, se dispara.
    ultima = "abcdefghijkl"
    for otra, cuantas in (("X" + ultima[1:], 14), (ultima[:-1] + "X", 397_229)):
        veces = {}
        for i, j in product(range(13), range(13)):
            if not i or not j:
                veces[i, j] = 1
            elif ultima[i - 1] == otra[j - 1]:
                veces[i, j] = 1 + veces[i - 1, j - 1]
            else:
                veces[i, j] = 1 + veces[i - 1, j] + veces[i, j - 1]
        assert veces[12, 12] == cuantas


def test_distancia_por_todos_los_caminos():
    for a, b in PAREJAS:
        cuantos = distancia(a, b)
        assert distancia_con_tabla(a, b) == distancia_sin_tildes(a, b) == cuantos
        if len(a) + len(b) < 10:
            assert distancia_sin_apuntar(a, b) == cuantos
        for tope in range(5):
            assert distancia_con_tope(a, b, tope) == (cuantos if cuantos <= tope else math.inf)


def un_toque(palabra, letras):
    """Todo lo que se puede escribir quitando, poniendo o cambiando una letra."""
    for i in range(len(palabra) + 1):
        for letra in letras:
            yield palabra[:i] + letra + palabra[i:]
            yield palabra[:i] + letra + palabra[i + 1 :]
        yield palabra[:i] + palabra[i + 1 :]


def test_distancia_es_la_menor_cantidad_de_toques():
    """Dando todos los toques posibles, la palabra sale justo cuando dice la función."""
    for a, b in (("cero", "perro"), ("tren", "tres"), ("sol", "mar"), ("casa", "saca")):
        alcanzadas, toques = {a}, 0
        while b not in alcanzadas:
            alcanzadas = {otra for una in alcanzadas for otra in un_toque(una, {*b})}
            toques += 1
        assert distancia(a, b) == toques


@pytest.mark.parametrize(
    ("a", "b", "con", "sin"),
    [("cero", "perro", 30, 211), ("nevera", "verano", 37, 4315)],
)
def test_cuantas_llamadas_ahorra_la_cache(a, b, con, sin):
    assert llamadas("distancia", a, b) == con
    assert llamadas("distancia", a, b) == con  # cada vez empieza sin recordar nada
    otra = seguir("distancia_sin_apuntar", a, b, codigo=VARIANTES)
    assert otra.veces[2] == sin


def test_rendirse_a_tiempo():
    datos = ("ordenador", "computadora")
    assert llamadas("distancia", *datos) == 108
    assert llamadas("distancia_con_tope", *datos, codigo=VARIANTES) == 41
    # Con palabras el doble de largas, apenas más.
    for a, b, una, doble in (("cero", "perro", 38, 47), ("ordenador", "computadora", 41, 41)):
        assert llamadas("distancia_con_tope", a, b, codigo=VARIANTES) == una
        assert llamadas("distancia_con_tope", a * 2, b * 2, codigo=VARIANTES) == doble
    # Sin recordar, contadas sin ejecutarlas.
    a, b = datos
    veces = {}
    for i, j in product(range(len(a), -1, -1), range(len(b), -1, -1)):
        if i == len(a) or j == len(b):
            veces[i, j] = 1
        elif a[i] == b[j]:
            veces[i, j] = 1 + veces[i + 1, j + 1]
        else:
            veces[i, j] = 1 + veces[i + 1, j] + veces[i, j + 1] + veces[i + 1, j + 1]
    assert veces[0, 0] == 1_641_818
    assert distancia("cero", "computadora") == 9


def test_lo_que_trae_encima_una_funcion():
    """Con `@cache` y sus `import`, para que se pueda copiar entera. Y nada que no use."""
    assert motor.extraer(CODIGO, "distancia").startswith(
        "from functools import cache\n\n@cache\ndef distancia(a, b):\n"
    )
    assert motor.extraer(CODIGO, "monedas").startswith("import math\n\ndef monedas(")
    assert motor.extraer(CODIGO, "fibonacci").startswith("def fibonacci(")
    dos = motor.extraer(CODIGO, "monedas", "distancia")
    assert dos.startswith("import math\nfrom functools import cache\n\ndef monedas(")
    assert dos.count("import") == 2
