# Factorial y conteo
funcion: factorial
entradas: n = 4
resumen: Cuenta en cuántos órdenes se pueden poner unas cosas. Para saberlo con cuatro, pregunta cuántos hay con tres.
aprendes: a escribir una función que se llama a sí misma, y a decirle cuándo parar.
siguiente: Aquí cada llamada hace una sola pregunta. En la siguiente hace dos, y con eso basta para resolver un juguete de 1883.

## A mano

Tienes una lista con 4 canciones y pones el modo aleatorio. **¿En cuántos órdenes distintos pueden sonar?**

Primero suena una, que puede ser cualquiera de las 4. ¿Y después? Quedan 3 canciones, y la pregunta es la misma de antes: en cuántos órdenes pueden sonar 3. No lo sabes todavía, pero ya sabes qué hacer cuando lo sepas: por cada una de las 4 que puede ir primero, están todos los órdenes de las otras 3.

| Canciones | Órdenes |
|---|---|
| 4 | 4 × los que haya con 3 |
| 3 | 3 × los que haya con 2 |
| 2 | 2 × los que haya con 1 |
| 1 | 1 × los que haya con 0 |
| 0 | 1 |

La última fila no pregunta nada. Con 0 canciones solo hay una manera de ponerlas: ninguna. Es la única respuesta que se sabe de entrada, y con ella se rellenan todas las demás.

**Ahora tú.** Rellena la tabla de abajo arriba, hasta llegar a las 4 canciones. ¿Y si añades otra, y son 5? ¿Cuántas multiplicaciones más hacen falta?

```respuesta
Con 0 hay 1; con 1, 1 × 1 = 1; con 2, 2 × 1 = 2; con 3, 3 × 2 = 6, y con 4, 4 × 6 = **24**. Con 5 canciones, **una** multiplicación más: 5 × 24 = 120.
```

```datos
factorial(4) = 24
factorial(5) = 120
```

## Predecir

Esa tabla, en Python, es una función que **se llama a sí misma**. Para saber cuánto es `factorial(4)` necesita `factorial(3)`: lo pide, espera a que se lo digan y sigue.

```partes
2-3: Con ninguna canción ya se sabe
4: Preguntar cuántos órdenes hay con una canción menos
5: Una cualquiera primero, y detrás todos esos órdenes
```

```predecir
pregunta: Para calcular `factorial(4)`, ¿cuántas veces se llama a `factorial` en total, contando la primera?
respuesta: 5
comprobar: veces 2 factorial(4)
si 4: Con 4, con 3, con 2 y con 1. Pero la que recibe 1 también pregunta.
si 1: Esa es la que haces tú. Cuando llega a la línea 4, llama a la función otra vez.
si 2: Esas son la primera y la que hace ella. Pero la que hace ella también llama a otra.
si 3: Esas son las que hacen falta desde el 4 hasta el 2. Todavía no se ha llegado a la que no pregunta.
si 24: Ese es el resultado. Aquí se cuentan las llamadas.
pista: Cada fila de la tabla de antes es una llamada. ¿Cuál es la última?
explicacion: Con 4, con 3, con 2, con 1 y con 0. La de 0 es la única que contesta sin preguntar.
```

```repaso
pregunta: Para calcular `factorial({n})`, ¿cuántas veces se llama a la función, contando la primera?
comprobar: veces 2 factorial({n})
con: 1; 2; 3; 5; 6; 7; 9
pista: Cada llamada pregunta por una menos. ¿Con qué número deja de preguntar?
explicacion: Una por cada número, desde el primero hasta el 0. El 0 también cuenta: es la que contesta sin preguntar.
```

## Ejecutar

Cada fila es una llamada, y está debajo de la que la hizo. Mientras una espera, en su cuenta hay un hueco. Se rellena cuando la de abajo contesta.

Los puntos son los órdenes. En cada fila, los de la fila de abajo se repiten una vez por cada canción que puede ir primero.

