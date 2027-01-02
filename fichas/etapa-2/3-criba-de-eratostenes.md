# Criba de Eratóstenes
funcion: criba
entradas: n = 30
columnas: p
observar: tachado[p]
resumen: Encuentra todos los primos hasta un número tachando los que no lo son.
aprendes: a gastar memoria para no repetir trabajo, con un bucle dentro de otro.
siguiente: Hasta aquí las listas guardaban números. Ahora toca juntar letras y cifras: un **texto**.

## A mano

Quieres todos los primos hasta 30. La forma torpe es preguntar por cada número, como en la etapa 1. Funciona, pero con cada uno se empieza de cero: lo que aprendiste del 14 no sirve para el 15. En total son 45 vueltas.

Hazlo al revés. En lugar de buscar los primos, **tacha los que no lo son**. Escribe los números del 2 al 30 y ve en orden:

| Número | ¿Tachado? | Qué haces |
|---|---|---|
| 2 | No: es primo | Tachas 4, 6, 8, 10… hasta 30 |
| 3 | No: es primo | Tachas 6, 9, 12, 15… El 6 y el 12 ya lo estaban |
| 4 | Sí | Nada. Sus múltiplos ya los tachó el 2 |

**Ahora tú**: sigue con el 5 y el 7, y fíjate en qué números nuevos tacha cada uno. Uno de los dos no tacha ninguno. ¿Cuál, y por qué? Al terminar tienen que quedarte 10 sin tachar.

```respuesta
El 5 solo tacha uno nuevo, el **25**: el 10, el 15, el 20 y el 30 ya lo estaban. El **7** no tacha ninguno. El 14, el 21 y el 28 ya los tacharon el 2 y el 3, y el primero que sería suyo es 7 × 7, que son 49 y se pasa de 30.

Quedan 2, 3, 5, 7, 11, 13, 17, 19, 23 y 29.
```

Una **criba** es un colador: lo que no quieres cae, y lo que queda es lo que buscabas. Esta la inventó Eratóstenes hace más de 2200 años.

```datos
sum(vueltas(f"es_primo({k})") for k in range(2, 31)) = 45
criba(30) == [2, 3, 5, 7, 11, 13, 17, 19, 23, 29] = True
```

## Predecir

Ya has leído algún bucle dentro de otro, y aquí es el centro del algoritmo: el de la línea 7 se recorre entero en cada vuelta del de la línea 4. Pero solo cuando `p` no está tachado.

```partes
2: Preparar dónde apuntar los primos
3: Preparar una casilla por número, sin tachar
4: Ir de número en número
5-6: ¿Sin tachar? Es primo: apuntarlo
7-8: Tachar sus múltiplos
9: Entregar los primos
```

```predecir
pregunta: Al calcular `criba(12)`, ¿cuántas veces se ejecuta la línea 8, la que tacha?
respuesta: 7
comprobar: veces 8 criba(12)
si 6: Se tachan seis números distintos, pero uno de ellos se tacha dos veces.
si 8: El 3 no empieza en el 6. Mira dónde empieza el `range` de la línea 7.
pista: El 2 tacha desde el 4, de 2 en 2. El 3 tacha desde el 9, de 3 en 3. ¿Y el 5, que empieza en 5 × 5?
explicacion: El 2 tacha cinco: 4, 6, 8, 10 y 12. El 3 empieza en 9 y tacha dos: 9 y 12. El 12 se tacha dos veces, y no pasa nada. El 5 empezaría en 25, que ya se pasa.
```

```repaso
pregunta: Al calcular `criba({n})`, ¿cuántas veces se tacha una casilla, contando las repetidas?
comprobar: veces 8 criba({n})
con: 16; 20; 10; 25; 15; 18; 28
pista: El 2 tacha desde el 4, de 2 en 2. El 3, desde el 9, de 3 en 3. El 5 empieza en el 25.
explicacion: Cada primo empieza a tachar en su cuadrado, y sigue de tanto en tanto como él vale. Los que tienen un cuadrado mayor que {n} no tachan nada.
```

