# Generar subconjuntos
funcion: subconjuntos
entradas: lista = [1, 2, 5]
resumen: Hace la lista de todas las maneras de elegir unas cosas sí y otras no. Cada cosa nueva duplica las que había.
aprendes: a mirar todas las combinaciones, y a escribir una lista entera en una sola línea.
siguiente: Con todos los órdenes se calcula un número que dice si con unos datos se puede saber lo que falta.

## A mano

Llevas tres monedas en el bolsillo: una de 1, una de 2 y una de 5. **¿Qué cantidades puedes pagar justas?**

Puedes no poner ninguna, poner una, poner dos o ponerlas todas. Para no olvidar ninguna manera, hazlo moneda a moneda. Con cada una solo hay dos opciones: **entra o no entra**.

Empieza sin monedas: solo se puede poner nada. Ahora llega la de 5. Todo lo que se podía antes se sigue pudiendo, y además se puede poner lo mismo **con la de 5 encima**.

| Monedas | Se puede poner |
|---|---|
| ninguna | nada |
| la de 5 | nada; 5 |
| la de 2 y la de 5 | nada; 5; 2; 2 y 5 |

Con cada moneda nueva hay el doble: las de antes, sin ella, y las de antes, con ella.

A cada una de esas maneras de elegir se la llama un **subconjunto**. Aquí el orden no cuenta: poner la de 2 y la de 5 es lo mismo que poner la de 5 y la de 2.

**Ahora tú.** Añade la moneda de 1. ¿Cuántas maneras hay, y cuánto suma cada una? Si después encuentras una de 10, ¿cuántas habrá?

```respuesta
Hay **8** maneras, y cada una da una cantidad distinta:

| Sin la de 1 | Suma | Con la de 1 | Suma |
|---|---|---|---|
| nada | 0 | 1 | 1 |
| 5 | 5 | 1 y 5 | 6 |
| 2 | 2 | 1 y 2 | 3 |
| 2 y 5 | 7 | 1, 2 y 5 | 8 |

Con la de 10 habrá **16**.
```

```datos
len(subconjuntos([1, 2, 5])) = 8
len(subconjuntos([1, 2, 5, 10])) = 16
sorted(map(sum, subconjuntos([1, 2, 5]))) == [0, 1, 2, 3, 5, 6, 7, 8] = True
```

## Predecir

La función aparta la primera moneda, pide todas las maneras de elegir entre las demás, y después las repite con esa moneda puesta.

```partes
2-3: Sin monedas solo se puede no poner nada
4: Todas las maneras sin la primera
5: Las mismas, con la primera delante
6: Unas y otras
```

```predecir
pregunta: ¿Cuántas listas devuelve `subconjuntos([1, 2, 5, 10, 20])`?
respuesta: 32
comprobar: da len(subconjuntos([1, 2, 5, 10, 20]))
si 5: Eso sería elegir una sola moneda. También se pueden poner dos, tres, todas o ninguna.
si 10: Con cada moneda no se añaden dos: se dobla todo lo que había.
si 16: Esas son con cuatro monedas. La quinta las vuelve a doblar.
si 31: Falta una, la que siempre se olvida: no poner ninguna.
si 25: Cada moneda dobla lo que había. Empieza en 1, sin monedas.
si 120: Esos son los órdenes. Aquí el orden da igual.
pista: Sin monedas hay 1. Con una, 2. Con dos, 4. Sigue hasta cinco.
explicacion: 1, 2, 4, 8, 16 y 32. Cada moneda dobla las maneras que había.
```

```repaso
pregunta: ¿Cuántas listas devuelve `subconjuntos({lista})`?
comprobar: da len(subconjuntos({lista}))
con: [4]; [3, 8]; [6, 1, 9]; [7, 2, 5, 3]; [1, 2, 3, 4, 5, 6]; [9, 4, 8]; [1, 2, 3, 4, 5, 6, 7]
pista: Cada elemento entra o no entra: con cada uno se dobla lo que había. Con la lista vacía hay una.
explicacion: Con `n` elementos son `2**n`. Cuenta también la que no elige ninguno.
```

