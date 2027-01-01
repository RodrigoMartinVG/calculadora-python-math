"""Ninguna ficha usa algo de Python que no se haya explicado en ella o en una anterior."""

import ast
import re

import motor
import pytest
from test_fichas import MEZCLADOS, RUTAS, Ficha, leer_problemas, separar_bloques

SIMBOLOS = {
    ast.Eq: "==",
    ast.NotEq: "!=",
    ast.Lt: "<",
    ast.LtE: "<=",
    ast.Gt: ">",
    ast.GtE: ">=",
    ast.Is: "is",
    ast.IsNot: "is not",
    ast.In: "in",
    ast.NotIn: "not in",
    ast.Mult: "*",
    ast.MatMult: "@",
    ast.Mod: "%",
    ast.FloorDiv: "//",
    ast.Pow: "**",
    ast.Div: "/",
    ast.Not: "not",
    ast.And: "and",
    ast.Or: "or",
    ast.BitOr: "|",
    ast.BitAnd: "&",
    ast.BitXor: "^",
}
PALABRAS = {
    ast.FunctionDef: "def",
    ast.Return: "return",
    ast.Assign: "=",
    ast.AugAssign: "+=",
    ast.While: "while",
    ast.If: "if",
    ast.For: "for",
    ast.List: "[]",
    ast.Dict: "Un diccionario",
    ast.JoinedStr: 'f"…"',
    ast.Lambda: "lambda",
    ast.Raise: "raise",
    ast.Assert: "assert",
    ast.Import: "import",
    ast.ImportFrom: "from … import",
    ast.ListComp: "una lista hecha de golpe",
    ast.Yield: "yield",
    ast.YieldFrom: "yield from",
    ast.ClassDef: "class",
    ast.Set: "Un conjunto",
    ast.SetComp: "un conjunto hecho de golpe",
    ast.DictComp: "Un diccionario hecho de golpe",
    ast.GeneratorExp: "una cuenta hecha de golpe",
    ast.Try: "try",
    ast.Continue: "continue",
    ast.Break: "break",
    ast.AnnAssign: "El tipo de un dato",
    ast.Match: "match",
    ast.MatchClass: "case Suma(a=a, b=b)",
    ast.IfExp: "elegir en una línea",
}
# Lo que se entiende sin explicarlo: nombres, números, sumar y restar.
SIN_EXPLICAR = (ast.Module, ast.arguments, ast.arg, ast.expr_context, ast.Name, ast.Expr)
SIN_EXPLICAR += (
    ast.alias,
    ast.Tuple,
    ast.BinOp,
    ast.UnaryOp,
    ast.BoolOp,
    ast.Compare,
    ast.FormattedValue,
    ast.Add,
    ast.Sub,
    ast.USub,
    ast.Slice,
    ast.comprehension,
    ast.ExceptHandler,
    ast.match_case,
    ast.MatchAs,
)


def suyos(arbol):
    """Los métodos y los atributos de las clases que se escriben."""
    dentro = [x for c in ast.walk(arbol) if isinstance(c, ast.ClassDef) for x in ast.walk(c)]
    metodos = {x.name for x in dentro if isinstance(x, ast.FunctionDef)}
    return metodos | {
        x.attr for x in dentro if isinstance(x, ast.Attribute) and isinstance(x.ctx, ast.Store)
    }


