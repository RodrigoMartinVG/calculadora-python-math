# Torres de Hanoi
funcion: hanoi
entradas: n = 3, desde = "A", hasta = "C", libre = "B"
resumen: Dice cómo pasar una torre de discos de un palo a otro. Para mover tres, pide que le aparten dos.
aprendes: a resolver algo grande diciendo solo qué haces tú, y qué le pides a la misma función.
siguiente: Hasta aquí cada llamada hacía una pregunta o dos. En la siguiente hace tantas como cosas queden, y el dibujo se vuelve un árbol.

## A mano

En 1883 se vendía en París un juguete con tres palos y una torre de discos de madera. Hay que **pasar la torre entera del primer palo al tercero**, con dos reglas:

1. Se mueve un disco cada vez, y solo el que está encima del todo.
2. Un disco nunca se pone sobre otro más chico.

```dibujo
torres
```

Con tres discos sale probando. Con cuatro ya cuesta. El truco es no mirar los chicos, sino el **grande**: ¿cuándo se puede mover? Cuando no tiene nada encima y el palo al que va está vacío. Es decir, cuando todos los demás están en el palo de en medio. Entonces son tres pasos:

1. Pasar los de encima al palo de en medio.
2. Mover el grande.
3. Pasar los de encima, desde el de en medio, a donde está el grande.

El segundo es un solo movimiento. ¿Y el primero y el tercero? Son el mismo problema, con un disco menos y otros palos. El disco grande no estorba, porque encima de él se puede poner cualquiera.

**Ahora tú.** Con tres discos son 7 movimientos. ¿Cuántos hacen falta con cuatro? No los hagas uno a uno: usa los tres pasos. ¿Y con cinco?

```respuesta
Con cuatro, 7 + 1 + 7 = **15**: pasar los tres de encima, mover el grande y volver a pasar los tres. Con cinco, 15 + 1 + 15 = **31**.
```

```datos
len(hanoi(4, "A", "C", "B")) = 15
len(hanoi(5, "A", "C", "B")) = 31
```

## Predecir

Los tres pasos, en Python. Los palos se llaman con letras, y un movimiento son dos: `"AC"` es pasar el disco de encima de A a C.

```partes
2-3: Sin discos, no hay nada que mover
4: Apartar los de encima al palo libre
5: Mover el grande
6: Poner encima los que se apartaron
```

```predecir
pregunta: Con 5 discos salen 31 movimientos. ¿Cuántos salen al llamar a `hanoi(6, "A", "C", "B")`?
respuesta: 63
comprobar: veces 5 hanoi(6, "A", "C", "B")
si 62: Esos son los de apartar y volver a poner. Falta el del disco grande.
si 32: Has sumado uno a los de cinco. Pero los cinco de encima se mueven dos veces: al apartarlos y al volver a ponerlos.
si 31: Esos son los de cinco discos. Hacen falta dos veces, y algo más.
si 6: Eso sería uno por disco. Solo el grande se mueve una vez.
si 64: Uno menos: el grande solo se mueve una vez.
pista: Apartar cinco discos son 31 movimientos. Volver a ponerlos, otros 31. ¿Y el grande?
explicacion: 31 para apartar los cinco de encima, 1 para el grande y 31 para volver a ponerlos.
```

```repaso
pregunta: ¿Cuántos movimientos salen al llamar a `hanoi({n}, {desde}, {hasta}, {libre})`?
comprobar: veces 5 hanoi({n}, {desde}, {hasta}, {libre})
con: 1, "A", "C", "B"; 2, "A", "C", "B"; 3, "B", "A", "C"; 5, "A", "C", "B"; 4, "C", "B", "A"; 2, "B", "C", "A"
pista: Empieza por un disco, que es un movimiento. Con cada disco más, hay que hacer dos veces lo de antes, y mover el grande.
explicacion: 1, 3, 7, 15, 31, 63… Cada vez el doble y uno más. Los palos que sean no importa.
```

## Ejecutar

Arriba, los palos. Debajo, las llamadas que están abiertas: la de abajo es la que trabaja, y las demás esperan. Fíjate en cuántos discos tiene cada una a su cargo, y en cuál mueve ella.

