"""Etapa 10: restos y secretos."""

from math import gcd


def cesar(texto, clave):
    cifrado = ""
    for letra in texto:
        if "A" <= letra <= "Z":
            lugar = (ord(letra) - ord("A") + clave) % 26
            letra = chr(ord("A") + lugar)
        cifrado += letra
    return cifrado


def euclides_extendido(a, b):
    x, otra_x = 1, 0
    y, otra_y = 0, 1
    while b != 0:
        cabe = a // b
        a, b = b, a - cabe * b
        x, otra_x = otra_x, x - cabe * otra_x
        y, otra_y = otra_y, y - cabe * otra_y
    return a, x, y


def inverso(a, m):
    divisor, x, y = euclides_extendido(a % m, m)
    if divisor != 1:
        return None
    return x % m


def potencia_modular(base, exp, m):
    total = 1
    while exp > 0:
        if exp % 2 == 1:
            total = total * base % m
        exp = exp // 2
        base = base * base % m
    return total


def desde_restos(restos, modulos):
    x, salto = 0, 1
    for resto, modulo in zip(restos, modulos, strict=True):
        saltos = (resto - x) * pow(salto, -1, modulo) % modulo
        x += salto * saltos
        salto *= modulo
    return x


def azar(semilla, cuantos, por=1103515245, mas=12345, horas=2**31):
    salida = []
    for vez in range(cuantos):
        semilla = (por * semilla + mas) % horas
        salida.append(semilla)
    return salida


def delata(testigo, n):
    impar, mitades = n - 1, 0
    while impar % 2 == 0:
        impar = impar // 2
        mitades += 1
    y = pow(testigo, impar, n)
    if y in (1, n - 1):
        return False
    for vez in range(mitades - 1):
        y = y * y % n
        if y == n - 1:
            return False
    return True


def es_primo_probable(n):
    if n < 4:
        return n > 1
    if n % 2 == 0:
        return False
    for testigo in range(2, min(n - 1, 22)):
        if delata(testigo, n):
            return False
    return True


def crear_claves(p, q):
    n = p * q
    vuelta = (p - 1) * (q - 1)
    e = 3
    while gcd(e, vuelta) != 1:
        e += 2
    d = pow(e, -1, vuelta)
    return (n, e), (n, d)


def cifrar(mensaje, publica):
    n, e = publica
    numero = int.from_bytes(mensaje.encode())
    return pow(numero, e, n)


def descifrar(cifrado, privada):
    n, d = privada
    numero = pow(cifrado, d, n)
    largo = (numero.bit_length() + 7) // 8
    return numero.to_bytes(largo).decode()