## Ejecutar

Cada fila es una manera de elegir, y cada columna, una moneda. Las filas aparecen cuando las llamadas van contestando, y en cada una se copian todas las que había, con una moneda más.

```frases
2 si veces[2] == 1 and lista == []: La primera llamada recibe una lista vacía.
2 si veces[2] == 1: La primera llamada recibe {len(lista)} monedas: {lista}.
2 si lista == []: Otra llamada. Ya no queda ninguna moneda.
2: Otra llamada, sin la que se apartó. Recibe {lista}.
3: Sin monedas hay una sola manera de elegir: no poner nada.
4: Aparta la de {lista[0]}. Pide todas las maneras de elegir entre las demás, {lista[1:]}, y espera.
5 si len(sin) == 1: Le han devuelto una sola, la de no poner nada. A una copia le pone la de {lista[0]}.
5: Le han devuelto {len(sin)}. A una copia de cada una le pone la de {lista[0]}.
6: Junta las que no llevan la de {lista[0]} con las que sí: {len(sin)} y {len(con)}.
fin si lista == []: Devuelve 1 fila. Es la lista vacía, metida en otra.
fin: Devuelve {len(sin) + len(con)} filas. Son todas las maneras, desde no poner nada hasta ponerlo todo.
```

```pregunta
4 si veces[4] == 1 and len(lista) > 1: ¿Qué monedas llevará la última fila que salga?
opciones: {["Ninguna", f"Solo la de {lista[0]}", "Todas"]}
respuesta: {"Todas"}
comprobar: {"Todas" if fin["con"][-1] == fin["lista"] else "Otras"}
acierto: Las que llevan la de {lista[0]} van detrás de las que no. Y la última de esas lleva también todas las demás.
fallo si dicha == "Ninguna": Esa es la primera: es lo único que se puede hacer sin monedas.
fallo: Esa es la primera de las que llevan la de {lista[0]}. Detrás van las mismas, con más monedas.
```

Al terminar, lee las filas de arriba abajo como si «entra» fuese un 1 y «no entra» un 0. ¿Te suena? Prueba también con una moneda más: toca el 4.

## Entender

**Dos mitades iguales.** Todas las maneras de elegir se reparten en dos: las que no llevan la primera moneda y las que sí. Las primeras son, exactamente, las maneras de elegir entre las demás. Y las segundas son esas mismas, con la primera puesta. Por eso basta con **una sola llamada**: la otra mitad se copia.

**Por qué se dobla.** Cada moneda es una pregunta de sí o no, y las respuestas de una no dependen de las otras. Con 3 monedas son 2 × 2 × 2.

**Son los números en binario.** Un subconjunto es una fila de ceros y unos, como los de la ficha de las bases. Por eso hay tantos como números se pueden escribir con esas cifras: con 3 cifras, los 8 que van del 0 al 7. Y salen en orden, del 000 al 111.

**Crece, pero menos que los órdenes.** Con 10 cosas hay 1024 subconjuntos y más de tres millones y medio de órdenes. Con 20 ya son 1 048 576 subconjuntos. Se puede llegar algo más lejos, pero no mucho: cada cosa que se añade cuesta el doble.

```datos
len(subconjuntos(list(range(10)))) = 1024
2**20 = 1048576
factorial(10) > 3500000 = True
```

```lineas
1: Define `subconjuntos`, que recibe una lista.
2: ¿No queda nada entre lo que elegir?
3: Entonces hay una sola manera, que es no elegir nada. Una lista con una lista vacía dentro.
4: Todas las maneras de elegir entre las demás, sin contar con la primera.
5: Por cada una de esas, otra igual con la primera delante.
6: Las devuelve todas: primero las que no la llevan y después las que sí.
```

```python-nuevo
`[x * 2 for x in lista]`: Una lista nueva, hecha con lo que se pone delante del `for`, una vez por cada elemento. Se llama **comprensión**. Hace lo mismo que empezar con `[]` y añadir con `append`, en una línea. Con un `if` al final, como en `[x for x in lista if x > 2]`, solo entran los que lo cumplen.
```