```frases
2 si veces[2] == 1: La primera llamada tiene que pasar {n} discos, de {desde} a {hasta}.
2 si n == 1: Otra llamada: pasar 1 disco, de {desde} a {hasta}.
2: Otra llamada: pasar {n} discos, de {desde} a {hasta}.
3: No hay nada que mover. Devuelve una lista vacía, y sigue la que la llamó.
4 si n == 1: Encima del disco 1 no hay nada. Pide que aparten 0 discos, y espera.
4: Para sacar el disco {n} hay que apartar los {n - 1} de encima. Pide que los lleven a {libre}, y espera.
5 si n == 1: El disco 1 no tiene nada encima. Pasa de {desde} a {hasta}.
5: El disco {n} ya no tiene nada encima. Pasa de {desde} a {hasta}.
6 si n == 1: Encima del disco 1 no había nada que volver a poner. Pide que pongan 0 discos, y espera.
6: Los {n - 1} que se apartaron están en {libre}. Pide que los pongan encima, en {hasta}, y espera.
fin si n == 0: Devuelve []. No había ningún disco.
fin si n == 1: Devuelve {hanoi(n, desde, hasta, libre)}. Con un disco basta un movimiento.
fin: Devuelve {hanoi(n, desde, hasta, libre)}. Son {veces[5]} movimientos para {n} discos.
```

```pregunta
4 si veces[4] == 1 and n > 1: Hay que apartar los {n - 1} discos de encima. ¿A qué palo?
opciones: {[hasta, libre]}
respuesta: {libre}
comprobar: {hasta}
acierto: A {dicha}. El palo {hasta} tiene que quedar vacío, para el disco {n}.
fallo: Ahí tiene que ir el disco {n}, debajo de todos. Si los apartas a {hasta}, le quitas el sitio.

5 si veces[5] in (2, 4): ¿Qué disco mueve esta llamada?
opciones: {range(1, inicio["n"] + 1)}
respuesta: {n}
comprobar: {n}
acierto: El {dicha}, y ninguno más. Es el más grande de los suyos, y de los de encima se encargan otras llamadas.
fallo si dicha < n: Ese ya está apartado, en {libre}. Esta llamada mueve el más grande de los suyos.
fallo: Ese está debajo, y es de otra llamada. A esta le encargaron {n}.
```

Prueba con 4 discos, y después con 5. Las llamadas abiertas crecen de una en una. ¿Y los movimientos?

## Entender

**Solo mueve un disco.** Cada llamada hace una cosa, la de la línea 5, y encarga el resto. Parece que no hace nada, y sin embargo todos los discos se mueven, porque cada uno es el grande de alguna llamada.

**Los palos cambian de papel.** Para la primera llamada, A es la salida, C la llegada y B el que está libre. La que aparta los de encima los lleva a B, así que para ella B es la llegada y C el libre. Por eso las letras van en otro orden en la línea 4 y en la 6. Es lo único difícil de esta función.

| | Sale de | Llega a | Libre |
|---|---|---|---|
| Línea 1 | `desde` | `hasta` | `libre` |
| Línea 4 | `desde` | `libre` | `hasta` |
| Línea 6 | `libre` | `hasta` | `desde` |

**La segunda regla se cumple sola.** Nadie la comprueba en el código. No hace falta: los discos que quedan debajo son siempre más grandes que los que mueve una llamada, así que puede hacer como si no estuvieran.

**No hay un camino más corto.** El disco grande tiene que moverse al menos una vez. Antes, los demás tienen que estar todos en el palo libre, y después, todos encima. Esas dos mudanzas no se las salta nadie.

**Se dobla con cada disco.** El grande se mueve una vez. El siguiente, 2. El siguiente, 4. En total, con `n` discos, `2**n - 1`: 7, 15, 31…

El juguete lo inventó Édouard Lucas, un matemático francés, y traía una leyenda: en un templo hay 64 discos de oro, unos monjes los van pasando de un palo a otro, y cuando terminen se acabará el mundo. Son 18 446 744 073 709 551 615 movimientos. A uno por segundo, más de 580 000 millones de años.

