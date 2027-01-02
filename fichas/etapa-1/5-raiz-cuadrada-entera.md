# Raíz cuadrada entera
funcion: raiz
entradas: n = 30
columnas: bajo, alto, medio
invariante: bajo * bajo <= n < alto * alto
resumen: Encuentra la raíz cuadrada de un número, sin los decimales.
aprendes: a buscar un número descartando la mitad cada vez.

## A mano

Tienes 30 baldosas y quieres hacer con ellas el cuadrado más grande posible. ¿Cuánto mide de lado?

5 × 5 son 25: cabe y sobran 5. 6 × 6 son 36: no alcanza. La respuesta es 5, la **raíz cuadrada entera** de 30.

Puedes probar 1, 2, 3… hasta pasarte. Con 30 son 6 intentos. Con un número de 41 cifras serían unos cien trillones.

**Hay un atajo, y es un juego.** Alguien piensa un número y solo te dice «más» o «menos». Lo mejor es probar siempre **por el medio**: contesten lo que contesten, descartas la mitad.

La respuesta está entre 0 y 31, seguro. El del medio se calcula sumando los dos extremos y partiendo por la mitad, sin decimales: 15. Si su cuadrado se pasa de 30, ese es el nuevo alto. Si cabe, el nuevo bajo:

| Bajo | Alto | Medio | Su cuadrado |
|---|---|---|---|
| 0 | 31 | 15 | 225, se pasa: alto 15 |
| 0 | 15 | 7 | 49, se pasa: alto 7 |
| 0 | 7 | 3 | 9, cabe: bajo 3 |
| 3 | 7 | 5 | 25, cabe: bajo 5 |
| 5 | 7 | 6 | 36, se pasa: alto 6 |

Entre 5 y 6 ya no queda ningún entero: la respuesta es **5**.

**Ahora tú**, en papel, con 20 baldosas, empezando en 0 y 21. Debería darte 4.

```respuesta
| Bajo | Alto | Medio | Su cuadrado |
|---|---|---|---|
| 0 | 21 | 10 | 100, se pasa: alto 10 |
| 0 | 10 | 5 | 25, se pasa: alto 5 |
| 0 | 5 | 2 | 4, cabe: bajo 2 |
| 2 | 5 | 3 | 9, cabe: bajo 3 |
| 3 | 5 | 4 | 16, cabe: bajo 4 |

Entre 4 y 5 no queda ninguno: es **4**, y sobran 4 baldosas.
```

```datos
raiz(30) + 1 = 6
raiz(20) = 4
```

## Predecir

La idea nueva es `else`: qué hacer cuando la condición de `if` no se cumple.

```partes
2-3: Dónde puede estar
4: ¿Queda algo en medio?
5: Probar por el medio
6-7: Cabe: sube el bajo
8-9: Se pasa: baja el alto
10: Dar la respuesta
```

```predecir
pregunta: En la multiplicación campesina viste cuántas veces se puede partir un millón por la mitad. ¿Cuántas vueltas dará `raiz(1000000)`?
respuesta: 20
comprobar: vueltas raiz(1000000)
si 1000: 1000 es la raíz, lo que devuelve. ¿Cuántos intentos hacen falta para encontrarla?
si 10: Con 10 se descarta hasta quedarse con uno de cada mil. Pero se empieza con un millón de números posibles.
pista: Se empieza con un millón de números posibles, y cada vuelta deja la mitad. Ya hiciste esa cuenta.
explicacion: Son 20 otra vez. Los dos algoritmos parten algo por la mitad en cada vuelta: allí un número, aquí el tramo donde puede estar la respuesta.
```

```repaso
pregunta: ¿Cuántas vueltas da el bucle de `raiz({n})`?
comprobar: vueltas raiz({n})
con: 15; 63; 31; 255; 7; 1023; 127
pista: Al comienzo, entre `bajo` y `alto` hay una distancia de {n} + 1. ¿Cuántas veces se puede partir por la mitad hasta que quede en 1?
explicacion: Entre `bajo` y `alto` hay al comienzo una distancia de {n} + 1, y cada vuelta la deja en la mitad. Acaba cuando es 1.
```