def usa(codigo):
    """Las cosas de Python que aparecen, con el nombre que llevan en «python-nuevo»."""
    cosas = set()
    arbol = ast.parse(codigo)
    avisos = [x for r in ast.walk(arbol) if isinstance(r, ast.Raise) for x in ast.walk(r)]
    traidas = [
        x for r in ast.walk(arbol) if isinstance(r, (ast.Import, ast.ImportFrom)) for x in r.names
    ]
    librerias = {x.asname or x.name for x in traidas}
    # Lo que se guarda en una variable se puede llamar después: `p = Polynomial([1, 2])` y `p(3)`.
    guardados = {
        x.id
        for r in ast.walk(arbol)
        if isinstance(r, ast.Assign)
        for x in r.targets
        if isinstance(x, ast.Name)
    }
    # Y lo que recibe una función también puede ser otra: `f` en `biseccion(f, a, b)`.
    guardados |= {r.arg for r in ast.walk(arbol) if isinstance(r, ast.arg)}
    for r in ast.walk(arbol):
        if isinstance(r, ast.ImportFrom) and r.module == "algoritmos.variantes":
            guardados |= {x.name for x in r.names}
    # Lo que un objeto guarda y sabe hacer lo dice su clase: `self.num` y `f.simplificada()`.
    guardados |= suyos(arbol)
    explicaciones = [
        f.body[0].value
        for f in ast.walk(arbol)
        if isinstance(f, ast.FunctionDef) and ast.get_docstring(f)
    ]
    for nodo in ast.walk(arbol):
        tipo = type(nodo)
        if tipo in SIMBOLOS | PALABRAS:
            cosas.add((SIMBOLOS | PALABRAS)[tipo])
        match nodo:
            case ast.FunctionDef(name=nombre) if motor.se_llama(codigo, nombre):
                cosas.add("Recursión")
            case ast.If(orelse=[ast.If(), *_]):
                cosas.add("elif")
            case ast.If(orelse=[_, *_]):
                cosas.add("else")
            case ast.For() | ast.While():
                if any(isinstance(x, (ast.For, ast.While)) for x in ast.walk(nodo) if x != nodo):
                    cosas.add("Un bucle dentro de otro")
                if isinstance(nodo, ast.For) and not isinstance(nodo.iter, ast.Call):
                    cosas.add("`for` con una lista")
            case ast.BinOp(left=ast.List(), op=ast.Mult()):
                cosas.add("repetir una lista")
            case ast.With():
                cosas.add("with")
            case ast.withitem():
                pass  # lo que se abre: va con el `with`
            case ast.Assign(targets=[ast.Tuple()]):
                cosas.add("a, b = b, a")
            case ast.Subscript(slice=ast.UnaryOp()):
                cosas.add("contar desde el final")
            case ast.Subscript(slice=ast.Tuple()):
                cosas.add("dos índices juntos")
            case ast.Starred():
                cosas.add("repartir una lista")
            case ast.Subscript(value=ast.Subscript()):
                cosas.add("dos índices")
            case ast.Subscript(
                slice=ast.Name()
                | ast.BinOp()
                | ast.Constant()
                | ast.Subscript()
                | ast.Call()
                | ast.Attribute()
            ):
                cosas.add("una casilla")
            case ast.Constant(value=bool() | None):
                cosas.add(str(nodo.value))
            case ast.Constant(value=str()) if nodo in avisos:
                pass  # el mensaje de un error se explica con `raise`
            case ast.Constant(value=str()) if nodo in explicaciones:
                cosas.add('"""')
            case ast.Constant(value=str()):
                cosas.add('""')
            case ast.Constant(value=int() | float()):
                pass
            case ast.Constant(value=complex()):
                cosas.add("0.4+0.4j")
            case ast.Constant(value=bytes()):
                cosas.add('b""')
            case ast.Call(func=ast.Name(id="range"), args=[_, _, _]):
                cosas |= {"range", "`range` con salto"}
            case ast.Call(func=ast.Call(func=ast.Name(id="type"))):
                cosas.add("type(e)(a, b)")
            case ast.Call(func=ast.Name(id=nombre)):
                cosas |= {nombre} - guardados
            case ast.keyword():
                cosas.add("un dato con su nombre")
            case ast.Subscript(slice=ast.Slice()):
                cosas.add("un tramo de casillas")
            case ast.Attribute(value=ast.Name(id=libreria), attr=nombre) if libreria in librerias:
                cosas.add(f"{libreria}.{nombre}")
            case ast.Attribute(attr=nombre) if nombre in guardados:
                pass
            case ast.Attribute(attr=nombre):
                cosas.add(f".{nombre}()")
            case ast.Call(func=ast.Attribute()):
                pass
            case _ if tipo not in SIMBOLOS | PALABRAS and not isinstance(nodo, SIN_EXPLICAR):
                cosas.add(f"algo que esta prueba no conoce: {tipo.__name__}")
    return cosas


def funciones(codigo):
    """Las que se definen, y también las clases, con lo que guardan y saben hacer sus objetos."""
    nombres = set(re.findall(r"^(?:def|class) (\w+)", codigo, re.M))
    nombres |= set(re.findall(r"^    def (\w+)\((?!self)", codigo, re.M))  # dentro de otra
    suyo = re.findall(r"self\.(\w+) = |^    def (\w+)", codigo, re.M)
    comun = re.findall(r"^class .+:\n    (\w+) = ", codigo, re.M)  # un dato de la clase entera
    return nombres | {f".{guarda or hace}()" for guarda, hace in suyo} | {f".{x}()" for x in comun}


