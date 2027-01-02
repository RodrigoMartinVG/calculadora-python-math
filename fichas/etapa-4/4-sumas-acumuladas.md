# Sumas acumuladas
funcion: acumular
entradas: lista = [4, 2, 7, 1, 3]
columnas: x, sumas
resumen: Prepara una lista para sumar cualquier tramo con una sola resta.
aprendes: a hacer un trabajo una vez para no repetirlo en cada pregunta, y a decir sin confusiones dónde empieza y dónde acaba un tramo.
siguiente: Ya sabes lo que suma cualquier tramo. Queda la pregunta grande: cuál es el que más suma.

## A mano

El cuentakilómetros de una bici no sabe cuánto has hecho hoy. Solo sabe cuánto lleva **en total**. Esta semana has hecho 4, 2, 7, 1 y 3 kilómetros, y cada noche has apuntado lo que marcaba:

| Día | Kilómetros | Lo que marca |
|---|---|---|
| Antes de empezar | | 0 |
| Lunes | 4 | 4 |
| Martes | 2 | 6 |
| Miércoles | 7 | 13 |
| Jueves | 1 | 14 |
| Viernes | 3 | 17 |

¿Cuánto hiciste de martes a jueves?

La forma torpe es sumar día por día: 2 + 7 + 1. Con tres días no molesta. Si llevas un año apuntando y preguntas por 200 días seguidos, son 199 sumas. Y si después preguntas por otros 200, otra vez a empezar.

**Resta dos lecturas.** El jueves marcaba 14 y el lunes, 4. **14 − 4 = 10.** Una resta, sean tres días o doscientos.

Así se hace la factura de la luz. El contador nunca vuelve a cero: se apunta lo que marca, y se le resta lo que marcaba la vez anterior.

**Ahora tú.** Calcula de las dos formas lo que hiciste de miércoles a viernes. ¿Qué dos lecturas has restado?

```respuesta
Sumando, 7 + 1 + 3 = **11**. Restando, 17 − 6 = **11**: lo que marcaba el viernes menos lo que marcaba **el martes**, que es la noche antes de empezar el tramo.
```

```datos
acumular([4, 2, 7, 1, 3])[5] - acumular([4, 2, 7, 1, 3])[2] = 11
```

## Predecir

La lista de los totales tiene una casilla más que la original, porque empieza en 0. Con ella se puede volver atrás.

```partes
2: Antes de empezar, el contador marca 0
3: Pasar por cada día
4: Apuntar lo que marca ahora
5: Entregar todas las lecturas
```

```predecir
pregunta: `acumular` devolvió `[0, 5, 3, 7]`. ¿Cuál era el último número de la lista original?
respuesta: 4
comprobar: ultimo x acumular([5, -2, 4])
si 7: Eso es lo que suman todos. ¿Cuánto marcaba justo antes?
si 10: Se ha pasado del 3 al 7. No hay que sumarlos.
pista: En el último paso, el total pasó de 3 a 7.
explicacion: Se pasó de 3 a 7, así que se sumó un 4. Por lo mismo, el del medio era 3 − 5 = −2. Los totales guardan toda la información de la lista.
```

```repaso
pregunta: Con `s = acumular({lista})`, ¿cuánto vale `s[4] - s[1]`?
comprobar: da acumular({lista})[4] - acumular({lista})[1]
con: [4, 2, 7, 1, 3]; [5, 1, 1, 1, 9]; [10, -2, 3, -1]; [3, 6, 0, 2, 8]; [1, 2, 3, 4, 5]; [7, 4, 4, 4]
pista: `s[4]` es lo que suman los cuatro primeros, y `s[1]`, lo que vale el primero solo.
explicacion: A lo que suman los cuatro primeros se le quita el primero: quedan el segundo, el tercero y el cuarto. Con una sola resta se sabe cuánto suma cualquier tramo.
```

## Ejecutar

Cada total queda justo en la frontera entre dos números. Al terminar, arrastra los dos bordes del tramo y mira qué totales se restan.

