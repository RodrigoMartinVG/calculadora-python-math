"""Etapa 4: Buscar y ordenar."""


def buscar_maximo(lista):
    if len(lista) == 0:
        return None
    mejor = 0
    for i in range(1, len(lista)):
        if lista[i] > lista[mejor]:
            mejor = i
    return mejor


def buscar(lista, x):
    for i in range(len(lista)):
        if lista[i] == x:
            return i
    return None


def buscar_ordenada(lista, x):
    desde = 0
    hasta = len(lista) - 1
    while desde <= hasta:
        medio = (desde + hasta) // 2
        if lista[medio] == x:
            return medio
        elif lista[medio] < x:
            desde = medio + 1
        else:
            hasta = medio - 1
    return None


def insercion(lista):
    lista = list(lista)
    for i in range(1, len(lista)):
        j = i
        while j > 0 and lista[j - 1] > lista[j]:
            lista[j - 1], lista[j] = lista[j], lista[j - 1]
            j = j - 1
    return lista


def acumular(lista):
    sumas = [0]
    for x in lista:
        sumas.append(sumas[-1] + x)
    return sumas


def mejor_tramo(lista):
    mejor = 0
    actual = 0
    for x in lista:
        actual = max(actual + x, 0)
        mejor = max(mejor, actual)
    return mejor
