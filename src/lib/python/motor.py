"""Ejecuta los algoritmos y anota lo que pasa en cada línea.

Lo usan la web (dentro del navegador) y las pruebas de las fichas.
"""

import ast
import json
import platform
import sys

ARCHIVO = "<ficha>"
LIMITE = 1_000_000  # líneas ejecutadas antes de detenerse
MAX_PASOS = 2000  # pasos que se guardan para mostrarlos
MAX_VUELTAS = 200  # vueltas que se guardan para la tabla


class Detenido(Exception):
    pass


def texto(valor):
    """Escribe un valor; los números muy largos, abreviados."""
    if isinstance(valor, int) and not isinstance(valor, bool):
        if valor.bit_length() > 14000:
            return f"un número de unas {int(valor.bit_length() * 0.30103) + 1} cifras"
        cifras = str(valor)
        largo = len(cifras.lstrip("-"))
        if largo > 45:
            return f"{cifras[:12]}…{cifras[-12:]} ({largo} cifras)"
        return cifras
    try:
        return repr(valor)
    except ValueError:
        return "un valor demasiado largo para mostrarlo"


def extraer(modulo, funcion):
    """Devuelve el código de una sola función."""
    for nodo in ast.parse(modulo).body:
        if isinstance(nodo, ast.FunctionDef) and nodo.name == funcion:
            return ast.get_source_segment(modulo, nodo)
    raise KeyError(funcion)


def buscar_bucle(fuente, funcion):
    """Línea de la condición y primera línea de dentro del primer bucle."""
    for nodo in ast.parse(fuente).body:
        if isinstance(nodo, ast.FunctionDef) and nodo.name == funcion:
            for hijo in ast.walk(nodo):
                if isinstance(hijo, (ast.While, ast.For)):
                    return hijo.lineno, hijo.body[0].lineno
    return None, None


def explicar_error(error):
    linea = getattr(error, "lineno", None)
    tramo = error.__traceback__
    while tramo and not isinstance(error, SyntaxError):
        if tramo.tb_frame.f_code.co_filename == ARCHIVO:
            linea = tramo.tb_lineno
        tramo = tramo.tb_next
    mensaje = error.msg if isinstance(error, SyntaxError) else str(error)
    return {"tipo": type(error).__name__, "mensaje": mensaje, "linea": linea}