```frases
2: Antes del primer número no hay nada sumado: el primer total es 0.
3 si len(sumas) > len(lista): No quedan números: el bucle termina.
3 si len(sumas) == 1: Se empieza por el primer número, el {lista[0]}.
3: Se pasa al siguiente número, el {lista[len(sumas) - 1]}.
4 si x < 0: Al último total, {sumas[-1]}, se le quita {-x}: queda {sumas[-1] + x}.
4: Al último total, {sumas[-1]}, se le suma {x}: queda {sumas[-1] + x}.
5: Ya están los {len(sumas)} totales.
fin si not lista: Devuelve {sumas}. No se ha movido, y marca 0.
fin si len(lista) > 3 and min(sumas) >= 0: Devuelve {sumas}. Del segundo al cuarto suman {sumas[4]} − {sumas[1]} = {sumas[4] - sumas[1]}, con una sola resta.
fin: Devuelve {sumas}. Con dos de estos totales y una resta sale cualquier tramo.
```

## Entender

**Por qué la suma de un tramo es una resta.** El total del jueves cuenta todo desde el principio. El del lunes también, pero se detiene antes. Lo que tienen en común se va al restar, y queda justo lo del medio.

**Para qué sirve el 0 del principio.** Sin él, un tramo que empieza en el primer número sería un caso aparte: no habría nada que restarle.

**Cuánto cuesta.** Una suma por número, una sola vez. Con diez veces más números, diez veces más trabajo. A partir de ahí, cada tramo cuesta una resta, mida lo que mida. Para un solo tramo no compensa. Para mil, sí.

```lineas
1: Define la función `acumular`, que recibe una lista de números.
2: La lista de totales empieza con un 0: antes de empezar no hay nada sumado.
3: Recorre los números de uno en uno.
4: Suma el número al último total y añade el resultado al final.
5: Devuelve la lista de totales.
```

```python-nuevo
`sumas[-1]`: El último elemento de una lista. Los números negativos cuentan desde el final: `[4, 2, 7][-1]` es `7`, y `[4, 2, 7][-2]` es `2`.
```

## Cambiar

Esta función recibe **la lista de totales** y dice cuánto suma el tramo que va de `desde` hasta justo antes de `hasta`, contando como en `range`. Ahora está mal. Arréglala sin ningún bucle.

```cambiar
funcion: suma_tramo
pista: En el dibujo, el tramo tiene un borde a cada lado, y cada borde tiene su total. Son `sumas[desde]` y `sumas[hasta]`.
casos: suma_tramo([0, 4, 6, 13, 14, 17], 1, 4) = 10; suma_tramo([0, 4, 6, 13, 14, 17], 0, 5) = 17; suma_tramo([0, 4, 6, 13, 14, 17], 2, 3) = 7; suma_tramo([0, 4, 6, 13, 14, 17], 2, 2) = 0
```

```inicio
def suma_tramo(sumas, desde, hasta):
    total = 0
    for i in range(desde, hasta):
        total += sumas[i]
    return total
```

```solucion
def suma_tramo(sumas, desde, hasta):
    return sumas[hasta] - sumas[desde]
```

Un bucle entero se ha convertido en una resta. El trabajo no desapareció: se hizo una vez, antes.

## Llevar al límite

```limite
acumular([]) = [0] | Correcto. No se sumó nada, y el total sigue siendo 0.
acumular([5, 2, 7, 1, 3]) = [0, 5, 7, 14, 15, 18] | Correcto, y caro. Solo se ha corregido el primer número, de 4 a 5, y cambian todos los totales de detrás. Cada corrección obliga a rehacerlos.
acumular([0.1, 0.2, 0.3]) = [0, 0.1, 0.30000000000000004, 0.6000000000000001] | Falla por muy poco. Con decimales, el error de cada suma se arrastra a las siguientes.
```

```arreglo
caso: acumular([0.1, 0.2, 0.3])
pista: Diez céntimos son 0,1 euros. ¿Hay algún decimal si se cuenta en céntimos?
idea: El dinero se suma en céntimos, que son enteros, y los enteros no pierden nada. Se pasa cada precio con `round`, y no con `int`: 0,29 × 100 da 28,999999999999996, e `int` se quedaría con 28.
prueba: acumular_en_centimos([0.1, 0.2, 0.3]) = [0, 10, 30, 60]; acumular_en_centimos([0.29, 1.15]) = [0, 29, 144]; acumular_en_centimos([]) = [0]
cuesta: Los totales van en céntimos. Se dividen entre 100 al enseñarlos, una sola vez y al final.
```

