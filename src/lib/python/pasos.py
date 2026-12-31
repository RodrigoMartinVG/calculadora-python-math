"""Sigue un código línea a línea y graba qué cambia en cada una.

Es el seguimiento que trae Python, `sys.settrace`: el código se ejecuta tal como está escrito. Se
graba todo y después se recorre, hacia delante y hacia atrás.
"""

import ast
import inspect
import io
import opcode
import random
import sys
import textwrap
import time
from collections import Counter, deque
from contextlib import redirect_stdout
from itertools import islice, pairwise

from carpeta import atributos
from copias import aparte
from cuentas import Cuenta
from motor import texto

MAX_PASOS = 4000  # los que se guardan para verlos
RESERVA = MAX_PASOS // 4  # de ellos, los que quedan siempre para lo que hay dentro de las funciones
MAX_LINEAS = 1_000_000
MAX_SEGUNDOS = 5
MAX_ELEMENTOS = 120  # de lo que tiene más, solo se escribe el principio
MAX_CASILLAS = 40  # las listas y las matrices más grandes no se dibujan
MAX_LADO = 12

BUCLES = (ast.For, ast.While)
FUNCIONES = (ast.FunctionDef, ast.AsyncFunctionDef)
APARTE = (*FUNCIONES, ast.ClassDef, ast.Lambda)
DISTINTAS = inspect.CO_COROUTINE | inspect.CO_ASYNC_GENERATOR
# Lo que no se puede cambiar por dentro: da igual que dos nombres sean el mismo.
FIJOS = (int, float, complex, str, bytes, tuple, frozenset, range, type(None))
# Lo que una expresión puede llamar sin riesgo de que cambie algo.
TRANQUILAS = {"abs", "all", "any", "bool", "float", "int", "len", "list", "max", "min", "range"} | {
    "round", "set", "sorted", "str", "sum", "tuple", "type",
}  # fmt: skip


class Basta(BaseException):
    """Ya son demasiadas líneas o demasiado tiempo. Un `except Exception` no la para."""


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


def recorte(fuente, nodo, primera):
    """El código de una función, sin los espacios que le sobran si estaba dentro de otra."""
    lineas = fuente.split("\n")[primera - 1 : nodo.end_lineno]
    return textwrap.dedent("\n".join(lineas))


def suyo(nodo):
    """Lo que hay en un código, de fuera a dentro, sin entrar en las funciones que define."""
    cola = deque(ast.iter_child_nodes(nodo))
    while cola:
        uno = cola.popleft()
        yield uno
        if not isinstance(uno, APARTE):
            cola.extend(ast.iter_child_nodes(uno))


def nombres_en_orden(arbol):
    """Los nombres de un bloque: si se leen antes de darles valor y en qué línea lo reciben."""
    leidos, dados = set(), {}

    def mirar(nodo, linea):
        if isinstance(nodo, APARTE):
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


