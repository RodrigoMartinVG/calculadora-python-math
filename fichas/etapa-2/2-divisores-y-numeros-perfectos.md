# Divisores y números perfectos
funcion: divisores
acompañan: es_perfecto
entradas: n = 28
columnas: d
observar: n % d
resumen: Reúne todas las maneras de poner algo en filas iguales, y descubre que van de a pares.
aprendes: a repetir un número fijo de veces con `for`, un bucle que lleva la cuenta él solo.
siguiente: Una lista que se cambia por dentro, y un bucle dentro de otro.

## A mano

Tienes 28 plantas y quieres un huerto con todas las filas iguales, sin que sobre ninguna. ¿Cuántas filas puede tener?

Con las sillas de la etapa 1 bastaba con encontrar una manera. Ahora las quieres todas. La forma torpe es probar con 1 fila, con 2, con 3… hasta 28.

**Pero cada una que encuentras trae otra gratis.** 4 filas de 7 plantas, giradas, son 7 filas de 4:

| Filas | Plantas en cada una | Si lo giras |
|---|---|---|
| 1 | 28 | 28 filas de 1 |
| 2 | 14 | 14 filas de 2 |
| 4 | 7 | 7 filas de 4 |

Con 5 pruebas ya están todas. Con 6 filas de 6 harían falta 36 plantas, así que con 6 filas o más, cada una tiene menos de 6: es el giro de otra que ya viste.

Son seis: 1, 2, 4, 7, 14 y 28. Se llaman **divisores** de 28.

**Ahora tú**, en papel, con 36 plantas. Salen nueve, un número impar. ¿Cómo puede ser, si van de a pares?

```respuesta
Son 1, 2, 3, 4, 6, 9, 12, 18 y 36. El **6** se queda solo: 6 filas de 6, giradas, vuelven a ser 6 filas de 6. Les pasa a todos los números que son el cuadrado de otro.
```

```datos
raiz(28) = 5
divisores(36) == [1, 2, 3, 4, 6, 9, 12, 18, 36] = True
```

## Predecir

Este código hace las 28 pruebas, porque así se lee mejor. El atajo llega en «Llevar al límite».

Lo nuevo es `for`: repetir un bloque una vez con cada número de un tramo. Aquí ya se sabe desde el principio cuántas vueltas va a dar, y por eso no puede quedarse dando vueltas para siempre.

```partes
2: Preparar dónde apuntar
3: Probar con 1 fila, con 2, con 3…
4-5: Si no sobra nada, apuntarlo
6: Entregar la lista
```

```predecir
pregunta: Al calcular `divisores(36)`, ¿cuántas veces se ejecuta la línea 5, la que añade a la lista?
respuesta: 9
comprobar: veces 5 divisores(36)
si 36: Son 36 vueltas, pero a la línea 5 solo se llega cuando se cumple la 4.
si 10: El 6 es pareja de sí mismo, y solo se apunta una vez.
pista: Una por cada divisor. Son los que buscaste en papel.
explicacion: Una por divisor: 1, 2, 3, 4, 6, 9, 12, 18 y 36. El bucle da 36 vueltas, pero solo en 9 hay algo que añadir. El 6 es su propia pareja, porque 6 × 6 = 36, y por eso la cantidad es impar.
```

```repaso
pregunta: ¿Cuántas veces añade algo a su lista `divisores({n})`?
comprobar: veces 5 divisores({n})
con: 12; 16; 30; 17; 100; 48; 25
pista: Búscalos por parejas: si un número divide a {n}, lo que sale al dividir también lo divide. La primera pareja es 1 y {n}.
explicacion: Una por divisor. Van por parejas, como 1 y {n}. La cantidad solo es impar si {n} es un cuadrado, porque entonces hay un número que es su propia pareja.
```

## Ejecutar

Cada arco une un divisor con su pareja: el huerto y el mismo huerto girado. La raya del centro marca la raíz de `n`. Fíjate en qué queda a cada lado, y en cuánto trabajo se hace después de pasarla.