```frases
2 si veces[2] == 1 and n == 0: La primera llamada recibe un 0.
2 si veces[2] == 1: La primera llamada recibe un {n}. ¿Queda alguna canción por poner?
2 si n == 0: Otra llamada, con un 0. Ya no queda ninguna canción.
2: Otra llamada. Esta recibe un {n}, y no sabe nada de las que esperan.
3: Con 0 canciones hay una sola manera. Contesta 1, y no pregunta a nadie.
4 si n == 1: Primero va la única que hay. ¿Y con 0? Lo pregunta, y se queda esperando.
4 si n == 2: Primero va una de las 2. ¿Cuántos órdenes hay con la que queda? Lo pregunta, y se queda esperando.
4: Primero va una de las {n}. ¿Cuántos órdenes hay con las {n - 1} que quedan? Lo pregunta, y se queda esperando.
5 si n == 1: Le han contestado: con 0 hay {las_demas}. Con 1 canción es 1 × {las_demas}.
5: Le han contestado: con {n - 1} hay {las_demas}. Con {n} son {n} × {las_demas}.
fin si n == 0: Devuelve 1. Con ninguna canción hay una sola manera.
fin si n == 1: Devuelve 1. Una canción sola no se puede desordenar.
fin: Devuelve {n * las_demas}. En {n * las_demas} órdenes distintos pueden sonar {n} canciones.
```

```pregunta
4 si veces[4] == 1 and n > 1: La función se va a llamar a sí misma. ¿Qué número recibe la llamada nueva?
opciones: {[0, n - 1, n]}
respuesta: {n - 1}
comprobar: {n}
acierto: Un {dicha}: ya hay una canción puesta. Esta llamada se queda esperando, con su {n}.
fallo si dicha == n: Con el mismo número haría la misma pregunta, y la siguiente también. No acabaría nunca.
fallo: Al 0 se llega, pero de uno en uno. Esta solo quita la canción que va primero.

3 si veces[2] > 2: Esta llamada devuelve 1 y termina. ¿Cuál sigue ahora?
opciones: {[f"La de {k}" for k in range(1, veces[2])]}
respuesta: {"La de 1"}
comprobar: {f"La de {n}"}
acierto: Es la que preguntó. Todas las demás siguen esperando a que les conteste la suya.
fallo: Esa espera a la de {int(dicha[6:]) - 1}, que todavía no ha contestado. Sigue la que hizo esta pregunta.

5 si n == 3 and inicio["n"] > 3: Con 2 canciones hay 2 órdenes. ¿Cuántos hay con 3?
opciones: {[4, 5, 6]}
respuesta: {n * las_demas}
comprobar: {las_demas}
acierto: 3 × 2. Van tres grupos, uno por cada canción que puede ir primero, y en cada uno los mismos 2 órdenes.
fallo si dicha == 5: Sería sumar, 3 + 2. Pero los 2 órdenes se repiten por cada una de las 3 que puede ir primero.
fallo: Es el doble de los de antes, y las que pueden ir primero no son dos: son tres.
```

Ahora pon 1 canción y sube de una en una, hasta 5. Cada vez aparece una sola fila más. ¿Y los puntos?

## Entender

**Fíate de la llamada.** Para entender la línea 4 no hace falta seguir todo lo que pasa dentro. Basta con saber qué promete la función: recibe cuántas canciones hay y dice en cuántos órdenes se pueden poner. Si lo cumple con 3, multiplicar por 4 lo cumple con 4.

¿Y por qué lo cumple con 3? Por lo mismo, si lo cumple con 2. Y así hasta el 0, que se cumple solo, porque la respuesta está escrita.

**El caso base.** Es el que contesta sin llamar a nadie. Una función así necesita dos cosas: un caso base, y que cada llamada esté más cerca de él que la anterior. Si falta una de las dos, no termina.

**Cada llamada tiene su `n`.** Todas la llaman igual, pero cada una tiene la suya. Mientras la primera espera, su `n` sigue valiendo 4, aunque debajo haya otras con 3, con 2 y con 1.

**Baja preguntando y sube contestando.** Al bajar no se multiplica nada: solo se pregunta. Las cuentas se hacen al subir, y la primera llamada que se hizo es la última en terminar.

**Por qué se multiplica.** Las 4 canciones que pueden ir primero no suman sus órdenes con los de las demás. Cada una abre los 6 que hay con las otras 3, y los de una son distintos de los de otra. Son 6 + 6 + 6 + 6.

**Cuánto crece.** Este número tiene nombre propio, el **factorial**, y se escribe con un signo de admiración: 4! es 24. Al principio parece poca cosa.

| Canciones | Órdenes |
|---|---|
| 5 | 120 |
| 10 | 3 628 800 |
| 20 | 2 432 902 008 176 640 000 |

Con 10 canciones de 3 minutos, para oírlas en todos los órdenes harían falta más de 200 años sin parar.

```datos
factorial(5) = 120
factorial(10) = 3628800
factorial(20) = 2432902008176640000
200 < factorial(10) * 30 / 60 / 24 / 365.25 < 210 = True
```