```datos
2**3 - 1 = 7
2**4 - 1 = 15
2**5 - 1 = 31
2**64 - 1 = 18446744073709551615
580e9 < (2**64 - 1) / (365.25 * 24 * 3600) < 585e9 = True
```

```lineas
1: Define `hanoi`. Recibe cuántos discos hay que pasar, de qué palo salen, a cuál van y cuál queda libre.
2: ¿Queda algún disco?
3: Si no, no hay ningún movimiento. Es el caso base.
4: Aparta los de encima: salen del mismo palo, pero van al libre. El de llegada les sirve de apoyo.
5: Mueve el grande. Con los palos escritos con letras, `+` las junta: `"A" + "C"` es `"AC"`.
6: Pasa los apartados, del palo libre al de llegada, y pone esos movimientos detrás de los que ya había.
```

```python-nuevo
`lista + otra`: Ya salió con los divisores. Da una lista nueva, con los elementos de la primera y detrás los de la segunda. `[1, 2] + [3]` es `[1, 2, 3]`.
```

## Cambiar

A veces no hace falta la lista, sino saber cuántos movimientos son. Escribe `cuantos_movimientos`, que recibe los discos y devuelve el número. Con 64 también tiene que contestar.

```cambiar
funcion: cuantos_movimientos
pista: Si te fías de la función, ya sabe cuántos son con un disco menos. ¿Cuántas veces hacen falta esos? Y si los has pedido una vez, ¿hay que volver a pedirlos?
casos: cuantos_movimientos(3) = 7; cuantos_movimientos(0) = 0; cuantos_movimientos(1) = 1; cuantos_movimientos(10) = 1023; cuantos_movimientos(64) = 18446744073709551615
```

```inicio
def cuantos_movimientos(n):
    if n == 0:
        return 0
    return cuantos_movimientos(n - 1) + 1
```

```solucion
def cuantos_movimientos(n):
    if n == 0:
        return 0
    return 2 * cuantos_movimientos(n - 1) + 1
```

Fíjate en el `2 *`. Si escribes `cuantos_movimientos(n - 1) + 1 + cuantos_movimientos(n - 1)` sale lo mismo con 3 y con 10, y con 64 no termina nunca: pregunta dos veces lo mismo, y cada pregunta, otras dos. Guardar lo que ya has preguntado es de lo que trata la etapa siguiente.

## Llevar al límite

```limite
hanoi(0, "A", "C", "B") = [] | Correcto. Pasar una torre sin discos es no hacer nada.
hanoi(2, "A", "A", "B") = ['AB', 'AA', 'BA'] | Falla. La torre ya está donde se pide. No había que mover nada, y pasa el disco grande de A a A.
hanoi(64, "A", "C", "B") = LIMITE | No termina, ni aquí ni en el laboratorio. Aunque fuese rapidísimo, para guardar la lista harían falta más de cien millones de discos de un terabyte.
```

```arreglo
caso: hanoi(2, "A", "A", "B")
pista: Hay otro caso en el que no hay nada que mover, además de no tener discos.
idea: Añadirlo al caso base: si sale y llega al mismo palo, no hay ningún movimiento.
prueba: hanoi_si_hace_falta(2, "A", "A", "B") = []; hanoi_si_hace_falta(2, "A", "C", "B") = ['AB', 'AC', 'BC']; hanoi_si_hace_falta(0, "A", "C", "B") = []
cuesta: Una comparación más en cada llamada.
```

```arreglado
hanoi_si_hace_falta
```

```arreglo
caso: hanoi(64, "A", "C", "B")
pista: Nadie va a leer 18 trillones de movimientos. ¿Qué querría saber quien lleva la cuenta y se ha perdido?
idea: Preguntar solo por uno: ¿qué toca en el movimiento número `k`? El del disco grande está justo en medio. Si `k` va antes, está en la primera mudanza; si va después, en la segunda. Es la búsqueda binaria.
prueba: hanoi_movimiento(5, 3, "A", "C", "B") = 'BA'; hanoi_movimiento(1, 64, "A", "C", "B") = 'AB'; hanoi_movimiento(2**63, 64, "A", "C", "B") = 'AC'; hanoi_movimiento(1000000, 64, "A", "C", "B") = 'AB'
cuesta: Da un movimiento y no la lista. Para tenerlos todos, la oficial es más corta y más rápida.
```

