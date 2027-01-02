# Suma, transpuesta y traza
funcion: transpuesta
acompañan: sumar, traza
entradas: a = [[1, 2, 3], [4, 5, 6]]
columnas: j, fila
resumen: Le da la vuelta a una tabla para que sus filas pasen a ser columnas, y enseña a recorrerla en cualquier orden.
aprendes: a recorrer una tabla con dos bucles, por filas o por columnas, y a saber cuándo conviene darle la vuelta.
siguiente: Ya puedes tener a mano las filas de una tabla y las columnas de otra. Falta cruzarlas.

## A mano

Dos equipos han jugado tres partidas. Los puntos están apuntados así, un equipo por fila:

| | Partida 0 | Partida 1 | Partida 2 |
|---|---|---|---|
| Equipo 0 | 1 | 2 | 3 |
| Equipo 1 | 4 | 5 | 6 |

Los puntos de un equipo ya están juntos: son una lista. Pero ¿y los de **una partida**?

La forma torpe es ir a buscarlos cada vez, saltando de fila en fila. Si quieres la suma de cada partida, son 6 viajes a la tabla. Si después quieres el mejor resultado, otros 6. Y para el peor, 6 más.

**Dale la vuelta a la tabla, una sola vez.** La primera columna, 1 y 4, pasa a ser la primera fila:

| | Equipo 0 | Equipo 1 |
|---|---|---|
| Partida 0 | 1 | 4 |
| Partida 1 | 2 | 5 |
| Partida 2 | 3 | 6 |

Son 6 viajes saltando de fila en fila, y ya no hay que saltar más. Ahora cada partida es una lista, y todo lo que sabes hacer con una lista sirve para ella.

Una tabla de números se llama **matriz**. Esta tiene 2 filas y 3 columnas, y se dice que es de 2 por 3. La que sale al darle la vuelta es su **transpuesta**.

**Ahora tú**, en papel, con una tabla de 3 por 3. Dale la vuelta. ¿Qué números se han quedado en su sitio?

```respuesta
Los de la **diagonal**: el primero de la primera fila, el segundo de la segunda y el tercero de la tercera. Su fila y su columna son la misma. Los demás se cambian por parejas, como en un espejo:

| | | |
|---|---|---|
| **1** | 2 | 3 |
| 4 | **5** | 6 |
| 7 | 8 | **9** |

Al darle la vuelta, las filas son 1 4 7, 2 5 8 y 3 6 9.
```

```datos
transpuesta([[1, 2, 3], [4, 5, 6], [7, 8, 9]]) == [[1, 4, 7], [2, 5, 8], [3, 6, 9]] = True
```

## Predecir

El bucle de fuera recorre las columnas, y el de dentro, las filas. Es al revés de como se lee.

```partes
2: Empezar con una tabla vacía
3-4: Por cada columna, preparar una fila
5-6: Bajar por esa columna, copiando
7: Guardar la fila
8: Entregar la tabla nueva
```

```predecir
pregunta: Una matriz tiene 4 filas y 2 columnas. Al transponerla, ¿cuántas vueltas da el bucle de fuera?
respuesta: 2
comprobar: vueltas transpuesta([[1, 2], [3, 4], [5, 6], [7, 8]])
si 4: Esas son las filas, y las recorre el bucle de dentro.
si 8: Esas son las casillas: las vueltas del bucle de dentro, sumadas.
pista: Mira la línea 3. `len(a[0])` es el largo de la primera fila. ¿Eso son las filas o las columnas?
explicacion: Una por columna. Cada columna de la matriz da una fila de la nueva, que queda de 2 filas y 4 columnas.
```

