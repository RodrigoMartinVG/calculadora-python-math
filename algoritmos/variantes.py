"""Otras formas de los algoritmos del recorrido, para compararlas con la oficial.

Cada una se enseña en el paso «Variantes» de su ficha. Se traen por su nombre:

    from algoritmos.variantes import mcd_restando
"""

from .ayuda import DE_VARIANTES
from .etapa_1 import potencia, raiz
from .etapa_2 import criba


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


def factorizar_sin_parar(n):
    factores = []
    d = 2
    while n > 1:
        if n % d == 0:
            factores.append(d)
            n = n // d
        else:
            d = d + 1
    return factores


def factorizar_de_golpe(n):
    factores = []
    d = 2
    while d * d <= n:
        while n % d == 0:
            factores.append(d)
            n = n // d
        d = d + 1
    if n > 1:
        factores.append(n)
    return factores


def factorizar_con_signo(n):
    factores = []
    if n < 0:
        factores.append(-1)
        n = -n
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


def factores_cercanos(n):
    medio = raiz(n)
    if medio * medio < n:
        medio = medio + 1
    lado = raiz(medio * medio - n)
    while medio * medio - lado * lado != n:
        medio = medio + 1
        lado = raiz(medio * medio - n)
    return [medio - lado, medio + lado]


def divisores_hasta_la_mitad(n):
    encontrados = []
    for d in range(1, n // 2 + 1):
        if n % d == 0:
            encontrados.append(d)
    encontrados.append(n)
    return encontrados


def divisores_con_while(n):
    encontrados = []
    d = 1
    while d <= n:
        if n % d == 0:
            encontrados.append(d)
        d = d + 1
    return encontrados


def divisores_segura(n):
    if n < 1:
        raise ValueError("tiene que ser mayor que 0")
    encontrados = []
    for d in range(1, n + 1):
        if n % d == 0:
            encontrados.append(d)
    return encontrados


def divisores_en_parejas(n):
    chicos = []
    grandes = []
    for d in range(1, raiz(n) + 1):
        if n % d == 0:
            chicos.append(d)
            if d != n // d:
                grandes = [n // d] + grandes
    return chicos + grandes


def criba_preguntando(n):
    primos = []
    for candidato in range(2, n + 1):
        d = 2
        while candidato % d != 0:
            d = d + 1
        if d == candidato:
            primos.append(candidato)
    return primos


def criba_en_dos_partes(n):
    tachado = [False] * (n + 1)
    for p in range(2, raiz(n) + 1):
        if not tachado[p]:
            for multiplo in range(p * p, n + 1, p):
                tachado[multiplo] = True
    primos = []
    for p in range(2, n + 1):
        if not tachado[p]:
            primos.append(p)
    return primos


def primos_entre(desde, hasta):
    tachado = [False] * (hasta - desde + 1)
    for p in criba(raiz(hasta)):
        primero = p * p
        if primero < desde:
            primero = (desde + p - 1) // p * p
        for multiplo in range(primero, hasta + 1, p):
            tachado[multiplo - desde] = True
    primos = []
    for n in range(desde, hasta + 1):
        if not tachado[n - desde]:
            primos.append(n)
    return primos


def a_base_desde_la_izquierda(n, base):
    peso = 1
    while peso * base <= n:
        peso = peso * base
    cifras = ""
    while peso > 0:
        cifras = cifras + "0123456789ABCDEF"[n // peso]
        n = n % peso
        peso = peso // base
    return cifras


def a_base_corta(n, base):
    cifras = ""
    while n:
        n, cifra = divmod(n, base)
        cifras = "0123456789ABCDEF"[cifra] + cifras
    return cifras


def a_base_con_cero(n, base):
    if n == 0:
        return "0"
    cifras = ""
    while n > 0:
        cifra = "0123456789ABCDEF"[n % base]
        cifras = cifra + cifras
        n = n // base
    return cifras


def a_base_con_signo(n, base):
    if n == 0:
        return "0"
    signo = ""
    if n < 0:
        signo = "-"
        n = -n
    cifras = ""
    while n > 0:
        cifra = "0123456789ABCDEF"[n % base]
        cifras = cifra + cifras
        n = n // base
    return signo + cifras


def a_base_segura(n, base):
    if base < 2:
        raise ValueError("hacen falta al menos dos cifras")
    if base > 16:
        raise ValueError("solo hay 16 cifras, de la 0 a la F")
    if n == 0:
        return "0"
    signo = ""
    if n < 0:
        signo = "-"
        n = -n
    cifras = ""
    while n > 0:
        cifra = "0123456789ABCDEF"[n % base]
        cifras = cifra + cifras
        n = n // base
    return signo + cifras


def evaluar_por_separado(coeficientes, x):
    total = 0
    exponente = len(coeficientes) - 1
    for c in coeficientes:
        for vez in range(exponente):
            c = c * x
        total = total + c
        exponente = exponente - 1
    return total


def evaluar_desde_el_final(coeficientes, x):
    total = 0
    peso = 1
    for c in reversed(coeficientes):
        total = total + c * peso
        peso = peso * x
    return total


def evaluar_con_exponentes(terminos, x):
    total = 0
    for coeficiente, exponente in terminos:
        total = total + coeficiente * potencia(x, exponente)
    return total


__all__ = list(DE_VARIANTES)
for nombre in __all__:
    globals()[nombre].__doc__ = DE_VARIANTES[nombre]
del nombre
