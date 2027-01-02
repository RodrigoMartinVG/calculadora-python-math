# Forma escalonada y rango
funcion: escalonar
entradas: a = [[1, 1, 2], [2, 2, 4], [1, 2, 1], [2, 3, 3]]
columnas: j, a, rango
resumen: Limpia una tabla hasta que se ve cuántas filas dicen algo nuevo.
aprendes: a hacer ceros también cuando la tabla no es cuadrada, y a separar lo que se sabe de lo que se repite.
siguiente: Ya sabes cuántas filas dicen algo. En la próxima llevan un resultado al lado, y al limpiar la tabla sale la solución de un sistema de ecuaciones.

## A mano

Vuelves al bar, y nadie recuerda los precios. Tienes cuatro tickets, y quieres saber cuánto cuesta cada cosa:

| Ticket | Cafés | Tostadas | Zumos |
|---|---|---|---|
| 0 | 1 | 1 | 2 |
| 1 | 2 | 2 | 4 |
| 2 | 1 | 2 | 1 |
| 3 | 2 | 3 | 3 |

Son tres precios y hay cuatro tickets. Parece que sobra uno. **¿Cuántos dicen algo nuevo?**

El ticket 1 es el doble del 0. Si sabes lo que costó el 0, ya sabes lo que costó el 1. No dice nada. El ticket 3 cuesta más verlo: es el 0 y el 2 juntos. Tampoco dice nada. **Quedan dos.** Con dos no salen tres precios: hace falta otro ticket.

Con cuatro filas se ve mirando. Con cuarenta, no. Lo que se hace es quitar a cada fila lo que ya decían las otras. Quítale al ticket 2 el 0: queda 0, 1, −1. Quítale al 3 dos veces el 0: 0, 1, −1. Son iguales, así que el 3 se queda en ceros. **Una fila que se queda en ceros es una fila que no decía nada.**

**Ahora tú.** Un ticket es de 2 cafés y 1 tostada. Otro, de 4 cafés y 2 tostadas, y otro, de 1 café y 3 tostadas. ¿Cuántos dicen algo nuevo? ¿Se pueden saber los dos precios?

```respuesta
**Dos**. El segundo es el doble del primero, así que no cuenta. Y sí, se pueden saber: son dos precios, y quedan dos tickets que dicen cosas distintas.
```

```datos
escalonar([[1, 1, 2], [2, 2, 4], [1, 2, 1], [2, 3, 3]])[1] = 2
[2 - 1, 2 - 1, 1 - 2] == [1, 1, -1] = True
escalonar([[2, 1], [4, 2], [1, 3]])[1] = 2
```

## Predecir

La función recibe la tabla y devuelve dos cosas. La primera es la tabla limpia: cada fila que dice algo empieza por un 1, y en esa columna todas las demás tienen un 0. Se llama **forma escalonada**, y en los libros, para no confundirla con otra a medio limpiar, «escalonada reducida». La segunda es cuántas filas dicen algo. Se llama **rango**.

```partes
4-5: Una copia con fracciones, y ninguna fila colocada
6-9: En cada columna, buscar una fila que sirva
10-11: Si la hay, subirla debajo de las ya colocadas
12-13: Que empiece por 1
14-17: Hacer ceros en todas las demás
18: Una fila colocada más
19: La tabla limpia, y cuántas filas quedan con algo
```

```predecir
pregunta: ¿Cuál es el rango de `[[1, 2], [3, 6]]`, el segundo número que devuelve?
respuesta: 1
comprobar: da escalonar([[1, 2], [3, 6]])[1]
si 2: Hay dos filas. ¿Dice algo la segunda que no diga la primera?
si 0: Eso sería si todo fueran ceros.
pista: 3 y 6 son tres veces 1 y 2.
explicacion: Al quitarle a la segunda tres veces la primera se queda en ceros. Solo cuenta una.
```

