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

```datos
min(48, 18) - mcd(48, 18) + 1 = 13
vueltas("mcd(20, 8)") = 2
mcd(48, 18) = 6
```

## Predecir

Esto es lo que acabas de hacer, escrito para Python. Repetías mientras quedaba algo por cubrir, y eso dice `while`: «mientras». Lo que se repite es el **bucle**, y cada repetición, una **vuelta**.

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

**Cuánto cuesta.** Pocas vueltas: cada dos, el número mayor queda en menos de la mitad. Aquí, de 48 pasa a 12. Con números de 30 cifras suelen bastar unas 60 vueltas.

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
mcd(48, -18) = -6 | Falla. Debería ser 6, pero en Python el resto toma el signo del número por el que divides. Se arregla devolviendo `abs(a)`, que quita el signo.
mcd(0.3, 0.1) = 2.7755575615628914e-17 | Falla. Debería ser 0,1. Los decimales se guardan con un error minúsculo, y aquí ese error se confunde con un resto de verdad. Este programa solo es fiable con números enteros.
```

**Ya sabes** repetir con `while`, quedarte con lo que sobra con `%` y guardar un valor antes de reemplazarlo. Y una idea que vuelve muchas veces: cambiar un problema por otro más chico que tiene la misma respuesta.

Euclides lo describió hace más de dos mil años, restando una y otra vez en lugar de dividir. **Hoy** Python busca el máximo común divisor cada vez que simplifica una fracción, y ya lo trae hecho: `math.gcd(48, 18)`.

```datos
round(sum(vueltas(f"mcd({7**k % 10**18}, {3**k % 10**18})") for k in range(50, 550)) / 500) = 35
```