## Ejecutar

En cada vuelta se prueba el número del medio, y tú decides con qué mitad quedarte.

La última columna de la tabla comprueba que la respuesta sigue atrapada entre `bajo` y `alto`. Tiene que decir `True` en todas las vueltas.

```frases
2: El extremo de abajo empieza en 0.
3: El extremo de arriba empieza en {n + 1}, que seguro que se pasa.
4 si alto - bajo > 1: Entre {bajo} y {alto} todavía hay números por descartar.
4: Entre {bajo} y {alto} ya no queda ninguno: el bucle termina.
5: Se busca el punto medio entre {bajo} y {alto}.
6 si medio * medio <= n: {medio} × {medio} = {medio * medio}, que no se pasa de {n}.
6: {medio} × {medio} = {medio * medio}, que se pasa de {n}.
7: La respuesta es {medio} o algo mayor. Sube el extremo de abajo.
9: La respuesta es menor que {medio}. Baja el extremo de arriba.
10: El resultado está en bajo: {bajo}.
fin si n > 0 and bajo * bajo == n: Devuelve {bajo}. Con {n} baldosas sale un cuadrado justo, de {bajo} de lado.
fin si 0 < n < 10 ** 9: Devuelve {bajo}. El cuadrado más grande mide {bajo} de lado, y sobran {n - bajo * bajo} baldosas.
```

```pregunta
6 si veces[6] <= 5: {medio} × {medio} = {medio * medio}, y se busca {n}. ¿Con qué mitad te quedas?
opciones: {["La de la izquierda", "La de la derecha"]}
respuesta: {"La de la derecha" if medio * medio <= n else "La de la izquierda"}
comprobar: {"La de la derecha" if linea == 7 else "La de la izquierda"}
acierto si medio * medio <= n: {medio * medio} no se pasa de {n}: la respuesta es {medio} o más. Todo lo anterior se descarta.
acierto: {medio * medio} se pasa de {n}: la respuesta es menor que {medio}. Todo lo que sigue se descarta.
fallo si medio * medio <= n: {medio * medio} no se pasa de {n}. A la izquierda los cuadrados son todavía más chicos.
fallo: {medio * medio} ya se pasa de {n}. A la derecha los cuadrados son todavía más grandes.
```

## Entender

**Por qué funciona.** Siempre se cumplen dos cosas: el cuadrado de `bajo` no se pasa de `n`, y el de `alto` sí. La respuesta está atrapada entre los dos. Cada vuelta mueve uno de los extremos al medio, eligiendo el que mantiene la trampa cerrada.

**Por qué `alto` empieza en `n + 1`.** Tiene que ser un número cuyo cuadrado se pase de `n` con seguridad, incluso cuando `n` es 0 o 1.

**Por qué termina.** El tramo se achica en cada vuelta. Cuando `alto` y `bajo` son consecutivos, no queda nada en medio.

**Cuánto cuesta.** Para un 1 seguido de 40 ceros son 133 vueltas. Probando 1, 2, 3… harían falta cien trillones.

```datos
vueltas("raiz(10 ** 40)") = 133
```

```lineas
1: Define la función `raiz`, que recibe un número.
2: El extremo de abajo. El cuadrado de 0 nunca se pasa de `n`.
3: El extremo de arriba. El cuadrado de `n + 1` siempre se pasa de `n`.
4: Repite mientras quede algún entero entre los dos extremos.
5: Calcula el punto medio, descartando la mitad que sobra si la hay.
6: Pregunta si el cuadrado del medio cabe en `n`.
7: Cabe: la respuesta es `medio` o algo mayor. Sube el extremo de abajo.
8: Si no cabe…
9: …la respuesta es menor que `medio`. Baja el extremo de arriba.
10: Los extremos ya son consecutivos: entrega el de abajo.
```

