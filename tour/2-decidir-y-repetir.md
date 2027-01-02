# Decidir y repetir

parte: Empezar
pregunta: ¿Cómo hace mil cosas un programa de seis líneas?
programa: dice en cuántos meses ahorras 200
podras: escribir programas que eligen qué hacer y que repiten algo las veces que haga falta

```python
ahorro = 0
meses = 0
while ahorro < 200:
    ahorro = ahorro + 30
    meses = meses + 1
print(f"Tardas {meses} meses")
```

```salida
Tardas 7 meses
```

## Preguntar

id: verdadero
idea: Una pregunta da un valor: `True` si es verdad y `False` si no.

Se compara con `<`, `>`, `<=` (menor o igual), `>=` y `!=` (distinto). Para saber si son iguales, `==`, con dos signos: uno solo guarda un valor.

La respuesta es un valor como otro cualquiera: se puede enseñar, y también guardar con un nombre. `True` y `False` van con mayúscula y sin comillas.

```python
ahorro = 170
print(ahorro >= 200)
print(ahorro + 30 >= 200)
```

```salida
False
True
```

```adivina
pide: La primera pregunta da `False`. ¿Y la segunda?
opciones: True | False | 200
bien: 170 + 30 son 200 justos, y a `>=` le vale. Con `>` habría salido `False`.
```

## Decidir con if

id: decidir
idea: Con `if`, una parte del programa solo se ejecuta si algo se cumple.
mas: python#elegir-entre-varios-casos

La línea del `if` termina en dos puntos. Lo que depende de ella va debajo, con cuatro espacios delante: esos espacios dicen qué está dentro. Lo que vuelve al borde se ejecuta siempre.

`else` recoge todos los demás casos. Va a la altura del `if`, también con dos puntos, y lo suyo, dentro.

```python
ahorro = 180
if ahorro >= 200:
    print("Ya llega")
print("Fin")
```

```salida
Fin
```

```cambia
pide: Como 180 no llega, solo sale `Fin`. Añade un `else` para que antes diga `Faltan 20`, calculándolo.
da: Faltan 20 | Fin
con: else
sin: 20
pista: Encima del último `print` va `else:`, sin espacios delante. Dentro, un texto con `f` y `{200 - ahorro}`.
bien: Pon 250 en la primera línea. Entra por el otro lado, y nunca por los dos.
```

```solucion
ahorro = 180
if ahorro >= 200:
    print("Ya llega")
else:
    print(f"Faltan {200 - ahorro}")
print("Fin")
```

### 2

```ordena
pide: Ordena las líneas para que diga si `n` es par o impar. Una sobra.
pista: Un número es par si al dividirlo entre 2 no queda resto. Cada `print` va debajo de lo suyo.
bien: La que sobra lleva un solo `=`. Eso guarda un valor, y en una pregunta Python no lo admite.
```

```lineas
else:
    print("impar")
if n % 2 = 0:
    print("par")
n = 7
if n % 2 == 0:
```

```casos
n = 7 => impar
n = 10 => par
n = 0 => par
```

```solucion
n = 7
if n % 2 == 0:
    print("par")
else:
    print("impar")
```

### 3

```python
edad = 15
```

```escribe
pide: La entrada cuesta 10 euros, y 6 si tienes menos de 18 años. Escribe debajo un programa que diga cuánto pagas: solo el número.
pista: Un `if` con `edad < 18`, su `else`, y un `print` en cada lado.
bien: Con 18 justos se pagan 10: «menos de 18» no incluye el 18. Ese es el caso que más se falla.
```

```casos
edad = 15 => 6
edad = 18 => 10
edad = 40 => 10
```

```solucion
edad = 15
if edad < 18:
    print(6)
else:
    print(10)
```

## Más de dos casos

id: casos
idea: `elif` hace otra pregunta cuando la anterior no se ha cumplido.
mas: python#elegir-entre-varios-casos