```predecir
pregunta: La tabla limpia de `[[1, 2, 9], [0, 1, 3]]` empieza por la fila 1, 0 y otro número. ¿Cuál?
respuesta: 3
comprobar: da int(escalonar([[1, 2, 9], [0, 1, 3]])[0][0][2])
si 9: Ese es el que había. Para que el 2 sea un 0 hay que quitarle algo a la fila entera.
si 6: Eso es lo que se le quita. ¿Cuánto queda?
pista: A la primera hay que quitarle dos veces la segunda. ¿Qué le pasa al 9?
explicacion: 9 − 2 × 3 = 3. Aquí los ceros se hacen también **hacia arriba**, y no solo debajo como en la ficha anterior.
```

```repaso
pregunta: ¿Cuál es el rango de `{a}`?
comprobar: da escalonar({a})[1]
con: [[0, 0], [0, 0]]; [[2, 4], [1, 2]]; [[1, 0], [1, 1]]; [[1, 1, 0], [2, 2, 0], [0, 0, 3]]; [[3, 6, 9], [1, 2, 3], [2, 4, 6]]; [[1, 2, 3], [0, 1, 4], [1, 3, 8]]; [[1, 2], [3, 4], [5, 6]]
pista: Quita las que son una de las otras multiplicada, o la suma de varias. ¿Cuántas quedan?
explicacion: Es el número de filas que siguen teniendo algo después de limpiar la tabla.
```

## Ejecutar

Es la tabla de los tickets. En azul, la fila que se usa para hacer ceros. La línea que baja en escalones separa lo que ya está limpio de lo que falta. Al lado, los tickets: los que se quedan en ceros se tachan.

```frases
4: Copia la tabla, con cada número hecho fracción.
5: Todavía no hay ninguna fila colocada.
6 si veces[6] > len(a[0]): Ya no quedan columnas.
6: Le toca a la columna {veces[6] - 1}.
7 si rango == len(a): Ya están colocadas todas las filas. No hay dónde buscar.
7: Las que van antes de la {rango} ya están colocadas. Empieza a buscar en esa.
8 si p == len(a): No quedan filas donde buscar.
8 si a[p][j] == 0: La fila {p} tiene ahí un 0. No sirve.
8: La fila {p} tiene ahí {a[p][j]}. Sirve.
9: Pasa a la siguiente.
10 si p == len(a): Ninguna sirve. Esta columna se queda sin fila.
10: Ha encontrado una: la {p}.
11 si p != rango: La sube al lugar {rango}, y baja la que estaba.
11: Ya está en su lugar.
12: Empieza por {a[rango][j]}.
13 si pivote == 1: Ya empieza por 1. Dividir entre 1 no cambia nada.
13: Divide la fila entera entre {pivote}, y empezará por 1.
14 si veces[14] % (len(a) + 1) == 0: Ya ha pasado por todas las filas.
14: Va a mirar la fila {veces[14] % (len(a) + 1) - 1}.
15 si i == rango: Es ella misma. A esta no se le quita nada.
15: Es otra. Hay que dejarle un 0 en esta columna.
16: Ahí tiene {a[i][j]}. Como la de arriba empieza por 1, ese es justo el número de veces.
17 si factor == 0: Ya hay un 0. Se queda igual.
17 si all(x == factor * y for x, y in zip(a[i], a[rango])): A la fila {i} le quita {factor} veces la {rango}, y no queda nada. No decía nada nuevo.
17 si factor == 1: A la fila {i} le quita la {rango}, una vez.
17: A la fila {i} le quita {factor} veces la {rango}.
18: Una fila colocada más. Van {rango + 1}.
19: Ya está limpia.
fin si inicio["a"] == [[1, 1, 2], [2, 2, 4], [1, 2, 1], [2, 3, 3]]: Devuelve {valor}. Solo dos tickets decían algo: falta uno para saber los tres precios.
fin si rango == len(a): Devuelve {valor}. Todas las filas decían algo.
fin: Devuelve {valor}. Las filas de ceros no decían nada nuevo.
```

```pregunta
7 si j == 1 and rango < len(a) and any(a[k][j] != 0 for k in range(rango, len(a))): Hace falta una fila que no tenga un 0 en la columna 1, y que no esté ya colocada. ¿Cuál coge?
opciones: {list(range(len(a)))}
respuesta: {next(k for k in range(rango, len(a)) if a[k][j] != 0)}
comprobar: {luego(10)["p"]}
acierto: La {buena}. Es la primera que sirve, de arriba abajo.
fallo si dicha < rango: Esa ya está colocada: es la que limpió otra columna.
fallo si a[dicha][j] == 0: Esa tiene ahí un 0, y con un 0 no se puede quitar nada.
fallo: También serviría. Pero mira de arriba abajo, y coge la primera.
```