```arreglado
hanoi_movimiento
```

**Ya sabes** resolver algo que no sabrías hacer paso a paso, diciendo solo cómo se pasa de un tamaño al siguiente.

**Hoy** hay copias de seguridad que se organizan así, y se llaman igual. La cinta A se usa cada 2 días, la B cada 4 y la C cada 8, en el mismo orden en que se mueven los discos. Con pocas cintas se guardan copias de ayer, de la semana pasada y de hace un mes.

## Variantes

En la oficial, Python se acuerda de lo que está a medias. En la primera variante lo apuntas tú. En la segunda no hay nada a medias: se decide mirando los palos.

### Con la lista de lo pendiente

Cuando una llamada espera, Python guarda en algún sitio lo que falta. Aquí ese sitio es una lista, `pendientes`. Se saca siempre lo último que se apuntó, y por eso se apunta **al revés**: primero lo que se hará al final.

```variante
funcion: hanoi_con_pila
tipo: Escrita de otra forma
mide: llamadas = 2; vueltas = 5
datos: 3, "A", "C", "B"; 1, "A", "C", "B"; 5, "A", "C", "B"
iguales: 0 <= n <= 10
```

```python-nuevo
`.pop()`: Saca el último elemento de una lista, y lo entrega.
`a, b = [1, 2]`: Reparte los elementos entre los nombres: `a` queda en 1 y `b` en 2.
```

```predecir
pregunta: Con 2 discos, ¿cuántas vueltas da el `while`?
respuesta: 4
comprobar: vueltas hanoi_con_pila(2, "A", "C", "B")
si 3: Esos son los movimientos. Falta la vuelta en la que el encargo se partió en tres.
si 1: En la primera vuelta se saca uno, y se apuntan tres.
si 7: Con un disco no se parte: se mueve.
pista: La primera vuelta saca «pasar 2 discos», y apunta tres encargos. ¿Cuántas vueltas gasta cada uno?
explicacion: Una para partir el encargo en tres, y una para cada uno de los tres, que ya son de un disco.
```

A una lista en la que se mete y se saca por el mismo lado se la llama **pila**, como la de platos. Es justo lo que usa Python por dentro para saber quién espera a quién, y por eso el error de tener demasiadas llamadas habla de «profundidad». Escribirla tú es más largo, pero no tiene tope.

### Mirando los palos

Quien juega mucho acaba viendo esto: el disco 1 se mueve una vez sí y otra no, y siempre gira hacia el mismo lado. Entre medias solo hay un movimiento posible que no sea con él.

¿Hacia qué lado? Si los discos son impares, empieza yendo al palo de llegada. Si son pares, al libre.

```variante
funcion: hanoi_girando
tipo: Otra idea
mide: llamadas = 2; vueltas = 9
datos: 3, "A", "C", "B"; 4, "A", "C", "B"; 5, "A", "C", "B"
iguales: 0 <= n <= 10
```

```predecir
pregunta: Con 4 discos son 15 movimientos. ¿Cuántos son del disco 1?
respuesta: 8
comprobar: veces 10 hanoi_girando(4, "A", "C", "B")
si 7: Esos son los de los demás. El disco 1 empieza, y también termina.
si 1: Eso le pasa al grande. El más chico es el que más se mueve.
si 15: Se mueve una vez sí y otra no.
pista: Se mueve en el primer turno, en el tercero, en el quinto…
explicacion: Los turnos impares del 1 al 15: 8. Más de la mitad del trabajo es del disco más chico.
```

En el código, debajo de cada palo hay un disco de mentira, el `n + 1`. Es más grande que todos, y así siempre hay con qué comparar, aunque el palo esté vacío.

No hay nada a medias, y no se guarda nada de nadie: con esto puede jugar una persona sin perderse. Pero ¿quién diría, leyendo este código, que funciona? En la oficial se ve por qué. Aquí hay que fiarse.

### Cuál usar

