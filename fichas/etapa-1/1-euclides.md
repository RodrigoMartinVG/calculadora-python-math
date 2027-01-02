# Algoritmo de Euclides
funcion: mcd
entradas: a = 48, b = 18
resumen: Encuentra la baldosa más grande que cubre un suelo: el número mayor que divide exactamente a otros dos.
aprendes: a repetir unos pasos hasta que no quede nada por hacer: un **bucle**.
siguiente: Otro bucle, ahora con una decisión dentro: qué vueltas cuentan.

## A mano

Un suelo mide 48 por 18. Quieres cubrirlo con baldosas cuadradas, todas iguales y sin cortar ninguna. ¿Cuál es la más grande que sirve?

Puedes probar: la de 18 no, la de 17 tampoco… En el intento 13 llegas a la de 6. Aquí no importa, pero con números de 18 cifras podrían ser más de cien mil billones de intentos.

**Hay un atajo.** Marca en el suelo los cuadrados más grandes que quepan. Caben dos de 18, y sobra una tira de 18 por 12.

La tira también mide 18 de alto. Por eso, una baldosa que la cubra cubrirá también los cuadrados de 18, y basta con resolver la tira. Es el mismo problema, pero más chico. Repite con ella:

```dibujo
suelo
```

| Lo que queda | Caben | Sobra |
|---|---|---|
| 48 por 18 | 2 de 18 | 12 |
| 18 por 12 | 1 de 12 | 6 |
| 12 por 6 | 2 de 6 | nada |

Cuando no sobra nada, el último cuadrado es la respuesta: **6**. Es el número más grande que divide a 48 y a 18, su **máximo común divisor**. También sirve para simplificar fracciones de una sola vez: 18/48, dividiendo arriba y abajo entre 6, es 3/8.

**Ahora tú**, en papel, con un suelo de 20 por 8. Si tu tabla tiene dos filas, vas bien. En «Ejecutar» puedes comprobar la baldosa.

```respuesta
La baldosa mide **4**:

| Lo que queda | Caben | Sobra |
|---|---|---|
| 20 por 8 | 2 de 8 | 4 |
| 8 por 4 | 2 de 4 | nada |
```

```datos
min(48, 18) - mcd(48, 18) + 1 = 13
vueltas("mcd(20, 8)") = 2
mcd(48, 18) = 6
mcd(20, 8) = 4
```

## Predecir

Esto es lo que acabas de hacer, escrito para Python. Repetías mientras quedaba algo por cubrir, y eso dice `while`: «mientras». Lo que se repite es el **bucle**, y cada repetición, una **vuelta**.

No hace falta entender cada signo todavía. Bastan tres: `!=` quiere decir «distinto de», `%` da lo que sobra al dividir y `=` guarda un valor con un nombre.

```partes
2: ¿Queda algo?
3: Medir lo que sobra
4-5: Seguir con la tira
6: Dar la respuesta
```

```predecir
pregunta: Con 48 y 18, el bucle da 3 vueltas. ¿Cuántas dará con los números al revés, `mcd(18, 48)`?
respuesta: 4
comprobar: vueltas mcd(18, 48)
si 3: Son 3 con 48 y 18. Pero al revés, la primera vuelta divide 18 entre 48. ¿Cuántas veces cabe, y cuánto sobra?
pista: Hazlo como en papel, empezando por 18 entre 48. Cada división es una vuelta.
explicacion: La primera vuelta divide 18 entre 48: cabe 0 veces y sobran 18. Eso solo intercambia los números, y desde ahí todo sigue como antes. El resultado es el mismo en cualquier orden: al revés solo cuesta una vuelta más.
```

```repaso
pregunta: ¿Cuántas vueltas da el bucle de `mcd({a}, {b})`?
comprobar: vueltas mcd({a}, {b})
con: 30, 12; 21, 13; 12, 30; 64, 48; 100, 7; 27, 45; 35, 14
pista: Cada vuelta es una división. La primera, {a} entre {b}. La siguiente, {b} entre lo que sobró.
explicacion: Cada vuelta hace una división, y se queda con el segundo número y lo que sobra. Acaba cuando no sobra nada. Si el primero es el menor, la primera vuelta solo los intercambia.
```

