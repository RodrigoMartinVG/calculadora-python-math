"""Etapa 16: sacar respuestas fiables de datos con ruido y redondeo."""

import cmath

from .etapa_3 import producto, producto_escalar, transpuesta


def resolver_estable(a, b):
    a = [[float(x) for x in fila] + [y] for fila, y in zip(a, b, strict=True)]
    n = len(a)
    for i in range(n):
        p = max(range(i, n), key=lambda k: abs(a[k][i]))
        a[i], a[p] = a[p], a[i]
        for k in range(i + 1, n):
            factor = a[k][i] / a[i][i]
            a[k] = [x - factor * y for x, y in zip(a[k], a[i], strict=True)]
    solucion = [0.0] * n
    for i in range(n - 1, -1, -1):
        falta = a[i][n] - producto_escalar(a[i][:n], solucion)
        solucion[i] = falta / a[i][i]
    return solucion


def ortogonalizar(vectores):
    base = []
    for v in vectores:
        for u in base:
            sombra = producto_escalar(v, u)
            v = [x - sombra * y for x, y in zip(v, u, strict=True)]
        largo = producto_escalar(v, v) ** 0.5
        if largo > 1e-10:
            base.append([x / largo for x in v])
    return base


def minimos_cuadrados(a, b):
    columnas = transpuesta(a)
    juntas = producto(columnas, a)
    totales = [producto_escalar(columna, b) for columna in columnas]
    return resolver_estable(juntas, totales)


def ajustar_recta(x, y):
    media_x = sum(x) / len(x)
    media_y = sum(y) / len(y)
    juntas = solas = 0
    for a, b in zip(x, y, strict=True):
        juntas += (a - media_x) * (b - media_y)
        solas += (a - media_x) ** 2
    sube = juntas / solas
    return media_y - sube * media_x, sube


def autovalor_dominante(a, vueltas):
    v = [1.0] * len(a)
    for _ in range(vueltas):
        v = [producto_escalar(fila, v) for fila in a]
        cuanto = producto_escalar(v, v) ** 0.5
        v = [x / cuanto for x in v]
    return cuanto, v


def dft(senal):
    n = len(senal)
    notas = []
    for k in range(n):
        giro = cmath.exp(-2j * cmath.pi * k / n)
        suma = 0
        for i in range(n):
            suma += senal[i] * giro**i
        notas.append(suma)
    return notas


def fft(senal):
    n = len(senal)
    if n < 2:
        return senal
    pares = fft(senal[::2])
    impares = fft(senal[1::2])
    notas = [0] * n
    for k in range(n // 2):
        girada = cmath.exp(-2j * cmath.pi * k / n) * impares[k]
        notas[k] = pares[k] + girada
        notas[k + n // 2] = pares[k] - girada
    return notas