Se miran en orden, de arriba abajo, y solo se ejecuta la primera parte que se cumple. Las de después ni se miran.

Puedes poner todos los `elif` que quieras. El `else` del final es para lo que quede, y no es obligatorio.

```python
ahorro = 180
if ahorro >= 200:
    print("Ya llega")
elif ahorro >= 100:
    print("Vas por la mitad")
else:
    print("Acabas de empezar")
```

```salida
Vas por la mitad
```

```cambia
pide: Con 180 falta muy poco. Añade un caso para que desde 150 diga `Falta poco`.
da: Falta poco
con: 150
pista: Tiene que ir antes que el de 100. Si va después, no llega a mirarse.
bien: 180 cumple las dos preguntas, la de 150 y la de 100. Gana la que va antes.
```

```solucion
ahorro = 180
if ahorro >= 200:
    print("Ya llega")
elif ahorro >= 150:
    print("Falta poco")
elif ahorro >= 100:
    print("Vas por la mitad")
else:
    print("Acabas de empezar")
```

### 2

```ordena
pide: Ordena las líneas para que ponga la nota en palabras: desde 9, sobresaliente, y desde 5, aprobado. Una sobra.
pista: Se empieza por la más exigente. Si va antes la de 5, un 9 se queda en aprobado.
bien: En el `elif` no hace falta decir «y menos de 9». Si ha llegado ahí, ya se sabe.
```

```lineas
    print("Aprobado")
else:
nota = 9
if nota >= 5:
    print("Sobresaliente")
elif nota >= 5:
    print("Suspenso")
if nota >= 9:
```

```casos
nota = 9 => Sobresaliente
nota = 6 => Aprobado
nota = 3 => Suspenso
```

```solucion
nota = 9
if nota >= 9:
    print("Sobresaliente")
elif nota >= 5:
    print("Aprobado")
else:
    print("Suspenso")
```

### 3

```python
n = -4
```

```escribe
pide: Escribe debajo un programa que diga si `n` es `positivo`, `negativo` o `cero`.
pista: Son tres casos: `if`, `elif` y `else`. Dos llevan pregunta, y el que queda no la necesita.
bien: Da igual por cuál se empiece, porque un número solo cumple una de las tres. En la nota de antes, no daba igual.
```

```casos
n = -4 => negativo
n = 0 => cero
n = 7 => positivo
```

```solucion
n = -4
if n > 0:
    print("positivo")
elif n < 0:
    print("negativo")
else:
    print("cero")
```

## Dos preguntas a la vez

id: dos-preguntas
idea: Con `and` tienen que cumplirse las dos preguntas. Con `or` basta con una.
mas: python#pedir-dos-condiciones-a-la-vez

`not` le da la vuelta a la respuesta: `not True` es `False`.

A cada lado va una pregunta entera. `hora == 9 or hora == 21` repite el nombre, y no se puede ahorrar. Para saber si algo está entre dos números sí hay un atajo, como en matemáticas: `9 <= hora < 21`.

```python
hora = 23
abierto = hora >= 9 and hora < 21
print(abierto, not abierto)
```

```salida
False True
```

```cambia
pide: Ahora es una tienda que abre de noche, de las 21 a las 9. A las 23 tiene que salir `True False`.
da: True False
con: 23
pista: De noche son las 21 o más, o menos de las 9. Con una de las dos basta.
bien: Con `and` estaría siempre cerrada: ninguna hora llega a 21 y a la vez no pasa de 9.
```

```solucion
hora = 23
abierto = hora >= 21 or hora < 9
print(abierto, not abierto)
```

### 2

```python
mes = 5
if mes == 7 or 8:
    print("Vacaciones")
else:
    print("Clase")
```

```salida
Vacaciones
```