Cambia ahora los tickets. ¿Puedes hacer que los tres precios se sepan cambiando un solo número? ¿Y que los cuatro tickets digan lo mismo?

## Entender

**Por qué no se pierde nada.** Hay tres cosas que se hacen con las filas: cambiarlas de sitio, multiplicar una por un número que no sea 0 y quitarle a una otra, las veces que haga falta. Las tres se pueden deshacer. Si se puede volver atrás, no se ha perdido ni inventado nada. La tabla limpia dice lo mismo que los tickets, dicho de otra manera.

**Qué dice la tabla limpia.** Quedan dos filas: 1, 0, 3 y 0, 1, −1. La primera es un café y tres zumos, y su precio se puede saber. El del café solo, no. Si alguien te dijera lo que vale el zumo, con eso saldrían los otros dos.

**Por qué el rango no es `j`.** Se avanza a la vez por columnas y por filas, pero no al mismo paso. Si en una columna no hay ninguna fila que sirva, se pasa a la siguiente columna y la fila se queda esperando. Por eso son dos cuentas, y el dibujo hace un escalón más largo.

**No depende del orden.** Baraja los tickets y vuelve a empezar: los pasos cambian, y la tabla limpia es la misma. No hay dos distintas para los mismos tickets.

```python
tickets = [[1, 1, 2], [2, 2, 4], [1, 2, 1], [2, 3, 3]]
al_reves = tickets[::-1]
escalonar(tickets) == escalonar(al_reves)
```

```salida
True
```

```lineas
1: Trae las fracciones de Python.
3: Define la función. Recibe una tabla, que puede no ser cuadrada.
4: Una copia, con cada número convertido en fracción.
5: Cuántas filas hay ya colocadas. También es el lugar donde irá la próxima.
6: Recorre las columnas, de izquierda a derecha.
7: Busca desde la primera sin colocar.
8: Mientras queden filas y la que mira tenga ahí un 0…
9: …pasa a la siguiente.
10: Si se han acabado, no hay nada que hacer en esta columna.
11: Pone la que ha encontrado debajo de las colocadas.
12: El número por el que empieza, que se llama **pivote**. Se guarda antes de cambiarlo.
13: Divide la fila entera, para que empiece por 1.
14: Recorre todas las filas, las de arriba y las de abajo.
15: Menos la que se está usando.
16: Lo que tiene en esta columna. Son las veces que hay que quitarla.
17: Se la quita, número por número.
18: Una colocada más.
19: Devuelve la tabla limpia y cuántas filas tienen algo.
```

## Cambiar

En los tickets del bar, si alguien te dijera el precio del zumo, sabrías los otros dos. El zumo es la columna que se quedó sin fila. Escribe `columnas_libres`, que devuelve la lista de esas columnas. Son los datos que hay que preguntar.

```cambiar
funcion: columnas_libres
pista: La función ya sabe cuándo una columna se queda sin fila. Es cuando no se cumple el `if` de la línea 10. ¿Qué se pone para hacer algo en ese caso?
casos: columnas_libres([[1, 1, 2], [2, 2, 4], [1, 2, 1], [2, 3, 3]]) = [2]; columnas_libres([[1, 2], [3, 6]]) = [1]; columnas_libres([[1, 0], [0, 1]]) = []; columnas_libres([[0, 0], [0, 0]]) = [0, 1]; columnas_libres([[0, 2, 4], [0, 1, 3]]) = [0]; columnas_libres([[1, 2, 0, 3], [0, 0, 1, 4]]) = [1, 3]; columnas_libres([[0, 1], [-1, 0]]) = []
```