```repaso
pregunta: ¿Cuántas filas tiene `transpuesta({a})`?
comprobar: vueltas transpuesta({a})
con: [[1, 2, 3], [4, 5, 6]]; [[1], [2], [3], [4]]; [[7, 8, 9, 1, 2]]; [[1, 2], [3, 4], [5, 6]]; [[1, 2, 3, 4], [5, 6, 7, 8]]; [[3, 1, 4, 1, 5, 9], [2, 6, 5, 3, 5, 8]]
pista: Cada columna pasa a ser una fila.
explicacion: Tantas como columnas tenía la matriz: cada columna da una fila de la nueva.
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
fin si len(nueva) > 1 and len(a) > 1 and all(len(f) == len(a[0]) for f in a): Devuelve {len(nueva)} filas de {len(a)}. Los puntos de la partida 0 ya están juntos: son {nueva[0]}.
fin si len(nueva) > 1: Devuelve {len(nueva)} filas de {len(a)}. Lo que era una columna, ahora es una fila.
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

**La diagonal no se mueve.** Si `i` y `j` son iguales, intercambiarlos no cambia nada. Son los números que se quedaron en su sitio en tu papel. Su suma se llama **traza**, y basta un solo bucle, porque un único índice sirve para los dos: `total += a[i][i]`.

**El orden de los bucles decide el recorrido.** Con `i` fuera y `j` dentro se lee por filas, como un texto. Aquí es al revés, y se lee por columnas. Los números son los mismos: cambia en qué orden pasan.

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

`len(a[0])` da por hechas dos cosas: que hay una primera fila, y que todas las demás miden lo mismo.

```limite
transpuesta([[1, 2, 3]]) = [[1], [2], [3]] | Correcto. Una fila sola pasa a ser una columna.
transpuesta([[1, 2], [3, 4, 5]]) = [[1, 3], [2, 4]] | Falla sin avisar. El 5 se pierde, porque las columnas se cuentan solo en la primera fila. Si la corta fuera la segunda, daría un error.
transpuesta([]) = IndexError | Falla. Sin filas no se puede mirar la primera.
```

```arreglo
caso: transpuesta([[1, 2], [3, 4, 5]])
pista: Si una fila tiene otro largo, falta un número o sobra. ¿En qué momento se puede ver?
idea: Se repasan todas las filas antes de copiar nada. Si alguna no mide lo mismo que la primera, no es una tabla, y no hay respuesta buena que dar.
prueba: transpuesta_revisada([[1, 2], [3, 4, 5]]) = ValueError; transpuesta_revisada([[1, 2, 3], [4, 5]]) = ValueError; transpuesta_revisada([[1, 2, 3], [4, 5, 6]]) = [[1, 4], [2, 5], [3, 6]]
```

```arreglado
transpuesta_revisada
```

```arreglo
caso: transpuesta([])
pista: ¿Qué sale al darle la vuelta a una tabla en la que no hay nada?
idea: Nada. Aquí sí hay una respuesta buena: otra tabla vacía. Se contesta antes de mirar la primera fila.
prueba: transpuesta_segura([]) = []; transpuesta_segura([[1, 2], [3, 4, 5]]) = ValueError; transpuesta_segura([[7]]) = [[7]]
```

```arreglado
transpuesta_segura
```

**Ya sabes** recorrer una tabla en el orden que quieras, y darle la vuelta. En la ficha siguiente sirve para tener a mano las columnas de una matriz.

**Hoy** muchas tablas enormes se guardan ya con la vuelta dada. Apache Parquet, un formato muy usado para guardar datos, las parte en bloques de filas, y dentro de cada uno guarda juntos los números de cada columna. Así, para sumar una sola no hay que leer las demás.

## Variantes

La oficial busca, para cada casilla nueva, de dónde sale su número. Compárala con la forma más corta de escribirlo, y con otra que lo piensa al revés.

### En una línea

En la ficha anterior, `zip` juntaba los primeros de dos listas, después los segundos… Si le das todas las filas, junta los primeros de todas. Y eso es una columna.

```variante
funcion: transpuesta_corta
tipo: Escrita de otra forma
mide: copias = 6; columnas = 4
datos: [[1, 2, 3], [4, 5, 6]]; [[1, 2], [3, 4], [5, 6], [7, 8]]
iguales: True
```

```predecir
pregunta: Con la tabla de los dos equipos y las tres partidas, ¿cuántas vueltas da su bucle?
respuesta: 3
comprobar: vueltas transpuesta_corta([[1, 2, 3], [4, 5, 6]])
si 2: Esas son las filas. `zip` toma un número de cada una en cada vuelta.
si 6: Esas son las casillas. `zip` da la columna entera de una vez.
pista: En la primera vuelta, `columna` es (1, 4), y en la segunda, (2, 5). ¿Cuántas hay en total?
explicacion: Una por columna, como el bucle de fuera de la oficial. Las casillas también se copian de una en una, pero no lo ves: lo hace Python por dentro.
```

`zip` da cada columna entre paréntesis, como las parejas de la regla de Horner, y `list` la pasa a lista. Además, con `strict=True` avisa si una fila mide distinto, y con una tabla vacía da otra vacía. Resuelve los dos límites sin una sola comprobación escrita por ti.

```python-nuevo
`zip(*a)`: El asterisco reparte la lista: es como escribir `zip(a[0], a[1])`, con tantas filas como haya.
```

### Dejar cada número en su sitio

La oficial añade los números en orden, y por eso tiene que ir a buscarlos por columnas. Aquí se prepara antes la tabla nueva, llena de ceros. Después se lee la vieja por filas, como un texto, y cada número se deja donde toca.

```variante
funcion: transpuesta_colocando
tipo: Otra idea
mide: copias = 6; copias = 7
datos: [[1, 2, 3], [4, 5, 6]]; [[1, 2], [3, 4], [5, 6], [7, 8]]
iguales: True
```

```predecir
pregunta: Con una matriz de 2 filas y 5 columnas, ¿cuántas filas de ceros prepara?
respuesta: 5
comprobar: veces 4 transpuesta_colocando([[1, 2, 3, 4, 5], [6, 7, 8, 9, 10]])
si 2: Esas son las filas de la vieja. La nueva tiene las filas y las columnas cambiadas.
si 10: Esas son las casillas. Cada fila de ceros se prepara de una vez.
pista: ¿Cuántas filas va a tener la tabla nueva?
explicacion: La nueva es de 5 por 2: cinco filas, y cada una con dos ceros esperando su número.
```

Las copias son las mismas. La idea conviene cuando la tabla llega fila a fila, como al leer un archivo, y sabes cuántas van a ser. Con la primera ya puedes colocar sus números, sin tener las demás.

### Cuál usar

| Si… | Usa |
|---|---|
| Quieres ver qué va a cada sitio | `transpuesta` |
| La escribes en un programa tuyo | La forma de `transpuesta_corta` |
| La tabla llega fila a fila | La idea de `transpuesta_colocando` |
| Las filas pueden no medir lo mismo | `transpuesta_revisada`, el arreglo de «Llevar al límite» |
| Además, la tabla puede llegar vacía | `transpuesta_segura` |
| Son miles de filas | `.T`, de `numpy`. Es lo que sigue, «En la práctica» |

## En la práctica

Quien trabaja con tablas de números no usa listas de listas. Usa arrays con dos direcciones.

### Lo que se usa

[numpy](libreria/numpy), donde darle la vuelta son dos letras:

```python
import numpy as np

