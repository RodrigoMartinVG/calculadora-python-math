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
import random
import re
import sys
import time
import timeit
import traceback
import zipfile
from contextlib import contextmanager, redirect_stderr, redirect_stdout
from fractions import Fraction
from importlib import metadata
from pathlib import Path

import carpeta
import colores
import pasar
import pasos
from carpeta import atributos
from copias import aparte, funcion_de, nombres_de
from lectura import leer
from motor import forma, soltar, texto
from pasos import breve
from que_es import que_es
from vistas import vista

import algoritmos

try:
    from _web import decir  # enseña algo en la página antes de terminar
except ImportError:  # fuera del navegador
    decir = None

SUELTO = "<bloque suelto>"  # el código que se sigue paso a paso: no es el de la memoria
INICIO = "from algoritmos import *"
MAX_VISTA = 0.5  # segundos que puede tardar un formulario en probar algo
MEDIDA = 0.02  # segundos que hay que medir para fiarse del reloj de un navegador
MAX_SALIDA = 100_000  # caracteres que se guardan de lo que imprime un bloque
MAX_TEXTO = 5000  # y los que se enseñan de cada valor de la memoria
SEGUIDOS = 200  # las veces que se enseña lo impreso al momento. Después, cada décima de segundo

# matplotlib dibuja sin abrir una ventana, y cada gráfica se enseña debajo de su bloque.
os.environ["MPLBACKEND"] = "module://_dibujar"
# Está junto a este archivo, y Python solo lo busca ahí si no lo encuentra antes.
sys.path.append(os.path.dirname(os.path.abspath(__file__)))

ambiente = {"__name__": "__main__"}
con_asterisco = set()
importados = {}  # cada nombre que se trajo con `import`, y de dónde
escritos = {}  # el código de cada bloque ejecutado, para poder seguir sus funciones
exec(INICIO, ambiente)

carpeta.abrir()


class Salida(io.StringIO):
    """Lo que se va imprimiendo. Pasado el tope, el resto se descarta."""

    def write(self, escrito):
        super().write(escrito[: max(0, MAX_SALIDA - self.tell())])
        return len(escrito)


class SalidaViva(Salida):
    """La de un bloque: además se ve mientras se ejecuta, y queda a la vista si se detiene."""

    dicho = veces = cuando = 0

    def write(self, escrito):
        largo = super().write(escrito)
        if decir and "\n" in escrito:
            ahora = time.monotonic()
            if self.veces < SEGUIDOS or ahora - self.cuando > 0.1:
                nuevo = self.getvalue()[self.dicho :] if self.tell() > self.dicho else ""
                self.dicho, self.veces, self.cuando = self.tell(), self.veces + 1, ahora
                if nuevo:
                    decir(nuevo)
        return largo


def ejecutar(codigo, numero, archivos, oscuro=False, leyendo=False):
    """
    Ejecuta un bloque. Si su última línea es una expresión, también da su valor y, para la
    calculadora, cómo se lee.
    """
    carpeta.poner(archivos)
    colores.vestir(oscuro)
    escritos[f"<bloque {numero}>"] = codigo
    return correr(codigo, f"<bloque {numero}>", ambiente, numero, leyendo)


def ejecutar_archivo(nombre, archivos, oscuro=False):
    """Ejecuta un archivo entero, como `python nombre.py`: no ve lo que hay en el cuaderno."""
    carpeta.poner(archivos)
    colores.vestir(oscuro)
    ruta = os.path.join(carpeta.CARPETA, nombre)
    return correr(archivos[nombre], ruta, {"__name__": "__main__", "__file__": ruta}, None)


