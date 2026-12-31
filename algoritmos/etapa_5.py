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