class Lugar:
    """Un código por el que se pasa, entero o una función: lo que dice, sin ejecutarlo."""

    def __init__(self, nodo, fuente, visto, primera=1, nombre=None, de_fuera=False):
        self.visto, self.primera, self.nombre = visto, primera, nombre
        self.numero = 1 if de_fuera else primera
        self.pruebas, self.posiciones, self.bucle = {}, {}, None
        self.apretadas, self.inicio, self.sentencias, self.globales = set(), {}, {}, []
        for uno in suyo(nodo):
            self.leer(uno, fuente)
        for uno in (nodo, *suyo(nodo)):
            dentro = getattr(uno, "body", None)
            for a, b in pairwise(dentro if isinstance(dentro, list) else []):
                if a.lineno == b.lineno:  # `a = 1; b = 2`: no se sabe por cuál va
                    self.sentencias[a.lineno] = None
        # De un código entero se ven los nombres que usa, y no toda la memoria.
        self.leidos, self.dados = (set(), {}) if nombre else nombres_en_orden(nodo)

    def leer(self, nodo, fuente):
        """Condiciones, bucles, qué recorre cada letra y qué líneas son la misma sentencia."""
        if isinstance(nodo, ast.stmt) and not isinstance(nodo, ast.Match):
            dentro = getattr(nodo, "body", None)
            adornos = (d.lineno for d in getattr(nodo, "decorator_list", []))
            empieza = min(nodo.lineno, *adornos, nodo.lineno)
            acaba = max(empieza, dentro[0].lineno - 1) if dentro else nodo.end_lineno
            if acaba > empieza:
                self.inicio.update(dict.fromkeys(range(empieza, acaba + 1), empieza))
            self.sentencias.setdefault(empieza, nodo)
        if isinstance(nodo, (ast.If, *BUCLES)):
            primera = nodo.body[0]
            de_for = isinstance(nodo, ast.For)
            condicion = ast.get_source_segment(fuente, nodo.target if de_for else nodo.test)
            # `if n == 0: return 1`, en una línea: si sale por ahí, es que se cumplía.
            sale = isinstance(primera, (ast.Return, ast.Raise))
            junta = primera.lineno == nodo.lineno
            clave = "recorre" if de_for else "condicion"
            self.pruebas[nodo.lineno] = (
                clave, " ".join(condicion.split()), primera.lineno, junta, sale,
            )  # fmt: skip
            if isinstance(nodo, BUCLES) and not self.bucle and not junta:
                self.bucle = (nodo.lineno, primera.lineno)
        elif isinstance(nodo, ast.Global):
            self.globales += nodo.names
        elif isinstance(nodo, (ast.ListComp, ast.SetComp, ast.DictComp)):
            self.apretadas.update(range(nodo.lineno, nodo.end_lineno + 1))
        elif isinstance(nodo, ast.Subscript):
            if isinstance(nodo.value, ast.Name):
                indices = nodo.slice.elts if isinstance(nodo.slice, ast.Tuple) else [nodo.slice]
                self.apuntar(nodo.value.id, *indices)
            elif isinstance(nodo.value, ast.Subscript) and isinstance(nodo.value.value, ast.Name):
                self.apuntar(nodo.value.value.id, nodo.value.slice, nodo.slice)
        if (
            isinstance(nodo, ast.For)
            and isinstance(nodo.iter, ast.Call)
            and ast.unparse(nodo.iter.func) == "enumerate"
            and len(nodo.iter.args) == 1
            and isinstance(nodo.iter.args[0], ast.Name)
            and isinstance(nodo.target, ast.Tuple)
        ):
            self.apuntar(nodo.iter.args[0].id, nodo.target.elts[0])

    def apuntar(self, lista, *indices):
        suyos = self.posiciones.setdefault(lista, [[], []])
        for cuales, indice in zip(suyos, indices, strict=False):
            if isinstance(indice, ast.Name) and indice.id not in cuales:
                cuales.append(indice.id)

    def resumen(self):
        relativa = [linea - self.primera + 1 for linea in self.bucle or []]
        return {
            "nombre": self.nombre,
            "codigo": self.visto,
            "desde": self.numero,
            "bucle": relativa or None,
            "posiciones": self.posiciones,
        }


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
        dicho = texto(valor)
        return (por_dentro(valor) if " object at 0x" in dicho else dicho)[:5000]
    except Exception:
        return "no se puede mostrar"


def por_dentro(valor, hondo=0):
    """Un objeto que no dice cómo se escribe: su clase y lo que guarda, `Cuenta(saldo=70)`."""
    tipo = type(valor)
    if hondo > 4:
        return "…"
    if tipo.__repr__ is object.__repr__ and hasattr(valor, "__dict__"):
        datos = (f"{nombre}={por_dentro(x, hondo + 1)}" for nombre, x in vars(valor).items())
        return f"{tipo.__name__}({', '.join(datos)})"
    if tipo in (list, tuple) and valor:
        dentro = ", ".join(por_dentro(x, hondo + 1) for x in valor[:MAX_ELEMENTOS])
        if tipo is list:
            return f"[{dentro}]"
        return f"({dentro},)" if len(valor) == 1 else f"({dentro})"
    if tipo is dict:
        pares = (f"{texto(k)}: {por_dentro(x, hondo + 1)}" for k, x in valor.items())
        return f"{{{', '.join(pares)}}}"
    return texto(valor)


