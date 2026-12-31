"""Etapa 6: Recursión."""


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