def correr(codigo, origen, nombres, numero, leyendo=False):
    salida, valor, error, visto, leido = SalidaViva(), None, None, None, None
    antes = time.perf_counter()
    with redirect_stdout(salida), redirect_stderr(salida):
        try:
            arbol = ast.parse(codigo, origen)
            if nombres is ambiente:
                con_asterisco.update(enteras(arbol))
                importados.update(sueltos(arbol))
            partes = partir(arbol, origen) if numero else [compile(arbol, origen, "exec")]
            for parte in partes:
                valor = eval(parte, nombres)
            escrito = None if valor is None else escribir(valor)
            visto = escrito and vista(valor, escrito)
            leido = leer(valor) if leyendo else None
        except BaseException as fallo:  # también exit(), que apagaría Python
            escrito, error = None, explicar(fallo, numero)
        dibujos = graficas()
    segundos = time.perf_counter() - antes
    cambios, sin_guardar = carpeta.tomar()
    return {
        "salida": salida.getvalue(),
        "valor": escrito,
        "tipo": type(valor).__name__,
        "forma": forma(principio(valor, MAX_SALIDA)),
        "vista": visto,
        "lectura": leido,
        "graficas": dibujos,
        "error": error,
        "segundos": segundos,
        "archivos": cambios,
        "sin_guardar": sin_guardar,
        "atrasados": atrasados(codigo) if nombres is ambiente else [],
        **definido(),
    }


def atrasados(codigo):
    """Los archivos propios que usa un código y que cambiaron después de importarlos."""
    try:
        arbol = ast.parse(codigo)
    except SyntaxError:
        return []
    usados = {nodo.id for nodo in ast.walk(arbol) if isinstance(nodo, ast.Name)}
    viejos = set()
    for valor in (ambiente[nombre] for nombre in usados if nombre in ambiente):
        if inspect.ismodule(valor):
            modulo, igual = valor.__name__, sys.modules.get(valor.__name__) is valor
        elif isinstance(valor, type) or inspect.isfunction(valor):
            modulo = valor.__module__
            ahora = vars(sys.modules[modulo]) if modulo in sys.modules else {}
            igual = ahora.get(valor.__name__) is valor
        else:
            continue
        if f"{modulo}.py" in carpeta.cambiados and not igual:
            viejos.add(f"{modulo}.py")
    return sorted(viejos)


def partir(arbol, origen):
    """Un código listo para ejecutar. Si acaba en una expresión va aparte, porque da un valor."""
    ultima = []
    if arbol.body and isinstance(arbol.body[-1], ast.Expr):
        ultima = [compile(ast.Expression(arbol.body.pop().value), origen, "eval")]
    return [compile(arbol, origen, "exec"), *ultima]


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


def principio(valor, cuantos):
    """De una lista o un texto enormes, lo que basta para enseñar su comienzo."""
    largo = type(valor) in (list, tuple, str, bytes) and len(valor) > cuantos
    return valor[:cuantos] if largo else valor


def escribir(valor):
    try:
        return repr(principio(valor, MAX_SALIDA))[:MAX_SALIDA]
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
        elif ruta == SUELTO:
            lugar = {"linea": linea, "bloque": None, "archivo": None, "dentro": None}
        elif os.path.dirname(ruta) == carpeta.CARPETA:
            archivo = os.path.basename(ruta)
            lugar = {"linea": linea, "bloque": None, "archivo": archivo, "dentro": None}
        elif "algoritmos" in ruta:
            lugar["dentro"] = nombre
    soltar(error)
    mensaje = error.msg if isinstance(error, SyntaxError) else str(error)
    return {
        "tipo": type(error).__name__,
        "mensaje": mensaje,
        **lugar,
        "tapada": tapada(**lugar) if mensaje.endswith("not callable") else None,
        "reservada": reservada(error),
    }


def tapada(linea, bloque, **_):
    """La función de Python que esa línea llama, si una variable se ha quedado con su nombre."""
    lineas = escritos.get(f"<bloque {bloque}>", "").split("\n")
    for nombre in re.findall(r"(\w+)\s*\(", lineas[linea - 1]) if linea else ():
        de_siempre = getattr(builtins, nombre, None) or getattr(algoritmos, nombre, None)
        if callable(de_siempre) and not callable(ambiente.get(nombre, de_siempre)):
            return nombre
    return None


def reservada(error):
    """La palabra de Python que se ha querido usar como nombre, como en `class = 3`."""
    escrita = getattr(error, "text", None) if isinstance(error, SyntaxError) else None
    forma = r"\s*(?:def\s+(\w+)|for\s+(\w+)\s+in\b|(\w+)\s*=(?!=))"
    hallada = re.match(forma, escrita or "")
    nombre = hallada and hallada[hallada.lastindex]
    return nombre if nombre and keyword.iskeyword(nombre) else None