def describir(valor, por_letras=False):
    """Un valor escrito y, si es pequeño y tiene partes, casilla por casilla."""
    dicho = {"texto": breve(valor), "tipo": type(valor).__name__}
    if type(valor).__module__ == "numpy" and getattr(valor, "ndim", 0) in (1, 2):
        if valor.size <= MAX_LADO**2:
            valor = valor.tolist()
    if guarda := atributos(valor):
        claves = [f".{nombre}" for nombre in guarda]
        return dicho | {"claves": claves, "casillas": [breve(x) for x in guarda.values()]}
    if not isinstance(valor, (list, tuple, dict, str, deque)) or not 0 < len(valor) <= MAX_CASILLAS:
        return dicho
    if isinstance(valor, str):
        return dicho | {"casillas": list(valor)} if por_letras else dicho
    if isinstance(valor, dict):
        claves = [breve(clave) for clave in valor]
        return dicho | {"claves": claves, "casillas": [breve(x) for x in valor.values()]}
    if len(valor) <= MAX_LADO and all(type(f) is list and 0 < len(f) <= MAX_LADO for f in valor):
        return dicho | {"filas": [[breve(x) for x in fila] for fila in valor]}
    return dicho | {"casillas": [breve(x) for x in valor]}


def llamada_de(marco):
    """Cómo se escribe la llamada a una función con los datos que recibió: `mcd(48, 18)`."""
    codigo, locales = marco.f_code, marco.f_locals
    pide = codigo.co_varnames[: codigo.co_argcount + codigo.co_kwonlyargcount]
    nombre = codigo.co_name
    if pide and "." in codigo.co_qualname.rpartition("<locals>.")[2]:  # de una clase
        nombre = type(locales[pide[0]]).__name__ if nombre == "__init__" else nombre
        pide = pide[1:] if pide[0] in ("self", "cls") else pide
    datos = (breve(locales[n]) for n in pide)
    return f"{nombre}({', '.join(d if len(d) <= 24 else f'{d[:22]}…' for d in datos)})"


class Vigilada:
    """Una expresión de quien mira, que se calcula en cada paso con los valores de ese momento."""

    def __init__(self, escrita):
        arbol = ast.parse(escrita.strip(), "<vigilada>", "eval")
        self.codigo = compile(arbol, "<vigilada>", "eval")
        nodos = list(ast.walk(arbol))
        self.nombres = {nodo.id for nodo in nodos if isinstance(nodo, ast.Name)}
        self.tranquila = not any(isinstance(nodo, ast.NamedExpr) for nodo in nodos) and all(
            getattr(nodo.func, "id", None) in TRANQUILAS
            for nodo in nodos
            if isinstance(nodo, ast.Call)
        )

    def valer(self, variables, globales, es_propio):
        """Cuánto da, escrito. Nada si alguno de sus nombres todavía no tiene valor."""
        if self.tranquila:
            return self.calcular({**globales, **variables})
        # Puede cambiar algo, como `xs.pop()`: se hace con una copia, y al azar no le toca.
        azar, juntas = random.getstate(), {**globales, **variables}
        suyas = [(juntas, nombre) for nombre in self.nombres]
        with aparte(suyas, es_propio, globales), redirect_stdout(io.StringIO()):
            dada = self.calcular(juntas)
        random.setstate(azar)
        return dada

    def calcular(self, variables):
        try:
            return breve(eval(self.codigo, variables))
        except NameError:
            return None
        except Exception as fallo:
            return type(fallo).__name__


