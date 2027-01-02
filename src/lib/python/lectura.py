"""Cómo se lee un resultado en la calculadora: su fórmula y, si no es un entero, su decimal.

En el laboratorio se ve lo que escribe Python, y `vistas.py` añade su fórmula. Aquí la fórmula es lo
principal, y cada parte va por su lado: unos autovalores son una lista de grupos.
"""

import re
from itertools import pairwise

from vistas import en_latex, libreria

CIFRAS = 10
CIFRAS_CASILLA = 6  # en una matriz caben menos
LARGO = 60  # caracteres: un número exacto más largo no hay quien lo lea
LARGO_ENTERO = 40  # 2¹⁰⁰ y 30! se leen enteros
LARGO_CASILLA = 30


def leer(valor):
    """Un resultado o, si son varios, `{"varios": […]}`."""
    import sympy  # sin él no se puede escribir la fórmula, aunque la cuenta no lo use

    numpy = libreria("numpy")
    if numpy and isinstance(valor, numpy.ndarray):
        valor = sympy.Matrix(valor.tolist()) if valor.ndim == 2 else valor.tolist()
    elif numpy and isinstance(valor, numpy.generic):
        valor = valor.item()
    if isinstance(valor, (sympy.FiniteSet, set, frozenset)):
        return {"varios": [leer(uno) for uno in ordenados(valor, sympy)], "conjunto": True}
    if isinstance(valor, (list, tuple, sympy.Tuple)):
        return {"varios": [leer(uno) for uno in valor]}
    if valor is None or isinstance(valor, (bool, str)):
        return {"texto": str(valor)}
    if not isinstance(valor, (int, float, complex, sympy.Basic, sympy.MatrixBase)):
        return {"texto": str(valor)}  # una gráfica
    valor = de_vuelta_en_vuelta(sympy.sympify(valor), sympy)
    es_matriz = isinstance(valor, sympy.MatrixBase)
    partes = list(valor) if es_matriz else [valor]
    if any(uno.has(sympy.Float) for uno in partes):
        # Ya viene con decimales, de numpy: los justos para leerlos.
        valor = decimal(valor, es_matriz)
        return escrito(valor, es_matriz)
    leido = escrito(valor, es_matriz)
    if isinstance(valor, (sympy.Interval, sympy.Union)):
        return leido | de_un_intervalo(valor, sympy)
    if all(tiene_decimal(uno, sympy) for uno in partes):
        cerca = decimal(valor, es_matriz)
        suyos = list(cerca) if es_matriz else [cerca]
        largo = LARGO_CASILLA if es_matriz else LARGO_ENTERO if valor.is_Integer else LARGO
        leido["largo"] = any(uno.has(sympy.CRootOf) or len(str(uno)) > largo for uno in partes)
        # `justo`: el decimal es ese número, y no uno que se le acerca. 3/4 es 0.75.
        if leido["largo"] or not all(map(es_entero, partes)):
            leido["decimal"] = formula(cerca)
            leido["justo"] = all(
                uno.is_Rational and uno == sympy.Rational(str(otro))
                for uno, otro in zip(partes, suyos, strict=True)
            )
    return leido


def de_vuelta_en_vuelta(valor, sympy):
    """De {2nπ} y {2nπ + π} hace {nπ}: si van a la misma distancia, son una sola lista."""
    if not isinstance(valor, sympy.Union):
        return valor
    pasos, salidas = set(), []
    for suyo in valor.args:
        if not isinstance(suyo, sympy.ImageSet) or suyo.base_sets != (sympy.S.Integers,):
            return valor
        n = suyo.lamda.variables[0]
        paso = suyo.lamda.expr.diff(n)
        if not paso.is_number or not paso.is_positive:
            return valor
        pasos.add(paso)
        salidas.append(suyo.lamda.expr.subs(n, 0) % paso)
    if len(pasos) > 1 or not all(uno.is_number and uno.is_real for uno in salidas):
        return valor
    paso = pasos.pop() / len(salidas)
    salidas.sort(key=lambda uno: uno.evalf())
    if any(sympy.simplify(b - a - paso) != 0 for a, b in pairwise(salidas)):
        return valor
    return sympy.ImageSet(sympy.Lambda(n, n * paso + salidas[0]), sympy.S.Integers)


def de_un_intervalo(valor, sympy):
    """Los extremos de un intervalo, o de varios, también con decimales."""
    tramos = valor.args if isinstance(valor, sympy.Union) else [valor]
    if not all(isinstance(uno, (sympy.Interval, sympy.FiniteSet)) for uno in tramos):
        return {}
    extremos = [
        uno
        for tramo in tramos
        for uno in (tramo.args[:2] if isinstance(tramo, sympy.Interval) else tramo)
        if not uno.is_infinite
    ]
    if not extremos or not all(tiene_decimal(uno, sympy) for uno in extremos):
        return {}
    if all(uno.is_Integer for uno in extremos) or valor.has(sympy.Float):
        return {}
    return {
        "decimal": formula(valor.evalf(CIFRAS_CASILLA)),
        "justo": False,
        "largo": valor.has(sympy.CRootOf) or len(str(valor)) > 2 * LARGO,
    }


def escrito(valor, es_matriz):
    leido = {"texto": str(valor), "formula": formula(valor)}
    if es_matriz:
        leido["casillas"] = [[str(uno) for uno in fila] for fila in valor.tolist()]
    return leido


def formula(valor):
    """Con ln, que es como se escribe, y sin el `.0` de los decimales redondos."""
    escrita = en_latex(valor, ln_notation=True, inv_trig_style="full")
    return re.sub(r"(?<=\d)\.0(?!\d)", "", escrita)


def es_entero(uno):
    """También 2 + 3i: su decimal no diría nada nuevo."""
    return all(parte.is_Integer for parte in uno.as_real_imag())


def ordenados(conjunto, sympy):
    """Los números, de menor a mayor; después, las palabras, y al final, lo que tiene partes."""

    def sitio(uno):
        if isinstance(uno, str):
            return 1, uno
        if isinstance(uno, (tuple, frozenset)):
            partes = [sitio(otro) for otro in uno]
            return 2, len(partes), sorted(partes) if isinstance(uno, frozenset) else partes
        return 0, sympy.sympify(uno).evalf()

    try:
        return sorted(conjunto, key=sitio)
    except TypeError:
        return list(conjunto)  # con letras o números complejos no hay orden


def tiene_decimal(uno, sympy):
    """Si es un número del que se puede saber el decimal, aunque no se sepa el exacto."""
    if not isinstance(uno, sympy.Expr) or uno.free_symbols:
        return False
    # De una suma sin resolver no se sabe si da algo, y buscarlo puede no acabar.
    sin_numero = (sympy.Sum, sympy.AccumBounds, sympy.nan, sympy.zoo)
    return not uno.has(*sin_numero) and uno not in (sympy.oo, -sympy.oo)


def decimal(valor, es_matriz):
    if es_matriz:
        return valor.evalf(CIFRAS_CASILLA, chop=True)
    import sympy

    # Las que sympy sabe que no tienen fórmula no se dejan medir hasta escribirlas de nuevo.
    valor = valor.replace(
        lambda uno: isinstance(uno, sympy.Integral), lambda uno: sympy.Integral(*uno.args)
    )
    cerca = valor.evalf(CIFRAS)
    # Un número real muy pequeño es ese, y no 0. Lo que sobra al redondear, y no se sabe, se quita.
    return cerca if cerca.is_Float and cerca._prec > 1 else valor.evalf(CIFRAS, chop=True)