```lineas
1: Define `factorial`, que recibe cuántas cosas hay que ordenar.
2: ¿No queda ninguna?
3: Entonces hay una sola manera. Es el caso base: contesta sin llamar a nadie.
4: Pregunta cuántos órdenes hay con una menos, con esta misma función. Hasta que no le contestan, no sigue.
5: Cada una de las `n` puede ir primero, y detrás van todos esos órdenes.
```

```python-nuevo
Recursión: Una función que se llama a sí misma. Necesita dos cosas: un caso base, que contesta sin llamar a nadie, y que cada llamada esté más cerca de él que la que la hizo.
`.count()`: Cuántas veces está algo en una lista o en un texto: `"casa".count("a")` es 2. Hace falta en el último problema.
```

## Cambiar

En una carrera corren 8 personas, y solo hay tres medallas: oro, plata y bronce. ¿De cuántas maneras se pueden repartir? Escribe `podios`, que recibe cuántas personas corren y cuántas medallas hay.

```cambiar
funcion: podios
pista: El oro se lo puede llevar cualquiera de las 8. ¿Cuántas personas quedan entonces, y cuántas medallas? ¿Y cuándo no queda nada por repartir?
casos: podios(8, 3) = 336; podios(5, 1) = 5; podios(4, 4) = 24; podios(10, 0) = 1; podios(30, 2) = 870
```

```inicio
def podios(personas, medallas):
    if personas == 0:
        return 1
    las_demas = podios(personas - 1, medallas)
    return personas * las_demas
```

```solucion
def podios(personas, medallas):
    if medallas == 0:
        return 1
    las_demas = podios(personas - 1, medallas - 1)
    return personas * las_demas
```

La cuenta es la misma. Lo que cambia es cuándo se para: el factorial sigue hasta que no queda nadie, y esta, hasta que no quedan medallas. Muchas veces, cambiar el caso base es cambiar el problema.

## Llevar al límite

```limite
factorial(0) = 1 | Correcto, y no es un capricho. Si diera 0, todos los demás también darían 0, porque se multiplican por él.
factorial(-1) = RecursionError | Falla. Después de -1 viene -2, y después -3: se aleja del 0 y no hay caso base que lo pare. Python corta cuando hay unas mil llamadas esperando.
factorial(1000) = RecursionError | Falla, y este número sí tiene factorial. Va por buen camino hacia el 0, pero antes de llegar ya hay demasiadas llamadas esperando.
```

```arreglo
caso: factorial(-1)
pista: No hay ninguna respuesta buena que dar. ¿Quién tiene que enterarse, y cuándo?
idea: Mirar el dato antes de empezar, y parar con un error que diga qué pasa. También con 2.5, que salta de 0.5 a -0.5 sin pasar por el 0.
prueba: factorial_comprobando(-1) = ValueError; factorial_comprobando(2.5) = ValueError; factorial_comprobando(0) = 1; factorial_comprobando(5) = 120
cuesta: La comprobación se repite en cada llamada, aunque con la primera bastaba.
```

```arreglado
factorial_comprobando
```

```arreglo
caso: factorial(1000)
pista: Las llamadas solo esperan para poder multiplicar después. ¿Y si se multiplica desde el principio, empezando por el 1?
idea: Subir desde abajo con un bucle. No hay que preguntar nada: cuando toca multiplicar por 4, el resultado con 3 ya está hecho.
prueba: len(str(factorial_con_bucle(1000))) = 2568; factorial_con_bucle(0) = 1; factorial_con_bucle(5) = 120; factorial_con_bucle(20) = 2432902008176640000
cuesta: Aquí, nada. Con problemas que se parten en dos, como los de las fichas que siguen, el bucle es bastante más difícil de escribir.
```

```arreglado
factorial_con_bucle
```

**Ya sabes** escribir una función que se llama a sí misma, y qué dos cosas necesita para terminar.

**Hoy** esta cuenta dice qué se puede resolver probándolo todo, y qué no. Las cartas de una baraja de 52 se pueden ordenar de tantas maneras que el número tiene 68 cifras. Si barajas bien, lo más seguro es que ese orden no haya salido nunca, en ninguna mesa del mundo.

```datos
len(str(factorial(52))) = 68
```

## Variantes

La oficial multiplica al volver, y tiene una llamada esperando por cada número. La primera variante multiplica al bajar. La segunda hace que esperen muchas menos.

