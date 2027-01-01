"""Los algoritmos de listas, comparados con otra forma de llegar al mismo resultado."""

import math
import random

from algoritmos.etapa_1 import es_primo
from algoritmos.etapa_2 import a_base, criba, divisores, es_perfecto, evaluar, factorizar
from algoritmos.variantes import (
    a_base_con_signo,
    a_base_segura,
    divisores_en_parejas,
    evaluar_con_exponentes,
    factores_cercanos,
    factorizar_con_signo,
    primos_entre,
)

azar = random.Random(1)


def test_factorizar():
    for n in [*range(1, 3000), *(azar.randrange(10**8) for _ in range(300))]:
        factores = factorizar(n)
        assert math.prod(factores) == n
        assert factores == sorted(factores) and all(map(es_primo, factores))


def test_divisores():
    for n in range(1, 500):
        assert divisores(n) == [d for d in range(1, n + 1) if n / d == n // d]
        assert len(divisores(n)) == math.prod(
            factorizar(n).count(p) + 1 for p in set(factorizar(n))
        )


def test_es_perfecto():
    assert [n for n in range(1, 9000) if es_perfecto(n)] == [6, 28, 496, 8128]
    assert es_perfecto(0)  # no lo es: lo avisa su ayuda


def test_criba():
    primos = [n for n in range(3000) if es_primo(n)]
    for n in range(-3, 3000):
        assert criba(n) == [p for p in primos if p <= n]


def test_a_base():
    for n in [*range(1, 2000), *(azar.randrange(1, 10**40) for _ in range(300))]:
        assert a_base(n, 2) == f"{n:b}"
        assert a_base(n, 16) == f"{n:X}"
        for base in range(2, 17):
            assert int(a_base(n, base), base) == n


def test_evaluar():
    for largo in range(8):
        for x in range(-5, 6):
            c = [azar.randrange(-9, 10) for _ in range(largo)]
            assert evaluar(c, x) == sum(a * x**i for i, a in enumerate(reversed(c)))


def test_los_arreglos_aguantan_lo_que_el_algoritmo_no():
    for n in range(-500, 500):
        assert n == 0 or math.prod(factorizar_con_signo(n)) == n
        assert int(a_base_con_signo(n, 2), 2) == n
        for base in range(2, 17):
            assert int(a_base_segura(n, base), base) == n
    for n in range(1, 2000):
        assert divisores_en_parejas(n) == divisores(n)


def test_los_factores_cercanos_son_los_mas_parecidos():
    for n in range(1, 1500, 2):
        chico, grande = factores_cercanos(n)
        assert chico * grande == n
        assert chico == max(d for d in divisores(n) if d * d <= n)


def test_cribar_por_trozos_da_los_mismos_primos():
    todos = criba(5000)
    for _ in range(300):
        desde = azar.randrange(2, 4000)
        hasta = azar.randrange(desde, 5001)
        assert primos_entre(desde, hasta) == [p for p in todos if desde <= p <= hasta]


def test_dar_los_exponentes_es_lo_mismo_que_dar_los_huecos():
    for _ in range(300):
        c = [azar.randrange(-9, 10) for _ in range(azar.randrange(1, 9))]
        x = azar.randrange(-9, 10)
        parejas = [(a, i) for i, a in enumerate(reversed(c)) if a]
        assert evaluar_con_exponentes(parejas, x) == evaluar(c, x)


def test_la_letra_del_documento_descubre_los_errores():
    """Una cifra cambiada, o dos cifras cambiadas de sitio, dan otro resto. Con 20 no siempre."""

    def se_escapan(divisor):
        errores = [cifra * 10**i for cifra in range(1, 10) for i in range(8)]
        errores += [d * (10**i - 10**j) for d in range(1, 10) for i in range(8) for j in range(i)]
        return sum(error % divisor == 0 for error in errores)

    assert se_escapan(23) == 0 and se_escapan(20) > 100


def test_cada_primo_de_unos_da_un_perfecto():
    for primo, perfecto in [(3, 6), (7, 28), (31, 496), (127, 8128), (8191, 33550336)]:
        assert primo * (primo + 1) // 2 == perfecto
        assert sum(divisores_en_parejas(perfecto)) == 2 * perfecto


def test_la_forma_corta_no_termina_con_negativos():
    assert -1 // 2 == -1 and divmod(-1, 2) == (-1, 1)
