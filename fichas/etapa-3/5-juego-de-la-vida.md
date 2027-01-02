# Juego de la vida
con: vecinos
funcion: vida
entradas: tablero = [[0, 1, 0, 0, 0], [0, 0, 1, 0, 0], [1, 1, 1, 0, 0], [0, 0, 0, 0, 0], [0, 0, 0, 0, 0]]
columnas: i, fila
resumen: Una tabla de células que nacen y mueren con dos reglas, y de ahí salen figuras que se mueven solas.
aprendes: a sacar una tabla entera de otra sin cambiar la primera, y a juntar condiciones con `and` y `or`.

## A mano

Cada casilla de un tablero está viva (1) o muerta (0), y tiene ocho vecinas alrededor. En cada paso cambian todas **a la vez**:

- Una célula **viva** sigue viva si tiene 2 o 3 vecinas vivas. Si no, muere.
- Una célula **muerta** nace si tiene exactamente 3.

Dibuja estas tres células en fila. ¿Cómo queda el tablero en el paso siguiente?

| | 0 | 1 | 2 | 3 | 4 |
|---|---|---|---|---|---|
| **0** | · | · | · | · | · |
| **1** | · | · | · | · | · |
| **2** | · | 1 | 1 | 1 | · |
| **3** | · | · | · | · | · |
| **4** | · | · | · | · | · |

La forma torpe es ir casilla a casilla con un lápiz y una goma, en la misma hoja. Empieza arriba: la (1, 2) tiene tres vecinas vivas, así que nace, y la pintas. La siguiente es la (1, 3). Debajo tiene dos vivas, y al lado, la que **acabas de pintar**. Cuentas 3, y nace también. Pero no debía: hace un momento ahí no había nadie.

**Usa dos hojas.** En una lees, y en la otra escribes. La primera no se toca hasta que la segunda está completa:

| | 0 | 1 | 2 | 3 | 4 |
|---|---|---|---|---|---|
| **0** | · | · | · | · | · |
| **1** | · | · | 1 | · | · |
| **2** | · | · | 1 | · | · |
| **3** | · | · | 1 | · | · |
| **4** | · | · | · | · | · |

Mueren las dos puntas, nacen una arriba y otra abajo, y la fila se pone de pie.

**Ahora tú**: haz el paso siguiente, en otra hoja. ¿Te suena lo que sale?

```respuesta
Vuelve a salir **la primera**: las tres en fila, tumbadas. Cada dos pasos se repite, y así para siempre.
```

```datos
vida([[0, 0, 0, 0, 0], [0, 0, 0, 0, 0], [0, 1, 1, 1, 0], [0, 0, 0, 0, 0], [0, 0, 0, 0, 0]])[1][2] = 1
vida(vida([[0, 0, 0, 0, 0], [0, 0, 0, 0, 0], [0, 1, 1, 1, 0], [0, 0, 0, 0, 0], [0, 0, 0, 0, 0]])) == [[0, 0, 0, 0, 0], [0, 0, 0, 0, 0], [0, 1, 1, 1, 0], [0, 0, 0, 0, 0], [0, 0, 0, 0, 0]] = True
```

## Predecir

La idea nueva es juntar condiciones: `and` pide que se cumplan las dos, y `or`, que se cumpla al menos una.

```partes
1-6: Contar las vecinas vivas de una casilla
9: Una hoja nueva
10-12: Pasar por todas las casillas
13: Mirar alrededor, en la hoja vieja
14-17: Aplicar las reglas, y escribir en la nueva
18: Guardar la fila
19: Entregar la hoja nueva
```