## Ejecutar

El dibujo se detiene cuando aparece un primo y te pregunta qué va a pasar. Contesta tocando una casilla.

```frases
2: Se prepara una lista vacía. Aquí irán los primos.
3: Se prepara otra lista con una casilla por número, del 0 al {n}, todas sin tachar.
4 si n < 2: No hay ningún número que mirar: el bucle no empieza.
4 si not primos: Se empieza por el 2.
4 si p == n: El {n} era el último: el bucle termina.
4: Se pasa al siguiente número: el {p + 1}.
5 si tachado[p]: El {p} está tachado: no es primo. No hay nada que hacer.
5: El {p} está sin tachar: ningún primo más chico lo divide. Es primo.
6: El {p} se añade al final de la lista.
7 si p * p > n: {p} × {p} = {p * p} se pasa de {n}: no hay nada que tachar.
7 si not tachado[p * p]: Toca tachar los múltiplos de {p}, desde el {p * p}.
7 si multiplo + p > n: Después del {multiplo} no quedan más múltiplos de {p}.
7: De {p} en {p}: después del {multiplo} viene el {multiplo + p}.
8 si tachado[multiplo]: El {multiplo} ya estaba tachado. Se tacha otra vez y no cambia nada.
8: Se tacha el {multiplo}, que es {p} × {multiplo // p}.
9: Los que quedaron sin tachar están en la lista.
fin si len(primos) > 1: Devuelve {primos}. Hay {len(primos)} primos hasta {n}.
```

```pregunta
7 si (p * p > n or not tachado[p * p]) and (p == 2 or primos[-2] ** 2 <= n): El {p} es primo. ¿Cuál es el primer múltiplo de {p} que falta tachar?
opciones: {[*range(2, n + 1), None]}
respuesta: {next((m for m in range(2 * p, n + 1, p) if not tachado[m]), None)}
acierto si dicha is None: {p} × {p} ya se pasa de {n}, y los múltiplos más chicos están tachados. De aquí en adelante no se tacha nada más.
acierto si p == 2: El 4, que es 2 × 2. Desde ahí se tacha de 2 en 2.
acierto: El {dicha}, que es {p} × {p}. Los múltiplos anteriores ya los tachó un primo más chico.
fallo si dicha is None: Todavía queda alguno sin tachar.
fallo si dicha == p: El {p} es primo y se queda. Se tachan los que vienen después.
fallo si dicha % p: El {dicha} no es múltiplo de {p}.
fallo si tachado[dicha]: El {dicha} es múltiplo de {p}, pero ya está tachado.
fallo: El {dicha} falta, pero hay otro antes.
```

## Entender

**Por qué lo que queda es primo.** Si un número no es primo, lo divide algún primo más chico. Ese primo ya pasó antes por el bucle, y lo tachó. Así que, si se llega a un número y está sin tachar, no lo divide ninguno.

**Por qué se empieza en `p * p`.** Los múltiplos anteriores de 5 son 10, 15 y 20: 5 × 2, 5 × 3 y 5 × 4. Todos tienen un divisor más chico que 5, así que ya los tachó el 2 o el 3. El primero que solo puede tachar el 5 es 5 × 5.

**Por qué termina.** Los dos bucles son `for`, y un `for` siempre se acaba.

**Cuánto cuesta.** Para encontrar los primos hasta 1000 se tacha 1411 veces. Preguntando a cada número con la ficha de primalidad harían falta 5288 vueltas, y la diferencia crece: hasta 10 000 son 16 981 contra 117 527.

**Qué se paga a cambio.** Memoria. Hay que guardar una casilla por cada número, aunque al final solo interesen unos pocos. Gastar memoria para ahorrar trabajo es una idea que vas a ver muchas veces.

```datos
len(criba(30)) = 10
veces(8, "criba(1000)") = 1411
sum(vueltas(f"es_primo({k})") for k in range(2, 1001)) = 5288
veces(8, "criba(10000)") = 16981
sum(vueltas(f"es_primo({k})") for k in range(2, 10001)) = 117527
```

