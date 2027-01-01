"""Cada algoritmo se compara con la función oficial de Python."""

import math
import random
from itertools import product

from algoritmos.etapa_1 import es_primo, mcd, multiplicar, potencia, raiz

azar = random.Random(1)
GRANDES = [(azar.randrange(10**30), azar.randrange(10**30)) for _ in range(2000)]
CHICOS = [(a, b) for a in range(60) for b in range(60)]


def test_mcd():
    for a, b in CHICOS + GRANDES:
        assert mcd(a, b) == math.gcd(a, b)
    # Con negativos falla justo cuando lo es el segundo: lo dice «En la práctica».
    for a, b in product(range(-30, 31), repeat=2):
        assert (mcd(a, b) != math.gcd(a, b)) == (b < 0 or (b == 0 and a < 0)), (a, b)


def test_multiplicar():
    for a, b in CHICOS + GRANDES:
        assert multiplicar(a, b) == a * b


def test_potencia():
    for base in range(-6, 13):
        for exp in range(40):
            assert potencia(base, exp) == base**exp


def test_es_primo():
    for n in range(3000):
        assert es_primo(n) == (n > 1 and all(n % d for d in range(2, n)))


def test_raiz():
    for n in list(range(5000)) + [a for a, _ in GRANDES]:
        assert raiz(n) == math.isqrt(n)