```frases
2: Se prepara una lista vacía. Aquí irán los divisores.
3 si n < 1: No hay ningún número entre 1 y {n}: el bucle no empieza.
3 si veces[3] == 1: Se empieza por el 1.
3 si d == n: El {n} era el último: el bucle termina.
3: Se pasa al siguiente número: el {d + 1}.
4 si d == 1: Con 1 fila no sobra ninguna planta: es un divisor.
4 si n % d == 0: Con {d} filas no sobra ninguna planta: es un divisor.
4 si n % d == 1: Con {d} filas sobra 1 planta.
4: Con {d} filas sobran {n % d} plantas.
5 si d * d > n: El {d} se añade. Es la pareja del {n // d}, que ya había salido.
5 si d * d == n: El {d} se añade. {d} × {d} = {n}: es su propia pareja.
5: El {d} se añade. Su pareja es el {n // d}: {d} × {n // d} = {n}.
6: En la lista están todos los divisores.
fin si len(encontrados) > 2: Devuelve {encontrados}. Hay {len(encontrados)} maneras de poner {n} plantas en filas iguales.
fin si len(encontrados) == 2: Devuelve {encontrados}. {n} es primo: o una sola fila, o una sola planta en cada una.
```

```pregunta
5 si d * d < n and veces[5] <= 3: El {d} divide a {n}. ¿Qué otro divisor sale gratis?
opciones: {sorted({n // d, n - d, 2 * d + 1})}
respuesta: {n // d}
comprobar: {[e for e in fin["encontrados"] if e * d == n][0]}
acierto: {d} × {dicha} = {n}. Los dos dividen a {n}: van de a pares.
fallo: {d} × {dicha} = {d * dicha}, y tiene que dar justo {n}.
```

```comparar
mide: pruebas
Hasta n, como este código: {veces[4]}
Solo hasta la raíz: {sum(k * k <= n for k in range(1, veces[4] + 1))}
```

## Entender

**Por qué van de a pares.** Si `d` divide a `n`, al dividir sale otro número entero, y ese también divide a `n`. Uno de los dos es chico y el otro, grande. En medio está la raíz: si los dos fueran mayores que ella, su producto se pasaría de `n`.

**Por qué alcanza con llegar a la raíz.** Todos los divisores que hay después son pareja de alguno de antes. Este código los busca igual, uno por uno, y encuentra lo que ya se podía saber.

**Cuánto cuesta.** Una prueba por cada número hasta `n`. Con 1 000 000 es un millón de pruebas. Hasta la raíz serían 1000.

```lineas
1: Define la función `divisores`, que recibe un número.
2: Prepara una lista vacía.
3: Repite las líneas de abajo una vez por cada número del 1 al `n`. En cada vuelta, `d` vale uno de ellos.
4: Pregunta si `d` divide exactamente a `n`.
5: Lo divide: lo añade a la lista.
6: Devuelve la lista completa.
```

```python-nuevo
`for` y `range`: Repiten un bloque con cada número de un tramo. `range(2, 6)` da 2, 3, 4 y 5: el final no entra. Por eso aquí se escribe `n + 1`.
```

## Cambiar

Suma los divisores de 28 sin contar el propio 28: 1 + 2 + 4 + 7 + 14 = 28. Un número que es la suma de los demás divisores se llama **perfecto**, y hay muy pocos. Haz que la función diga si un número lo es.

```cambiar
funcion: es_perfecto
pista: No hace falta guardar los divisores, solo ir sumándolos. Recorre hasta `n` sin incluirlo, y al final compara: `return suma == n` devuelve `True` o `False`.
casos: es_perfecto(28) = True; es_perfecto(6) = True; es_perfecto(12) = False; es_perfecto(496) = True; es_perfecto(1) = False
```

```inicio
def es_perfecto(n):
    suma = 0
    for d in range(1, n + 1):
        if n % d == 0:
            suma = suma + d
    return suma
```