def definido():
    """Lo que definió quien escribe y, aparte, los algoritmos que siguen siendo los originales."""
    nombres = [nombre for nombre in ambiente if not nombre.startswith("_")]
    intactos = [n for n in algoritmos.__all__ if ambiente.get(n) is getattr(algoritmos, n)]
    return {
        "nombres": [
            describir(n, ambiente[n])
            | {"traido": traido(n), "importado": importado(n), "clases": linaje(ambiente[n])}
            for n in nombres
            if n not in intactos
        ],
        "algoritmos": intactos,
    }


def linaje(valor):
    """Su clase y las de las que viene, con su librería: `["sympy.Symbol", "sympy.Expr"…]`."""
    # Una función desconocida de sympy, `Function("y")`, es una clase sin módulo.
    clases = type(valor).__mro__[:-1]
    return [f"{(c.__module__ or '').split('.')[0]}.{c.__name__}" for c in clases]


def enteras(arbol):
    """Las librerías de las que un código trae todo, con `from … import *`."""
    traen = (paso for paso in ast.walk(arbol) if isinstance(paso, ast.ImportFrom) and paso.module)
    return {paso.module for paso in traen if paso.names[0].name == "*"}


def sueltos(arbol):
    """Los nombres que trae cada `import`: `{"plt": ("matplotlib.pyplot", None)}`."""
    nombres = {}
    for paso in ast.walk(arbol):
        if isinstance(paso, ast.Import):
            for uno in paso.names:
                libreria = uno.name if uno.asname else uno.name.split(".")[0]
                nombres[uno.asname or libreria] = libreria, None
        elif isinstance(paso, ast.ImportFrom) and paso.module:
            for uno in paso.names:
                nombres[uno.asname or uno.name] = paso.module, uno.name
    return nombres


def importado(nombre):
    """Si es de una librería y vino con `import`. Lo de un archivo propio es de quien escribe."""
    libreria, suyo = importados.get(nombre, (None, None))
    modulo = sys.modules.get(libreria)
    if not modulo or os.path.dirname(getattr(modulo, "__file__", None) or "") == carpeta.CARPETA:
        return False
    original = getattr(modulo, suyo, None) if suyo else modulo
    return ambiente[nombre] is original  # después pudo pasar a ser otra cosa


def traido(nombre):
    """De qué librería vino con `import *`. Son cientos, y no los definió quien escribe."""
    for libreria in con_asterisco:
        modulo = sys.modules.get(libreria)
        suyo = os.path.dirname(getattr(modulo, "__file__", None) or "") == carpeta.CARPETA
        if not suyo and getattr(modulo, nombre, modulo) is ambiente[nombre]:
            return libreria
    return None


def es_propio(origen):
    """Si un código es de un bloque, de un archivo propio o de los algoritmos."""
    return origen in escritos or os.path.dirname(origen) in (carpeta.CARPETA, carpeta.LIBRERIA)


def describir(nombre, valor):
    funcion = funcion_de(valor)
    if funcion:
        escrito = f"{nombre}{inspect.signature(valor)}"
    elif inspect.ismodule(valor):
        escrito = "una librería"
    elif isinstance(valor, type):
        escrito = "una clase"
    else:
        try:
            escrito = texto(principio(valor, MAX_TEXTO))
        except Exception:
            escrito = "no se puede mostrar"
    guarda = {suyo: breve(x) for suyo, x in atributos(valor).items()}
    if guarda and " object at 0x" in escrito:  # su clase no dice cómo se escribe
        escrito = breve(valor)
    return {
        "nombre": nombre,
        "tipo": type(valor).__name__,
        "texto": escrito[:MAX_TEXTO],
        "forma": forma(principio(valor, MAX_TEXTO)),
        "es": None if funcion else que_es(valor, escrito, ambiente),
        "guarda": guarda or None,
        "propia": bool(funcion) and es_propio(funcion.__code__.co_filename),
    }