## Cambiar

En un grupo de 20 personas hay que elegir a 2. No hacen falta todas las maneras de elegir, solo las que tienen dos. Escribe `de_tamano`, que recibe la lista y cuántos se eligen. Con 20 y 2 también tiene que contestar.

```cambiar
funcion: de_tamano
pista: Si se elige al primero, ¿cuántos faltan por elegir entre los demás? ¿Y si no se le elige? Hacen falta dos llamadas distintas, y dos maneras de parar.
casos: de_tamano([1, 2, 3], 2) = [[2, 3], [1, 3], [1, 2]]; de_tamano([1, 2, 3], 1) = [[3], [2], [1]]; de_tamano([4, 5], 0) = [[]]; de_tamano([4, 5], 2) = [[4, 5]]; de_tamano([4], 3) = []; len(de_tamano(list(range(20)), 2)) = 190
```

```inicio
def de_tamano(lista, cuantos):
    if lista == []:
        return [[]]
    sin = de_tamano(lista[1:], cuantos)
    con = [[lista[0]] + elegidos for elegidos in sin]
    return sin + con
```

```solucion
def de_tamano(lista, cuantos):
    if cuantos == 0:
        return [[]]
    if len(lista) < cuantos:
        return []
    sin = de_tamano(lista[1:], cuantos)
    con = [[lista[0]] + elegidos for elegidos in de_tamano(lista[1:], cuantos - 1)]
    return sin + con
```

También se puede hacer la lista entera y quedarse con las que miden dos. Pero son un millón, para quedarse con 190. Aquí las ramas que no pueden acabar bien no se empiezan: si no quedan bastantes, se devuelve `[]`, que quiere decir «de ninguna manera».

## Llevar al límite

```limite
subconjuntos([]) = [[]] | Correcto. Si no hay nada entre lo que elegir, solo se puede no elegir nada.
subconjuntos([2, 2]) = [[], [2], [2], [2, 2]] | Falla, si las dos monedas son iguales. Poner una o poner la otra se ve igual, y sale dos veces.
subconjuntos(list(range(40)))[:1] = LIMITE | La página se detiene antes. Son más de un billón de listas: para guardarlas harían falta más de doscientos discos de un terabyte.
```

```arreglo
caso: subconjuntos([2, 2])
pista: Con dos monedas iguales no hay que preguntar cuál entra, sino cuántas.
idea: Se apartan todas las que son iguales que la primera. En lugar de «entra o no entra», se prueba con ninguna, con una, con dos… hasta las que haya.
prueba: subconjuntos_sin_repetir([2, 2]) = [[], [2], [2, 2]]; subconjuntos_sin_repetir([1, 2]) = [[], [2], [1], [1, 2]]; subconjuntos_sin_repetir([]) = [[]]; len(subconjuntos_sin_repetir([1, 1, 1, 1, 1])) = 6
cuesta: Hay que buscar los iguales. A cambio, con cinco monedas de 1 da 6 maneras, y no 32.
```

```arreglado
subconjuntos_sin_repetir
```

```arreglo
caso: subconjuntos(list(range(40)))[:1]
pista: Cada subconjunto es un número en binario. Si sabes qué número quieres, ¿hace falta pasar por los anteriores?
idea: Sacar las cifras del número, de derecha a izquierda, como en la ficha de las bases. Donde hay un 1, esa cosa entra.
prueba: subconjunto_numero(5, [1, 2, 5]) = [1, 5]; subconjunto_numero(0, [1, 2, 5]) = []; subconjunto_numero(2**40 - 1, list(range(40)))[:3] = [0, 1, 2]
cuesta: Da uno, y no todos. Pero así se pueden recorrer sin guardar ninguno: se cuenta, y ya está.
```

```arreglado
subconjunto_numero
```

**Ya sabes** recorrer todas las maneras de elegir, y calcular antes si va a dar tiempo.

