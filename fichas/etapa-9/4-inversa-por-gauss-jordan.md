# Inversa por Gauss-Jordan
con: identidad
funcion: inversa
entradas: a = [[2, 1], [1, 1]]
resumen: Dada una tabla que transforma puntos, encuentra la que los devuelve a su sitio.
aprendes: a preparar una vez lo que vas a usar muchas, y a reconocer cuándo algo no tiene vuelta atrás.
siguiente: Aplicar una tabla y después la que la deshace es como no hacer nada. En la próxima se aplica la misma una y otra vez, y se ve adónde lleva.

## A mano

Has hecho una foto torcida. Cada punto ha acabado donde no debía, siempre con la misma regla: el que estaba en (x, y) ahora está en (2x + y, x + y). Se escribe con una tabla:

| | x | y |
|---|---|---|
| **Ahora, hacia la derecha** | 2 | 1 |
| **Ahora, hacia arriba** | 1 | 1 |

La esquina de una ventana está ahora en (7, 4). **¿Dónde estaba?** Es un sistema de la ficha anterior: 2x + y = 7 y x + y = 4. Estaba en (3, 1).

Bien, pero una foto tiene doce millones de puntos. Con cada uno restarías las mismas filas, y solo cambiaría la última columna. Así que se hace una vez, con dos puntos que valen por todos:

1. ¿Qué punto acaba en (1, 0)? El **(1, −1)**.
2. ¿Y en (0, 1)? El **(−1, 2)**.

El (7, 4) es siete veces el primero y cuatro veces el segundo. Entonces venía de siete veces (1, −1) y cuatro veces (−1, 2): (7 − 4, −7 + 8), que es (3, 1). Sin resolver nada más.

**Ahora tú.** ¿De dónde venía el punto (5, 3)? Compruébalo hacia delante, con la regla de la foto.

```respuesta
Cinco veces (1, −1) y tres veces (−1, 2): (5 − 3, −5 + 6), que es **(2, 1)**. Hacia delante, 2 × 2 + 1 = 5 y 2 + 1 = 3.
```

```datos
[2 * 3 + 1, 3 + 1] == [7, 4] = True
[2 * 1 - 1, 1 - 1] == [1, 0] = True
[2 * -1 + 2, -1 + 2] == [0, 1] = True
inversa([[2, 1], [1, 1]]) == [[1, -1], [-1, 2]] = True
[5 - 3, -5 + 6] == [2, 1] = True
```

## Predecir

La función recibe la tabla y devuelve otra, que se llama su **inversa**: la que lo deshace. Al lado de la tabla pega la **identidad**, que son los puntos (1, 0) y (0, 1) de antes, y las limpia juntas. Es la tabla que no cambia nada, de la etapa 3.

```partes
1-2: Unos en la diagonal, y lo demás, ceros
5-6: Pegar al lado la identidad
7: Limpiar las dos a la vez
8-9: Si la izquierda no ha quedado limpia del todo, no hay inversa
10: Lo que hay ahora a la derecha
```

```predecir
pregunta: `inversa([[1, 0], [2, 1]])` es otra tabla. ¿Cuál es el primer número de su segunda fila?
respuesta: -2
comprobar: da int(inversa([[1, 0], [2, 1]])[1][0])
si 2: Eso es lo que hace la tabla. ¿Qué hay que hacer para deshacerlo?
si 0: Ese es el de la identidad, antes de limpiar.
pista: La tabla suma a lo de abajo dos veces lo de arriba. ¿Cómo se vuelve atrás?
explicacion: Para que el 2 sea un 0 se quita dos veces la primera fila, y en la identidad de al lado aparece un −2. Sumar 2 veces se deshace restándolas.
```

```predecir
pregunta: Tienes una tabla de 5 por 5 y su inversa. Las multiplicas. ¿Cuánto suman todos los números del resultado?
respuesta: 5
comprobar: da int(sum(sum(fila) for fila in producto([[int(i >= j) for j in range(5)] for i in range(5)], inversa([[int(i >= j) for j in range(5)] for i in range(5)]))))
si 1: Con números sueltos es así: 3 × 1/3 es 1. Con tablas, el que no cambia nada es otra tabla.
si 25: Esas son las casillas. La mayoría son ceros.
si 0: Deshacer no deja ceros: deja las cosas como estaban.
pista: Hacer algo y deshacerlo es no hacer nada. ¿Qué tabla no cambia nada?
explicacion: La identidad. Tiene un 1 en cada fila, y todo lo demás son ceros.
```

