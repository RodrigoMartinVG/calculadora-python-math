# Suma, transpuesta y traza
funcion: transpuesta
acompañan: sumar, traza
entradas: a = [[1, 2, 3], [4, 5, 6]]
columnas: j, fila
resumen: Gira una tabla para que sus filas pasen a ser columnas, y enseña a recorrerla en cualquier orden.

## A mano

Una **matriz** es una tabla de números. Esta tiene 2 filas y 3 columnas:

| | Columna 0 | Columna 1 | Columna 2 |
|---|---|---|---|
| Fila 0 | 1 | 2 | 3 |
| Fila 1 | 4 | 5 | 6 |

Su **transpuesta** tiene las columnas de esta como filas. La primera columna, 1 y 4, pasa a ser la primera fila:

| | Columna 0 | Columna 1 |
|---|---|---|
| Fila 0 | 1 | 4 |
| Fila 1 | 2 | 5 |
| Fila 2 | 3 | 6 |

Escribe en papel una tabla de 3 por 3 y transponla. ¿Qué números se quedaron en su sitio?

## Predecir

El bucle de fuera recorre las columnas, y el de dentro, las filas. Es al revés de como se lee.

```predecir
pregunta: Una matriz tiene 4 filas y 2 columnas. Al transponerla, ¿cuántas vueltas da el bucle de fuera?
respuesta: 2
comprobar: vueltas transpuesta([[1, 2], [3, 4], [5, 6], [7, 8]])
explicacion: Una por columna. Cada columna de la matriz da una fila de la nueva, que queda de 2 filas y 4 columnas.
```

## Ejecutar

A la izquierda está la matriz, y a la derecha, la nueva. Cuando te pregunte, toca la casilla de la derecha donde va a ir el número señalado.

```frases
2: Se prepara una lista vacía. Aquí irán las filas nuevas.
3 si not a: La matriz no tiene ni una fila: aquí falla.
3 si veces[3] == 1: Se empieza por la columna 0 de a.
3 si veces[3] > len(a[0]): No quedan columnas: el bucle termina.
3: Se pasa a la columna {j + 1} de a.
4: Se prepara la fila {j} de la nueva, todavía vacía.
5 si len(fila) == len(a): La columna {j} ya se recorrió entera.
5 si not fila: Se baja por la columna {j}, desde arriba.
5: Se baja a la fila {i + 1}.
6 si j >= len(a[i]): La fila {i} no tiene columna {j}: aquí falla.
6: El {a[i][j]} se copia al final de la fila nueva.
7: La fila {j} de la nueva está completa.
8: La nueva está completa.
```

```pregunta
6 si veces[6] in (2, 3, 6): El {a[i][j]} está en la fila {i}, columna {j}. ¿A qué casilla va a parar?
opciones: {[(f, c) for f in range(len(a[0])) for c in range(len(a))]}
respuesta: {(j, i)}
comprobar: {(len(nueva), len(fila) - 1)}
acierto: Estaba en la fila {i}, columna {j}, y pasa a la fila {j}, columna {i}. Los dos números se intercambian.
fallo si dicha[0] == j: La fila está bien. Pero en ella los números van en orden: primero el de la fila 0 de a, después el de la fila 1.
fallo: En la fila {dicha[0]} de la nueva va la columna {dicha[0]} de a, y el {a[i][j]} está en la columna {j}.
```

## Entender

**Por qué los índices se intercambian.** El número `a[i][j]` está en la fila `i` y la columna `j`. Como las columnas pasan a ser filas, ahora está en la fila `j` y la columna `i`.

**La diagonal no se mueve.** Si `i` y `j` son iguales, intercambiarlos no cambia nada. La suma de esa diagonal se llama **traza**, y basta un solo bucle, porque un único índice sirve para los dos: `total += a[i][i]`.

**El orden de los bucles decide el recorrido.** Con `i` fuera y `j` dentro se lee por filas, como un texto. Aquí es al revés, y se lee por columnas. Los números son los mismos: cambia en qué orden pasan.

**Por qué termina.** Los dos bucles son `for`.

**Cuánto cuesta.** Una copia por casilla. Una matriz de 1000 por 1000 tiene un millón.

```lineas
1: Define la función `transpuesta`, que recibe una matriz.
2: Prepara una lista vacía para las filas nuevas.
3: Recorre las columnas. `len(a[0])` es el largo de la primera fila, o sea, cuántas columnas hay.
4: Cada columna va a dar una fila nueva. Empieza vacía.
5: Recorre las filas, de arriba abajo. `len(a)` es cuántas hay.
6: Copia el número de esa fila y esa columna.
7: Añade la fila completa a la matriz nueva.
8: Devuelve la matriz nueva.
```

## Cambiar

**Suma dos matrices** del mismo tamaño: cada casilla con la que está en su mismo lugar. Este código solo copia la primera. Fíjate en que aquí el bucle de fuera recorre las filas.

```cambiar
funcion: sumar
pista: En la línea que añade el número ya tienes los dos índices que necesitas. ¿Cómo se llama la casilla de `b` que está en el mismo lugar?
casos: sumar([[1, 2], [3, 4]], [[10, 20], [30, 40]]) = [[11, 22], [33, 44]]; sumar([[1, 2, 3]], [[1, 1, 1]]) = [[2, 3, 4]]; sumar([[5], [0]], [[-5], [7]]) = [[0], [7]]
```

```inicio
def sumar(a, b):
    nueva = []
    for i in range(len(a)):
        fila = []
        for j in range(len(a[0])):
            fila.append(a[i][j])
        nueva.append(fila)
    return nueva
```

```solucion
def sumar(a, b):
    nueva = []
    for i in range(len(a)):
        fila = []
        for j in range(len(a[0])):
            fila.append(a[i][j] + b[i][j])
        nueva.append(fila)
    return nueva
```

Esta forma se repite en casi todo lo que hagas con tablas: un bucle para las filas, otro para las columnas, y una fila que se va armando.

## Llevar al límite

```limite
transpuesta([[1, 2, 3]]) = [[1], [2], [3]] | Correcto. Una fila sola pasa a ser una columna.
transpuesta([[1, 2, 3], [4, 5]]) = IndexError | Falla y avisa. A la fila 1 le falta un número, y no hay nada que copiar.
transpuesta([[1, 2], [3, 4, 5]]) = [[1, 3], [2, 4]] | Falla sin avisar. El 5 se pierde, porque las columnas se cuentan solo en la primera fila.
transpuesta([]) = IndexError | Falla. Sin filas no se puede mirar la primera.
```

**En la práctica.** Con `numpy` se escribe `a.T`, y la suma es `a + b`. Con listas normales, `a + b` hace otra cosa: las pega una detrás de otra.

**Dónde vuelve.** En la ficha siguiente, donde sirve para tener a mano las columnas de una matriz.