**Hoy** los permisos de un archivo se guardan así. Leer, escribir y ejecutar son tres preguntas de sí o no: ocho combinaciones, y a cada una le toca un número del 0 al 7. En Linux y en Mac, `chmod 755` son tres de esos números: el del dueño, el de su grupo y el de los demás. El 7 es 111, todo permitido. El 5 es 101: leer sí, escribir no, ejecutar sí.

## Variantes

Las tres dan todas las maneras de elegir. La primera cambia la recursión por un bucle, la segunda, por contar, y la tercera las pone en un orden muy particular.

### Con un bucle

Las llamadas bajan hasta la lista vacía y todo el trabajo se hace al volver. Se puede empezar directamente por ahí.

```variante
funcion: subconjuntos_con_bucle
tipo: Escrita de otra forma
mide: llamadas = 2; vueltas = 3
datos: [1, 2, 5]; [7]; [1, 2, 3, 4, 5]
iguales: True
```

```predecir
pregunta: Con 10 elementos, ¿cuántas vueltas da el bucle?
respuesta: 10
comprobar: vueltas subconjuntos_con_bucle([1, 2, 3, 4, 5, 6, 7, 8, 9, 10])
si 1024: Esas son las listas que salen. En cada vuelta se hacen muchas de golpe.
si 11: Esas son las llamadas de la oficial, que hace una más para la lista vacía.
pista: ¿Qué recorre el `for`?
explicacion: Una por elemento. Pero cada vuelta trabaja el doble que la anterior.
```

Pocas vueltas no quiere decir poco trabajo. La última vuelta hace 512 listas, tantas como todas las anteriores juntas y una más.

```datos
2**9 = 512
2**15 = 32768
factorial(15) // factorial(3) // factorial(12) = 455
```

### Contando en binario

Si cada subconjunto es un número, basta con contar de 0 hasta el último, y leer las cifras de cada uno.

```variante
funcion: subconjuntos_contando
tipo: Otra idea
mide: llamadas = 2; cifras = 6
datos: [1, 2, 5]; [7]; [1, 2, 3, 4, 5]
iguales: True
```

```predecir
pregunta: En `subconjuntos_contando([4, 2, 1])`, ¿cuánto suma la lista que ocupa la posición 5?
respuesta: 5
comprobar: da sum(subconjuntos_contando([4, 2, 1])[5])
si 7: Esa es la suma de las tres. El 5, en binario, tiene un cero.
si 6: El 5 es 101 en binario: el de en medio no entra.
si 3: El 5 en binario es 101. La primera cifra es la del 4.
pista: Escribe el 5 en binario, y ponlo debajo de 4, 2 y 1.
explicacion: 5 es 101: entran el 4 y el 1. Con 4, 2 y 1, cada lista suma justo su número: eso es escribir en binario.
```

No guarda nada de una para la siguiente, así que se puede partir el trabajo: un ordenador cuenta hasta la mitad y otro sigue desde ahí.

### Cambiando solo una cosa

En la oficial, del 011 al 100 cambian las tres. Si en cada llamada se le da la vuelta a la segunda mitad, cada manera de elegir se distingue de la anterior en **una sola cosa**.

```variante
funcion: subconjuntos_cambiando_una
tipo: Otra idea
mide: llamadas = 2; llamadas = 2
datos: [1]; [1, 2]; [1, 2, 5]
iguales: len(lista) < 2
```

```predecir
pregunta: Con `[1, 2, 5]`, la oficial acaba con las tres monedas. ¿Cuántas tiene la última lista de esta?
respuesta: 1
comprobar: da len(subconjuntos_cambiando_una([1, 2, 5])[7])
si 3: Esa es la última de la oficial. Aquí la segunda mitad va al revés.
si 0: La lista vacía es la primera. En la segunda mitad todas llevan la primera moneda.
si 2: La segunda mitad se hace con la primera al revés: la última sale de la que iba primero, que era la vacía.
pista: La segunda mitad son las de la primera mitad, del final al principio, con el 1 puesto. ¿De cuál sale la última?
explicacion: Sale de la lista vacía, que era la primera, con el 1 puesto. Desde ahí, quitando el 1, se vuelve al principio.
```