```arreglado
acumular_en_centimos
```

```python-nuevo
`round()`: El entero más cercano: `round(28.99)` es `29`, y `int(28.99)` es `28`.
```

Lo otro no se arregla cambiando una línea. Si los datos se corrigen a menudo, hace falta guardar los totales de otra manera, para que cada corrección toque solo unos pocos. A cambio, preguntar ya no es una sola resta, sino unas cuantas sumas. Existe: se llama árbol de Fenwick, y junta esta ficha con la del cambio de base.

**Ya sabes** preparar los datos antes de preguntar. Es lo mismo que hacías al ordenar para buscar después: se paga una vez, y cada pregunta sale casi gratis.

**Hoy** se hace también con fotos. Una tabla de totales, de arriba abajo y de izquierda a derecha, da lo que suma cualquier rectángulo mirando cuatro números, sea del tamaño que sea. En 2001, Paul Viola y Michael Jones la usaron para encontrar caras en un vídeo mientras se grababa. OpenCV, la librería de imágenes, la trae con el nombre de `integral`.

## Variantes

La oficial aprovecha el total anterior. Compárala con la que no aprovecha nada, y con otra que hace más sumas y puede acabar antes.

### Sumar cada vez desde el principio

La forma torpe: para cada total, vuelta a empezar desde el primer número.

```variante
funcion: acumular_desde_cero
tipo: Punto de partida
mide: sumas = 4; sumas = 6
datos: [4, 2, 7, 1, 3]; [1, 2, 3, 4, 5, 6, 7, 8, 9, 10]
iguales: True
```

```predecir
pregunta: Con `[4, 2, 7, 1]`, ¿cuántas sumas hace, en la línea 6?
respuesta: 10
comprobar: veces 6 acumular_desde_cero([4, 2, 7, 1])
si 4: Esas son las de la oficial: una por número.
si 16: Eso sería sumar los cuatro cada vez. El primer total suma uno; el segundo, dos…
pista: Para el primer día suma 1 número. Para el segundo, 2. ¿Y para los otros dos?
explicacion: 1 + 2 + 3 + 4. Con el doble de números sale casi cuatro veces más.
```

Con 1000 números son 500 500 sumas, contra 1000. Este error se escribe sin querer. Pasa cada vez que se pone `sum(lista[:k])` dentro de un bucle: hay otro bucle ahí dentro, y no se ve.

```datos
1000 * 1001 // 2 = 500500
veces(4, "acumular(list(range(1000)))") = 1000
```

### Por rondas

En la primera ronda, cada casilla suma la que tiene justo antes. En la segunda, la que está 2 lugares antes. En la tercera, 4. Mira cómo se van llenando de izquierda a derecha:

| | | | | | | |
|---|---|---|---|---|---|---|
| Al empezar | 0 | 4 | 2 | 7 | 1 | 3 |
| Sumando la de 1 antes | 0 | 4 | 6 | 9 | 8 | 4 |
| Sumando la de 2 antes | 0 | 4 | 6 | 13 | 14 | 13 |
| Sumando la de 4 antes | 0 | 4 | 6 | 13 | 14 | 17 |

```variante
funcion: acumular_por_rondas
tipo: Otra idea
mide: sumas = 4; sumas = 8
datos: [4, 2, 7, 1, 3]; [1, 2, 3, 4, 5, 6, 7, 8, 9, 10]
iguales: True
```

```predecir
pregunta: Con 7 números, y el 0 delante, hay 8 casillas. ¿Cuántas rondas hacen falta?
respuesta: 3
comprobar: vueltas acumular_por_rondas([4, 2, 7, 1, 3, 5, 6])
si 7: En cada ronda el salto se duplica. No va de uno en uno.
si 4: Con saltos de 1, de 2 y de 4 ya se llega a todas.
pista: Los saltos son 1, 2, 4… y se detiene cuando el salto se sale de las 8 casillas.
explicacion: Saltos de 1, 2 y 4. Después de cada ronda, cada casilla ha juntado el doble que antes.
```

Hace más sumas: con cinco números, 11 en lugar de 5. ¿Para qué sirve entonces? Las de una misma ronda no dependen unas de otras: con mil manos se harían todas a la vez. Una tarjeta gráfica tiene miles. Con un millón de números, la oficial hace un millón de sumas en fila, y esta, 20 rondas. **Trabajar más y esperar menos** es a veces un buen trato.

