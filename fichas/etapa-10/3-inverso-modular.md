# Inverso modular
con: euclides_extendido
funcion: inverso
entradas: a = 7, m = 26
resumen: En una rueda de casillas, encuentra el número que deshace una multiplicación.
aprendes: a dividir donde no hay decimales, y a reconocer cuándo no se puede.
siguiente: En esta rueda ya sumas, restas, multiplicas y divides. Falta elevar, y ahí es donde se esconden los secretos: ir es fácil, y volver, no.

## A mano

Otra manera de cifrar: en lugar de sumar, **multiplicar**. La S es la letra 18. Por 7 son 126, y en una rueda de 26 se queda en 22, que es la W. Así, «SEIS» se convierte en «WCEW».

Ahora al revés. Te llega una W, que es el 22, y sabes que se multiplicó por 7. **¿Qué letra era?** Si divides 22 entre 7 no sale entero. Tampoco (22 + 26) / 7, ni (22 + 52) / 7. Hay que probar hasta el 126. Y volver a empezar con la siguiente letra.

Hay algo mejor. Multiplicar por 7 es dar saltos de 7 casillas. ¿Con cuántos saltos caes en el **1**?

**7, 14, 21, 2, 9, 16, 23, 4, 11, 18, 25, 6, 13, 20, 1**

Son 15. Eso quiere decir que multiplicar por 7 y después por 15 es como multiplicar por 1: no hace nada. Así que **multiplicar por 15 deshace haber multiplicado por 7**. Vale para todas las letras:

- **W:** 22 × 15 son 330. Al dividir entre 26 sobran 18, que es la S.

**Ahora tú.** La siguiente es la C, que es el 2. ¿Qué era? Y después piensa en un reloj de 12 horas: con saltos de 5 se llega al 1. ¿Y con saltos de 4?

```respuesta
2 × 15 son 30, y al dividir entre 26 sobran 4: era una **E**.

En el reloj de 12, con saltos de 4 se pasa por el 4, el 8, el 0, y otra vez el 4. **Nunca se llega al 1**: el 4 y el 12 se dividen los dos entre 4, así que solo se pisan múltiplos de 4. Por eso multiplicar por 4 no se puede deshacer en ese reloj.
```

```datos
(18 * 7) % 26 = 22
(7 * 15) % 26 == 1 = True
22 * 15 = 330
330 % 26 = 18
2 * 15 % 26 == 4 = True
sorted({4 * saltos % 12 for saltos in range(12)}) == [0, 4, 8] = True
```

## Predecir

Ese número se llama **inverso**. No se buscará a saltos, sino con la ficha anterior. Las jarras serán ahora los saltos: si 7·x + 26·y es 1, con `x` saltos de 7 se cae en el 1. Las 26·y son vueltas enteras, que no se notan.

```partes
12: Hasta dónde se puede llegar a saltos
13-14: Si por el 1 no se pasa, no hay inverso
15: Los saltos, dichos con un número de la rueda
```

```predecir
pregunta: En un reloj de 10 horas, ¿cuántos saltos de 3 hacen falta para caer en el 1?
respuesta: 7
comprobar: da inverso(3, 10)
si 4: 3 por 4 son 12, y se queda en el 2.
si 3: 3 por 3 son 9. Estás a una hora de dar la vuelta, no en el 1.
pista: Ve apuntando: 3, 6, 9, 2…
explicacion: 3, 6, 9, 2, 5, 8 y 1. Son siete: 3 × 7 es 21, y sobra 1.
```

```predecir
pregunta: Si cifras multiplicando por 13, ¿en cuántas letras distintas se convierte el alfabeto entero, que tiene 26?
respuesta: 2
comprobar: da len({13 * lugar % 26 for lugar in range(26)})
si 26: Con el 7 es así. Prueba con las tres primeras: la 0, la 1 y la 2.
si 13: ¿Dónde cae la letra 2? ¿Y la 3?
pista: Da saltos de 13 desde el 0.
explicacion: Todas acaban en el 0 o en el 13, la A o la N. Quien lo reciba no puede saber cuál era cada una. 13 y 26 comparten un divisor, y por eso no hay vuelta.
```