Se llama **código Gray**, y se usa en los mandos que giran. Si al pasar de una posición a otra cambiasen tres sensores, y uno tardase un poco más, se leería una posición disparatada. Cambiando uno solo, el error es como mucho de un paso.

Y mira qué cambia cada vez, con tres cosas: la tercera, la segunda, la tercera, la primera, la tercera, la segunda, la tercera. Es el orden en el que se mueven los discos en las torres de Hanoi.

### Cuál usar

| Si… | Usa |
|---|---|
| Quieres ver por qué se doblan | `subconjuntos` |
| Hay cosas repetidas | `subconjuntos_sin_repetir`, un arreglo de «Llevar al límite» |
| Solo quieres las de un tamaño | `de_tamano`, la de «Cambiar» |
| Son muchas, y las vas a mirar de una en una | `subconjunto_numero`, el otro arreglo |
| Prefieres no usar recursión | `subconjuntos_con_bucle` |
| Vas a repartir el trabajo | `subconjuntos_contando` |
| Cambiar una cosa cuesta, y quieres cambiar las menos posibles | `subconjuntos_cambiando_una` |
| Es para un programa tuyo | `combinations`, de `itertools`. Es lo que sigue, «En la práctica» |

## En la práctica

### Lo que se usa

`combinations`, también en `itertools`. Da las de un tamaño, así que para tenerlas todas se piden tamaño a tamaño:

```python
from itertools import combinations

todas = []
for cuantas in range(4):
    todas += combinations([1, 2, 5], cuantas)
todas
```

```salida
[(), (1,), (2,), (5,), (1, 2), (1, 5), (2, 5), (1, 2, 5)]
```

```python-nuevo
`from itertools import combinations`: Va dando todas las maneras de elegir `k` cosas, sin importar el orden. Cada una es una tupla. La que tiene un solo elemento se escribe con una coma, `(1,)`, para que no parezca un paréntesis cualquiera.
`lista += otra`: Con una lista, añade al final todo lo que haya en la otra, de uno en uno.
```

### Qué hace distinto

Es como tu `de_tamano`: no hace las demás para tirarlas después. Y las da de una en una, sin guardarlas. Salen en otro orden, de menor a mayor si la lista ya lo estaba.

¿Por qué no hay una función que las dé todas? La documentación de Python la enseña como receta, con el nombre de `powerset`, y son un par de líneas como las de arriba. Casi nunca se quieren todas: se quiere un equipo de cinco o una mano de siete cartas.

### Cuánto se gana

```ventaja
pregunta: Para elegir a 3 entre 15, ¿cuánto más rápida será `combinations` que hacerlas todas y quedarse con las de 3?
una: sorted([x for x in subconjuntos(lista) if len(x) == 3])
otra: list(map(list, combinations(lista, 3)))
crece: personas
con: 5, 10, 15
hasta: 18
importa: from itertools import combinations
prepara: lista = list(range(n))
da: 20 a 2000
al crecer: se dispara
explicacion: Cientos de veces, y crece con cada persona. Hay 455 maneras de elegir a 3 entre 15, y `combinations` hace esas. La otra hace las 32 768 maneras de elegir a cuantas sean, y tira casi todas. No gana por ser de librería: tu `de_tamano` también se las ahorra.
```

### Qué límites quita

```destinos
subconjuntos(list(range(40)))[:1] = LIMITE → next(combinations(range(40), 20))[:3] = (0, 1, 2) | Desaparece | No las guarda. Pero de 20 en 20 siguen siendo 137 846 millones: verlas todas llevaría horas.
subconjuntos([2, 2]) = [[], [2], [2], [2, 2]] → list(combinations([2, 2], 1)) = [(2,), (2,)] | Sigue | Mira en qué posición está cada una, y no cuánto vale.
list(combinations([1, 2, 5], 4)) = [] | Aparece | Pedir más de las que hay no es un error: hay cero maneras, y da una lista vacía.
```

