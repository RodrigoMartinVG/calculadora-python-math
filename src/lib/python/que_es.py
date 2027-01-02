"""Qué clase de cosa es un valor, para saber qué se puede hacer con él en la memoria.

`forma`, en `motor.py`, dice cuáles se pueden escribir como dato de una ficha, y son pocas. Aquí
caben todas las del laboratorio, también las de sympy y numpy.
"""

import cmath
import math
from fractions import Fraction

from vistas import MAX_FORMULA, formula, libreria

MAX_LADO = 20  # filas y columnas de una matriz
MAX_MIRAR = 1000  # de una lista más larga no se mira qué lleva
MAX_PUNTOS = 100  # números complejos que se dibujan
CORRIENTES = (int, float)

formulas = {}  # el LaTeX de lo que ya se escribió: se pide después de cada bloque


def que_es(valor, escrito, nombres):
    """La clase y lo que hace falta saber para ofrecer algo, o None si no se reconoce.

    `escrito` es lo que Python escribe de ese valor, y `nombres`, todo lo que hay definido.
    """
    try:
        return (
            de_python(valor)
            or de_sympy(valor, escrito, nombres)
            or de_numpy(valor)
            or de_pandas(valor)
            or de_una_lista(valor)
        )
    except Exception:  # ofrecer algo es un añadido: el valor ya se ve escrito
        return None


def de_python(valor):
    if type(valor) is float:
        return {"clase": "decimal"} if math.isfinite(valor) else None
    if isinstance(valor, Fraction):
        return {"clase": "fraccion"}
    if type(valor) is complex:
        return {"clase": "complejo", "partes": partes([valor])}
    if type(valor) in (set, frozenset):
        return {"clase": "conjunto", "cuantos": len(valor)} if valor else None
    if type(valor) is str:
        return {"clase": "texto"} if valor.strip() else None
    if isinstance(valor, dict) and valor and len(valor) <= MAX_MIRAR:
        cuentas = all(type(x) in CORRIENTES for x in valor.values())
        return {"clase": "cuentas"} if cuentas else None
    return None


def de_sympy(valor, escrito, nombres):
    sympy = libreria("sympy")
    if not sympy or len(escrito) > MAX_FORMULA:
        return None
    if isinstance(valor, sympy.MatrixBase):
        filas = valor[:MAX_LADO, :MAX_LADO].tolist() if len(valor) else []
        return matriz("sympy", filas, valor.shape) | latex(valor, escrito)
    if isinstance(valor, sympy.Expr) and not isinstance(valor, sympy.Symbol):
        if not valor.free_symbols:
            if not valor.is_number or not valor.is_finite or valor.is_real is None:
                return None
            clase = "exacto" if valor.is_real else "exacto_complejo"
            suyas = {} if valor.is_real else {"partes": partes([valor])}
            entero = bool(valor.is_Integer)
            return {"clase": clase, "entero": entero} | suyas | latex(valor, escrito)
        return {"clase": "formula", "letras": letras_de(valor, nombres)} | latex(valor, escrito)
    if isinstance(valor, sympy.Eq) and valor.free_symbols:
        return {"clase": "ecuacion", "letras": letras_de(valor, nombres)} | latex(valor, escrito)
    if isinstance(valor, sympy.FiniteSet) and len(valor):
        juntas = all(isinstance(una, sympy.Tuple) for una in valor)
        return {"clase": "soluciones", "juntas": juntas} | latex(valor, escrito)
    return None


def letras_de(valor, nombres):
    """Cada letra, con el nombre que tiene en el cuaderno: puede ser otro, o ya ser otra cosa."""
    return {
        str(letra): next(
            (n for n, suyo in nombres.items() if type(suyo) is type(letra) and suyo == letra), None
        )
        for letra in sorted(valor.free_symbols, key=str)
    }


def latex(valor, escrito):
    if escrito not in formulas:
        if len(formulas) > MAX_MIRAR:
            formulas.clear()
        formulas[escrito] = formula(valor, escrito)
    return formulas[escrito] or {}


