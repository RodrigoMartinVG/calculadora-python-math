"""Los algoritmos de listas, comparados con otra forma de llegar al mismo resultado."""

from algoritmos.etapa_1 import es_primo
from algoritmos.etapa_2 import criba


def test_criba():
    primos = [n for n in range(3000) if es_primo(n)]
    for n in range(-3, 3000):
        assert criba(n) == [p for p in primos if p <= n]
