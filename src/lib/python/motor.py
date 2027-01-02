"""Ejecuta los algoritmos y anota lo que pasa en cada línea.

Lo usan la web (dentro del navegador) y las pruebas de las fichas. Una función puede usar
las demás de la librería `algoritmos`, que no se anotan.
"""

import ast
import builtins
import dis
import inspect
import json
import math
import platform
import random
import re
import sys
from collections import Counter
from copy import deepcopy
from itertools import islice, pairwise
from types import FunctionType

import carpeta
import pasar

import algoritmos
from algoritmos import variantes

ARCHIVO = "<ficha>"
LIMITE = 1_000_000  # líneas ejecutadas antes de detenerse
MAX_PASOS = 2500  # pasos que se guardan para mostrarlos: caben ocho reinas enteras, con 2312
MAX_VUELTAS = 200  # vueltas que se guardan para la tabla
HONDO = 100  # llamadas esperando a partir de las que hay que cuidar el sitio
MAX_ELEMENTOS = 120  # listas más largas se muestran abreviadas
MAX_OBJETOS = 80  # objetos que se dibujan con sus flechas
TRAMOS = 64  # en cuántos trozos se parte una curva para dibujarla
FRACCION = re.compile(r"\bFraction\((-?\d+), (\d+)\)")
CONOCIDAS = {nombre: getattr(algoritmos, nombre) for nombre in algoritmos.__all__}
# El método que ejecuta Python cuando encuentra cada operación entre dos objetos.
METODOS = {
    ast.Add: "__add__",
    ast.Sub: "__sub__",
    ast.Mult: "__mul__",
    ast.Div: "__truediv__",
    ast.Eq: "__eq__",
    ast.Lt: "__lt__",
}


class Detenido(Exception):
    pass


def texto(valor):
    """Escribe un valor; los números y las listas muy largos, abreviados."""
    try:
        return escribir(valor)
    except ValueError, RecursionError:
        return "un valor demasiado largo para mostrarlo"
    except Exception:  # lo que escribe un objeto lo decide su clase, y puede estar a medias
        return f"un objeto {type(valor).__name__} que no se puede escribir"


def escribir(valor):
    if isinstance(valor, random.Random):
        return "un generador de azar"
    if isinstance(valor, int) and not isinstance(valor, bool):
        if valor.bit_length() > 14000:
            return f"un número de unas {int(valor.bit_length() * 0.30103) + 1} cifras"
        cifras = str(valor)
        largo = len(cifras.lstrip("-"))
        if largo > 45:
            return f"{cifras[:12]}…{cifras[-12:]} ({largo} cifras)"
        return cifras
    if type(valor) is list:
        if len(valor) <= MAX_ELEMENTOS:
            return f"[{', '.join(map(escribir, valor))}]"
        puntas = ", ".join(map(escribir, valor[:5])), ", ".join(map(escribir, valor[-3:]))
        return f"[{', …, '.join(puntas)}] ({len(valor)} elementos)"
    if type(valor) is dict and valor:
        if len(valor) <= MAX_ELEMENTOS:
            return f"{{{', '.join(map(pareja, valor.items()))}}}"
        # Solo se escriben las puntas: una red de miles de puntos se vuelve a mirar en cada paso.
        ultimas = [*islice(reversed(valor.items()), 3)][::-1]
        puntas = [", ".join(map(pareja, tres)) for tres in (islice(valor.items(), 5), ultimas)]
        return f"{{{', …, '.join(puntas)}}} ({len(valor)} parejas)"
    if type(valor) is tuple:
        return f"({', '.join(map(escribir, valor))}{',' * (len(valor) == 1)})"
    if type(valor) is set and valor:
        return f"{{{escribir(ordenado(valor))[1:].replace(']', '}', 1)}"
    if isinstance(valor, FunctionType) and valor.__name__.startswith("lambda "):
        return valor.__name__
    return repr(valor)


def pareja(suya):
    return ": ".join(map(escribir, suya))


def en_corto(valor):
    """Para leer un recorrido: las fracciones de Python, como `1/2` y no como `Fraction(1, 2)`."""
    return FRACCION.sub(lambda f: f[1] if f[2] == "1" else f"{f[1]}/{f[2]}", texto(valor))


def ordenado(conjunto):
    """Un conjunto no tiene orden. Para leerlo mejor, se enseña de menor a mayor si se puede."""
    try:
        return sorted(conjunto)
    except TypeError:
        return list(conjunto)


def es_objeto(valor):
    """Si es de una clase escrita en Python, como `Fraccion`, y se puede mirar por dentro."""
    if isinstance(valor, random.Random):  # lo de dentro son 624 números que no dicen nada
        return False
    return hasattr(valor, "__dict__") and isinstance(
        getattr(type(valor), "__init__", None), FunctionType
    )


def sin_escribir(valor):
    """Si es un objeto que no dice cómo se escribe: Python da su dirección, que no cuenta nada."""
    return es_objeto(valor) and type(valor).__repr__ is object.__repr__


def nombrado(valor):
    """Un objeto dentro de otro, por su clase y lo primero que guarda: `Nodo(5)`."""
    if not sin_escribir(valor):
        return en_corto(valor)
    primero = next(iter(vars(valor).values()), "")
    return f"{type(valor).__name__}({'…' if sin_escribir(primero) else en_corto(primero)})"


def lleva_objetos(valor):
    if isinstance(valor, (list, tuple, set)):
        return any(map(lleva_objetos, valor))
    return es_objeto(valor)


def de_la_libreria(valor):
    """Si su clase viene de `algoritmos` y dice cómo se escribe: `1/2` o `( x + 3 )`."""
    suya = type(valor)
    return suya.__module__.startswith("algoritmos") and not sin_escribir(valor)


def por_dentro(variables):
    """Un objeto se enseña por dentro, con los nombres del código: `self.num`, `self.den`.

    Si su clase no está a la vista, sino en la librería, se enseña como se escribe.
    """
    vistas = {}
    for nombre, valor in variables.items():
        if es_objeto(valor) and not de_la_libreria(valor):
            vistas |= {f"{nombre}.{suyo}": nombrado(uno) for suyo, uno in vars(valor).items()}
        else:
            vistas[nombre] = en_corto(valor)
    return vistas