def seguir(codigo, nombre, archivos, antes="", archivo=None, vigiladas=(), limpio=False):
    """Un código, paso a paso: entero o, con un nombre, la llamada a esa función.

    `antes` se ejecuta sin verlo: define la función o prepara los datos de la llamada, que en la
    memoria pueden haber cambiado. Con un archivo no se ve lo que hay en el cuaderno, como al
    ejecutarlo. Si es `limpio`, solo se ven los algoritmos de la librería.
    """
    carpeta.poner(archivos)
    origen, nombres = SUELTO, ambiente
    if archivo:
        origen = os.path.join(carpeta.CARPETA, archivo)
        como = Path(archivo).stem if nombre else "__main__"
        nombres = {"__name__": como, "__file__": origen}
    elif limpio:
        nombres = {"__name__": "__main__"}
        exec(INICIO, nombres)
    try:
        previo = compile(antes, origen, "exec")
        # La llamada no es del archivo, aunque use lo que hay en él.
        suyo = "<llamada>" if nombre else origen
        arbol = ast.parse(codigo, suyo)
        partes = partir(ast.parse(codigo, suyo), suyo)
    except SyntaxError as fallo:
        return {"error": explicar(fallo, None)}
    try:
        miradas = [pasos.Vigilada(una) for una in vigiladas]
    except SyntaxError:
        return {"no": "expresion"}
    propio = lambda de: de in (origen, "<llamada>") or es_propio(de)  # noqa: E731
    salida = Salida()
    usados = {nodo.id for nodo in ast.walk(arbol) if isinstance(nodo, ast.Name)}
    usados |= nombres_de(previo) | {nombre, *(n for una in miradas for n in una.nombres)}
    with sin_tocar(usados, nombres, propio), redirect_stdout(salida), redirect_stderr(salida):
        try:
            with redirect_stdout(Salida()), sin_quedarse():
                exec(previo, nombres)
        except (Exception, SystemExit) as fallo:
            return {"error": explicar(fallo, None)}
        except pasos.Basta:
            return {"no": "tarda"}
        hallar = buscador({origen: antes if nombre else codigo}, None if nombre else origen)
        raiz, entradas = None, partes
        if nombre:
            funcion = funcion_de(nombres.get(nombre))
            if not funcion:
                return {"no": "falta"}
            if not hallar(funcion.__code__):
                return {"no": "cambio"}
            entradas = [funcion.__code__]
            if hasattr(nombres[nombre], "cache_clear"):
                nombres[nombre].cache_clear()  # con todo ya guardado, no entraría en la función
        else:
            raiz = pasos.Lugar(arbol, codigo, codigo)
        s = pasos.Seguimiento(hallar, propio, salida, raiz, entradas, miradas)
        valor, fallo = pasos.correr(s, *(lambda p=parte: eval(p, nombres) for parte in partes))
        if not isinstance(fallo, pasos.Basta):
            s.terminar(None if archivo else valor, fallo)
        resultado = None if fallo else pasos.breve(valor)
    detenido = isinstance(fallo, pasos.Basta)
    if detenido:
        soltar(fallo)
    return {
        **s.resumen(),
        "resultado": resultado,
        "perezosa": inspect.isgenerator(valor),
        "detenido": detenido,
        "error": explicar(fallo, None) if fallo and not detenido else None,
    }


def buscador(sueltos, entero):
    """Da el lugar donde está escrita una función. Lo de `entero` se ve entero, y no solo ella."""

    def hallar(codigo):
        origen = codigo.co_filename
        fuente = sueltos.get(origen) or escritos.get(origen)
        if fuente is None:
            fuente = Path(origen).read_text(encoding="utf-8")
        hallada = pasos.buscar(fuente, origen, codigo)
        if not hallada:
            return None
        nodo, primera = hallada
        if origen == entero:
            return pasos.Lugar(nodo, fuente, fuente, nombre=nodo.name)
        visto = pasos.recorte(fuente, nodo, primera)
        # Las líneas llevan el número que tienen en su bloque o en su archivo.
        de_fuera = os.path.dirname(origen) == carpeta.LIBRERIA
        return pasos.Lugar(nodo, fuente, visto, primera, nodo.name, de_fuera)

    return hallar


@contextmanager
def sin_tocar(usados, nombres, propio):
    """Lo que pase dentro no deja nada: ni en la memoria, ni en los archivos, ni en el azar."""
    archivos, azar, estaban = dict(carpeta.puestos), random.getstate(), set(sys.modules)
    suyos = [(vars(modulo), n) for modulo in carpeta.importados() for n in vars(modulo)]
    try:
        with aparte([*suyos, *((nombres, n) for n in usados)], propio, ambiente):
            yield
    finally:
        random.setstate(azar)
        graficas()
        carpeta.tomar()
        carpeta.poner(archivos)
        for modulo in carpeta.importados():
            if modulo.__name__ not in estaban:
                sys.modules.pop(modulo.__name__, None)