```lineas
1: Define la función `criba`, que recibe hasta qué número buscar.
2: Prepara una lista vacía. Aquí se irán guardando los primos.
3: Prepara una lista con `n + 1` casillas, todas en `False`, que aquí significa «sin tachar». Hay una de más porque la primera es la casilla 0. Así, la casilla 5 es la del número 5.
4: Recorre los números del 2 al `n`. El `+ 1` hace falta porque `range` se detiene justo antes del final.
5: Mira la casilla de `p` y pregunta si está sin tachar.
6: Es primo: lo añade al final de la lista.
7: Recorre los múltiplos de `p`, de `p` en `p`, desde `p * p`.
8: Tacha la casilla de ese múltiplo.
9: Devuelve la lista con los primos.
```

```python-nuevo
`tachado[p]`: Es la casilla `p` de la lista. Se puede leer y también cambiar. Se cuentan desde 0.
`[False] * 3`: Repite una lista: `[False] * 3` es `[False, False, False]`.
`range` con salto: El tercer número dice de cuánto en cuánto se avanza. `range(25, 40, 5)` da 25, 30 y 35.
`not`: Da la vuelta a una condición: `not True` es `False`.
Un bucle dentro de otro: El de dentro empieza y termina entero en cada vuelta del de fuera.
```

## Cambiar

Haz que devuelva **cuántos** primos hay, sin guardarlos en ninguna lista.

```cambiar
funcion: cuantos_primos
pista: En lugar de la lista `primos` hace falta un contador que empiece en 0. Súmale 1 donde antes se añadía un número.
casos: cuantos_primos(30) = 10; cuantos_primos(2) = 1; cuantos_primos(1) = 0; cuantos_primos(1000) = 168
```

```inicio
def cuantos_primos(n):
    primos = []
    tachado = [False] * (n + 1)
    for p in range(2, n + 1):
        if not tachado[p]:
            primos.append(p)
            for multiplo in range(p * p, n + 1, p):
                tachado[multiplo] = True
    return primos
```

```solucion
def cuantos_primos(n):
    cuantos = 0
    tachado = [False] * (n + 1)
    for p in range(2, n + 1):
        if not tachado[p]:
            cuantos = cuantos + 1
            for multiplo in range(p * p, n + 1, p):
                tachado[multiplo] = True
    return cuantos
```

Para contar no hace falta guardar los primos: la lista `primos` sobra. La otra, `tachado`, no se puede quitar: es la que recuerda el trabajo hecho.

## Llevar al límite

Los tres primeros parecen peligrosos y salen bien. El último es el precio de guardar una casilla por número.

```limite
criba(2) = [2] | Correcto. El 2 es primo, y 2 × 2 ya se pasa, así que no se tacha nada.
criba(1) = [] | Correcto. No hay ningún número entre 2 y 1, y el bucle no empieza.
criba(-5) = [] | Correcto. Tampoco hay primos por debajo del 0.
criba(1000000000) = MEMORIA | Falla. Pide mil millones de casillas y no caben en la memoria. El método es rápido, pero necesita tener todos los números delante a la vez.
```

```arreglo
caso: criba(1000000000)
pista: Quieres los primos que hay entre 1 000 000 000 y 1 000 000 100. ¿Hace falta tener delante los anteriores? ¿Qué primos pueden tachar algo ahí?
idea: Se criba por trozos. Un número que no es primo tiene siempre un divisor que no pasa de su raíz, y la raíz de mil millones es 31 622. Con los primos hasta ahí, que caben de sobra, se tacha en cualquier trozo. Al terminar uno se olvida, y se pasa al siguiente.
prueba: primos_entre(1000000000, 1000000100) = [1000000007, 1000000009, 1000000021, 1000000033, 1000000087, 1000000093, 1000000097]; primos_entre(2, 30) = [2, 3, 5, 7, 11, 13, 17, 19, 23, 29]
cuesta: Hay que calcular dónde empieza cada primo dentro del trozo. Es la línea 6: redondea hacia arriba hasta el siguiente múltiplo. Y el primer número tiene que ser 2 o más: el 1 lo daría por primo.
```