```predecir
pregunta: En un tablero de 5 por 5 solo hay un cuadro de cuatro células vivas, dos y dos. ¿Cuántas veces se ejecuta la línea 15, la que anota una célula viva?
respuesta: 4
comprobar: veces 15 vida([[0, 0, 0, 0, 0], [0, 1, 1, 0, 0], [0, 1, 1, 0, 0], [0, 0, 0, 0, 0], [0, 0, 0, 0, 0]])
si 0: Cada una tiene tres vecinas vivas: las otras tres. Con 3 se sigue viva.
si 8: Las de fuera tienen, como mucho, dos vecinas vivas. Para nacer hacen falta 3.
pista: Cuenta las vecinas de una de las cuatro. Después, las de una casilla pegada al cuadro.
explicacion: Las cuatro tienen 3 vecinas y siguen vivas. Fuera, ninguna llega a 3, y no nace nadie. El cuadro se queda igual para siempre.
```

```repaso
pregunta: En el juego de la vida, ¿cuántas células habrá vivas en el turno siguiente? `{tablero}`
comprobar: veces 15 vida({tablero})
con: [[0, 0, 0, 0, 0], [0, 1, 1, 0, 0], [0, 1, 0, 0, 0], [0, 0, 0, 0, 0], [0, 0, 0, 0, 0]]; [[0, 0, 0, 0, 0], [0, 0, 0, 0, 0], [0, 1, 1, 1, 0], [0, 0, 0, 0, 0], [0, 0, 0, 0, 0]]; [[0, 0, 0, 0, 0], [0, 0, 1, 0, 0], [0, 1, 1, 1, 0], [0, 0, 1, 0, 0], [0, 0, 0, 0, 0]]; [[0, 0, 0, 0, 0], [0, 1, 0, 1, 0], [0, 0, 0, 0, 0], [0, 1, 0, 1, 0], [0, 0, 0, 0, 0]]; [[0, 0, 0, 0, 0], [0, 0, 1, 1, 0], [0, 0, 0, 0, 0], [0, 0, 0, 0, 0], [0, 0, 0, 0, 0]]; [[0, 0, 0, 0, 0], [0, 1, 1, 1, 0], [0, 1, 0, 0, 0], [0, 0, 0, 0, 0], [0, 0, 0, 0, 0]]
pista: Una viva sigue con 2 o 3 vecinas. Donde no hay nadie, nace una con 3 justas.
explicacion: Se cuentan las vecinas de cada casilla, siempre en la hoja vieja. Una viva sigue con 2 o 3, y donde no hay nadie nace una con 3 justas.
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
fin si len(nuevo) > 1: Devuelve {len(nuevo)} filas de {len(nuevo[0])}. Nacimientos: {sum(x > y for f, g in zip(nuevo, tablero) for x, y in zip(f, g))}. Muertes: {sum(x < y for f, g in zip(nuevo, tablero) for x, y in zip(f, g))}.
```

## Entender

**Por qué hacen falta dos tableros.** Si escribieras en el mismo, unas casillas contarían vecinas de ahora y otras, vecinas del paso siguiente. Por eso se lee en `tablero` y se escribe en `nuevo`. Pasa siempre que lo nuevo depende de varios valores viejos: no se borra nada hasta haberlo usado.

**Por qué los bordes se tocan.** La casilla de la izquierda de la columna 0 sería la −1. Con `%` se da la vuelta: `-1 % 5` es `4`, la última. El tablero queda unido por los bordes, como el mapa de algunos juegos viejos.

**Por qué se resta la casilla del centro.** `vecinos` suma un cuadro de 3 por 3, que también incluye a la propia célula. Es más fácil sumar todo y quitar una que esquivarla.

**Cuánto cuesta.** Nueve lecturas por casilla, esté viva o muerta. Un tablero de 100 por 100 pide 90 000 en cada paso.