@contextmanager
def sin_quedarse():
    """Para lo que lleve demasiado tiempo: un bucle sin fin dejaría Python ocupado para siempre."""
    tope, lineas = time.monotonic() + pasos.MAX_SEGUNDOS, 0

    def vigilar(marco, evento, dato):
        nonlocal lineas
        lineas += 1
        if lineas % 128 == 0 and time.monotonic() > tope:
            raise pasos.Basta
        return vigilar

    sys.settrace(vigilar)
    try:
        yield
    finally:
        sys.settrace(None)


def mirar(antes, expresion):
    """Lo que daría una expresión, sin que quede nada definido en el cuaderno."""
    azar = random.getstate()
    try:
        nombres = dict(ambiente)
        exec(antes, nombres)
        with sin_quedarse():
            valor = eval(expresion, nombres)
        return {"valor": escribir(valor), "forma": forma(valor), "error": None}
    except (Exception, pasos.Basta) as fallo:
        return {"valor": None, "forma": None, "error": explicar(fallo, None)}
    finally:
        random.setstate(azar)
        # Lo que se dibuje al mirar no es del bloque siguiente.
        if dibujar := sys.modules.get("_dibujar"):
            dibujar.plt.close("all")


def curva(codigo, nombre, desde, hasta, tramos):
    """Los valores de una función a lo largo de un intervalo. Donde no existe, None."""
    try:
        nombres = dict(ambiente)
        exec(codigo, nombres)
        funcion = nombres[nombre]
    except Exception as fallo:
        return {"puntos": [], "error": explicar(fallo, None)}
    puntos, error, hondas = [], None, 0
    try:
        with sin_quedarse():
            for k in range(tramos + 1):
                x = desde + (hasta - desde) * k / tramos
                x = int(x) if x == int(x) else x  # hay funciones que solo admiten enteros
                try:
                    y = float(funcion(x))
                    puntos.append([x, y if math.isfinite(y) else None])
                except Exception as fallo:  # no existe ahí, como 1/x en 0
                    puntos.append([x, None])
                    explicado = explicar(fallo, None)
                    error = error or explicado
                    # Cada una tarda. Con decimales, un factorial que se llama a sí mismo no para.
                    hondas += isinstance(fallo, RecursionError)
                    if hondas > 2:
                        break
    except pasos.Basta as fallo:
        return {"puntos": [], "error": explicar(fallo, None)}
    vale = any(y is not None for _, y in puntos)
    return {"puntos": puntos, "error": None if vale else error}


def resolver(filas, resultados):
    """Cuántas soluciones tiene un sistema de ecuaciones y, si es una, cuál. Con fracciones."""
    tabla = [[Fraction(x) for x in [*fila, r]] for fila, r in zip(filas, resultados, strict=True)]
    hechas = 0
    for j in range(len(filas[0])):
        i = next((i for i in range(hechas, len(tabla)) if tabla[i][j]), None)
        if i is None:
            continue
        tabla[hechas], tabla[i] = tabla[i], tabla[hechas]
        pivote = [x / tabla[hechas][j] for x in tabla[hechas]]
        tabla = [[x - fila[j] * p for x, p in zip(fila, pivote, strict=True)] for fila in tabla]
        tabla[hechas] = pivote
        hechas += 1
    if any(fila[-1] for fila in tabla[hechas:]):
        return {"cuantas": "ninguna", "valores": []}
    if hechas < len(filas[0]):
        return {"cuantas": "infinitas", "valores": []}
    return {"cuantas": "una", "valores": [str(fila[-1]) for fila in tabla[:hechas]]}