```python-nuevo
`else`: Acompaña a `if` y dice qué hacer cuando la condición no se cumple. Se ejecuta uno de los dos bloques, nunca los dos.
Los paréntesis: Indican qué se calcula primero. Sin ellos, `bajo + alto // 2` partiría solo `alto`.
```

## Cambiar

Ahora tienes dados en lugar de baldosas, y quieres el **cubo** más grande posible. Conviértelo en una raíz cúbica entera: el número más grande que, multiplicado tres veces por sí mismo, no se pasa de `n`.

```cambiar
funcion: raiz_cubica
pista: La búsqueda es exactamente la misma. Solo cambia la pregunta que se hace en la línea 6.
casos: raiz_cubica(30) = 3; raiz_cubica(27) = 3; raiz_cubica(26) = 2; raiz_cubica(1000) = 10; raiz_cubica(1) = 1; raiz_cubica(0) = 0
tuyo: 64
```

```inicio
def raiz_cubica(n):
    bajo = 0
    alto = n + 1
    while alto - bajo > 1:
        medio = (bajo + alto) // 2
        if medio * medio <= n:
            bajo = medio
        else:
            alto = medio
    return bajo
```

```solucion
def raiz_cubica(n):
    bajo = 0
    alto = n + 1
    while alto - bajo > 1:
        medio = (bajo + alto) // 2
        if medio * medio * medio <= n:
            bajo = medio
        else:
            alto = medio
    return bajo
```

Has cambiado una sola línea. Todo lo demás sirve para buscar cualquier número del que solo sepas decir «me paso» o «no me paso».

## Llevar al límite

En uno de estos casos, esta función acierta y la raíz que trae Python se equivoca. En otro, la que se equivoca es esta.

```limite
raiz(0) = 0 | Correcto, sin entrar en el bucle.
raiz(10000000000000000000000000000000000000000) = 100000000000000000000 | La raíz de un número de 41 cifras en 133 vueltas.
raiz(99999999999999999999999999999999) = 9999999999999999 | Exacto. La raíz decimal de Python, `math.sqrt`, da 10000000000000000 y se pasa por uno, porque los decimales solo guardan unas 16 cifras.
raiz(-4) = 0 | Falla. Ningún cuadrado mide menos que nada: los negativos no tienen raíz, pero el programa responde 0 sin avisar.
```

```arreglo
caso: raiz(-4)
pista: No hay ninguna respuesta buena que dar. ¿Qué hiciste en la potencia cuando pasaba eso?
idea: Se niega a contestar. La comprobación va al comienzo, antes de gastar ninguna vuelta.
prueba: raiz_segura(-4) = ValueError
```

```arreglado
raiz_segura
```

**Ya sabes** elegir entre dos caminos con `else`, y descartar la mitad en cada intento. Con solo `while`, `if` y unas pocas cuentas ya tienes cinco algoritmos. Cuatro aguantan números enormes. El de los primos, no: por eso habrá que volver a él.

**Hoy** Python trae hecha la raíz entera exacta: `math.isqrt(30)`. Y la misma trampa que se cierra vuelve dos veces: para encontrar un dato entre millones (etapa 4) y para resolver ecuaciones (etapa 5).

## Variantes

La oficial cierra una trampa partiendo por la mitad. Las otras dos se acercan a la raíz por un lado: una despacio, desde abajo, y la otra a saltos, desde arriba.

### Probar 1, 2, 3…

La forma torpe: hacer el cuadrado un poco más grande mientras alcancen las baldosas.

```variante
funcion: raiz_de_uno_en_uno
tipo: Punto de partida
datos: 30; 10000
iguales: n >= 0
```

```predecir
pregunta: Con 30, las dos dan 5 vueltas. Con 10 000, la oficial da 14. ¿Cuántas dará esta?
respuesta: 100
comprobar: vueltas raiz_de_uno_en_uno(10000)
pista: Sube de uno en uno desde 0 hasta la respuesta. ¿Cuál es la raíz de 10 000?
explicacion: Una por cada número hasta la raíz, que es 100. Con números chicos no se nota ninguna diferencia, y por eso conviene probar también con grandes.
```

Que dos programas tarden lo mismo con 30 no dice nada. Lo que importa es qué pasa cuando el número crece: por cada dos ceros más, la oficial necesita unas 7 vueltas más, y esta, diez veces más.

### El método de Herón

Imagina un rectángulo con 30 baldosas. Si un lado es demasiado largo, el otro, `30 // lado`, es demasiado corto. El promedio de los dos está más cerca del cuadrado. Se repite hasta que deje de pasarse.