```datos
100 * 100 * 9 = 90000
veces(5, "vida([[0] * 5] * 5)") = 225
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
14: Vive si tiene 3 vecinas vivas, o si tiene 2 y ya estaba viva.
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

Con otra regla sale otro juego. En **Semillas**, una casilla vive solo si estaba muerta y tiene exactamente 2 vecinas vivas. Todas las vivas mueren. Puedes usar `vecinos`.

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

Hay dos cosas que se notan al cambiar el tamaño del tablero: qué pasa en los bordes, y cuánto se trabaja donde no hay nadie.

```limite
vida([]) = [] | Correcto. Un tablero sin filas sigue sin filas.
vida([[0, 0, 0, 0, 0], [1, 0, 0, 0, 0], [1, 0, 0, 0, 0], [1, 0, 0, 0, 0], [0, 0, 0, 0, 0]]) = [[0, 0, 0, 0, 0], [0, 0, 0, 0, 0], [1, 1, 0, 0, 1], [0, 0, 0, 0, 0], [0, 0, 0, 0, 0]] | Correcto. La fila de tres está pegada al borde, y al acostarse asoma por el otro lado.
vida([[1, 1, 1], [0, 0, 0], [0, 0, 0]]) = [[1, 1, 1], [1, 1, 1], [1, 1, 1]] | Falla si el tablero se acaba en los bordes. Aquí la fila de abajo toca con la de arriba, y todas son vecinas de todas.
vida([[0] * 240] * 240) = LIMITE | La página se detiene antes. Es un tablero vacío de 240 por 240: 518 400 lecturas para saber que no pasa nada.
```

```arreglo
caso: vida([[1, 1, 1], [0, 0, 0], [0, 0, 0]])
pista: En el triángulo de Pascal había una forma de quitar los casos especiales de las puntas. ¿Qué se ponía a cada lado?
idea: Se rodea el tablero de células muertas, y se calcula solo lo de dentro. Las casillas del borde ya tienen ocho vecinas de verdad, y `%` no llega a dar la vuelta en ningún sitio.
prueba: vida_con_borde([[1, 1, 1], [0, 0, 0], [0, 0, 0]]) = [[0, 1, 0], [0, 1, 0], [0, 0, 0]]; vida_con_borde([[1, 1, 1]]) = [[0, 1, 0]]; vida_con_borde([[1]]) = [[0]]; vida_con_borde([[0, 1, 1], [0, 1, 1]]) = [[0, 1, 1], [0, 1, 1]]
cuesta: Lo que llega al borde choca y se pierde. Ninguna de las dos versiones es el juego completo, que se juega en un tablero sin fin. Se elige la que menos moleste.
```

```arreglado
vida_con_borde
```

```arreglo
caso: vida([[0] * 240] * 240)
pista: Cada casilla pregunta a sus ocho vecinas, aunque no haya nadie cerca. ¿Y si preguntar no hiciera falta?
idea: Se hace al revés: son las vivas las que avisan. Cada una suma 1 en las casillas de alrededor, y al final todas saben cuántas vecinas tienen. Donde no hay nadie, nadie avisa.
prueba: vida_repartiendo([[0] * 240] * 240) == [[0] * 240] * 240 = True; vida_repartiendo([[0, 1, 1, 0], [0, 1, 1, 0], [0, 0, 0, 0], [0, 0, 0, 0]]) = [[0, 1, 1, 0], [0, 1, 1, 0], [0, 0, 0, 0], [0, 0, 0, 0]]
cuesta: Hace falta otra tabla, la de los avisos. Y con el tablero lleno de vivas no se ahorra nada.
```

```arreglado
vida_repartiendo
```

```datos
240 * 240 * 9 = 518400
```

**Ya sabes** sacar un estado entero del anterior sin mezclarlos. Hacerlo una y otra vez es la base de toda la etapa 15, con planetas, poblaciones y epidemias.

**Hoy** se sigue investigando. Lo inventó el matemático John Conway en 1970, y se ha demostrado que con estas dos reglas se puede construir cualquier cálculo, hasta un ordenador entero hecho de células. Y contar lo que hay alrededor de cada casilla es lo que hace un programa de fotos cuando difumina: lo escribirás en «Resolver».

Es la última ficha de la etapa 3. Una tabla se recorre con dos bucles, y los algoritmos grandes se arman con otros más chicos.

## Variantes

La oficial suma un cuadro y quita el centro. Compárala con la que nombra a cada vecina, y con otra que no mira casillas, sino tableros enteros.

### Nombrar a las ocho vecinas

En lugar de un cuadro, una lista con hacia dónde hay que moverse para llegar a cada vecina. `(-1, 0)` es la de arriba, y `(0, 1)`, la de la derecha.

```variante
funcion: vida_con_ocho_vecinas
tipo: Escrita de otra forma
mide: lecturas = 5; lecturas = 11
datos: [[0, 1, 0, 0, 0], [0, 0, 1, 0, 0], [1, 1, 1, 0, 0], [0, 0, 0, 0, 0], [0, 0, 0, 0, 0]]; [[0, 1, 1, 0], [0, 1, 1, 0], [0, 0, 0, 0], [0, 0, 0, 0]]
iguales: True
```

```predecir
pregunta: En un tablero de 5 por 5, ¿cuántas veces lee una vecina?
respuesta: 200
comprobar: veces 11 vida_con_ocho_vecinas([[0, 1, 0, 0, 0], [0, 0, 1, 0, 0], [1, 1, 1, 0, 0], [0, 0, 0, 0, 0], [0, 0, 0, 0, 0]])
si 225: Esas son las de la oficial, que lee nueve por casilla, contando la del centro.
si 25: Esas son las casillas. Cada una mira a todas sus vecinas.
pista: Hay 25 casillas. ¿Cuántas parejas hay en la lista `alrededor`?
explicacion: 25 × 8. La oficial lee 225, porque también lee la del centro para después quitarla.
```

La ventaja no son esas 25 lecturas. Es que **la regla está escrita como un dato**. Si las de las esquinas no contaran, se quitarían cuatro parejas. Si fuera un caballo de ajedrez, se cambiarían las ocho. El resto del código no se entera.

### Correr el tablero entero

Pon encima del tablero una copia corrida una fila hacia arriba, y otra corrida hacia abajo. Si sumas las tres, cada casilla tiene lo suyo más lo de arriba y lo de abajo. Repítelo hacia los lados, y tiene la suma de su cuadro de 3 por 3.

```variante
funcion: vida_por_sumas
tipo: Otra idea
mide: casillas = 13; tableros sumados = 6 + 7
datos: [[0, 1, 0, 0, 0], [0, 0, 1, 0, 0], [1, 1, 1, 0, 0], [0, 0, 0, 0, 0], [0, 0, 0, 0, 0]]; [[0, 1, 1, 0], [0, 1, 1, 0], [0, 0, 0, 0], [0, 0, 0, 0]]
iguales: True
```

```predecir
pregunta: Para sumar hacia los lados, le da la vuelta a la tabla y vuelve a sumar filas. ¿Cuántas veces ejecuta `transpuesta`?
respuesta: 2
comprobar: veces 8 vida_por_sumas([[0, 1, 1, 0], [0, 1, 1, 0], [0, 0, 0, 0], [0, 0, 0, 0]])
si 1: Con una sola, las filas se quedarían en el sitio de las columnas.
si 4: Esas son las veces que se suma. La vuelta se da después de cada dos sumas.
pista: Al terminar, cada número tiene que estar en su sitio.
explicacion: La primera pone las columnas como filas, para poder sumarlas. La segunda lo devuelve a su sitio.
```

Se suman cuatro tableros, tenga el tamaño que tenga. Por dentro, `sumar` sigue yendo casilla a casilla, así que con listas no se gana nada. Pero si alguien te da una suma de tableros muy rápida, este código la aprovecha y el otro no. Eso es justo lo que pasa en «En la práctica».

```python-nuevo
`filas[1:]`: Un trozo de lista, con las reglas de `range`. `[4, 5, 6][1:]` es `[5, 6]`: de la 1 al final. Y `[4, 5, 6][:1]` es `[4]`: hasta la 1, sin contarla.
`filas[-1:]`: Contando desde el final: `[4, 5, 6][-1:]` es `[6]`, y `[4, 5, 6][:-1]` es `[4, 5]`, todas menos la última.
```

### Cuál usar

| Si… | Usa |
|---|---|
| Quieres entender las reglas | `vida` |
| Vas a probar otras vecinas | `vida_con_ocho_vecinas` |
| El tablero se acaba en los bordes | `vida_con_borde`, el arreglo de «Llevar al límite» |
| Es grande y está casi vacío | `vida_repartiendo` |
| Vas a pasarlo a `numpy` | La forma de `vida_por_sumas` |
| Es grande y quieres verlo moverse | `convolve2d`, de `scipy`. Es lo que sigue, «En la práctica» |

## En la práctica

Contar lo que hay alrededor de cada casilla es tan común que tiene nombre: **convolución**. Y está hecha.

### Lo que se usa

`convolve2d`, de [scipy](libreria/scipy), una librería que se apoya en `numpy`:

```python
import numpy as np
from scipy.signal import convolve2d


