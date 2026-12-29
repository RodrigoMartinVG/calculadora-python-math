"""El laboratorio: ejecuta bloques de código, uno detrás de otro, en un mismo Python.

Es Python tal como viene. Aquí solo se recoge lo que imprime cada bloque, el valor de su última
línea y los nombres que quedan definidos.
"""

import ast
import base64
import inspect
import io
import json
import os
import re
import sys
import time
import traceback
import warnings
from contextlib import redirect_stderr, redirect_stdout

from motor import forma, texto

import algoritmos

INICIO = "from algoritmos import *"
MAX_SALIDA = 100_000  # caracteres que se guardan de lo que imprime un bloque

# matplotlib dibuja sin abrir una ventana, y cada gráfica se enseña debajo de su bloque.
os.environ["MPLBACKEND"] = "agg"
warnings.filterwarnings("ignore", message="FigureCanvasAgg is non-interactive")

ambiente = {"__name__": "__main__"}
exec(INICIO, ambiente)


class Salida(io.StringIO):
    """Lo que se va imprimiendo. Pasado el tope, el resto se descarta."""

    def write(self, escrito):
        super().write(escrito[: max(0, MAX_SALIDA - self.tell())])
        return len(escrito)


def ejecutar(codigo, numero):
    """Ejecuta un bloque. Si su última línea es una expresión, también da su valor."""
    archivo = f"<bloque {numero}>"
    salida, valor, error = Salida(), None, None
    antes = time.perf_counter()
    with redirect_stdout(salida), redirect_stderr(salida):
        try:
            arbol = ast.parse(codigo, archivo)
            ultima = None
            if arbol.body and isinstance(arbol.body[-1], ast.Expr):
                ultima = ast.Expression(arbol.body.pop().value)
            exec(compile(arbol, archivo, "exec"), ambiente)
            if ultima:
                valor = eval(compile(ultima, archivo, "eval"), ambiente)
            escrito = None if valor is None else escribir(valor)
        except BaseException as fallo:  # también exit(), que apagaría Python
            escrito, error = None, explicar(fallo, numero)
        dibujos = graficas()
    segundos = time.perf_counter() - antes
    return {
        "salida": salida.getvalue(),
        "valor": escrito,
        "forma": forma(valor),
        "graficas": dibujos,
        "error": error,
        "segundos": segundos,
        **definido(),
    }


def graficas():
    """Las gráficas de matplotlib que dejó abiertas el bloque, como imágenes en base 64."""
    plt = sys.modules.get("matplotlib.pyplot")
    imagenes = []
    for n in plt.get_fignums() if plt else []:
        imagen = io.BytesIO()
        plt.figure(n).savefig(imagen, format="png", dpi=160, bbox_inches="tight")
        imagenes.append(base64.b64encode(imagen.getvalue()).decode())
        plt.close(n)
    return imagenes


def escribir(valor):
    try:
        return repr(valor)[:MAX_SALIDA]
    except ValueError:
        return texto(valor)  # Python no escribe números de más de 4300 cifras


def explicar(error, numero):
    """Dónde falló: el bloque y la línea y, si fue dentro de un algoritmo, en cuál."""
    linea, dentro = None, None
    if isinstance(error, SyntaxError):
        linea = error.lineno
    for tramo in traceback.extract_tb(error.__traceback__):
        if bloque := re.fullmatch(r"<bloque (\d+)>", tramo.filename):
            numero, linea, dentro = int(bloque[1]), tramo.lineno, None
        elif "algoritmos" in tramo.filename:
            dentro = tramo.name
    return {
        "tipo": type(error).__name__,
        "mensaje": error.msg if isinstance(error, SyntaxError) else str(error),
        "linea": linea,
        "bloque": numero,
        "dentro": dentro,
    }


def definido():
    """Lo que definió quien escribe y, aparte, los algoritmos que siguen siendo los originales."""
    nombres = [nombre for nombre in ambiente if not nombre.startswith("_")]
    intactos = [n for n in algoritmos.__all__ if ambiente.get(n) is getattr(algoritmos, n)]
    return {
        "nombres": [describir(n, ambiente[n]) for n in nombres if n not in intactos],
        "algoritmos": intactos,
    }


def describir(nombre, valor):
    if inspect.isfunction(valor):
        escrito = f"{nombre}{inspect.signature(valor)}"
    elif inspect.ismodule(valor):
        escrito = "una librería"
    else:
        try:
            escrito = texto(valor)
        except Exception:
            escrito = "no se puede mostrar"
    return {
        "nombre": nombre,
        "tipo": type(valor).__name__,
        "texto": escrito[:5000],
        "forma": forma(valor),
    }


def comprobar(esperada):
    """Compara la variable `respuesta` con la solución de un problema de cierre."""
    if "respuesta" not in ambiente:
        return {"valor": None, "bien": False}
    valor = ambiente["respuesta"]
    try:
        bien = bool(valor == ast.literal_eval(esperada))
    except Exception:
        bien = False
    return {"valor": texto(valor), "bien": bien}


ORDENES = {
    "definido": definido,
    "ejecutar": ejecutar,
    "comprobar": comprobar,
}


def atender(orden, argumentos):
    return json.dumps(ORDENES[orden](*json.loads(argumentos)))
