# Multiplicación campesina
funcion: multiplicar
entradas: a = 13, b = 24
invariante: total + a * b
resumen: Multiplica sin saber las tablas: solo hay que doblar, partir por la mitad y sumar.
aprendes: a decidir dentro de un bucle: qué vueltas cuentan y cuáles no.
siguiente: Es este mismo código, con multiplicaciones donde hay sumas. Sin saberlo, ya has escrito otro algoritmo.

## A mano

Vas a calcular 13 × 24, pero sin tablas de multiplicar. Solo sabes doblar, partir por la mitad y sumar. ¿Cómo lo haces?

Puedes sumar 24 trece veces. Con 13 se aguanta. Con un millón, no.

**Hay un atajo: cambiar la cuenta por otra que dé lo mismo.** 6 × 48 es igual que 3 × 96. La mitad de filas, el doble de largas. Así, el primer número se hace pequeño enseguida.

Pero 13 no tiene mitad exacta: son 6 parejas de 24 y queda un 24 suelto. Ese se guarda aparte y se sigue con las parejas. Hazlo en dos columnas:

| Mitades | Dobles | ¿Queda uno suelto? |
|---|---|---|
| 13 | 24 | sí, se guarda 24 |
| 6 | 48 | no |
| 3 | 96 | sí, se guarda 96 |
| 1 | 192 | sí, se guarda 192 |

Al final solo queda sumar lo guardado: 24 + 96 + 192 = **312**. Es exactamente 13 × 24.

**Ahora tú**, en papel, con 10 × 7. Tiene que darte 70, y solo se guardan 2 filas.

```respuesta
| Mitades | Dobles | ¿Queda uno suelto? |
|---|---|---|
| 10 | 7 | no |
| 5 | 14 | sí, se guarda 14 |
| 2 | 28 | no |
| 1 | 56 | sí, se guarda 56 |

14 + 56 = **70**.
```

```datos
multiplicar(13, 24) = 312
multiplicar(10, 7) = 70
bin(10).count("1") = 2
```

## Predecir

Queda uno suelto cuando el número es **impar**. La idea nueva es `if`: hacer algo solo si se cumple una condición.

```partes
2: Nada guardado todavía
3: ¿Queda algo?
4-5: Si es impar, se guarda
6: La mitad
7: El doble
8: Dar la respuesta
```

```predecir
pregunta: Al calcular `multiplicar(8, 5)`, ¿cuántas veces se ejecuta la línea `total = total + b`?
respuesta: 1
comprobar: veces 5 multiplicar(8, 5)
si 4: Esas son las vueltas. Pero la línea 5 está dentro del `if`: solo se ejecuta en las que `a` es impar.
si 3: Esas son las vueltas en las que no se suma: 8, 4 y 2 son pares. ¿Queda alguna más?
si 0: Si no se sumara nunca, el resultado sería 0. Sigue partiendo por la mitad hasta el final.
pista: Escribe las mitades de 8, una debajo de otra, hasta llegar a 1. ¿Cuáles son impares?
explicacion: Las mitades son 8, 4, 2 y 1. Las tres primeras son pares, así que solo se dobla. Al llegar a 1 se suma una única vez, y para entonces `b` ya vale 40.
```

```repaso
pregunta: Al calcular `multiplicar({a}, {b})`, ¿cuántas veces se suma algo al total?
comprobar: veces 5 multiplicar({a}, {b})
con: 12, 7; 15, 3; 16, 9; 21, 4; 27, 5; 31, 2; 40, 6
pista: Escribe las mitades de {a}, sin decimales, hasta llegar a 1. ¿Cuántas son impares?
explicacion: Una vez por cada mitad impar de {a}, contando el propio {a}. El segundo número cambia cuánto se suma, y no cuántas veces.
```

## Ejecutar

Cada barra es una fila de tu tabla. En cada vuelta decides si se suma o se salta, y las que se suman bajan a formar el total.

La última columna de la tabla de vueltas es `total + a * b`: lo que ya guardaste, más lo que falta. Los números cambian todo el tiempo, pero esa cuenta no.

Después prueba al revés, con `a = 24` y `b = 13`. ¿Cambia el resultado? ¿Y las barras que se suman?