def comparar(importa, datos, llamadas, tamanos):
    """Si dos llamadas dan lo mismo, y lo que tardan con los tamaños que dé tiempo a probar.

    Empieza por tamaños pequeños y va doblando hasta llegar a cada uno. No pasa al siguiente si
    parece que va a tardar demasiado.
    """
    azar = random.getstate()
    nombres, tiempos, probado = dict(ambiente), [], 0
    todos = sorted({*tamanos, *(2**k for k in range(2, 60) if 2**k < tamanos[-1])})

    def probar(n):
        valor = eval(datos, nombres | {"n": n})
        dan, fila = [], [n]
        for llamada in llamadas:
            copia = list(valor) if isinstance(valor, list) else valor
            suyos = nombres | {"n": n, "datos": copia}
            antes = time.perf_counter()
            dan.append(eval(llamada, suyos))
            fila.append(time.perf_counter() - antes)
        return dan, fila

    try:
        exec(importa, nombres)
        # Vigilar el tiempo lo alarga: el primero va dos veces, y se mide la segunda.
        with sin_quedarse():
            probar(todos[0])
        for n in todos:
            if tiempos and max(tiempos[-1][1:]) * (n / tiempos[-1][0]) ** 3 > MAX_VISTA:
                break
            dan, fila = probar(n)
            tiempos.append(fila)
            probado = n
            if not iguales(*dan):
                return {"distintos": [texto(uno)[:200] for uno in dan], "n": n}
    except (Exception, pasos.Basta) as fallo:
        return {"error": explicar(fallo, None)}
    finally:
        random.setstate(azar)
    return {"n": probado, "tiempos": [fila for fila in tiempos if fila[0] in tamanos]}


def cronometrar(importa, prepara, llamadas, n):
    """Los milisegundos de cada llamada con datos de un tamaño, y si las dos dan lo mismo.

    Una llamada muy corta se repite hasta que haya tiempo que medir. Se mide tres veces y vale la
    menor: lo que sobra en las otras es de lo demás que hace el ordenador. Es la menor la que tiene
    que dar para medir, porque la primera vez se tarda mucho más en casi todo.
    """
    nombres, azar, tiempos = dict(ambiente) | {"n": n}, random.getstate(), []
    try:
        exec(f"{importa}\n{prepara}", nombres)
        for llamada in llamadas:
            reloj, veces = timeit.Timer(llamada, globals=nombres), 1
            while (segundos := min(reloj.repeat(3, veces))) < MEDIDA:
                veces *= 4
            tiempos.append(segundos / veces * 1000)
        dan = [eval(llamada, nombres) for llamada in llamadas]
        return {"tiempos": tiempos, "iguales": iguales(*dan)}
    except Exception as fallo:
        return {"error": explicar(fallo, None)}
    finally:
        random.setstate(azar)


def iguales(uno, otro):
    try:
        if isinstance(uno, float) or isinstance(otro, float):
            return math.isclose(uno, otro, rel_tol=1e-9, abs_tol=1e-9)
        if isinstance(uno, list) and isinstance(otro, list) and len(uno) == len(otro):
            return all(iguales(x, y) for x, y in zip(uno, otro, strict=True))
        return bool(uno == otro)
    except Exception:  # un arreglo de numpy se compara casilla a casilla: se pasa a lista
        uno, otro = (x.tolist() if hasattr(x, "tolist") else x for x in (uno, otro))
        return uno == otro or texto(uno) == texto(otro)


def comprobar(esperada):
    """Compara la variable `respuesta` con la solución de un problema de cierre."""
    if "respuesta" not in ambiente:
        return {"valor": None, "bien": False}
    valor = ambiente["respuesta"]
    try:
        bien = bool(valor == ast.literal_eval(esperada))
    except Exception:
        # Una fracción no se puede leer como un valor: se compara por cómo se escribe.
        bien = str(valor) == esperada
    return {"valor": texto(valor), "bien": bien}


def ayuda():
    """Lo que dice help() de cada algoritmo."""
    return {n: inspect.getdoc(getattr(algoritmos, n)) for n in algoritmos.__all__}


def completar(nombre):
    """Lo que tiene algo que ya existe, como `tabla` o `tabla.columns`."""
    try:
        dato = eval(nombre, ambiente)  # solo nombres con puntos: lo comprueba el editor
    except Exception:
        return []
    return [{"nombre": n, "datos": datos(inspect.getattr_static(dato, n, None))} for n in dir(dato)]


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
    "resolver": resolver,
    "comparar": comparar,
    "cronometrar": cronometrar,
    "seguir": seguir,
    "svg": svg,
    "separar": separar,
    "pasar_a": pasar_a,
    "traida": traida,
    "libreria": libreria,
    "empaquetar": empaquetar,
}


def atender(orden, argumentos):
    return json.dumps(ORDENES[orden](*json.loads(argumentos)))