```arreglado
primos_entre
```

```python-nuevo
`for` con una lista: `for p in primos` da a `p` cada valor de la lista, en orden. Con un texto, da cada letra.
```

**Ya sabes** cambiar una lista por dentro y meter un bucle en otro. Y un trato que vas a ver muchas veces: gastar memoria para no repetir trabajo. Es la idea de toda la etapa 7.

**Hoy**, para crear una clave RSA, un programa necesita dos primos de cientos de cifras. Prueba números al azar, y antes de la prueba lenta descarta los que divide algún primo chico. OpenSSL, que usan muchísimos servidores, lleva escrita una tabla con los primeros 2048 primos para eso.

```datos
raiz(1000000000) = 31622
len(criba(17863)) = 2048
```

## Variantes

La oficial recoge los primos mientras tacha. Compárala con la que no tacha nada, y con la que hace las dos cosas por separado.

### Preguntar a cada número

Más torpe todavía que la forma del comienzo, porque ni siquiera para en la raíz. No guarda ninguna casilla: a cada número le busca su primer divisor. Si resulta ser él mismo, es primo.

```variante
funcion: criba_preguntando
tipo: Punto de partida
mide: tachados = 8; pruebas fallidas = 6
datos: 30; 100; 1000
iguales: True
```

```predecir
pregunta: Al calcular `criba_preguntando(7)`, ¿cuántas veces sube `d`, en la línea 6?
respuesta: 9
comprobar: veces 6 criba_preguntando(7)
si 15: Esas son las veces que se comprueba la línea 5. `d` sube una menos con cada número.
pista: Con el 2 no sube ninguna. Con el 3 sube una, del 2 al 3. Con el 5 sube del 2 al 5.
explicacion: Los pares no suben ninguna. El 3 sube una, el 5, tres, y el 7, cinco. La criba, hasta el 7, solo tacha el 4 y el 6. Los primos, que son lo que buscas, son justo los que más cuestan aquí.
```

Con 1000 son 1411 tachados contra 77 191 pruebas fallidas. A cambio, no ocupa memoria. Lo que ahorra la criba lo paga en casillas.

### Tachar primero y recoger después

La oficial sigue mirando números cuando ya no queda nada que tachar. Aquí se tacha solo con los primos hasta la raíz, y un segundo bucle recoge lo que quedó.

```variante
funcion: criba_en_dos_partes
tipo: Escrita de otra forma
mide: tachados = 8; tachados = 6
datos: 30; 100; 1000
iguales: True
```

```predecir
pregunta: Con 100, el bucle de la oficial da 99 vueltas. ¿Cuántas da el primero de esta, el de tachar?
respuesta: 9
comprobar: vueltas criba_en_dos_partes(100)
si 10: Empieza en el 2, no en el 1.
pista: Va del 2 a la raíz de 100.
explicacion: Del 2 al 10. Y de esos nueve solo tachan cuatro: el 2, el 3, el 5 y el 7. Con cuatro primos se limpian los cien primeros números.
```

Tacha exactamente lo mismo, así que no gana tiempo. Lo que gana es orden: tachar es una cosa y recoger, otra. Eso permite cambiar cada parte por algo más rápido, y es lo que hace la versión de «En la práctica».

### Cuál usar

| Si… | Usa |
|---|---|
| Quieres entender el método | `criba` |
| Vas a pasarlo a `numpy` | La forma de `criba_en_dos_partes` |
| Quieres los primos de un trozo lejano | `primos_entre`, el arreglo de «Llevar al límite» |
| Quieres comprobar otro método con el más sencillo | `criba_preguntando`, con números chicos |
| Solo quieres saber si un número es primo | `es_primo`, y nada de listas |
| Es para un programa tuyo | `numpy` o `sympy`. Es lo que sigue, «En la práctica» |

```datos
veces(8, "criba(1000)") = 1411
veces(6, "criba_preguntando(1000)") = 77191
vueltas("criba(100)") = 99
veces(8, "criba(7)") = 2
```