```solucion
def es_perfecto(n):
    suma = 0
    for d in range(1, n):
        if n % d == 0:
            suma = suma + d
    return suma == n
```

Euclides ya estudiaba los números perfectos. Se conocen poco más de cincuenta, todos pares, y nadie sabe si existe alguno impar.

## Llevar al límite

En los dos últimos el fallo es muy distinto: uno contesta algo falso y el otro no llega a contestar.

```limite
divisores(1) = [1] | Correcto. El 1 solo se divide a sí mismo.
divisores(36) = [1, 2, 3, 4, 6, 9, 12, 18, 36] | Correcto. Son nueve, una cantidad impar, porque el 6 es pareja de sí mismo. Pasa con todos los cuadrados, y solo con ellos.
divisores(0) = [] | Falla. Dice que a 0 no lo divide nadie, y es justo al revés: lo dividen todos.
divisores(10000000) = LIMITE | Falla. Son diez millones de pruebas. Parando en la raíz serían 3162.
```

```arreglo
caso: divisores(0)
pista: Si no tienes ninguna planta, ¿con cuántas filas no sobra nada? ¿Cabe esa respuesta en una lista?
idea: Con cualquier número de filas: los divisores de 0 son infinitos. Una lista no puede tenerlos, así que la función se niega a contestar. Con un negativo, también.
prueba: divisores_segura(0) = ValueError; divisores_segura(-28) = ValueError; divisores_segura(28) = [1, 2, 4, 7, 14, 28]
```

```arreglado
divisores_segura
```

```arreglo
caso: divisores(10000000)
pista: En papel te bastaron 5 pruebas para 28. ¿Dónde apuntarías cada pareja para que la lista salga en orden?
idea: Se para en la raíz, y cada divisor apunta también a su pareja. Los chicos salen en orden y van al final de su lista. Sus parejas salen al revés, de mayor a menor, y por eso cada una se pone delante de las que ya había. Si las dos son el mismo número, solo se apunta una vez.
prueba: divisores_en_parejas(28) = [1, 2, 4, 7, 14, 28]; divisores_en_parejas(36) = [1, 2, 3, 4, 6, 9, 12, 18, 36]; len(divisores_en_parejas(10000000)) = 64
```

```arreglado
divisores_en_parejas
```

```python-nuevo
Unir listas con `+`: Pone una a continuación de la otra: `[14] + [28]` es `[14, 28]`.
`len()`: Dice cuántos elementos tiene una lista: `len([4, 2, 7])` es `3`.
```

**Ya sabes** repetir con `for` cuando el número de vueltas se conoce antes de empezar. Y una idea que vuelve al cerrar la etapa: si cada respuesta trae otra, basta con buscar la mitad fácil.

**Hoy** se eligen a propósito números con muchos divisores. Bootstrap, una librería con la que están hechas muchas páginas web, reparte la pantalla en 12 columnas: así salen justas 2, 3, 4 o 6 partes.

```datos
raiz(10000000) = 3162
```

## Variantes

Con `for` y hasta el final es la forma más directa. Compárala con otras dos: una enseña qué hace `for`, y la otra, qué no basta para ir deprisa.

### Lo mismo, con while

`for` se encarga de tres cosas que con `while` hay que escribir: empezar en 1, sumar 1 en cada vuelta y parar a tiempo.

```variante
funcion: divisores_con_while
tipo: Escrita de otra forma
mide: pruebas = 4; pruebas = 5
datos: 28; 1000
iguales: True
```

```predecir
pregunta: Con `for`, al terminar con 28, `d` vale 28. ¿Cuánto valdrá aquí?
respuesta: 29
comprobar: ultimo d divisores_con_while(28)
si 28: Con 28 todavía se cumple la condición. Se da esa vuelta, y al final `d` sube una vez más.
pista: El bucle termina cuando deja de cumplirse `d <= n`. ¿Cuál es el primer número que no la cumple?
explicacion: Tiene que pasarse para poder parar. Es el mismo trabajo, con dos líneas más y tres sitios donde equivocarse. Si olvidas `d = d + 1`, no termina nunca.
```

