"""Cómo se ve un valor cuando hay una forma mejor de leerlo que su texto.

Una fórmula de sympy, en LaTeX. Una matriz de numpy, por filas. Una lista de diccionarios o una
tabla de pandas, por columnas. De todo lo demás, nada: basta con lo que escribe Python.
"""

import re
import sys
from numbers import Number

MAX_FORMULA = 4000  # caracteres: más larga no se lee, y tarda en dibujarse
MAX_LADO = 20  # filas y columnas de una matriz
MAX_FILAS = 200
MAX_COLUMNAS = 50
MAX_CASILLA = 200  # caracteres


def vista(valor, escrito):
    """`escrito` es lo que Python escribe de ese valor."""
    try:
        return formula(valor, escrito) or matriz(valor) or tabla(valor)
    except Exception:  # verlo mejor es un añadido: el valor ya está escrito
        return None


def libreria(nombre):
    """Una librería, solo si ya se ha importado."""
    return sys.modules.get(nombre)


def formula(valor, escrito):
    sympy = libreria("sympy")
    if not sympy or len(escrito) > MAX_FORMULA or not lleva_formula(valor, sympy):
        return None
    latex = en_latex(valor)
    if len(latex) > MAX_FORMULA or sin_adornos(latex) == sin_adornos(escrito):
        return None  # `x`, `120` o `[-2, 2]` no ganan nada
    return {"formula": latex}


def en_latex(valor, **opciones):
    latex = libreria("sympy").latex(valor, **opciones)
    # Lo único que sympy pone con palabras, en una función a trozos.
    latex = latex.replace(r"\text{for}", r"\text{si}")
    return latex.replace(r"\text{otherwise}", r"\text{si no}")


def sin_adornos(texto):
    return re.sub(r"\\left|\\right|\\(?=[{} ])|\s", "", texto)


def lleva_formula(valor, sympy):
    """Es una expresión de sympy, o una lista o un diccionario en el que hay alguna."""
    if isinstance(valor, (sympy.Basic, sympy.MatrixBase)):
        return True
    if isinstance(valor, dict):
        valor = [*valor.keys(), *valor.values()]
    elif not isinstance(valor, (list, tuple, set, frozenset)):
        return False
    return any(lleva_formula(uno, sympy) for uno in valor)


def matriz(valor):
    numpy = libreria("numpy")
    if not numpy or not isinstance(valor, numpy.ndarray) or valor.ndim != 2:
        return None
    if not 0 < min(valor.shape) <= max(valor.shape) <= MAX_LADO:
        return None
    return {"matriz": [[str(casilla) for casilla in fila] for fila in valor]}


def tabla(valor):
    pandas = libreria("pandas")
    if pandas and isinstance(valor, pandas.DataFrame):
        nombres, (total, ancho) = list(valor.columns)[:MAX_COLUMNAS], valor.shape
        visto = valor.iloc[:MAX_FILAS, :MAX_COLUMNAS]
        filas = list(visto.itertuples(index=False, name=None))
        indice = [str(i) for i in visto.index]
    elif es_tabla(valor):
        nombres, indice = list(valor[0])[:MAX_COLUMNAS], None
        total, ancho = len(valor), len(valor[0])
        filas = [[fila[nombre] for nombre in nombres] for fila in valor[:MAX_FILAS]]
    else:
        return None
    columnas = [
        {"nombre": str(nombre), "numero": all(isinstance(fila[i], Number) for fila in filas)}
        for i, nombre in enumerate(nombres)
    ]
    escritas = [[str(casilla)[:MAX_CASILLA] for casilla in fila] for fila in filas]
    return {
        "tabla": {
            "columnas": columnas,
            "filas": escritas,
            "indice": indice,
            "medida": [total, ancho],
        }
    }


def es_tabla(valor):
    """Una lista de diccionarios con las mismas claves, como la que da `csv.DictReader`."""
    return (
        type(valor) is list
        and len(valor) > 0
        and all(type(fila) is dict for fila in valor)
        and len(valor[0]) > 0
        and all(fila.keys() == valor[0].keys() for fila in valor)
    )