```inicio
from fractions import Fraction

def columnas_libres(a):
    a = [[Fraction(x) for x in fila] for fila in a]
    rango = 0
    for j in range(len(a[0])):
        p = rango
        while p < len(a) and a[p][j] == 0:
            p += 1
        if p < len(a):
            a[rango], a[p] = a[p], a[rango]
            pivote = a[rango][j]
            a[rango] = [x / pivote for x in a[rango]]
            for i in range(len(a)):
                if i != rango:
                    factor = a[i][j]
                    a[i] = [x - factor * y for x, y in zip(a[i], a[rango], strict=True)]
            rango += 1
    return a, rango
```

```solucion
from fractions import Fraction

def columnas_libres(a):
    a = [[Fraction(x) for x in fila] for fila in a]
    rango = 0
    libres = []
    for j in range(len(a[0])):
        p = rango
        while p < len(a) and a[p][j] == 0:
            p += 1
        if p < len(a):
            a[rango], a[p] = a[p], a[rango]
            pivote = a[rango][j]
            a[rango] = [x / pivote for x in a[rango]]
            for i in range(len(a)):
                if i != rango:
                    factor = a[i][j]
                    a[i] = [x - factor * y for x, y in zip(a[i], a[rango], strict=True)]
            rango += 1
        else:
            libres.append(j)
    return libres
```

Las columnas con fila y las libres suman siempre todas las columnas. Dicho con los tickets: lo que se sabe y lo que falta por preguntar suman todo lo que hay.

## Llevar al límite

```limite
escalonar([[0, 0], [0, 0]])[1] = 0 | Correcto. Dos tickets en blanco no dicen nada.
escalonar([[0, 2, 4], [0, 1, 3]])[1] = 2 | Correcto. Nadie pidió café. La primera columna se queda sin fila, y se sigue por la siguiente.
escalonar([[1, 2, 3], [2, 4]]) = ValueError | Avisa. A la segunda fila le falta un número.
escalonar([[0.1, 0.7], [0.3, 2.1]])[1] = 2 | Falla. La segunda fila es tres veces la primera, y el rango tendría que ser 1.
```

```arreglo
caso: escalonar([[0.1, 0.7], [0.3, 2.1]])[1]
pista: Mira la tabla justo antes del último paso. ¿Qué queda donde tendría que haber un 0?
idea: Queda algo como 0.0000000000000001. Con decimales no se pregunta si es 0, sino si es tan pequeño que se puede tomar por 0. Y ya que se compara, se coge en cada columna el número más grande.
prueba: rango_con_margen([[0.1, 0.7], [0.3, 2.1]], 0.000000001) = 1; rango_con_margen([[1.0, 2.0001], [2.0, 4.0]], 0.01) = 1; rango_con_margen([[1, 1, 2], [2, 2, 4], [1, 2, 1], [2, 3, 3]], 0.01) = 2; rango_con_margen([[1, 2], [1, 3]], 0.01) = 2
cuesta: Hay que decidir el margen, y nadie lo puede decidir por ti. Si mides en metros, con 0,01 dos medidas que se diferencian en un milímetro son la misma. Con 0,0001, no.
```

```arreglado
rango_con_margen
```

```python-nuevo
`max(…, default=None)`: Lo que da `max` si no hay nada donde elegir. Sin `default`, daría un error.
```

**Ya sabes** limpiar una tabla de cualquier forma, y contar lo que dice de verdad.

**Hoy** contar así dice si hay bastantes datos. Un receptor de GPS necesita cuatro satélites, pero si dos están casi en el mismo sitio del cielo dicen casi lo mismo, y la posición sale mal. Los receptores lo calculan y lo enseñan: se llama dilución de la precisión.

## Variantes

Las dos cuentan las filas y nada más. Ninguna deja la tabla limpia, y por eso trabajan menos.

### Solo hacia abajo

Para saber cuántas filas dicen algo no hace falta que empiecen por 1, ni hacer ceros hacia arriba. Basta con los de abajo, como en el determinante.

```variante
funcion: rango_hacia_abajo
tipo: Escrita de otra forma
mide: restas de filas = 17; restas de filas = 14
datos: [[1, 1, 2], [2, 2, 4], [1, 2, 1], [2, 3, 3]]; [[2, 1], [4, 2], [1, 3]]; [[1, 2, 3], [4, 5, 6], [7, 8, 9]]
iguales: len(a) > 0 and len(a[0]) > 0
compara: una[1] == otra
```