Por eso, si se sabe cuántas vueltas son, se usa `for`. Y si no se sabe, como en `factorizar`, `while`.

### Parar en la mitad

Si pones 28 plantas en 15 filas, a cada fila le tocan menos de 2. Más allá de la mitad no puede haber ningún divisor, salvo el propio número.

```variante
funcion: divisores_hasta_la_mitad
tipo: Otra idea
mide: pruebas = 4; pruebas = 4
datos: 28; 1000; 10000
iguales: n > 0
```

```predecir
pregunta: Con 1000, la oficial hace 1000 pruebas. ¿Cuántas hará esta?
respuesta: 500
comprobar: veces 4 divisores_hasta_la_mitad(1000)
pista: Prueba desde el 1 hasta la mitad de `n`, y el propio `n` lo añade sin probarlo.
explicacion: La mitad. Parando en la raíz, como en el arreglo, son 31.
```

Hacer la mitad parece mucho. Pero con un número diez veces mayor, las dos hacen diez veces más pruebas. La que para en la raíz, unas tres veces más: con 1 000 000 son 1000, contra 500 000 de esta.

### Cuál usar

| Si… | Usa |
|---|---|
| Quieres entender el método | `divisores` |
| El número puede ser 0 o negativo | `divisores_segura`, que se niega a contestar |
| El número es grande | `divisores_en_parejas` |
| No sabes de antemano cuántas vueltas harán falta | La forma de `divisores_con_while` |
| Quieres un poco menos de trabajo sin complicarte | `divisores_hasta_la_mitad` |
| Es para un programa tuyo | `divisors`, de `sympy`. Es lo que sigue, «En la práctica» |

```datos
raiz(1000) = 31
raiz(1000000) = 1000
1000000 // 2 = 500000
```

## En la práctica

Parar en la raíz es una gran mejora. Y todavía se puede ir más lejos: no probar nada.

### Lo que se usa

`divisors`, de [sympy](libreria/sympy).

```python
from sympy import divisors

divisors(28)
```

```salida
[1, 2, 4, 7, 14, 28]
```

```python-nuevo
`from sympy import divisors`: Trae solo esa función de la librería.
```

### Qué hace distinto

No busca los divisores: los **construye** con las piezas del número. 28 es 2 × 2 × 7. Un divisor puede no llevar ningún 2, llevar uno o llevar los dos, y el 7 puede estar o no:

| | Sin ningún 2 | Con un 2 | Con dos |
|---|---|---|---|
| **Sin el 7** | 1 | 2 | 4 |
| **Con el 7** | 7 | 14 | 28 |

Son 3 × 2 = 6, y ni una prueba. Lo único que cuesta es encontrar las piezas, y eso es la ficha anterior. Un 1 seguido de 30 ceros tiene 961 divisores, y salen al momento.

```datos
31 * 31 = 961
```

### Cuánto se gana

```ventaja
pregunta: Con un número de 6 cifras, ¿cuánto más rápida será `divisors`?
una: divisores(m)
otra: divisors(m)
crece: cifras
con: 2, 3, 4, 6
hasta: 7
importa: import random
importa: from sympy import divisors
prepara: m = random.randrange(10 ** (n - 1), 10**n)
da: 150 a 20000
al crecer: se dispara
explicacion: Con dos cifras gana la tuya, porque la librería se prepara para mucho más. Con seis, la tuya hace cientos de miles de pruebas, y a `divisors` le bastan las pocas que hacen falta para encontrar las piezas.
```

### Qué límites quita

```destinos
divisores(0) = [] → divisors(0) = [] | Sigue | Contesta lo mismo que la tuya, y tampoco avisa. Una librería no lo hace todo bien: si te puede llegar un 0, compruébalo tú antes.
divisores(10000000) = LIMITE → len(divisors(10000000)) = 64 | Desaparece | Es 2 × 5 repetido siete veces. Cada divisor lleva de 0 a 7 doses y de 0 a 7 cincos: 8 × 8.
```