```variante
funcion: raiz_heron
tipo: Otra idea
datos: 30; 10000; 1000000000000
iguales: n >= 0
```

```predecir
pregunta: Con 10 000, la oficial da 14 vueltas. ¿Cuántas dará Herón?
respuesta: 9
comprobar: vueltas raiz_heron(10000)
si 5: Está cerca. Al comienzo solo parte por la mitad, y son bastantes vueltas hasta llegar cerca de 100.
pista: Son menos que las de la oficial. Prueba con las primeras: 10 000 pasa a 5000, después a 2501…
explicacion: Al comienzo parte por la mitad, como la oficial. Cuando ya está cerca, en pocas llega: 176, 116, 101 y 100.
```

Para el número de 41 cifras son 71 vueltas, en lugar de 133. A cambio, en cada una hay una división, que cuesta más que una multiplicación. Se conoce con el nombre de Herón de Alejandría, que lo describió hace casi dos mil años.

### Cuál usar

| Si… | Usa |
|---|---|
| Quieres entender el método | `raiz`. La misma búsqueda sirve para muchas otras cosas |
| El número puede ser negativo | `raiz_segura`, que se niega a contestar |
| El número es enorme y quieres pocas vueltas | `raiz_heron` |
| Quieres comprobar otra con la más sencilla | `raiz_de_uno_en_uno`, con números chicos |
| Es para un programa tuyo | `math.isqrt(30)`, que usa una idea parecida a la de Herón. Se ve «En la práctica» |

```datos
vueltas("raiz_heron(10 ** 40)") = 71
vueltas("raiz(10 ** 40)") = 133
vueltas("raiz(10000)") = 14
vueltas("raiz(30)") = 5
vueltas("raiz_de_uno_en_uno(30)") = 5
```

## En la práctica

Python trae dos raíces, y es muy fácil elegir la que no toca.

### Lo que se usa

```python
import math

math.isqrt(30), math.sqrt(30)
```

```salida
(5, 5.477225575051661)
```

```python-nuevo
`math.isqrt()`: La raíz entera, como la tuya.
`math.sqrt()`: La raíz con sus decimales.
```

Parece que con `sqrt` bastaría quitar los decimales. Más abajo verás por qué no.

### Qué hace distinto

`isqrt` usa la idea de Herón con un truco: empieza mirando solo las primeras cifras de `n`, y en cada vuelta mira el doble. Así casi todas las cuentas son con números cortos. Con el número de 41 cifras le bastan 7 vueltas. Tu algoritmo da 133, y el de Herón, 71.

### Cuánto se gana

```ventaja
pregunta: Con un número de 3000 cifras, ¿cuánto más rápida será `math.isqrt`?
una: raiz(m)
otra: math.isqrt(m)
crece: cifras
con: 10, 100, 1000, 3000
hasta: 4000
importa: import math
importa: import random
prepara: m = random.randrange(10 ** (n - 1), 10**n)
da: 1000 a 50000
al crecer: se dispara
explicacion: Miles de veces, y con números más largos serían más. En Euclides la ventaja casi se detenía, porque el método era el mismo. Aquí es otro, y cuanto más largo es el número, más trabajo se ahorra.
```

### Qué límites quita