## Ejecutar

Aquí está el mismo suelo, y ahora los cuadrados los marca el programa. En cada vuelta te pregunta cuántos caben. Fíjate en qué línea del código hace cada cosa.

Después prueba dos suelos casi iguales, 480 por 336 y 481 por 336, y compara sus baldosas.

```frases
2 si b == 0: b vale 0: el bucle termina.
2: b vale {b}. No es 0, así que se da una vuelta.
3 si a % 1 or b % 1 or a < 0 or b < 0: Se calcula el resto de {a} entre {b}.
3 si a < b: {b} no cabe en {a}: sobra todo.
3 si a // b == 1: {b} cabe una vez en {a}. Se calcula lo que sobra.
3: {b} cabe {a // b} veces en {a}. Se calcula lo que sobra.
4: El resto es {resto}. Ahora a toma el valor de b.
5: a ya vale {a}. Ahora b toma el valor de resto.
6: El resultado está en a: {a}.
fin si inicio["a"] == inicio["b"] == a > 0: Devuelve {a}. El suelo es cuadrado, y una sola baldosa de {a} lo cubre.
fin si type(a) is int and min(inicio.values()) > 0 and min(inicio.values()) - a + 1 > veces[3]: Devuelve {a}. La baldosa de {a} cubre todo el suelo: {inicio["a"] // a} a lo largo y {inicio["b"] // a} a lo alto. Fueron {veces[3]} vueltas, en lugar de {min(inicio.values()) - a + 1} intentos.
fin si type(a) is int and min(inicio.values()) > 0: Devuelve {a}. La baldosa de {a} cubre todo el suelo: {inicio["a"] // a} a lo largo y {inicio["b"] // a} a lo alto.
```

```pregunta
3 si veces[3] <= 3 and 0 <= a // b < 6: ¿Cuántos cuadrados de lado {b} caben a lo largo de {a}?
opciones: {range(6)}
respuesta: {a // b}
comprobar: {(a - resto) // b}
acierto si dicha == 0: {b} es más largo que {a}: no cabe ninguno y sobra todo.
acierto si a % b == 0: {dicha} × {b} = {a}, justo. No sobra nada.
acierto: {dicha} × {b} = {dicha * b}. Hasta {a} sobran {a % b}.
fallo si dicha * b > a: {dicha} × {b} = {dicha * b}, que se pasa de {a}.
fallo si dicha == 0: Al menos uno cabe: {b} es más corto que {a}.
fallo: {dicha} × {b} = {dicha * b}. Hasta {a} todavía cabe otro.
```

## Entender

**Por qué la tira da la misma respuesta.** Es lo más raro del método: los números cambian y el resultado no. Una baldosa que cubre el suelo tiene que caber un número exacto de veces en el lado de 18, así que también cubre los cuadrados de 18 por 18. Si los quitas, la tira sigue cubierta.

Y al revés: como la tira también mide 18 de alto, la que la cubre a ella cubre los cuadrados, y con ellos el suelo entero. **Las baldosas que sirven son las mismas.** Por eso puedes olvidarte del suelo y seguir solo con la tira.

**Por qué 480 y 481 dan baldosas tan distintas.** No importa lo parecidos que sean dos números, sino qué divisores comparten. 480 y 336 comparten el 48. 481 y 336, solo el 1.

```datos
mcd(480, 336) = 48
mcd(481, 336) = 1
```

**Por qué se detiene.** Lo que sobra es siempre más chico que el cuadrado. Así, `b` baja en cada vuelta y acaba llegando a 0.

**Por qué la respuesta está en `a`.** Cuando `b` llega a 0 ya no sobra nada, y el último cuadrado, que estaba en `b`, acaba de guardarse en `a`.