| Si… | Usa |
|---|---|
| Quieres entender por qué funciona | `hanoi` |
| Solo quieres saber cuántos son | `cuantos_movimientos`, la de «Cambiar» |
| Te has perdido a mitad y quieres saber qué toca | `hanoi_movimiento`, un arreglo de «Llevar al límite» |
| Puede que ya esté donde se pide | `hanoi_si_hace_falta`, el otro |
| Quieres ver qué guarda Python de cada llamada | `hanoi_con_pila` |
| Lo vas a hacer a mano | `hanoi_girando` |
| Quieres los movimientos de uno en uno, sin esperar a tenerlos todos | `yield`. Es lo que sigue, «En la práctica» |

## En la práctica

Nadie trae una función para esto. Pero sí hay una manera mejor de entregar muchos resultados que meterlos todos en una lista.

### Lo que se usa

Una función con `yield` en lugar de `return`. Entrega un resultado, se queda parada donde está, y sigue cuando le piden otro:

```python
def mover(n, desde, hasta, libre):
    if n > 0:
        yield from mover(n - 1, desde, libre, hasta)
        yield desde + hasta
        yield from mover(n - 1, libre, hasta, desde)


pasos = mover(64, "A", "C", "B")
[next(pasos), next(pasos), next(pasos)]
```

```salida
['AB', 'AC', 'BC']
```

```python-nuevo
`yield`: Entrega un valor y deja la función en pausa. Una función que lo lleva no devuelve una lista: devuelve algo que va dando valores. Se llama **generador**.
`yield from`: Entrega uno a uno los valores de otro generador.
`next()`: Pide el siguiente valor.
```

### Qué hace distinto

El método es el mismo, línea por línea. Lo que cambia es **cuándo** se hace el trabajo. La oficial calcula los 18 trillones de movimientos antes de enseñarte el primero. Esta calcula uno cada vez que lo pides. No guarda los que ya dio, así que le da igual cuántos sean.

`range` tampoco hace la lista: da cada número cuando se lo piden. Por eso `range(10**18)` no llena la memoria.

### Cuánto se gana

```ventaja
pregunta: Si solo quieres el primer movimiento, con 15 discos, ¿cuánto antes lo da el generador?
una: hanoi(n, "A", "C", "B")[0]
otra: next(mover(n, "A", "C", "B"))
crece: discos
con: 5, 10, 15
hasta: 18
importa: def mover(n, desde, hasta, libre):
importa:     if n > 0:
importa:         yield from mover(n - 1, desde, libre, hasta)
importa:         yield desde + hasta
importa:         yield from mover(n - 1, libre, hasta, desde)
prepara: n = n
da: 100 a 100000
al crecer: se dispara
explicacion: Cientos o miles de veces, y crece sin parar. Con cada disco más, la oficial tarda el doble en darte el primero, porque antes los calcula todos. El generador solo tiene que bajar hasta el disco más chico: con 15 discos son 16 llamadas.
```

### Qué límites quita

```destinos
hanoi(64, "A", "C", "B") = LIMITE → next(mover(64, "A", "C", "B")) = 'AB' | Desaparece | Con el primero, por lo menos. Para llegar al último seguirían haciendo falta 580 000 millones de años.
hanoi(2, "A", "A", "B") = ['AB', 'AA', 'BA'] → list(mover(2, "A", "A", "B")) = ['AB', 'AA', 'BA'] | Sigue | Es la misma función: hace falta el mismo arreglo.
[list(pasos) for pasos in [mover(1, "A", "C", "B")] * 2] = [['AC'], []] | Aparece | Es el mismo, recorrido dos veces. A la segunda ya no le queda nada que dar, y no avisa.
```

### Una costumbre: llamar por su nombre a los datos que se confunden

```python
hanoi(2, desde="A", hasta="B", libre="C")
```

```salida
['AC', 'AB', 'CB']
```

¿A dónde va la torre en `hanoi(2, "A", "C", "B")`? Hay que ir a mirar la función para saberlo. Con los nombres puestos se lee solo, y el orden da igual: Python los empareja por el nombre.

No hace falta en todas partes. `raiz(16)` se entiende. Conviene cuando hay varios datos de la misma clase y cambiar uno por otro no da ningún error, solo un resultado malo.

### Cuándo escribir la tuya

