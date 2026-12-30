"""El laboratorio: ejecuta bloques de código, uno detrás de otro, en un mismo Python.

Es Python tal como viene. Aquí solo se recoge lo que imprime cada bloque, el valor de su última
línea, los nombres que quedan definidos y los archivos que cambian.
"""

import ast
import base64
import builtins
import importlib
import inspect
import io
import json
import keyword
import os
import re
import sys
import tempfile
import time
import traceback
import warnings
import zipfile
from contextlib import redirect_stderr, redirect_stdout
from importlib import metadata

import pasar
from motor import forma, texto

import algoritmos

INICIO = "from algoritmos import *"
MAX_SALIDA = 100_000  # caracteres que se guardan de lo que imprime un bloque
MAX_ARCHIVO = 1_000_000  # más grandes no caben en lo que guarda el navegador

# matplotlib dibuja sin abrir una ventana, y cada gráfica se enseña debajo de su bloque.
os.environ["MPLBACKEND"] = "agg"
warnings.filterwarnings("ignore", message="FigureCanvasAgg is non-interactive")

ambiente = {"__name__": "__main__"}
exec(INICIO, ambiente)

# Los archivos de quien escribe van en su propia carpeta, la primera donde Python busca.
CARPETA = os.path.realpath(tempfile.mkdtemp())
sys.path.insert(0, CARPETA)
# Sin guardar nada ya preparado: un cambio rápido del mismo tamaño no se notaría.
sys.dont_write_bytecode = True
os.chdir(CARPETA)
puestos = {}  # lo que la web sabe que hay en la carpeta


def poner(archivos):
    """Deja en la carpeta los archivos tal como están en sus pestañas."""
    cambian = {n for n in archivos.keys() | puestos.keys() if archivos.get(n) != puestos.get(n)}
    for nombre in cambian:
        ruta = os.path.join(CARPETA, nombre)
        if nombre in archivos:
            with open(ruta, "w", encoding="utf-8", newline="") as archivo:
                archivo.write(archivos[nombre])
        elif os.path.exists(ruta):
            os.remove(ruta)
    puestos.clear()
    puestos.update(archivos)
    if any(nombre.endswith(".py") for nombre in cambian):
        olvidar_importados()


def olvidar_importados():
    """El próximo `import` de un archivo propio lo lee otra vez."""
    for nombre, modulo in list(sys.modules.items()):
        ruta = getattr(modulo, "__dict__", {}).get("__file__") or ""
        if f"{nombre}.py" in puestos or os.path.dirname(ruta) == CARPETA:
            del sys.modules[nombre]
    importlib.invalidate_caches()


def tomar():
    """Los archivos de texto que un programa creó, cambió o borró. Los borrados, como None."""
    cambios = {nombre: None for nombre in puestos}
    for entrada in os.scandir(CARPETA):
        if not entrada.is_file() or entrada.stat().st_size > MAX_ARCHIVO:
            cambios.pop(entrada.name, None)
            continue
        try:
            with open(entrada.path, encoding="utf-8", newline="") as archivo:
                contenido = archivo.read()
        except UnicodeDecodeError:  # una imagen, por ejemplo
            contenido = puestos.get(entrada.name)
        cambios[entrada.name] = contenido
    cambios = {n: c for n, c in cambios.items() if c != puestos.get(n)}
    puestos.update(cambios)
    for nombre in [n for n, contenido in cambios.items() if contenido is None]:
        del puestos[nombre]
    return cambios


class Salida(io.StringIO):
    """Lo que se va imprimiendo. Pasado el tope, el resto se descarta."""

    def write(self, escrito):
        super().write(escrito[: max(0, MAX_SALIDA - self.tell())])
        return len(escrito)


def ejecutar(codigo, numero, archivos):
    """Ejecuta un bloque. Si su última línea es una expresión, también da su valor."""
    poner(archivos)
    return correr(codigo, f"<bloque {numero}>", ambiente, numero)


def ejecutar_archivo(nombre, archivos):
    """Ejecuta un archivo entero, como `python nombre.py`: no ve lo que hay en el cuaderno."""
    poner(archivos)
    ruta = os.path.join(CARPETA, nombre)
    return correr(archivos[nombre], ruta, {"__name__": "__main__", "__file__": ruta}, None)


def correr(codigo, origen, nombres, numero):
    salida, valor, error = Salida(), None, None
    antes = time.perf_counter()
    with redirect_stdout(salida), redirect_stderr(salida):
        try:
            arbol = ast.parse(codigo, origen)
            ultima = None
            if numero and arbol.body and isinstance(arbol.body[-1], ast.Expr):
                ultima = ast.Expression(arbol.body.pop().value)
            exec(compile(arbol, origen, "exec"), nombres)
            if ultima:
                valor = eval(compile(ultima, origen, "eval"), nombres)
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
        "archivos": tomar(),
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
    """Dónde falló: el bloque o el archivo, la línea y, si fue en un algoritmo, en cuál."""
    lugar = {"linea": None, "bloque": numero, "archivo": None, "dentro": None}
    tramos = [(t.filename, t.lineno, t.name) for t in traceback.extract_tb(error.__traceback__)]
    if isinstance(error, SyntaxError):
        tramos.append((error.filename or "", error.lineno, None))
    for ruta, linea, nombre in tramos:
        if bloque := re.fullmatch(r"<bloque (\d+)>", ruta):
            lugar = {"linea": linea, "bloque": int(bloque[1]), "archivo": None, "dentro": None}
        elif os.path.dirname(ruta) == CARPETA:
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


def empaquetar(codigo, archivos):
    """El cuaderno con los archivos que usa y los algoritmos, en un .zip escrito en base 64."""
    junto = io.BytesIO()
    libreria = os.path.dirname(algoritmos.__file__)
    with zipfile.ZipFile(junto, "w", zipfile.ZIP_DEFLATED) as zip:
        zip.writestr("cuaderno.py", codigo)
        for nombre, contenido in archivos.items():
            zip.writestr(nombre, contenido)
        for nombre in sorted(os.listdir(libreria)):
            if nombre.endswith(".py"):
                zip.write(os.path.join(libreria, nombre), f"algoritmos/{nombre}")
    return base64.b64encode(junto.getvalue()).decode()


ORDENES = {
    "definido": definido,
    "ayuda": ayuda,
    "completar": completar,
    "ejecutar": ejecutar,
    "ejecutar_archivo": ejecutar_archivo,
    "comprobar": comprobar,
    "separar": separar,
    "pasar_a": pasar_a,
    "traida": traida,
    "empaquetar": empaquetar,
}


def atender(orden, argumentos):
    return json.dumps(ORDENES[orden](*json.loads(argumentos)))
