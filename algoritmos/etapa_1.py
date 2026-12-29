"""Etapa 1: Repetir y decidir. Todos trabajan con números enteros."""


def mcd(a, b):
    while b != 0:
        resto = a % b
        a = b
        b = resto
    return a


def multiplicar(a, b):
    total = 0
    while a > 0:
        if a % 2 == 1:
            total = total + b
        a = a // 2
        b = b + b
    return total


def potencia(base, exp):
    total = 1
    while exp > 0:
        if exp % 2 == 1:
            total = total * base
        exp = exp // 2
        base = base * base
    return total


def es_primo(n):
    if n < 2:
        return False
    d = 2
    while d * d <= n:
        if n % d == 0:
            return False
        d = d + 1
    return True


def raiz(n):
    bajo = 0
    alto = n + 1
    while alto - bajo > 1:
        medio = (bajo + alto) // 2
        if medio * medio <= n:
            bajo = medio
        else:
            alto = medio
    return bajo