```predecir
pregunta: Con una tabla de 6 por 6 en la que todas las filas dicen algo, la oficial resta 30 veces una fila de otra. ¿Y esta?
respuesta: 15
comprobar: veces 14 rango_hacia_abajo([[int(i == j) for j in range(6)] for i in range(6)])
si 36: Eso serían todas las filas en todas las columnas, y ella misma no cuenta.
si 6: Esas son las columnas. En la primera ya hay cinco filas debajo.
pista: En la primera columna quedan 5 filas debajo. ¿Y en la segunda?
explicacion: 5 + 4 + 3 + 2 + 1. La mitad: las otras quince eran hacia arriba.
```

### Ticket a ticket

Las otras dos necesitan tener todos los tickets delante. Esta los recibe de uno en uno. A cada uno le quita lo que ya se sabía, y si después de eso queda algo, lo guarda. Si no queda nada, lo tira.

```variante
funcion: rango_de_una_en_una
tipo: Otra idea
mide: restas de filas = 17; restas de filas = 13
datos: [[1, 1, 2], [2, 2, 4], [1, 2, 1], [2, 3, 3]]; [[2, 1], [4, 2], [1, 3]]; [[1, 2, 3], [4, 5, 6], [7, 8, 9]]
iguales: len(a) > 0 and len(a[0]) > 0
compara: una[1] == otra
```

```predecir
pregunta: Con los cuatro tickets del bar, ¿cuántas filas guarda en `base`?
respuesta: 2
comprobar: da rango_de_una_en_una([[1, 1, 2], [2, 2, 4], [1, 2, 1], [2, 3, 3]])
si 4: Guarda solo las que después de quitarles lo sabido tienen algo.
si 3: Una por columna, como mucho. Pero para el zumo no llega a haber ninguna.
pista: Guarda el ticket 0. ¿Qué queda del 1 al quitarle dos veces el 0?
explicacion: Guarda lo que queda del 0 y del 2. El 1 y el 3 se quedan en nada, y se olvidan.
```

Puede recibir un millón de tickets sin guardarlos: en `base` nunca hay más filas que columnas. Y dice al momento si el que acaba de llegar servía para algo.

### Cuál usar

| Si… | Usa |
|---|---|
| Quieres ver qué se puede saber, y no solo cuánto | `escalonar` |
| Solo quieres contar | `rango_hacia_abajo` |
| Los datos llegan poco a poco | `rango_de_una_en_una` |
| Quieres saber qué falta por preguntar | `columnas_libres`, la de «Cambiar» |
| Los números están medidos, o tienen decimales | `rango_con_margen`, el arreglo de «Llevar al límite» |
| Es para un programa de verdad | `matrix_rank`, de NumPy, o `rref`, de SymPy. Es lo que sigue, «En la práctica» |

## En la práctica

NumPy cuenta. SymPy, además, enseña la tabla limpia.

### Lo que se usa

```python
import numpy as np
from sympy import Matrix

tickets = [[1, 1, 2], [2, 2, 4], [1, 2, 1], [2, 3, 3]]
print(np.linalg.matrix_rank(tickets))
limpia, con_fila = Matrix(tickets).rref()
print(limpia.tolist())
con_fila
```

```salida
2
[[1, 0, 3], [0, 1, -1], [0, 0, 0], [0, 0, 0]]
(0, 1)
```

```python-nuevo
`np.linalg.matrix_rank()`: Cuántas filas dicen algo nuevo.
`.rref()`: Da dos cosas de una matriz de SymPy: su forma escalonada reducida, que es la primera `r`, y qué columnas tienen fila.
`.tolist()`: Pasa una matriz a una lista de listas.
```

### Qué hace distinto

`rref` es tu función, con otro resultado al lado: en vez de cuántas columnas tienen fila, dice cuáles son.

`matrix_rank` no hace ceros. Mide cuánto estira la tabla en cada dirección, y cuenta las direcciones en las que estira algo. Tarda más que hacer ceros, y se equivoca menos con decimales, porque ve la diferencia entre algo pequeño y nada.

### Cuánto se gana