```repaso
pregunta: ¿Cuál es el último número de la primera fila de `inversa({a})`?
comprobar: da int(inversa({a})[0][-1])
con: [[1, -3], [0, 1]]; [[2, 1], [1, 0]]; [[1, 2], [1, 1]]; [[1, -4], [0, 1]]; [[2, 5], [1, 2]]; [[0, 1], [1, 7]]; [[1, -6], [0, 1]]
pista: Pon al lado la identidad, y haz lo mismo en las dos hasta que la izquierda sea la identidad.
explicacion: Lo que convierte la tabla en la identidad es lo que la deshace. Hecho sobre la identidad, queda escrito.
```

## Ejecutar

A la izquierda, la foto torcida sobre la cuadrícula. A la derecha, la tabla y su identidad pegadas.

Cuando la tabla de la izquierda se limpia, la foto se endereza. Lo que ha hecho falta para eso queda escrito en la otra.

```frases
2: Hace la identidad: {n} filas, con un 1 en la diagonal.
5: Es una tabla de {len(a)} filas.
6: Pega a cada fila una de la identidad.
7: Limpia todo junto. Lo que le hace a la izquierda se lo hace también a la derecha.
8 si [fila[:n] for fila in reducida] == identidad(n): La izquierda ha quedado como la identidad. La foto está derecha.
8: La izquierda no ha llegado a ser la identidad: hay una fila de ceros.
9: La tabla lo aplastaba todo en una línea, y no se sabe de dónde venía cada punto. Se detiene.
10: Se queda con la parte de la derecha.
fin si inicio["a"] == [[2, 1], [1, 1]]: Devuelve 2 filas. Es la que endereza la foto: quien está en (x, y) venía de (x − y, 2y − x).
fin: Devuelve {len(valor)} {"fila" if len(valor) == 1 else "filas"}. Es la que lo deshace.
```

```pregunta
8 si n == 2 and [fila[:n] for fila in reducida] == identidad(n): La foto ya está derecha. ¿De dónde venía lo que estaba en (1, 0)? Di su primer número.
opciones: {sorted({reducida[0][2], reducida[0][3], a[0][0]})}
respuesta: {reducida[0][2]}
comprobar: {luego(10)["reducida"][0][2]}
acierto: Sí. La primera columna de la derecha dice de dónde venía el (1, 0).
fallo si dicha == a[0][0]: Eso dice adónde va, y no de dónde viene.
fallo: Esa es la segunda columna: de dónde venía el (0, 1).
```

Cambia ahora la tabla. ¿Encuentras una que aplaste la foto entera en una línea? ¿Y una que sea su propia inversa?

## Entender

**Por qué funciona.** Limpiar la tabla es hacerle una serie de cambios a las filas hasta que no hace nada: hasta que es la identidad. Esa serie de cambios es justo lo que la deshace. Haciéndolos a la vez en la identidad, que no hace nada, queda una tabla que hace solo eso.

**De una vez, todos los sistemas.** Cada columna de la derecha es un sistema de la ficha anterior, con distintos totales. Se resuelven todos con las mismas restas, y por eso el trabajo se hace una sola vez. Gauss hacía ceros hacia abajo. Hacerlos también hacia arriba, hasta la identidad, lo añadió Wilhelm Jordan, que medía terrenos.

**Cuándo no hay inversa.** Con `[[1, 2], [2, 4]]`, el punto (2, 0) acaba en (2, 4), y el (0, 1), también. Desde el (2, 4) no se puede saber de cuál de los dos venía. **Si dos puntos acaban en el mismo sitio, no hay vuelta atrás.** Es lo mismo que decir que el determinante es 0: el terreno que forman no mide nada.

```python
a = [[2, 1], [1, 1]]
for fila in producto(a, inversa(a)):
    print(*fila)
```

```salida
1 0
0 1
```