**Cuánto cuesta.** Pocas vueltas: cada dos, el lado largo queda en menos de la mitad. Aquí, de 48 pasa a 12. Con números de 30 cifras suelen bastar unas 60 vueltas.

```lineas
1: Define una función llamada `mcd`. Recibe dos números y los llama `a` y `b`: el largo y el alto del suelo.
2: Mientras `b` no sea 0, repite las tres líneas de abajo.
3: `%` da el resto de dividir `a` entre `b`. Lo guarda con el nombre `resto`.
4: `a` pasa a valer lo que valía `b`. Su valor anterior se pierde.
5: `b` pasa a valer el resto. Por eso se guardó en la línea 3: ahora `a` ya es otro número y no se podría calcular.
6: Cuando `b` llega a 0 se sale del bucle y se entrega `a` como respuesta.
```

```python-nuevo
`def`: Define una función, que es un cálculo con nombre. Entre paréntesis van los datos que recibe.
`=`: Guarda un valor con un nombre. Se lee de derecha a izquierda: `a = b` pone en `a` lo que vale `b`. Ese nombre es una **variable**, porque su valor puede cambiar.
`while`: Repite un bloque mientras se cumpla una condición.
`!=`: Significa «distinto de».
`%`: Da el resto de una división: `48 % 18` es `12`.
`return`: Entrega el resultado y termina la función.
Los espacios al comienzo: Indican qué líneas están dentro de otra. Las tres que se repiten están más adentro que `while`.
```

## Cambiar

¿Cuánto trabajo ahorra el atajo? Para saberlo, haz que la función **cuente sus vueltas** y devuelva cuántas fueron, en lugar del máximo común divisor. Como ya no hace lo mismo, lleva otro nombre: `vueltas_mcd`.

Para contar se usa una variable que empieza en 0 y sube de uno en uno. `vueltas = vueltas + 1` se lee de derecha a izquierda: toma lo que vale, súmale 1 y guárdalo con el mismo nombre.

```cambiar
funcion: vueltas_mcd
pista: Hay que decidir tres cosas: dónde empieza el contador, dónde sube y qué se devuelve. Si lo pones a 0 dentro del bucle, vuelve a empezar en cada vuelta.
casos: vueltas_mcd(48, 18) = 3; vueltas_mcd(18, 48) = 4; vueltas_mcd(89, 55) = 9; vueltas_mcd(5, 0) = 0
tuyo: 90, 36
```

```inicio
def vueltas_mcd(a, b):
    while b != 0:
        resto = a % b
        a = b
        b = resto
    return a
```

```solucion
def vueltas_mcd(a, b):
    vueltas = 0
    while b != 0:
        resto = a % b
        a = b
        b = resto
        vueltas = vueltas + 1
    return vueltas
```

Con un suelo de 89 por 55 son 9 vueltas, en lugar de 55 intentos. Y es el peor suelo de dos cifras, si se escribe primero el lado largo: casi siempre cabe un solo cuadrado, y la tira se encoge despacio.

```datos
max(vueltas(f"mcd({a}, {b})") for a in range(50, 100) for b in range(25, a + 1)) = 9
vueltas("mcd(89, 55)") = 9
55 - mcd(89, 55) + 1 = 55
```

## Llevar al límite

De estos cuatro casos, dos salen bien y dos no. Antes de ejecutarlos, piensa cuáles.

```limite
mcd(987654321987654321, 123456789123456789) = 9000000009 | Son números de 18 cifras, como los del comienzo. De uno en uno harían falta más de cien mil billones de intentos, y aquí bastan dos vueltas. Es un caso con suerte: lo normal son unas 35.
mcd(5, 0) = 5 | Ni siquiera entra en el bucle, y la respuesta es correcta: 5 divide a 5 y también a 0, porque 0 entre 5 da 0 y no sobra nada.
mcd(48, -18) = -6 | Falla. Debería ser 6, pero en Python el resto toma el signo del número por el que divides.
mcd(0.3, 0.1) = 2.7755575615628914e-17 | Falla. Debería ser 0,1. Los decimales se guardan con un error minúsculo, y aquí ese error se confunde con un resto de verdad. Este programa solo es fiable con números enteros.
```

