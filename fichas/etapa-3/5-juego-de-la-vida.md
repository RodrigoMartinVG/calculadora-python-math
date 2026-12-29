# Juego de la vida
con: vecinos
funcion: vida
entradas: tablero = [[0, 1, 0, 0, 0], [0, 0, 1, 0, 0], [1, 1, 1, 0, 0], [0, 0, 0, 0, 0], [0, 0, 0, 0, 0]]
columnas: i, fila
resumen: Una tabla de células que nacen y mueren con dos reglas, y de ahí salen figuras que se mueven solas.

## A mano

Cada casilla de un tablero está viva (1) o muerta (0), y tiene ocho vecinas alrededor. En cada paso cambian todas **a la vez**:

- Una célula **viva** sigue viva si tiene 2 o 3 vecinas vivas. Si no, muere.
- Una célula **muerta** nace si tiene exactamente 3.

Prueba en papel con tres células en fila:

| | | | | |
|---|---|---|---|---|
| 0 | 0 | 0 | 0 | 0 |
| 0 | 0 | 0 | 0 | 0 |
| 0 | 1 | 1 | 1 | 0 |
| 0 | 0 | 0 | 0 | 0 |
| 0 | 0 | 0 | 0 | 0 |

Las dos puntas tienen una sola vecina. ¿Y las casillas de arriba y de abajo del centro? Dibuja cómo queda el tablero.

## Predecir

La idea nueva es juntar condiciones: `and` pide que se cumplan las dos, y `or`, que se cumpla al menos una.

```predecir
pregunta: En un tablero de 5 por 5 solo están vivas las tres casillas en fila del centro. ¿Cuántas veces se ejecuta la línea 15, la que anota una célula viva?
respuesta: 3
comprobar: veces 15 vida([[0, 0, 0, 0, 0], [0, 0, 0, 0, 0], [0, 1, 1, 1, 0], [0, 0, 0, 0, 0], [0, 0, 0, 0, 0]])
explicacion: Mueren las dos puntas, y nacen una arriba y otra abajo. La del centro tiene 2 vecinas y sigue. La fila acostada se pone de pie, y en el paso siguiente vuelve a acostarse.
```

## Ejecutar

Antes de reproducir, marca en `nuevo` las casillas que crees que van a vivir. Al terminar, pulsa «Siguiente generación» varias veces: esta figura camina.

También puedes tocar `tablero` y dibujar otras.

```frases
9: Se prepara el tablero nuevo, vacío. El de antes no se toca.
10 si not tablero: El tablero no tiene filas: el bucle no empieza.
10 si veces[10] == 1: Se empieza por la fila 0.
10 si veces[10] > len(tablero): No quedan filas: el bucle termina.
10: Se pasa a la fila {i + 1}.
11: Se prepara la fila {i} del tablero nuevo.
12 si len(fila) == len(tablero[0]): La fila {i} está completa.
12 si not fila: Se empieza por la columna 0.
12: Se pasa a la columna {j + 1}.
13: Se cuentan las vecinas vivas de la casilla ({i}, {j}).
14 si n == 3 and tablero[i][j] == 0: Está muerta y tiene 3 vecinas: nace.
14 si tablero[i][j] == 1 and n in (2, 3): Está viva y tiene {n} vecinas: sigue viva.
14 si tablero[i][j] == 1 and n == 0: Está viva, pero no tiene vecinas: muere sola.
14 si tablero[i][j] == 1 and n == 1: Está viva, pero tiene una sola vecina: muere.
14 si tablero[i][j] == 1: Está viva, pero tiene {n} vecinas: muere sin sitio.
14 si n == 0: Está muerta y no tiene vecinas: sigue muerta.
14 si n == 1: Está muerta y tiene una vecina: sigue muerta.
14: Está muerta y tiene {n} vecinas, y hacen falta 3: sigue muerta.
15: Se anota un 1 en el tablero nuevo.
17: Se anota un 0 en el tablero nuevo.
18: La fila {i} se añade al tablero nuevo.
19: El tablero nuevo está completo.
```

## Entender

**Por qué hacen falta dos tableros.** Todas las células cambian a la vez. Si escribieras en el mismo tablero, al llegar a la segunda casilla la primera ya sería de la generación siguiente, y contarías mal. Por eso se lee en `tablero` y se escribe en `nuevo`.

**Por qué los bordes se tocan.** La casilla de la izquierda de la columna 0 sería la −1. Con `%` se da la vuelta: `-1 % 5` es `4`, la última. El tablero queda unido por los bordes, como el mapa de algunos juegos viejos.

**Por qué se resta la casilla del centro.** `vecinos` suma un cuadro de 3 por 3, que también incluye a la propia célula. Es más fácil sumar todo y quitar una que esquivarla.

**Por qué termina.** Cada paso recorre el tablero una vez. El juego, en cambio, puede seguir para siempre: tú decides cuántos pasos dar.