## En la práctica

Python no trae ninguna función para esto. Hay dos librerías que ayudan, y cada una sirve para una cosa distinta.

### Lo que se usa

La misma criba, con [numpy](libreria/numpy). Es `criba_en_dos_partes`, pero el bucle que tacha y el que recoge son ahora una sola línea cada uno:

```python
import numpy as np


def criba_rapida(n):
    libre = np.ones(n + 1, dtype=bool)
    libre[0:2] = False
    for p in range(2, raiz(n) + 1):
        if libre[p]:
            libre[p * p : n + 1 : p] = False
    return np.flatnonzero(libre)


criba_rapida(30)
```

```salida
array([ 2,  3,  5,  7, 11, 13, 17, 19, 23, 29])
```

Y para los que están muy lejos, `primerange`, de [sympy](libreria/sympy):

```python
from sympy import primerange

list(primerange(1000000000000000000, 1000000000000000100))
```

```salida
[1000000000000000003, 1000000000000000009, 1000000000000000031, 1000000000000000079]
```

```python-nuevo
`import numpy as np`: Trae `numpy` y le pone un nombre más corto. Casi todo el mundo usa ese.
`np.ones()`: Una lista de `numpy` llena de unos. A estas listas se las llama arrays.
`dtype=bool`: Que cada casilla guarde solo `True` o `False`. Con `np.ones`, empiezan todas en `True`.
`libre[9:31:3]`: Un tramo de casillas, con las mismas reglas que `range`: desde la 9, sin llegar a la 31, de 3 en 3. Con `= False` se cambian todas a la vez.
`np.flatnonzero()`: En qué casillas hay algo que no es `False`.
`from sympy import primerange`: Va dando los primos entre dos números, sin contar el segundo.
`list()`: Junta en una lista lo que otra función va dando de uno en uno.
```

### Qué hace distinto

Tu bucle de dentro hace que Python lea una línea por cada casilla que tacha. Con `numpy` es **una sola línea para todas**: el salto entero se hace fuera de Python, en un programa ya preparado para eso. El método es el mismo, y tacha las mismas casillas.

`primerange` no prepara una casilla por número. Va dando los primos de uno en uno, y cuando son muy grandes le pregunta a cada candidato con la prueba de `isprime`, que no busca divisores. Por eso le da igual lo lejos que estén.

### Cuánto se gana

```ventaja
pregunta: Para tener todos los primos hasta 100 000, ¿cuánto más rápida será la de `numpy`?
una: criba(n)
otra: criba_rapida(n)
crece: hasta
con: 100, 1000, 10000, 100000
hasta: 1000000
importa: import numpy as np
importa: def criba_rapida(n):
importa:     libre = np.ones(n + 1, dtype=bool)
importa:     libre[0:2] = False
importa:     for p in range(2, raiz(n) + 1):
importa:         if libre[p]:
importa:             libre[p * p : n + 1 : p] = False
importa:     return np.flatnonzero(libre)
da: 12 a 400
al crecer: se dispara
explicacion: Decenas de veces, con el mismo método. Lo que se ahorra es que Python lea la línea de tachar una y otra vez. Con números chicos no compensa: preparar el array cuesta más que tachar.
```

### Qué límites quita

```destinos
criba(1000000000) = MEMORIA → list(primerange(1000000000, 1000000100)) = [1000000007, 1000000009, 1000000021, 1000000033, 1000000087, 1000000093, 1000000097] | Desaparece | Si solo quieres los de un trozo, empieza a mirar donde le dices. Todos juntos son unos 50 millones de primos, y habría que ir por partes.
np.ones(-4, dtype=bool) = ValueError | Aparece | Con −5, la tuya da una lista vacía. `numpy` se niega a hacer un array de −4 casillas, y la criba se detiene con un error.
```

### Una costumbre: mirar la memoria antes de pedirla

No hace falta que el navegador se quede sin memoria para saber que no va a caber. Se mide algo chico y se multiplica:

```python
import sys

import numpy as np

sys.getsizeof([False] * 1000000), np.ones(1000000, dtype=bool).nbytes
```

