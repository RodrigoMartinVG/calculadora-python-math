"""Etapa 9: transformar."""

from fractions import Fraction

from .etapa_3 import producto


def determinante_rapido(a):
    a = [[Fraction(x) for x in fila] for fila in a]
    total = 1
    for i in range(len(a)):
        p = i
        while p < len(a) and a[p][i] == 0:
            p += 1
        if p == len(a):
            return 0
        if p != i:
            a[i], a[p] = a[p], a[i]
            total = -total
        total *= a[i][i]
        for k in range(i + 1, len(a)):
            factor = a[k][i] / a[i][i]
            a[k] = [x - factor * y for x, y in zip(a[k], a[i], strict=True)]
    return total


def escalonar(a):
    a = [[Fraction(x) for x in fila] for fila in a]
    rango = 0
    for j in range(len(a[0])):
        p = rango
        while p < len(a) and a[p][j] == 0:
            p += 1
        if p < len(a):
            a[rango], a[p] = a[p], a[rango]
            pivote = a[rango][j]
            a[rango] = [x / pivote for x in a[rango]]
            for i in range(len(a)):
                if i != rango:
                    factor = a[i][j]
                    a[i] = [x - factor * y for x, y in zip(a[i], a[rango], strict=True)]
            rango += 1
    return a, rango


def resolver(a, b):
    ampliada = [fila + [x] for fila, x in zip(a, b, strict=True)]
    reducida, rango = escalonar(ampliada)
    for fila in reducida:
        if not any(fila[:-1]) and fila[-1] != 0:
            raise ValueError("no hay ninguna solución")
    if rango < len(a[0]):
        raise ValueError("hay infinitas soluciones")
    return [fila[-1] for fila in reducida[:rango]]


def identidad(n):
    return [[int(i == j) for j in range(n)] for i in range(n)]


def inversa(a):
    n = len(a)
    ampliada = [fila + otra for fila, otra in zip(a, identidad(n), strict=True)]
    reducida, rango = escalonar(ampliada)
    if [fila[:n] for fila in reducida] != identidad(n):
        raise ValueError("no tiene inversa")
    return [fila[n:] for fila in reducida]


def potencia_matriz(a, n):
    total = identidad(len(a))
    while n > 0:
        if n % 2 == 1:
            total = producto(total, a)
        n = n // 2
        a = producto(a, a)
    return total