```cambia
pide: En el mes 5 hay clase, y sale `Vacaciones`. Arréglalo sin cambiar el mes: las vacaciones son el 7 y el 8.
da: Clase
con: 8
pista: Mira lo que hay a la derecha del `or`: un 8 solo no es una pregunta.
bien: Un número suelto cuenta como `True`, menos el 0. Así que entraba siempre, y Python no avisaba.
```

```solucion
mes = 5
if mes == 7 or mes == 8:
    print("Vacaciones")
else:
    print("Clase")
```

### 3

```python
n = 2028
```

```escribe
pide: El año `n` tiene 366 días si se puede repartir entre 4 y no entre 100, o si se puede entre 400. Si no, 365. Escribe cuántos tiene.
pista: Repartir sin que sobre es `n % 4 == 0`. Son tres preguntas: las dos primeras con `and`, entre paréntesis, y la otra con `or`.
bien: 1900 tuvo 365 días, y 2000, 366. Sin esa regla, el calendario se iría separando del sol tres días cada 400 años.
```

```casos
n = 2028 => 366
n = 1900 => 365
n = 2000 => 366
n = 2027 => 365
```

```solucion
n = 2028
if (n % 4 == 0 and n % 100 != 0) or n % 400 == 0:
    print(366)
else:
    print(365)
```

## La segunda pregunta no siempre se hace

id: segunda-pregunta
idea: Python deja de preguntar en cuanto ya sabe la respuesta.
mas: python#pedir-dos-condiciones-a-la-vez

Con `and`, si la primera no se cumple, la segunda da igual y ni se mira. Con `or` pasa lo mismo al revés: si la primera se cumple, ya basta.

Sirve para protegerse. Dividir entre cero falla, así que antes se pregunta si se puede. El orden importa: aquí la división se hace primero, y el programa se para sin llegar a la otra pregunta.

```python
total = 0
notas = 0
if total / notas >= 5 and notas != 0:
    print("Aprobado")
else:
    print("Sin aprobar")
```

```salida
ZeroDivisionError: division by zero
```

```cambia
pide: Arréglalo sin cambiar los números ni quitar ninguna pregunta. Tiene que salir `Sin aprobar`.
da: Sin aprobar
con: and
pista: Primero se pregunta si `notas` no es 0, y detrás del `and`, la división.
bien: Verás muchas veces una pregunta que parece de sobra delante de otra. Está ahí para que la otra no falle.
```

```solucion
total = 0
notas = 0
if notas != 0 and total / notas >= 5:
    print("Aprobado")
else:
    print("Sin aprobar")
```

## Repetir con while

id: mientras
idea: `while` repite mientras algo se cumpla, cuando no sabes cuántas vueltas harán falta.
mas: python#repetir-mientras-se-cumpla-algo

Mira la condición antes de cada vuelta. Si se cumple, hace lo de dentro y vuelve a mirar. Si no, sigue por debajo. A lo que da vueltas se le llama bucle.

Este programa ahorra 30 al mes y cuenta los meses que tarda en llegar a 200.

```python
ahorro = 0
meses = 0
while ahorro < 200:
    ahorro = ahorro + 30
    meses = meses + 1
print(meses)
```

```salida
7
```

```adivina
pide: Sin ejecutarlo: ¿cuántos meses van a salir?
opciones: 6 | 7 | 200
bien: A los 6 meses hay 180. Todavía es menos que 200, así que da otra vuelta.
```

### 2

```python
n = 20
vueltas = 0
while n > 1:
    n = n // 2
    vueltas = vueltas + 1
print(vueltas)
```

```salida
4
```