Esta, para aprender. Un generador, muchas veces: siempre que haya muchos resultados y se vayan a mirar de uno en uno, o cuando quien los pide puede cansarse antes de llegar al final.

## Resolver

Cuatro problemas, de menos a más, y al final una función con un fallo, para romperla. No hacen falta para seguir.

### El que más trabaja

En una torre de `n` discos, el grande se mueve una sola vez. ¿Y los demás? Escribe `veces_que_se_mueve`, que recibe el número de un disco, contando desde el más chico, y cuántos discos hay.

```problema
clase: Usarlo
casos: veces_que_se_mueve(3, 3) = 1; veces_que_se_mueve(2, 3) = 2; veces_que_se_mueve(1, 3) = 4; veces_que_se_mueve(10, 10) = 1; veces_que_se_mueve(1, 64) = 9223372036854775808
pista: Mira la torre de 3: el 3 se mueve una vez, el 2 dos y el 1 cuatro. ¿Cómo sale el de un disco del que tiene debajo?
pista: Cada vez que se mueve un disco, el de encima se tiene que apartar y volver. Son el doble de veces que el de debajo, no una más.
```

```empieza
def veces_que_se_mueve(disco, n):
    if disco == n:
        return 1
    return 1 + veces_que_se_mueve(disco + 1, n)
```

```resuelto
def veces_que_se_mueve(disco, n):
    if disco == n:
        return 1
    return 2 * veces_que_se_mueve(disco + 1, n)
```

Aquí el número no baja hasta 0: sube hasta `n`. Da igual hacia dónde vaya, mientras cada llamada esté más cerca de la que no pregunta.

### Volver atrás

Un programa guarda los movimientos que has hecho, y quieres un botón de deshacer. Escribe `deshacer`, que recibe la lista de movimientos y devuelve los que hay que hacer para dejarlo todo como al principio.

```problema
clase: Darle la vuelta
casos: deshacer(["AB", "AC", "BC"]) = ["CB", "CA", "BA"]; deshacer(["AC"]) = ["CA"]; deshacer([]) = []; deshacer(["AC", "AB"]) = ["BA", "CA"]
pista: Este código le da la vuelta a cada movimiento, y eso está bien. Pero con dos ya falla. ¿Cuál se deshace primero, el primero que hiciste o el último?
pista: Los calcetines van antes que los zapatos, y al descalzarte salen después. `reversed(movimientos)` los recorre del último al primero.
```

```empieza
def deshacer(movimientos):
    vuelta = []
    for movimiento in movimientos:
        vuelta.append(movimiento[1] + movimiento[0])
    return vuelta
```

```resuelto
def deshacer(movimientos):
    vuelta = []
    for movimiento in reversed(movimientos):
        vuelta.append(movimiento[1] + movimiento[0])
    return vuelta
```

Para deshacer varios pasos hay que dar dos vueltas: una a cada paso, y otra al orden. Vale para cualquier programa que tenga un botón de deshacer.

### El árbitro

Alguien te da una lista de movimientos y dice que con ella la torre pasa de A a C. ¿Es verdad? Escribe `es_valida`, que recibe los discos y los movimientos, y devuelve `True` solo si se cumplen las reglas y la torre acaba entera en C.

El código ya mueve los discos, y mira cómo acaba. No mira si por el camino se ha hecho trampa.

```problema
clase: Combinarlo
casos: es_valida(2, ["AB", "AC", "BC"]) = True; es_valida(3, ["AB", "AB", "AC", "BC", "BC"]) = False; es_valida(2, ["AB", "AC"]) = False; es_valida(3, ["AC", "AB", "CB", "AC", "BC", "BC", "CB", "CA", "BC", "AC"]) = False; es_valida(1, ["BC", "AC"]) = False; es_valida(1, ["AA", "AC"]) = False; es_valida(1, ["AC"]) = True; es_valida(4, hanoi(4, "A", "C", "B")) = True; es_valida(0, []) = True
pista: Antes de mover hay que mirar tres cosas: que el disco cambie de palo, que en el de salida haya alguno, y que en el de llegada no haya uno más chico encima.
pista: El de encima de un palo es el último de su lista: `torres[llega][-1]`. Si está vacío no hay ninguno, y mirarlo da un error: primero comprueba que no sea `[]`.
```

