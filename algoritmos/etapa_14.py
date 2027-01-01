"""Etapa 14. Azar."""

import random


def barajar(lista, semilla=None):
    suerte = random.Random(semilla)
    lista = list(lista)
    for i in range(len(lista) - 1, 0, -1):
        j = suerte.randrange(i + 1)
        lista[i], lista[j] = lista[j], lista[i]
    return lista


def quickselect(lista, k, semilla=None):
    suerte = random.Random(semilla)
    quedan = list(lista)
    while quedan:
        pivote = suerte.choice(quedan)
        menores = [x for x in quedan if x < pivote]
        iguales = [x for x in quedan if x == pivote]
        if k < len(menores):
            quedan = menores
        elif k < len(menores) + len(iguales):
            return pivote
        else:
            quedan = [x for x in quedan if x > pivote]
            k -= len(menores) + len(iguales)
    raise IndexError("no hay nadie en ese puesto")


def quicksort(lista):
    if len(lista) <= 1:
        return list(lista)
    pivote = random.choice(lista)
    menores = [x for x in lista if x < pivote]
    iguales = [x for x in lista if x == pivote]
    mayores = [x for x in lista if x > pivote]
    return quicksort(menores) + iguales + quicksort(mayores)


def estimar_pi(puntos, semilla=None):
    suerte = random.Random(semilla)
    dentro = 0
    for _ in range(puntos):
        x = suerte.random()
        y = suerte.random()
        if x * x + y * y <= 1:
            dentro += 1
    return 4 * dentro / puntos


def resumir(datos):
    suma = 0
    for x in datos:
        suma += x
    media = suma / len(datos)
    lejos = 0
    for x in datos:
        lejos += (x - media) ** 2
    desviacion = (lejos / len(datos)) ** 0.5
    mediana = quickselect(datos, len(datos) // 2)
    return media, desviacion, mediana


def paseo(pasos, semilla=None):
    suerte = random.Random(semilla)
    lugar = 0
    camino = [0]
    for _ in range(pasos):
        lugar += suerte.choice([-1, 1])
        camino.append(lugar)
    return camino


def encadenar(sigue, estado, pasos, semilla=None):
    suerte = random.Random(semilla)
    camino = [estado]
    for _ in range(pasos):
        estado = suerte.choice(sigue[estado])
        camino.append(estado)
    return camino