```datos
veces(8, "acumular_por_rondas([4, 2, 7, 1, 3])") = 11
```

### Cuál usar

| Si… | Usa |
|---|---|
| Vas a preguntar por muchos tramos | `acumular`, una vez |
| Son precios, o cualquier cosa con decimales fijos | `acumular_en_centimos`, el arreglo de «Llevar al límite» |
| Hay miles de sumas que se pueden hacer a la vez | La idea de `acumular_por_rondas` |
| Quieres la más fácil de entender, y la lista es corta | `acumular_desde_cero` |
| Solo quieres un tramo, y una vez | `sum(lista[desde:hasta])`, y ya está |
| Es para un programa tuyo | `accumulate` o `cumsum`. Es lo que sigue, «En la práctica» |

## En la práctica

Está hecho en Python, en `numpy` y en `pandas`. En cada sitio se llama de una manera y empieza de otra.

### Lo que se usa

`accumulate`, de [itertools](libreria/itertools), si trabajas con listas:

```python
from itertools import accumulate

list(accumulate([4, 2, 7, 1, 3], initial=0))
```

```salida
[0, 4, 6, 13, 14, 17]
```

Y `cumsum`, de [numpy](libreria/numpy), si son arrays:

```python
import numpy as np

np.cumsum([4, 2, 7, 1, 3])
```

```salida
array([ 4,  6, 13, 14, 17])
```

`cumsum` no pone el 0 del principio, y `accumulate` tampoco si no se lo pides.

```python-nuevo
`from itertools import accumulate`: Va dando los totales de uno en uno. Con `list` se juntan.
`initial=0`: Con qué se empieza. Es el 0 de la línea 2.
`np.cumsum()`: Los totales, en un array.
```

### Qué hace distinto

El método es el tuyo. Pero `accumulate` **no guarda la lista de totales**: calcula cada uno cuando se lo piden. Así puede acumular unos datos que no caben en la memoria, o que todavía no han terminado de llegar, como las ventas de hoy.

### Cuánto se gana

```ventaja
pregunta: Con 100 000 números, ¿cuánto más rápido será `accumulate`?
una: acumular(lista)
otra: list(accumulate(lista, initial=0))
crece: números
con: 10, 1000, 100000
hasta: 1000000
importa: from itertools import accumulate
importa: import random
prepara: lista = [random.randrange(100) for _ in range(n)]
da: 1.1 a 2
al crecer: se detiene
explicacion: Poco, y ahí se queda: no llega al doble. Las dos hacen una suma por número y crean la misma lista. Lo que valía la pena ya lo ha hecho el método: el ahorro está en las preguntas que vienen después, que cuestan una resta con cualquiera de las dos.
```

### Qué límites quita

```destinos
acumular([0.1, 0.2, 0.3]) = [0, 0.1, 0.30000000000000004, 0.6000000000000001] → list(accumulate([0.1, 0.2, 0.3], initial=0)) = [0, 0.1, 0.30000000000000004, 0.6000000000000001] | Sigue | Hace las mismas sumas, y arrastra el mismo error. Los céntimos los tienes que poner tú.
list(accumulate([4, 2, 7])) = [4, 6, 13] | Aparece | Sin `initial=0` falta el primer 0, y con la misma resta te sale otro tramo.
np.cumsum([2000000000, 2000000000]).tolist() = [2000000000, -294967296] | Aparece | Los enteros de `numpy` tienen un tamaño fijo. En esta página llegan a unos 2147 millones, y si te pasas salen negativos, sin avisar. En tu ordenador el tope suele estar mucho más lejos.
```

### Una costumbre: decir si el último cuenta

«Del 1 al 4» puede ser tres días o cuatro. Aquí las dos preguntas parecen la misma:

```python
import pandas as pd

km = pd.Series([4, 2, 7, 1, 3])
sum(km.iloc[1:4]), sum(km.loc[1:4])
```

```salida
(10, 13)
```

Con `.iloc` el último no entra, y con `.loc`, sí. En `range`, en los trozos de una lista y en casi todo Python, no entra. Tiene dos ventajas: `hasta - desde` es cuánto mide el tramo, y dos tramos seguidos, como `[0:4]` y `[4:8]`, encajan sin repetir ninguno.