### Llevar la cuenta al bajar

Cada llamada recibe también lo que ya está multiplicado. La última no tiene que devolver 1, sino todo lo que le han ido pasando.

```variante
funcion: factorial_acumulando
tipo: Escrita de otra forma
mide: llamadas = 2; llamadas = 2
datos: 4; 0; 10
iguales: n >= 0
```

```predecir
pregunta: ¿Qué devuelve `factorial_acumulando(3, 10)`?
respuesta: 60
comprobar: da factorial_acumulando(3, 10)
si 6: Ese es el factorial de 3. Pero `hecho` no empieza en 1: empieza en 10.
si 10: Con 3 todavía no se para. El 10 pasa a la llamada siguiente, multiplicado.
si 30: Esa es la primera multiplicación. Faltan las del 2 y del 1.
si 16: Lo que ya está hecho no se suma: se multiplica.
pista: Sigue las llamadas: `(3, 10)`, después `(2, 30)`. ¿Y las que faltan?
explicacion: Pasa por 10, 30, 60 y 60. Cuando llega al 0, devuelve lo que lleva.
```

Cuando se llega al 0, el resultado ya está hecho, y las llamadas que esperaban solo lo pasan hacia arriba sin tocarlo. En otros lenguajes, el ordenador se da cuenta y no las guarda. Python las guarda igual, así que con 1000 también falla.

Fíjate en `hecho=1`: quien la usa escribe `factorial_acumulando(4)`, y no tiene por qué saber que ese dato existe.

### Partir por la mitad

Para multiplicar del 1 al 8, se multiplica del 1 al 4 por un lado, del 5 al 8 por otro, y se juntan los dos resultados. Cada mitad se hace igual.

```variante
funcion: factorial_por_mitades
tipo: Otra idea
mide: llamadas = 2; llamadas = 2
datos: 4; 8; 900
iguales: n >= 0
```

```predecir
pregunta: Con 8 números, la oficial llega a tener 9 llamadas abiertas a la vez. ¿Cuántas llega a tener esta?
respuesta: 4
comprobar: abiertas factorial_por_mitades(8)
si 15: Esas son todas las que hace. Pero cuando empieza una mitad, la otra ya ha terminado.
si 9: Aquí no se quita un número cada vez: se queda con la mitad.
si 8: Esos son los números. Con un solo paso ya se queda con cuatro.
si 3: Se parte tres veces, pero la que recibe un solo número también está abierta.
si 2: Cada una abre dos, pero no a la vez: primero una, y cuando termina, la otra.
pista: La de 8 números abre una de 4 y espera. Esa abre una de 2. ¿Y después?
explicacion: Una con 8 números, una con cuatro, una con dos y una con uno. Las demás ya han terminado, o todavía no han empezado.
```

En total hace más llamadas, 15 y no 9. Pero nunca esperan todas a la vez: mientras se calcula una mitad, la otra ni ha empezado. Con 1000 números, la oficial necesita 1001 llamadas abiertas al mismo tiempo, y esta, 11.

Con números enormes gana también en tiempo. La oficial multiplica siempre algo muy largo por algo muy corto. Esta multiplica cosas parecidas, y para eso Python tiene un método mejor que el del colegio.

### Cuál usar

| Si… | Usa |
|---|---|
| Quieres leer la idea tal cual | `factorial` |
| El número puede ser grande | `factorial_con_bucle`, un arreglo de «Llevar al límite» |
| Es enorme, de decenas de miles | `factorial_por_mitades` |
| No te fías del dato | `factorial_comprobando`, el otro arreglo |
| Quieres ver qué pasa si se multiplica al bajar | `factorial_acumulando` |
| Es para un programa tuyo | `math.factorial`. Es lo que sigue, «En la práctica» |

## En la práctica

Python trae el factorial hecho. Y también las dos cuentas para las que casi siempre se usa.

### Lo que se usa

Tres funciones de `math`:

```python
import math

ordenes = math.factorial(5)
podios_de_ocho = math.perm(8, 3)
loterias = math.comb(49, 6)
[ordenes, podios_de_ocho, loterias]
```

```salida
[120, 336, 13983816]
```

```python-nuevo
`math.factorial()`: En cuántos órdenes se pueden poner `n` cosas.
`math.perm()`: De cuántas maneras se pueden repartir unos puestos distintos, como las medallas. Primero va cuántas personas hay.
`math.comb()`: Ya la viste con Pascal. Cuántos grupos salen, si dentro del grupo da igual el orden: 6 números de 49, por ejemplo.
```

