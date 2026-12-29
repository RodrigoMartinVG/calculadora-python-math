"""Ninguna ficha usa algo de Python que no se haya explicado en ella o en una anterior."""

import ast
import re

import pytest
from test_fichas import RUTAS, Ficha

SIMBOLOS = {
    ast.Eq: "==",
    ast.NotEq: "!=",
    ast.Lt: "<",
    ast.LtE: "<=",
    ast.Gt: ">",
    ast.GtE: ">=",
    ast.Mod: "%",
    ast.FloorDiv: "//",
    ast.Pow: "**",
    ast.Not: "not",
}
PALABRAS = {
    ast.FunctionDef: "def",
    ast.Return: "return",
    ast.Assign: "=",
    ast.While: "while",
    ast.If: "if",
    ast.For: "for",
    ast.List: "[]",
}
# Lo que se entiende sin explicarlo: nombres, números, sumar, restar y multiplicar.
SIN_EXPLICAR = (ast.Module, ast.arguments, ast.arg, ast.expr_context, ast.Name, ast.Expr)
SIN_EXPLICAR += (ast.BinOp, ast.UnaryOp, ast.Compare, ast.Add, ast.Sub, ast.Mult, ast.USub)


def usa(codigo):
    """Las cosas de Python que aparecen, con el nombre que llevan en «python-nuevo»."""
    cosas = set()
    for nodo in ast.walk(ast.parse(codigo)):
        tipo = type(nodo)
        if tipo in SIMBOLOS | PALABRAS:
            cosas.add((SIMBOLOS | PALABRAS)[tipo])
        match nodo:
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
            case ast.Subscript(slice=ast.Name() | ast.BinOp()):
                cosas.add("una casilla")
            case ast.Constant(value=bool()):
                cosas.add(str(nodo.value))
            case ast.Constant(value=str()):
                cosas.add('""')
            case ast.Constant(value=int()):
                pass
            case ast.Call(func=ast.Name(id="range"), args=[_, _, _]):
                cosas |= {"range", "`range` con salto"}
            case ast.Call(func=ast.Name(id=nombre)):
                cosas.add(nombre)
            case ast.Attribute(attr=nombre):
                cosas.add(f".{nombre}()")
            case ast.Call(func=ast.Attribute()):
                pass
            case _ if tipo not in SIMBOLOS | PALABRAS and not isinstance(nodo, SIN_EXPLICAR):
                cosas.add(f"algo que esta prueba no conoce: {tipo.__name__}")
    return cosas


def explica(ficha):
    terminos = re.findall(r"^(.+?): ", ficha.bloques["python-nuevo"], re.M)
    cosas = {*terminos, *re.findall(r"`([^`]+)`", " ".join(terminos))}
    if any(re.fullmatch(r"\w+\[\w+\]", cosa) for cosa in cosas):
        cosas.add("una casilla")
    if any(re.fullmatch(r"\[\w+\] \* \w+", cosa) for cosa in cosas):
        cosas.add("repetir una lista")
    return cosas


FICHAS = [Ficha(ruta) for ruta in RUTAS]


@pytest.mark.parametrize("lugar", range(len(FICHAS)), ids=lambda lugar: RUTAS[lugar].stem)
def test_solo_usa_lo_ya_explicado(lugar):
    explicado = set().union(*(explica(ficha) for ficha in FICHAS[: lugar + 1]))
    ficha = FICHAS[lugar]
    propias = set(re.findall(r"^def (\w+)", ficha.contenido, re.M)) | {ficha.datos["funcion"]}
    codigos = [ficha.fuente, ficha.bloques["solucion"], ficha.bloques.get("inicio", "")]
    assert set().union(*map(usa, codigos)) - explicado - propias == set()


def test_detecta_lo_que_falta_por_explicar():
    assert usa("def f(a):\n    return a[1:]") >= {"algo que esta prueba no conoce: Slice"}
    assert usa("x = len(a)") == {"=", "len"}