```repaso
pregunta: ¿Cuánto es `inverso({a}, {m})`?
comprobar: da inverso({a}, {m})
con: 3, 7; 3, 11; 2, 13; 5, 7; 7, 11; 4, 9; 5, 13
pista: Da saltos en la rueda hasta caer en el 1, y cuéntalos. O busca un múltiplo que se pase en 1.
explicacion: Es el número que, multiplicado por el primero, deja resto 1 al dividir entre el segundo.
```

## Ejecutar

La rueda tiene 26 casillas, y la aguja sale del 0. Cada fila de Euclides es un atajo: con tantos saltos se cae en tal casilla. Cada vez cae más cerca del 0, hasta que da con el 1.

```frases
2: Ya conoce dos sitios. Con un salto cae en el {a}. Con ninguno se queda en el 0, que en esta rueda es lo mismo que el {b}.
3: `y` cuenta las vueltas enteras. Las lleva, aunque aquí no hacen falta.
4 si b != 0: Sabe caer en el {a} y en el {b}. Combinándolos puede caer más cerca.
4: Más cerca no se puede. Lo último ha sido el {a}.
5: ¿Cuántas veces cabe {b} en {a}? {a // b}.
6 si cabe == 0: Ninguna. Solo cambian de sitio, para tener delante el mayor.
6: Si a los saltos que llevan al {a} les quita {cabe} {"vez" if cabe == 1 else "veces"} los que llevan al {b}, cae en el {a - cabe * b}.
7: ¿Cuántos saltos son? {x} menos {cabe} por {otra_x}: {x - cabe * otra_x}.
8: Hace lo mismo con las vueltas enteras.
9: Contesta con el {a} y sus {x} saltos.
12: Va a buscar qué casillas se alcanzan con saltos de {a % m}.
13 si divisor == 1: Con {x} saltos se cae en el 1. Hay inverso.
13: Lo más cerca del 0 que se cae es el {divisor}. Los saltos pasan siempre por los múltiplos de {divisor}, y nunca por el 1.
14: No hay ningún número que sirva.
15 si x < 0: Un número negativo son saltos hacia atrás. Los pasa a saltos hacia delante.
15: {x} ya es un número de la rueda. Se queda igual.
fin si divisor != 1: Devuelve None. Multiplicar por {a} en esta rueda no se puede deshacer.
fin si a == 7 and m == 26: Devuelve {valor}. Multiplicando por 15, la W vuelve a ser la S, y «WCEW», «SEIS».
fin: Devuelve {valor}. Multiplicar por {valor} deshace haber multiplicado por {a}.
```

```pregunta
15 si x < 0: {-x} saltos hacia atrás caen en el 1. ¿Cuántos hacia delante?
opciones: {sorted({x % m, -x, m, (x + 1) % m})}
respuesta: {x % m}
comprobar: {devuelve}
acierto: Sí. Entre los de atrás y los de delante completan los {m}.
fallo si dicha == -x: Hacia delante, con esos saltos se cae en otro sitio: en el {-x * a % m}.
fallo: Con {m} saltos se vuelve siempre al 0. ¿Cuántos faltan para llegar a {m}, si ya hay {-x} hacia atrás?
```

Cambia el salto. ¿Con cuáles no se pasa nunca por el 1? Prueba después con una rueda de 11 casillas.

## Entender

**Dividir, sin dividir.** Con los números de siempre, dividir entre 7 es multiplicar por 1/7. En la rueda no hay fracciones, pero hay otro número que hace su papel: aquí es el 15. En la rueda de 26, «un séptimo» es 15.

**Cuándo no hay.** Con saltos de 4 en una rueda de 26 se cae siempre en números pares. Los dos se dividen entre 2, así que el 1 no aparece nunca. **Hay inverso justo cuando los dos números no comparten ningún divisor**, y eso es lo que mira la línea 13.