```salida
(4000028, 1000000)
```

Un millón de casillas de una lista son 4 millones de bytes en esta página. En un programa de ordenador serían 8. Con mil millones hacen falta 4000 millones, que es todo lo que puede usar una página web. No cabe, y no ha hecho falta probarlo.

El array de `numpy` gasta un solo byte por casilla, así que llega cuatro veces más lejos. Para seguir, la única salida es la de siempre: por trozos.

```python-nuevo
`sys.getsizeof()`: Cuántos bytes de memoria ocupa algo. Un byte es lo que ocupa una letra.
`.nbytes`: Lo mismo, para un array de `numpy`.
```

### Cuándo escribir la tuya

Hasta un millón, la tuya contesta en menos de un segundo y no necesita nada. Con decenas de millones, la de `numpy`. Y hay algo que ninguna librería te da hecho: cambiar lo que se guarda en cada casilla. Lo verás en el tercer problema.

## Resolver

Cuatro problemas, de menos a más, y al final una función con un fallo, para romperla. No hacen falta para seguir.

### La suma de los primos

Suma todos los primos hasta `n`. Hasta 10 son 2 + 3 + 5 + 7 = 17. Escribe `suma_de_primos`, que recibe `n` y devuelve la suma. Tienes `criba` disponible.

```problema
clase: Usarlo
casos: suma_de_primos(10) = 17; suma_de_primos(100) = 1060; suma_de_primos(2) = 2; suma_de_primos(1) = 0; suma_de_primos(100000) = 454396537
pista: `criba(n)` ya te da la lista. Solo falta recorrerla.
pista: Empieza con `suma = 0`. Con `for p in primos` puedes ir sumando cada uno.
```

```empieza
def suma_de_primos(n):
    primos = criba(n)
    suma = 0
    return suma
```

```resuelto
def suma_de_primos(n):
    primos = criba(n)
    suma = 0
    for p in primos:
        suma = suma + p
    return suma
```

Es uno de los primeros retos de Project Euler, una web de problemas para programar: allí piden hasta dos millones. Con la criba sale en un momento: 142 913 828 922.

### El hueco más largo

Entre el 23 y el 29 no hay ningún primo: es un hueco de 6. Escribe `mayor_hueco`, que recibe un número `n`, de 3 o más, y devuelve cuánto mide el hueco más largo hasta `n`.

```problema
clase: Darle la vuelta
casos: mayor_hueco(30) = 6; mayor_hueco(100) = 8; mayor_hueco(3) = 1; mayor_hueco(10) = 2; mayor_hueco(1000) = 20
pista: Recorre los primos recordando cuál fue el anterior. El hueco es la resta.
pista: Hacen falta dos variables: el primo anterior y el hueco más largo visto hasta ahora. La primera cambia siempre; la segunda, solo si aparece uno mayor.
```

```empieza
def mayor_hueco(n):
    mayor = 0
    anterior = 2
    for p in criba(n):
        mayor = p - anterior
        anterior = p
    return mayor
```

```resuelto
def mayor_hueco(n):
    mayor = 0
    anterior = 2
    for p in criba(n):
        if p - anterior > mayor:
            mayor = p - anterior
        anterior = p
    return mayor
```

Los hay tan largos como quieras. Si multiplicas todos los números del 1 al 100 y le sumas 2, lo divide el 2; si le sumas 3, el 3… y así hasta 100. Son 99 números seguidos sin ningún primo. Y sin embargo, los primos no se acaban nunca.

### Quién tacha a cada uno

La criba tacha el 15, pero no guarda quién lo tachó. Haz que lo guarde: `quien_tacha` recibe hasta qué número tachar, y devuelve una lista donde la casilla 15 tiene un 3, el primero que llegó. Los que nadie tacha se quedan en 0.

