# Producto de matrices
funcion: producto
entradas: a = [[2, 1], [1, 3]], b = [[3, 4], [5, 2]]
columnas: fila, nueva
resumen: Combina dos tablas cruzando las filas de una con las columnas de la otra.

## A mano

Ana y Luis van a comprar pan y leche. Hay dos tiendas. ¿Cuánto gastaría cada uno en cada tienda?

| | Pan | Leche |
|---|---|---|
| Ana | 2 | 1 |
| Luis | 1 | 3 |

| | Tienda A | Tienda B |
|---|---|---|
| Pan | 3 | 4 |
| Leche | 5 | 2 |

Ana en la tienda A: 2 panes a 3 y 1 leche a 5 son **11**. Es el producto escalar de su fila por la columna de esa tienda. Con los cuatro casos sale otra tabla:

| | Tienda A | Tienda B |
|---|---|---|
| Ana | 11 | 10 |
| Luis | ? | ? |

Completa en papel la fila de Luis. Eso es **multiplicar matrices**.

## Predecir

Este algoritmo no empieza de cero. Usa dos que ya conoces: `transpuesta`, para tener a mano las columnas, y `producto_escalar`, para cada casilla.

```predecir
pregunta: Una matriz de 3 filas y 2 columnas se multiplica por otra de 2 filas y 4 columnas. ¿Cuántas veces se ejecuta la línea 7?
respuesta: 12
comprobar: veces 7 producto([[1, 2], [3, 4], [5, 6]], [[1, 2, 3, 4], [5, 6, 7, 8]])
explicacion: Una por casilla del resultado, que tiene 3 filas y 4 columnas. El 2, que es igual en las dos matrices, desaparece.
```

## Ejecutar

La matriz `b` está arriba, y `a`, a la izquierda. Así, cada casilla del resultado queda en el cruce de su fila y su columna. Cuando te pregunte, toca una fila de `a` y una columna de `b`.

```frases
2: Se guardan aparte las columnas de b, para recorrerlas como si fueran filas.
3: Se prepara una lista vacía. Aquí irán las filas del resultado.
4 si veces[4] == 1: Se empieza por la fila 0 de a: {a[0]}.
4 si veces[4] > len(a): No quedan filas en a: el bucle termina.
4: Se pasa a la fila {veces[4] - 1} de a: {a[veces[4] - 1]}.
5: Se prepara la fila {len(resultado)} del resultado, todavía vacía.
6 si len(nueva) == len(columnas): No quedan columnas: la fila está completa.
6 si not nueva: Se empieza por la columna 0 de b: {columnas[0]}.
6: Se pasa a la columna {len(nueva)} de b: {columnas[len(nueva)]}.
7 si len(columna) < len(fila): La fila {fila} es más larga que la columna {columna}: aquí falla.
7: {" + ".join(f"{x} × {y}" for x, y in zip(fila, columna))} = {sum(x * y for x, y in zip(fila, columna))}. Es la casilla ({len(resultado)}, {len(nueva)}).
8: La fila {nueva} se añade al resultado.
9: El resultado está completo.
```

```pregunta
7 si veces[7] in (2, 3): ¿Qué fila de a y qué columna de b forman la casilla ({len(resultado)}, {len(nueva)}) del resultado?
opciones: {[f"fila {f}, columna {c}" for f in range(len(a)) for c in range(len(columnas))]}
respuesta: {f"fila {len(resultado)}, columna {len(nueva)}"}
comprobar: {[f"fila {f}, columna {c}" for f in range(len(a)) for c in range(len(b[0])) if fila == a[f] and columna == [r[c] for r in b]][0]}
acierto: La {dicha}: {" + ".join(f"{x} × {y}" for x, y in zip(fila, columna))} = {sum(x * y for x, y in zip(fila, columna))}.
fallo: Con la {dicha} sale otra casilla: la ({dicha[5]}, {dicha[-1]}).
```

