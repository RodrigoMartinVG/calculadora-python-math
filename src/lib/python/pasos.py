"""Sigue un código línea a línea y anota qué cambia en cada una.

Sirve para una función, propia o de la librería `algoritmos`, y para un bloque suelto. Es el
seguimiento que trae Python, `sys.settrace`: el código se ejecuta tal como está escrito.
"""

import ast
import inspect
import opcode
import sys
import textwrap
import time
from itertools import islice

from motor import texto

MAX_PASOS = 2000  # los que se guardan para verlos
MAX_LINEAS = 1_000_000
MAX_SEGUNDOS = 5
MAX_ELEMENTOS = 120  # de lo que tiene más, solo se escribe el principio
MAX_CASILLAS = 40  # las listas y las matrices más grandes no se dibujan
MAX_LADO = 12

BUCLES = (ast.For, ast.While)
FUNCIONES = (ast.FunctionDef, ast.AsyncFunctionDef)


class Basta(BaseException):
    """Ya son demasiadas líneas o demasiado tiempo. Un `except Exception` no la para."""


def funcion_de(valor):
    """La función escrita con `def` que hay dentro, también si lleva encima un `lru_cache`."""
    try:
        valor = inspect.unwrap(valor)
    except Exception:  # un objeto que contesta a todo lo que se le pregunta
        return None
    sirve = inspect.isfunction(valor) and not inspect.iscoroutinefunction(valor)
    return valor if sirve and valor.__name__ != "<lambda>" else None


def buscar(fuente, origen, codigo):
    """Dónde está escrita una función. Nada si lo escrito ya no es lo que se ejecuta."""
    try:
        arbol, pendientes = ast.parse(fuente), [compile(fuente, origen, "exec")]
    except SyntaxError:
        return None
    while pendientes:
        mirado = pendientes.pop()
        if mirado == codigo:
            break
        pendientes += [dentro for dentro in mirado.co_consts if inspect.iscode(dentro)]
    else:
        return None
    for nodo in ast.walk(arbol):
        if isinstance(nodo, FUNCIONES):
            primera = min([nodo.lineno, *(d.lineno for d in nodo.decorator_list)])
            if (primera, nodo.name) == (codigo.co_firstlineno, codigo.co_name):
                return nodo, primera
    return None


def nombres_en_orden(arbol):
    """Los nombres de un bloque: si se leen antes de darles valor y en qué línea lo reciben."""
    leidos, dados = set(), {}

    def mirar(nodo, linea):
        if isinstance(nodo, (*FUNCIONES, ast.ClassDef, ast.Lambda)):
            return
        linea = nodo.lineno if isinstance(nodo, ast.stmt) else linea
        if isinstance(nodo, ast.Name):
            if isinstance(nodo.ctx, ast.Store):
                dados.setdefault(nodo.id, linea)
            elif nodo.id not in dados:
                leidos.add(nodo.id)
            return
        # Lo que se calcula va antes que el nombre que lo guarda.
        partes = sorted(ast.iter_child_nodes(nodo), key=lambda n: isinstance(n, ast.stmt))
        if isinstance(nodo, (ast.Assign, ast.AnnAssign, ast.AugAssign)):
            partes = [parte for parte in (nodo.value, *partes) if parte]
        if isinstance(nodo, (*BUCLES, ast.comprehension)) and hasattr(nodo, "iter"):
            partes = [nodo.iter, *partes]
        if isinstance(nodo, ast.AugAssign) and isinstance(nodo.target, ast.Name):
            leidos.update({nodo.target.id} - dados.keys())
        for parte in partes:
            mirar(parte, linea)

    mirar(arbol, 0)
    return leidos, dados