class Ejecucion:
    """Ejecuta una expresión, como mcd(48, 18), y anota cada paso."""

    def __init__(self, fuente, expresion, invariante=None, observar=None):
        self.invariante, self.observar = invariante, observar
        self.lineas = 0
        self.veces = {}
        self.pasos, self.vueltas = [], []
        self.total_pasos = self.total_vueltas = 0
        self.columnas = self.nuevas = None
        self.abierta = None
        self.en_condicion = False
        self.finales = {}
        self.marco = None
        self.valor = self.error = None
        self.detenido = False

        ambiente = {}
        try:
            llamada = ast.parse(expresion, mode="eval").body
            self.funcion = llamada.func.id
            codigo = compile(fuente, ARCHIVO, "exec")
            self.condicion, self.primera = buscar_bucle(fuente, self.funcion)
            sys.settrace(self.seguir)
            try:
                exec(codigo, ambiente)
                self.valor = eval(expresion, ambiente)
            finally:
                sys.settrace(None)
        except Detenido:
            self.detenido = True
        except Exception as error:
            self.error = explicar_error(error)

    def seguir(self, marco, evento, dato):
        if marco.f_code.co_filename != ARCHIVO:
            return None
        if evento == "line":
            self.lineas += 1
            if self.lineas > LIMITE:
                raise Detenido
        if marco.f_code.co_name != self.funcion:
            return self.seguir
        if self.marco is None:
            self.marco = marco
        if marco is self.marco and evento in ("line", "return"):
            self.anotar(marco.f_lineno, marco.f_locals, evento, dato)
        return self.seguir

    def anotar(self, linea, variables, evento, dato):
        if evento == "line":
            self.veces[linea] = self.veces.get(linea, 0) + 1
            self.anotar_vuelta(linea, variables)
        else:
            self.cerrar_vuelta(variables)
            self.finales = dict(variables)
        self.total_pasos += 1
        if len(self.pasos) < MAX_PASOS:
            paso = {"linea": linea, "variables": {k: texto(v) for k, v in variables.items()}}
            if evento == "return":
                paso["devuelve"] = texto(dato)
            self.pasos.append(paso)

    def anotar_vuelta(self, linea, variables):
        if linea == self.condicion:
            if self.columnas is None:
                self.columnas = list(variables)
            self.cerrar_vuelta(variables)
        elif linea == self.primera:
            self.total_vueltas += 1
            self.abierta = self.fila(variables, self.total_vueltas)
        elif self.en_condicion:
            self.fila(variables, None)
        self.en_condicion = linea == self.condicion

    def fila(self, variables, numero):
        """Una fila de la tabla: los valores al empezar la vuelta, o al salir del bucle."""
        if len(self.vueltas) >= MAX_VUELTAS:
            return None
        fila = {
            "numero": numero,
            "paso": self.total_pasos,
            "cierre": None,
            "nuevas": {},
            "valores": {k: texto(variables[k]) for k in self.columnas},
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
            nuevas = {k: texto(v) for k, v in variables.items() if k not in self.columnas}
            self.abierta["nuevas"], self.abierta["cierre"] = nuevas, self.total_pasos
            self.nuevas = self.nuevas or list(nuevas)
        self.abierta = None

    @staticmethod
    def calcular(expresion, variables):
        try:
            return texto(eval(expresion, {}, dict(variables)))
        except Exception:
            return "—"

    def resumen(self):
        return {
            "error": self.error,
            "detenido": self.detenido,
            "limite": LIMITE,
            "resultado": None if self.error or self.detenido else texto(self.valor),
        }


def separar_casos(bloque):
    """'mcd(5, 0) = 0; ...' pasa a [('mcd(5, 0)', '0'), ...]"""
    return [tuple(caso.strip().rsplit(" = ", 1)) for caso in bloque.split(";")]


def medir(fuente, orden):
    """'vueltas f(1)', 'veces 5 f(1)' o 'ultimo d f(1)'"""
    que, resto = orden.split(" ", 1)
    if que == "vueltas":
        return Ejecucion(fuente, resto).total_vueltas
    dato, expresion = resto.split(" ", 1)
    ejecucion = Ejecucion(fuente, expresion)
    if que == "veces":
        return ejecucion.veces.get(int(dato), 0)
    return ejecucion.finales[dato]


def leer_numero(escrito):
    try:
        valor = ast.literal_eval(escrito.strip())
    except ValueError, SyntaxError:
        valor = None
    if type(valor) not in (int, float):
        raise ValueError(escrito)
    return repr(valor)


def pedir_pasos(fuente, funcion, entradas, invariante=None, observar=None):
    try:
        numeros = [leer_numero(e) for e in entradas]
    except ValueError as error:
        return {"entrada_mala": str(error)}
    expresion = f"{funcion}({', '.join(numeros)})"
    e = Ejecucion(fuente, expresion, invariante, observar)
    return {
        **e.resumen(),
        "expresion": expresion,
        "pasos": e.pasos,
        "vueltas": e.vueltas,
        "columnas": e.columnas or [],
        "nuevas": e.nuevas or [],
        "total_pasos": e.total_pasos,
        "total_vueltas": e.total_vueltas,
    }


def pedir_casos(fuente, casos):
    salida = []
    for expresion, esperado in separar_casos(casos):
        e = Ejecucion(fuente, expresion)
        bien = not e.error and not e.detenido and e.valor == eval(esperado)
        salida.append({**e.resumen(), "expresion": expresion, "esperado": esperado, "bien": bien})
        if e.error or e.detenido:
            break
    return salida


ORDENES = {
    "version": platform.python_version,
    "medir": lambda fuente, orden: texto(medir(fuente, orden)),
    "pasos": pedir_pasos,
    "casos": pedir_casos,
    "una": lambda fuente, expresion: Ejecucion(fuente, expresion).resumen(),
}


def atender(orden, argumentos):
    return json.dumps(ORDENES[orden](*json.loads(argumentos)))
