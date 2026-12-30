"""El laboratorio: ejecuta bloques de código, uno detrás de otro, en un mismo Python.

Es Python tal como viene. Aquí solo se recoge lo que imprime cada bloque, el valor de su última
línea, los nombres que quedan definidos y los archivos que cambian.
"""

import ast
import base64
import builtins
import inspect
import io
import json
import keyword
import math
import os
import re
import sys
import time
import traceback
import zipfile
from contextlib import redirect_stderr, redirect_stdout
from importlib import metadata
from pathlib import Path

import carpeta
import colores
import pasar
from motor import forma, texto
from vistas import vista

import algoritmos

INICIO = "from algoritmos import *"
MAX_SALIDA = 100_000  # caracteres que se guardan de lo que imprime un bloque

# matplotlib dibuja sin abrir una ventana, y cada gráfica se enseña debajo de su bloque.
os.environ["MPLBACKEND"] = "module://_dibujar"
# Está junto a este archivo, y Python solo lo busca ahí si no lo encuentra antes.
sys.path.append(os.path.dirname(os.path.abspath(__file__)))

ambiente = {"__name__": "__main__"}
con_asterisco = set()
exec(INICIO, ambiente)

carpeta.abrir()


class Salida(io.StringIO):
    """Lo que se va imprimiendo. Pasado el tope, el resto se descarta."""

    def write(self, escrito):
        super().write(escrito[: max(0, MAX_SALIDA - self.tell())])
        return len(escrito)


def ejecutar(codigo, numero, archivos, oscuro=False):
    """Ejecuta un bloque. Si su última línea es una expresión, también da su valor."""
    carpeta.poner(archivos)
    colores.vestir(oscuro)
    return correr(codigo, f"<bloque {numero}>", ambiente, numero)


def ejecutar_archivo(nombre, archivos, oscuro=False):
    """Ejecuta un archivo entero, como `python nombre.py`: no ve lo que hay en el cuaderno."""
    carpeta.poner(archivos)
    colores.vestir(oscuro)
    ruta = os.path.join(carpeta.CARPETA, nombre)
    return correr(archivos[nombre], ruta, {"__name__": "__main__", "__file__": ruta}, None)


def correr(codigo, origen, nombres, numero):
    salida, valor, error, visto = Salida(), None, None, None
    antes = time.perf_counter()
    with redirect_stdout(salida), redirect_stderr(salida):
        try:
            arbol = ast.parse(codigo, origen)
            if nombres is ambiente:
                con_asterisco.update(enteras(arbol))
            ultima = None
            if numero and arbol.body and isinstance(arbol.body[-1], ast.Expr):
                ultima = ast.Expression(arbol.body.pop().value)
            exec(compile(arbol, origen, "exec"), nombres)
            if ultima:
                valor = eval(compile(ultima, origen, "eval"), nombres)
            escrito = None if valor is None else escribir(valor)
            visto = escrito and vista(valor, escrito)
        except BaseException as fallo:  # también exit(), que apagaría Python
            escrito, error = None, explicar(fallo, numero)
        dibujos = graficas()
    segundos = time.perf_counter() - antes
    return {
        "salida": salida.getvalue(),
        "valor": escrito,
        "tipo": type(valor).__name__,
        "forma": forma(valor),
        "vista": visto,
        "graficas": dibujos,
        "error": error,
        "segundos": segundos,
        "archivos": carpeta.tomar(),
        **definido(),
    }


def graficas():
    """Lo que dibujó el bloque con matplotlib. Sin haberlo importado, nada."""
    if "matplotlib.pyplot" not in sys.modules:
        return []
    import _dibujar

    return _dibujar.tomar()


def svg(clave):
    """Una gráfica ya enseñada, como SVG. Si ya no está en la memoria, nada."""
    if "matplotlib.pyplot" not in sys.modules:
        return None
    import _dibujar

    return _dibujar.svg(clave)


def escribir(valor):
    try:
        return repr(valor)[:MAX_SALIDA]
    except ValueError:
        return texto(valor)  # Python no escribe números de más de 4300 cifras


def explicar(error, numero):
    """Dónde falló: el bloque o el archivo, la línea y, si fue en un algoritmo, en cuál."""
    lugar = {"linea": None, "bloque": numero, "archivo": None, "dentro": None}
    tramos = [(t.filename, t.lineno, t.name) for t in traceback.extract_tb(error.__traceback__)]
    if isinstance(error, SyntaxError):
        tramos.append((error.filename or "", error.lineno, None))
    for ruta, linea, nombre in tramos:
        if bloque := re.fullmatch(r"<bloque (\d+)>", ruta):
            lugar = {"linea": linea, "bloque": int(bloque[1]), "archivo": None, "dentro": None}
        elif os.path.dirname(ruta) == carpeta.CARPETA:
            archivo = os.path.basename(ruta)
            lugar = {"linea": linea, "bloque": None, "archivo": archivo, "dentro": None}
        elif "algoritmos" in ruta:
            lugar["dentro"] = nombre
    return {
        "tipo": type(error).__name__,
        "mensaje": error.msg if isinstance(error, SyntaxError) else str(error),
        **lugar,
    }


def definido():
    """Lo que definió quien escribe y, aparte, los algoritmos que siguen siendo los originales."""
    nombres = [nombre for nombre in ambiente if not nombre.startswith("_")]
    intactos = [n for n in algoritmos.__all__ if ambiente.get(n) is getattr(algoritmos, n)]
    return {
        "nombres": [
            describir(n, ambiente[n]) | {"traido": traido(n)} for n in nombres if n not in intactos
        ],
        "algoritmos": intactos,
    }