class NombrarFunciones(ast.NodeTransformer):
    """Cada `lambda` de una llamada se queda con lo que se escribió como nombre, para enseñarlo."""

    def __init__(self, escrito):
        self.escrito = escrito

    def visit_Lambda(self, nodo):
        nombre = ast.Constant(ast.get_source_segment(self.escrito, nodo))
        return ast.Call(ast.Name("·nombrar", ast.Load()), [nodo, nombre], [])


def nombrar(funcion, nombre):
    funcion.__name__ = nombre
    return funcion


def preparar(expresion, fuente):
    """La llamada lista para ejecutarla, y lo que se sigue: en `mcd(3, 1) / 10`, `mcd`.

    Se busca entre las que están escritas en `fuente`: en `list(recorrer(red, "A"))`, `recorrer`, y
    en `producto(a, inversa(a))`, la de la ficha.

    Si lo primero que se nombra es una clase, también el método que usa la expresión: en
    `Fraccion(1, 3) + Fraccion(1, 6)`, `__add__`.
    """
    arbol = ast.parse(expresion, mode="eval")
    llamadas = [nodo.func for nodo in ast.walk(arbol) if isinstance(nodo, ast.Call)]
    nombres = [uno.id for uno in llamadas if isinstance(uno, ast.Name)]
    escritas = re.findall(r"^(?:def|class) (\w+)", fuente, re.M)
    ajenas = (uno for uno in nombres if not hasattr(builtins, uno))
    # Una cuenta suelta, como `(11 - 1) // 2`, no llama a nadie.
    alguna = next(ajenas, nombres[0] if nombres else "")
    nombre = next((uno for uno in nombres if uno in escritas), alguna)
    metodo = metodo_de(arbol.body)
    arbol = ast.fix_missing_locations(NombrarFunciones(expresion).visit(arbol))
    return compile(arbol, "<llamada>", "eval"), nombre, metodo


def metodo_de(nodo):
    """El que ejecuta una expresión con objetos: `a + b`, `p(3)`, `pila.poner(5)` o `Pila()`."""
    if isinstance(nodo, ast.BinOp):
        return METODOS.get(type(nodo.op))
    if isinstance(nodo, ast.Compare):
        return METODOS.get(type(nodo.ops[0]))
    if isinstance(nodo, ast.Call) and isinstance(nodo.func, ast.Attribute):
        return nodo.func.attr
    if isinstance(nodo, ast.Call) and isinstance(nodo.func, ast.Call):
        return "__call__"
    return "__init__"


def es_clase(fuente, nombre):
    return any(isinstance(n, ast.ClassDef) and n.name == nombre for n in ast.parse(fuente).body)


def entrega(fuente, nombre):
    """Si es una función con `yield`. Lo que da no es un valor: hay que pedírselo, con `list`."""
    suya = [n for n in ast.parse(fuente).body if getattr(n, "name", None) == nombre]
    return any(isinstance(n, ast.Yield | ast.YieldFrom) for f in suya for n in ast.walk(f))


def se_escribe_entera(fuente, nombre):
    """Si para usarla no bastan los datos entre paréntesis: `Fraccion(1, 2) - Fraccion(1, 3)`."""
    return es_clase(fuente, nombre) or entrega(fuente, nombre)


def llenar(plantilla, datos):
    """La expresión de una ficha con sus datos: en `mcd({0}, {1})`, cada uno en su sitio."""
    return re.sub(r"\{(\d+)\}", lambda hueco: datos[int(hueco[1])], plantilla)


def altura(funcion, x):
    """Lo que vale una función, o None si ahí no existe, como 1/x en 0."""
    try:
        y = float(funcion(x))
    except Exception:
        return None
    return y if math.isfinite(y) else None


def salta(funcion, a, b):
    """Si entre dos puntos da un salto. Se busca de cerca dónde cambia: si es una curva, cuanto
    más cerca se mira, menos cambia."""
    una, otra = altura(funcion, a), altura(funcion, b)
    cambia, mitad = abs(una - otra), 0 if una * otra < 0 else (una + otra) / 2
    for _ in range(30):
        medio = (a + b) / 2
        valor = altura(funcion, medio)
        if valor is None:
            return True
        if (una > mitad) != (valor > mitad):
            b, otra = medio, valor
        else:
            a, una = medio, valor
    return abs(una - otra) > cambia / 100


def trazar_curva(funcion, desde, hasta, tramos=TRAMOS):
    """Los valores a lo largo de un tramo, y entre cuáles no se puede dibujar una línea."""
    puntos = [desde + (hasta - desde) * k / tramos for k in range(tramos + 1)]
    valores = [altura(funcion, x) for x in puntos]
    hay = [y for y in valores if y is not None]
    mucho = (max(hay) - min(hay)) / 10 if hay else 0
    huecos = []
    for k, (una, otra) in enumerate(pairwise(valores)):
        # Mirarlo de cerca cuesta: solo donde cruza el 0 o cambia de golpe.
        if una is not None and otra is not None and (una * otra < 0 or abs(una - otra) > mucho):
            if salta(funcion, puntos[k], puntos[k + 1]):
                huecos.append(k)
    return {"desde": desde, "hasta": hasta, "valores": valores, "huecos": huecos}


