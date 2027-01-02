# Bucles dentro de bucles

parte: Empezar
pregunta: ¿Y si en cada vuelta hay que dar más vueltas?
programa: escribe la tabla de multiplicar
podras: repetir algo dentro de otra repetición, salir en cuanto sabes la respuesta y seguir un bucle en un papel

```python
n = 5
for fila in range(1, n + 1):
    linea = f"{fila}:"
    for columna in range(1, n + 1):
        linea += f" {fila * columna}"
    print(linea)
```

```salida
1: 1 2 3 4 5
2: 2 4 6 8 10
3: 3 6 9 12 15
4: 4 8 12 16 20
5: 5 10 15 20 25
```

## Sumar sobre lo que hay

id: mas-igual
idea: `total += n` le suma `n` a lo que ya había. Es `total = total + n`, más corto.
mas: listas#sumar-contar-y-buscar-el-mayor

Se hace tantas veces que tiene su propio signo. Hay uno para cada cuenta: `-=` quita, `*=` multiplica y `//=` reparte.

Con un texto, `+=` le pega algo detrás. Si `linea` es `"1 2"`, después de `linea += " 3"` es `"1 2 3"`. Para empezar de cero está `""`, un texto sin nada dentro.

```python
total = 0
for n in range(1, 5):
    total += n
    print(n, total)
```

```salida
1 1
2 3
3 6
4 10
```

```cambia
pide: Haz que vaya multiplicando en lugar de sumar. Al final tiene que salir `4 24`.
da: 1 1 | 2 2 | 3 6 | 4 24
pista: Con `*=`, y mirando en cuánto empieza `total`: 0 por lo que sea es 0.
bien: Para sumar se empieza en 0, y para multiplicar, en 1. Son los números que no cambian nada.
```

```solucion
total = 1
for n in range(1, 5):
    total *= n
    print(n, total)
```

### 2

```ordena
pide: Ordena las líneas para que salga `0 1 2 3 4` en un solo renglón. Una sobra.
da: 0 1 2 3 4
pista: El texto empieza siendo `"0"`, antes del bucle, y se enseña una sola vez, cuando ya está entero.
bien: La que sobra no añade nada: cambia el texto entero por el último número. Con `+=` lo de antes se queda.
```

```lineas
print(linea)
    linea = f" {n}"
for n in range(1, 5):
linea = "0"
    linea += f" {n}"
```

```solucion
linea = "0"
for n in range(1, 5):
    linea += f" {n}"
print(linea)
```

### 3

```python
dinero = 100
```

```escribe
pide: Gastas 1 euro el primer día, 2 el segundo, 3 el tercero, y así diez días. Escribe debajo cuánto dinero te queda.
pista: Un bucle que va del día 1 al 10, y en cada vuelta `dinero -= dia`.
bien: En diez días se van 55. En cien, 5050: es la suma que ya salió en «Llevar la cuenta».
```

```casos
dinero = 100 => 45
dinero = 55 => 0
dinero = 2000 => 1945
```

```solucion
dinero = 100
for dia in range(1, 11):
    dinero -= dia
print(dinero)
```

## Contar hacia atrás, o de tres en tres

id: salto
idea: El tercer número de `range` es el salto: cuánto se avanza en cada vuelta.
mas: python#repetir-algo-un-numero-de-veces

`range(0, 20, 5)` da 0, 5, 10 y 15. El segundo número sigue sin salir nunca.

El salto puede ser negativo, y entonces se va hacia atrás. Hay que empezar por el grande y acabar por el pequeño. Para que salga el 1 se escribe un 0, que es donde ya no llega.

```python
for n in range(10, 0, -3):
    print(n)
```

```salida
10
7
4
1
```

```adivina
pide: Sin ejecutarlo: ¿cuál es el último número que sale?
opciones: 1 | 0 | -2
bien: Del 4 baja al 1. Del 1 bajaría a -2, que ya se ha pasado del 0, así que ahí se acaba.
```

### 2

```python
for n in range(1, 6, -1):
    print(n)
print("Despega")
```

```salida
Despega
```

```cambia
pide: Tenía que contar hacia atrás, 5, 4, 3, 2 y 1, antes de decir `Despega`. Arréglalo.
da: 5 | 4 | 3 | 2 | 1 | Despega
con: range
pista: Hacia atrás se empieza por el grande. Y el segundo número no sale: para que salga el 1, tiene que ser un 0.
bien: Python no avisó de nada. Del 1 hacia atrás no se llega nunca al 6, así que no daba ni una vuelta.
```