def vida_rapida(tablero):
    cuadro = np.ones((3, 3), dtype=int)
    n = convolve2d(tablero, cuadro, mode="same", boundary="wrap") - tablero
    return ((n == 3) | ((n == 2) & (tablero == 1))).astype(int)


vida_rapida(np.array([[0, 0, 0, 0, 0], [0, 0, 0, 0, 0], [0, 1, 1, 1, 0], [0, 0, 0, 0, 0], [0, 0, 0, 0, 0]]))
```

```salida
array([[0, 0, 0, 0, 0],
       [0, 0, 1, 0, 0],
       [0, 0, 1, 0, 0],
       [0, 0, 1, 0, 0],
       [0, 0, 0, 0, 0]])
```

Las tres líneas de la función son tres ideas que ya conoces: un cuadro de unos, sumar lo que cae debajo y quitar el centro, y la regla.

```python-nuevo
`from scipy.signal import convolve2d`: Pasa un cuadro por encima de todas las casillas. En cada una multiplica lo que coincide y lo suma: un producto escalar por casilla.
`mode="same"`: Que el resultado mida lo mismo que el tablero.
`boundary="wrap"`: Que los bordes se toquen. Con `"fill"`, fuera del tablero todo son ceros.
`|` y `&`: Son `or` y `and` para arrays: comparan todas las casillas a la vez. Cada condición va entre paréntesis.
`np.zeros()`: Como `np.ones`, pero con ceros.
`.astype()`: Cambia el tipo de todas las casillas. Con `int`, los `True` y `False` pasan a ser unos y ceros.
```

### Qué hace distinto

El bucle de las casillas no está en Python. `n` no es un número: es **un tablero entero de cuentas**, y la regla también se aplica a todas las casillas de una vez. Es la idea de `vida_por_sumas`, con alguien que suma muy deprisa.

### Cuánto se gana

```ventaja
pregunta: Con un tablero de 100 por 100, ¿cuánto más rápida será la de `scipy`?
una: vida(t)
otra: vida_rapida(T)
crece: filas
con: 3, 10, 30, 100
hasta: 250
importa: import numpy as np
importa: import random
importa: from scipy.signal import convolve2d
importa: def vida_rapida(tablero):
importa:     cuadro = np.ones((3, 3), dtype=int)
importa:     n = convolve2d(tablero, cuadro, mode="same", boundary="wrap") - tablero
importa:     return ((n == 3) | ((n == 2) & (tablero == 1))).astype(int)
prepara: t = [[random.randrange(2) for _ in range(n)] for _ in range(n)]
prepara: T = np.array(t)
da: 10 a 200
al crecer: se detiene
explicacion: Con 3 por 3 están más o menos igual: prepararse cuesta lo mismo que hacer la cuenta. Con 100 por 100 son decenas de veces. Es la diferencia entre ver las figuras a saltos y verlas moverse.
```

### Qué límites quita

```destinos
vida([[1, 1, 1], [0, 0, 0], [0, 0, 0]]) = [[1, 1, 1], [1, 1, 1], [1, 1, 1]] → convolve2d([[1, 1, 1], [0, 0, 0], [0, 0, 0]], [[1, 1, 1]] * 3, mode="same", boundary="fill").tolist() = [[2, 3, 2], [2, 3, 2], [0, 0, 0]] | Desaparece | Qué pasa en los bordes se elige con una palabra. Aquí se ve lo que suma cada cuadro, con el centro: la fila de abajo ya no cuenta a la de arriba.
vida([[0] * 240] * 240) = LIMITE → int(vida_rapida(np.zeros((240, 240), dtype=int)).sum()) = 0 | Desaparece | También mira todas las casillas, pero tarda milésimas de segundo.
```

### Una costumbre: dibujar los datos

En una lista de ceros y unos no se ve nada. Antes de buscar un error con la vista, dibújala, aunque sea con letras:

```python
tablero = [[0, 1, 0, 0, 0], [0, 0, 1, 0, 0], [1, 1, 1, 0, 0], [0, 0, 0, 0, 0], [0, 0, 0, 0, 0]]
for paso in range(4):
    tablero = vida(tablero)

