# Tablas

parte: Trabajar con datos
pregunta: ¿Y si los datos van en filas y columnas?
programa: dice quién gana al tres en raya
podras: guardar una tabla, recorrerla, sacar sus columnas y sus diagonales y copiarla sin sorpresas

```python
def gana(t, ficha):
    lineas = t.copy()
    for c in range(3):
        lineas.append([fila[c] for fila in t])
    lineas.append([t[i][i] for i in range(3)])
    lineas.append([t[i][2 - i] for i in range(3)])
    return [ficha] * 3 in lineas


tablero = [
    ["x", "o", "x"],
    ["o", "x", "o"],
    ["o", "x", "x"],
]
for fila in tablero:
    print(" ".join(fila))
print("¿Gana x?", gana(tablero, "x"))
```

```salida
x o x
o x o
o x x
¿Gana x? True
```

## Una lista de listas

id: lista-de-listas
idea: Una tabla es una lista de filas, y cada fila es otra lista.
mas: matrices#sacar-una-fila-una-columna-o-la-diagonal

Python deja partirla en varios renglones, y así se ve como lo que es.

`tablero[2]` es la tercera fila, entera. Detrás se ponen otros corchetes para pedir una sola casilla: `tablero[2][0]`. Siempre va primero la fila y después la columna, y las dos se cuentan desde 0.

```python
tablero = [
    ["x", "o", "x"],
    ["o", "x", "o"],
    ["o", "x", "x"],
]
print(tablero[2])
print(tablero[0][1])
```

```salida
['o', 'x', 'x']
o
```

```adivina
pide: Sin ejecutarlo: ¿qué enseña la última línea?
opciones: x | o | ['x', 'o', 'x']
bien: Fila 0, la de arriba, y columna 1, la del centro.
```

### 2

```ordena
pide: Un tablero de dos por dos, vacío. Pon una `x` arriba a la derecha y una `o` abajo a la izquierda, y enseña las dos filas. Una línea sobra.
da: ['-', 'x'] | ['o', '-']
pista: Arriba a la derecha es la fila 0 y la columna 1. Abajo a la izquierda, al revés.
bien: La que sobra no dice la columna, así que cambia la fila entera por una letra.
```

```lineas
print(t[1])
t[1] = "o"
print(t[0])
t[0][1] = "x"
t[1][0] = "o"
t = [["-", "-"], ["-", "-"]]
```

```solucion
t = [["-", "-"], ["-", "-"]]
t[0][1] = "x"
t[1][0] = "o"
print(t[0])
print(t[1])
```

### 3

```python
n = 5
```