### Una costumbre: saber cuántas tienen que salir

```python
import math
from itertools import combinations

equipos = list(combinations(range(20), 2))
assert len(equipos) == math.comb(20, 2)
assert len(subconjuntos([1, 2, 3, 4, 5])) == 2**5
len(equipos)
```

```salida
190
```

Mirar 190 equipos uno a uno para ver si falta alguno no lo hace nadie. Contarlos, sí. Casi siempre se puede calcular por otro camino **cuántas** respuestas tiene que haber, aunque no se sepa cuáles son. Si no salen tantas, falta alguna o sobra.

No lo prueba todo: podrían salir 190 y que una estuviese dos veces. Pero encuentra la mayoría de los fallos, y cuesta una línea.

### Cuándo escribir la tuya

Cuando se pueda **parar antes**. Si buscas monedas que sumen 7 y ya llevas 8, da igual lo que venga después. `combinations` te daría todas esas también, y tendrías que mirarlas para tirarlas.

## Resolver

Cuatro problemas, de menos a más, y al final una función con un fallo, para romperla. No hacen falta para seguir.

### Lo que se puede pagar

¿Qué cantidades se pueden pagar justas con las monedas que llevas? Escribe `cantidades`, que recibe las monedas y devuelve todas las cantidades, de menor a mayor y sin repetir. El 0 también cuenta.

```problema
clase: Usarlo
casos: cantidades([1, 2, 5]) = [0, 1, 2, 3, 5, 6, 7, 8]; cantidades([2, 2]) = [0, 2, 4]; cantidades([]) = [0]; cantidades([5, 1, 5]) = [0, 1, 5, 6, 10, 11]
pista: Este código suma cada manera de elegir, y salen todas las cantidades. Con dos monedas de 2, ¿qué sale repetido?
pista: Apunta una cantidad solo si todavía no está: `todas.count(suma) == 0`. Y al final, ordénalas.
```

```empieza
def cantidades(monedas):
    todas = []
    for elegidas in subconjuntos(monedas):
        todas.append(sum(elegidas))
    return todas
```

```resuelto
def cantidades(monedas):
    todas = []
    for elegidas in subconjuntos(monedas):
        suma = sum(elegidas)
        if todas.count(suma) == 0:
            todas.append(suma)
    return sorted(todas)
```

Con 1, 2 y 5 salen ocho cantidades distintas, una por cada manera de elegir. Pero falta el 4, y con dos monedas de 2 no faltaría. Con 1, 2, 2 y 5 sale todo hasta 10. Por eso las cajas de pesas de los laboratorios traen esas cuatro, y después 10, 20, 20 y 50.

```datos
len({sum(x) for x in subconjuntos([1, 2, 2, 5])}) = 11
```

### Todos contra todos

En una liguilla cada equipo juega una vez contra cada uno de los demás. Escribe `partidos`, que recibe la lista de equipos y devuelve los partidos: los del primero contra todos, después los del segundo contra los que faltan, y así.

```problema
clase: Usarlo
casos: partidos([1, 2, 3]) = [[1, 2], [1, 3], [2, 3]]; partidos([4, 7]) = [[4, 7]]; partidos([5]) = []; partidos([]) = []; len(partidos(list(range(10)))) = 45
pista: Este código solo pone los partidos del primero. ¿Qué problema queda para los demás equipos?
pista: El mismo, sin el primero. A los partidos del primero hay que sumarles los de `partidos(equipos[1:])`.
```

```empieza
def partidos(equipos):
    if equipos == []:
        return []
    return [[equipos[0], otro] for otro in equipos[1:]]
```

```resuelto
def partidos(equipos):
    if equipos == []:
        return []
    return [[equipos[0], otro] for otro in equipos[1:]] + partidos(equipos[1:])
```

Son las maneras de elegir a dos, y también los saludos de la ficha del factorial. Muchos problemas que se cuentan distinto son el mismo.

### Con qué monedas