```arreglo
caso: mcd(48, -18)
pista: El número es el bueno, y solo sobra el signo. ¿En qué línea se puede quitar, sin tocar el bucle?
idea: Se quita al final, al entregar la respuesta. `abs` da el mismo número sin el signo, y así da igual cuál de los dos era negativo.
prueba: mcd_con_negativos(48, -18) = 6; mcd_con_negativos(-48, 18) = 6; mcd_con_negativos(-48, -18) = 6
```

```arreglado
mcd_con_negativos
```

```python-nuevo
`abs()`: Da un número sin su signo: `abs(-6)` es `6`.
```

```arreglo
caso: mcd(0.3, 0.1)
pista: Imagina que son metros. ¿En qué unidad medirías para no tener decimales?
idea: No hay que tocar el programa, sino la unidad. 0,3 y 0,1 son 3 décimas y 1 décima. Con enteros no hay ningún error, y al final el resultado se divide entre 10 para volver a los metros.
prueba: mcd(3, 1) / 10 = 0.1
```

```python-nuevo
`/`: Divide y da los decimales: `1 / 10` es `0.1`.
```

**Ya sabes** repetir con `while`, quedarte con lo que sobra con `%` y guardar un valor antes de reemplazarlo. Y una idea que vuelve muchas veces: cambiar un problema por otro más chico que tiene la misma respuesta.

Euclides lo describió hace más de dos mil años, restando una y otra vez en lugar de dividir. **Hoy** Python busca el máximo común divisor cada vez que simplifica una fracción, y ya lo trae hecho: `math.gcd(48, 18)`.

```datos
round(sum(vueltas(f"mcd({7**k % 10**18}, {3**k % 10**18})") for k in range(50, 550)) / 500) = 35
```

## Variantes

Ya entiendes `mcd` y sabes dónde falla. Pero no es la única forma de escribirlo. Compárala con otras dos.

### Restar en lugar de dividir

Es como lo contó Euclides, que no dividía. En lugar de averiguar de una vez cuántos cuadrados caben, quita uno, y otro, y otro, hasta que no quepa ninguno más.

```variante
funcion: mcd_restando
tipo: Otra idea
mide: divisiones = 3; restas = 4
datos: 48, 18; 89, 55
iguales: a >= 0 and b >= 0
```

```python-nuevo
`>=`: Significa «mayor o igual».
Un bucle dentro de otro: En cada vuelta del de fuera, el de dentro da todas las suyas. Aquí basta con leerlo: lo escribirás en la etapa 2.
```

```predecir
pregunta: Con 48 y 18, `mcd` hace 3 divisiones. ¿Cuántas restas hará `mcd_restando`?
respuesta: 5
comprobar: veces 4 mcd_restando(48, 18)
si 3: Son 3 vueltas del bucle de fuera. ¿Y cuántas veces se resta en cada una?
pista: Una resta por cada cuadrado que se quita. Mira la tabla de «A mano»: ¿cuántos caben en cada fila?
explicacion: Son los cuadrados del suelo: 2 de 18, 1 de 12 y 2 de 6. La división los quita todos de una vez, y la resta, uno a uno.
```

Eso es lo que hace `%` por dentro: restar hasta que no se pueda más. Con estos suelos cuesta poco más. Pero prueba con 1000 y 1: son 1000 restas en lugar de una sola división.

### Lo mismo, más corto

Así lo suele escribir quien programa a diario. No hace falta que lo escribas así: basta con reconocerlo.

```variante
funcion: mcd_corto
tipo: Escrita de otra forma
datos: 48, 18
iguales: True
```

```python-nuevo
`while b`: Repite mientras `b` no sea 0. Es otra forma de escribir `while b != 0`.
`a, b = b, a`: Cambia dos variables a la vez. Primero se calcula toda la derecha y después se guarda, así que ninguna se pierde y no hace falta `resto`.
```