```escribe
pide: Las casillas de un tablero de 3 por 3 se numeran por filas, del 0 al 8. Escribe debajo la fila y la columna de la `n`. Con 5 sale `1 2`.
pista: En cada fila caben tres. `n // 3` son las filas enteras que hay antes, y `n % 3`, lo que sobra.
bien: Para volver, `fila * 3 + columna`. Así cabe una tabla en una lista normal, y hay programas que lo hacen.
```

```casos
n = 5 => 1 2
n = 0 => 0 0
n = 6 => 2 0
n = 8 => 2 2
```

```solucion
n = 5
print(n // 3, n % 3)
```

## Recorrerla entera

id: recorrer-tabla
idea: Un bucle para las filas y otro, dentro, para las casillas de cada fila.
mas: matrices#recorrer-una-matriz-casilla-a-casilla

En la primera vuelta, `fila` es la lista de arriba. El bucle de dentro la recorre, y `casilla` va siendo cada una de sus letras. No hace falta saber cuántas hay.

Si además necesitas saber dónde estás, se recorren las posiciones: `for f in range(len(tablero)):` y, dentro, `for c in range(len(tablero[f])):`.

```python
tablero = [
    ["x", "o", "x"],
    ["o", "x", "o"],
    ["o", "x", "x"],
]
equis = 0
for fila in tablero:
    for casilla in fila:
        if casilla == "x":
            equis += 1
print(equis)
```

```salida
5
```

```cambia
pide: Cuenta también las otras. Tiene que salir `5 4`.
da: 5 4
con: for
pista: Otra cuenta que empieza en 0, y un `else` que le suma 1. Las dos salen en el mismo `print`.
bien: Entre las dos suman 9, que son las casillas. Una comprobación así avisa muchas veces de un despiste.
```

```solucion
tablero = [
    ["x", "o", "x"],
    ["o", "x", "o"],
    ["o", "x", "x"],
]
equis = 0
oes = 0
for fila in tablero:
    for casilla in fila:
        if casilla == "x":
            equis += 1
        else:
            oes += 1
print(equis, oes)
```

### 2

```python
t = [[2, 5], [1, 3]]
total = 0
for f in range(2):
    for c in range(2):
        total += t[f][c]
print(total)
```

```salida
11
```

```sigue
pide: Sin ejecutarlo: ¿qué casilla toca cada vez, y cuánto se lleva sumado?
mira: 5
pista: `c` corre y `f` va despacio: primero toda la fila de arriba, de izquierda a derecha.
bien: Como al leer un libro. Si los dos bucles se cambian de sitio, se recorre por columnas, y la suma es la misma.
```

```tabla
f | c | t[f][c] | total
0 | 0 | 2 | 2
0 | 1 | ¿5? | ¿7?
1 | 0 | ¿1? | ¿8?
1 | 1 | ¿3? | ¿11?
```

### 3

```python
# Escribe aquí tu función


print(libres([["-", "x"], ["o", "-"]]))
```

```salida
NameError: name 'libres' is not defined
```

```escribe
pide: Escribe `libres`, que reciba una tabla y devuelva cuántas casillas tienen un guion.
pista: Una cuenta que empieza en 0, los dos bucles y un `if`. El `return` va fuera de los dos.
bien: Sirve para una tabla de cualquier tamaño, porque en ningún sitio has escrito cuánto mide.
```

```casos
libres([["-", "x"], ["o", "-"]]) => 2
libres([["x"]]) => 0
libres([["-", "-", "-"], ["-", "o", "-"]]) => 5
```

```solucion
def libres(t):
    total = 0
    for fila in t:
        for casilla in fila:
            if casilla == "-":
                total += 1
    return total


print(libres([["-", "x"], ["o", "-"]]))
```

## Que se vea bien

id: tabla-que-se-lea
idea: `" ".join(fila)` junta los textos de una lista en uno solo, con un espacio entre ellos.
mas: matrices#ensenar-una-tabla-alineada

Al enseñar una lista salen también los corchetes, las comillas y las comas. Con `join`, fila a fila, sale solo lo que hay dentro.

Se escribe al revés de como se piensa: delante del punto va lo que se pone en medio, y entre paréntesis, la lista. Solo junta textos. Si son números, antes hay que pasarlos a texto con `str`.

```python
tablero = [
    ["x", "o", "x"],
    ["o", "x", "o"],
    ["o", "x", "x"],
]
for fila in tablero:
    print(" ".join(fila))
```

```salida
x o x
o x o
o x x
```

```cambia
pide: Haz que entre una letra y otra salga una barra: `x|o|x`.
da: x|o|x | o|x|o | o|x|x
con: join
pista: Solo cambia lo que va entre las comillas de delante del punto.
bien: Con `""` saldría todo pegado, y con `"\n"`, una letra debajo de otra.
```

```solucion
tablero = [
    ["x", "o", "x"],
    ["o", "x", "o"],
    ["o", "x", "x"],
]
for fila in tablero:
    print("|".join(fila))
```

### 2

```python
tabla = [[7, 9], [5, 6]]
for fila in tabla:
    print(" ".join(fila))
```

```salida
TypeError: sequence item 0: expected str instance, int found
```

```cambia
pide: Ahora la tabla es de números, y falla. Arréglalo para que salga `7 9` y debajo `5 6`.
da: 7 9 | 5 6
con: join
pista: Dentro de los paréntesis va una lista de textos: `[str(n) for n in fila]`.
bien: El error decía eso: esperaba un texto (`str`) y encontró un número entero (`int`), en el sitio 0.
```

```solucion
tabla = [[7, 9], [5, 6]]
for fila in tabla:
    print(" ".join([str(n) for n in fila]))
```

### 3

```python
n = 3
```

```escribe
pide: Escribe debajo un programa que dibuje un tablero vacío de `n` por `n`: un guion por casilla, con un espacio entre ellos.
pista: Primero haz una fila: una lista con `n` guiones. Después, un bucle que la enseñe `n` veces con `join`.
bien: `join` pone los espacios solo en medio. Pegando los guiones uno a uno, sobraría uno al final.
```

```casos
n = 3 => - - - | - - - | - - -
n = 1 => -
n = 2 => - - | - -
```

```solucion
n = 3
fila = []
for c in range(n):
    fila.append("-")
for f in range(n):
    print(" ".join(fila))
```

## Sacar una columna

id: columna
idea: Una fila ya está hecha. Una columna hay que juntarla, cogiendo una casilla de cada fila.
mas: ficha/suma-transpuesta-y-traza

`tablero[1]` es una fila, y no hay nada tan corto para pedir una columna: la tabla es una lista de filas, y no de columnas.

Se recorren las filas y, de cada una, se coge siempre la misma posición. En una línea se lee así: la casilla 1 de cada fila del tablero.

```python
tablero = [
    ["x", "o", "x"],
    ["o", "x", "o"],
    ["o", "x", "x"],
]
print([fila[1] for fila in tablero])
```

```salida
['o', 'x', 'x']
```

```cambia
pide: Haz que salgan las tres columnas, una por renglón.
da: ['x', 'o', 'o'] | ['o', 'x', 'x'] | ['x', 'o', 'x']
con: for
pista: Mete el `print` en un bucle, `for c in range(3):`, y pide `fila[c]` en lugar de `fila[1]`.
bien: Son las columnas puestas como filas. En matemáticas se llama la transpuesta.
```

```solucion
tablero = [
    ["x", "o", "x"],
    ["o", "x", "o"],
    ["o", "x", "x"],
]
for c in range(3):
    print([fila[c] for fila in tablero])
```

### 2

```ordena
pide: Cada fila son las notas de una persona en dos exámenes. Ordena las líneas para que salga la media de cada examen. Una sobra.
da: 7.0 | 6.0
pista: Un examen es una columna. Para cada una, primero se junta y después se hace su media.
bien: La que sobra coge una fila: las notas de una persona, y no las de un examen.
```

```lineas
    print(sum(suyas) / len(suyas))
    suyas = notas[c]
for c in range(2):
notas = [[7, 9], [5, 6], [9, 3]]
    suyas = [fila[c] for fila in notas]
```

```solucion
notas = [[7, 9], [5, 6], [9, 3]]
for c in range(2):
    suyas = [fila[c] for fila in notas]
    print(sum(suyas) / len(suyas))
```

### 3

```python
# Escribe aquí tu función


print(columnas([[1, 2, 3], [4, 5, 6]]))
```

```salida
NameError: name 'columnas' is not defined
```

```escribe
pide: Escribe `columnas`, que reciba una tabla y devuelva otra con sus columnas puestas como filas. Con esta, `[[1, 4], [2, 5], [3, 6]]`.
pista: Las posiciones salen de `range(len(t[0]))`, lo que mide la primera fila. Ve juntando cada columna en una lista que empieza vacía.
bien: Si se la pasas dos veces, vuelve la tabla del principio. Es una buena prueba, y no hace falta saber el resultado.
```

```casos
columnas([[1, 2, 3], [4, 5, 6]]) => [[1, 4], [2, 5], [3, 6]]
columnas([[7]]) => [[7]]
columnas([[1, 2]]) => [[1], [2]]
```

```solucion
def columnas(t):
    todas = []
    for c in range(len(t[0])):
        todas.append([fila[c] for fila in t])
    return todas


print(columnas([[1, 2, 3], [4, 5, 6]]))
```

## Las diagonales

id: diagonales
idea: En una diagonal, la fila y la columna van a la par, y basta con un bucle.
mas: matrices#sacar-una-fila-una-columna-o-la-diagonal

La que baja hacia la derecha pasa por la fila 0 y la columna 0, por la 1 y la 1, y por la 2 y la 2. Son el mismo número, y por eso se pide `tablero[i][i]`.

En la otra, cuando la fila sube, la columna baja: 0 y 2, 1 y 1, 2 y 0. Mira qué tienen en común esas tres parejas.

```python
tablero = [
    ["x", "o", "x"],
    ["o", "x", "o"],
    ["o", "x", "x"],
]
for i in range(3):
    print(tablero[i][i])
```

```salida
x
x
x
```

```cambia
pide: Enseña la otra diagonal, empezando por arriba a la derecha.
da: x | x | o
con: tablero
pista: La fila y la columna suman siempre 2. Si la fila es `i`, la columna es `2 - i`.
bien: En una tabla de 8 por 8 sumarían 7: lo que mide el lado, menos uno.
```

```solucion
tablero = [
    ["x", "o", "x"],
    ["o", "x", "o"],
    ["o", "x", "x"],
]
for i in range(3):
    print(tablero[i][2 - i])
```

## La tabla que se cambia sola

id: misma-fila
idea: `[fila] * 2` no hace dos filas: pone dos veces la misma.
mas: matrices#crear-una-matriz-de-ceros

`[0] * 3` es la manera corta de hacer una lista con tres ceros, y va bien. El problema llega al repetir una lista que lleva otra dentro: `tabla[0]` y `tabla[1]` son dos nombres para la misma fila.

Aquí se cambia una casilla de la primera, y cambia también la segunda. Es «Dos nombres, una lista», otra vez.

```python
tabla = [[0] * 3] * 2
tabla[0][1] = 5
print(tabla)
```

```salida
[[0, 5, 0], [0, 5, 0]]
```

```cambia
pide: Arréglalo: el 5 solo tiene que salir en la primera fila.
da: [[0, 5, 0], [0, 0, 0]]
con: 5
pista: Hace falta una fila nueva en cada vuelta: `[[0] * 3 for f in range(2)]`.
bien: Si alguna vez una tabla cambia donde no la has tocado, mira primero cómo la creaste.
```

```solucion
tabla = [[0] * 3 for f in range(2)]
tabla[0][1] = 5
print(tabla)
```

## Copiar una tabla

id: copiar-tabla
idea: Copiar la lista de fuera no basta: las filas de dentro siguen siendo las mismas.
mas: ficha/juego-de-la-vida

`tabla.copy()` crea otra lista, pero con las mismas filas dentro. Es como copiar el índice de un libro: hay dos índices, y el libro es uno.

Hay que copiar también cada fila. Hace falta siempre que lo nuevo se calcula mirando lo de antes. Si cambias la misma tabla que estás mirando, acabas mezclando las dos.

```python
tabla = [[1, 2], [3, 4]]
copia = tabla.copy()
copia[0][0] = 9
print(tabla)
print(copia)
```

```salida
[[9, 2], [3, 4]]
[[9, 2], [3, 4]]
```

```cambia
pide: Arréglalo: el 9 solo tiene que salir en la copia.
da: [[1, 2], [3, 4]] | [[9, 2], [3, 4]]
con: 9
pista: Copia fila a fila, y júntalas en otra lista: `[fila.copy() for fila in tabla]`.
bien: Si las filas llevaran dentro más listas, habría que seguir. `deepcopy`, del módulo `copy`, copia hasta el fondo.
```

```solucion
tabla = [[1, 2], [3, 4]]
copia = [fila.copy() for fila in tabla]
copia[0][0] = 9
print(tabla)
print(copia)
```

## Una tabla en una línea

id: tabla-en-una-linea
idea: Dentro de unos corchetes caben otros: los de dentro hacen una fila, y los de fuera, todas.
mas: matrices#crear-una-matriz-de-ceros

Se lee empezando por el final: para cada `f`, haz una fila. Y la fila es lo de dentro: `f * c` para cada `c`. Cabe en una línea, y partida así se entiende mejor.

Es la tabla de multiplicar, pero guardada, para usarla después. Si te cuesta leerla, dos bucles con `append` hacen lo mismo.

```python
tabla = [
    [f * c for c in range(1, 4)]
    for f in range(1, 3)
]
print(tabla)
```

```salida
[[1, 2, 3], [2, 4, 6]]
```

```adivina
pide: Sin ejecutarlo: ¿qué va a salir?
opciones: [[1, 2, 3], [2, 4, 6]] | [[1, 2], [2, 4], [3, 6]] | [1, 2, 3, 2, 4, 6]
bien: Una fila por cada `f`, y un número por cada `c`.
```

## Desde cero: quién gana

id: quien-gana
idea: Filas, columnas y diagonales, en una sola función. La escribes tú.

Escribe `gana(t, ficha)`, que diga si esa ficha tiene tres en raya. Para escribir menos, aquí las fichas son 1 y 2, y un 0 es un sitio libre. Hay ocho líneas donde mirar. Júntalas en una lista:

1. Las tres filas: una copia de la tabla.
2. Las tres columnas.
3. Las dos diagonales.
4. Con `in`, si alguna es `[ficha] * 3`.

```python
# Escribe aquí tu función


t = [[1, 2, 1], [2, 1, 2], [2, 1, 1]]
print(gana(t, 1), gana(t, 2))
```

```salida
NameError: name 'gana' is not defined
```

```escribe
pide: Escribe la función en lugar de la primera línea. Ve por partes: con las filas ya puedes ejecutarla.
pista: Empieza con `lineas = t.copy()`. Cada columna se añade con `append`, y cada diagonal también.
bien: Con `t.copy()` el tablero no cambia. Añadiendo las columnas a `t`, la segunda vez que preguntas ya no mide lo mismo.
```

```casos
t = [[1, 2, 1], [2, 1, 2], [2, 1, 1]] => True False
t = [[2, 2, 2], [1, 1, 0], [1, 0, 0]] => False True
t = [[1, 2, 0], [1, 2, 0], [0, 2, 1]] => False True
t = [[2, 0, 1], [2, 1, 0], [1, 0, 0]] => True False
t = [[0, 0, 0], [0, 1, 0], [0, 0, 2]] => False False
```

```solucion
def gana(t, ficha):
    lineas = t.copy()
    for c in range(3):
        lineas.append([fila[c] for fila in t])
    lineas.append([t[i][i] for i in range(3)])
    lineas.append([t[i][2 - i] for i in range(3)])
    return [ficha] * 3 in lineas


t = [[1, 2, 1], [2, 1, 2], [2, 1, 1]]
print(gana(t, 1), gana(t, 2))
```