A = np.array([[1, 2, 3], [4, 5, 6]])
A.T
```

```salida
array([[1, 4],
       [2, 5],
       [3, 6]])
```

La suma se escribe como con los números, y la traza ya está hecha:

```python
import numpy as np

A = np.array([[1, 2], [3, 4]])
A + A, A.trace()
```

```salida
(array([[2, 4],
       [6, 8]]), np.int32(5))
```

Con listas normales, `A + A` hace otra cosa: pone las filas de una detrás de las de la otra.

```python-nuevo
`.T`: La transpuesta de un array. No lleva paréntesis.
`.trace()`: La suma de su diagonal.
`.tolist()`: Pasa un array a una lista normal.
```

### Qué hace distinto

`A.T` **no copia nada**. `numpy` guarda todos los números seguidos, y aparte apunta cómo se leen: cuántas filas hay, y cuánto hay que saltar para pasar a la siguiente. Para darle la vuelta cambia esa nota, y los números se quedan donde están. Es la misma tabla, leída de otra forma.

### Cuánto se gana

```ventaja
pregunta: Con una tabla de 100 filas y 100 columnas, ¿cuánto más rápido será `.T`?
una: transpuesta(a)
otra: A.T
crece: filas
con: 3, 10, 30, 100
hasta: 400
importa: import numpy as np
importa: import random
prepara: a = [[random.randrange(100) for _ in range(n)] for _ in range(n)]
prepara: A = np.array(a)
da: 300 a 30000
al crecer: se dispara
explicacion: Miles de veces, y con una tabla mayor, más. No es que copie rápido: es que no copia. Cambiar la nota cuesta lo mismo con 9 casillas que con un millón. La forma más rápida de hacer un trabajo es descubrir que no hacía falta.
```

### Qué límites quita

```destinos
transpuesta([[1, 2], [3, 4, 5]]) = [[1, 3], [2, 4]] → np.array([[1, 2], [3, 4, 5]]).T = ValueError | Avisa | Ni siquiera deja hacer el array: todas las filas tienen que medir lo mismo.
transpuesta([]) = IndexError → np.array([]).T.tolist() = [] | Desaparece | Nada, leído de otra forma, sigue siendo nada.
```

### Una costumbre: saber si es una copia o el original

Que `.T` no copie tiene otra cara. Mira qué le pasa a `A` cuando cambias `t`:

```python
import numpy as np