```lineas
1: Una función pequeña, para hacer la identidad del tamaño que haga falta.
2: Un 1 donde la fila y la columna coinciden. `int(True)` es 1, e `int(False)`, 0.
4: Define la función. Recibe una tabla con tantas filas como columnas.
5: Cuántas filas tiene.
6: Una tabla el doble de ancha: a la izquierda la tuya, y a la derecha la identidad.
7: La limpia. `escalonar` no sabe que son dos tablas, ni falta que le hace.
8: Mira si la mitad izquierda ha llegado a ser la identidad.
9: Si no, se detiene, y dice por qué.
10: Devuelve la mitad derecha de cada fila.
```

## Cambiar

La identidad de la derecha son preguntas: de dónde venía el (1, 0) y de dónde el (0, 1). Se pueden poner otras. Escribe `resolver_varios`, que recibe la tabla y otra con lo que se quiere saber, **una pregunta por columna**, y devuelve las respuestas de la misma manera.

```cambiar
funcion: resolver_varios
pista: Hay una sola línea que decide qué se pega a la derecha.
casos: resolver_varios([[2, 1], [1, 1]], [[7, 5], [4, 3]]) = [[3, 2], [1, 1]]; resolver_varios([[2, 1], [1, 3]], [[7], [11]]) = [[2], [3]]; resolver_varios([[2, 1], [1, 1]], [[1, 0], [0, 1]]) = [[1, -1], [-1, 2]]; resolver_varios([[0, 1], [2, 0]], [[3, 0, 1], [4, 2, 6]]) = [[2, 1, 3], [3, 0, 1]]
```

```inicio
def resolver_varios(a, b):
    n = len(a)
    ampliada = [fila + otra for fila, otra in zip(a, identidad(n), strict=True)]
    reducida, rango = escalonar(ampliada)
    if [fila[:n] for fila in reducida] != identidad(n):
        raise ValueError("no tiene inversa")
    return [fila[n:] for fila in reducida]
```

```solucion
def resolver_varios(a, b):
    n = len(a)
    ampliada = [fila + otra for fila, otra in zip(a, b, strict=True)]
    reducida, rango = escalonar(ampliada)
    if [fila[:n] for fila in reducida] != identidad(n):
        raise ValueError("no tiene inversa")
    return [fila[n:] for fila in reducida]
```

Con esto, las tres funciones son la misma. Si a la derecha va una columna, es `resolver`. Si va la identidad, `inversa`. Y si van diez columnas, diez sistemas por poco más de lo que cuesta uno.

## Llevar al límite

```limite
inversa([[1, 2], [2, 4]]) = ValueError | Correcto. Aplasta todos los puntos en una línea, y de ahí no se vuelve.
inversa([[0, 1], [1, 0]]) == [[0, 1], [1, 0]] = True | Correcto. Cambia x por y. Si lo haces dos veces, vuelves a estar como al principio: es su propia inversa.
round(float(inversa([[1, 1], [1, 1.01]])[0][0])) = 101 | Correcto, pero ojo. La tabla casi aplasta los puntos. Para deshacerlo hay que multiplicar por cien, y también se multiplica por cien cualquier error que traigan los datos.
inversa([[1, 2], [3, 4], [5, 6]])[0] = [-3, 2] | Falla. No es cuadrada, y devuelve una tabla sin sentido. No avisa.
```

```arreglo
caso: inversa([[1, 2], [3, 4], [5, 6]])[0]
pista: Con tres filas pega una identidad de 3. ¿Qué son entonces las tres primeras columnas?
idea: Son las dos tuyas y una de la identidad, y al limpiarlas parece que todo ha ido bien. Hay que mirar antes que sea cuadrada, y negarse.
prueba: inversa_comprobando([[1, 2], [3, 4], [5, 6]]) = ValueError; inversa_comprobando([[2, 1], [1, 1]]) == [[1, -1], [-1, 2]] = True; inversa_comprobando([[1, 2, 3], [4, 5, 6]]) = ValueError
```

```arreglado
inversa_comprobando
```

**Ya sabes** preparar una vez lo que se va a usar muchas, y pegar dos tablas para que lo que le pase a una le pase a la otra.

**Hoy** el escáner del teléfono hace esto cuando fotografías un papel de lado. Marca las cuatro esquinas, calcula cómo se ha deformado la hoja y busca, para cada punto de la imagen nueva, de qué punto de la foto venía. La tabla es un poco más grande, de 3 por 3, porque también cuenta lo lejos que está cada esquina.