```sigue
pide: Sin ejecutarlo: ¿cuánto vale `n` al acabar cada vuelta, y se cumple todavía la condición?
pista: `//` se queda con la parte entera: 5 // 2 es 2. Si `n > 1` da `True`, hay otra vuelta.
bien: La última vuelta es la primera que deja la condición en `False`. Un número de mil cifras tampoco tarda mucho: cada vuelta quita la mitad.
```

```tabla
vuelta | n | n > 1
1 | 10 | True
2 | ¿5? | ¿True?
3 | ¿2? | ¿True?
4 | ¿1? | ¿False?
```

### 3

```python
meta = 1000
```

```escribe
pide: Un papel tiene 1 de grosor, y cada vez que lo doblas tiene el doble. Escribe cuántas veces hay que doblarlo para que pase de `meta`.
pista: Empieza con `grosor = 1` y `veces = 0`. Se repite mientras el grosor no pase: `while grosor <= meta:`.
bien: En diez dobleces ya pasa de 1000. En veinte pasaría de un millón.
```

```casos
meta = 1000 => 10
meta = 1 => 1
meta = 64 => 7
```

```solucion
meta = 1000
grosor = 1
veces = 0
while grosor <= meta:
    grosor = grosor * 2
    veces = veces + 1
print(veces)
```

## La vuelta que no acaba

id: sin-fin
idea: Si la condición se cumple siempre, el programa no termina nunca.
mas: python#salir-de-un-bucle-antes-de-tiempo

Pasa cuando dentro no cambia nada, o cuando cambia y se salta el final. Este programa repite mientras el ahorro sea distinto de 200. Va de 30 en 30: 180, 210, 240… Nunca vale 200 justos.

No se estropea nada. Pulsa Detener, y se puede volver a empezar.

```python
ahorro = 0
while ahorro != 200:
    ahorro = ahorro + 30
print(ahorro)
```

```cambia
pide: Ejecútalo y detenlo. Después cambia la condición para que pare al llegar a 200 o al pasarse.
da: 210
pista: Tiene que repetir mientras el ahorro sea menor que 200.
bien: Con `<` da igual saltarse el 200. En un bucle, «mientras no llegue» es más seguro que «mientras no sea».
```

```solucion
ahorro = 0
while ahorro < 200:
    ahorro = ahorro + 30
print(ahorro)
```

## Repetir con for

id: repetir
idea: `for` repite lo que tiene dentro, y en cada vuelta el nombre vale otra cosa.
mas: python#repetir-algo-un-numero-de-veces

`range(1, 4)` va dando 1, 2 y 3: empieza en el primero y no llega al segundo. Con un solo número empieza en 0, y `range(3)` da 0, 1 y 2.

`for` sirve cuando se sabe cuántas vueltas hay que dar. Si no se sabe, `while`.

```python
ahorro = 0
for mes in range(1, 4):
    ahorro = ahorro + 30
    print(mes, ahorro)
```

```salida
1 30
2 60
3 90
```

```cambia
pide: Haz que llegue hasta el mes 5.
da: 1 30 | 2 60 | 3 90 | 4 120 | 5 150
con: range
pista: El segundo número de `range` no llega a salir.
bien: Para llegar al 5 se escribe un 6. Es uno de los despistes más corrientes al programar.
```

```solucion
ahorro = 0
for mes in range(1, 6):
    ahorro = ahorro + 30
    print(mes, ahorro)
```

### 2

```python
for n in range(1, 4):
    print(n)
    print("fin")
```

```salida
1
fin
2
fin
3
fin
```

```cambia
pide: `fin` tiene que salir una sola vez, cuando acabe de contar. Arréglalo.
da: 1 | 2 | 3 | fin
pista: No hay que borrar ni añadir ninguna línea. Mira los espacios que hay delante de la última.
bien: Lo que está dentro se hace en cada vuelta, y lo que vuelve al borde, al acabar. Solo lo dicen los espacios.
```

```solucion
for n in range(1, 4):
    print(n)
