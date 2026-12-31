"""Etapa 5: Acercarse."""


def heron(x, lado):
    while abs(lado * lado - x) > 1e-10 * x:
        otro = x / lado
        lado = (lado + otro) / 2
    return lado


def cifras_binarias(num, den, cuantas):
    cifras = ""
    for _ in range(cuantas):
        num = num * 2
        cifras += str(num // den)
        num = num % den
    return cifras


def biseccion(f, a, b):
    while b - a > 1e-10:
        medio = (a + b) / 2
        if f(a) * f(medio) <= 0:
            b = medio
        else:
            a = medio
    return (a + b) / 2


def derivada(f, x, h=1e-6):
    antes = f(x - h)
    despues = f(x + h)
    return (despues - antes) / (2 * h)


def newton(f, x):
    for _ in range(50):
        if abs(f(x)) < 1e-10:
            return x
        x = x - f(x) / derivada(f, x)
    return None


def trapecio(f, a, b, n):
    ancho = (b - a) / n
    total = 0
    for i in range(n):
        x = a + i * ancho
        total += ancho * (f(x) + f(x + ancho)) / 2
    return total


def punto_medio(f, a, b, n):
    ancho = (b - a) / n
    total = 0
    for i in range(n):
        x = a + i * ancho
        total += ancho * f(x + ancho / 2)
    return total


def simpson(f, a, b, n):
    ancho = (b - a) / n
    total = f(a) + f(b)
    for i in range(1, n):
        if i % 2 == 1:
            total += 4 * f(a + i * ancho)
        else:
            total += 2 * f(a + i * ancho)
    return total * ancho / 3
