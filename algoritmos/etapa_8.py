"""Etapa 8: construir objetos."""

from .etapa_1 import mcd
from .etapa_2 import evaluar


class Fraccion:
    def __init__(self, num, den):
        if den == 0:
            raise ZeroDivisionError("el denominador no puede ser 0")
        comun = mcd(num, den)
        self.num = num // comun
        self.den = den // comun

    def __add__(self, otra):
        den = self.den * otra.den
        num = self.num * otra.den + otra.num * self.den
        return Fraccion(num, den)

    def __mul__(self, otra):
        return Fraccion(self.num * otra.num, self.den * otra.den)

    def __eq__(self, otra):
        return self.num == otra.num and self.den == otra.den

    def __repr__(self):
        return f"{self.num}/{self.den}"


class Polinomio:
    def __init__(self, coeficientes):
        self.coeficientes = coeficientes

    def __call__(self, x):
        return evaluar(self.coeficientes, x)

    def __mul__(self, otro):
        largo = len(self.coeficientes) + len(otro.coeficientes) - 1
        total = [0] * largo
        for i, a in enumerate(self.coeficientes):
            for j, b in enumerate(otro.coeficientes):
                total[i + j] += a * b
        return Polinomio(total)

    def __repr__(self):
        return f"Polinomio({self.coeficientes})"


def dividir(p, q):
    resto = list(p)
    cociente = []
    for i in range(len(p) - len(q) + 1):
        factor = resto[i] / q[0]
        cociente.append(factor)
        for j, c in enumerate(q):
            resto[i + j] -= factor * c
    return cociente, resto[len(cociente) :]


def interseccion(a, b):
    buscados = set(b)
    comunes = set()
    for x in a:
        if x in buscados:
            comunes.add(x)
    return comunes


def clases(elementos, relacion):
    grupos = []
    vistos = set()
    for x in elementos:
        if x not in vistos:
            grupo = set()
            for y in elementos:
                if relacion(x, y):
                    grupo.add(y)
            grupos.append(grupo)
            vistos = vistos | grupo
    return grupos


def es_equivalencia(elementos, relacion):
    if not all(relacion(x, x) for x in elementos):
        return False
    for x in elementos:
        for y in elementos:
            if relacion(x, y) and not relacion(y, x):
                return False
            for z in elementos:
                if relacion(x, y) and relacion(y, z) and not relacion(x, z):
                    return False
    return True