Fuera de Python hay de todo. En una base de datos, `BETWEEN 1 AND 4` incluye el 4. Cuando tu función reciba un principio y un final, dilo en su explicación: «hasta el día 4, sin contarlo».

```python-nuevo
`pd.Series()`: Una lista de `pandas`, la librería de las tablas de datos. Cada casilla tiene su etiqueta, y si no le das ninguna, son 0, 1, 2…
`.iloc`: Pide casillas por su posición. El final no entra.
`.loc`: Las pide por su etiqueta. El final sí entra.
```

### Cuándo escribir la tuya

Para sumar, casi nunca. Pero si la entiendes, la puedes cambiar: por ejemplo, para que el total no pueda bajar de 0. Es justo la ficha siguiente.

## Resolver

Cuatro problemas, de menos a más, y al final una función con un fallo, para romperla. No hacen falta para seguir.

### Cuánto llovió

Una estación apunta los litros de lluvia de cada día. Le hacen muchas preguntas del tipo «¿cuánto llovió del día 2 al 5?», con los días contados desde el 1 y **los dos incluidos**. Escribe `lluvia`, que recibe la lista de litros y la de preguntas, y devuelve una lista con las respuestas.

```problema
clase: Usarlo
casos: lluvia([3, 0, 5, 2, 8], [[1, 2], [3, 5], [4, 4]]) = [3, 15, 2]; lluvia([1, 1, 1], [[1, 3]]) = [3]; lluvia([7], [[1, 1]]) = [7]; lluvia([2, 4, 6, 8], [[2, 3], [1, 4], [4, 4], [1, 1]]) = [10, 20, 8, 2]
pista: Los totales están bien. Pero al preguntar por un solo día contesta 0. ¿Qué lectura hay que restar?
pista: La de antes de que empezara el primer día: `sumas[primero - 1]`.
```

```empieza
def lluvia(litros, preguntas):
    sumas = acumular(litros)
    respuestas = []
    for primero, ultimo in preguntas:
        respuestas.append(sumas[ultimo] - sumas[primero])
    return respuestas
```

```resuelto
def lluvia(litros, preguntas):
    sumas = acumular(litros)
    respuestas = []
    for primero, ultimo in preguntas:
        respuestas.append(sumas[ultimo] - sumas[primero - 1])
    return respuestas
```

El 0 del principio vuelve a ahorrar un caso aparte: para el día 1 se resta `sumas[0]`. Y equivocarse en uno, como hacía el código del comienzo, es de los fallos más comunes que hay. Se ve enseguida si pruebas con un tramo de un solo día.

### Lo que se gastó cada día

Alguien apunta cada noche lo que marca el contador del agua: 1200, 1208, 1215… Escribe `gasto_por_dia`, que recibe las lecturas y devuelve cuánto se gastó entre cada una y la siguiente.

```problema
clase: Darle la vuelta
casos: gasto_por_dia([1200, 1208, 1215, 1215, 1230]) = [8, 7, 0, 15]; gasto_por_dia([0, 4, 6, 13, 14, 17]) = [4, 2, 7, 1, 3]; gasto_por_dia([10, 11]) = [1]; gasto_por_dia([500]) = []
pista: `acumular` va de los días a los totales. Aquí se pide el camino contrario. ¿Qué hiciste en «Predecir»?
pista: Restar a cada lectura la anterior. Con 5 lecturas salen 4 días, así que se empieza por la segunda.
```

```empieza
def gasto_por_dia(lecturas):
    return acumular(lecturas)
```

```resuelto
def gasto_por_dia(lecturas):
    gastos = []
    for i in range(1, len(lecturas)):
        gastos.append(lecturas[i] - lecturas[i - 1])
    return gastos
```

Acumular y sacar las diferencias se deshacen la una a la otra. En el segundo caso vuelve a salir la semana en bici. En la etapa 5, con curvas, se llamarán integral y derivada.

### Las camas ocupadas

Un hotel tiene apuntadas las reservas: `[0, 3]` es alguien que entra el día 0 y se va el 3, así que duerme las noches 0, 1 y 2. Escribe `ocupacion`, que recibe cuántas noches hay y la lista de reservas, y devuelve cuánta gente duerme cada noche.

