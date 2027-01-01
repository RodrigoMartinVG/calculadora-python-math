"""Pasa funciones de un bloque, o de una ficha, a un archivo de quien programa."""

import ast
import builtins
import inspect
import symtable
import sys

import algoritmos

DEFINEN = (ast.FunctionDef, ast.AsyncFunctionDef, ast.ClassDef)


def definiciones(codigo):
    """Cada función o clase, con su nombre y sus líneas, contando el comentario de encima."""
    lineas = codigo.split("\n")
    encontradas = []
    for nodo in ast.parse(codigo).body:
        if isinstance(nodo, DEFINEN):
            desde = min([nodo.lineno, *(d.lineno for d in nodo.decorator_list)]) - 1
            while desde > 0 and lineas[desde - 1].startswith("#"):
                desde -= 1
            encontradas.append((nodo.name, desde, nodo.end_lineno))
    return encontradas


def separar(codigo):
    """Las funciones de un bloque, por un lado, y lo demás, por otro."""
    lineas = codigo.split("\n")
    funciones, fuera = {}, set()
    for nombre, desde, hasta in definiciones(codigo):
        funciones[nombre] = "\n".join(lineas[desde:hasta])
        fuera.update(range(desde, hasta))
    resto = "\n".join(linea for i, linea in enumerate(lineas) if i not in fuera)
    return funciones, resto.strip("\n")


def nombres_ajenos(codigo):
    """Los nombres que se usan y no se definen en el propio código ni los trae Python."""
    usados = set()

    def mirar(tabla):
        for simbolo in tabla.get_symbols():
            if simbolo.is_referenced() and (tabla.get_type() == "module" or simbolo.is_global()):
                usados.add(simbolo.get_name())
        for dentro in tabla.get_children():
            mirar(dentro)

    modulo = symtable.symtable(codigo, "archivo", "exec")
    mirar(modulo)
    propios = {
        s.get_name()
        for s in modulo.get_symbols()
        if s.is_assigned() or s.is_imported() or s.is_namespace()
    }
    return sorted(usados - propios - set(dir(builtins)) - {"__name__", "__file__"})


def importar(nombre, valor):
    """La línea que trae ese valor en un archivo, o None si no viene de ninguna librería."""
    if inspect.ismodule(valor):
        return f"import {valor.__name__}" + (f" as {nombre}" if nombre != valor.__name__ else "")
    if getattr(algoritmos, nombre, None) is valor:
        return f"from algoritmos import {nombre}"
    modulo = getattr(valor, "__module__", None)
    suyo = getattr(valor, "__name__", None)
    if modulo in (None, "__main__") or getattr(sys.modules.get(modulo), suyo or "", None) is None:
        return None
    return f"from {modulo} import {suyo}" + (f" as {nombre}" if nombre != suyo else "")


def poner_importes(codigo, lineas):
    """Añade líneas de `import` detrás de las que ya hay al comienzo."""
    if not lineas:
        return codigo
    cuerpo = ast.parse(codigo).body
    lugar = 0
    for i, nodo in enumerate(cuerpo):
        titulo = i == 0 and isinstance(nodo, ast.Expr) and isinstance(nodo.value, ast.Constant)
        if not titulo and not isinstance(nodo, (ast.Import, ast.ImportFrom)):
            break
        lugar = nodo.end_lineno
    todas = codigo.split("\n")
    antes, despues = todas[:lugar], "\n".join(todas[lugar:]).strip("\n")
    return "\n".join([*antes, *lineas]) + "\n\n\n" + despues + "\n"


def guardar(contenido, funciones, disponibles):
    """El archivo con esas funciones: la que ya estaba se cambia, y la nueva va al final."""
    cambiadas = []
    for nombre, codigo in funciones.items():
        for suya, desde, hasta in definiciones(contenido):
            if suya == nombre:
                lineas = contenido.split("\n")
                contenido = "\n".join([*lineas[:desde], codigo, *lineas[hasta:]])
                cambiadas.append(nombre)
                break
        else:
            contenido = f"{contenido.rstrip()}\n\n\n{codigo}\n".lstrip("\n")
    con_todos = any(
        isinstance(nodo, ast.ImportFrom)
        and nodo.module == "algoritmos"
        and nodo.names[0].name == "*"
        for nodo in ast.parse(contenido).body
    )
    importes, faltan = [], []
    for nombre in nombres_ajenos(contenido):
        if con_todos and nombre in algoritmos.__all__:
            continue
        linea = importar(nombre, disponibles[nombre]) if nombre in disponibles else None
        if linea:
            importes.append(linea)
        elif any(nombre in nombres_ajenos(codigo) for codigo in funciones.values()):
            faltan.append(nombre)
    return {
        "contenido": poner_importes(contenido, importes),
        "nombres": list(funciones),
        "cambiadas": cambiadas,
        "faltan": faltan,
    }


def error_de(contenido):
    """La línea en la que un archivo está mal escrito, o None."""
    try:
        ast.parse(contenido)
    except SyntaxError as error:
        return error.lineno or 1
    return None