```ventaja
pregunta: Con una tabla de 60 por 60, ¿cuánto más rápida será `matrix_rank`?
una: escalonar(a)[1]
otra: int(np.linalg.matrix_rank(a))
crece: filas
con: 5, 20, 60
hasta: 100
importa: import random
importa: import numpy as np
prepara: random.seed(1)
prepara: a = [[random.randint(-9, 9) for _ in range(n)] for _ in range(n)]
da: 200 a 10000
al crecer: se dispara
explicacion: Cientos o miles de veces, aunque hace una cuenta más larga. Con cinco filas la diferencia es pequeña. Lo que cuesta en la tuya son las fracciones, que se llenan de cifras.
```

### Qué límites quita

```destinos
escalonar([[0.1, 0.7], [0.3, 2.1]])[1] = 2 → int(np.linalg.matrix_rank([[0.1, 0.7], [0.3, 2.1]])) = 1 | Desaparece | Trae un margen puesto, que crece con el tamaño de la tabla y de sus números.
escalonar([[1, 2, 3], [2, 4]]) = ValueError → np.linalg.matrix_rank([[1, 2, 3], [2, 4]]) = ValueError | Sigue | Todas las filas tienen que medir lo mismo.
int(np.linalg.matrix_rank([[1, 0], [0, 1e-17]])) = 1 | Aparece | Son dos filas distintas de verdad, y una le parece un error de redondeo. La tuya dice 2.
```

### Una costumbre: que cada función haga una cosa

Es fácil acabar con una función que calcula, decide y escribe, todo seguido. Funciona, pero no se puede usar una parte sin las otras, ni probarla. Sepáralas:

```python
def cuantos_sobran(tickets):
    return len(tickets) - escalonar(tickets)[1]

def aviso(sobran):
    if sobran == 0:
        return "Cada ticket dice algo nuevo."
    return f"Sobran {sobran} tickets."

tickets = [[1, 1, 2], [2, 2, 4], [1, 2, 1], [2, 3, 3]]
print(aviso(cuantos_sobran(tickets)))
```

```salida
Sobran 2 tickets.
```

La primera se prueba con un número, sin leer ninguna frase. La segunda, sin ningún ticket. Y si mañana el aviso va en otro idioma, la cuenta no se toca.

Una pista para saber si hace una cosa: intenta decir lo que hace sin usar la palabra «y». `escalonar` no lo cumple del todo: limpia la tabla **y** cuenta. Se le perdona, porque al limpiarla ya se ha contado.

Y fíjate en un fallo pequeño: con uno solo diría «Sobran 1 tickets». Ahora ya sabes en cuál de las dos está.

### Cuándo escribir la tuya

Casi nunca. Con números exactos, `rref`. Con medidas, `matrix_rank`. La excepción es la de los datos que llegan de uno en uno: la variante de ticket a ticket son doce líneas, y no tiene que guardarlos todos.

## Resolver

Cuatro problemas, de menos a más, y al final una función con un fallo, para romperla. No hacen falta para seguir.

### ¿Cuántos tickets más hacen falta?

Escribe `tickets_que_faltan`, que recibe los tickets que tienes y dice cuántos más harían falta, como poco, para saber todos los precios.

```problema
clase: Usarlo
casos: tickets_que_faltan([[1, 1, 2], [2, 2, 4], [1, 2, 1], [2, 3, 3]]) = 1; tickets_que_faltan([[1, 1]]) = 1; tickets_que_faltan([[1, 2], [3, 6]]) = 1; tickets_que_faltan([[1, 0], [0, 1], [1, 1]]) = 0; tickets_que_faltan([[0, 0, 0]]) = 3
pista: Este código cuenta los tickets, y con los del bar dice que falta −1. ¿Cuáles no había que contar?
pista: Los que no dicen nada nuevo. `escalonar` devuelve dos cosas, y la segunda es cuántos dicen algo.
```

```empieza
def tickets_que_faltan(tickets):
    precios = len(tickets[0])
    return precios - len(tickets)
```

```resuelto
def tickets_que_faltan(tickets):
    precios = len(tickets[0])
    limpia, rango = escalonar(tickets)
    return precios - rango
```