**Cuánto cuesta.** Nueve lecturas por casilla. Un tablero de 100 por 100 pide 90 000 en cada paso.

```datos
100 * 100 * 9 = 90000
```

```lineas
1: Define `vecinos`, que cuenta las células vivas alrededor de una casilla.
2: Lo que se lleva contado.
3: Recorre tres filas: la de arriba, la suya y la de abajo.
4: Y en cada una, tres columnas.
5: Suma la casilla, que vale 1 si está viva. Con `%`, lo que se sale por un borde entra por el otro.
6: Devuelve la cuenta, sin la propia casilla.
8: Define `vida`, que recibe un tablero y devuelve el siguiente.
9: Prepara el tablero nuevo.
10: Recorre las filas.
11: Prepara la fila nueva.
12: Recorre las columnas.
13: Cuenta las vecinas vivas, con la función de arriba.
14: Vive si tiene 3 vecinas, o si tiene 2 y ya estaba viva.
15: Anota que vive.
16: Si no…
17: …anota que muere, o que sigue muerta.
18: Añade la fila al tablero nuevo.
19: Devuelve el tablero nuevo. El otro queda como estaba.
```

```python-nuevo
`and`: Se cumple solo si se cumplen las dos partes: `3 > 1 and 3 > 5` es `False`.
`or`: Se cumple si se cumple al menos una: `3 > 1 or 3 > 5` es `True`. Al mezclarlos, los paréntesis dicen qué va junto.
```

## Cambiar

Con otra regla sale otro juego. En **Semillas**, una casilla vive solo si estaba muerta y tiene exactamente 2 vecinas. Todas las vivas mueren. Puedes usar `vecinos`.

```cambiar
funcion: semillas
pista: Solo cambia la condición del `if`. Tienen que cumplirse dos cosas a la vez: que `n` sea 2 y que la casilla esté muerta.
casos: semillas([[0, 0, 0, 0, 0], [0, 0, 0, 0, 0], [0, 1, 1, 1, 0], [0, 0, 0, 0, 0], [0, 0, 0, 0, 0]]) = [[0, 0, 0, 0, 0], [0, 1, 0, 1, 0], [0, 0, 0, 0, 0], [0, 1, 0, 1, 0], [0, 0, 0, 0, 0]]; semillas([[0, 0, 0, 0, 0, 0], [0, 0, 1, 1, 0, 0], [0, 0, 0, 0, 0, 0], [0, 0, 0, 0, 0, 0]]) = [[0, 0, 1, 1, 0, 0], [0, 0, 0, 0, 0, 0], [0, 0, 1, 1, 0, 0], [0, 0, 0, 0, 0, 0]]; semillas([[0, 0, 0, 0], [0, 0, 0, 0], [0, 0, 0, 0], [0, 0, 0, 0]]) = [[0, 0, 0, 0], [0, 0, 0, 0], [0, 0, 0, 0], [0, 0, 0, 0]]
```

```inicio
def semillas(tablero):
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
```

```solucion
def semillas(tablero):
    nuevo = []
    for i in range(len(tablero)):
        fila = []
        for j in range(len(tablero[0])):
            n = vecinos(tablero, i, j)
            if n == 2 and tablero[i][j] == 0:
                fila.append(1)
            else:
                fila.append(0)
        nuevo.append(fila)
    return nuevo
```

Con esta regla no hay figuras tranquilas: ninguna célula dura más de un paso, y casi todo explota.

## Llevar al límite

```limite
vida([[0, 0, 0, 0, 0], [1, 0, 0, 0, 0], [1, 0, 0, 0, 0], [1, 0, 0, 0, 0], [0, 0, 0, 0, 0]]) = [[0, 0, 0, 0, 0], [0, 0, 0, 0, 0], [1, 1, 0, 0, 1], [0, 0, 0, 0, 0], [0, 0, 0, 0, 0]] | Correcto. La fila de tres está pegada al borde, y al acostarse asoma por el otro lado.
vida([[1, 1, 1], [0, 0, 0], [0, 0, 0]]) = [[1, 1, 1], [1, 1, 1], [1, 1, 1]] | Falla si esperabas otra cosa. En un tablero de 3 por 3 unido por los bordes, todas son vecinas de todas.
vida([[1]]) = [[0]] | Falla. Con una sola casilla, la célula es ocho veces vecina de sí misma, y muere sin sitio.
vida([]) = [] | Correcto. Un tablero sin filas sigue sin filas.
```

**En la práctica.** Lo inventó el matemático John Conway en 1970. Con estas dos reglas se puede construir cualquier cálculo, hasta un ordenador entero.

**Dónde vuelve.** Calcular un estado a partir del anterior, una y otra vez, es la base de toda la etapa 15.

Es la última ficha de la etapa 3. Una tabla se recorre con dos bucles, y los algoritmos grandes se arman con otros más chicos.
