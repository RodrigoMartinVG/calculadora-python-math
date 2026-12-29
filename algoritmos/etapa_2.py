"""Etapa 2: Listas."""


def criba(n):
    primos = []
    tachado = [False] * (n + 1)
    for p in range(2, n + 1):
        if not tachado[p]:
            primos.append(p)
            for multiplo in range(p * p, n + 1, p):
                tachado[multiplo] = True
    return primos