def enteras(arbol):
    """Las librerías de las que un código trae todo, con `from … import *`."""
    traen = (paso for paso in ast.walk(arbol) if isinstance(paso, ast.ImportFrom) and paso.module)
    return {paso.module for paso in traen if paso.names[0].name == "*"}


def traido(nombre):
    """De qué librería vino con `import *`. Son cientos, y no los definió quien escribe."""
    for libreria in con_asterisco:
        modulo = sys.modules.get(libreria)
        suyo = os.path.dirname(getattr(modulo, "__file__", None) or "") == carpeta.CARPETA
        if not suyo and getattr(modulo, nombre, modulo) is ambiente[nombre]:
            return libreria
    return None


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


def mirar(antes, expresion):
    """Lo que daría una expresión, sin que quede nada definido en el cuaderno."""
    try:
        nombres = dict(ambiente)
        exec(antes, nombres)
        valor = eval(expresion, nombres)
        return {"valor": escribir(valor), "forma": forma(valor), "error": None}
    except Exception as fallo:
        return {"valor": None, "forma": None, "error": explicar(fallo, None)}


def curva(codigo, nombre, desde, hasta, tramos):
    """Los valores de una función a lo largo de un intervalo. Donde no existe, None."""
    try:
        nombres = dict(ambiente)
        exec(codigo, nombres)
        funcion = nombres[nombre]
    except Exception as fallo:
        return {"puntos": [], "error": explicar(fallo, None)}
    puntos, error = [], None
    for k in range(tramos + 1):
        x = desde + (hasta - desde) * k / tramos
        x = int(x) if x == int(x) else x  # hay funciones que solo admiten enteros
        try:
            y = float(funcion(x))
            puntos.append([x, y if math.isfinite(y) else None])
        except Exception as fallo:  # no existe ahí, como 1/x en 0
            puntos.append([x, None])
            error = error or explicar(fallo, None)
    vale = any(y is not None for _, y in puntos)
    return {"puntos": puntos, "error": None if vale else error}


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


def ayuda():
    """Lo que dice help() de cada algoritmo."""
    return {n: inspect.getdoc(getattr(algoritmos, n)) for n in algoritmos.__all__}


def completar(escrito):
    """Los nombres que empiezan así o, si hay un punto, lo que tiene ese dato."""
    antes, punto, principio = escrito.rpartition(".")
    if punto:
        try:
            dato = eval(antes, ambiente)  # solo nombres con puntos: lo comprueba el editor
        except Exception:
            return []
        valores = {n: inspect.getattr_static(dato, n, None) for n in dir(dato)}
    else:
        valores = vars(builtins) | ambiente
        valores = dict.fromkeys(keyword.kwlist, keyword) | valores
    return [
        {"nombre": nombre, "clase": clase(valor), "datos": datos(valor)}
        for nombre, valor in sorted(valores.items())
        if nombre.startswith(principio) and (principio.startswith("_") or nombre[0] != "_")
    ][:80]


def clase(valor):
    if valor is keyword:
        return "keyword"
    if inspect.isclass(valor):
        return "class"
    if inspect.ismodule(valor):
        return "namespace"
    return "function" if callable(valor) or inspect.isroutine(valor) else "variable"


def datos(valor):
    """Los datos que pide una función escrita en Python: `(a, b)`."""
    return str(inspect.signature(valor)) if inspect.isfunction(valor) else ""


def separar(codigo):
    """Cómo se llaman las funciones de un bloque, para saber si hay algo que pasar."""
    linea = pasar.error_de(codigo)
    return {"linea": linea, "nombres": [] if linea else list(pasar.separar(codigo)[0])}


def pasar_a(codigo, nombre, contenido):
    """Mueve las funciones de un bloque a un archivo. El bloque se queda con su `import`."""
    if linea := pasar.error_de(contenido):
        return {"linea": linea}
    funciones, resto = pasar.separar(codigo)
    traer = f"from {nombre.removesuffix('.py')} import {', '.join(funciones)}"
    return {
        "linea": None,
        **pasar.guardar(contenido, funciones, ambiente),
        "bloque": f"{traer}\n\n{resto}" if resto else traer,
    }


def traida(nombre):
    """Con qué versión y con qué nombres se importa una librería recién traída."""
    suya = metadata.distribution(nombre)
    modulos = metadata.packages_distributions().items()
    return {
        "nombre": suya.name,
        "version": suya.version,
        "modulos": sorted(m for m, de in modulos if suya.name in de and m.isidentifier()),
    }


def libreria():
    """El código de los algoritmos, archivo por archivo."""
    carpeta_suya = Path(algoritmos.__file__).parent
    return {
        f"algoritmos/{ruta.name}": ruta.read_text(encoding="utf-8")
        for ruta in sorted(carpeta_suya.glob("*.py"))
    }


def empaquetar(codigo, archivos):
    """El cuaderno con los archivos que usa y los algoritmos, en un .zip escrito en base 64."""
    junto = io.BytesIO()
    with zipfile.ZipFile(junto, "w", zipfile.ZIP_DEFLATED) as zip:
        zip.writestr("cuaderno.py", codigo)
        for nombre, contenido in (archivos | libreria()).items():
            zip.writestr(nombre, contenido)
    return base64.b64encode(junto.getvalue()).decode()


ORDENES = {
    "definido": definido,
    "ayuda": ayuda,
    "completar": completar,
    "ejecutar": ejecutar,
    "ejecutar_archivo": ejecutar_archivo,
    "comprobar": comprobar,
    "mirar": mirar,
    "curva": curva,
    "svg": svg,
    "separar": separar,
    "pasar_a": pasar_a,
    "traida": traida,
    "libreria": libreria,
    "empaquetar": empaquetar,
}


def atender(orden, argumentos):
    return json.dumps(ORDENES[orden](*json.loads(argumentos)))