def de_numpy(valor):
    numpy = libreria("numpy")
    if not numpy:
        return None
    if isinstance(valor, numpy.number):
        finito = isinstance(valor, numpy.floating) and numpy.isfinite(valor)
        return {"clase": "decimal"} if finito else None
    if not isinstance(valor, numpy.ndarray) or not valor.size or valor.dtype.kind not in "iufc":
        return None
    compleja = valor.dtype.kind == "c"
    if valor.ndim == 1:
        suyas = {"partes": partes(valor)} if compleja else {}
        cuantos = len(valor)
        return {"clase": "lista", "de": "numpy", "cuantos": cuantos, "compleja": compleja} | suyas
    if valor.ndim == 2 and not compleja:
        return matriz("numpy", valor[:MAX_LADO, :MAX_LADO].tolist(), valor.shape)
    return None


def de_pandas(valor):
    pandas = libreria("pandas")
    if not pandas or not isinstance(valor, pandas.DataFrame):
        return None
    numeros = [c for c in valor.select_dtypes("number") if type(c) is str]
    textos = [c for c in valor.select_dtypes(["object", "str"]) if type(c) is str]
    # Mejor una columna sin huecos.
    primera = lambda suyas: next((c for c in suyas if valor[c].notna().all()), [*suyas, None][0])  # noqa: E731
    return {"clase": "pandas", "numero": primera(numeros), "grupo": primera(textos)}


def de_una_lista(valor):
    if type(valor) is not list or not valor:
        return None
    if all(type(x) in CORRIENTES for x in valor):
        return {"clase": "lista", "de": "lista", "cuantos": len(valor)}
    if len(valor) > MAX_MIRAR:
        return None
    if all(type(fila) is list and fila for fila in valor):
        anchos = {len(fila) for fila in valor}
        if len(anchos) == 1 and all(es_exacto(x) for fila in valor for x in fila):
            return matriz("lista", valor)
    if all(es_exacto(x) for x in valor):
        return {"clase": "lista", "de": "exacta", "cuantos": len(valor)}
    if all(type(x) is complex for x in valor):
        return {"clase": "complejos", "partes": partes(valor)}
    if all(type(x) is str for x in valor):
        return {"clase": "textos"}
    if not all(type(par) in (tuple, list) for par in valor):
        return {"clase": "varios"}
    clases = {tuple(type(x) for x in par) for par in valor}
    if all(len(clase) == 2 and set(clase) <= set(CORRIENTES) for clase in clases):
        return {"clase": "puntos"}
    if clases == {(str, str)}:
        return {"clase": "uniones", "pesada": False}
    if clases <= {(str, str, int), (str, str, float)}:
        return {"clase": "uniones", "pesada": True}
    if clases <= {(str, int), (str, float)}:
        return {"clase": "parejas"}
    return {"clase": "varios"}


def partes(numeros):
    """La parte real y la imaginaria de cada uno, para ponerlos en el plano."""
    suyos = [complex(z) for z in numeros[:MAX_PUNTOS]]
    return [[z.real, z.imag] for z in suyos if cmath.isfinite(z)]


def es_exacto(x):
    """Un número de Python, una fracción o un número de sympy."""
    if type(x) in CORRIENTES or isinstance(x, Fraction):
        return True
    sympy = libreria("sympy")
    return bool(sympy) and isinstance(x, sympy.Expr) and bool(x.is_number and x.is_real)


def matriz(de, filas, medidas=None):
    alto, ancho = medidas or (len(filas), len(filas[0]) if filas else 0)
    if not alto or not ancho:
        return {"clase": None}
    visible = max(alto, ancho) <= MAX_LADO
    return {
        "clase": "matriz",
        "de": de,
        "medidas": [int(alto), int(ancho)],
        "filas": [[str(x) for x in fila] for fila in filas] if visible else None,
    }