for fila in tablero:
    linea = ""
    for celula in fila:
        linea = linea + "·#"[celula]
    print(linea)
```

```salida
·····
··#··
···#·
·###·
·····
```

Es la figura que camina, cuatro pasos después: la misma, una casilla más abajo y otra a la derecha. Leyendo los números no te habrías dado cuenta. En el laboratorio, `plt.imshow`, de [matplotlib](libreria/matplotlib), la pinta con colores.

### Cuándo escribir la tuya

Para probar reglas nuevas, siempre: cambiar un `if` es más fácil que pensar en cuadros y pesos. Cuando la regla ya esté clara y el tablero crezca, se pasa a la forma rápida, y se comprueba que las dos dan lo mismo.

## Resolver

Cuatro problemas, de menos a más, y al final una función con un fallo, para romperla. No hacen falta para seguir.

### El buscaminas

En el buscaminas, el número de una casilla dice cuántas minas tiene alrededor. Escribe `buscaminas`, que recibe una tabla con un 1 donde hay mina y un 0 donde no, y devuelve la tabla de números. Donde hay una mina, pon un 9. El tablero se acaba en los bordes.

```problema
clase: Usarlo
casos: buscaminas([[1, 0, 0], [0, 0, 0], [0, 0, 0]]) = [[9, 1, 0], [1, 1, 0], [0, 0, 0]]; buscaminas([[0, 1], [1, 0]]) = [[2, 9], [9, 2]]; buscaminas([[0, 0, 0, 1]]) = [[0, 0, 1, 9]]; buscaminas([[0]]) = [[0]]; buscaminas([[1, 1, 1], [1, 0, 1], [1, 1, 1]]) = [[9, 9, 9], [9, 8, 9], [9, 9, 9]]
pista: `vecinos` ya cuenta lo que hay alrededor. Pero da la vuelta por los bordes. ¿Cómo lo evitaba `vida_con_borde`?
pista: Este código ya rodea el tablero de ceros y recorre lo de dentro. Falta decidir qué se anota: un 9 si hay mina, y si no, `vecinos(rodeado, i, j)`.
```

```empieza
def buscaminas(minas):
    ancho = len(minas[0])
    rodeado = [[0] * (ancho + 2)]
    for fila in minas:
        rodeado.append([0] + fila + [0])
    rodeado.append([0] * (ancho + 2))
    numeros = []
    for i in range(1, len(minas) + 1):
        fila = []
        for j in range(1, ancho + 1):
            fila.append(rodeado[i][j])
        numeros.append(fila)
    return numeros