### Qué hace distinto

`math.factorial` no se llama a sí misma mil veces. Parte la multiplicación en trozos parecidos, como la última variante, y deja los doses para el final, porque multiplicar por dos es lo más barato que hay para un ordenador.

`math.comb(49, 6)` tampoco calcula 49!, que tiene 63 cifras, para dividirlo después: lo hace sin que los números se hagan enormes.

```datos
len(str(factorial(49))) = 63
```

### Cuánto se gana

```ventaja
pregunta: Con 900, ¿cuánto más rápida será `math.factorial`?
una: factorial(n)
otra: math.factorial(n)
crece: número
con: 10, 100, 900
hasta: 900
importa: import math
prepara: n = n
da: 3 a 100
al crecer: se detiene
explicacion: Varias veces, y con números más grandes no se dispara. Las dos multiplican más o menos lo mismo. Lo que se ahorra es abrir 900 llamadas, y con números chicos eso pesa todavía más.
```

### Qué límites quita

```destinos
factorial(-1) = RecursionError → math.factorial(-1) = ValueError | Sigue | No hay ninguna respuesta que dar. Pero ahora el error dice qué pasa, y sale enseguida.
factorial(1000) = RecursionError → len(str(math.factorial(1000))) = 2568 | Desaparece | Tiene 2568 cifras, y tarda menos de lo que tardas en verlo.
str(math.factorial(2000)) = ValueError | Aparece | Lo calcula bien, pero Python no escribe números de más de 4300 cifras si no se lo pides. Mostrarlo entero también cuesta.
```

### Una costumbre: probar desde el caso más chico

```python
assert factorial(0) == 1
assert factorial(1) == 1
assert factorial(2) == 2
assert factorial(5) == 5 * factorial(4)
"Todo bien"
```

```salida
'Todo bien'
```

En una función que se llama a sí misma, si falla el caso base fallan todos los demás. Por eso se prueba primero el 0, que no llama a nadie, después el 1, que solo llama al 0, y así. El primero que falle señala dónde está el error.

El último `assert` no dice cuánto tiene que dar. Dice qué tiene que cumplirse entre dos respuestas, y vale aunque no sepas ninguna de las dos.

### Cuándo escribir la tuya

El factorial, nunca. Pero la forma de esta función te la vas a encontrar mucho: una carpeta que tiene carpetas dentro, un comentario con respuestas que tienen respuestas, una caja con cajas. Ahí no hay función de Python que valga para todo, y se escribe igual que esta: qué se hace con lo más sencillo, y qué falta para lo demás.

## Resolver

Cuatro problemas, de menos a más, y al final una función con un fallo, para romperla. No hacen falta para seguir.

### Un equipo de tres

De un grupo de 5 personas van 3 a un torneo. Da igual en qué orden se las elija: el equipo es el mismo. Escribe `equipos`, que recibe cuántas personas hay y de cuántas es el equipo, y devuelve cuántos equipos distintos se pueden formar.

```problema
clase: Usarlo
casos: equipos(5, 3) = 10; equipos(5, 5) = 1; equipos(4, 0) = 1; equipos(30, 2) = 435; equipos(49, 6) = 13983816
pista: Este código cuenta como distintos los equipos Ana, Beto, Carla y Carla, Ana, Beto. Con 5 personas y equipos de 3 da 60. ¿Cuántas veces ha contado cada equipo?
pista: Cada equipo de 3 sale una vez por cada orden en que se puede poner. ¿Cuántos órdenes tienen 3 personas? Hay que dividir entre eso.
```

```empieza
def equipos(personas, tamano):
    return factorial(personas) // factorial(personas - tamano)
```

```resuelto
def equipos(personas, tamano):
    return factorial(personas) // factorial(personas - tamano) // factorial(tamano)
```

Con 49 y 6 sale lo que tiene que acertar quien juega a una lotería de 6 números: una posibilidad entre casi catorce millones.

```datos
factorial(5) // factorial(2) = 60
```

### Cuántos saludos

En una reunión, cada persona saluda una vez a todas las demás. Con 3 personas hay 3 saludos. Escribe `saludos`, que recibe cuántas personas hay y devuelve cuántos saludos son. Hazlo con una función que se llame a sí misma.