A = np.array([[1, 2, 3], [4, 5, 6]])
t = A.T
t[0, 1] = 99
A
```

```salida
array([[ 1,  2,  3],
       [99,  5,  6]])
```

No has tocado `A`, y ha cambiado. Los dos nombres hablan de los mismos números. Si quieres una tabla aparte, hay que pedirla: cambia `A.T` por `A.T.copy()` y vuelve a ejecutarlo.

Con las listas pasa lo mismo:

```python
tabla = [[0] * 2] * 3
tabla[0][0] = 1
tabla
```

```salida
[[1, 0], [1, 0], [1, 0]]
```

Parecen tres filas, y es la misma tres veces. Por eso `transpuesta_colocando` las prepara en un bucle, de una en una. Antes de cambiar una tabla, pregúntate quién más la está usando.

```python-nuevo
`t[0, 1]`: En un array, los dos índices van juntos: fila y columna.
`.copy()`: Una copia aparte. Cambiarla no cambia el original.
```

### Cuándo escribir la tuya

Nunca en más de una línea: con listas, `zip`, y con arrays, `.T`. Lo que te llevas son los dos bucles. En cuanto haya que hacer algo más que copiar, como saltarse casillas o mirar las de al lado, vuelves a necesitarlos.

## Resolver

Cuatro problemas, de menos a más, y al final una función con un fallo, para romperla. No hacen falta para seguir.

### Las entradas de cada día

Un museo apunta cuánta gente entra: una fila por sala, y una columna por día. Escribe `por_dia`, que recibe esa tabla y devuelve una lista con el total de cada día.

```problema
clase: Usarlo
casos: por_dia([[1, 2, 3], [4, 5, 6]]) = [5, 7, 9]; por_dia([[10, 0]]) = [10, 0]; por_dia([[3], [4], [5]]) = [12]; por_dia([[20, 30], [5, 5], [0, 1]]) = [25, 36]
pista: Este código da el total de cada sala. ¿Qué habría que hacer para que las filas fueran los días?
pista: Dale la vuelta a la tabla en la línea del `for`: `for dia in transpuesta(entradas)`.
```

```empieza
def por_dia(entradas):
    totales = []
    for sala in entradas:
        totales.append(sum(sala))
    return totales
```

```resuelto
def por_dia(entradas):
    totales = []
    for dia in transpuesta(entradas):
        totales.append(sum(dia))
    return totales
```

No ha hecho falta escribir un bucle para columnas. Se ha cambiado la tabla para que valga el que ya tenías. Muchas veces es más fácil arreglar los datos que el programa.

### ¿Se va igual que se vuelve?

Una tabla dice cuánto se tarda de cada pueblo a cada otro: en la fila 0, columna 1, del pueblo 0 al 1. Si no hay cuestas ni desvíos, se tarda lo mismo en ir que en volver. Escribe `es_simetrica`, que recibe la tabla y devuelve si eso se cumple con todos: `True` o `False`.

```problema
clase: Usarlo
casos: es_simetrica([[0, 5, 9], [5, 0, 3], [9, 3, 0]]) = True; es_simetrica([[0, 5], [4, 0]]) = False; es_simetrica([[1, 2, 3], [4, 5, 6]]) = False; es_simetrica([[7]]) = True; es_simetrica([[0, 2, 3], [2, 0, 5], [3, 6, 0]]) = False
pista: Ir del 0 al 1 está en la fila 0, columna 1. ¿Dónde está volver?
pista: En el mismo sitio de la transpuesta. Y dos tablas se comparan enteras con `==`.
```

```empieza
def es_simetrica(a):
    return traza(a) == 0
```

```resuelto
def es_simetrica(a):
    return a == transpuesta(a)
