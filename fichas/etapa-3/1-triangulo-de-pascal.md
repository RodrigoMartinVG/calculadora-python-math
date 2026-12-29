# Triángulo de Pascal
funcion: pascal
entradas: filas = 5
columnas: n, fila
resumen: Construye una tabla de números en la que cada fila sale de la anterior.

## A mano

Empieza con un 1. Cada fila nueva empieza y termina en 1, y en medio **cada número es la suma de los dos que tiene encima**:

| Fila | Números | De dónde sale lo de en medio |
|---|---|---|
| 0 | 1 | |
| 1 | 1 1 | |
| 2 | 1 2 1 | 1 + 1 |
| 3 | 1 3 3 1 | 1 + 2 y 2 + 1 |
| 4 | 1 4 6 4 1 | 1 + 3, 3 + 3 y 3 + 1 |

Escribe en papel la fila 5. Sus números deberían sumar 32.

## Predecir

La idea nueva es la **tabla**: una lista donde cada elemento es otra lista. Para pedir un número hacen falta dos índices. `triangulo[3][1]` es la fila 3, casilla 1.

```predecir
pregunta: Al calcular `pascal(6)`, ¿cuántas veces se ejecuta la línea 6, la que suma?
respuesta: 10
comprobar: veces 6 pascal(6)
explicacion: Las filas 0 y 1 no tienen nada en medio. Las siguientes tienen 1, 2, 3 y 4 números que calcular: 10 en total.
```

## Ejecutar

En papel el triángulo va centrado. En una lista de listas, todas las filas empiezan a la izquierda. Por eso los dos números «de encima» son el de arriba y el de arriba a la izquierda.

```frases
2: Se prepara una lista vacía. Aquí irán las filas.
3 si filas < 1: No hay ninguna fila que hacer: el bucle no empieza.
3 si veces[3] == 1: Se empieza por la fila 0.
3 si veces[3] > filas: No quedan filas por hacer: el bucle termina.
3: Se pasa a la fila {n + 1}.
4 si n == 0: La fila 0 tiene una sola casilla, con un 1.
4: La fila {n} se prepara con {n + 1} casillas, todas con un 1.
5 si n < 2: Entre las puntas no hay nada que calcular.
5 si veces[5] == 1 + sum(max(1, m) for m in range(n)): Las puntas ya están. Se empieza por la casilla 1.
5 si k == n - 1: Solo queda la punta, que ya tiene su 1.
5: Se pasa a la casilla {k + 1}.
6: Arriba están el {triangulo[n - 1][k - 1]} y el {triangulo[n - 1][k]}, que suman {triangulo[n - 1][k - 1] + triangulo[n - 1][k]}.
7: La fila {n} está completa y se guarda en la tabla.
8: La tabla está completa.
```

```pregunta
6 si veces[6] in (1, 2, 5): ¿Qué número va en la fila {n}, casilla {k}?
opciones: {sorted({triangulo[n - 1][k - 1] + triangulo[n - 1][k], max(triangulo[n - 1]), triangulo[n - 1][k - 1] + triangulo[n - 1][k] + 1})}
respuesta: {triangulo[n - 1][k - 1] + triangulo[n - 1][k]}
comprobar: {fila[k]}
acierto: {triangulo[n - 1][k - 1]} + {triangulo[n - 1][k]} = {dicha}. Los dos están en la fila {n - 1}, casillas {k - 1} y {k}.
fallo: Mira las dos casillas marcadas en la fila de arriba. ¿Cuánto suman?
```

## Entender

**Por qué se suman los dos de encima.** Imagina que bajas desde la punta del triángulo, dando pasos a la izquierda o a la derecha. Cada número dice **cuántos caminos llegan** hasta él. A una casilla solo se puede llegar desde las dos de encima. Entonces, sus caminos son los de una más los de la otra.

**Por qué la fila empieza llena de unos.** A las puntas solo se llega por un camino: siempre a la izquierda, o siempre a la derecha. Como las puntas ya están bien, el bucle de dentro solo calcula lo de en medio.

**Por qué termina.** Los dos bucles son `for`, y cada fila tiene una cantidad fija de casillas.

**Cuánto cuesta.** Una suma por cada número de en medio. Con 100 filas son 4.851. Al doblar las filas, el trabajo se multiplica por cuatro.

```datos
veces(6, "pascal(100)") = 4851
```

```lineas
1: Define la función `pascal`, que recibe cuántas filas hacer.
2: Prepara una lista vacía. Va a guardar filas, no números.
3: Repite una vez por fila, empezando por la 0.
4: Prepara la fila llena de unos. La fila `n` tiene `n + 1` casillas.
5: Recorre las casillas de en medio: de la 1 a la `n - 1`. Las puntas no se tocan.
6: Suma las dos de la fila anterior. El primer índice elige la fila, y el segundo, la casilla.
7: Guarda la fila completa al final de la tabla.
8: Devuelve la tabla: una lista de listas.
```

```python-nuevo
Una lista de listas: Sirve para guardar tablas. Cada elemento es una fila: `[[1], [1, 1], [1, 2, 1]]`.
`tabla[2][1]`: Con dos índices se pide un número de una tabla. El primero elige la fila, y el segundo, la casilla: `[[1], [1, 1], [1, 2, 1]][2][1]` es `2`.
```

## Cambiar

Para hacer una fila basta con la anterior: no hace falta guardar todas. Haz que devuelva **solo la fila `n`**. A este código le falta el bucle de dentro.

```cambiar
funcion: fila_pascal
pista: La fila de arriba ya no es `triangulo[n - 1]`: ahora se llama `fila`. Suma `fila[k - 1]` y `fila[k]` para cada casilla de en medio.
casos: fila_pascal(4) = [1, 4, 6, 4, 1]; fila_pascal(0) = [1]; fila_pascal(1) = [1, 1]; fila_pascal(10) = [1, 10, 45, 120, 210, 252, 210, 120, 45, 10, 1]
```

```inicio
def fila_pascal(n):
    fila = [1]
    for m in range(1, n + 1):
        nueva = [1] * (m + 1)
        fila = nueva
    return fila
```

```solucion
def fila_pascal(n):
    fila = [1]
    for m in range(1, n + 1):
        nueva = [1] * (m + 1)
        for k in range(1, m):
            nueva[k] = fila[k - 1] + fila[k]
        fila = nueva
    return fila
```

Hace las mismas sumas, pero solo recuerda dos filas a la vez. Decidir qué guardar y qué olvidar es media programación.

## Llevar al límite

```limite
pascal(1) = [[1]] | Correcto. Una tabla con una sola fila, y esa fila con un solo número.
pascal(0) = [] | Correcto. Sin filas, la tabla queda vacía.
pascal(-3) = [] | Falla sin avisar. No existe una tabla de −3 filas, y el programa responde como si nada.
pascal(2000) = LIMITE | Son casi dos millones de sumas, con números de cientos de cifras. Si solo quieres la última fila, guardar todas es un desperdicio.
```

**En la práctica.** Cada número dice también de cuántas formas se puede elegir: el 6 de la fila 4 son las parejas que salen de 4 personas. Python lo calcula con `math.comb(4, 2)`.

**Dónde vuelve.** Llenar una tabla usando lo que ya está escrito en ella es la idea de la subsecuencia común y la distancia de edición (etapa 7).