```problema
clase: Darle la vuelta
casos: quien_tacha(12) = [0, 0, 0, 0, 2, 0, 2, 0, 2, 3, 2, 0, 2]; quien_tacha(4) = [0, 0, 0, 0, 2]; quien_tacha(1) = [0, 0]; quien_tacha(15) = [0, 0, 0, 0, 2, 0, 2, 0, 2, 3, 2, 0, 2, 0, 2, 3]
pista: En lugar de `False` y `True`, cada casilla guarda un número. 0 es «sin tachar».
pista: Al 12 llegan el 2 y el 3. Solo cuenta el primero: antes de escribir, mira si la casilla sigue en 0.
```

```empieza
def quien_tacha(n):
    quien = [0] * (n + 1)
    for p in range(2, n + 1):
        if quien[p] == 0:
            for multiplo in range(p * p, n + 1, p):
                quien[multiplo] = p
    return quien
```

```resuelto
def quien_tacha(n):
    quien = [0] * (n + 1)
    for p in range(2, n + 1):
        if quien[p] == 0:
            for multiplo in range(p * p, n + 1, p):
                if quien[multiplo] == 0:
                    quien[multiplo] = p
    return quien
```

Con esa lista se factoriza sin probar nada. La casilla 84 tiene un 2, y quedan 42. La 42 tiene un 2, y quedan 21. La 21 tiene un 3, y queda 7. La 7 tiene un 0: es primo, y se acabó. Si tienes que factorizar todos los números hasta un millón, es mucho mejor que ir uno por uno.

### ¿De cuántas maneras?

En la etapa 1 buscabas dos primos que sumaran un número par. El 10 los tiene de dos maneras: 3 + 7 y 5 + 5. Escribe `parejas_de_primos`, que recibe un número par y devuelve cuántas hay. 3 + 7 y 7 + 3 son la misma.

```problema
clase: Combinarlo
casos: parejas_de_primos(10) = 2; parejas_de_primos(4) = 1; parejas_de_primos(28) = 2; parejas_de_primos(100) = 6; parejas_de_primos(1000) = 28
pista: Si uno es `p`, el otro es `n - p`. ¿Es primo también?
pista: Para no contar dos veces la misma, el más chico no puede pasar de la mitad: basta con recorrer `criba(n // 2)`.
```

```empieza
def parejas_de_primos(n):
    parejas = 0
    for p in criba(n):
        if es_primo(n - p):
            parejas = parejas + 1
    return parejas
```

```resuelto
def parejas_de_primos(n):
    parejas = 0
    for p in criba(n // 2):
        if es_primo(n - p):
            parejas = parejas + 1
    return parejas
```

Cuanto más grande es el número, más maneras suele haber. Por eso casi todo el mundo cree que siempre hay alguna. Pero nadie ha sabido demostrarlo, y eso que la pregunta es de 1742.

```datos
sum(criba(2000000)) = 142913828922
```

### Con tres primos basta

Esta función solo tacha los múltiplos de 2, de 3 y de 5, y lo que queda lo da por primo. Parece poco. Pero en los tres casos de abajo acierta.

```rompe
casos: criba(10) = [2, 3, 5, 7]; criba(20) = [2, 3, 5, 7, 11, 13, 17, 19]; criba(30) = [2, 3, 5, 7, 11, 13, 17, 19, 23, 29]
vale: n >= 0 | El límite no puede ser negativo.
rompe: 50
pista: Busca un número que no sea primo y que no se pueda dividir entre 2, ni entre 3, ni entre 5. El límite que pongas tiene que llegar hasta él.
pista: El primo que viene después del 5 es el 7. ¿Desde qué casilla empieza a tachar el 7 en la ficha?
```

```rota
def criba(n):
    primos = []
    tachado = [False] * (n + 1)
    for p in [2, 3, 5]:
        for multiplo in range(p * p, n + 1, p):
            tachado[multiplo] = True
    for i in range(2, n + 1):
        if not tachado[i]:
            primos.append(i)
    return primos
```

El primero que se escapa es el 49, que es 7 × 7: nadie lo tacha. Hasta el 48 acierta siempre, porque lo que no es primo se puede dividir entre 2, 3 o 5.

Hay fallos que solo salen con datos grandes. Si todos los casos son pequeños, no se ven.