```frases
2: Se prepara total, donde se irá sumando.
3 si a > 0: a vale {a}. Es mayor que 0, así que se da una vuelta.
3: a vale {a}: el bucle termina.
4 si a % 2 == 1: {a} es impar, así que b se suma.
4 si a % 2 == 0: {a} es par: esta vez no se suma nada.
4: El resto de {a} entre 2 no es 1: no se suma nada.
5: A total, que vale {total}, se le suma {b}.
6: a pasa a su mitad: de {a} a {a // 2}.
7: b pasa a su doble: de {b} a {2 * b}.
8: El resultado está en total: {total}.
fin si type(inicio["a"]) is int and inicio["a"] > veces[4]: Devuelve {total}. Fueron {veces[4]} vueltas, en lugar de sumar {inicio["a"]} veces el {inicio["b"]}.
```

```pregunta
4 si veces[4] <= 5: a vale {a}. ¿Qué pasa con esta fila, la del {b}?
opciones: {["Se suma", "Se salta"]}
respuesta: {"Se suma" if a % 2 == 1 else "Se salta"}
comprobar: {"Se suma" if linea == 5 else "Se salta"}
acierto si a % 2 == 1: {a} es impar. Al partirlo por la mitad se perdería un {b}, y por eso se guarda antes.
acierto: {a} es par. {a} × {b} es lo mismo que {a // 2} × {2 * b}: no se pierde nada.
fallo si a % 2 == 1: {a} es impar: al hacer parejas de {b} queda un {b} suelto. Se guarda ahora o se pierde.
fallo: {a} es par: se parte justo por la mitad y no sobra ningún {b}.
```

## Entender

**Por qué funciona.** Si `a` es par, partirlo por la mitad y doblar `b` no cambia el producto. Si es impar, al partirlo se pierde un `b`, y por eso se guarda antes en `total`. Lo que ya guardaste más lo que falta multiplicar da siempre 312.

A una cantidad que no cambia de una vuelta a otra se la llama **invariante**. Es la mejor forma de convencerse de que un algoritmo es correcto. Al empezar no hay nada guardado, y la cuenta es 13 × 24. Al terminar no falta nada, y todo está en `total`. Como no ha cambiado, `total` es 13 × 24.

**Cuánto cuesta.** Una vuelta por cada vez que puedes partir `a` por la mitad. Con un millón son solo 20 vueltas. Y si `a` se duplica, es una vuelta más, no el doble.

```datos
vueltas("multiplicar(1000000, 3)") = 20
```

```lineas
1: Define la función `multiplicar`, que recibe dos números.
2: Aquí se irá acumulando el resultado. Empieza en 0 porque todavía no sumaste nada.
3: Repite mientras `a` sea mayor que 0.
4: El resto de dividir entre 2 es 1 solo si el número es impar. Así se pregunta «¿es impar?».
5: Solo si era impar: suma `b` a lo que ya había en `total`.
6: Parte `a` por la mitad y descarta lo que sobra.
7: Dobla `b`.
8: Cuando `a` llega a 0, entrega lo acumulado.
```

```python-nuevo
`*`: Multiplica. En Python, el signo × se escribe con un asterisco: `13 * 24` es `312`.
`if`: Ejecuta un bloque solo si se cumple la condición. A diferencia de `while`, no repite.
`==`: Pregunta si dos cosas son iguales. No lo confundas con `=`, que guarda un valor.
`//`: Divide y descarta lo que sobra: `13 // 2` es `6`.
`>` y `<`: Significan «mayor que» y «menor que».
`total = total + b`: Se calcula primero la derecha, con el valor viejo, y el resultado se guarda con el mismo nombre. Así se acumula.
```

## Cambiar

Prueba `multiplicar(-3, 5)` y verás que da 0: como `a` no es mayor que 0, el bucle no empieza. Arréglalo. La que escribas admite negativos, así que lleva otro nombre: `multiplicar_con_signo`.

```cambiar
funcion: multiplicar_con_signo
pista: −3 × 5 es lo mismo que 3 × (−5). Antes del `while`, pregunta `if a < 0:` y, dentro, cambia el signo de los dos números. El signo se cambia así: `a = -a`.
casos: multiplicar_con_signo(-3, 5) = -15; multiplicar_con_signo(-3, -5) = 15; multiplicar_con_signo(3, -5) = -15; multiplicar_con_signo(13, 24) = 312; multiplicar_con_signo(-1, 7) = -7; multiplicar_con_signo(0, 9) = 0
tuyo: 4, -6
```

```inicio
def multiplicar_con_signo(a, b):
    total = 0
    while a > 0:
        if a % 2 == 1:
            total = total + b
        a = a // 2
        b = b + b
    return total
