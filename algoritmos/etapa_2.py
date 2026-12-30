"""Etapa 2: Listas."""


def factorizar(n):
    factores = []
    d = 2
    while d * d <= n:
        if n % d == 0:
            factores.append(d)
            n = n // d
        else:
            d = d + 1
    if n > 1:
        factores.append(n)
    return factores


def divisores(n):
    encontrados = []
    for d in range(1, n + 1):
        if n % d == 0:
            encontrados.append(d)
    return encontrados


def es_perfecto(n):
    suma = 0
    for d in range(1, n):
        if n % d == 0:
            suma = suma + d
    return suma == n


def criba(n):
    primos = []
    tachado = [False] * (n + 1)
    for p in range(2, n + 1):
        if not tachado[p]:
            primos.append(p)
            for multiplo in range(p * p, n + 1, p):
                tachado[multiplo] = True
    return primos


def a_base(n, base):
    cifras = ""
    while n > 0:
        cifra = "0123456789ABCDEF"[n % base]
        cifras = cifra + cifras
        n = n // base
    return cifras


def evaluar(coeficientes, x):
    total = 0
    for c in coeficientes:
        total = total * x + c
    return total