Es lo primero que hay que mirar antes de resolver un sistema: si hay bastantes datos. Contar ecuaciones no basta.

### Los que se pueden tirar

Quieres quedarte solo con los tickets que sirven. Escribe `los_que_sobran`, que devuelve la posición de cada ticket que no dice nada que no dijeran ya **los de antes**.

```problema
clase: Usarlo
casos: los_que_sobran([[1, 1, 2], [2, 2, 4], [1, 2, 1], [2, 3, 3]]) = [1, 3]; los_que_sobran([[1, 2], [2, 4], [0, 1], [3, 3]]) = [1, 3]; los_que_sobran([[0, 0], [1, 1]]) = [0]; los_que_sobran([[1, 0], [0, 1]]) = []; los_que_sobran([[1, 2, 3], [4, 5, 6], [7, 8, 9]]) = [2]
pista: Este código compara cada uno con los guardados, y solo ve los repetidos exactos. ¿Cómo se sabe si uno dice algo que los guardados no decían?
pista: Si al añadirlo el rango sube, decía algo. Compara `escalonar(utiles + [ticket])[1]` con cuántos hay guardados.
```

```empieza
def los_que_sobran(tickets):
    utiles = []
    fuera = []
    for i, ticket in enumerate(tickets):
        if ticket in utiles:
            fuera.append(i)
        else:
            utiles.append(ticket)
    return fuera
```

```resuelto
def los_que_sobran(tickets):
    utiles = []
    fuera = []
    for i, ticket in enumerate(tickets):
        if escalonar(utiles + [ticket])[1] == len(utiles):
            fuera.append(i)
        else:
            utiles.append(ticket)
    return fuera
```

Si los barajas pueden sobrar otros. Lo que no cambia es **cuántos** sobran.

### Dicen lo mismo

Dos personas han apuntado el consumo del bar por su cuenta, y sus tablas no se parecen. Pero quizá dicen lo mismo, y las dos sirven para averiguar las mismas cosas. Escribe `dicen_lo_mismo`, que recibe dos tablas y lo comprueba.

```problema
clase: Darle la vuelta
casos: dicen_lo_mismo([[2, 1], [1, 3]], [[3, 4], [1, -2]]) = True; dicen_lo_mismo([[1, 2]], [[2, 4], [3, 6]]) = True; dicen_lo_mismo([[1, 2]], [[1, 3]]) = False; dicen_lo_mismo([[1, 3]], [[1, 2]]) = False; dicen_lo_mismo([[1, 0, 1], [0, 1, 1]], [[1, 1, 2], [1, -1, 0]]) = True; dicen_lo_mismo([[1, 0, 1], [0, 1, 1]], [[1, 1, 2], [1, -1, 1]]) = False
pista: En «Entender» hay una frase sobre la tabla limpia que lo resuelve casi todo. Este código compara las tablas limpias enteras, y falla en un caso. ¿Cuántas filas tiene cada una?
pista: Una tiene una fila de más, que se queda en ceros. Compara solo las que dicen algo: `limpia[:rango]`.
```

```empieza
def dicen_lo_mismo(a, b):
    limpia_a, rango_a = escalonar(a)
    limpia_b, rango_b = escalonar(b)
    return limpia_a == limpia_b
```

```resuelto
def dicen_lo_mismo(a, b):
    limpia_a, rango_a = escalonar(a)
    limpia_b, rango_b = escalonar(b)
    return limpia_a[:rango_a] == limpia_b[:rango_b]
```

Es el truco de las etiquetas, de la etapa anterior: para saber si dos cosas son «la misma», se pone cada una en su forma más limpia y se comparan. Con las fracciones era simplificar.

### Ajustar una reacción

Al quemar propano, una molécula de C₃H₈ y varias de oxígeno, O₂, dan dióxido de carbono, CO₂, y agua, H₂O. Los átomos no aparecen ni desaparecen: tiene que haber los mismos antes y después. **¿Cuántas moléculas hay de cada cosa?**

Escribe `ajustar`, que recibe una tabla con una fila por elemento y una columna por molécula. Lo que sale de la reacción va en negativo, y así cada fila tiene que sumar 0:

| | C₃H₈ | O₂ | CO₂ | H₂O |
|---|---|---|---|---|
| **Carbono** | 3 | 0 | −1 | 0 |
| **Hidrógeno** | 8 | 0 | 0 | −2 |
| **Oxígeno** | 0 | 2 | −2 | −1 |

Aquí solo hay reacciones que se ajustan de una manera. En esas, la última columna se queda libre: se puede elegir. Con 1 en la última salen las demás, pero pueden ser fracciones, y no hay medias moléculas. Devuelve los números enteros más pequeños.

```problema
clase: Combinarlo
casos: ajustar([[3, 0, -1, 0], [8, 0, 0, -2], [0, 2, -2, -1]]) = [1, 5, 3, 4]; ajustar([[2, 0, -2], [0, 2, -1]]) = [2, 1, 2]; ajustar([[1, 0, -1, 0], [4, 0, 0, -2], [0, 2, -2, -1]]) = [1, 2, 1, 2]; ajustar([[2, 0, -1, 0], [3, 1, 0, -2], [0, 1, 0, -1]]) = [1, 3, 2, 3]
pista: Este código deja un 1 en la última y saca las demás. Con el propano da 1/4, 5/4, 3/4 y 1. ¿Por cuánto hay que multiplicarlas para que todas sean enteras?
pista: Por el múltiplo común más pequeño de los números de abajo, `x.denominator`. El de dos números es `a * b // mcd(a, b)`. Empieza con 1, y ve juntándolos uno a uno.
```

```empieza
from fractions import Fraction

def ajustar(tabla):
    limpia, rango = escalonar(tabla)
    partes = [-fila[-1] for fila in limpia[:rango]] + [Fraction(1)]
    veces = 1
    return [x * veces for x in partes]
```

```resuelto
from fractions import Fraction

def ajustar(tabla):
    limpia, rango = escalonar(tabla)
    partes = [-fila[-1] for fila in limpia[:rango]] + [Fraction(1)]
    veces = 1
    for x in partes:
        veces = veces * x.denominator // mcd(veces, x.denominator)
    return [x * veces for x in partes]
```

En clase de química se hace a tanteo. Con tres elementos se puede. Los programas de laboratorio lo hacen así, y no les importa que haya diez.

### Una fila por columna

Esta versión se ahorra una variable: en vez de `rango` usa `j` para saber dónde va cada fila. En los tres casos de abajo acierta.

```rompe
casos: escalonar([[2, 1], [1, 3]]) = ([[1, 0], [0, 1]], 2); escalonar([[1, 2, 3], [4, 5, 6], [7, 8, 9]]) = ([[1, 0, -1], [0, 1, 2], [0, 0, 0]], 2); escalonar([[1, 2], [3, 6]]) = ([[1, 2], [0, 0]], 1)
rompe: [[1, 2, 3], [2, 4, 1]]
vale: len(a) > 0 and len(a[0]) > 0 and all(len(f) == len(a[0]) for f in a) | Todas las filas tienen que medir lo mismo, y tiene que haber alguna.
pista: En los tres casos, si una columna se queda sin fila es la última. ¿Y si se queda sin fila una de en medio?
pista: Hacen falta tres columnas y dos filas. Al limpiar la segunda fila, tienen que irse dos números de golpe, y quedar el tercero.
```

```rota
from fractions import Fraction

def escalonar(a):
    a = [[Fraction(x) for x in fila] for fila in a]
    rango = 0
    for j in range(len(a[0])):
        p = j
        while p < len(a) and a[p][j] == 0:
            p += 1
        if p < len(a):
            a[j], a[p] = a[p], a[j]
            pivote = a[j][j]
            a[j] = [x / pivote for x in a[j]]
            for i in range(len(a)):
                if i != j:
                    factor = a[i][j]
                    a[i] = [x - factor * y for x, y in zip(a[i], a[j], strict=True)]
            rango += 1
    return a, rango
```

Al saltarse una columna se salta también una fila, y la que tenía algo que decir se queda sin mirar. En el determinante se podía hacer, porque si una columna fallaba ya no había que seguir.

Dos cuentas que **casi siempre** valen lo mismo son dos cuentas. Cuando veas que una variable sobra, busca primero el caso en el que no.