```solucion
for n in range(5, 0, -1):
    print(n)
print("Despega")
```

### 3

```python
n = 7
```

```escribe
pide: Escribe debajo cuánto suman los números impares del 1 al `n`. Con 7 son 1 + 3 + 5 + 7, que dan 16.
pista: Los impares van de dos en dos, empezando en el 1. Acuérdate de que el segundo número de `range` no sale.
bien: Siempre da un cuadrado: 16 es 4 · 4, y 25, 5 · 5. No hace falta un `if`: el salto ya se deja fuera a los pares.
```

```casos
n = 7 => 16
n = 1 => 1
n = 10 => 25
```

```solucion
n = 7
total = 0
for i in range(1, n + 1, 2):
    total += i
print(total)
```

## Salir antes de tiempo

id: salir
idea: `break` acaba el bucle en cuanto ya se sabe la respuesta.
mas: python#salir-de-un-bucle-antes-de-tiempo

Este programa busca el primer número que divide a 91. Al encontrarlo no hay nada más que mirar, y `break` salta a lo que haya debajo del bucle. Sin él, seguiría hasta el final y enseñaría los demás.

Casi siempre va dentro de un `if`. Si no, el bucle se acabaría en la primera vuelta. Con `while` funciona igual.

```python
n = 91
for d in range(2, n):
    if n % d == 0:
        print(d)
        break
```

```salida
7
```

```cambia
pide: Busca ahora el número más grande que lo divide, sin contar el propio 91. Es el 13.
da: 13
sin: 13
pista: Recorre los números al revés, con `range(n - 1, 1, -1)`. El primero que aparezca es el más grande.
bien: 7 · 13 son 91. Así que, con el pequeño en la mano, el grande salía con una división y sin buscarlo.
```

```solucion
n = 91
for d in range(n - 1, 1, -1):
    if n % d == 0:
        print(d)
        break
```

### 2

```ordena
pide: Ahorras 1 euro el primer día, 2 el segundo, 3 el tercero… Ordena las líneas para que salga qué día pasas de 50. Una sobra.
da: 10
pista: Primero se suma lo del día, y después se pregunta. Dentro del `if` van dos cosas: enseñarlo y salir.
bien: El `break` que sobra está a la altura del `if`, y no dentro: acabaría el bucle el primer día.
```

```lineas
        break
    if total > 50:
for dia in range(1, 100):
    break
    total += dia
total = 0
        print(dia)
```

```solucion
total = 0
for dia in range(1, 100):
    total += dia
    if total > 50:
        print(dia)
        break
```

### 3

```python
n = 50
```

```escribe
pide: Escribe debajo el primer número que, multiplicado por sí mismo, pasa de `n`. Con 50 es el 8, porque 7 · 7 son 49 y 8 · 8 son 64.
pista: Recorre los números desde el 1. En cuanto `i * i > n`, lo enseñas y sales con `break`.
bien: Con `while i * i <= n` no hace falta `break`. De las dos maneras, quédate con la que antes entiendas.
```

```casos
n = 50 => 8
n = 3 => 2
n = 100 => 11
```

```solucion
n = 50
for i in range(1, n + 2):
    if i * i > n:
        print(i)
        break
```

## Seguirlo vuelta a vuelta

id: vuelta-a-vuelta
idea: Para entender un bucle, apunta cuánto vale cada cosa al acabar cada vuelta.
mas: numeros#separar-las-cifras-de-un-numero

Una columna por nombre y una fila por vuelta. Aquí, el bucle le va quitando cifras a un número: `n % 10` es la última, y `n // 10`, las demás.

```python
n = 738
suma = 0
while n > 0:
    suma += n % 10
    n = n // 10
print(suma)
```

```salida
18
```

```sigue
pide: Sin ejecutarlo: ¿cuánto valen al acabar cada vuelta?
pista: En la segunda vuelta `n` empieza siendo 73. La última cifra es un 3, y queda el 7.
bien: 18 se puede repartir entre 9, así que 738 también. Es la regla del colegio.
```

```tabla
vuelta | n | suma
1 | 73 | 8
2 | ¿7? | ¿11?
3 | ¿0? | ¿18?
```

## Un bucle dentro de otro

id: dentro-de-otro
idea: El bucle de dentro da todas sus vueltas por cada una del de fuera.
mas: matrices#recorrer-una-matriz-casilla-a-casilla