print("fin")
```

### 3

```python
n = 3
```

```escribe
pide: Escribe debajo un programa que enseñe los cuadrados desde el 1 hasta el de `n`, uno en cada línea. Con 3 salen 1, 4 y 9.
pista: Un `for` con otro nombre, `for i in range(1, n + 1):`, y dentro un solo `print`.
bien: El `+ 1` hace falta porque `range` no llega al segundo número. Aquí tampoco llega si ese número es una cuenta.
```

```casos
n = 3 => 1 | 4 | 9
n = 1 => 1
n = 5 => 1 | 4 | 9 | 16 | 25
```

```solucion
n = 3
for i in range(1, n + 1):
    print(i * i)
```

## Llevar la cuenta

id: acumular
idea: Una variable que empieza en 0 puede ir sumando lo que sale en cada vuelta.
mas: listas#sumar-contar-y-buscar-el-mayor

Se pone antes del bucle, para que empiece una sola vez. Dentro se le suma lo de cada vuelta, y al acabar tiene el total. Para contar es igual, pero se suma 1.

Este programa suma los números del 1 al 100. Con un `if` dentro del bucle, solo sumaría los que interesen.

```python
total = 0
for n in range(1, 101):
    total = total + n
print(total)
```

```salida
5050
```

```cambia
pide: Haz que sume solo los que se pueden dividir entre 3.
da: 1683
sin: 1683
pista: Dentro del `for`, un `if n % 3 == 0:`. La suma va dentro del `if`, con ocho espacios delante.
bien: Son 3, 6, 9… hasta 99. La suma solo se hace cuando se entra en el `if`, pero el bucle da sus cien vueltas.
```

```solucion
total = 0
for n in range(1, 101):
    if n % 3 == 0:
        total = total + n
print(total)
```

### 2

```python
total = 0
for n in range(1, 6):
    if n != 3:
        total = total + n
print(total)
```

```salida
12
```

```sigue
pide: Sin ejecutarlo: ¿cuánto vale `total` al acabar cada vuelta?
pista: `!=` es «distinto de». En la vuelta del 3 no se entra en el `if`, y `total` se queda como estaba.
bien: En la vuelta del 3 no pasa nada, pero la vuelta se da igual. Un `if` dentro de un bucle no lo para.
```

```tabla
n | total
1 | 1
2 | ¿3?
3 | ¿3?
4 | ¿7?
5 | ¿12?
```

### 3

```python
n = 5
```

```escribe
pide: Escribe debajo un programa que multiplique todos los números del 1 al `n`. Con 5 es 1 · 2 · 3 · 4 · 5, que son 120.
pista: Es como sumar, con `*`. Piensa en cuánto tiene que empezar valiendo el total.
bien: El total empieza en 1. Si empezara en 0, daría 0 siempre. En matemáticas se escribe `n!`, y crece muchísimo.
```

```casos
n = 5 => 120
n = 1 => 1
n = 10 => 3628800
```

```solucion
n = 5
total = 1
for i in range(1, n + 1):
    total = total * i
print(total)
```

## Desde cero: el número que sube y baja

id: sube-y-baja
idea: Un bucle, un `if` dentro y una cuenta de los pasos. Lo escribes tú.

Coge un número. Si es par, divídelo entre 2. Si es impar, multiplícalo por 3 y suma 1. Repite hasta llegar a 1.

Desde el 6 se pasa por 3, 10, 5, 16, 8, 4, 2 y 1: son 8 pasos. Parece que siempre se llega, pero nadie ha sabido demostrarlo.

```python
n = 6
```

```escribe
pide: Escribe debajo un programa que diga cuántos pasos hay desde `n` hasta 1.
pista: Empieza con `pasos = 0` y `while n != 1:`. Dentro van un `if` con su `else` y, debajo, sumar 1 a los pasos.
bien: Desde el 27 sube hasta 9232 antes de bajar. A mano, nadie tendría paciencia.
```

```casos
n = 6 => 8
n = 1 => 0
n = 27 => 111
```

```solucion
n = 6
pasos = 0
while n != 1:
    if n % 2 == 0:
        n = n // 2
    else:
        n = 3 * n + 1
    pasos = pasos + 1
print(pasos)
```