```

```resuelto
def buscaminas(minas):
    ancho = len(minas[0])
    rodeado = [[0] * (ancho + 2)]
    for fila in minas:
        rodeado.append([0] + fila + [0])
    rodeado.append([0] * (ancho + 2))
    numeros = []
    for i in range(1, len(minas) + 1):
        fila = []
        for j in range(1, ancho + 1):
            if rodeado[i][j] == 1:
                fila.append(9)
            else:
                fila.append(vecinos(rodeado, i, j))
        numeros.append(fila)
    return numeros
```

La misma cuenta que decide si una célula vive te dice dónde no pisar. Solo ha cambiado qué se hace con ella.

### Difuminar una foto

Una foto en gris es una tabla: 0 es negro, y cuanto más grande el número, más claro el punto. Para difuminarla, cada punto pasa a ser la media de su cuadro de 3 por 3, contando el suyo. Escribe `difuminar`, que recibe la foto y devuelve la difuminada. Los decimales se quitan, sin redondear. Los bordes se tocan, como en `vida`.

```problema
clase: Usarlo
casos: difuminar([[90, 0, 0, 0], [0, 0, 0, 0], [0, 0, 0, 0], [0, 0, 0, 0]]) = [[10, 10, 0, 10], [10, 10, 0, 10], [0, 0, 0, 0], [10, 10, 0, 10]]; difuminar([[7, 7, 7], [7, 7, 7], [7, 7, 7]]) = [[7, 7, 7], [7, 7, 7], [7, 7, 7]]; difuminar([[9, 0, 0], [0, 0, 0], [0, 0, 26]]) = [[3, 3, 3], [3, 3, 3], [3, 3, 3]]; difuminar([[0, 0, 0, 0], [0, 45, 45, 0], [0, 0, 0, 0], [0, 0, 0, 0]]) = [[5, 10, 10, 5], [5, 10, 10, 5], [5, 10, 10, 5], [0, 0, 0, 0]]
pista: `vecinos` no sabe que son células: suma lo que haya alrededor. ¿Qué le falta para tener la suma de los nueve?
pista: Súmale el propio punto y divide entre 9 con `//`.
```

```empieza
def difuminar(foto):
    nueva = []
    for i in range(len(foto)):
        fila = []
        for j in range(len(foto[0])):
            fila.append(foto[i][j])
        nueva.append(fila)
    return nueva