## Variantes

Una hace los sistemas de uno en uno. La otra no resuelve ninguno: solo calcula determinantes.

### Columna a columna

Es lo que hiciste a mano: preguntar de dónde viene cada columna de la identidad, y juntar las respuestas.

```variante
funcion: inversa_por_columnas
tipo: Punto de partida
con: escalonar, resolver
mide: restas de filas = 17; restas de filas = 17
datos: [[2, 1], [1, 1]]; [[1, 2, 3], [0, 1, 4], [5, 6, 0]]; [[4, 2], [2, 3]]
la-oficial-usa: escalonar
iguales: len(a) == len(a[0]) == escalonar(a)[1]
```

```predecir
pregunta: Con una tabla de 3 por 3, la oficial resta 6 veces una fila de otra. ¿Y esta?
respuesta: 18
comprobar: veces 17 inversa_por_columnas([[2, 1, 1], [1, 3, 2], [1, 0, 4]])
si 6: Eso es para una columna. ¿Cuántas hay?
si 9: Son tres sistemas. ¿Cuántas restas hace cada uno?
pista: Limpia la misma tabla una vez por cada columna.
explicacion: 6 restas en cada uno de los tres sistemas. Son siempre las mismas restas, hechas tres veces.
```

Se entiende mejor, y hace las mismas restas tantas veces como columnas haya.

```python-nuevo
`zip(*columnas)`: Coge el primero de cada columna, después el segundo de cada una, y así hasta el final. Le da la vuelta a la tabla, como `transpuesta`.
```

### Tapando filas y columnas

Cada número de la inversa es un determinante dividido entre otro. Para la casilla de la fila 1 y la columna 2 se tapan la **columna** 1 y la **fila** 2, al revés de lo que parece. Se calcula lo que queda, y se divide entre el de la tabla entera. El signo se va alternando, como en la etapa 6. Con 2 por 2 lo que queda es un solo número, y sale una fórmula que se hace de cabeza: **cambia los de la diagonal entre sí, dale la vuelta al signo de los otros dos, y divide todo entre el determinante.**

```variante
funcion: inversa_con_determinantes
tipo: Otra idea
con: determinante_rapido
la-oficial-usa: escalonar
mide: restas de filas = 17; restas de filas = 18
datos: [[2, 1], [1, 1]]; [[1, 2, 3], [0, 1, 4], [5, 6, 0]]; [[4, 2], [2, 3]]
iguales: len(a) == len(a[0]) > 1 and determinante_rapido(a) != 0
```

```predecir
pregunta: ¿Cuántos determinantes calcula con una tabla de 4 por 4, sin contar el de la tabla entera?
respuesta: 16
comprobar: veces 29 inversa_con_determinantes([[int(i >= j) for j in range(4)] for i in range(4)])
si 4: Uno por cada número de una fila. ¿Y las demás filas?
si 24: Ese es el factorial de 4. Aquí no se ordena nada: hay uno por cada casilla.
pista: Cada casilla de la inversa necesita el suyo.
explicacion: Uno por casilla: 4 × 4. Y cada uno es de una tabla de 3 por 3.
```

Para 2 por 2 es la mejor, y es la que llevan escrita los programas de dibujo. Para 10 por 10 son cien determinantes, y la oficial hace menos trabajo que seis de ellos.

### Cuál usar

| Si… | Usa |
|---|---|
| Vas a deshacer lo mismo muchas veces | `inversa` |
| La tabla es de 2 por 2 | `inversa_con_determinantes`, o la fórmula de cabeza |
| Quieres ver de dónde sale cada columna | `inversa_por_columnas` |
| Ya sabes qué puntos quieres deshacer | `resolver_varios`, la de «Cambiar» |
| No sabes si la tabla que llega es cuadrada | `inversa_comprobando`, el arreglo de «Llevar al límite» |
| Es para un programa de verdad | `np.linalg.solve` casi siempre, y `np.linalg.inv` alguna vez. Es lo que sigue, «En la práctica» |

## En la práctica

Hay una función para la inversa. Y quien más sabe de esto te dirá que casi nunca la uses.

### Lo que se usa