### Una costumbre: devolver, y no solo enseñar

Esta función escribe los divisores en la pantalla. Parece que hace lo mismo que la tuya, hasta que quieres sumarlos:

```python
def enseñar_divisores(n):
    for d in range(1, n + 1):
        if n % d == 0:
            print(d)


sum(enseñar_divisores(6))
```

```salida
1
2
3
6
TypeError: 'NoneType' object is not iterable
```

Se ven, pero no los entrega. No hay `return`, así que devuelve `None`, que es «nada», y nada no se puede sumar. Es lo que dice el error. Con la tuya, la misma lista sirve para lo que haga falta:

```python
lista = divisores(28)
len(lista), sum(lista), sum(lista) == 2 * 28
```

```salida
(6, 56, True)
```

La última contesta si 28 es perfecto sin escribir otra función: como la suma incluye el propio 28, tiene que dar el doble.

```python-nuevo
`print()`: Escribe un valor en la pantalla. No lo entrega: para eso está `return`.
`sum()`: Suma los números de una lista: `sum([1, 2, 4])` es `7`.
```

### Cuándo escribir la tuya

Cuando no quieres la lista, sino algo sobre ella, y tienes muchos números. Para sumar los divisores no hace falta guardarlos: se para en la raíz y se suman de dos en dos. Es lo que pide el problema que cierra esta etapa.

## Resolver

Cuatro problemas, de menos a más, y al final una función con un fallo, para romperla. No hacen falta para seguir.

### Huertos de verdad distintos

Un huerto de 4 filas de 7 y otro de 7 filas de 4 son el mismo, girado. Con 28 plantas hay seis números de filas posibles, pero solo tres huertos distintos. Escribe `huertos`, que recibe cuántas plantas hay y devuelve cuántos huertos distintos salen.

```problema
clase: Usarlo
casos: huertos(28) = 3; huertos(36) = 5; huertos(12) = 3; huertos(97) = 1; huertos(1) = 1; huertos(1000000007) = 1
pista: Cuenta solo uno de cada pareja. ¿Hasta qué número de filas hay que mirar?
pista: Hasta la raíz, y ya sabes calcularla: `raiz(n)`. Recuerda que `range` no incluye el final.
```

```empieza
def huertos(n):
    cuantos = 0
    for filas in range(1, n + 1):
        if n % filas == 0:
            cuantos = cuantos + 1
    return cuantos
```

```resuelto
def huertos(n):
    cuantos = 0
    for filas in range(1, raiz(n) + 1):
        if n % filas == 0:
            cuantos = cuantos + 1
    return cuantos
```

Contar los divisores y dividir entre 2 casi funciona. Falla en los cuadrados: 36 tiene nueve divisores y cinco huertos, porque el de 6 por 6 girado es el mismo.

### El pasillo de las taquillas

Un pasillo tiene 100 taquillas cerradas, y pasan 100 personas. La primera las cambia todas: las abre. La segunda cambia las que van de 2 en 2: las cierra. La tercera, las que van de 3 en 3: abre las cerradas y cierra las abiertas. Y así hasta la última. ¿Cuáles quedan abiertas? Escribe `queda_abierta`, que recibe el número de una taquilla y contesta `True` o `False`.

```problema
clase: Darle la vuelta
casos: queda_abierta(1) = True; queda_abierta(2) = False; queda_abierta(36) = True; queda_abierta(28) = False; queda_abierta(100) = True; queda_abierta(99) = False
pista: Elige una, la 12. ¿Qué personas la tocan?
pista: Sus divisores: la 1, la 2, la 3, la 4, la 6 y la 12. Empieza cerrada, y cada persona la cambia. ¿Cuándo acaba abierta?
```

```empieza
def queda_abierta(taquilla):
    cambios = 0
    return False
```

```resuelto
def queda_abierta(taquilla):
    cambios = 0
    for persona in range(1, taquilla + 1):
        if taquilla % persona == 0:
            cambios = cambios + 1
    return cambios % 2 == 1
```