```

`==` compara las dos listas casilla a casilla. A una tabla igual a su transpuesta se la llama **simétrica**: la diagonal hace de espejo. La red del problema de cierre lo es, porque cada línea se puede recorrer en los dos sentidos.

### Girar una foto

Una foto es una tabla, con un número por punto. Has tomado una con el móvil tumbado, y hay que girarla un cuarto de vuelta hacia la derecha: la columna de la izquierda pasa a ser la fila de arriba. Escribe `girar`, que recibe la foto y devuelve la girada.

```problema
clase: Darle la vuelta
casos: girar([[1, 2, 3], [4, 5, 6]]) = [[4, 1], [5, 2], [6, 3]]; girar([[1, 2], [3, 4]]) = [[3, 1], [4, 2]]; girar([[1], [2]]) = [[2, 1]]; girar([[7, 8]]) = [[7], [8]]
pista: Dibuja la foto de 2 por 3 en un papel y gíralo. Compara lo que sale con la transpuesta: los mismos números están en la misma fila.
pista: Solo falta que cada fila vaya al revés. `list(reversed(columna))` da una lista desde el final.
```

```empieza
def girar(foto):
    nueva = []
    for columna in transpuesta(foto):
        nueva.append(columna)
    return nueva
```

```resuelto
def girar(foto):
    nueva = []
    for columna in transpuesta(foto):
        nueva.append(list(reversed(columna)))
    return nueva
```

La transpuesta sola no es un giro: es la foto vista en un espejo. Con otro espejo encima, vuelve a estar del derecho, y girada. Si la giras cuatro veces, sale la del principio.

### El cuadrado mágico

En un cuadrado mágico suman lo mismo todas las filas, todas las columnas y las dos diagonales. Escribe `es_magico`, que recibe una tabla con tantas filas como columnas y devuelve `True` o `False`.

```problema
clase: Combinarlo
casos: es_magico([[2, 7, 6], [9, 5, 1], [4, 3, 8]]) = True; es_magico([[16, 3, 2, 13], [5, 10, 11, 8], [9, 6, 7, 12], [4, 15, 14, 1]]) = True; es_magico([[4, 4], [0, 0]]) = False; es_magico([[4, 0], [4, 0]]) = False; es_magico([[1, 2, 3], [2, 3, 1], [3, 1, 2]]) = False; es_magico([[3, 2, 1], [1, 3, 2], [2, 1, 3]]) = False; es_magico([[2, 3, 1], [3, 1, 2], [1, 2, 3]]) = False; es_magico([[5]]) = True
pista: ¿Cuánto tienen que sumar? Con `traza` ya tienes una diagonal: todo lo demás se compara con ella.
pista: Las columnas son las filas de la transpuesta. Y la otra diagonal empieza por el final: en la fila `i`, la columna es `len(a) - 1 - i`.
```

```empieza
def es_magico(a):
    suma = traza(a)
    for fila in a:
        if sum(fila) != suma:
            return False
    return True
```

```resuelto
def es_magico(a):
    suma = traza(a)
    for fila in a:
        if sum(fila) != suma:
            return False
    for columna in transpuesta(a):
        if sum(columna) != suma:
            return False
    otra = 0
    for i in range(len(a)):
        otra += a[i][len(a) - 1 - i]
    return otra == suma
```

El de 4 por 4 está en un grabado de Alberto Durero, *Melancolía I*. En el centro de la última fila puso el año en que lo hizo: 1514.

### Dos bucles casi iguales

Esta `transpuesta` se parece mucho a la de la ficha: solo cambia un detalle en los bucles. En los tres casos de abajo acierta.

```rompe
casos: transpuesta([[1, 2], [3, 4]]) = [[1, 3], [2, 4]]; transpuesta([[5]]) = [[5]]; transpuesta([[1, 2, 3], [4, 5, 6], [7, 8, 9]]) = [[1, 4, 7], [2, 5, 8], [3, 6, 9]]
vale: all(len(fila) == len(a[0]) for fila in a) | Todas las filas tienen que medir lo mismo.
rompe: [[1, 2, 3], [4, 5, 6]]
pista: ¿Qué forma tienen las tres matrices?
pista: `len(a)` cuenta las filas. ¿Cuándo no vale para contar también las columnas?
```

```rota
def transpuesta(a):
    nueva = []
    for j in range(len(a)):
        fila = []
        for i in range(len(a)):
            fila.append(a[i][j])
        nueva.append(fila)
    return nueva
```

Con más columnas que filas se pierden columnas, y no avisa: da una matriz que parece buena. Con más filas que columnas se sale de la fila, y da un error. De los dos fallos, el peor es el primero.

Las matrices con tantas filas como columnas, que se llaman cuadradas, esconden cualquier confusión entre unas y otras. Por eso conviene probar siempre con una que no lo sea.