**Las ruedas con un número primo de casillas.** Un primo no comparte divisores con nadie más pequeño. En ellas se puede dividir entre todo, menos entre 0, igual que con los números de siempre. Por eso el reloj de la próxima ficha tiene un número primo de horas.

```python
vuelta = inverso(7, 26)
for letra in "WCEW":
    lugar = (ord(letra) - ord("A")) * vuelta % 26
    print(letra, "era", chr(ord("A") + lugar))
```

```salida
W era S
C era E
E era I
W era S
```

```lineas
1: La de la ficha anterior, sin cambiar nada.
2: Los saltos: uno lleva al primer número, y ninguno al segundo.
3: Las vueltas enteras: ninguna y una.
4: Repite mientras se pueda caer más cerca del 0.
5: Cuántas veces cabe.
6: La casilla nueva.
7: Con cuántos saltos.
8: Y con cuántas vueltas.
9: Devuelve la última casilla antes del 0, los saltos y las vueltas.
11: Define la función. Recibe el salto y cuántas casillas tiene la rueda.
12: `a % m` hace que un salto de 33 cuente como uno de 7. `y` no se usa.
13: Si lo más cerca que se cae no es el 1…
14: …no hay respuesta, y lo dice con `None`.
15: Los saltos pueden salir negativos. Con el resto quedan entre 0 y m − 1.
```

## Cambiar

Con el inverso se puede dividir. En una rueda de 26, ¿qué número por 7 da 22? Es la primera pregunta de la ficha. Escribe `dividir_en_el_reloj`, que recibe el resultado, el salto y las casillas: `dividir_en_el_reloj(22, 7, 26)` es 18. Si el salto no se puede deshacer, devuelve `None`.

```cambiar
funcion: dividir_en_el_reloj
pista: Dividir entre 7 es multiplicar por el que hace de un séptimo. ¿Y si no lo hay?
casos: dividir_en_el_reloj(22, 7, 26) = 18; dividir_en_el_reloj(1, 5, 12) = 5; dividir_en_el_reloj(6, 4, 9) = 6; dividir_en_el_reloj(3, 4, 12) = None; dividir_en_el_reloj(10, 5, 11) = 2; dividir_en_el_reloj(0, 3, 7) = 0
```

```inicio
def dividir_en_el_reloj(b, a, m):
    return b // a
```

```solucion
def dividir_en_el_reloj(b, a, m):
    vuelta = inverso(a, m)
    if vuelta is None:
        return None
    return b * vuelta % m
```

10 entre 5 da 2 en cualquier rueda en la que se pueda. Lo curioso es que 6 entre 4 también da un entero: en una rueda de 9 es 6, porque 4 × 6 son 24, y sobran 6.

## Llevar al límite

```limite
inverso(4, 12) = None | Correcto. Con saltos de 4 en un reloj solo se pasa por el 4, el 8 y las 12.
inverso(-3, 10) = 3 | Correcto. Saltar 3 hacia atrás es saltar 7 hacia delante, y 7 × 3 son 21.
inverso(1, 1) = 0 | Correcto, aunque extrañe. En una rueda con una sola casilla, el 0 y el 1 son la misma.
inverso(4, 26) = None | Falla, según para qué lo quieras. Si te preguntan qué letra por 4 da la I, que es el 8, hay dos respuestas: la C y la P. Con el inverso no encuentras ninguna.
```

```arreglo
caso: inverso(4, 26)
pista: 4, 26 y 8 se pueden dividir entre 2. ¿Qué pregunta queda si los divides los tres?
idea: Queda qué número por 2 da 4 en una rueda de 13, y ahí el 2 sí tiene inverso. La respuesta es 2, y en la rueda grande también lo es 2 + 13. Si el resultado no se puede dividir entre 2, como el 7, no hay ninguna.
prueba: todas_las_que_valen(4, 8, 26) = [2, 15]; todas_las_que_valen(4, 1, 26) = []; todas_las_que_valen(7, 22, 26) = [18]; todas_las_que_valen(6, 0, 9) = [0, 3, 6]
cuesta: Devuelve una lista, y quien la use tiene que decidir cuál le sirve.
```

