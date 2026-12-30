"""Otras formas de los algoritmos del recorrido, para compararlas con la oficial.

Cada una se enseña en el paso «Variantes» de su ficha. Se traen por su nombre:

    from algoritmos.variantes import mcd_restando
"""

from .ayuda import DE_VARIANTES


def mcd_corto(a, b):
    while b:
        a, b = b, a % b
    return a


def mcd_restando(a, b):
    while b != 0:
        while a >= b:
            a = a - b
        resto = a
        a = b
        b = resto
    return a


def mcd_con_negativos(a, b):
    while b != 0:
        resto = a % b
        a = b
        b = resto
    return abs(a)


def multiplicar_sumando(a, b):
    total = 0
    while a > 0:
        total = total + b
        a = a - 1
    return total


def multiplicar_corto_primero(a, b):
    if a > b:
        guardado = a
        a = b
        b = guardado
    total = 0
    while a > 0:
        if a % 2 == 1:
            total = total + b
        a = a // 2
        b = b + b
    return total


def multiplicar_con_signo(a, b):
    if a < 0:
        a = -a
        b = -b
    total = 0
    while a > 0:
        if a % 2 == 1:
            total = total + b
        a = a // 2
        b = b + b
    return total


def potencia_de_una_en_una(base, exp):
    total = 1
    while exp > 0:
        total = total * base
        exp = exp - 1
    return total


def potencia_sin_sobras(base, exp):
    total = 1
    while exp > 1:
        if exp % 2 == 1:
            total = total * base
        exp = exp // 2
        base = base * base
    return total * base


def potencia_con_negativos(base, exp):
    if exp < 0:
        base = 1 / base
        exp = -exp
    total = 1
    while exp > 0:
        if exp % 2 == 1:
            total = total * base
        exp = exp // 2
        base = base * base
    return total


def potencia_segura(base, exp):
    if exp % 1 != 0:
        raise ValueError("el exponente tiene que ser entero")
    if exp < 0:
        base = 1 / base
        exp = -exp
    total = 1
    while exp > 0:
        if exp % 2 == 1:
            total = total * base
        exp = exp // 2
        base = base * base
    return total


def es_primo_probando_todos(n):
    if n < 2:
        return False
    d = 2
    while d < n:
        if n % d == 0:
            return False
        d = d + 1
    return True


def es_primo_impares(n):
    if n < 2:
        return False
    if n % 2 == 0:
        return n == 2
    d = 3
    while d * d <= n:
        if n % d == 0:
            return False
        d = d + 2
    return True


def parece_primo(n):
    if n < 4:
        return n > 1
    return pow(2, n - 1, n) == 1


def raiz_de_uno_en_uno(n):
    lado = 0
    while (lado + 1) * (lado + 1) <= n:
        lado = lado + 1
    return lado


def raiz_heron(n):
    lado = n
    while lado * lado > n:
        lado = (lado + n // lado) // 2
    return lado


def raiz_segura(n):
    if n < 0:
        raise ValueError("un número negativo no tiene raíz")
    bajo = 0
    alto = n + 1
    while alto - bajo > 1:
        medio = (bajo + alto) // 2
        if medio * medio <= n:
            bajo = medio
        else:
            alto = medio
    return bajo


__all__ = list(DE_VARIANTES)
for nombre in __all__:
    globals()[nombre].__doc__ = DE_VARIANTES[nombre]
del nombre