```

```solucion
def multiplicar_con_signo(a, b):
    if a < 0:
        a = -a
        b = -b
    total = 0
    while a > 0:
        if a % 2 == 1:
            total = total + b
        a = a // 2
        b = b + b
    return total
```

Has tratado aparte un dato que el algoritmo no esperaba, sin tocar el bucle. Es la forma más común de arreglar un programa, y volverás a usarla.

## Llevar al límite

De estos cuatro casos, dos salen bien. Y los dos primeros son la misma multiplicación, pero uno cuesta diez veces más: ¿cuál?

```limite
multiplicar(1000000, 3) = 3000000 | 20 vueltas, en lugar de sumar 3 un millón de veces.
multiplicar(3, 1000000) = 3000000 | El mismo resultado en 2 vueltas. Conviene poner primero el número más chico.
multiplicar(-3, 5) = 0 | Falla. Debería ser −15. Es lo que arreglaste en «Cambiar»: aquí se ejecuta la versión de antes, para comparar.
multiplicar(2.5, 4) = 8 | Falla. Debería ser 10. Al partir 2,5 por la mitad se pierde medio 4 y nadie lo guarda: el algoritmo solo sabe guardar enteros.
```

```arreglo
caso: multiplicar(-3, 5)
pista: Es lo mismo que en el reto. ¿Qué cuenta con el primer número positivo da lo mismo que −3 × 5?
idea: Como en el reto, se cambia el signo de los dos antes de empezar. −3 × 5 y 3 × (−5) valen lo mismo, y con el segundo el bucle ya sabe trabajar.
prueba: multiplicar_con_signo(-3, 5) = -15
```

```arreglado
multiplicar_con_signo
```

```arreglo
caso: multiplicar(2.5, 4)
pista: En la ficha anterior, para no usar decimales, se midió en una unidad más pequeña. ¿Qué número entero tiene las mismas cifras que 2,5?
idea: No hay que tocar el programa. 25 es diez veces 2,5, así que el resultado también es diez veces mayor, y al final se divide entre 10. Es lo que se hace en papel: quitar la coma y ponerla al final.
prueba: multiplicar(25, 4) / 10 = 10.0
```

**Ya sabes** decidir con `if`, reconocer un número impar y acumular un resultado. Y una idea que vuelve muchas veces: buscar lo que no cambia de una vuelta a otra.

El papiro Rhind, de hace más de 3500 años, ya multiplica doblando y sumando. **Hoy**, la misma idea está en el centro de ECDSA, una de las firmas con las que un navegador comprueba que una web es la que dice ser.

## Variantes

La oficial parte `a` por la mitad y dobla `b`. Aquí la comparas con la forma torpe de la que viene, y con otra que parece mejor. No lo es del todo.

### Sumar una y otra vez

Multiplicar 13 × 24 es sumar 24 trece veces. Es lo primero que se le ocurre a cualquiera, y es correcto.

```variante
funcion: multiplicar_sumando
tipo: Punto de partida
datos: 13, 24; 1000, 7
iguales: True
```

```predecir
pregunta: `multiplicar(1000, 7)` da 10 vueltas. ¿Cuántas dará `multiplicar_sumando(1000, 7)`?
respuesta: 1000
comprobar: vueltas multiplicar_sumando(1000, 7)
pista: En cada vuelta se quita 1 de `a`. ¿Cuántas veces hasta llegar a 0?
explicacion: Una por cada unidad de `a`. Quitar 1 y partir por la mitad parecen cosas parecidas, y esa es toda la diferencia entre 1000 vueltas y 10.
```

Fíjate en las líneas marcadas; las demás son iguales. Lo que cambia es cuánto se acerca `a` a 0 en cada vuelta.

### El más chico, primero

En «Llevar al límite» viste que 1 000 000 × 3 cuesta diez veces más que 3 × 1 000 000. Esta versión los cambia de sitio si hace falta. Necesita una variable más para no perder ninguno.

```variante
funcion: multiplicar_corto_primero
tipo: Otra idea
datos: 1000, 7; 13, 24
iguales: a >= 0 and b >= 0
```

```predecir
pregunta: Ahorra vueltas, pero tiene una trampa. ¿Qué dará `multiplicar_corto_primero(3, -5)`?
respuesta: 0
comprobar: da multiplicar_corto_primero(3, -5)
si -15: Es lo que debería dar, y lo que da la oficial. Pero 3 es mayor que −5. ¿Quién se queda en `a`?
pista: El −5 es más chico que el 3. Sigue el código: ¿quién acaba en `a`, y empieza el bucle?
explicacion: Los cambia de sitio, `a` pasa a valer −5 y el bucle no empieza. La oficial acierta, porque solo le importa el signo del primero.
```

Pasa a menudo: un cambio que ahorra trabajo rompe un caso que antes salía bien. Por eso conviene volver a probar los casos difíciles después de cada mejora.

### Cuál usar

| Si… | Usa |
|---|---|
| Quieres entender el método | `multiplicar` |
| Puede haber algún número negativo | `multiplicar_con_signo`, la que escribiste en «Cambiar» |
| Los dos son positivos y el primero es enorme | `multiplicar_corto_primero` |
| Quieres comprobar otra con la más sencilla | `multiplicar_sumando`, con números chicos |
| Es para un programa tuyo | `13 * 24`. Qué hay detrás de ese signo se ve «En la práctica» |

```datos
vueltas("multiplicar(1000, 7)") = 10
vueltas("multiplicar_sumando(1000, 7)") = 1000
```

## En la práctica

Para multiplicar dos números nadie escribe un bucle: se pone `*`. Pero detrás de ese signo hay más de un método, y uno se parece mucho al tuyo.

### Lo que se usa

```python
13 * 24, -3 * 5, 2.5 * 4
```

```salida
(312, -15, 10.0)
```

### Qué hace distinto

Con números corrientes, `*` es una orden del procesador. Sus circuitos hacen casi lo mismo que tú: doblan un número y suman las filas que tocan. Pero preparan todas las filas a la vez, y no una en cada vuelta.

Los números largos no caben en esa orden. Python los parte en trozos de unas nueve cifras y los multiplica como en papel. Y desde unas 630 cifras cambia de método: parte cada número por la mitad, y con tres multiplicaciones más chicas consigue lo que en papel pide cuatro. Se le ocurrió en 1960 a Anatoli Karatsuba, cuando era estudiante.

### Cuánto se gana

```ventaja
pregunta: Con números de 3000 cifras, ¿cuánto más rápida será la de Python?
una: multiplicar(a, b)
otra: a * b
crece: cifras
con: 10, 100, 1000, 3000
hasta: 5000
importa: import random
prepara: a = random.randrange(10 ** (n - 1), 10**n)
prepara: b = random.randrange(10 ** (n - 1), 10**n)
da: 100 a 3000
explicacion: Cientos de veces, y la culpa no es de la idea. Con 3000 cifras son unas 10 000 vueltas, y en cada una Python lee tus líneas, crea varios números enormes y tira los de antes.
```

### Qué límites quita

```destinos
multiplicar(-3, 5) = 0 → -3 * 5 = -15 | Desaparece | El signo no pasa por el bucle, igual que con el arreglo.
multiplicar(2.5, 4) = 8 → 2.5 * 4 = 10.0 | Desaparece | Para los decimales hay otra orden del procesador, hecha para ellos.
0.1 * 3 = 0.30000000000000004 | Aparece | Los decimales se guardan con un error minúsculo, y al multiplicar puede asomar. Por eso el dinero se cuenta en centavos enteros, o con la librería `decimal`.
```

### Una costumbre: medir antes de cambiar nada

[gmpy2](libreria/gmpy2) es una librería para números enormes. En un ordenador multiplica dos números de 10 000 cifras unas diez veces más rápido que Python. ¿Merece la pena usarla en esta página? Con los tiempos, la intuición falla mucho. Se mide.

```ventaja
pregunta: Con números de 10 000 cifras, ¿cuánto más rápida será aquí la de `gmpy2`?
una: a * b
otra: x * y
crece: cifras
con: 10, 100, 1000, 10000
hasta: 50000
importa: import random
importa: from gmpy2 import mpz
prepara: a = random.randrange(10 ** (n - 1), 10**n)
prepara: b = random.randrange(10 ** (n - 1), 10**n)
prepara: x, y = mpz(a), mpz(b)
da: 0.05 a 0.7
al crecer: pierde siempre
explicacion: Aquí pierde siempre. Esta página se ejecuta dentro del navegador, y ahí no puede dar las órdenes al procesador que la hacen tan rápida. En tu ordenador, fuera del navegador, ganaría. Se mide donde se va a usar y con los datos que va a haber.
```

En un programa tuyo se mide mirando el reloj antes y después:

```python
import time