```arreglado
todas_las_que_valen
```

**Ya sabes** convertir una división en una multiplicación, y reutilizar una función sin abrirla.

**Hoy** está detrás del número de los libros. Hasta 2007, la última cifra del ISBN se calculaba en una rueda de 11 casillas, que es un número primo. Como todo se puede deshacer, si una cifra se borraba se podía averiguar, y ningún error en una sola cifra pasaba sin verse.

## Variantes

Una hace lo que hiciste a mano. La otra calcula todos de una vez.

### Dar los saltos

Avanza de `a` en `a`, y cuando cae en el 1 dice cuántos lleva. Si ha dado tantos saltos como casillas hay, ya no va a caer.

```variante
funcion: inverso_a_saltos
tipo: Punto de partida
mide: divisiones = 5; saltos = 4
datos: 7, 26; 5, 12; 3, 1000
iguales: m > 0
```

```predecir
pregunta: En una rueda de 1000, ¿cuántos saltos de 3 hacen falta para caer en el 1?
respuesta: 667
comprobar: veces 4 inverso_a_saltos(3, 1000)
si 333: Con 333 llegas al 999. Te falta 1 para el 0, y 2 para el 1.
si 334: Con 334 llegas al 1002: caes en el 2. Falta otra vuelta.
pista: En la primera vuelta pasas del 999 al 2. ¿Por dónde pasas en la segunda?
explicacion: 3 × 667 son 2001: dos vueltas enteras y uno más. La oficial lo averigua en tres divisiones.
```

Es la definición, escrita tal cual, y por eso sirve para comprobar la otra. Con las ruedas que se usan para cifrar, de más de seiscientas cifras, no acabaría nunca.

### Todos de una vez

Si la rueda tiene un número primo de casillas y los necesitas todos, cada uno se saca de otro más pequeño que ya está calculado. Es la tabla de la etapa 7.

```variante
funcion: todos_los_inversos
tipo: Para casos difíciles
llama: todos_los_inversos(m)[a % m]
mide: divisiones = 5; cuentas = 4
datos: 3, 7; 5, 11; 40, 101
iguales: m > 1 and es_primo(m) and a % m != 0
```

```predecir
pregunta: Para una rueda de 101 casillas hay 100 inversos. ¿Cuántas cuentas hace esta para tenerlos todos?
respuesta: 99
comprobar: veces 4 todos_los_inversos(101)
si 100: Uno lo sabe sin calcular nada. ¿Cuál?
pista: El inverso del 1 es el 1.
explicacion: Una por cada uno, menos el 1. Llamando cien veces a la oficial serían varias divisiones cada vez.
```

La línea 4 sale de dividir: si en la rueda caben `k` saltos de `a` y sobra `r`, con `k` saltos se cae en `−r`. Pasando cada cosa a su lado, el inverso de `a` sale de multiplicar el de `r` por `−k`. Y como `r` es más pequeño que `a`, ya está en la lista.

### Cuál usar

| Si… | Usa |
|---|---|
| Quieres el de un número | `inverso` |
| Quieres comprobar otro programa con números pequeños | `inverso_a_saltos` |
| Los quieres todos, y las casillas son un número primo | `todos_los_inversos` |
| Lo que buscas es dividir | `dividir_en_el_reloj`, la de «Cambiar» |
| Puede haber varias respuestas, o ninguna | `todas_las_que_valen`, el arreglo de «Llevar al límite» |
| Es para un programa de verdad | `pow(a, -1, m)`. Es lo que sigue, «En la práctica» |

## En la práctica

No hace falta ninguna librería. Está en `pow`, la que eleva, y se pide elevando a menos uno. Con los números de siempre, 7⁻¹ es 1/7. En la rueda es 15.