```empieza
def es_valida(n, movimientos):
    torres = [list(range(n, 0, -1)), [], []]
    for movimiento in movimientos:
        sale = "ABC".index(movimiento[0])
        llega = "ABC".index(movimiento[1])
        torres[llega].append(torres[sale].pop())
    return torres[2] == list(range(n, 0, -1))
```

```resuelto
def es_valida(n, movimientos):
    torres = [list(range(n, 0, -1)), [], []]
    for movimiento in movimientos:
        sale = "ABC".index(movimiento[0])
        llega = "ABC".index(movimiento[1])
        if sale == llega or torres[sale] == []:
            return False
        if torres[llega] != [] and torres[llega][-1] < torres[sale][-1]:
            return False
        torres[llega].append(torres[sale].pop())
    return torres[2] == list(range(n, 0, -1))
```

Comprobar una respuesta suele ser mucho más fácil que encontrarla. Este árbitro no sabe resolver el juego, y aun así no hay quien lo engañe. Con uno así puedes probar cualquier `hanoi` que escribas, también con torres que no has hecho a mano.

### Solo al palo de al lado

Otra regla más: los discos solo pueden pasar **al palo de al lado**. De A a C no se puede ir directamente, hay que parar en B. Escribe `hanoi_de_al_lado`, que recibe los discos, el palo de un extremo, el del otro y el de en medio, y devuelve los movimientos.

```problema
clase: Combinarlo
casos: hanoi_de_al_lado(1, "A", "C", "B") = ["AB", "BC"]; hanoi_de_al_lado(2, "A", "C", "B") = ["AB", "BC", "AB", "CB", "BA", "BC", "AB", "BC"]; hanoi_de_al_lado(0, "A", "C", "B") = []; len(hanoi_de_al_lado(5, "A", "C", "B")) = 242; hanoi_de_al_lado(1, "C", "A", "B") = ["CB", "BA"]
pista: El grande se mueve dos veces: a B, y de B a C. Para que vaya a B, los demás no pueden estar ni en A ni en B. Para que pase a C, no pueden estar ni en B ni en C. ¿Dónde están en cada momento?
pista: Son cinco partes. Los de encima van a C, el grande a B, los de encima vuelven a A, el grande a C, y los de encima van otra vez a C.
```

```empieza
def hanoi_de_al_lado(n, desde, hasta, medio):
    if n == 0:
        return []
    return [desde + medio, medio + hasta]
```

```resuelto
def hanoi_de_al_lado(n, desde, hasta, medio):
    if n == 0:
        return []
    ida = hanoi_de_al_lado(n - 1, desde, hasta, medio)
    vuelta = hanoi_de_al_lado(n - 1, hasta, desde, medio)
    return ida + [desde + medio] + vuelta + [medio + hasta] + ida
```

Con 5 discos son 242 movimientos, en lugar de 31. Ha cambiado una regla del juego, y en el código han cambiado los pasos, pero la forma de pensarlo es la misma: qué hace el grande, y dónde tienen que estar los demás mientras tanto.

### Tres torres bien pasadas

En los tres casos de abajo los movimientos son los que tienen que ser.

```rompe
casos: hanoi(1, "A", "C", "B") = ['AC']; hanoi(1, "B", "A", "C") = ['BA']; hanoi(0, "A", "C", "B") = []
vale: n >= 0 | El número de discos no puede ser negativo.
rompe: 2, "A", "C", "B"
pista: ¿Cuántos discos tienen las tres torres? ¿Hay alguno que apartar?
pista: Lee la línea que aparta los de encima. ¿A qué palo los lleva?
```

```rota
def hanoi(n, desde, hasta, libre):
    if n == 0:
        return []
    movimientos = hanoi(n - 1, desde, hasta, libre)
    movimientos.append(desde + hasta)
    return movimientos + hanoi(n - 1, libre, hasta, desde)
```

Aparta los de encima al palo de llegada, y luego pone el grande sobre ellos. Con un disco no se nota, porque no hay nada que apartar.

En una función que se llama a sí misma, el caso base y el siguiente casi nunca bastan para probarla. El primero en el que trabajan todas las líneas es el de dos discos.