def ventana(funcion, vistos, empieza):
    """Un tramo redondo donde caben el comienzo y todo lo que se vio, si no se fue muy lejos.

    Mide siempre 1, 1.5, 2, 3, 4, 6, 8… a cada lado: así no cambia con cada dato. Si no hace
    falta mirar por debajo de 0, no se mira.
    """
    lejos = sorted(map(abs, vistos))
    # Con saltos enormes, los que se fueron muy lejos no se enseñan.
    lejos = max(lejos[-1] if lejos[-1] <= 16 else lejos[(len(lejos) - 1) * 4 // 5], abs(empieza))
    lejos = lejos if lejos > 1e-6 else 3
    tope = 2.0 ** math.floor(math.log2(lejos))
    tope = tope * 1.5 if lejos < tope * 1.5 else tope * 2
    valores = [altura(funcion, tope * k / TRAMOS) for k in range(TRAMOS + 1)]
    cruza = any(y is not None and y * (valores[0] or 0) < 0 for y in valores)
    return (0 if cruza and min(vistos) >= 0 else -tope), tope


def repetir(tirada, veces):
    """Cuántas veces sale cada cosa al repetir algo con semillas distintas."""
    return Counter(en_corto(tirada(semilla)) for semilla in range(veces))


def limpio(valor):
    """Listo para el dibujo: solo listas, textos y números que existan."""
    if isinstance(valor, dict):
        return {str(k): limpio(v) for k, v in valor.items()}
    if isinstance(valor, (list, tuple, set)):
        return [limpio(x) for x in (ordenado(valor) if isinstance(valor, set) else valor)]
    if isinstance(valor, float) and not math.isfinite(valor):
        return None
    return valor if isinstance(valor, (int, float, str)) else None


def extraer(modulo, *funciones):
    """El código de esas funciones, separadas por una línea en blanco, y encima lo que traen."""
    lineas, codigos, trae = modulo.split("\n"), {}, {}
    for nodo in ast.parse(modulo).body:
        if isinstance(nodo, (ast.FunctionDef, ast.ClassDef)) and nodo.name in funciones:
            empieza = min([nodo.lineno, *(uno.lineno for uno in nodo.decorator_list)])
            codigos[nodo.name] = "\n".join(lineas[empieza - 1 : nodo.end_lineno])
        elif isinstance(nodo, ast.Import) or (isinstance(nodo, ast.ImportFrom) and not nodo.level):
            trae[ast.unparse(nodo)] = {uno.asname or uno.name for uno in nodo.names}
    codigo = "\n\n".join(codigos[funcion] for funcion in funciones)
    usa = {nodo.id for nodo in ast.walk(ast.parse(codigo)) if isinstance(nodo, ast.Name)}
    encima = "\n".join(linea for linea, nombres in trae.items() if nombres & usa)
    return f"{encima}\n\n{codigo}" if encima else codigo


def buscar_bucles(fuente, funcion):
    """El primer bucle y los que tiene dentro: su línea, la primera de dentro y lo que recorre."""

    def bucles(nodo):
        return [hijo for hijo in ast.walk(nodo) if isinstance(hijo, (ast.While, ast.For))]

    for nodo in ast.walk(ast.parse(fuente)):
        if isinstance(nodo, ast.FunctionDef) and nodo.name == funcion and bucles(nodo):
            return [
                (uno.lineno, uno.body[0].lineno, nombres(getattr(uno, "target", None)))
                for uno in bucles(bucles(nodo)[0])
            ]
    return []


def buscar_apretadas(fuente):
    """Las líneas con una lista hecha de golpe, como `[x * 2 for x in lista]`, o un conjunto."""
    de_golpe = (ast.ListComp, ast.SetComp, ast.DictComp)
    listas = [n for n in ast.walk(ast.parse(fuente)) if isinstance(n, de_golpe)]
    return {linea for n in listas for linea in range(n.lineno, n.end_lineno + 1)}


def se_llama(fuente, funcion):
    """Si una función se usa a sí misma."""
    return any(
        isinstance(hijo, ast.Call) and getattr(hijo.func, "id", None) == funcion
        for nodo in ast.parse(fuente).body
        if isinstance(nodo, ast.FunctionDef) and nodo.name == funcion
        for hijo in ast.walk(nodo)
    )


def nombres(destino):
    return [x.id for x in ast.walk(destino) if isinstance(x, ast.Name)] if destino else []


def soltar(error):
    """Olvida las llamadas que guarda un error, de una en una y empezando por la última.

    Con una recursión sin final son casi mil, cada una sujeta a la anterior. Python las soltaría
    todas de golpe, y en Safari no hay sitio para eso: se rompe y hay que recargar la página.
    """
    tramos, tramo = [], error.__traceback__
    while tramo:
        tramos.append(tramo)
        tramo = tramo.tb_next
    error.__traceback__ = None
    marcos = [suelto.tb_frame for suelto in tramos]
    for suelto in tramos:
        suelto.tb_next = None
    del suelto
    tramos.clear()
    while marcos:
        marcos.pop()


def objetos_de(valores):
    """Todos los objetos a los que se llega desde ahí, aunque sea pasando por otros."""
    vistos, por_ver = {}, list(valores)
    while por_ver:
        uno = por_ver.pop()
        if type(uno) in (list, tuple, set):
            por_ver.extend(uno)
        elif type(uno) is dict:
            por_ver.extend(uno.values())
        elif es_objeto(uno) and id(uno) not in vistos:
            vistos[id(uno)] = uno
            por_ver.extend(vars(uno).values())
    return vistos


def explicar_error(error):
    lineas = [getattr(error, "lineno", None)]
    tramo = error.__traceback__
    while tramo and not isinstance(error, SyntaxError):
        if tramo.tb_frame.f_code.co_filename == ARCHIVO:
            lineas.append(tramo.tb_lineno)
        tramo = tramo.tb_next
    # Con demasiadas llamadas abiertas, lo que interesa es quién hizo la última, y no dónde acabó.
    de_mas = isinstance(error, RecursionError) and len(lineas) > 2
    linea = lineas[-2 if de_mas else -1]
    mensaje = error.msg if isinstance(error, SyntaxError) else str(error)
    soltar(error)
    return {"tipo": type(error).__name__, "mensaje": mensaje, "linea": linea}


# Una expresión entre llaves, que puede llevar dentro otras llaves, como las de un conjunto.
LLAVES = r"\{((?:[^{}]|\{[^{}]*\})+)\}"


class Frase:
    """Un texto con {expresiones} de Python y, si la lleva, la condición para decirlo."""

    def __init__(self, condicion, escrito):
        self.condicion = compile(condicion or "True", "<frase>", "eval")
        trozos = re.split(LLAVES, escrito)
        self.fijos = trozos[::2]
        self.expresiones = [compile(x, "<frase>", "eval") for x in trozos[1::2]]

    def decir(self, variables):
        valores = (eval(x, dict(variables)) for x in self.expresiones)
        dichos = [v if isinstance(v, str) else en_corto(v) for v in valores]
        return "".join(a + b for a, b in zip(self.fijos, [*dichos, ""], strict=True))


def elegir(frases, variables):
    """La primera frase cuya condición se cumple, con los valores del momento."""
    for frase in frases:
        try:
            if eval(frase.condicion, dict(variables)):
                return frase.decir(variables)
        except Exception:
            pass  # con datos raros una frase puede no tener sentido: se prueba la siguiente
    return None


def leer_guion(bloque):
    """'5 si a > 0: a vale {a}.' pasa a {'5': [Frase], ...}. También vale con palabras."""
    guion = {}
    for linea in (bloque or "").split("\n"):
        if linea:
            clave, condicion, escrito = re.fullmatch(r"(\w+)(?: si (.+?))?: (.+)", linea).groups()
            guion.setdefault(clave, []).append(Frase(condicion, escrito))
    return guion


class Ejecucion:
    """Ejecuta una expresión, como mcd(48, 18), y anota cada paso.

    Con `a_secas` no anota nada: es lo que hace falta para comprobar, y tarda varias veces menos.
    """

    marco = valor = inicio = finales = None

    def __init__(
        self,
        fuente,
        expresion,
        invariante=None,
        observar=None,
        frases=None,
        pregunta=None,
        comparar=None,
        curva=None,
        entera=None,
        ademas=None,
        a_secas=False,
    ):
        self.a_secas = a_secas
        self.invariante, self.observar = invariante, observar
        self.frases = leer_guion(frases)
        self.preguntas = [leer_guion(bloque) for bloque in (pregunta or "").split("\n\n")]
        metodos = re.findall(r": \{(.+)\}$", comparar or "", re.M)
        self.comparar = [compile(x, "<comparar>", "eval") for x in metodos]
        self.curva = compile(f"({curva})", "<curva>", "eval") if curva else None
        self.curvas = []
        self.entera = self.ademas = None
        self.visto = {}
        self.lineas = 0
        self.veces = Counter()
        self.inicio = None
        self.pasos, self.vueltas = [], []
        self.total_pasos = self.total_vueltas = self.total_dentro = 0
        self.columnas = self.nuevas = None
        self.condicion = self.primera = None
        self.recorre, self.dentro = [], []
        self.anterior = 0
        self.abierta = None
        self.recursiva = False
        self.llamadas, self.pendientes = [], []
        self.total_llamadas = 0
        self.finales = {}
        self.objetos = {}
        self.apretadas, self.seguida = set(), {}
        self.en_pausa, self.entregado = set(), []
        self.marco = self.roto = None
        self.valor = self.error = None
        self.detenido = False
        self.tope = sys.getrecursionlimit()

        ambiente = dict(CONOCIDAS)
        ambiente["·nombrar"] = nombrar
        try:
            llamada, nombre, metodo = preparar(expresion, fuente)
            ambiente.pop(nombre, None)  # se prueba la que se escribió, no la de la librería
            codigo = compile(fuente, ARCHIVO, "exec")
            self.funcion = metodo if es_clase(fuente, nombre) else nombre
            self.recursiva = se_llama(fuente, self.funcion)
            self.apretadas = buscar_apretadas(fuente)
            # Cuando se llama a sí misma, lo que se cuenta son las llamadas.
            bucles = [] if self.recursiva else buscar_bucles(fuente, self.funcion)
            if bucles:
                self.condicion, self.primera, self.recorre = bucles[0]
                self.dentro = [(condicion, primera) for condicion, primera, _ in bucles[1:]]
            sys.settrace(self.seguir)
            try:
                exec(codigo, ambiente)
                # En los datos se puede usar math, como en `lambda x: math.sin(x)`. El código que
                # se prueba no lo ve: si le hace falta, tiene que traerlo.
                self.valor = eval(llamada, {"math": math} | ambiente)
            finally:
                sys.settrace(None)
                sys.setrecursionlimit(self.tope)
        except Detenido as parada:
            self.detenido = True
            soltar(parada)
        except Exception as error:
            self.error = explicar_error(error)
        if self.inicio and not self.detenido:
            self.entera = self.al_final(entera and f"trazar({entera})")
            self.ademas = limpio(self.al_final(ademas))

    def __del__(self):
        """Vacía los objetos que ya no hacen falta, de uno en uno.

        Al soltar el primero de una cadena, Python suelta a quien apuntaba, ese al suyo, y así. Con
        mil seguidos, al de la web no le queda sitio y se cae entero. Lo que se ha devuelto no se
        toca, porque quien lo pidió puede estar usándolo.
        """
        marco = dict(self.marco.f_locals) if self.marco else {}
        usados = objetos_de([self.valor])
        for cual, objeto in objetos_de([marco, self.finales, self.inicio]).items():
            if cual not in usados:
                vars(objeto).clear()

    def dibujar_objetos(self, variables):
        """Los objetos que han salido hasta ahora, y a cuáles apuntan ellos y las variables.

        Se guardan todos: uno al que ya nadie apunta sigue en el dibujo, suelto. Cada uno es su
        número, siempre el mismo.
        """

        def cual(objeto):
            return self.objetos.setdefault(id(objeto), (len(self.objetos), objeto))[0]

        def flecha(valor):
            return cual(valor) if sin_escribir(valor) else en_corto(valor)

        apuntan = {nombre: cual(uno) for nombre, uno in variables.items() if sin_escribir(uno)}
        dibujados = []
        while len(dibujados) < len(self.objetos) <= MAX_OBJETOS:
            objeto = [uno for _, uno in self.objetos.values()][len(dibujados)]
            datos = {nombre: flecha(valor) for nombre, valor in vars(objeto).items()}
            dibujados.append({"clase": type(objeto).__name__, "datos": datos})
        return {"todos": dibujados, "variables": apuntan} if dibujados else None

    def al_final(self, expresion):
        """Lo que un dibujo necesita y el programa no calcula. Sabe por dónde pasó cada variable."""
        try:
            sabe = CONOCIDAS | self.inicio
            sabe |= {"visto": self.visto, "trazar": trazar_curva, "ventana": ventana}
            sabe |= {"variantes": variantes, "repetir": repetir}
            return eval(expresion, sabe) if expresion else None
        except Exception:
            return None

    def seguir(self, marco, evento, dato):
        if marco.f_code.co_filename != ARCHIVO:
            return None
        if evento == "line":
            self.lineas += 1
            if self.lineas > LIMITE:
                raise Detenido
        if self.a_secas:
            if self.marco is None and marco.f_code.co_name == self.funcion:
                self.marco = marco  # para soltar después sus objetos
            return self.seguir
        # Con `yield` se entrega algo y se queda en pausa: ni ha terminado ni, al seguir, se la
        # vuelve a llamar.
        entrega = evento == "return" and marco.f_code.co_flags & inspect.CO_GENERATOR
        if entrega and marco.f_code.co_code[marco.f_lasti] == dis.opmap["YIELD_VALUE"]:
            self.en_pausa.add(marco)
            if marco is self.marco:
                self.entregado.append(en_corto(dato))
            return self.seguir
        if evento == "call" and marco in self.en_pausa:
            self.en_pausa.remove(marco)
            return self.seguir
        # Una lista hecha de golpe pasa por su línea una vez por elemento: se cuenta como una.
        if self.apretadas and evento != "call":
            antes = self.seguida.pop(marco, None)
            if evento != "return":
                self.seguida[marco] = marco.f_lineno
                if evento == "line" and marco.f_lineno == antes and antes in self.apretadas:
                    return self.seguir
        # Una función que sale con un error no devuelve nada, aunque aquí llegue un None.
        if evento != "return":
            self.roto = marco if evento == "exception" else None
        # Una `lambda` escrita dentro de una línea es parte de ella: no es otro paso.
        if marco.f_code.co_name == "<lambda>":
            return self.seguir
        if marco.f_code.co_name != self.funcion:
            # Las que se enseñan encima, como `vecinos`, solo se cuentan. Menos las líneas de las
            # que la ficha dice algo: en esas también se para.
            # Lo que pasa antes de llegar a ella, como crear los objetos que se suman, no se cuenta.
            if evento == "line" and self.marco and str(marco.f_lineno) in self.frases:
                self.anotar(marco, evento, dato, marco.f_code.co_name)
            elif evento == "line":
                self.veces[marco.f_lineno] += 1
            return self.seguir
        if self.marco is None:
            self.marco = marco
        if self.recursiva and evento == "call":
            self.abrir_llamada(marco.f_locals)
        elif self.recursiva and evento == "return":
            self.cerrar_llamada(dato)
        # Al volver de una llamada de dentro no se para: se sigue en la que la hizo.
        if marco is self.marco or (self.recursiva and evento == "line"):
            if evento in ("line", "return"):
                self.anotar(marco, evento, dato)
        return self.seguir

    def anotar(self, marco, evento, dato, dentro=None):
        """Con la pila casi llena no queda sitio para escribir la frase: se le deja uno aparte."""
        if len(self.pendientes) < HONDO:
            return self.apuntar(marco, evento, dato, dentro)
        sys.setrecursionlimit(self.tope + HONDO)
        try:
            self.apuntar(marco, evento, dato, dentro)
        finally:
            try:
                sys.setrecursionlimit(self.tope)
            except RecursionError as error:
                # Ya no queda sitio: es el fallo que daría la llamada siguiente, y se dice igual.
                error.args = ("maximum recursion depth exceeded",)
                raise

    def abrir_llamada(self, variables):
        """Quién la hizo, con qué datos y en qué paso empieza."""
        self.total_llamadas += 1
        cual = None
        if len(self.pasos) < MAX_PASOS:
            cual = len(self.llamadas)
            self.llamadas.append(
                {
                    "madre": self.pendientes[-1] if self.pendientes else None,
                    "nivel": len(self.pendientes),
                    "datos": por_dentro(variables),
                    "entra": len(self.pasos),
                    "sale": None,
                    "devuelve": None,
                }
            )
        self.pendientes.append(cual)

    def cerrar_llamada(self, dato):
        cual = self.pendientes.pop()
        if cual is not None and len(self.pasos) < MAX_PASOS:
            self.llamadas[cual].update(sale=len(self.pasos), devuelve=en_corto(dato))

    def apuntar(self, marco, evento, dato, dentro):
        """Un paso. `dentro` es la función a la que se ha entrado, si no es la de la ficha."""
        linea, variables = marco.f_lineno, marco.f_locals
        if self.inicio is None:
            self.inicio = deepcopy(dict(variables))
        if evento == "line":
            self.veces[linea] += 1
            if not dentro:
                self.anotar_vuelta(linea, variables)
        else:
            self.cerrar_vuelta(variables)
            self.finales = dict(variables)
        self.total_pasos += 1
        for nombre, valor in variables.items():
            if type(valor) in (int, float):
                self.visto.setdefault(nombre, set()).add(valor)
        if len(self.pasos) < MAX_PASOS:
            paso = {"linea": linea, "variables": por_dentro(variables)}
            if self.recursiva:
                paso["llamada"] = self.pendientes[-1] if self.pendientes else 0
            if dentro:
                paso["dentro"] = dentro
            if self.entregado:
                paso["entregado"] = self.entregado[:]
            if dibujo := self.dibujar_objetos(variables):
                paso["objetos"] = dibujo
            # La ficha puede mirar también con qué se empezó y cuántas veces pasó cada línea, y
            # usar los demás algoritmos.
            variables = {**CONOCIDAS, **variables, "inicio": self.inicio, "veces": self.veces}
            if evento == "return":
                # `Fraccion(1, 2)` da el objeto, aunque su `__init__` no devuelva nada.
                nace = self.funcion == "__init__" and self.roto is not marco
                paso.update(
                    devuelve=en_corto(next(iter(marco.f_locals.values())) if nace else dato)
                )
                paso["frase"] = f"Falla en la línea {linea}, y no devuelve nada."
                if self.roto is not marco:
                    fin = {"valor": dato, **variables}
                    paso["frase"] = elegir(self.frases.get("fin", []), fin)
            else:
                paso["frase"] = elegir(self.frases.get(str(linea), []), variables)
                paso["pregunta"] = self.preguntar(linea, variables)
            paso["comparar"] = [self.contar(x, variables) for x in self.comparar]
            if self.curva:
                paso["curva"] = self.trazar(variables)
            self.pasos.append(paso)

    def trazar(self, variables):
        """Cuál es la curva de este paso. Se calcula otra solo cuando cambian sus extremos."""
        funcion, desde, hasta = eval(self.curva, dict(variables))
        ultima = self.curvas[-1] if self.curvas else {}
        if (ultima.get("desde"), ultima.get("hasta")) != (desde, hasta):
            if len(self.curvas) < MAX_VUELTAS:
                self.curvas.append(trazar_curva(funcion, desde, hasta))
        return len(self.curvas) - 1

    def preguntar(self, linea, variables):
        """La pregunta de este paso, con lo que se contesta a cada respuesta posible."""
        frases = [elegir(p.get(str(linea), []), variables) for p in self.preguntas]
        cual = next((i for i, frase in enumerate(frases) if frase), None)
        if cual is None:
            return None
        pregunta = self.preguntas[cual]

        def calcular(clave):
            return eval(pregunta[clave][0].expresiones[0], dict(variables))

        opciones, buena = calcular("opciones"), calcular("respuesta")
        if len(opciones) > MAX_ELEMENTOS:
            return None
        return {
            "cual": cual,
            "frase": frases[cual],
            "respuesta": str(buena),
            "contesta": {
                str(dicha): elegir(
                    pregunta["acierto" if dicha == buena else "fallo"],
                    {**variables, "dicha": dicha, "buena": buena},
                )
                for dicha in opciones
            },
        }

    @staticmethod
    def contar(expresion, variables):
        """El trabajo que hace un método. Con datos raros puede no tener sentido."""
        try:
            return int(eval(expresion, dict(variables)))
        except Exception:
            return None

    def anotar_vuelta(self, linea, variables):
        if linea == self.condicion:
            if self.columnas is None:
                vistas = por_dentro(variables)
                visibles = [k for k in vistas if k.split(".")[0] not in self.recorre]
                self.columnas = self.recorre + visibles
            self.cerrar_vuelta(variables)
        elif self.anterior == self.condicion and linea == self.primera:
            self.total_vueltas += 1
            self.abierta = self.fila(variables, self.total_vueltas)
        elif self.anterior == self.condicion:
            self.fila(variables, None)
        # Una vuelta es pasar de la condición a la primera línea, que puede ser otro bucle.
        self.total_dentro += (self.anterior, linea) in self.dentro
        self.anterior = linea

    def fila(self, variables, numero):
        """Una fila de la tabla: los valores al empezar la vuelta, o al salir del bucle."""
        if len(self.vueltas) >= MAX_VUELTAS:
            return None
        vistas = por_dentro(variables)
        fila = {
            "numero": numero,
            "paso": self.total_pasos,
            "cierre": None,
            "nuevas": {},
            "dentro": self.total_dentro if numero else None,
            # Si lo que se recorre son objetos, cada uno va entero en su columna.
            "valores": {
                k: vistas[k] if k in vistas else en_corto(variables[k])
                for k in self.columnas
                if numero or k not in self.recorre
            },
        }
        if self.invariante:
            fila["extra"] = self.calcular(self.invariante, variables)
        elif self.observar and numero:
            fila["extra"] = self.calcular(self.observar, variables)
        self.vueltas.append(fila)
        return fila

    def cerrar_vuelta(self, variables):
        """Añade lo que se calculó por primera vez dentro del bucle, como el resto."""
        if self.abierta:
            vistas = por_dentro(variables)
            nuevas = {
                k: v for k, v in vistas.items() if not {k, k.split(".")[0]} & {*self.columnas}
            }
            self.abierta["nuevas"], self.abierta["cierre"] = nuevas, self.total_pasos
            self.abierta["dentro"] = self.total_dentro - self.abierta["dentro"]
            self.nuevas = self.nuevas or list(nuevas)
        self.abierta = None

    @staticmethod
    def calcular(expresion, variables):
        """Como en las frases, también valen los demás algoritmos: `desenlazar(primero)`."""
        try:
            return en_corto(eval(expresion, {**CONOCIDAS, **variables}))
        except Exception:
            return "—"

    def resumen(self):
        return {
            "error": self.error,
            "detenido": self.detenido,
            "limite": LIMITE,
            "resultado": None if self.error or self.detenido else en_corto(self.valor),
        }


def separar_casos(bloque):
    """'mcd(5, 0) = 0; ...' pasa a [('mcd(5, 0)', '0'), ...]"""
    return [tuple(caso.strip().rsplit(" = ", 1)) for caso in bloque.split(";")]


def entero_si_puede(valor):
    """Como se contesta a mano: ni 6.0 ni 2.9999999997, sino 6 y 3."""
    if not isinstance(valor, float):
        return valor
    valor = round(valor, 6)
    return int(valor) if valor.is_integer() else valor


def medir(fuente, orden):
    """Lo que se le puede pedir está en `fichas/README.md`: 'veces 5+7 f(1)', 'tras 2 d f(1)'…"""
    que, resto = orden.split(" ", 1)
    if que == "da":
        return entero_si_puede(Ejecucion(fuente, resto).valor)
    if que == "vueltas":
        return Ejecucion(fuente, resto).total_vueltas
    if que == "abiertas":  # las llamadas que llegan a estar abiertas a la vez
        return max(llamada["nivel"] for llamada in Ejecucion(fuente, resto).llamadas) + 1
    if que == "tras":  # lo que vale una variable después de esas vueltas
        cuantas, nombre, expresion = resto.split(" ", 2)
        vueltas, cual = Ejecucion(fuente, expresion).vueltas, int(cuantas)
        # Lo que se calcula dentro del bucle está apuntado en la vuelta en la que se calculó.
        valores = vueltas[cual]["valores"] | (vueltas[cual - 1]["nuevas"] if cual else {})
        return entero_si_puede(ast.literal_eval(valores[nombre]))
    dato, expresion = resto.split(" ", 1)
    ejecucion = Ejecucion(fuente, expresion)
    if que == "veces":
        return sum(ejecucion.veces[int(linea)] for linea in dato.split("+"))
    return entero_si_puede(ejecucion.finales[dato])


def forma(valor):
    """Qué clase de dato es, de los que se pueden escribir como entrada."""
    if type(valor) in (int, float):
        return "numero"
    if type(valor) is complex:
        return "complejo"
    if type(valor) is list and all(forma(x) == "numero" for x in valor):
        return "lista"
    if type(valor) is list and all(forma(fila) == "lista" for fila in valor):
        return "matriz"
    if type(valor) is list and all(type(x) is str for x in valor):
        return "textos"
    if type(valor) is list:
        # Una red: quién se une con quién y, si es un mapa, cuánto hay entre los dos.
        clases = {tuple(map(type, fila)) if type(fila) is list else None for fila in valor}
        if clases == {(str, str)}:
            return "parejas"
        return "tramos" if clases <= {(str, str, int), (str, str, float)} else None
    return "diccionario" if type(valor) is dict else None


def leer_entrada(escrita):
    """Lo que se escribió, listo para una llamada, y qué clase de dato es."""
    escrita = escrita.strip()
    try:
        nodo = ast.parse(escrita, mode="eval").body
        if isinstance(nodo, ast.Lambda):
            return escrita, {1: "funcion", 2: "relacion"}.get(len(nodo.args.args))
        valor = ast.literal_eval(nodo)
    except ValueError, SyntaxError:
        return escrita, None
    dato = repr(valor).strip("()") if isinstance(valor, complex) else repr(valor)
    return dato, "texto" if isinstance(valor, str) else forma(valor)


def leer_entradas(entradas, ejemplos):
    """La lista de datos, listos para una llamada, y cuál está mal escrito, si hay alguno.

    Cada uno tiene que ser de la misma clase que su ejemplo.
    """
    datos = []
    for escrita, ejemplo in zip(entradas, ejemplos, strict=True):
        dato, suya = leer_entrada(escrita)
        _, pedida = leer_entrada(ejemplo)
        # Una lista sin nada vale por cualquiera.
        vacia = dato == "[]" and pedida in ("textos", "parejas", "tramos")
        # Y -1 es también un número complejo.
        real = suya == "numero" and pedida == "complejo"
        if suya != pedida and not vacia and not real:
            return [], {"entrada_mala": escrita, "forma": pedida}
        datos.append(dato)
    return datos, None


def pedir_pasos(fuente, llamada, entradas, ejemplos, guion):
    """`llamada` es la expresión con un hueco para cada dato: `mcd({0}, {1})`.

    El guion lleva lo que la ficha añade: observar, frases, pregunta, comparar, curva…
    """
    datos, mala = leer_entradas(entradas, ejemplos)
    if mala:
        return mala
    expresion = llenar(llamada, datos)
    e = Ejecucion(fuente, expresion, **guion)
    return {
        **e.resumen(),
        "expresion": expresion,
        "pasos": e.pasos,
        "vueltas": e.vueltas,
        "columnas": e.columnas or [],
        "nuevas": e.nuevas or [],
        "total_pasos": e.total_pasos,
        "total_vueltas": e.total_vueltas,
        "total_dentro": e.total_dentro if e.dentro else None,
        "llamadas": e.llamadas if e.recursiva else None,
        "total_llamadas": e.total_llamadas,
        "curvas": e.curvas,
        "entera": e.entera,
        "ademas": e.ademas,
    }


def pedir_comparar(metodos, entradas, ejemplos):
    """Lo que da cada método con los mismos datos, y cuántas veces pasa por sus líneas."""
    datos, mala = leer_entradas(entradas, ejemplos)
    if mala:
        return mala
    medidas = []
    for fuente, llamada, lineas in metodos:
        e = Ejecucion(fuente, llenar(llamada, datos))
        cuenta = sum(e.veces[n] for n in lineas) if lineas else e.total_vueltas
        medidas.append({**e.resumen(), "cuenta": cuenta})
    return {"datos": datos, "medidas": medidas}


def iguales(uno, otro):
    """Si dan lo mismo. Con decimales, dos caminos distintos no llegan a la misma última cifra."""
    if float in (type(uno), type(otro)) and {type(uno), type(otro)} <= {int, float}:
        return math.isclose(uno, otro, rel_tol=1e-9, abs_tol=1e-9)
    if type(uno) is type(otro) and type(uno) in (list, tuple) and len(uno) == len(otro):
        return all(iguales(x, y) for x, y in zip(uno, otro, strict=True))
    return uno == otro


def coincide(valor, esperado):
    """Si da lo que se escribió. Un objeto se compara por cómo se escribe: `1/2`.

    Así no depende del `==` de una clase que se está escribiendo.
    """
    if lleva_objetos(valor):
        return texto(valor) == esperado.strip()
    # Un tercio no es ningún decimal: `1/3` se compara por cómo se lee.
    if en_corto(valor) == esperado.strip():
        return True
    try:
        return iguales(valor, eval(esperado, {"math": math, **CONOCIDAS}))
    except NameError:
        if esperado.startswith("( "):  # se esperaba una fórmula, `( x + 3 )`, y ha dado otra cosa
            return False
        raise


def pedir_casos(fuente, casos, archivos=None, propios=()):
    """Prueba lo que se escribió, que puede importar los archivos de quien lo escribe.

    `propios` son los casos que añadió, detrás de los del reto.
    """
    if archivos or carpeta.puestos:
        carpeta.abrir()
        carpeta.poner(archivos or {})
    salida = []
    for expresion, esperado in [*separar_casos(casos), *propios]:
        e = Ejecucion(fuente, expresion, a_secas=True)
        bien = not e.error and not e.detenido and coincide(e.valor, esperado)
        salida.append({**e.resumen(), "expresion": expresion, "esperado": esperado, "bien": bien})
        if e.error or e.detenido:
            break
    return salida


def parametros(fuente, funcion):
    """Lo que hay entre los paréntesis de su `def`."""
    return next(n for n in ast.parse(fuente).body if getattr(n, "name", None) == funcion).args


def llamar(oficial, funcion, datos):
    """La llamada con esos datos, `f(3, 4)`, o None si no son los que pide la función.

    Con una clase se escribe la expresión entera, y con las que llevan `yield`, también.
    """
    if se_escribe_entera(oficial, funcion):
        try:
            usa = {n.id for n in ast.walk(ast.parse(datos, mode="eval")) if isinstance(n, ast.Name)}
        except SyntaxError:
            return None
        return datos.strip() if funcion in usa else None
    escrita = f"{funcion}({datos.strip()})"
    try:
        llamada = ast.parse(escrita, mode="eval").body
    except SyntaxError:
        return None
    # Con `1) + f(2` se cerraría el paréntesis antes de tiempo.
    if not isinstance(llamada, ast.Call) or getattr(llamada.func, "id", None) != funcion:
        return None
    pide = parametros(oficial, funcion)
    faltan = len(pide.args) - len(llamada.args)
    if llamada.keywords or not 0 <= faltan <= len(pide.defaults):
        return None
    suyos = (ast.get_source_segment(escrita, dato) for dato in llamada.args)
    return f"{funcion}({', '.join(suyos)})"


def segun(oficial, expresion):
    """Lo que da la solución. Es la que dice qué pide el enunciado."""
    e = Ejecucion(oficial, expresion, a_secas=True)
    if e.detenido:
        return e, "tarda"
    if e.error:
        # Sin línea, el fallo está en los datos: un nombre que no existe, por ejemplo.
        return e, "datos" if e.error["linea"] is None else "falla"
    return e, None


def con_menos_cifras(valor, esperado):
    """Si se escribió el resultado redondeado: `29.4` por `29.384`. A mano nadie saca más."""
    decimales = re.fullmatch(r"-?\d+\.(\d+)", esperado.strip())
    if type(valor) is not float or not decimales or not float(esperado):
        return False
    return round(valor, len(decimales[1])) == float(esperado)


def pedir_caso(oficial, funcion, datos, esperado):
    """El caso de quien lee: si lo que espera es lo que pide el enunciado."""
    expresion = llamar(oficial, funcion, datos)
    if not expresion:
        return {"mal": "datos"}
    e, mal = segun(oficial, expresion)
    if mal:
        return {"mal": mal}
    try:
        da = repr(e.valor)
    except ValueError:  # un número de miles de cifras
        return {"mal": "tarda"}
    try:
        bien = coincide(e.valor, esperado) or con_menos_cifras(e.valor, esperado)
    except Exception:
        return {"mal": "esperado"}
    return {"mal": None, "expresion": expresion, "esperado": da, "bien": bien}


def se_detiene(oficial, error):
    """Si se detuvo a propósito, con un `raise` suyo. Entonces eso es lo que debe pasar."""
    return oficial.split("\n")[error["linea"] - 1].strip().startswith("raise ")


def pedir_romper(rota, oficial, funcion, datos, vale):
    """Si con esos datos una función con un fallo da lo mismo que la oficial.

    `vale` dice con qué datos trabaja: `n > 0`. Los demás no sirven para romperla.
    """
    expresion = llamar(oficial, funcion, datos)
    if not expresion:
        return {"mal": "datos"}
    if not se_escribe_entera(oficial, funcion):
        pide = ast.unparse(parametros(oficial, funcion))
        try:
            datos = expresion[len(funcion) + 1 : -1]
            cumple = eval(f"(lambda {pide}: {vale})({datos})", {"math": math, **CONOCIDAS})
        except Exception:
            return {"mal": "datos"}
        if not cumple:
            return {"mal": "vale"}
    e, mal = segun(oficial, expresion)
    if inspect.isgenerator(e.valor):  # le falta `list`: así no hay nada que comparar
        return {"mal": "datos"}
    if mal == "falla" and se_detiene(oficial, e.error):
        r = Ejecucion(rota, expresion, a_secas=True)
        tipo = e.error["tipo"]
        igual = r.error is not None and r.error["tipo"] == tipo
        return {
            "mal": None,
            **r.resumen(),
            "expresion": expresion,
            "esperado": tipo,
            "bien": igual,
        }
    if mal:
        return {"mal": mal}
    r = Ejecucion(rota, expresion, a_secas=True)
    igual = not r.error and not r.detenido
    igual = igual and (
        texto(r.valor) == texto(e.valor) if lleva_objetos(e.valor) else iguales(r.valor, e.valor)
    )
    return {
        "mal": None,
        **r.resumen(),
        "expresion": expresion,
        "esperado": en_corto(e.valor),
        "bien": igual,
    }


def guardar(contenido, codigo):
    """El archivo de quien programa, con la función que escribió en una ficha."""
    if linea := pasar.error_de(contenido):
        return {"linea": linea}
    funciones, resto = pasar.separar(codigo)
    if resto and resto not in contenido:
        contenido = f"{contenido.rstrip()}\n\n\n{resto}\n".lstrip("\n")
    return {"linea": None, **pasar.guardar(contenido, funciones, vars(algoritmos))}


ORDENES = {
    "version": platform.python_version,
    "medir": lambda fuente, orden: texto(medir(fuente, orden)),
    "pasos": pedir_pasos,
    "casos": pedir_casos,
    "caso": pedir_caso,
    "romper": pedir_romper,
    "comparar": pedir_comparar,
    "guardar": guardar,
    "una": lambda fuente, expresion: Ejecucion(fuente, expresion, a_secas=True).resumen(),
}


def atender(orden, argumentos):
    return json.dumps(ORDENES[orden](*json.loads(argumentos)))
