"""Hacer algo con los datos de la memoria sin que quede nada cambiado: se trabaja con una copia."""

import inspect
from contextlib import contextmanager
from copy import deepcopy


def funcion_de(valor):
    """La función escrita con `def` que hay dentro, también si lleva encima un `lru_cache`."""
    try:
        valor = inspect.unwrap(valor)
    except Exception:  # un objeto que contesta a todo lo que se le pregunta
        return None
    sirve = inspect.isfunction(valor) and not inspect.iscoroutinefunction(valor)
    return valor if sirve and valor.__name__ != "<lambda>" else None


def nombres_de(codigo):
    """Los nombres que usa una función, también en las que tiene dentro."""
    dentro = (parte for parte in codigo.co_consts if inspect.iscode(parte))
    return {*codigo.co_names, *(nombre for parte in dentro for nombre in nombres_de(parte))}


def alcance(pendientes, es_propio):
    """Los datos a los que puede llegar un código, también por las funciones que usa.

    Un dato es dónde está, su nombre y su valor. Puede estar en la memoria del cuaderno, en la de
    un archivo o en una clase.
    """
    pendientes, vistos, hallados = list(pendientes), set(), []
    while pendientes:
        donde, nombre = pendientes.pop()
        suyos = vars(donde) if inspect.isclass(donde) else donde
        if (id(donde), nombre) in vistos or nombre not in suyos:
            continue
        vistos.add((id(donde), nombre))
        valor = suyos[nombre]
        clase = valor if inspect.isclass(valor) else type(valor)
        funcion = funcion_de(valor)
        if funcion and es_propio(funcion.__code__.co_filename):
            pendientes += [(funcion.__globals__, n) for n in nombres_de(funcion.__code__)]
        elif not (callable(valor) or inspect.ismodule(valor) or nombre.startswith("__")):
            hallados.append((donde, nombre, valor))
        if any(
            inspect.isfunction(x) and es_propio(x.__code__.co_filename)
            for x in vars(clase).values()
        ):
            pendientes += [(clase, n) for n in vars(clase)]
    return hallados


def copiar(valores):
    """Una copia de todo a la vez: si dos nombres son la misma lista, lo siguen siendo."""
    copias, hechas = [], {}
    for valor in valores:
        try:
            copias.append(deepcopy(valor, hechas))
        except Exception:  # no se puede copiar, como un archivo abierto
            copias.append(valor)
    return copias


def dejar(donde, nombre, valor):
    if inspect.isclass(donde):
        setattr(donde, nombre, valor)
    else:
        donde[nombre] = valor


@contextmanager
def aparte(pendientes, es_propio, *memorias):
    """Lo que se haga dentro con esos datos se hace con una copia. Al salir, están los de antes."""
    hallados = alcance(pendientes, es_propio)
    memorias = [*memorias, *(donde for donde, _, _ in hallados if not inspect.isclass(donde))]
    antes = {id(memoria): (memoria, dict(memoria)) for memoria in memorias}
    for (donde, nombre, _), copia in zip(
        hallados, copiar([valor for *_, valor in hallados]), strict=True
    ):
        dejar(donde, nombre, copia)
    try:
        yield
    finally:
        for memoria, era in antes.values():
            memoria.clear()
            memoria.update(era)
        for donde, nombre, valor in hallados:
            if inspect.isclass(donde):
                dejar(donde, nombre, valor)