### Lo que se usa

```python
pow(7, -1, 26)
```

```salida
15
```

Si no lo hay, se detiene. Cambia `pow(7, -1, 26)` por `pow(4, -1, 26)`: da un `ValueError`.

```python-nuevo
`pow(a, -1, m)`: El número que deshace multiplicar por `a` en una rueda de `m` casillas.
```

### Qué hace distinto

Es Euclides extendido, sin llevar la cuenta de las vueltas, que no se usa. Y en lugar de `None` da un error. Aquí tiene sentido: quien escribe `pow(4, -1, 26)` no está preguntando si se puede, está pidiendo el número.

### Cuánto se gana

```ventaja
pregunta: Con números de 300 cifras, ¿cuánto más rápida será `pow`?
una: inverso(a, m)
otra: pow(a, -1, m)
crece: cifras
con: 10, 100, 300
hasta: 1000
importa: import random
prepara: m = 10**n + 1
prepara: a = random.randrange(m)
prepara: a, m = (a, m) if mcd(a, m) == 1 else (2, m)
da: 1 a 20
explicacion: Unas pocas veces. El método es el mismo, y con números tan largos casi todo el tiempo se va en dividir, que ya lo hacía Python por dentro.
```

### Qué límites quita

```destinos
inverso(4, 26) = None → pow(4, -1, 26) = ValueError | Avisa | Dice que ese número no se puede invertir en esa rueda. Para la otra pregunta está `linear_congruence`, de SymPy.
```

SymPy trae la que contesta con todas:

```python
from sympy.ntheory.residue_ntheory import linear_congruence

linear_congruence(4, 8, 26)
```

```salida
[2, 15]
```

```python-nuevo
`from sympy.ntheory.residue_ntheory import linear_congruence`: Todas las casillas que, multiplicadas por el primer número, caen en el segundo. Es tu `todas_las_que_valen`.
```

### Una costumbre: si caben todos, probarlos todos

Con ruedas pequeñas no hay que elegir unos cuantos ejemplos. Se pueden comprobar **todos** los casos que existen, y no queda ninguno por mirar:

```python
fallos = []
for m in range(2, 80):
    for a in range(m):
        vuelta = inverso(a, m)
        if mcd(a, m) == 1 and a * vuelta % m != 1:
            fallos.append((a, m))
        if mcd(a, m) != 1 and vuelta is not None:
            fallos.append((a, m))
fallos
```

```salida
[]
```

Son 3159 casos, y tarda un momento. No demuestra que funcione con números enormes. Pero si hubiera un error en el 0, en el último, en los pares o en los primos, habría salido. Antes de inventar ejemplos, mira si caben todos.

```datos
sum(range(2, 80)) = 3159
```

### Cuándo escribir la tuya

Para esto, nunca: `pow` viene con Python. Lo que te llevas es saber cuándo va a fallar, y por qué los programas que cifran eligen los números que eligen.

## Resolver

Cuatro problemas, de menos a más, y al final una función con un fallo, para romperla. No hacen falta para seguir.

### Leer el mensaje

Escribe `descifrar_multiplicado`, que recibe un mensaje cifrado y por cuánto se multiplicó cada letra, y devuelve lo que decía. Los espacios no se tocan. Se cifró con un número que se puede deshacer.

```problema
clase: Usarlo
casos: descifrar_multiplicado("WCEW", 7) = "SEIS"; descifrar_multiplicado("A ZAW WCEW", 7) = "A LAS SEIS"; descifrar_multiplicado("LQU UA", 3) = "VOY YA"; descifrar_multiplicado("JRAN L", 11) = "PLAN B"; descifrar_multiplicado("PPGWFW", 25) = "LLUEVE"
pista: Este código multiplica otra vez por el mismo número, y lo cifra dos veces. ¿Por cuál tendría que multiplicar?
pista: Por `inverso(por, 26)`. Calcúlalo una vez, antes del bucle.
```