```predecir
pregunta: Ya no está la variable `resto`. ¿Cuántas vueltas dará con 48 y 18?
respuesta: 3
comprobar: vueltas mcd_corto(48, 18)
pista: La línea del medio hace lo mismo que las otras tres juntas. ¿Cambia algo del método?
explicacion: Las mismas que la original. Son menos líneas, pero el mismo trabajo: un código más corto no es más rápido por ser más corto.
```

### Cuál usar

| Si… | Usa |
|---|---|
| Quieres entender el método | `mcd` |
| Lees un programa de otra persona | Seguramente encuentres `mcd_corto` |
| Puede haber algún número negativo | `mcd_con_negativos`, el arreglo de «Llevar al límite» |
| Quieres ver qué hace `%` por dentro | `mcd_restando` |
| Quieres comprobar otro método con uno muy sencillo | `mcd_torpe`, que escribirás en «Resolver» |
| Es para un programa tuyo | `math.gcd(48, 18)`, el de Python. Es lo que sigue, «En la práctica» |

```datos
veces(4, "mcd_restando(1000, 1)") = 1000
vueltas("mcd(1000, 1)") = 1
```

## En la práctica

Si mañana un programa tuyo tiene que simplificar fracciones, no hace falta que escribas `mcd`: Python ya lo trae. La diferencia es que ahora sabes qué hace por dentro.

### Lo que se usa

`math.gcd`, de la librería `math`, que viene con Python. El nombre son las siglas en inglés de «máximo común divisor».

```python
import math

math.gcd(48, 18), math.gcd(48, -18), math.gcd(48, 18, 27)
```

```salida
(6, 6, 3)
```

```python-nuevo
`import math`: Trae una librería: herramientas que vienen con Python, pero no están cargadas. Se escribe una vez, al comienzo.
`math.gcd()`: La función `gcd` de la librería `math`. Delante del punto va de dónde sale. Admite más de dos números.
```

Muchas veces ni la verás. Las fracciones de Python, que están en [fractions](libreria/fractions), la llaman solas para simplificarse. Lo demás que trae [math](libreria/math) está en Consulta.

### Qué hace distinto

Es el mismo método, con dos cambios. Está escrita en C, un lenguaje que se traduce entero a órdenes del procesador antes de empezar. Y cuando los números son muy largos no hace cada división completa: le bastan las primeras cifras para adelantar varias de golpe. Ese truco es de Derrick Lehmer, de 1938.

### Cuánto se gana

```ventaja
pregunta: Con números de 3000 cifras, ¿cuánto más rápida será `math.gcd`?
una: mcd(a, b)
otra: math.gcd(a, b)
crece: cifras
con: 10, 100, 1000, 3000
hasta: 5000
importa: import math
importa: import random
prepara: a = random.randrange(10 ** (n - 1), 10**n)
prepara: b = random.randrange(10 ** (n - 1), 10**n)
da: 10 a 200
al crecer: se detiene
explicacion: La ventaja crece al comienzo y después casi se detiene, en unas decenas de veces. Es lo que pasa cuando el método es el mismo y solo cambia quién lo ejecuta. Si la llamas una vez, no lo notarás. Si la llamas un millón de veces, sí.
```

### Qué límites quita

Los dos casos que fallaban en «Llevar al límite», ahora con `math.gcd`.

```destinos
mcd(48, -18) = -6 → math.gcd(48, -18) = 6 | Desaparece | Nunca lleva signo, igual que con el arreglo.
mcd(0.3, 0.1) = 2.7755575615628914e-17 → math.gcd(0.3, 0.1) = TypeError | Avisa | Tampoco sabe de decimales, pero se niega a contestar en lugar de dar un número falso. Se resuelve igual que antes: midiendo en décimas.
```

### Una costumbre: escribir una prueba

Tres ejemplos a mano no demuestran gran cosa. Una **prueba** es un programa que comprueba otro. Aquí la librería viene muy bien, porque dice qué tendría que dar tu función con todos los números que quieras.