Como en un reloj: por cada hora, los minutos dan la vuelta entera. Cuando el de fuera avanza, el de dentro empieza otra vez.

Lo que va en el segundo bucle lleva ocho espacios delante. Lo que solo lleva cuatro se hace una vez por cada vuelta del primero.

```python
veces = 0
for fila in range(1, 4):
    for columna in range(1, 3):
        veces += 1
        print(fila, columna)
print(veces)
```

```salida
1 1
1 2
2 1
2 2
3 1
3 2
6
```

```adivina
pide: Sin ejecutarlo: ¿qué número sale en la última línea?
opciones: 5 | 6 | 3
bien: Tres filas de dos. Las vueltas se multiplican, y por eso un bucle doble puede tardar mucho.
```

### 2

```python
for i in range(1, 4):
    for j in range(1, 3):
        print(i * j)
```

```salida
1
2
2
4
3
6
```

```sigue
pide: Sin ejecutarlo: ¿cuánto valen cada vez que llega al `print`?
mira: 3
pista: Mientras `j` da sus dos vueltas, `i` no cambia. Después, `j` vuelve al 1.
bien: `j` corre e `i` va despacio, como minutos y horas.
```

```tabla
i | j | i * j
1 | 1 | 1
1 | 2 | 2
¿2? | ¿1? | 2
2 | ¿2? | ¿4?
¿3? | ¿1? | ¿3?
3 | ¿2? | ¿6?
```

### 3

```python
meta = 7
```

```escribe
pide: Tiras dos dados. Escribe debajo de cuántas maneras pueden sumar `meta`. Un 3 y un 4 es una manera, y un 4 y un 3, otra.
pista: Un bucle por cada dado, del 1 al 6, y dentro un `if a + b == meta:` que cuente.
bien: El 7 es lo que más sale: seis maneras de 36. El 2 y el 12 solo tienen una.
```

```casos
meta = 7 => 6
meta = 2 => 1
meta = 13 => 0
```

```solucion
meta = 7
veces = 0
for a in range(1, 7):
    for b in range(1, 7):
        if a + b == meta:
            veces += 1
print(veces)
```

## Que el de dentro dependa del de fuera

id: depende
idea: El de dentro puede dar más o menos vueltas según por dónde vaya el de fuera.
mas: ficha/triangulo-de-pascal

Basta con usar el nombre del de fuera en el `range` del de dentro. Con `range(i)` da una vuelta la primera vez, dos la segunda, y así.

Mira dónde está cada línea. `linea = ""` va dentro del primer bucle, para que cada fila empiece vacía. El `print` va detrás del segundo, cuando la fila ya está entera.

```python
for i in range(1, 5):
    linea = ""
    for j in range(i):
        linea += "*"
    print(linea)
```

```salida
*
**
***
****
```

```cambia
pide: Pon números en lugar de asteriscos: que salga `1`, después `12`, `123` y `1234`.
da: 1 | 12 | 123 | 1234
con: for
pista: Dentro, `linea += f"{j}"`. Y como `range(i)` empieza en el 0, para ir del 1 al `i` hace falta `range(1, i + 1)`.
bien: Cada fila vuelve a empezar por el 1: el bucle de dentro no se acuerda de la fila de antes.
```

```solucion
for i in range(1, 5):
    linea = ""
    for j in range(1, i + 1):
        linea += f"{j}"
    print(linea)
```

### 2

```ordena
pide: Cuatro equipos juegan todos contra todos, una sola vez. Ordena las líneas para que salgan los partidos y, al final, cuántos son. Una sobra.
da: 1 2 | 1 3 | 1 4 | 2 3 | 2 4 | 3 4 | 6
pista: El segundo equipo empieza detrás del primero, en `a + 1`. Así no sale el 2 contra el 1 si ya salió el 1 contra el 2.
bien: Con la que sobra saldrían 16: cada pareja dos veces, y cada equipo contra sí mismo.
```

```lineas
print(partidos)
    for b in range(1, 5):
        print(a, b)
    for b in range(a + 1, 5):
for a in range(1, 5):
        partidos += 1
partidos = 0
```

```solucion
partidos = 0
for a in range(1, 5):
    for b in range(a + 1, 5):
        print(a, b)
        partidos += 1
print(partidos)
```

### 3

```python
n = 12
```

