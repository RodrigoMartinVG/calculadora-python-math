"""Los retos de «Cambiar» no aceptan soluciones a medias.

Cada solución se estropea a propósito de todas las formas sencillas: un número que cambia en uno,
una comparación por otra parecida, una condición que falta. Los casos del reto tienen que notarlo.
"""

import ast
import re
import signal
from copy import deepcopy

import pytest
from test_fichas import RUTAS, Ficha, campos

import algoritmos

# Cambios que dan siempre lo mismo que la solución, o algo igual de bueno.
IGUALES = {
    "euclides": {"b != 0 → b > 0"},
    "multiplicacion-campesina": {"a < 0 → a <= 0", "a < 0 → a < 1", "a % 2 == 1 → a % 2 >= 1"},
    "potencia-rapida": {"exp % 2 == 1 → exp % 2 >= 1"},
    # El enunciado no dice qué hacer con el 1.
    "primalidad-por-tanteo": {"n < 2 → n < 1", "n % d == 0 → n % d <= 0"},
    # Empezar con un hueco un poco más grande solo cuesta alguna vuelta más.
    "raiz-cuadrada-entera": {"bajo = 0 → bajo = -1", "alto = n + 1 → alto = n + 2"},
    "factorizacion-por-tanteo": {"n % d == 0 → n % d <= 0"},
    "divisores-y-numeros-perfectos": {"n % d == 0 → n % d <= 0"},
    # Una casilla de más.
    "criba-de-eratostenes": {"tachado = [False] * (n + 1) → tachado = [False] * (n + 2)"},
    # Una vuelta de más que no encuentra nada que hacer.
    "triangulo-de-pascal": {"range(1, n + 1) → range(0, n + 1)"},
    "suma-transpuesta-y-traza": {"len(a[0]) → len(a[-1])"},
    "juego-de-la-vida": {
        "tablero[i][j] == 0 → tablero[i][j] <= 0",
        "len(tablero[0]) → len(tablero[1])",
        "len(tablero[0]) → len(tablero[-1])",
    },
    # La segunda acierta siempre, pero mira de uno en uno desde el final.
    "busqueda-binaria": {
        "lista[medio] < x → lista[medio] <= x",
        "medio = (desde + hasta) // 2 → medio = (desde + hasta) // 1",
    },
    "orden-por-insercion": {
        "range(1, len(lista)) → range(0, len(lista))",
        "lista[j - 1] < lista[j] → lista[j - 1] <= lista[j]",
    },
    # Con un empate, los dos tramos suman lo mismo.
    "subarreglo-maximo": {"actual < 0 → actual <= 0", "actual < 0 → actual < 1"},
}

PARECIDAS = {
    ast.Lt: (ast.LtE, ast.Gt),
    ast.LtE: (ast.Lt, ast.Eq),
    ast.Gt: (ast.GtE, ast.Lt),
    ast.GtE: (ast.Gt, ast.Eq),
    ast.Eq: (ast.LtE, ast.GtE),
    ast.NotEq: (ast.Gt, ast.Lt),
}


def estropear(nodo):
    """Los cambios que admite un trozo del código. Cada uno lo deja modificado."""
    if isinstance(nodo, ast.BoolOp):
        for i in range(len(nodo.values)):
            yield lambda x, i=i: x.values.pop(i)
    if isinstance(nodo, ast.Compare):
        for otra in PARECIDAS.get(type(nodo.ops[0]), ()):
            yield lambda x, otra=otra: x.ops.__setitem__(0, otra())
    if isinstance(nodo, ast.Constant) and type(nodo.value) is int:
        for otro in (nodo.value + 1, nodo.value - 1):
            yield lambda x, otro=otro: setattr(x, "value", otro)


def variantes(solucion):
    """Cada versión estropeada de la solución, con el nombre de lo que cambia."""
    arbol = ast.parse(solucion)
    for k, nodo in enumerate(ast.walk(arbol)):
        for cambio in estropear(nodo):
            otro = deepcopy(arbol)
            nodos = list(ast.walk(otro))
            cambio(nodos[k])
            yield nombrar(arbol, otro, k), ast.unparse(otro)


def nombrar(antes, despues, k):
    """El trozo más pequeño que se entiende solo: una comparación, una llamada o una línea."""
    enteros = (ast.Compare, ast.Call, ast.Assign, ast.AugAssign, ast.Return)
    viejos, nuevos = list(ast.walk(antes)), list(ast.walk(despues))
    if isinstance(viejos[k], ast.BoolOp):
        return f"{ast.unparse(viejos[k])} → {ast.unparse(nuevos[k])}"
    rodean = [
        i
        for i, nodo in enumerate(viejos)
        if isinstance(nodo, enteros) and any(hijo is viejos[k] for hijo in ast.walk(nodo))
    ]
    return f"{ast.unparse(viejos[rodean[-1]])} → {ast.unparse(nuevos[rodean[-1]])}"


def se_acepta(codigo, casos):
    ambiente = dict(vars(algoritmos))
    signal.setitimer(signal.ITIMER_REAL, 0.25)
    try:
        exec(codigo, ambiente)
        return all(eval(caso, ambiente) == eval(esperado) for caso, esperado in casos)
    except Exception:
        return False
    finally:
        signal.setitimer(signal.ITIMER_REAL, 0)


def demasiado(*_):
    raise TimeoutError


@pytest.mark.parametrize("ruta", RUTAS, ids=lambda ruta: ruta.stem)
def test_el_reto_no_acepta_soluciones_a_medias(ruta):
    signal.signal(signal.SIGALRM, demasiado)
    bloques = Ficha(ruta).bloques
    casos = [caso.rsplit(" = ", 1) for caso in campos(bloques["cambiar"])["casos"].split("; ")]
    aceptadas = {que for que, codigo in variantes(bloques["solucion"]) if se_acepta(codigo, casos)}
    assert aceptadas == IGUALES.get(re.sub(r"^\d+-", "", ruta.stem), set())
