"""Los algoritmos de listas, comparados con otra forma de llegar al mismo resultado."""

import math
import random

from algoritmos.etapa_1 import es_primo
from algoritmos.etapa_2 import a_base, criba, divisores, es_perfecto, evaluar, factorizar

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
