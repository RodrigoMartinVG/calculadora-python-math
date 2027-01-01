"""Etapa 6: Recursión."""


def factorial(n):
    if n == 0:
        return 1
    las_demas = factorial(n - 1)
    return n * las_demas


def hanoi(n, desde, hasta, libre):
    if n == 0:
        return []
    movimientos = hanoi(n - 1, desde, libre, hasta)
    movimientos.append(desde + hasta)
    return movimientos + hanoi(n - 1, libre, hasta, desde)


def permutaciones(lista):
    if len(lista) <= 1:
        return [lista]
    todas = []
    for i in range(len(lista)):
        resto = lista[:i] + lista[i + 1 :]
        for orden in permutaciones(resto):
            todas.append([lista[i]] + orden)
    return todas


def subconjuntos(lista):
    if lista == []:
        return [[]]
    sin = subconjuntos(lista[1:])
    con = [[lista[0]] + elegidos for elegidos in sin]
    return sin + con


def determinante(a):
    if len(a) == 1:
        return a[0][0]
    total = 0
    signo = 1
    for j in range(len(a)):
        menor = [fila[:j] + fila[j + 1 :] for fila in a[1:]]
        total += signo * a[0][j] * determinante(menor)
        signo = -signo
    return total


def mezclar(a, b):
    juntas = []
    i = 0
    j = 0
    while i < len(a) and j < len(b):
        if a[i] <= b[j]:
            juntas.append(a[i])
            i += 1
        else:
            juntas.append(b[j])
            j += 1
    return juntas + a[i:] + b[j:]


def mergesort(lista):
    if len(lista) <= 1:
        return lista
    mitad = len(lista) // 2
    izquierda = mergesort(lista[:mitad])
    derecha = mergesort(lista[mitad:])
    return mezclar(izquierda, derecha)
