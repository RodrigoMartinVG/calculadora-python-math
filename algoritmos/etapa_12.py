"""Etapa 12: explorar."""

from .etapa_11 import Cola, Monticulo, Pila


def cabe(puestas, columna):
    fila = len(puestas)
    for otra in range(fila):
        if puestas[otra] == columna or abs(puestas[otra] - columna) == fila - otra:
            return False
    return True


def reinas(n, puestas):
    if len(puestas) == n:
        return puestas
    for columna in range(n):
        if cabe(puestas, columna):
            tablero = reinas(n, puestas + [columna])
            if tablero is not None:
                return tablero
    return None


def grafo(conexiones):
    red = {}
    for uno, otro in conexiones:
        red.setdefault(uno, []).append(otro)
        red.setdefault(otro, []).append(uno)
    return red


def distancias(red, inicio):
    lejos = {inicio: 0}
    pendientes = Cola(len(red))
    pendientes.poner(inicio)
    while len(pendientes) > 0:
        actual = pendientes.quitar()
        for vecino in red[actual]:
            if vecino not in lejos:
                lejos[vecino] = lejos[actual] + 1
                pendientes.poner(vecino)
    return lejos


def recorrer(red, inicio):
    vistos = set()
    pendientes = Pila()
    pendientes.poner(inicio)
    while len(pendientes) > 0:
        actual = pendientes.quitar()
        if actual not in vistos:
            vistos.add(actual)
            yield actual
            for vecino in red[actual]:
                pendientes.poner(vecino)


def componentes(red):
    grupos = []
    vistos = set()
    for punto in red:
        if punto not in vistos:
            grupo = set(recorrer(red, punto))
            grupos.append(grupo)
            vistos = vistos | grupo
    return grupos


def mapa(carreteras):
    red = {}
    for uno, otro, minutos in carreteras:
        red.setdefault(uno, {})[otro] = minutos
        red.setdefault(otro, {})[uno] = minutos
    return red


def dijkstra(red, inicio):
    lejos = {}
    pendientes = Monticulo()
    pendientes.poner((0, inicio))
    while len(pendientes) > 0:
        total, actual = pendientes.quitar()
        if actual not in lejos:
            lejos[actual] = total
            for vecino, minutos in red[actual].items():
                pendientes.poner((total + minutos, vecino))
    return lejos