def leer(nodo, fuente):
    """Lo que dice el código sin ejecutarlo: condiciones, bucles y qué recorre cada letra."""
    pruebas, posiciones, bucle, apretadas = {}, {}, None, set()

    def apuntar(lista, *indices):
        suyos = posiciones.setdefault(lista, [[], []])
        for cuales, indice in zip(suyos, indices, strict=False):
            if isinstance(indice, ast.Name) and indice.id not in cuales:
                cuales.append(indice.id)

    for hijo in ast.walk(nodo):
        if isinstance(hijo, (ast.If, *BUCLES)):
            primera = hijo.body[0]
            de_for = isinstance(hijo, ast.For)
            condicion = ast.get_source_segment(fuente, hijo.target if de_for else hijo.test)
            # `if n == 0: return 1`, en una línea: si sale por ahí, es que se cumplía.
            sale = isinstance(primera, (ast.Return, ast.Raise))
            junta = primera.lineno == hijo.lineno
            clave = "recorre" if de_for else "condicion"
            pruebas[hijo.lineno] = (clave, " ".join(condicion.split()), primera.lineno, junta, sale)
        if isinstance(hijo, BUCLES) and not bucle and hijo.body[0].lineno != hijo.lineno:
            bucle = (hijo.lineno, hijo.body[0].lineno)
        if isinstance(hijo, (ast.ListComp, ast.SetComp, ast.DictComp)):
            apretadas.update(range(hijo.lineno, hijo.end_lineno + 1))
        if isinstance(hijo, ast.Subscript):
            if isinstance(hijo.value, ast.Name):
                indices = hijo.slice.elts if isinstance(hijo.slice, ast.Tuple) else [hijo.slice]
                apuntar(hijo.value.id, *indices)
            elif isinstance(hijo.value, ast.Subscript) and isinstance(hijo.value.value, ast.Name):
                apuntar(hijo.value.value.id, hijo.value.slice, hijo.slice)
        if (
            isinstance(hijo, ast.For)
            and isinstance(hijo.iter, ast.Call)
            and ast.unparse(hijo.iter.func) == "enumerate"
            and len(hijo.iter.args) == 1
            and isinstance(hijo.iter.args[0], ast.Name)
            and isinstance(hijo.target, ast.Tuple)
        ):
            apuntar(hijo.iter.args[0].id, hijo.target.elts[0])
    return pruebas, posiciones, bucle, apretadas


def breve(valor):
    """Un valor escrito. De lo que es muy largo, el principio."""
    if inspect.isfunction(valor):
        return f"{valor.__name__}{inspect.signature(valor)}"
    try:
        if type(valor) is not list and hasattr(valor, "__len__") and len(valor) > MAX_ELEMENTOS:
            if isinstance(valor, (str, bytes)):
                return f"{valor[:40]!r}… ({len(valor)} caracteres)"
            if isinstance(valor, dict):
                dentro = ", ".join(f"{texto(k)}: {texto(v)}" for k, v in islice(valor.items(), 5))
                return f"{{{dentro}, …}} ({len(valor)} elementos)"
            if isinstance(valor, (tuple, set, frozenset)):
                dentro = ", ".join(map(texto, islice(valor, 5)))
                abre, cierra = "()" if isinstance(valor, tuple) else "{}"
                return f"{abre}{dentro}, …{cierra} ({len(valor)} elementos)"
        return texto(valor)[:5000]
    except Exception:
        return "no se puede mostrar"


def describir(valor):
    """Un valor escrito y, si es una lista o una matriz pequeña, casilla por casilla."""
    dicho = {"texto": breve(valor)}
    if type(valor).__module__ == "numpy" and getattr(valor, "ndim", 0) in (1, 2):
        if valor.size <= MAX_LADO**2:
            valor = valor.tolist()
    if type(valor) not in (list, tuple) or not 0 < len(valor) <= MAX_CASILLAS:
        return dicho
    if len(valor) <= MAX_LADO and all(type(f) is list and 0 < len(f) <= MAX_LADO for f in valor):
        return dicho | {"filas": [[breve(x) for x in fila] for fila in valor]}
    return dicho | {"casillas": [breve(x) for x in valor]}