```empieza
def descifrar_multiplicado(texto, por):
    claro = ""
    for letra in texto:
        if "A" <= letra <= "Z":
            lugar = (ord(letra) - ord("A")) * por % 26
            letra = chr(ord("A") + lugar)
        claro += letra
    return claro
```

```resuelto
def descifrar_multiplicado(texto, por):
    vuelta = inverso(por, 26)
    claro = ""
    for letra in texto:
        if "A" <= letra <= "Z":
            lugar = (ord(letra) - ord("A")) * vuelta % 26
            letra = chr(ord("A") + lugar)
        claro += letra
    return claro
```

La A no cambia nunca: 0 por lo que sea es 0. Y con 25, cifrar y descifrar son lo mismo, porque 25 es dar un paso atrás, y dos veces atrás es quedarse.

### ¿Cuántas claves hay?

Si se cifra multiplicando, no sirven todos los números: con algunos no hay vuelta. Escribe `cuantos_se_deshacen`, que recibe las casillas de la rueda, dos o más, y dice cuántos números desde el 1 tienen inverso.

```problema
clase: Darle la vuelta
casos: cuantos_se_deshacen(26) = 12; cuantos_se_deshacen(12) = 4; cuantos_se_deshacen(7) = 6; cuantos_se_deshacen(9) = 6; cuantos_se_deshacen(2) = 1; cuantos_se_deshacen(10) = 4; cuantos_se_deshacen(15) = 8
pista: Este código descarta los que dividen a la rueda. En la de 12 el 8 no divide a 12, y tampoco tiene inverso. ¿Qué comparten?
pista: Pregunta por cada uno: si `inverso(a, m)` no es `None`, cuenta.
```

```empieza
def cuantos_se_deshacen(m):
    total = 0
    for a in range(1, m):
        if m % a != 0:
            total += 1
    return total
```

```resuelto
def cuantos_se_deshacen(m):
    total = 0
    for a in range(1, m):
        if inverso(a, m) is not None:
            total += 1
    return total
```

En la rueda de letras solo hay doce claves: es todavía peor que César. Esta cuenta la estudió Euler, y se llama φ, «fi». Con un primo da siempre uno menos que el primo. Con el producto de dos primos distintos, `p` y `q`, da `(p - 1) * (q - 1)`: 15 es 3 × 5, y salen 2 × 4. Recuérdalo, que con esa cuenta se cierra la etapa.

### Con dos letras basta

Un cifrado algo mejor hace las dos cosas: multiplica el lugar por un número y le suma otro. Has interceptado un mensaje, y sabes que «NO» se ha convertido en «QX». Con eso se averiguan las dos claves.

Escribe `clave_doble`, que recibe las dos letras de antes y las dos de después, y devuelve por cuánto se multiplicó y cuánto se sumó. Las letras que recibe sirven siempre: la resta de las dos primeras tiene inverso en la rueda de 26.

```problema
clase: Darle la vuelta
casos: clave_doble("NO", "QX") = (7, 3); clave_doble("AB", "IN") = (5, 8); clave_doble("EL", "VO") = (25, 25); clave_doble("TU", "PY") = (9, 0); clave_doble("VE", "MN") = (3, 1)
pista: Resta un lugar del otro, en las letras de antes y en las de después. Lo que se sumó era lo mismo en las dos, así que desaparece. ¿Qué queda?
pista: Queda `(a - b) * por`, y eso es `c - d`: divide en la rueda, con el inverso de `a - b`. Este código divide con `//`, y en la rueda no vale.
```

```empieza
def clave_doble(antes, despues):
    a, b = ord(antes[0]) - 65, ord(antes[1]) - 65
    c, d = ord(despues[0]) - 65, ord(despues[1]) - 65
    por = (c - d) // (a - b)
    return por, (c - por * a) % 26
