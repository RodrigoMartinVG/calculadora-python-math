"""Escribe una línea de código con los valores ya puestos: `lista[medio] < x` es `31 < 41`.

Solo mira: lo que habría que ejecutar para saberlo, como llamar a una función, se queda como está.
"""

import ast
import builtins
import operator
from functools import cache

MAX_VALOR = 24  # de lo que es más largo se deja el nombre
MAX_CUENTA = 90
MAX_CIFRAS = 4096  # en binario: con números más largos, hacer la cuenta otra vez se notaría

NADA = object()  # no se sabe sin ejecutar algo
SIMPLES = (int, float, complex, bool, str, bytes, type(None))
VARIOS = (list, tuple, dict, set, frozenset)
CON_POSICION = (list, tuple, str, bytes, dict, range)
SEGURAS = {len, abs, min, max, sum, int, float, round, str, bool}
OPERACIONES = {
    ast.Add: operator.add,
    ast.Sub: operator.sub,
    ast.Mult: operator.mul,
    ast.Div: operator.truediv,
    ast.FloorDiv: operator.floordiv,
    ast.Mod: operator.mod,
    ast.Eq: operator.eq,
    ast.NotEq: operator.ne,
    ast.Lt: operator.lt,
    ast.LtE: operator.le,
    ast.Gt: operator.gt,
    ast.GtE: operator.ge,
    ast.Is: operator.is_,
    ast.IsNot: operator.is_not,
    ast.In: lambda a, b: a in b,
    ast.NotIn: lambda a, b: a not in b,
}


def es_simple(valor):
    """Se puede comparar o sumar sin que tarde y sin ejecutar código de nadie."""
    if type(valor) in VARIOS:
        return len(valor) <= 200 and all(type(uno) in SIMPLES for uno in valor)
    return type(valor) in SIMPLES


def es_numero(valor):
    if isinstance(valor, int):
        return valor.bit_length() < MAX_CIFRAS
    return isinstance(valor, float)