antes = time.perf_counter()
veces = 0
while veces < 1000:
    multiplicar(1234567, 7654321)
    veces = veces + 1
time.perf_counter() - antes
```

```python-nuevo
`time.perf_counter()`: Un reloj muy preciso, en segundos. Lo que marca no importa: importa la resta entre dos miradas.
```

Una sola multiplicación es demasiado corta para el reloj, y por eso aquí se hacen mil. Ejecútalo varias veces: nunca da lo mismo, porque el ordenador también está haciendo otras cosas.

### Cuándo escribir la tuya

Para números, nunca. Pero hay cosas que se pueden sumar y no tienen un `*`. En la firma de «Llevar al límite» hay que sumar un punto de una curva consigo mismo un número enorme de veces, y se hace doblando y sumando. Es este algoritmo, con otra suma.

```datos
round(vueltas("multiplicar(10 ** 2999, 1)"), -3) = 10000
```

## Resolver

Cuatro problemas, de menos a más, y al final una función con un fallo, para romperla. No hacen falta para seguir.

### Los autobuses, sin bucle

Un autobús pasa cada 12 minutos y otro, cada 18. Coinciden a los 36. En la ficha anterior se averiguaba mirando de 12 en 12. Con números de siete cifras puede ser un millón de vueltas, y la página se detiene antes.

A los 12 × 18 = 216 minutos seguro que coinciden, pero no es la primera vez. Sale un número demasiado grande porque algo divide a la vez a 12 y a 18. Escribe `mcm`, que da la primera vez que coinciden, sin escribir ningún `while`. Puedes usar los algoritmos de las fichas anteriores.

```problema
clase: Usarlo
casos: mcm(12, 18) = 36; mcm(4, 6) = 12; mcm(5, 7) = 35; mcm(10, 10) = 10; mcm(1000003, 1000033) = 1000036000099
tuyo: 6, 8
pista: 216 es 6 veces 36. ¿Qué es 6 para 12 y 18?
pista: Es lo que da `mcd(12, 18)`. Quita ese trozo de uno de los dos, con `//`, y multiplica por el otro.
```

```empieza
def mcm(a, b):
    return a * b