```python
import numpy as np

foto = np.array([[2, 1], [1, 1]])
puntos = np.array([[7, 5], [4, 3]])
print(np.linalg.inv(foto).round(6))
np.linalg.solve(foto, puntos).round(6)
```

```salida
[[ 1. -1.]
 [-1.  2.]]
array([[3., 2.],
       [1., 1.]])
```

```python-nuevo
`np.linalg.inv()`: La inversa de una matriz, con decimales.
```

`solve` admite varias columnas de totales, como `resolver_varios`.

### Qué hace distinto

`np.linalg.inv` llama a `solve` con la identidad al lado. Es tu función. Por eso, si lo que quieres son los puntos y no la tabla, `solve` hace la mitad del camino y llega al mismo sitio. Además redondea menos veces.

En los programas de dibujo sí se usa la inversa, porque la tabla es la misma para millones de puntos y es muy pequeña.

### Cuánto se gana

```ventaja
pregunta: Con una tabla de 60 por 60, ¿cuánto más rápida será `np.linalg.inv`?
una: [[float(x) for x in fila] for fila in inversa(a)]
otra: np.linalg.inv(a).tolist()
margen: 0.000001
crece: filas
con: 3, 20, 60
hasta: 80
importa: import random
importa: import numpy as np
prepara: random.seed(1)
prepara: a = [[random.randint(-9, 9) for _ in range(n)] for _ in range(n)]
da: 500 a 20000
al crecer: se dispara
explicacion: Miles de veces. Y las fracciones de la tuya llegan a tener más de ochenta cifras arriba y otras tantas abajo.
```

### Qué límites quita

```destinos
inversa([[1, 2], [3, 4], [5, 6]])[0] = [-3, 2] → np.linalg.inv([[1, 2], [3, 4], [5, 6]]) = LinAlgError | Avisa | Dice que la última matriz tiene que ser cuadrada.
float(abs(np.linalg.inv([[0.1, 0.7], [0.3, 2.1]])).max()) > 1e15 = True | Aparece | La segunda fila es tres veces la primera: no hay inversa. Pero en decimales no lo son del todo, y devuelve números con dieciséis cifras. No hay ningún aviso.
```

### Una costumbre: pedir lo que quieres, y no un paso de en medio

Quien quiere resolver un sistema y calcula la inversa hace trabajo de más. No es solo cosa de matrices. Cuando pides justo lo que quieres, el código es más corto, se lee mejor, y a menudo va más rápido:

| Quieres | Con un paso de más | Directo |
|---|---|---|
| El mayor | `sorted(lista)[-1]` | `max(lista)` |
| Saber si alguno es negativo | `len([x for x in lista if x < 0]) > 0` | `any(x < 0 for x in lista)` |
| Resolver un sistema | `np.linalg.inv(a) @ b` | `np.linalg.solve(a, b)` |

```python
import timeit

lista = list(range(200_000))[::-1]
de_mas = timeit.timeit(lambda: len([x for x in lista if x > 5]) > 0, number=20)
directo = timeit.timeit(lambda: any(x > 5 for x in lista), number=20)
de_mas > 100 * directo
```

```salida
True
```

```python-nuevo
`timeit.timeit`: Ejecuta algo tantas veces como diga `number` y devuelve cuántos segundos ha tardado.
`200_000`: Es 200000. El guion bajo separa los miles, para leerlo mejor, y Python no le hace caso.
```

`any` ha parado en el primero. El otro ha mirado los doscientos mil, ha guardado casi todos y los ha contado, para acabar diciendo que hay más de cero.

### Cuándo escribir la tuya

Cuando la inversa tenga que ser exacta. Más abajo descifrarás un mensaje con una tabla, y ahí un 7 que sale como 6,999999 da otra letra. Si no, `solve`. Y si de verdad necesitas la inversa, `np.linalg.inv`.

## Resolver

Cuatro problemas, de menos a más, y al final una función con un fallo, para romperla. No hacen falta para seguir.

### Enderezar la foto

Escribe `enderezar`, que recibe la tabla con la que se torció una foto y una lista de puntos torcidos, y devuelve dónde estaba cada uno.

