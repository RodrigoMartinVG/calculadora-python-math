"""Etapa 13. Símbolos y árboles."""


def operar(a, signo, b):
    if signo == "+":
        return a + b
    if signo == "-":
        return a - b
    if signo == "*":
        return a * b
    return a / b


def calcular(texto):
    fuerza = {"(": 0, ")": 1, "+": 2, "-": 2, "*": 3, "/": 3}
    numeros, signos = [], []
    for trozo in f"( {texto} )".split():
        if trozo not in fuerza:
            numeros.append(float(trozo))
        elif trozo == "(":
            signos.append(trozo)
        else:
            while fuerza[signos[-1]] >= fuerza[trozo]:
                b, a = numeros.pop(), numeros.pop()
                numeros.append(operar(a, signos.pop(), b))
            if trozo == ")":
                signos.pop()
            else:
                signos.append(trozo)
    return numeros.pop()


class Operacion:
    def __init__(self, a, b):
        self.a = a
        self.b = b

    def __repr__(self):
        return f"( {self.a} {self.signo} {self.b} )"


class Suma(Operacion):
    signo = "+"


class Producto(Operacion):
    signo = "*"


def leer_formula(texto):
    fuerza = {"(": 0, ")": 1, "+": 2, "*": 3}
    partes, signos = [], []
    for trozo in f"( {texto} )".split():
        if trozo not in fuerza:
            partes.append(trozo if trozo.isalpha() else int(trozo))
        elif trozo == "(":
            signos.append(trozo)
        else:
            while fuerza[signos[-1]] >= fuerza[trozo]:
                b, a = partes.pop(), partes.pop()
                partes.append(Suma(a, b) if signos.pop() == "+" else Producto(a, b))
            if trozo == ")":
                signos.pop()
            else:
                signos.append(trozo)
    return partes.pop()


def derivar(e, x):
    if isinstance(e, Suma):
        return Suma(derivar(e.a, x), derivar(e.b, x))
    if isinstance(e, Producto):
        una = Producto(derivar(e.a, x), e.b)
        otra = Producto(e.a, derivar(e.b, x))
        return Suma(una, otra)
    return 1 if e == x else 0


def simplificar(e):
    if not isinstance(e, Operacion):
        return e
    a, b = simplificar(e.a), simplificar(e.b)
    if isinstance(a, int) and isinstance(b, int):
        return operar(a, e.signo, b)
    if isinstance(e, Producto) and 0 in (a, b):
        return 0
    nada = 0 if isinstance(e, Suma) else 1
    if a == nada:
        return b
    if b == nada:
        return a
    return type(e)(a, b)