Ahora al revés: te dicen la cantidad y tienes que decir las monedas. Escribe `con_que_pagar`, que recibe las monedas que llevas y lo que hay que pagar justo. Si hay varias maneras, la que usa menos monedas. Si no hay ninguna, `None`.

```problema
clase: Darle la vuelta
casos: con_que_pagar([1, 2, 5], 7) = [2, 5]; con_que_pagar([1, 2, 5], 4) = None; con_que_pagar([10, 5, 5], 10) = [10]; con_que_pagar([1, 2, 5], 0) = []; con_que_pagar([4, 3, 1, 1, 1], 6) = [4, 1, 1]
pista: Este código devuelve la primera manera que encuentra. Con 10, 5 y 5 hay que mirarlas todas antes de contestar.
pista: Guarda la mejor hasta ahora, que al principio es `None`. Una es mejor si suma lo que hay que pagar y, además, no había ninguna o tiene menos monedas.
```

```empieza
def con_que_pagar(monedas, total):
    for elegidas in subconjuntos(monedas):
        if sum(elegidas) == total:
            return elegidas
    return None
```

```resuelto
def con_que_pagar(monedas, total):
    mejor = None
    for elegidas in subconjuntos(monedas):
        if sum(elegidas) == total:
            if mejor is None or len(elegidas) < len(mejor):
                mejor = elegidas
    return mejor
```

Con 20 monedas ya habría que mirar un millón de maneras. En la etapa siguiente se resuelve algo muy parecido guardando lo ya calculado, y ahí el trabajo no se dobla con cada moneda.

### Dos maletas

Hay que repartir unas cosas entre dos maletas, de manera que pesen lo más parecido posible. Escribe `diferencia_menor`, que recibe los pesos y devuelve la diferencia más pequeña que se puede conseguir.

```problema
clase: Combinarlo
casos: diferencia_menor([3, 1, 1, 2, 2, 1]) = 0; diferencia_menor([5, 9]) = 4; diferencia_menor([10, 1, 1]) = 8; diferencia_menor([]) = 0; diferencia_menor([8, 7, 6, 5, 4]) = 0; diferencia_menor([4, 4, 5]) = 3
pista: Este código va llenando la que menos pesa, y a veces se equivoca: con 8, 7, 6, 5 y 4 no encuentra que 8 y 7 pesan lo mismo que 6, 5 y 4. ¿Cuántas maneras hay de elegir lo que va en la primera?
pista: Por cada manera de elegir, la primera maleta pesa `sum(elegidas)`, y la segunda, el resto. La diferencia es `abs(sum(pesos) - 2 * sum(elegidas))`. Quédate con la menor.
```

```empieza
def diferencia_menor(pesos):
    una = 0
    otra = 0
    for peso in sorted(pesos, reverse=True):
        if una <= otra:
            una += peso
        else:
            otra += peso
    return abs(una - otra)
```

```resuelto
def diferencia_menor(pesos):
    mejor = sum(pesos)
    for elegidas in subconjuntos(pesos):
        mejor = min(mejor, abs(sum(pesos) - 2 * sum(elegidas)))
    return mejor
```

El código del comienzo es rápido, y casi siempre se acerca mucho. El tuyo acierta siempre, y con 40 cosas no termina. Elegir entre los dos es una decisión, y depende de cuánto cueste equivocarse.

### Tres listas completas

En los tres casos de abajo no falta ninguna.

```rompe
casos: subconjuntos([]) = [[]]; subconjuntos([7]) = [[], [7]]; subconjuntos([3]) = [[], [3]]
rompe: [1, 2]
pista: ¿Cuántas cosas hay para elegir en los tres casos?
pista: Con dos cosas tienen que salir cuatro listas. ¿Cuál es la única que lleva las dos?
```

```rota
def subconjuntos(lista):
    if lista == []:
        return [[]]
    sin = subconjuntos(lista[1:])
    con = [[lista[0]]]
    return sin + con
```

Pone la primera cosa sola, y se olvida de ponerla con las demás. Salen tres listas en lugar de cuatro. Con contarlas bastaba para darse cuenta, sin mirar cuáles eran.