class Seguimiento:
    def __init__(self, nodo, fuente, codigos, es_propio, salida, primera=1, suelto=None):
        self.pruebas, self.posiciones, self.bucle, self.apretadas = leer(nodo, fuente)
        self.codigos, self.es_propio, self.salida = codigos, es_propio, salida
        self.primera = primera
        # Lo que la función cambia fuera de ella, con `global`.
        self.globales = [
            nombre for n in ast.walk(nodo) if isinstance(n, ast.Global) for nombre in n.names
        ]
        # De un bloque suelto se ven los nombres que usa, y no toda la memoria.
        self.suelto = suelto
        self.leidos, self.dados = nombres_en_orden(nodo) if suelto else (set(), {})
        self.pasos, self.total, self.lineas = [], 0, 0
        self.marcos, self.abiertos, self.pila = [], {}, []
        self.valores, self.anterior, self.pasadas = {}, {}, set()
        self.fallando = None
        self.escrito = 0
        self.tope = time.monotonic() + MAX_SEGUNDOS

    def seguir(self, marco, evento, dato):
        if evento == "call" and not self.es_propio(marco.f_code.co_filename):
            return None
        if evento == "line":
            self.lineas += 1
            if self.lineas > MAX_LINEAS or (
                self.lineas % 128 == 0 and time.monotonic() > self.tope
            ):
                raise Basta
        if any(marco.f_code is codigo for codigo in self.codigos):
            self.mirar(marco, evento, dato)
        return self.seguir

    def mirar(self, marco, evento, dato):
        if evento == "call":
            self.entrar(marco)
        elif evento == "exception":
            self.fallando = marco
        elif evento == "line":
            self.fallando = None
            n, linea = self.abiertos[marco], marco.f_lineno
            # `[x * 2 for x in xs]` pasa muchas veces por su línea: basta con verla una.
            if self.anterior.get(n) != linea or linea not in self.apretadas:
                self.anotar(n, linea, self.variables(marco))
        elif evento == "return":
            self.salir(marco, dato)

    def variables(self, marco):
        fuera = {n: marco.f_globals[n] for n in self.globales if n in marco.f_globals}
        return dict(marco.f_locals) | fuera

    def entrar(self, marco):
        """Un marco nuevo es una llamada. Una función con `yield` vuelve a entrar en el suyo."""
        if self.suelto:
            self.abiertos[marco] = 0
            self.marcos = self.marcos or [{"llamada": None, "padre": None}]
            return
        if marco not in self.abiertos:
            codigo = marco.f_code
            cuantos = codigo.co_argcount + codigo.co_kwonlyargcount
            datos = (breve(marco.f_locals[n]) for n in codigo.co_varnames[:cuantos])
            cortos = (d if len(d) <= 24 else f"{d[:22]}…" for d in datos)
            self.abiertos[marco] = len(self.marcos)
            padre = self.pila[-1] if self.pila else None
            self.marcos.append(
                {"llamada": f"{codigo.co_name}({', '.join(cortos)})", "padre": padre}
            )
        self.pila.append(self.abiertos[marco])

    def salir(self, marco, dato):
        n, linea = self.abiertos[marco], marco.f_lineno
        entrega = opcode.opname[marco.f_code.co_code[marco.f_lasti]] == "YIELD_VALUE"
        if self.fallando is marco:
            self.anotar(n, linea, self.variables(marco), falla=True)
        elif not self.suelto:
            clave = "entrega" if entrega else "devuelve"
            self.anotar(n, linea, self.variables(marco), **{clave: breve(dato)})
        if not self.suelto:
            self.pila.pop()
        if not entrega:
            del self.abiertos[marco]

    def terminar(self, variables, valor):
        """El final de un bloque suelto, con lo que da su última línea."""
        fin = {"fin": True} if valor is None else {"fin": True, "devuelve": breve(valor)}
        self.anotar(0, self.anterior.get(0, self.primera), variables, **fin)

    def anotar(self, n, linea, variables, **final):
        self.total += 1
        antes = self.anterior.get(n)
        self.anterior[n] = linea
        if len(self.pasos) >= MAX_PASOS:
            return
        self.pasadas.add(antes)
        paso = {"marco": n, "linea": linea - self.primera + 1, **final}
        if "falla" not in final and (prueba := self.probar(antes, linea, bool(final))):
            paso["prueba"] = prueba
        previos = self.valores.get(n, {})
        ahora = {k: describir(v) for k, v in variables.items() if self.se_ve(k, v)}
        self.valores[n] = ahora
        if cambian := {k: v for k, v in ahora.items() if previos.get(k) != v}:
            paso["cambian"] = cambian
        if quitan := [k for k in previos if k not in ahora]:
            paso["quitan"] = quitan
        escrito = self.salida.getvalue()
        if len(escrito) > self.escrito:
            paso["escribe"], self.escrito = escrito[self.escrito :], len(escrito)
        self.pasos.append(paso)

    def se_ve(self, nombre, valor):
        if not self.suelto:
            return not nombre.startswith((".", "__"))
        # Antes de recibir su valor aquí, un nombre puede tener el de otra vez que se ejecutó.
        dado = nombre in self.dados and self.dados[nombre] in self.pasadas
        if nombre not in self.leidos and not dado:
            return False
        return not (callable(valor) or inspect.ismodule(valor))

    def probar(self, antes, linea, acaba):
        """Si se cumplió la condición de la línea de antes. Se sabe por dónde siguió."""
        if antes not in self.pruebas:
            return None
        clave, escrito, primera, junta, sale = self.pruebas[antes]
        if junta:
            if not sale:
                return None
            si = acaba and linea == antes
        else:
            si = linea == primera and not (acaba and linea == antes)
        return {clave: escrito, "si": si}

    def resumen(self):
        relativa = [linea - self.primera + 1 for linea in self.bucle or []]
        return {
            "marcos": self.marcos,
            "pasos": self.pasos,
            "total": self.total,
            "bucle": relativa or None,
            "posiciones": self.posiciones,
        }


def recorte(fuente, nodo, primera):
    """El código de una función, sin los espacios que le sobran si estaba dentro de otra."""
    lineas = fuente.split("\n")[primera - 1 : nodo.end_lineno]
    return textwrap.dedent("\n".join(lineas))


def correr(seguimiento, *acciones):
    """Hace cada cosa mientras la sigue. Da el valor de la última y lo que falló, si algo falló."""
    valor = None
    try:
        sys.settrace(seguimiento.seguir)
        try:
            for accion in acciones:
                valor = accion()
        finally:
            sys.settrace(None)
    except BaseException as fallo:  # también exit(), que apagaría Python
        return None, fallo
    return valor, None