Queda abierta si la toca un número impar de personas. Y como los divisores van de a pares, eso solo pasa si alguno es pareja de sí mismo: en los cuadrados. Quedan abiertas la 1, la 4, la 9… hasta la 100. Son diez.

### Bolsas iguales

Tienes 48 chocolates y 36 caramelos, y quieres hacer bolsas iguales sin que sobre nada. ¿Cuántas bolsas puedes hacer? Hay varias respuestas. Escribe `bolsas`, que recibe los chocolates y los caramelos, y devuelve una lista con todas.

```problema
clase: Combinarlo
casos: bolsas(48, 36) = [1, 2, 3, 4, 6, 12]; bolsas(7, 5) = [1]; bolsas(20, 30) = [1, 2, 5, 10]; bolsas(36, 48) = [1, 2, 3, 4, 6, 12]
pista: El número de bolsas tiene que dividir a los chocolates, y también a los caramelos.
pista: Lo que divide a los dos divide también a su máximo común divisor. Y las dos cosas ya las tienes hechas.
```

```empieza
def bolsas(chocolates, caramelos):
    return divisores(chocolates)
```

```resuelto
def bolsas(chocolates, caramelos):
    return divisores(mcd(chocolates, caramelos))
```

Es la baldosa de Euclides otra vez. La más grande que cubre un suelo es el `mcd`, y las demás que sirven son sus divisores. Dos funciones hechas, y una línea para juntarlas.

### Números amigos

Los divisores de 220, sin contar el propio 220, suman 284. Y los de 284, sin contar el 284, suman 220. Dos números así se llaman **amigos**. Escribe `son_amigos`, que contesta `True` o `False`. Tienes empezada otra función que te hará falta dos veces.

```problema
clase: Combinarlo
casos: son_amigos(220, 284) = True; son_amigos(1184, 1210) = True; son_amigos(220, 220) = False; son_amigos(10, 8) = False; son_amigos(8, 10) = False; son_amigos(12, 16) = False; son_amigos(16, 12) = False
pista: Completa primero `suma_de_divisores`. Es casi `es_perfecto`, pero devuelve la suma.
pista: Hay que comprobar las dos direcciones. Los divisores de 10 suman 8, pero los de 8 suman 7: no son amigos.
```

```empieza
def son_amigos(a, b):
    return suma_de_divisores(a) == b


def suma_de_divisores(n):
    suma = 0
    return suma
```

```resuelto
def son_amigos(a, b):
    if suma_de_divisores(a) == b:
        return suma_de_divisores(b) == a
    else:
        return False


def suma_de_divisores(n):
    suma = 0
    for d in range(1, n):
        if n % d == 0:
            suma = suma + d
    return suma
```

Una función que hace una sola cosa se puede usar dos veces, y se prueba por separado. Con ella, un número perfecto es el que es amigo de sí mismo.

### Solo hasta la mitad

Ningún divisor pasa de la mitad, sin contar el propio número. Esta función lo aprovecha: pone el 1 y el número, y en medio solo busca hasta la mitad. La idea es buena. ¿Está bien escrita?

```rompe
casos: divisores(15) = [1, 3, 5, 15]; divisores(9) = [1, 3, 9]; divisores(7) = [1, 7]
vale: n > 0 | Es para números desde el 1.
rompe: 10
pista: ¿Qué tienen en común el 15, el 9 y el 7?
pista: `range(2, 5)` da 2, 3 y 4. ¿Para qué número importa el que se queda fuera?
```

```rota
def divisores(n):
    encontrados = [1]
    for d in range(2, n // 2):
        if n % d == 0:
            encontrados.append(d)
    encontrados.append(n)
    return encontrados
```

`range` no llega al último. Con 10 prueba el 2, el 3 y el 4, y el 5 se queda fuera. La mitad de un par siempre lo divide, y por eso fallan todos, menos el 2. Los tres casos eran impares.

De los impares solo falla el 1, que sale dos veces: como primero y como último.