```destinos
raiz(-4) = 0 → math.isqrt(-4) = ValueError | Avisa | Se niega a contestar, igual que con el arreglo.
raiz(0.5) = LIMITE → math.isqrt(0.5) = TypeError | Avisa | Este no salía en «Llevar al límite». Con 0,5 el punto medio es siempre 0, la trampa no se cierra y tu programa no termina nunca.
int(math.sqrt(4503599761588224)) = 67108865 | Aparece | Se pasa por uno: la raíz entera es 67108864. Los decimales solo guardan unas 16 cifras, y este es el primer número en el que no alcanzan. Con `math.isqrt` no pasa.
```

```python-nuevo
`int()`: Quita los decimales: `int(5.9)` es `5`.
```

### Una costumbre: comprobar lo que entra

No hay que comprobarlo todo. Con un texto, como `raiz("30")`, Python ya se queja solo. Lo peligroso es lo que pasa sin avisar: con −4 sale un número falso, y con 0,5 no sale nada. Tampoco avisa `es_primo`, que da por primo el 2,5.

```python
def raiz_comprobada(n):
    if n % 1 != 0:
        raise ValueError("tiene que ser un número entero")
    if n < 0:
        raise ValueError("un número negativo no tiene raíz")
    return raiz(n)


raiz_comprobada(0.5)
```

```salida
ValueError: tiene que ser un número entero
```

Se comprueba una sola vez, donde el dato entra en el programa: al leer un archivo o lo que alguien escribe. El resto del código ya puede fiarse. Pulsa «Probarlo aquí», cambia `raiz_comprobada(0.5)` por `raiz_comprobada(30)` y ejecútalo: con un número bueno no se nota nada.

### Cuándo escribir la tuya

Para la raíz cuadrada, nunca. La búsqueda sí la escribirás muchas veces, porque sirve para cualquier pregunta de «me paso» o «no me paso». La raíz cúbica entera de «Cambiar», por ejemplo, no la trae Python: `math.cbrt` la da con decimales.

```datos
int(__import__("math").log2(__import__("math").log2(10 ** 40))) = 7
```

## Resolver

Cuatro problemas, de menos a más, y al final una función con un fallo, para romperla. No hacen falta para seguir.

### ¿Sale un cuadrado justo?

Con 49 baldosas sale un cuadrado de 7 por 7 sin que sobre ninguna. Con 50, no. Escribe `es_cuadrado`, que contesta `True` o `False`.

```problema
clase: Usarlo
casos: es_cuadrado(49) = True; es_cuadrado(50) = False; es_cuadrado(48) = False; es_cuadrado(0) = True; es_cuadrado(2) = False; es_cuadrado(10 ** 40) = True
tuyo: 36
pista: `raiz(50)` da 7. ¿Cómo se nota que con 50 sobraba una baldosa?
pista: 7 × 7 no son 50. Guarda la raíz con un nombre y compara su cuadrado con `n`, usando `==`.
```

```empieza
def es_cuadrado(n):
    lado = raiz(n)
    return False
```

```resuelto
def es_cuadrado(n):
    lado = raiz(n)
    return lado * lado == n
```

`==` ya contesta `True` o `False`, así que se puede devolver tal cual, sin ningún `if`. Y con un número de 41 cifras sigue siendo exacto: con decimales no lo sería.

### Dos decimales, sin decimales

La raíz de 2 es 1,41… Tu función solo da enteros: `raiz(2)` es 1. Consigue los dos primeros decimales sin usar ningún decimal. Escribe `raiz_en_centesimas`, que con 2 da 141.

```problema
clase: Usarlo
casos: raiz_en_centesimas(2) = 141; raiz_en_centesimas(10) = 316; raiz_en_centesimas(4) = 200; raiz_en_centesimas(1000000) = 100000
tuyo: 9
pista: Es el truco de medir en una unidad más pequeña. Quieres un resultado 100 veces mayor. ¿Cuánto tiene que crecer `n`?
pista: Un cuadrado de lado 100 veces mayor tiene 100 × 100 veces más baldosas.
```

```empieza
def raiz_en_centesimas(n):
    return raiz(n) * 100
```

```resuelto
def raiz_en_centesimas(n):
    return raiz(n * 10000)
```