```

```resuelto
def clave_doble(antes, despues):
    a, b = ord(antes[0]) - 65, ord(antes[1]) - 65
    c, d = ord(despues[0]) - 65, ord(despues[1]) - 65
    por = (c - d) * inverso(a - b, 26) % 26
    return por, (c - por * a) % 26
```

Es un sistema de dos ecuaciones, de la etapa 9, resuelto en una rueda. Hay 312 claves, y con dos letras ya sabes cuál es. Si `a - b` es par, o 13, no tiene inverso, y hace falta otra pareja de letras.

### La tabla que descifra

En la etapa 9 descifraste un mensaje escrito con una tabla de dos por dos, y sus números crecían. En la rueda se quedan entre 0 y 25, y vuelven a ser letras: así lo propuso Lester Hill en 1929.

La inversa de `[[a, b], [c, d]]` se escribe de cabeza: `[[d, -b], [-c, a]]`, y todo dividido entre `a * d - b * c`. Escribe `tabla_que_descifra`, que recibe la tabla y las casillas de la rueda, y devuelve la inversa. Si no la hay, `None`.

```problema
clase: Combinarlo
casos: tabla_que_descifra([[2, 3], [1, 2]], 26) = [[2, 23], [25, 2]]; tabla_que_descifra([[3, 3], [2, 5]], 26) = [[15, 17], [20, 9]]; tabla_que_descifra([[1, 2], [3, 4]], 27) = [[25, 1], [15, 13]]; tabla_que_descifra([[1, 2], [3, 4]], 26) = None; tabla_que_descifra([[5, 8], [17, 3]], 26) = [[9, 2], [1, 15]]
pista: Este código no divide. ¿Cómo se divide entre `a * d - b * c` en una rueda? ¿Y cuándo no se puede?
pista: Calcula `inverso(a * d - b * c, m)` y multiplica por él los cuatro números, quedándote con el resto.
```

```empieza
def tabla_que_descifra(tabla, m):
    a, b = tabla[0]
    c, d = tabla[1]
    return [[d % m, -b % m], [-c % m, a % m]]
```

```resuelto
def tabla_que_descifra(tabla, m):
    a, b = tabla[0]
    c, d = tabla[1]
    vuelta = inverso(a * d - b * c, m)
    if vuelta is None:
        return None
    return [[d * vuelta % m, -b * vuelta % m], [-c * vuelta % m, a * vuelta % m]]
```

`[[1, 2], [3, 4]]` tiene determinante −2. En la rueda de 26 no sirve, y con la Ñ, que hace 27 letras, sí. Quien cifra así tiene que comprobarlo antes de elegir la tabla.

### Una cuenta de menos

Quien escribió esta versión pensó: Euclides ya da el número de saltos, así que se devuelve y listo. En los tres casos de abajo acierta.

```rompe
casos: inverso(5, 12) = 5; inverso(4, 12) = None; inverso(7, 20) = 3
rompe: 7, 26
vale: m > 0 | La rueda tiene que tener alguna casilla.
pista: ¿Qué signo puede tener `x`?
pista: Busca una rueda en la que Euclides llegue al 1 dando saltos hacia atrás.
```

```rota
def euclides_extendido(a, b):
    x, otra_x = 1, 0
    y, otra_y = 0, 1
    while b != 0:
        cabe = a // b
        a, b = b, a - cabe * b
        x, otra_x = otra_x, x - cabe * otra_x
        y, otra_y = otra_y, y - cabe * otra_y
    return a, x, y


def inverso(a, m):
    divisor, x, y = euclides_extendido(a % m, m)
    if divisor != 1:
        return None
    return x
```

Con 7 y 26 devuelve −11. No está mal del todo: 11 saltos hacia atrás también caen en el 1, y si sigues calculando en la rueda acabarás bien. El problema viene al comparar, o al buscar una letra: −11 y 15 son **la misma casilla con dos nombres**, y para Python son números distintos.

Cuando algo se pueda escribir de varias maneras, elige una y conviértelo todo a ella en cuanto llegue. Con las fracciones era simplificar. Aquí, quedarse con el resto.