```problema
clase: Darle la vuelta
casos: ocupacion(5, [[0, 3], [1, 2], [2, 5]]) = [1, 2, 2, 1, 1]; ocupacion(4, [[1, 3], [1, 3], [3, 4]]) = [0, 2, 2, 1]; ocupacion(4, [[0, 4]]) = [1, 1, 1, 1]; ocupacion(3, []) = [0, 0, 0]; ocupacion(1, [[0, 1]]) = [1]
pista: Podrías recorrer todas las noches de cada reserva. Pero de una noche a otra solo cambian los que entran y los que se van.
pista: Apunta un 1 el día que alguien entra y quita 1 el día que se va. Lo que hay cada noche es lo acumulado hasta ahí, sin el 0 del principio.
```

```empieza
def ocupacion(noches, reservas):
    cambios = [0] * (noches + 1)
    for entra, sale in reservas:
        cambios[entra] += 1
    return cambios[:noches]
```

```resuelto
def ocupacion(noches, reservas):
    cambios = [0] * (noches + 1)
    for entra, sale in reservas:
        cambios[entra] += 1
        cambios[sale] = cambios[sale] - 1
    return acumular(cambios)[1:noches + 1]
```

Es la idea al revés: antes se acumulaba para no recorrer el tramo al **leerlo**, y ahora, para no recorrerlo al **escribirlo**. Una estancia de un año cuesta dos apuntes, igual que la de una noche.

### Los mejores días seguidos

Tu teléfono apunta los pasos de cada día. Escribe `mejores_dias`, que recibe la lista de pasos y cuántos días mirar. Con un 2, busca los dos días seguidos en los que más anduviste, y devuelve los pasos de los dos juntos.

```problema
clase: Combinarlo
casos: mejores_dias([5, 1, 8, 2, 9, 3], 2) = 12; mejores_dias([5, 1, 8, 2, 9, 3], 1) = 9; mejores_dias([5, 1, 8, 2, 9, 3], 6) = 28; mejores_dias([9, 1, 1], 2) = 10; mejores_dias([1, 1, 1, 9], 3) = 11; mejores_dias([4], 1) = 4; mejores_dias([0, 0, 0], 2) = 0
pista: Este código va a saltos: del día 0 al 2, del 2 al 4… Los mejores dos días pueden empezar en uno impar.
pista: Prueba todos los finales, de `cuantos` hasta el último total. Cada tramo es `sumas[hasta] - sumas[hasta - cuantos]`, y hay que recordar el mejor.
```

```empieza
def mejores_dias(pasos, cuantos):
    mejor = 0
    for desde in range(0, len(pasos), cuantos):
        mejor = max(mejor, sum(pasos[desde:desde + cuantos]))
    return mejor
```

```resuelto
def mejores_dias(pasos, cuantos):
    sumas = acumular(pasos)
    mejor = 0
    for hasta in range(cuantos, len(sumas)):
        mejor = max(mejor, sumas[hasta] - sumas[hasta - cuantos])
    return mejor
```

Se combina con el mejor hasta ahora. Cuesta lo mismo buscar los mejores 2 días que los mejores 100: una resta por cada final. ¿Y si no te dicen cuántos días? Es la ficha siguiente.

### La última siempre es la mayor

Al ir sumando, el total nunca baja. Por eso esta función toma la mayor de las sumas que lleva, segura de que es la última.

```rompe
casos: acumular([3, 1, 4]) = [0, 3, 4, 8]; acumular([0, 5]) = [0, 0, 5]; acumular([]) = [0]
rompe: [5, -2, 1]
pista: ¿De verdad no baja nunca? Depende de lo que se sume.
pista: Hace falta un número que haga bajar el total, y otro detrás.
```

```rota
def acumular(lista):
    sumas = [0]
    for x in lista:
        sumas.append(max(sumas) + x)
    return sumas
```

Con un número negativo el total baja, y la última suma ya no es la mayor: se sigue sumando desde la mayor, y no desde la última. El negativo solo no basta. Si es el último de la lista, no hay nada detrás que salga mal.

La frase «el total nunca baja» era verdad en los casos que se le ocurrieron a quien la escribió. Romper un código es buscar qué está dando por hecho.