```

```resuelto
def mcm(a, b):
    return a // mcd(a, b) * b
```

12 entre 6 es 2, y 2 × 18 son 36. Se divide antes de multiplicar para que el número de en medio no crezca. Es el **mínimo común múltiplo**, y vuelve a menudo: guárdalo en tus funciones.

### ¿Cuántas filas se guardan?

Con 13 se guardaron 3 filas; con 8, solo una. Escribe `filas_guardadas`, que recibe el primer número y dice cuántas filas se guardarían.

```problema
clase: Darle la vuelta
casos: filas_guardadas(13) = 3; filas_guardadas(8) = 1; filas_guardadas(15) = 4; filas_guardadas(0) = 0; filas_guardadas(1000000) = 7
tuyo: 5
pista: El segundo número no importa: que una fila se guarde depende solo de las mitades. ¿Qué líneas del algoritmo sobran?
pista: Donde antes se sumaba `b`, ahora se suma 1.
```

```empieza
def filas_guardadas(a):
    filas = 0
    while a > 0:
        a = a // 2
    return filas
```

```resuelto
def filas_guardadas(a):
    filas = 0
    while a > 0:
        if a % 2 == 1:
            filas = filas + 1
        a = a // 2
    return filas
```

Se queda el recorrido y se cambia lo que se apunta. Has contado, además, los unos de 13 escrito en binario, que es 1101. Lo verás en la etapa 2.

### ¿Qué número va primero?

`multiplicar(1000000, 3)` da 20 vueltas, y `multiplicar(3, 1000000)`, solo 2. Escribe `vueltas`, que recibe el primer número y dice cuántas se darán, sin multiplicar nada.

```problema
clase: Darle la vuelta
casos: vueltas(1000000) = 20; vueltas(3) = 2; vueltas(8) = 4; vueltas(7) = 3; vueltas(0) = 0
tuyo: 10
pista: Hay una vuelta por cada mitad. ¿Cuándo se deja de partir?
pista: Es un contador, como el del reto de Euclides: empieza en 0 y sube en cada vuelta.
```

```empieza
def vueltas(a):
    cuantas = 0
    return cuantas