```python
import math
import random

desde = 1
bien = 0
while bien != 1000:
    a = random.randint(desde, 1000000)
    b = random.randint(desde, 1000000)
    assert mcd(a, b) == math.gcd(a, b), (a, b)
    bien = bien + 1
bien
```

```salida
1000
```

```python-nuevo
`random.randint()`: Un número entero al azar entre dos, contando los dos. `random.randint(1, 6)` hace de dado.
`assert a == b`: Comprueba que los dos son iguales. Si lo son, no pasa nada. Si no, detiene el programa con un `AssertionError`. Detrás de una coma se pone lo que quieras ver si falla.
```

Las mil parejas han salido bien. Pulsa «Probarlo aquí», cambia `desde = 1` por `desde = -1000000` y ejecútalo otra vez. Se detiene con un `AssertionError`, y enseña la pareja que falla. Repítelo unas cuantas veces y compara las parejas: el segundo número siempre es negativo. Una prueba vale sobre todo por los casos raros, y ayuda a ver qué tienen en común.

### Cuándo escribir la tuya

Para números enteros, nunca: `math.gcd` hace lo mismo, más deprisa y sin el fallo del signo. El método sí te hará falta si lo que divides no son números. Dos polinomios también tienen un máximo común divisor, y se busca así: dividiendo y quedándose con el resto.

## Resolver

Cuatro problemas para usar lo que acabas de aprender, de menos a más, y al final una función con un fallo, para romperla. No hacen falta para seguir: puedes dejarlos y volver otro día.

### Cortar dos cuerdas

Tienes una cuerda de 84 cm y otra de 60. Quieres cortarlas en trozos iguales, sin que sobre nada y lo más largos posible. ¿Cuánto mide cada trozo?

Escribe `trozo`, que recibe lo que miden las dos cuerdas. Una función puede usar otra: aquí tienes `mcd`, y se llama igual que en la ficha, `mcd(48, 18)`.

```problema
clase: Usarlo
casos: trozo(84, 60) = 12; trozo(60, 84) = 12; trozo(100, 75) = 25; trozo(7, 5) = 1
tuyo: 90, 36
pista: Compáralo con el suelo. ¿Qué tienen en común una baldosa que lo cubre sin cortes y un trozo que reparte la cuerda sin que sobre?
pista: El trozo tiene que dividir a las dos medidas, y ser el más grande que lo haga. Basta con cambiar lo que devuelve la función.
```

```empieza
def trozo(una, otra):
    return una
```

```resuelto
def trozo(una, otra):
    return mcd(una, otra)
```

Un trozo que no deja sobras es un divisor común, y el más largo es el máximo. No había ningún suelo, y era el mismo problema. Casi siempre es así: lo difícil no es escribir el algoritmo, sino reconocerlo.

### Una tercera cuerda

Aparece otra cuerda. Ahora miden 48, 18 y 27 cm, y todos los trozos tienen que ser iguales. Escribe `trozo_de_tres`.

```problema
clase: Usarlo
casos: trozo_de_tres(48, 18, 27) = 3; trozo_de_tres(100, 75, 50) = 25; trozo_de_tres(12, 18, 35) = 1; trozo_de_tres(20, 30, 40) = 10
tuyo: 24, 36, 60
pista: `mcd` solo admite dos números. Resuelve primero dos cuerdas: con 48 y 18, el trozo es de 6. ¿Qué queda por resolver?
pista: Quedan un trozo de 6 y una cuerda de 27, que otra vez son dos números. El resultado de un `mcd` puede ir dentro de otro.
```

```empieza
def trozo_de_tres(una, otra, tercera):
    return mcd(una, otra)
```

```resuelto
def trozo_de_tres(una, otra, tercera):
    return mcd(mcd(una, otra), tercera)
```