```escribe
pide: Escribe debajo de cuántas maneras sale `n` multiplicando dos números. Con 12 son tres: 1 · 12, 2 · 6 y 3 · 4. El 4 · 3 ya está contado.
pista: El primero, `a`, va del 1 al `n`. El segundo empieza donde vaya el primero: `range(a, n + 1)`.
bien: Si el segundo empezara siempre en el 1, cada pareja saldría dos veces.
```

```casos
n = 12 => 3
n = 7 => 1
n = 36 => 5
```

```solucion
n = 12
veces = 0
for a in range(1, n + 1):
    for b in range(a, n + 1):
        if a * b == n:
            veces += 1
print(veces)
```

## La cuenta que no vuelve a cero

id: no-vuelve-a-cero
idea: Lo que se pone a cero antes de los dos bucles lo va sumando todo, de una fila a la siguiente.
mas: matrices#recorrer-una-matriz-casilla-a-casilla

`total = 0` puede ir en tres sitios. Antes de los dos bucles se hace una vez, y al final está la suma de todo. Entre los dos, cada fila empieza de cero. Dentro del segundo borra lo que se lleva, y no suma nada.

Este programa tenía que sumar cada fila por separado: 1 + 2 + 3, después 2 + 4 + 6, y después 3 + 6 + 9.

```python
total = 0
for fila in range(1, 4):
    for columna in range(1, 4):
        total += fila * columna
    print(fila, total)
```

```salida
1 6
2 18
3 36
```

```cambia
pide: Tenía que salir 6, 12 y 18. Arréglalo.
da: 1 6 | 2 12 | 3 18
con: for
pista: `total = 0` tiene que hacerse en cada fila: dentro del primer bucle y antes del segundo.
bien: La primera fila estaba bien, y por eso cuesta verlo. Al probar un bucle doble, mira también la segunda.
```

```solucion
for fila in range(1, 4):
    total = 0
    for columna in range(1, 4):
        total += fila * columna
    print(fila, total)
```

## Primero una línea, después todas

id: primero-una
idea: Un bucle doble se escribe por partes: primero una fila y, cuando sale bien, se mete en otro bucle.
mas: ficha/divisores-y-numeros-perfectos

De golpe hay que pensar en dos cosas a la vez. Es más fácil dejar quieto lo de fuera: este programa enseña qué números dividen a uno solo, el 12.

Cuando ya funciona, `n = 12` se convierte en `for n in range(…)`, y todo lo demás se mete debajo, con cuatro espacios más.

```python
n = 12
linea = f"{n}:"
for d in range(1, n + 1):
    if n % d == 0:
        linea += f" {d}"
print(linea)
```

```salida
12: 1 2 3 4 6 12
```

```cambia
pide: Ahora hazlo para todos los números del 4 al 6, un renglón por número.
da: 4: 1 2 4 | 5: 1 5 | 6: 1 2 3 6
con: for
pista: Cambia la primera línea por `for n in range(4, 7):`. Después elige todas las demás y pulsa Tab: se mueven juntas.
bien: El `print` también se ha movido. Si se queda en el borde, solo enseña el último renglón.
```

```solucion
for n in range(4, 7):
    linea = f"{n}:"
    for d in range(1, n + 1):
        if n % d == 0:
            linea += f" {d}"
    print(linea)
```

## Desde cero: la tabla de multiplicar

id: tabla-multiplicar
idea: Dos bucles y un renglón que se va llenando. Lo escribes tú.

Con `n = 3` salen tres filas: `1: 1 2 3`, `2: 2 4 6` y `3: 3 6 9`. Empieza por una sola, y cuando salga bien, las demás:

1. Un renglón que empieza con el número de la fila y dos puntos.
2. Un bucle que le va pegando cada producto, con un espacio delante.
3. Enseñarlo cuando ya está entero.
4. Todo eso, dentro de un bucle que recorre las filas.

```python
n = 3
```

```escribe
pide: Escribe debajo la tabla de multiplicar de los números del 1 al `n`.
pista: En cada fila, `linea = f"{fila}:"`. Y en el bucle de dentro, `linea += f" {fila * columna}"`.
bien: Pon un 10 y tienes la del colegio. Con 100 son diez mil cuentas, y el programa es el mismo.
```

```casos
n = 3 => 1: 1 2 3 | 2: 2 4 6 | 3: 3 6 9
n = 1 => 1: 1
n = 2 => 1: 1 2 | 2: 2 4
```

```solucion
n = 3
for fila in range(1, n + 1):
    linea = f"{fila}:"
    for columna in range(1, n + 1):
        linea += f" {fila * columna}"
    print(linea)
```