```

```resuelto
def vueltas(a):
    cuantas = 0
    while a > 0:
        a = a // 2
        cuantas = cuantas + 1
    return cuantas
```

De 7 a 8 hay una vuelta más, y después ya no hay otra hasta el 16. Cada vuelta nueva permite un número el doble de grande. Por eso con 20 basta para un millón, y con 30, para mil millones.

### Un cuadrado sin multiplicar

Mira estas sumas: 1 es 1, 1 + 3 son 4, 1 + 3 + 5 son 9 y 1 + 3 + 5 + 7 son 16. Son los cuadrados: sumando los primeros 4 impares sale 4 × 4. Escribe `cuadrado(n)` sin usar `*`.

```problema
clase: Combinarlo
casos: cuadrado(4) = 16; cuadrado(7) = 49; cuadrado(1) = 1; cuadrado(0) = 0; cuadrado(100) = 10000
tuyo: 9
pista: Hacen falta dos variables además de `n`: lo que llevas sumado y el impar que toca ahora.
pista: Cada impar es el anterior más 2. En cada vuelta suma el impar, prepara el siguiente y resta 1 a `n`.
```

```empieza
def cuadrado(n):
    total = 0
    impar = 1
    return total
```

```resuelto
def cuadrado(n):
    total = 0
    impar = 1
    while n > 0:
        total = total + impar
        impar = impar + 2
        n = n - 1
    return total
```

¿Por qué impares? Para agrandar un cuadrado de 3 por 3 hay que añadir una fila de 3, una columna de 3 y la esquina: 7. Al siguiente, 9. Siempre 2 más que antes.

### Empezar con uno ya puesto

Multiplicar es sumar un número varias veces. Quien escribió esta función pensó que, si la primera vez ya está puesta, se ahorra una vuelta. ¿Con cuál de los cuatro casos se nota?

```rompe
casos: multiplicar(3, 5) = 15; multiplicar(1, 8) = 8; multiplicar(10, 10) = 100
candidatos: 9, 1; 0, 6; 6, 0; 2, 2
vale: a >= 0 | Es para un primer número desde el 0.
rompe: 0, 6
pista: Antes del bucle, `total` ya vale `b`. Eso quiere decir que se ha sumado una vez.
pista: ¿Con qué primer número no habría que sumar ni una vez?
```

```rota
def multiplicar(a, b):
    total = b
    while a > 1:
        total = total + b
        a = a - 1
    return total
```

Cero veces 6 es 0, y aquí sale 6: la primera ya estaba sumada cuando se pregunta cuántas hacen falta. Con 6 y 0 acierta: suma seis veces, las que tocan. Solo sobra una cuando el primero es 0.

Pasa mucho cuando algo se hace antes del bucle: se da por hecho que al menos hay una vuelta. El caso que lo descubre es el de ninguna.