```problema
clase: Usarlo
casos: saludos(3) = 3; saludos(1) = 0; saludos(2) = 1; saludos(0) = 0; saludos(10) = 45; saludos(100) = 4950
pista: Imagina que todas han llegado y ya se han saludado, menos la última. Entra, y ¿a cuántas tiene que saludar?
pista: A `personas - 1`. Y a eso hay que sumarle los saludos que ya se habían dado las de antes. ¿Quién sabe cuántos son?
```

```empieza
def saludos(personas):
    if personas == 0:
        return 0
    return personas - 1
```

```resuelto
def saludos(personas):
    if personas == 0:
        return 0
    return personas - 1 + saludos(personas - 1)
```

Es el factorial con una suma en lugar de una multiplicación. Por eso no se dispara igual: con 100 personas son 4950 saludos, y 100! tiene 158 cifras.

```datos
len(str(factorial(100))) = 158
```

### Un orden para cada persona del mundo

Una radio quiere que cada oyente reciba las mismas canciones, pero en un orden que nadie más tenga. Escribe `canciones_para`, que recibe cuántos oyentes hay y devuelve cuántas canciones hacen falta, como mínimo.

```problema
clase: Darle la vuelta
casos: canciones_para(25) = 5; canciones_para(24) = 4; canciones_para(2) = 2; canciones_para(1000000) = 10; canciones_para(8000000000) = 14; canciones_para(1) = 0
pista: Este código acierta con 25 oyentes. Con 24 dice 5, y con 4 canciones ya hay 24 órdenes. ¿Hacía falta seguir?
pista: Se añade una canción mientras no lleguen los órdenes. Si hay justo tantos como oyentes, ya llegan. Mira el `<=`.
```

```empieza
def canciones_para(oyentes):
    canciones = 0
    while factorial(canciones) <= oyentes:
        canciones += 1
    return canciones
```

```resuelto
def canciones_para(oyentes):
    canciones = 0
    while factorial(canciones) < oyentes:
        canciones += 1
    return canciones
```

Con 14 canciones hay un orden distinto para cada una de las ocho mil millones de personas que hay en el mundo, y sobran. Es la misma idea que una contraseña: con pocas piezas, si se combinan, salen muchísimas.

### Las letras de una palabra

¿En cuántos órdenes distintos se pueden poner las letras de «casa»? Con 4 letras serían 24, pero la «a» está dos veces, y cambiar una por la otra no se nota. Escribe `ordenes_de_letras`, que recibe una palabra.

```problema
clase: Combinarlo
casos: ordenes_de_letras("sol") = 6; ordenes_de_letras("casa") = 12; ordenes_de_letras("ana") = 3; ordenes_de_letras("banana") = 60; ordenes_de_letras("aaaa") = 1; ordenes_de_letras("") = 1
pista: Si una letra está dos veces, cada orden se ha contado dos veces. ¿Y si está tres? Prueba con «aaaa»: hay 24 maneras de colocar cuatro letras iguales, y solo se ve una.
pista: Hay que dividir entre el factorial de las veces que está cada letra. Se puede hacer poco a poco: al pasar por la segunda «a» se divide entre 2, y al pasar por la tercera, entre 3. `palabra[: i + 1].count(palabra[i])` dice cuántas llevas.
```

```empieza
def ordenes_de_letras(palabra):
    return factorial(len(palabra))
```

```resuelto
def ordenes_de_letras(palabra):
    total = factorial(len(palabra))
    for i in range(len(palabra)):
        total //= palabra[: i + 1].count(palabra[i])
    return total
```

Se cuenta de más a propósito, porque es fácil, y después se divide entre las veces que se ha repetido cada cosa. Es lo mismo que en los equipos: contar bien suele ser contar de más y corregir.

### Tres pruebas que salen bien

Quien escribió esta versión quiso ahorrarse una llamada. En los tres casos de abajo acierta.

```rompe
casos: factorial(1) = 1; factorial(3) = 6; factorial(5) = 120
rompe: 0
pista: Lee las dos primeras líneas de dentro. ¿Con qué números entra en ese `if`?
pista: La de siempre se detiene en un número distinto. ¿Qué tendría que devolver con él?
```

```rota
def factorial(n):
    if n <= 1:
        return n
    las_demas = factorial(n - 1)
    return n * las_demas
```

Con 0 devuelve 0, y tenía que ser 1. Parece poca cosa, porque casi nadie pregunta por 0 canciones. Pero `equipos(5, 5)` divide entre el factorial de 0, y dividir entre 0 da un error. El fallo se vería ahí, lejos de donde está.

El caso más chico se prueba siempre, aunque parezca que nadie lo va a usar.