class Seguimiento:
    """Lo que se graba. `hallar` da el lugar donde está escrita una función propia."""

    def __init__(self, hallar, es_propio, salida, raiz=None, entradas=(), vigiladas=()):
        self.hallar, self.es_propio, self.salida = hallar, es_propio, salida
        self.raiz, self.vigiladas = raiz, vigiladas
        # Por dónde se empieza: el código entero, o una función con lo que haya dentro de ella.
        self.entradas = {id(codigo): codigo for codigo in entradas}
        self.conocidos = {}  # el lugar de cada código, con el código para que no se pierda
        self.lugares = []
        self.pasos, self.total, self.lineas = [], 0, 0
        self.marcos, self.niveles, self.abiertos, self.vivos, self.pila = [], [], {}, {}, []
        self.tope_nivel, self.cerrados, self.lleno = sys.maxsize, set(), False
        self.valores, self.anterior, self.pasadas, self.dadas = {}, {}, set(), {}
        self.juntas, self.vigilado = {}, {}
        self.fallando, self.motivo, self.atrapado = None, "", ""
        self.escrito, self.por_decir = 0, ""
        self.tope = time.monotonic() + MAX_SEGUNDOS

    def seguir(self, marco, evento, dato):
        codigo = marco.f_code
        if evento == "call" and not self.es_propio(codigo.co_filename):
            return None
        if evento == "line":
            self.lineas += 1
            if self.lineas > MAX_LINEAS or (
                self.lineas % 128 == 0 and time.monotonic() > self.tope
            ):
                raise Basta
        if lugar := self.lugar_de(codigo):
            if evento == "call":
                self.entrar(marco, lugar)
            elif evento == "exception":
                self.fallando = marco
                self.motivo = f"{dato[0].__name__}: {dato[1]}".removesuffix(": ")
            elif evento == "line":
                # Falló y sigue: hay un `except`. StopIteration es como un `for` sabe que ya acabó.
                sigue = self.fallando is marco and not self.motivo.startswith("StopIteration")
                self.fallando, self.atrapado = None, self.motivo if sigue else ""
                self.pasar(marco, lugar)
            elif evento == "return":
                self.salir(marco, lugar, dato)
        return self.seguir

    def lugar_de(self, codigo):
        if id(codigo) not in self.conocidos:
            if self.raiz and id(codigo) in self.entradas:
                lugar = self.raiz
            elif codigo.co_flags & inspect.CO_OPTIMIZED and codigo.co_name[0] != "<":
                lugar = None if codigo.co_flags & DISTINTAS else self.hallar(codigo)
            else:  # el cuerpo de una clase o una función sin nombre: cuentan como un paso
                lugar = None
            self.conocidos[id(codigo)] = codigo, lugar
        return self.conocidos[id(codigo)][1]

    def entrar(self, marco, lugar):
        """Un marco es una llamada. Una función con `yield` vuelve a entrar en el suyo."""
        if marco not in self.abiertos:
            if not self.pila and id(marco.f_code) not in self.entradas:
                return
            nivel = self.niveles[self.pila[-1]] + 1 if self.pila else 0
            if self.lleno or nivel >= self.tope_nivel:
                return
            if lugar is not self.raiz or not self.marcos:
                if lugar not in self.lugares:
                    self.lugares.append(lugar)
                self.marcos.append(
                    {
                        "llamada": None if lugar is self.raiz else llamada_de(marco),
                        "padre": self.pila[-1] if self.pila else None,
                        "lugar": self.lugares.index(lugar),
                    }
                )
                self.niveles.append(nivel)
            # Un bloque se ejecuta en dos partes, y las dos son la misma llamada.
            self.abiertos[marco] = 0 if lugar is self.raiz else len(self.marcos) - 1
        self.pila.append(self.abiertos[marco])
        self.vivos[self.pila[-1]] = marco

    def pasar(self, marco, lugar):
        n = self.abiertos.get(marco)
        if n is None:
            self.total += 1
            return
        if not marco.f_lineno:
            return  # un código sin nada dentro, que Python da por escrito en la línea 0
        linea = lugar.inicio.get(marco.f_lineno, marco.f_lineno)
        # `[x * 2 for x in xs]` pasa muchas veces por su línea, y una sentencia escrita en varias
        # líneas va de una a otra: basta con verlas una vez.
        seguida = linea in lugar.apretadas or marco.f_lineno in lugar.inicio
        if self.anterior.get(n) == linea and seguida:
            return
        self.dadas[n] = []
        self.anotar(n, marco, lugar, linea)

    def salir(self, marco, lugar, dato):
        n = self.abiertos.get(marco)
        if n is None:
            return
        linea = self.anterior.get(n, marco.f_lineno)
        entrega = opcode.opname[marco.f_code.co_code[marco.f_lasti]] == "YIELD_VALUE"
        falla = self.fallando is marco
        dada = breve(dato)
        if falla:
            self.anotar(n, marco, lugar, linea, falla=self.motivo)
        elif lugar is not self.raiz:
            final = {"entrega" if entrega else "devuelve": dada}
            self.anotar(n, marco, lugar, linea, **final)
        self.pila.pop()
        if entrega:
            return
        del self.abiertos[marco]
        if falla or lugar is self.raiz or marco.f_code.co_flags & inspect.CO_GENERATOR:
            return
        if marco.f_code.co_name != "__init__":
            self.marcos[n]["da"] = dada
        if self.pila:
            self.volver(self.pila[-1], n, (marco.f_code.co_name, dato))

    def volver(self, n, hija, dada):
        """De vuelta en la línea que hizo la llamada, que sigue a medias."""
        marco = self.vivos[n]
        lugar = self.lugar_de(marco.f_code)
        self.dadas.setdefault(n, []).append(dada)
        self.anotar(n, marco, lugar, self.anterior[n], vuelve=hija)

    def terminar(self, valor, fallo):
        """El final de un código entero, con lo que da su última línea, o lo que lo hizo fallar."""
        if fallo:
            # Si falla por llamarse demasiadas veces, Python tampoco puede seguir anotando.
            if self.pasos and not self.lleno and "falla" not in self.pasos[-1]:
                self.pasos[-1]["falla"] = type(fallo).__name__
        elif self.raiz and 0 in self.vivos:
            fin = {"fin": True} if valor is None else {"fin": True, "devuelve": breve(valor)}
            linea = self.anterior.get(0, self.raiz.primera)
            self.anotar(0, self.vivos[0], self.raiz, linea, **fin)

    def anotar(self, n, marco, lugar, linea, **final):
        self.total += 1
        antes = self.anterior.get(n)
        if "vuelve" not in final:
            self.anterior[n] = linea
        if self.lleno or n in self.cerrados:
            return
        if lugar is self.raiz:
            self.pasadas.add(antes)
        paso = {"marco": n, "linea": linea - lugar.primera + 1, **final}
        variables, globales = dict(marco.f_locals), marco.f_globals
        fuera = {x: globales[x] for x in lugar.globales if x in globales}
        vistas = {k: v for k, v in (variables | fuera).items() if self.se_ve(k, v, lugar)}
        if not final or "vuelve" in final:
            if sentencia := lugar.sentencias.get(linea):
                cuenta = Cuenta(breve, variables, globales, self.dadas.get(n, ()))
                if escrita := cuenta.linea(sentencia):
                    paso["cuenta"] = escrita
        if self.atrapado:
            paso["atrapa"], self.atrapado = self.atrapado, ""
        elif "vuelve" not in final and "falla" not in final:
            if prueba := self.probar(lugar, antes, linea, bool(final)):
                paso["prueba"] = prueba
        self.comparar(n, paso, lugar, vistas)
        juntas = self.juntar(n, vistas)
        if juntas != self.juntas.get(n, {}):
            paso["juntas"] = self.juntas[n] = juntas
        if self.vigiladas:
            self.vigilar(n, paso, lugar, variables, globales)
        todo = self.salida.getvalue()
        if escrito := self.por_decir + todo[self.escrito :]:
            paso["escribe"], self.por_decir, self.escrito = escrito, "", len(todo)
        self.pasos.append(paso)
        if len(self.pasos) >= MAX_PASOS:
            self.hacer_sitio()

    def comparar(self, n, paso, lugar, vistas):
        """Lo que cambió desde el paso anterior de esa llamada."""
        previos = self.valores.get(n, {})
        ahora = {k: describir(v, k in lugar.posiciones) for k, v in vistas.items()}
        self.valores[n] = ahora
        if cambian := {k: v for k, v in ahora.items() if previos.get(k) != v}:
            paso["cambian"] = cambian
        if quitan := [k for k in previos if k not in ahora]:
            paso["quitan"] = quitan

    def juntar(self, n, vistas):
        """Los nombres que son la misma lista o el mismo objeto, aquí y en quien hizo la llamada."""
        padre = self.marcos[n]["padre"]
        suyas = self.vivos[padre].f_locals if padre is not None else {}
        de_fuera = {id(suyas[x]): x for x in self.valores.get(padre, ()) if x in suyas}
        cambiables = {k: v for k, v in vistas.items() if not (isinstance(v, FIJOS) or callable(v))}
        juntas = {}
        for nombre, valor in cambiables.items():
            aqui = [otro for otro, suyo in cambiables.items() if suyo is valor and otro != nombre]
            fuera = de_fuera.get(id(valor))
            if aqui or fuera:
                juntas[nombre] = {"aqui": aqui, "fuera": fuera}
        return juntas

    def vigilar(self, n, paso, lugar, variables, globales):
        if lugar is self.raiz:
            # Antes de recibir su valor aquí, un nombre puede tener el de otra vez.
            viejas = {x for x in lugar.dados if not self.recibido(x, lugar)} - lugar.leidos
            variables = globales = {k: v for k, v in variables.items() if k not in viejas}
        valen = [una.valer(variables, globales, self.es_propio) for una in self.vigiladas]
        if valen != self.vigilado.get(n):
            paso["vigila"] = self.vigilado[n] = valen

    def recibido(self, nombre, lugar):
        return nombre in lugar.dados and lugar.dados[nombre] in self.pasadas

    def se_ve(self, nombre, valor, lugar):
        if nombre.startswith((".", "__")):
            return False
        if lugar is not self.raiz:
            return True
        if nombre not in lugar.leidos and not self.recibido(nombre, lugar):
            return False
        return not (callable(valor) or inspect.ismodule(valor))

    def probar(self, lugar, antes, linea, acaba):
        """Si se cumplió la condición de la línea de antes. Se sabe por dónde siguió."""
        if antes not in lugar.pruebas:
            return None
        clave, escrito, primera, junta, sale = lugar.pruebas[antes]
        if junta:
            if not sale:
                return None
            si = acaba and linea == antes
        else:
            si = linea == primera and not (acaba and linea == antes)
        return {clave: escrito, "si": si}

    def hacer_sitio(self):
        """Deja de guardar lo de más adentro, empezando por lo último, hasta que quepa lo demás."""
        while len(self.pasos) > MAX_PASOS - RESERVA // 2:
            por_nivel = Counter(self.niveles[paso["marco"]] for paso in self.pasos)
            hondo = max(por_nivel)
            if not hondo or len(self.pasos) - por_nivel[0] <= RESERVA:
                self.lleno = True
                self.cortar(self.abiertos.values())
                return
            self.tope_nivel = hondo
            suyos = [p["marco"] for p in self.pasos if self.niveles[p["marco"]] == hondo]
            quedan = len(suyos) // 2
            # La llamada que queda a medias se quita entera, menos si no hay otra.
            while quedan and suyos[quedan - 1] == suyos[quedan] != suyos[0]:
                quedan -= 1
            self.quitar(hondo, quedan)
            self.cortar(n for n in self.abiertos.values() if self.niveles[n] >= hondo)

    def cortar(self, cuales):
        for n in cuales:
            self.cerrados.add(n)
            self.marcos[n]["cortada"] = True

    def quitar(self, nivel, quedan):
        """De un nivel deja los primeros pasos. Lo que escribían los otros pasa al siguiente."""
        pasos, self.pasos, dicho = self.pasos, [], ""
        for paso in pasos:
            if self.niveles[paso["marco"]] == nivel:
                quedan -= 1
                if quedan < 0:
                    dicho += paso.get("escribe", "")
                    self.marcos[paso["marco"]]["cortada"] = True
                    continue
            if dicho:
                paso["escribe"], dicho = dicho + paso.get("escribe", ""), ""
            self.pasos.append(paso)
        self.por_decir = dicho + self.por_decir

    def resumen(self):
        return {
            "lugares": [lugar.resumen() for lugar in self.lugares],
            "marcos": self.marcos,
            "pasos": self.pasos,
            "total": self.total,
        }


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