Multiplicar después no sirve: los decimales ya se han perdido. Hay que hacerlo antes. Si en lugar de multiplicar `n` por `10000` lo multiplicas por un 1 seguido de 100 ceros, salen 50 decimales exactos. `math.sqrt` da unos 15.

### Adivinar un número

Alguien piensa un número entre 1 y 1000. Tú propones uno, y te dice si el suyo es mayor o no lo es. ¿Cuántas preguntas bastan siempre? Escribe `preguntas`, que recibe hasta qué número se puede pensar.

```problema
clase: Darle la vuelta
casos: preguntas(1000) = 10; preguntas(2) = 1; preguntas(1) = 0; preguntas(1000000) = 20; preguntas(1024) = 10; preguntas(1025) = 11
tuyo: 8
pista: Piensa al revés. Con una pregunta distingues 2 números; con dos, 4. ¿Cuántos con tres?
pista: Cada pregunta dobla los que se pueden distinguir. ¿Cuántas veces hay que doblar, empezando en 1, para llegar a `n`? Es el papel que se doblaba en la ficha de la potencia.
```

```empieza
def preguntas(n):
    cuantas = 0
    posibles = 1
    return cuantas
```

```resuelto
def preguntas(n):
    cuantas = 0
    posibles = 1
    while posibles < n:
        posibles = posibles * 2
        cuantas = cuantas + 1
    return cuantas
```

Con 10 preguntas se distinguen 1024 números, así que 1000 caben y 1025 no. Una pregunta más, y sirve para el doble. Es la razón de que buscar por la mitad sea tan rápido.

### Una esquina recta

Para comprobar que una esquina es recta, un albañil mide 3 metros en una pared y 4 en la otra: la diagonal tiene que medir 5 justos, porque 3 × 3 + 4 × 4 son 5 × 5. ¿Con qué otras medidas sale un número entero? Escribe `diagonal`, que da la diagonal si es entera, y 0 si no.

```problema
clase: Combinarlo
casos: diagonal(3, 4) = 5; diagonal(1, 1) = 0; diagonal(20, 21) = 29; diagonal(5, 12) = 13; diagonal(2, 3) = 0
tuyo: 6, 8
pista: Suma los dos cuadrados. Falta saber si ese número es un cuadrado justo, y eso ya lo has resuelto.
pista: Con `if` devuelves la raíz si su cuadrado da justo la suma. Con `else`, 0.
```

```empieza
def diagonal(a, b):
    suma = a * a + b * b
    return raiz(suma)
```

```resuelto
def diagonal(a, b):
    suma = a * a + b * b
    lado = raiz(suma)
    if lado * lado == suma:
        return lado
    else:
        return 0
```

Es el teorema de Pitágoras. Si guardaste `es_cuadrado` en tus funciones, también vale usarla aquí.

### Un techo más bajo

La de la ficha empieza con `alto` en `n + 1`. A esta otra ese 1 le pareció un descuido: la raíz de un número nunca se pasa del propio número. ¿Era un descuido?

```rompe
casos: raiz(10) = 3; raiz(16) = 4; raiz(99) = 9
candidatos: 0; 2; 1000000; 1
vale: n >= 0 | Un número negativo no tiene raíz.
rompe: 1
pista: En la de la ficha, `alto` es siempre un número que se pasa, y por eso nunca se devuelve. ¿Y en esta?
pista: ¿Con qué número la raíz es igual que el propio número?
```

```rota
def raiz(n):
    bajo = 0
    alto = n
    while alto - bajo > 1:
        medio = (bajo + alto) // 2
        if medio * medio <= n:
            bajo = medio
        else:
            alto = medio
    return bajo
```

La raíz de 1 es 1. Pero aquí `alto` empieza en 1, y `alto` es el que se descarta: solo queda el 0. Con el 0 acierta de casualidad, porque es donde empieza `bajo`. A partir del 2, la raíz ya es menor que el número, y no se nota.

Muchos fallos están en los datos más pequeños. Por eso conviene probar siempre el 0, el 1 y el 2, aunque parezcan demasiado fáciles.