class Cuenta:
    """Los valores de un momento. `dadas` es lo que ya dieron las funciones de la misma línea."""

    def __init__(self, escribir, locales, globales, dadas=()):
        self.escribir, self.locales, self.globales = escribir, locales, globales
        self.dadas = list(dadas)

    def linea(self, sentencia):
        """La cuenta que hace una línea. Nada si no tiene, o si no dice más que el código."""
        nodo = lo_que_calcula(sentencia)
        if nodo is None:
            return None
        puesto, _ = self.mirar(nodo)
        escrita = ast.unparse(puesto)
        if escrita == como_se_escribe(nodo) and not isinstance(sentencia, ast.AugAssign):
            return None
        if isinstance(sentencia, ast.Return):
            escrita = f"return {sin_parentesis(puesto, escrita)}"
        elif not isinstance(sentencia, (ast.Expr, ast.If, ast.While, ast.Assert)):
            destinos = getattr(sentencia, "targets", None) or [sentencia.target]
            if any(isinstance(uno, ast.Tuple) for uno in destinos):
                escrita = sin_parentesis(puesto, escrita)
            puestos = [self.destino(uno) for uno in destinos]
            escrita = " = ".join([*(sin_parentesis(p, ast.unparse(p)) for p in puestos), escrita])
        return escrita if len(escrita) <= MAX_CUENTA and "\n" not in escrita else None

    def destino(self, nodo):
        """Dónde se guarda. De `xs[j + 1]` se dice qué casilla es."""
        if isinstance(nodo, (ast.Tuple, ast.List)):
            return type(nodo)([self.destino(uno) for uno in nodo.elts], nodo.ctx)
        if isinstance(nodo, ast.Subscript):
            indice, valor = self.mirar(nodo.slice)
            return ast.Subscript(self.destino(nodo.value), self.dicho(indice, valor), nodo.ctx)
        return nodo

    def dicho(self, nodo, valor):
        """Un valor escrito en el sitio de un trozo de código. Si es largo, el código."""
        if valor is NADA or callable(valor) or type(valor).__name__ == "module":
            return nodo
        escrito = self.escribir(valor)
        if len(escrito) > MAX_VALOR:
            return nodo
        # Un negativo es un signo y un número: así lleva paréntesis donde hacen falta.
        if isinstance(valor, (int, float)) and escrito.startswith("-"):
            return ast.UnaryOp(ast.USub(), ast.Name(escrito[1:]))
        return ast.Name(escrito)

    def mirar(self, nodo):
        """Un trozo de código con sus valores puestos, y cuánto vale si se sabe."""
        mirar = getattr(self, f"mirar_{type(nodo).__name__}", None)
        return mirar(nodo) if mirar else (nodo, NADA)

    def mirar_Constant(self, nodo):
        return nodo, nodo.value

    def mirar_Name(self, nodo):
        for donde in (self.locales, self.globales, vars(builtins)):
            if nodo.id in donde:
                return self.dicho(nodo, donde[nodo.id]), donde[nodo.id]
        return nodo, NADA

    def mirar_Attribute(self, nodo):
        # Solo lo que un objeto tiene guardado: preguntarle otra cosa podría ejecutar código suyo.
        _, objeto = self.mirar(nodo.value)
        guardado = {} if objeto is NADA else getattr(objeto, "__dict__", {})
        if nodo.attr in guardado and (type(guardado) is dict or es_simple(guardado[nodo.attr])):
            return self.dicho(nodo, guardado[nodo.attr]), guardado[nodo.attr]
        return nodo, NADA

    def mirar_Subscript(self, nodo):
        (_, lista), (puesto, indice) = self.mirar(nodo.value), self.mirar(nodo.slice)
        if (
            type(lista) in CON_POSICION or type(lista).__module__ == "numpy"
        ) and indice is not NADA:
            try:
                valor = lista[indice]
            except Exception:  # la línea va a fallar, y lo dirá Python
                valor = NADA
            if valor is not NADA:
                return self.dicho(nodo, valor), valor
        return ast.Subscript(nodo.value, puesto, nodo.ctx), NADA

    def mirar_Slice(self, nodo):
        partes = [parte and self.mirar(parte) for parte in (nodo.lower, nodo.upper, nodo.step)]
        valores = [parte and parte[1] for parte in partes]
        puestos = [parte and parte[0] for parte in partes]
        return ast.Slice(*puestos), NADA if NADA in valores else slice(*valores)

    def mirar_Tuple(self, nodo):
        partes = [self.mirar(uno) for uno in nodo.elts]
        valores = [valor for _, valor in partes]
        sabida = not any(valor is NADA for valor in valores)
        armar = tuple if isinstance(nodo, ast.Tuple) else list
        puesto = type(nodo)([uno for uno, _ in partes], nodo.ctx)
        return puesto, armar(valores) if sabida else NADA

    mirar_List = mirar_Tuple

    def mirar_UnaryOp(self, nodo):
        puesto, valor = self.mirar(nodo.operand)
        if isinstance(nodo.op, ast.Not):
            dado = not valor if es_simple(valor) else NADA
        else:
            dado = -valor if isinstance(nodo.op, ast.USub) and es_numero(valor) else NADA
        return ast.UnaryOp(nodo.op, puesto), dado

    def mirar_BinOp(self, nodo):
        (izquierda, a), (derecha, b) = self.mirar(nodo.left), self.mirar(nodo.right)
        hacer = OPERACIONES.get(type(nodo.op))
        valor = NADA
        if hacer and es_numero(a) and es_numero(b):
            try:
                valor = hacer(a, b)
            except ArithmeticError:
                pass
        return ast.BinOp(izquierda, nodo.op, derecha), valor

    def mirar_Compare(self, nodo):
        puestos, valores = zip(*map(self.mirar, (nodo.left, *nodo.comparators)), strict=True)
        dado = NADA
        if all(map(es_simple, valores)):
            try:
                dado = all(
                    OPERACIONES[type(op)](a, b)
                    for op, a, b in zip(nodo.ops, valores, valores[1:], strict=False)
                )
            except Exception:  # comparar un número con un texto, por ejemplo
                pass
        return ast.Compare(puestos[0], nodo.ops, list(puestos[1:])), dado

    def mirar_BoolOp(self, nodo):
        """Hasta donde llega Python: si `a` no se cumple, en `a and b` no mira `b`."""
        decide = isinstance(nodo.op, ast.Or)
        puestos, valor = [], NADA
        for uno in nodo.values:
            # Si del anterior no se sabe, tampoco si a este se llega: se enseña.
            puesto, valor = self.mirar(uno)
            puestos.append(puesto)
            if es_simple(valor) and bool(valor) == decide:
                break
        return puestos[0] if len(puestos) == 1 else ast.BoolOp(nodo.op, puestos), valor

    def mirar_Call(self, nodo):
        if any(isinstance(uno, ast.Starred) for uno in nodo.args):
            return nodo, NADA
        partes = [self.mirar(uno) for uno in nodo.args]
        claves = [ast.keyword(uno.arg, self.mirar(uno.value)[0]) for uno in nodo.keywords]
        nombre = getattr(nodo.func, "id", None) or getattr(nodo.func, "attr", None)
        for i, (suya, valor) in enumerate(self.dadas):
            if suya == nombre:
                del self.dadas[i]
                return self.dicho(nodo, valor), valor
        funcion = self.mirar(nodo.func)[1] if isinstance(nodo.func, ast.Name) else NADA
        valores = [valor for _, valor in partes]
        if not claves and any(funcion is una for una in SEGURAS):
            if all(map(es_simple, valores)):
                try:
                    dado = funcion(*valores)
                    return self.dicho(nodo, dado), dado
                except Exception:
                    pass
        return ast.Call(nodo.func, [puesto for puesto, _ in partes], claves), NADA


def sin_parentesis(nodo, escrito):
    """`a, b = 0, 4`, y no `(a, b) = (0, 4)`, que es como lo escribe Python."""
    return escrito[1:-1] if isinstance(nodo, ast.Tuple) and len(nodo.elts) > 1 else escrito


# De una línea se pregunta en cada vuelta, y esto es siempre lo mismo.
como_se_escribe = cache(ast.unparse)


@cache
def lo_que_calcula(sentencia):
    """La parte de una línea que se calcula. `total += 3` empieza por leer `total`."""
    nodo = getattr(sentencia, "test", None) or getattr(sentencia, "value", None)
    if nodo and isinstance(sentencia, ast.AugAssign):
        leido = ast.parse(ast.unparse(sentencia.target), mode="eval").body
        return ast.BinOp(leido, sentencia.op, nodo)
    return nodo