## Entender

**Qué dice cada casilla.** La casilla de la fila `i` y la columna `j` combina la fila `i` de `a` con la columna `j` de `b`. Nada más influye en ella.

**Por qué las medidas tienen que encajar.** El producto escalar empareja números uno a uno. Las filas de `a` necesitan tantos números como tienen las columnas de `b`. En la compra es evidente: si la lista tiene dos productos, hacen falta dos precios.

**Por qué el orden importa.** `producto(a, b)` cruza las filas de `a` con las columnas de `b`. Al darlas vuelta se cruzan otras filas con otras columnas, y sale otra cosa. A veces ni siquiera se puede. Con los números, 3 × 5 y 5 × 3 dan lo mismo; con las matrices, casi nunca.

**Por qué termina.** Los bucles son `for`, y las dos funciones que usa también terminan.

**Cuánto cuesta.** Un producto escalar por casilla. Con dos matrices de 100 por 100 son 10.000 casillas, y cada una pide 100 multiplicaciones: un millón en total.

```datos
100 * 100 = 10000
```

```lineas
1: Define la función `producto`, que recibe dos matrices.
2: Transpone `b`, para que cada columna sea una lista y se pueda recorrer.
3: Prepara una lista vacía para las filas del resultado.
4: Recorre las filas de `a`.
5: Cada una va a dar una fila del resultado. Empieza vacía.
6: Recorre las columnas de `b`.
7: Combina esa fila con esa columna, y añade el número a la fila del resultado.
8: Añade la fila completa al resultado.
9: Devuelve la matriz.
```

```python-nuevo
Usar una función dentro de otra: Se llama por su nombre, como desde fuera. Así, un problema grande se resuelve con piezas que ya funcionan.
```

## Cambiar

Multiplica una matriz por **un solo vector**: es el caso de una única tienda. El resultado es una lista, con un número por cada fila de `a`. Puedes usar `producto_escalar`.

```cambiar
funcion: aplicar
pista: Lo que se añade no es la fila entera, sino el resultado de combinarla con `v`.
casos: aplicar([[2, 1], [1, 3]], [3, 5]) = [11, 18]; aplicar([[1, 0], [0, 1]], [7, 8]) = [7, 8]; aplicar([[0, -1], [1, 0]], [4, 2]) = [-2, 4]; aplicar([[1, 1, 1]], [2, 3, 4]) = [9]
```

```inicio
def aplicar(a, v):
    resultado = []
    for fila in a:
        resultado.append(fila)
    return resultado
```

```solucion
def aplicar(a, v):
    resultado = []
    for fila in a:
        resultado.append(producto_escalar(fila, v))
    return resultado
```

Mira el tercer caso: la flecha `[4, 2]` se convirtió en `[-2, 4]`. Es la misma, girada un cuarto de vuelta. Una matriz puede guardar un giro, y así mueven los videojuegos todo lo que ves.

## Llevar al límite

```limite
producto([[1, 1], [0, 1]], [[1, 0], [1, 1]]) = [[2, 1], [1, 1]] | Correcto. Guárdalo para compararlo con el siguiente.
producto([[1, 0], [1, 1]], [[1, 1], [0, 1]]) = [[1, 1], [1, 2]] | Correcto. Son las mismas dos matrices al revés, y el resultado es otro.
producto([[1, 2]], [[3, 4]]) = IndexError | Falla y avisa, pero lejos de la causa. El error salta dentro de `producto_escalar`, y el problema son las medidas.
producto([[1], [2]], [[3, 4], [5, 6]]) = [[3, 4], [6, 8]] | Falla sin avisar. Las medidas tampoco encajan, y la segunda fila de `b` se ignora.
```

**En la práctica.** Con `numpy` se escribe `a @ b`, y comprueba las medidas antes de empezar.

**Dónde vuelve.** En el problema de cierre de esta etapa, y en la potencia de matrices (etapa 9).