```problema
clase: Usarlo
casos: enderezar([[2, 1], [1, 1]], [[7, 4], [5, 3]]) = [[3, 1], [2, 1]]; enderezar([[0, 1], [1, 0]], [[3, 5]]) = [[5, 3]]; enderezar([[2, 0], [0, 4]], [[6, 8], [0, 0]]) = [[3, 2], [0, 0]]; enderezar([[1, 1], [0, 1]], []) = []
pista: Este código aplica la tabla a cada punto, y lo tuerce todavía más. ¿Qué tabla habría que aplicar?
pista: La inversa. Calcúlala **una vez**, antes de empezar con los puntos, y no dentro de la lista.
```

```empieza
def enderezar(a, puntos):
    return [[producto_escalar(fila, punto) for fila in a] for punto in puntos]
```

```resuelto
def enderezar(a, puntos):
    vuelta = inversa(a)
    return [[producto_escalar(fila, punto) for fila in vuelta] for punto in puntos]
```

Si pones `inversa(a)` dentro de la lista también funciona, y con doce millones de puntos la calcularía doce millones de veces.

### Volver con enteros

Una foto de móvil está hecha de cuadros pequeños. Si al torcerla cada cuadro cae justo en el sitio de otro, y al enderezarla también, no se estropea nada. Para eso, la tabla y su inversa tienen que ser de números enteros. Las que recibes ya lo son: falta mirar la inversa. Escribe `vuelve_con_enteros`, que dice si una tabla sirve.

```problema
clase: Usarlo
casos: vuelve_con_enteros([[2, 3], [1, 2]]) = True; vuelve_con_enteros([[4, 2], [2, 3]]) = False; vuelve_con_enteros([[1, 2], [2, 4]]) = False; vuelve_con_enteros([[0, 1], [1, 0]]) = True; vuelve_con_enteros([[1, 0], [0, 2]]) = False
pista: Este código mira solo la primera fila. Y además hay tablas que no tienen inversa: ¿qué hace `inversa` con esas?
pista: Recoge el `ValueError` y devuelve `False`. Para mirarlas todas, dos `for` dentro de `all`: `all(… for fila in vuelta for x in fila)`.
```

```empieza
def vuelve_con_enteros(a):
    vuelta = inversa(a)
    return all(x.denominator == 1 for x in vuelta[0])
```

```resuelto
def vuelve_con_enteros(a):
    try:
        vuelta = inversa(a)
    except ValueError:
        return False
    return all(x.denominator == 1 for fila in vuelta for x in fila)
```

Si la tabla es de enteros, hay un atajo: pasa justo cuando el determinante es 1 o −1. El terreno que forman mide lo mismo que un cuadrado de la cuadrícula, y a cada cuadro le llega uno, y solo uno.

### ¿Qué le hiciste a la foto?

No sabes con qué tabla se torció la foto. Pero reconoces dos puntos: sabes dónde estaban y dónde han acabado. Con dos basta. Escribe `que_la_torcio`, que recibe los dos de antes y los dos de después, y devuelve la tabla.

```problema
clase: Darle la vuelta
casos: que_la_torcio([[1, 0], [0, 1]], [[2, 1], [1, 1]]) = [[2, 1], [1, 1]]; que_la_torcio([[3, 1], [2, 1]], [[7, 4], [5, 3]]) = [[2, 1], [1, 1]]; que_la_torcio([[1, 1], [1, -1]], [[3, 1], [1, -1]]) = [[2, 1], [0, 1]]; que_la_torcio([[2, 0], [0, 4]], [[0, 2], [4, 0]]) = [[0, 1], [1, 0]]
pista: Con los puntos puestos en columnas, `tabla × antes = despues`. Con números, si `t × 5 = 15`, ¿qué se hace con el 5?
pista: Pasarlo al otro lado dado la vuelta: `despues × inversa(antes)`. Este código los pone ya en columnas, pero le falta la inversa. Y el orden importa: `producto(despues, …)`.
```

```empieza
def que_la_torcio(antes, despues):
    antes = transpuesta(antes)
    despues = transpuesta(despues)
    return producto(despues, antes)
```

```resuelto
def que_la_torcio(antes, despues):
    antes = transpuesta(antes)
    despues = transpuesta(despues)
    return producto(despues, inversa(antes))
```

Así se ajusta una pantalla táctil: te pide que toques unas cruces, y con lo que has tocado y lo que tenías que tocar calcula la tabla. Si los dos puntos están en línea con el (0, 0), no hay inversa: dicen lo mismo.

