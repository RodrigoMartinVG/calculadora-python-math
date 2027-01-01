"""Etapa 7: recordar."""

import math
from functools import cache


def fibonacci(n, vistos):
    if n < 2:
        return n
    if n not in vistos:
        con_uno = fibonacci(n - 1, vistos)
        con_dos = fibonacci(n - 2, vistos)
        vistos[n] = con_uno + con_dos
    return vistos[n]


def particiones(n, mayor, vistos):
    if n == 0:
        return 1
    if n < 0 or mayor == 0:
        return 0
    if (n, mayor) not in vistos:
        con = particiones(n - mayor, mayor, vistos)
        sin = particiones(n, mayor - 1, vistos)
        vistos[n, mayor] = con + sin
    return vistos[n, mayor]


def monedas(total, valores):
    minimo = [0] + [math.inf] * total
    for cantidad in range(1, total + 1):
        for valor in valores:
            if valor <= cantidad:
                con_esta = minimo[cantidad - valor] + 1
                minimo[cantidad] = min(minimo[cantidad], con_esta)
    return minimo[total]


def subsecuencia(a, b):
    largo = [[0] * (len(b) + 1) for _ in range(len(a) + 1)]
    for i in range(1, len(a) + 1):
        for j in range(1, len(b) + 1):
            if a[i - 1] == b[j - 1]:
                largo[i][j] = largo[i - 1][j - 1] + 1
            else:
                largo[i][j] = max(largo[i - 1][j], largo[i][j - 1])
    comun = ""
    i, j = len(a), len(b)
    while i > 0 and j > 0:
        if a[i - 1] == b[j - 1]:
            comun = a[i - 1] + comun
            i, j = i - 1, j - 1
        elif largo[i - 1][j] >= largo[i][j - 1]:
            i -= 1
        else:
            j -= 1
    return comun


@cache
def distancia(a, b):
    if a == "" or b == "":
        return len(a) + len(b)
    if a[0] == b[0]:
        return distancia(a[1:], b[1:])
    quitar = distancia(a[1:], b)
    poner = distancia(a, b[1:])
    cambiar = distancia(a[1:], b[1:])
    return 1 + min(quitar, poner, cambiar)