```

```resuelto
def difuminar(foto):
    nueva = []
    for i in range(len(foto)):
        fila = []
        for j in range(len(foto[0])):
            fila.append((vecinos(foto, i, j) + foto[i][j]) // 9)
        nueva.append(fila)
    return nueva
```

En Pillow, una librería de imágenes muy usada, este filtro se llama `BoxBlur`. Con los pesos de la fila 4 de Pascal en lugar de unos, el difuminado queda más suave. Una función que hace una sola cosa, como `vecinos`, acaba sirviendo para lo que no pensabas.

### ¿Cada cuánto se repite?

La fila de tres se acuesta y se levanta: cada 2 pasos está como al principio. Escribe `cada_cuanto`, que recibe un tablero cuya figura siempre acaba volviendo, y devuelve cuántos pasos tarda en repetirse.

```problema
clase: Darle la vuelta
casos: cada_cuanto([[0, 0, 0, 0, 0], [0, 0, 0, 0, 0], [0, 1, 1, 1, 0], [0, 0, 0, 0, 0], [0, 0, 0, 0, 0]]) = 2; cada_cuanto([[0, 1, 1, 0], [0, 1, 1, 0], [0, 0, 0, 0], [0, 0, 0, 0]]) = 1; cada_cuanto([[0, 0, 0], [0, 0, 0], [0, 0, 0]]) = 1; cada_cuanto([[0, 1, 0, 0, 0], [0, 0, 1, 0, 0], [1, 1, 1, 0, 0], [0, 0, 0, 0, 0], [0, 0, 0, 0, 0]]) = 20
pista: No sabes cuántos pasos van a ser. ¿Qué bucle se usa cuando no se sabe?
pista: Guarda el primer tablero sin tocarlo. Da un paso, y mientras el actual sea distinto del primero, sigue dando pasos y contando.
```

```empieza
def cada_cuanto(tablero):
    pasos = 1
    actual = vida(tablero)
    return pasos
```

```resuelto
def cada_cuanto(tablero):
    pasos = 1
    actual = vida(tablero)
    while actual != tablero:
        actual = vida(actual)
        pasos += 1
    return pasos
```

La figura que camina avanza una casilla en diagonal cada 4 pasos. El tablero es de 5 por 5 y los bordes se tocan, así que en 5 × 4 = 20 pasos vuelve a casa. Con una figura que no vuelve, este bucle no terminaría nunca.

### Una vida en una sola fila

Ahora las células están en una fila. Una casilla vive en el paso siguiente si **exactamente una** de sus dos vecinas está viva, sin importar si ella lo estaba. Fuera de la fila no hay nadie. Escribe `historia`, que recibe la fila y cuántos pasos dar, y devuelve una tabla: la primera fila, y debajo cómo queda en cada paso.

```problema
clase: Combinarlo
casos: historia([0, 0, 0, 1, 0, 0, 0], 3) = [[0, 0, 0, 1, 0, 0, 0], [0, 0, 1, 0, 1, 0, 0], [0, 1, 0, 0, 0, 1, 0], [1, 0, 1, 0, 1, 0, 1]]; historia([1, 1, 1], 1) = [[1, 1, 1], [1, 0, 1]]; historia([1, 0], 2) = [[1, 0], [0, 1], [1, 0]]; historia([0, 1, 0], 0) = [[0, 1, 0]]; historia([1, 1], 1) = [[1, 1], [1, 1]]
pista: Cada fila sale de la que tiene encima, como en el triángulo de Pascal. ¿Qué se ponía a los lados para no tratar aparte las puntas?
pista: Rodea la última fila con un 0 a cada lado. Vive si la suma de las dos vecinas es 1.
```

```empieza
def historia(fila, pasos):
    tabla = [fila]
    for paso in range(pasos):
        rodeada = [0] + tabla[paso] + [0]
        nueva = []
        for j in range(1, len(fila) + 1):
            nueva.append(rodeada[j])
        tabla.append(nueva)
    return tabla
```

```resuelto
def historia(fila, pasos):
    tabla = [fila]
    for paso in range(pasos):
        rodeada = [0] + tabla[paso] + [0]
        nueva = []
        for j in range(1, len(fila) + 1):
            if rodeada[j - 1] + rodeada[j + 1] == 1:
                nueva.append(1)
            else:
                nueva.append(0)
        tabla.append(nueva)
    return tabla
```

Prueba en el laboratorio con una fila de 63 casillas, todas a 0 menos la del centro, y dibuja 31 pasos. Salen triángulos dentro de triángulos: son los impares del triángulo de Pascal. La primera ficha de la etapa y la última dibujan lo mismo.

### Sin gastar otra hoja

Esta función no hace un tablero nuevo: borra y escribe en el mismo. Ahorra memoria, y en los tres casos de abajo acierta.

```rompe
casos: vida([[0, 0, 0, 0], [0, 1, 1, 0], [0, 1, 1, 0], [0, 0, 0, 0]]) = [[0, 0, 0, 0], [0, 1, 1, 0], [0, 1, 1, 0], [0, 0, 0, 0]]; vida([[0, 0, 0], [0, 1, 0], [0, 0, 0]]) = [[0, 0, 0], [0, 0, 0], [0, 0, 0]]; vida([[0, 0], [0, 0]]) = [[0, 0], [0, 0]]
vale: all(len(fila) == len(tablero[0]) for fila in tablero) | Todas las filas tienen que medir lo mismo.
rompe: [[0, 0, 0, 0], [1, 1, 1, 0], [0, 0, 0, 0], [0, 0, 0, 0]]
pista: En el primer caso no cambia nada, y en el tercero tampoco. ¿Qué pasa cuando una célula nace antes de contar las vecinas de la siguiente?
pista: Prueba con tres células seguidas en un tablero de 4 por 4.
```

```rota
def vida(tablero):
    for i in range(len(tablero)):
        for j in range(len(tablero[0])):
            n = vecinos(tablero, i, j)
            if n == 3 or (n == 2 and tablero[i][j] == 1):
                tablero[i][j] = 1
            else:
                tablero[i][j] = 0
    return tablero
```

En cuanto una casilla cambia, las siguientes cuentan mal: miran una mezcla del turno viejo y del nuevo. Cuando nada cambia, o cuando solo muere una célula sola, no se nota.

Por eso la de la ficha escribe en una hoja aparte. Cambiar unos datos mientras todavía se están leyendo es uno de los fallos que más cuesta encontrar.