### Un mensaje en clave

En 1929 Lester Hill propuso cifrar con tablas. Cada letra es un número: la a es 0, la b, 1, y así hasta la z. Las letras se cogen de dos en dos, y a cada pareja se le aplica la tabla. Con `[[2, 3], [1, 2]]`, «ho» es 7 y 15, y se convierte en 59 y 37.

Escribe `descifrar`, que recibe la tabla y los números, y devuelve el mensaje.

```problema
clase: Combinarlo
casos: descifrar([[2, 3], [1, 2]], [59, 37, 22, 11]) = "hola"; descifrar([[2, 3], [1, 2]], [65, 38, 75, 50, 57, 38]) = "playas"; descifrar([[3, 1], [5, 2]], [40, 68, 57, 95]) = "mesa"; descifrar([[2, 3], [1, 2]], []) = ""
pista: Este código coge los números de dos en dos y les aplica la tabla otra vez. Con la que lo deshace, saldrían los números de las letras.
pista: `inversa` da fracciones, y para buscar una letra en el texto hace falta un entero: `LETRAS[int(…)]`.
```

```empieza
LETRAS = "abcdefghijklmnñopqrstuvwxyz"

def descifrar(tabla, numeros):
    texto = ""
    for i in range(0, len(numeros), 2):
        pareja = numeros[i : i + 2]
        for fila in tabla:
            texto += LETRAS[producto_escalar(fila, pareja) % len(LETRAS)]
    return texto
```

```resuelto
LETRAS = "abcdefghijklmnñopqrstuvwxyz"

def descifrar(tabla, numeros):
    vuelta = inversa(tabla)
    texto = ""
    for i in range(0, len(numeros), 2):
        pareja = numeros[i : i + 2]
        for fila in vuelta:
            texto += LETRAS[int(producto_escalar(fila, pareja))]
    return texto
```

Una misma letra no se convierte siempre en el mismo número: depende de cuál le toque al lado. Eso ya no se rompe contando qué letra sale más. Pero quien consiga dos parejas y sepa lo que decían calcula la tabla como en el problema anterior.

### Dos tablas por separado

Quien escribió esta versión no quiso pegar las dos tablas: las lleva aparte, y repite cada paso en las dos. En los tres casos de abajo acierta.

```rompe
casos: inversa([[2, 1], [1, 1]]) = [[1, -1], [-1, 2]]; inversa([[1, 0], [2, 1]]) = [[1, 0], [-2, 1]]; inversa([[1, 2, 0], [0, 1, 0], [0, 0, 1]]) = [[1, -2, 0], [0, 1, 0], [0, 0, 1]]
rompe: [[0, 1], [1, 0]]
vale: len(a) > 0 and all(len(f) == len(a) for f in a) | La tabla tiene que tener tantas filas como columnas.
pista: Hay tres cosas que se hacen con las filas. ¿Se hacen las tres en las dos tablas?
pista: Falta el cambio de sitio. ¿Qué tiene que haber en la tabla para que haga falta?
```

```rota
from fractions import Fraction


def identidad(n):
    return [[int(i == j) for j in range(n)] for i in range(n)]


def inversa(a):
    n = len(a)
    a = [[Fraction(x) for x in fila] for fila in a]
    b = identidad(n)
    for i in range(n):
        p = i
        while p < n and a[p][i] == 0:
            p += 1
        if p == n:
            raise ValueError("no tiene inversa")
        a[i], a[p] = a[p], a[i]
        pivote = a[i][i]
        a[i] = [x / pivote for x in a[i]]
        b[i] = [x / pivote for x in b[i]]
        for k in range(n):
            if k != i:
                factor = a[k][i]
                a[k] = [x - factor * y for x, y in zip(a[k], a[i], strict=True)]
                b[k] = [x - factor * y for x, y in zip(b[k], b[i], strict=True)]
    return b
```

Cambia las filas de `a` y se olvida de las de `b`. Mientras no haya que cambiar ninguna, no se nota.

Dos cosas que tienen que ir **siempre a la vez**, tarde o temprano se separan. Por eso la de la ficha las pega antes de empezar: si son una sola tabla, no hay nada que olvidar.
