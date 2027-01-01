"""Etapa 3: Tablas. Una matriz es una lista de filas, y cada fila, una lista de números."""


def pascal(filas):
    triangulo = []
    for n in range(filas):
        fila = [1] * (n + 1)
        for k in range(1, n):
            fila[k] = triangulo[n - 1][k - 1] + triangulo[n - 1][k]
        triangulo.append(fila)
    return triangulo


def producto_escalar(u, v):
    total = 0
    for i in range(len(u)):
        total += u[i] * v[i]
    return total


def transpuesta(a):
    nueva = []
    for j in range(len(a[0])):
        fila = []
        for i in range(len(a)):
            fila.append(a[i][j])
        nueva.append(fila)
    return nueva


def sumar(a, b):
    nueva = []
    for i in range(len(a)):
        fila = []
        for j in range(len(a[0])):
            fila.append(a[i][j] + b[i][j])
        nueva.append(fila)
    return nueva


def traza(a):
    total = 0
    for i in range(len(a)):
        total += a[i][i]
    return total


def producto(a, b):
    columnas = transpuesta(b)
    resultado = []
    for fila in a:
        nueva = []
        for columna in columnas:
            nueva.append(producto_escalar(fila, columna))
        resultado.append(nueva)
    return resultado


def vecinos(tablero, i, j):
    total = 0
    for f in range(i - 1, i + 2):
        for c in range(j - 1, j + 2):
            total += tablero[f % len(tablero)][c % len(tablero[0])]
    return total - tablero[i][j]


def vida(tablero):
    nuevo = []
    for i in range(len(tablero)):
        fila = []
        for j in range(len(tablero[0])):
            n = vecinos(tablero, i, j)
            if n == 3 or (n == 2 and tablero[i][j] == 1):
                fila.append(1)
            else:
                fila.append(0)
        nuevo.append(fila)
    return nuevo