Se calcula primero lo de dentro, `mcd(48, 18)`, que da 6, y después `mcd(6, 27)`, que da 3. Un trozo que sirve para las tres sirve para las dos primeras, así que tiene que dividir a su trozo más largo. Con cuatro cuerdas se haría igual.

### La forma torpe

Al comienzo de la ficha se probaban baldosas de una en una, bajando desde 18. Escríbelo. `mcd_torpe` empieza con la baldosa `b` y baja de uno en uno hasta que una divida a los dos números.

```problema
clase: Darle la vuelta
casos: mcd_torpe(48, 18) = 6; mcd_torpe(20, 8) = 4; mcd_torpe(7, 5) = 1; mcd_torpe(18, 48) = 6; mcd_torpe(15, 10) = 5
tuyo: 9, 6
pista: Hay que seguir bajando mientras sobre algo. Lo que sobra a lo largo es `a % baldosa`, y a lo alto, `b % baldosa`.
pista: Al dividir medidas, lo que sobra nunca es negativo. Por eso, los dos son 0 solo cuando su suma es 0.
```

```empieza
def mcd_torpe(a, b):
    baldosa = b
    while a % baldosa != 0:
        baldosa = baldosa - 1
    return baldosa
```

```resuelto
def mcd_torpe(a, b):
    baldosa = b
    while a % baldosa + b % baldosa != 0:
        baldosa = baldosa - 1
    return baldosa
```

La baldosa de 1 siempre sirve, así que el bucle termina. Un método torpe y sencillo es muy útil: sirve para comprobar el rápido. Llévalo al laboratorio y prueba los dos con números de siete cifras.

### Dos autobuses

Un autobús pasa cada 12 minutos y otro, cada 18. Acaban de salir los dos a la vez. ¿Dentro de cuántos minutos vuelven a coincidir? Escribe `coinciden`.

```problema
clase: Combinarlo
casos: coinciden(12, 18) = 36; coinciden(4, 6) = 12; coinciden(5, 7) = 35; coinciden(10, 10) = 10; coinciden(18, 12) = 36
tuyo: 6, 8
pista: El primero pasa a los 12, a los 24, a los 36… ¿Cómo sabes, en cada uno de esos minutos, si también pasa el segundo?
pista: Pasa si los minutos se dividen justo entre 18. Empieza en `a` y, mientras no pase el segundo, suma otra vez `a`.
```

```empieza
def coinciden(a, b):
    minutos = a
    return minutos
```

```resuelto
def coinciden(a, b):
    minutos = a
    while minutos % b != 0:
        minutos = minutos + a
    return minutos
```

A los 12 y a los 24 sobran minutos; a los 36, no. Es el **mínimo común múltiplo**: el número más chico que se puede dividir entre los dos. Aquí se busca paso a paso. En la ficha siguiente hay una forma de saberlo sin ningún bucle.

### Contar hacia abajo

Aquí no hay que escribir nada. Esta función es la `mcd_torpe` de antes, con el nombre de la rápida: empieza por el segundo número y va bajando de uno en uno, hasta dar con uno que divida a los dos. Es lenta, pero parece imposible que falle. Y falla con uno de los cuatro casos que hay debajo de la tabla.

```rompe
casos: mcd(48, 18) = 6; mcd(7, 5) = 1; mcd(12, 12) = 12
candidatos: 18, 48; 0, 9; 9, 0; 1, 9
vale: a >= 0 and b >= 0 | Es para números desde el 0.
rompe: 9, 0
pista: Di por qué número empieza en cada uno de los cuatro. ¿Hay alguno raro?
pista: `a % d` es el resto de dividir entre `d`. ¿Entre qué número no se puede dividir?
```

```rota
def mcd(a, b):
    d = b
    while a % d + b % d != 0:
        d = d - 1
    return d
```

Con 9 y 0 empieza por el 0, y dividir entre 0 no se puede. La de la ficha contesta 9 sin dar ni una vuelta, porque mira si es 0 antes de dividir.

Con 0 y 9 acierta. Por eso el 0 hay que probarlo en cada sitio donde puede ir, y no solo en uno.