def explica(ficha):
    bloques = separar_bloques(ficha.contenido)
    nuevo = "\n".join(contenido for lenguaje, contenido in bloques if lenguaje == "python-nuevo")
    terminos = re.findall(r"^(.+?): ", nuevo, re.M)
    escritas = re.findall(r"`([^`]+)`", " ".join(terminos))
    cosas = {*terminos, *escritas, *(cosa.removesuffix("()") for cosa in escritas)}
    cosas |= {f"{cosa}()" for cosa in escritas if re.fullmatch(r"\.\w+", cosa)}
    cosas |= {*funciones(ficha.fuente), *ficha.datos.get("acompañan", "").split(", ")}
    if any(re.fullmatch(r"\w+(\[\w+\]){2}", cosa) for cosa in cosas):
        cosas.add("dos índices")
    if any(re.fullmatch(r"\w+\[\w+\]", cosa) for cosa in cosas):
        cosas.add("una casilla")
    if any(re.fullmatch(r"\w+\[-1\]", cosa) for cosa in cosas):
        cosas.add("contar desde el final")
    if any(re.fullmatch(r"\[\w+\] \* \w+", cosa) for cosa in cosas):
        cosas.add("repetir una lista")
    if any(re.fullmatch(r"\w+=\w+", cosa) for cosa in cosas):
        cosas.add("un dato con su nombre")
    if any(re.fullmatch(r"\w+\[\w+, \w+\]", cosa) for cosa in cosas):
        cosas.add("dos índices juntos")
    if any(re.fullmatch(r"\w+\(\*\w+\)", cosa) for cosa in cosas):
        cosas.add("repartir una lista")
    if any(re.search(r"\w\[\w*:.*\]", cosa) for cosa in cosas):
        cosas.add("un tramo de casillas")
    if any(re.fullmatch(r"\[.+ for \w+ in \w+\]", cosa) for cosa in cosas):
        cosas.add("una lista hecha de golpe")
    if any(re.fullmatch(r"\w+\(.+ for \w+ in \w+\)", cosa) for cosa in cosas):
        cosas.add("una cuenta hecha de golpe")
    if any(re.fullmatch(r"\{\w+, \w+\}", cosa) for cosa in cosas):
        cosas.add("Un conjunto")
    if any(re.fullmatch(r"\{.+ for \w+ in \w+\}", cosa) for cosa in cosas):
        cosas.add("un conjunto hecho de golpe")
    if any(re.fullmatch(r"\w+ if .+ else \w+", cosa) for cosa in cosas):
        cosas.add("elegir en una línea")
    for cosa in [*cosas]:
        if error := re.match(r"raise (\w+)", cosa):
            cosas |= {"raise", error[1]}
        if traidas := re.match(r"from [\w.]+ import ([\w, ]+)", cosa):
            cosas |= {"from … import", *traidas[1].split(", ")}
        if suyo := re.fullmatch(r"int(\.\w+\(\))", cosa):  # int.from_bytes()
            cosas.add(suyo[1])
        if abre := re.match(r"with (\w+)\(", cosa):
            cosas |= {"with", abre[1]}
        if re.match(r"assert \w+ == \w+", cosa):
            cosas |= {"assert", "=="}
        if dentro := re.fullmatch(r"(\w+\.\w+)(\.\w+\(\))", cosa):  # np.linalg.multi_dot()
            cosas |= {*dentro.groups()}
        if re.match(r"import \w+", cosa):
            cosas.add("import")
    return cosas


FICHAS = [Ficha(ruta) for ruta in RUTAS]


@pytest.mark.parametrize("lugar", range(len(FICHAS)), ids=lambda lugar: RUTAS[lugar].stem)
def test_solo_usa_lo_ya_explicado(lugar):
    explicado = set().union(*(explica(ficha) for ficha in FICHAS[: lugar + 1]))
    ficha = FICHAS[lugar]
    codigos = [ficha.fuente, ficha.bloques["solucion"], ficha.bloques.get("inicio", "")]
    codigos += [codigo for _, codigo in ficha.arreglos()]
    codigos += [variante.fuente for variante in ficha.variantes]
    codigos += [codigo for p in ficha.problemas for codigo in (p.inicio, p.solucion)]
    codigos += [x for lenguaje, x in separar_bloques(ficha.practica) if lenguaje == "python"]
    propias = funciones("\n".join([ficha.contenido, *codigos]))
    assert set().union(*map(usa, codigos)) - explicado - propias == set()


@pytest.mark.parametrize("etapa", MEZCLADOS)
def test_los_mezclados_solo_usan_lo_de_su_etapa(etapa):
    ultima = max(lugar for lugar, ruta in enumerate(RUTAS) if ruta.parent.name == etapa)
    vistas = FICHAS[: ultima + 1]
    explicado = set().union(*map(explica, vistas))
    problemas = leer_problemas(MEZCLADOS[etapa])
    codigos = [codigo for p in problemas for codigo in (p.inicio, p.solucion)]
    propias = set().union(*map(funciones, codigos))
    assert set().union(*map(usa, codigos)) - explicado - propias == set()


def test_detecta_lo_que_falta_por_explicar():
    assert usa("del a[0]") >= {"algo que esta prueba no conoce: Delete"}
    assert usa("x = len(a)") == {"=", "len"}
