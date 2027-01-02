# Particiones de un entero
funcion: particiones
entradas: n = 5, mayor = 5, vistos = {}
resumen: Cuenta de cuántas maneras se parte un grupo en trozos. Para saber si una pregunta es la misma que otra hacen falta dos números.
aprendes: a elegir qué se apunta, para que dos preguntas distintas no se confundan.
siguiente: Hasta aquí se cuentan todas las maneras. En la siguiente se busca la mejor, y se empieza por las cantidades chicas.

## A mano

Cinco personas van a cenar, y las mesas se pueden montar del tamaño que haga falta. **¿De cuántas maneras se pueden repartir?** No importa quién se sienta con quién, solo cuántas hay en cada mesa.

Escríbelas sin orden y al rato no sabrás si falta alguna. Hazlo con una pregunta cada vez, empezando por la mesa más grande que cabe:

- **¿Hay una mesa de 5?** Si la hay, ya están todas sentadas. Es una manera.
- Si no la hay, las mesas son de 4 o menos. **¿Hay una de 4?** Si la hay, queda una persona, y se sienta sola. Otra manera.
- Si no, son de 3 o menos. **¿Hay una de 3?** Entonces quedan 2 personas…

Con cada pregunta el problema se hace más chico, de una de estas dos formas: o queda menos gente, o las mesas tienen que ser más chicas.

| La mesa más grande es de… | Queda por sentar | Maneras |
|---|---|---|
| 5 | nadie | 1 |
| 4 | 1 persona | 1 |
| 3 | 2 personas | |
| 2 | 3 personas, en mesas de 2 o menos | |
| 1 | 4 personas, en mesas de 1 | |

**Ahora tú.** Rellena la tabla y suma. Fíjate en la cuarta fila: ¿por qué dice «de 2 o menos»? ¿Qué se contaría dos veces si no lo dijese?

```respuesta
Con 3 quedan 2 personas: juntas o separadas, **2** maneras. Con 2 quedan 3, en mesas de 2 o menos: 2 y 1, o las tres separadas, otras **2**. Con 1, solo **1**. En total, 1 + 1 + 2 + 2 + 1 = **7**.

Si no dijese «de 2 o menos», se contaría una mesa de 2 con otra de 3. Y esa ya salió en la fila de arriba, como una de 3 con otra de 2.
```

```datos
particiones(2, 3, {}) = 2
particiones(3, 2, {}) = 2
particiones(4, 1, {}) = 1
particiones(5, 5, {}) = 7
1 + 1 + 2 + 2 + 1 = 7
```

## Predecir

`n` es la gente que queda por sentar, y `mayor`, el tamaño de la mesa más grande que se puede poner. Cada llamada hace la pregunta de antes: ¿con una mesa de `mayor`, o sin ninguna?

```partes
2-3: No queda nadie: es una manera
4-5: Por aquí no se puede
6: ¿Está apuntado?
7: Con una mesa de ese tamaño
8: Sin ninguna, y solo con más chicas
9-10: Sumar, apuntarlo y contestar
```

```predecir
pregunta: Son 6 personas, y solo hay mesas de 2 y de 1. ¿Cuánto da `particiones(6, 2, {})`?
respuesta: 4
comprobar: da particiones(6, 2, {})
si 3: Falta una. También se puede no poner ninguna mesa de 2, y que todas cenen solas.
si 11: Esas son todas las de 6 personas, con mesas de cualquier tamaño. Aquí el tope es 2.
si 1: Con tres mesas de 2 caben todas. Pero también se pueden poner menos de 2 y más de 1.
si 2: Son dos tamaños, pero se pueden mezclar.
pista: Solo hay que decidir cuántas mesas de 2 se ponen. El resto se sienta de uno en uno.
explicacion: Tres mesas de 2, dos, una o ninguna.
```

```repaso
pregunta: ¿Cuánto da `particiones({n}, {mayor}, {vistos})`?
comprobar: da particiones({n}, {mayor}, {vistos})
con: 4, 3, {}; 6, 3, {}; 5, 2, {}; 3, 3, {}; 7, 2, {}; 8, 2, {}; 5, 4, {}
pista: Empieza por la mesa más grande: con una de ese tamaño, o sin ninguna. Escribe las que salen por cada lado.
explicacion: Las que llevan una mesa del tamaño más grande, y las que no llevan ninguna. Nunca hay una que esté en los dos grupos.
```

## Ejecutar

Este es el cuaderno. Cada columna es la gente que queda por sentar, y cada fila, la mesa más grande que se puede poner. La casilla de ahora mira a otras dos: hacia la izquierda, si pone una mesa, y hacia arriba, si no la pone.

```frases
2 si veces[2] == 1: La primera llamada reparte a {n} personas en mesas de {mayor} o menos.
2 si n == 0: Otra llamada: no queda nadie por sentar.
2 si n < 0: Otra llamada: se ha puesto una mesa más grande que la gente que quedaba.
2 si mayor == 0: Otra llamada: quedan {n} por sentar, y ninguna mesa que poner.
2 si n == 1: Otra llamada: 1 persona, en mesas de {mayor} o menos.
2: Otra llamada: {n} personas, en mesas de {mayor} o menos.
3: Todas están sentadas. Esto es una manera completa: cuenta 1.
4 si n < 0: Así no vale: sobran sitios.
4 si mayor == 0: Así no vale: se ha quedado gente de pie.
4: Queda gente, y quedan mesas. Se puede seguir.
5: Por aquí no hay ninguna manera. Devuelve 0.
6: Busca en el cuaderno la pareja {(n, mayor)}.
7: No está. Pone una mesa de {mayor}, y pregunta por los que quedan: {n} − {mayor}.
8: Con una mesa de {mayor} hay {con}. Ahora pregunta lo mismo, sin mesas de {mayor}.
9: Sin mesas de {mayor} hay {sin}. Suma {con} + {sin}, y lo apunta en {(n, mayor)}.
10 si veces[10] == veces[9]: Contesta con lo que acaba de apuntar: {vistos[n, mayor]}.
10: Ya estaba: {vistos[n, mayor]}. No hay nada que calcular.
fin si n == 0: Devuelve 1. Sin nadie hay una sola manera: no poner ninguna mesa.
fin si n < 0 or mayor == 0: Devuelve 0. Con esos datos no se puede repartir a nadie.
fin: Devuelve {vistos[n, mayor]}. De {vistos[n, mayor]} maneras se reparten, y ha calculado {len(vistos)} casillas.
```

```pregunta
2 si mayor == 0 and n > 0 and vistos == {}: Quedan {n} por sentar, y ninguna mesa que poner. ¿Cuántas maneras hay así?
opciones: {[0, 1]}
respuesta: {0}
comprobar: {0 if linea == 4 else 1}
acierto: Ninguna. Un reparto que deja gente de pie no es un reparto.
fallo: Una hay cuando no queda nadie: entonces el reparto está completo. Aquí se ha quedado gente de pie.

7 si mayor > 1 and n - mayor >= mayor: Pone una mesa de {mayor}. ¿Qué le queda por repartir?
opciones: {[f"{n - mayor} personas, en mesas de {mayor} o menos", f"{n - mayor} personas, en mesas de {mayor - 1} o menos", f"{n} personas, en mesas de {mayor - 1} o menos"]}
respuesta: {f"{n - mayor} personas, en mesas de {mayor} o menos"}
comprobar: {f"{n} personas, en mesas de {mayor} o menos"}
acierto: El tope no cambia: detrás puede ir otra mesa de {mayor}.
fallo si dicha[0] == str(n): Esa es la otra pregunta, la de no poner ninguna. Aquí se ha sentado gente.
fallo: Así no podría haber dos mesas de {mayor}, y sí puede haberlas.
```

Al terminar, busca las casillas que se han quedado vacías. Nadie ha preguntado por ellas. Después pon 6 personas, y 7. ¿Qué casillas se llenan que antes no?

## Entender

**Con ella o sin ella.** Coge un reparto cualquiera. O lleva alguna mesa del tamaño más grande, o no lleva ninguna. No hay más opciones, así que no falta ninguno. Y no puede pasar lo uno y lo otro, así que ninguno se cuenta dos veces. Con esa frase se cuentan muchísimas cosas.

**Qué se apunta.** En la escalera bastaba el peldaño. Aquí, ¿de cuántas maneras se sientan 3 personas? Depende: con mesas de hasta 3 son 3, y con mesas de 1, una sola. Son **dos preguntas distintas**, y tienen que ocupar dos sitios en el cuaderno. Por eso la clave es una pareja. La regla es esta: en la clave va todo lo que cambia la respuesta, y nada más.

**Cuánto se ahorra.** Cada casilla de la tabla se calcula una vez, como mucho, y para eso se hacen dos llamadas. Las que se harían sin apuntar crecen como la respuesta.

| Personas | Maneras | Llamadas sin apuntar | Apuntando |
|---|---|---|---|
| 5 | 7 | 47 | 31 |
| 10 | 42 | 345 | 111 |
| 20 | 627 | 6173 | 421 |
| 40 | 37 338 | 455 647 | 1641 |

Con 5 personas casi no se nota. Apuntar no sirve de nada hasta que las preguntas empiezan a repetirse, y se repiten más cuanto más grande es el problema.

**Partir un número.** Quita las mesas y queda una pregunta de números: ¿de cuántas maneras se escribe el 5 como una suma? 5, 4 + 1, 3 + 2, 3 + 1 + 1… Se llaman **particiones**. Parece un juego, y no hay una cuenta corta y sencilla que las dé. Con 100 son 190 569 292.

```datos
particiones(3, 3, {}) = 3
particiones(3, 1, {}) = 1
veces(2, "particiones(5, 5, {})") = 31
veces(2, "particiones(10, 10, {})") = 111
veces(2, "particiones(20, 20, {})") = 421
veces(2, "particiones(40, 40, {})") = 1641
particiones(10, 10, {}) = 42
particiones(20, 20, {}) = 627
particiones(40, 40, {}) = 37338
particiones(100, 100, {}) = 190569292
```

```lineas
1: Define `particiones`. Recibe la gente por sentar, la mesa más grande que se puede poner y el cuaderno.
2: ¿No queda nadie?
3: Entonces el reparto está completo. Es una manera.
4: ¿Se ha sentado a más gente de la que había, o no quedan mesas que poner?
5: Entonces por aquí no hay ninguna manera.
6: ¿No está apuntada esta pregunta, con su gente y su tope?
7: Pone una mesa del tamaño más grande. Queda menos gente, y el tope sigue igual.
8: No pone ninguna de ese tamaño. Queda la misma gente, y el tope baja uno.
9: Suma las dos respuestas y las apunta con la pareja como clave.
10: Devuelve lo apuntado, tanto si acaba de escribirse como si ya estaba.
```

```python-nuevo
`vistos[n, mayor]`: La clave es una pareja, y no un número. `(3, 2)` y `(2, 3)` son claves distintas. Una pareja así es una **tupla**: se parece a una lista, pero no se puede cambiar. Entre corchetes se escribe sin paréntesis; en la línea 6 hacen falta. Una lista no puede ser clave, porque si cambiase después, no habría manera de encontrarla.
```

## Cambiar

Es una cena de gala, y no puede haber dos mesas iguales. Escribe `distintas`, que cuenta de cuántas maneras se reparten sin repetir tamaño.

```cambiar
funcion: distintas
pista: Después de poner una mesa de `mayor`, ¿cuál es la más grande que se puede poner ahora?
casos: distintas(5, 5, {}) = 3; distintas(6, 6, {}) = 4; distintas(10, 10, {}) = 10; distintas(4, 1, {}) = 0; distintas(0, 0, {}) = 1; distintas(50, 50, {}) = 3658
```

```inicio
def distintas(n, mayor, vistos):
    if n == 0:
        return 1
    if n < 0 or mayor == 0:
        return 0
    if (n, mayor) not in vistos:
        con = distintas(n - mayor, mayor, vistos)
        sin = distintas(n, mayor - 1, vistos)
        vistos[n, mayor] = con + sin
    return vistos[n, mayor]
```

```solucion
def distintas(n, mayor, vistos):
    if n == 0:
        return 1
    if n < 0 or mayor == 0:
        return 0
    if (n, mayor) not in vistos:
        con = distintas(n - mayor, mayor - 1, vistos)
        sin = distintas(n, mayor - 1, vistos)
        vistos[n, mayor] = con + sin
    return vistos[n, mayor]
```

Un `- 1` de más, y es otro problema. Para 10 personas quedan 10 maneras de las 42. Y hay una sorpresa: son justo tantas como si solo hubiese mesas de tamaño **impar**. Pasa con cualquier número de personas. Lo demostró Euler. Con esta función y otra para las impares, lo puedes comprobar.

## Llevar al límite

```limite
particiones(0, 0, {}) = 1 | Correcto. Sin nadie hay una manera: no poner ninguna mesa.
particiones(5, 9, {}) = 7 | Correcto. Las mesas de más de 5 no caben, y por esos lados sale 0.
particiones(5, -1, {}) = RecursionError | Falla. Poner una mesa de −1 deja a una persona más por sentar, y así no se acaba.
particiones(600, 600, {}) = LIMITE | Falla. Tiene que calcular 180 300 casillas, y la página se detiene antes. Con mil personas no llegaría ni sin ese tope: habría más de mil llamadas esperando.
```

```arreglo
caso: particiones(5, -1, {})
pista: `mayor == 0` detiene justo en el 0. ¿Y si se empieza por debajo?
idea: Preguntar si queda **alguna** mesa, y no si quedan exactamente 0. Es cambiar `==` por `<=`.
prueba: particiones_comprobando(5, -1, {}) = 0; particiones_comprobando(5, 5, {}) = 7; particiones_comprobando(0, -1, {}) = 1
cuesta: Nada: un signo. Cuando algo baja hasta un tope, `<=` detiene también a quien se lo salta.
```

```arreglado
particiones_comprobando
```

```arreglo
caso: particiones(600, 600, {})
pista: Si las casillas se llenan en orden, ¿hace falta llamar a alguien? ¿Y hace falta guardar todas las filas?
idea: Empezar sin ninguna mesa, y añadir los tamaños de uno en uno. Con cada tamaño nuevo, las maneras de sentar a un grupo son las que ya había, sin él, más las de sentar a los que quedan al poner una mesa así. Con una sola fila basta: se va corrigiendo encima.
prueba: particiones_por_tamanos(600, 600) = 458004788008144308553622; particiones_por_tamanos(5, 5) = 7; particiones_por_tamanos(6, 2) = 4; particiones_por_tamanos(0, 0) = 1
cuesta: Rellena también las casillas por las que nadie iba a preguntar. Y hay que pensar el orden: primero los tamaños y dentro la gente. Al revés contaría 3 + 2 y 2 + 3 como dos maneras.
```

```arreglado
particiones_por_tamanos
```

**Ya sabes** decidir qué va en la clave: todo lo que cambia la respuesta, y nada más.

**Hoy** quien lleva una web grande tiene que decidir lo mismo cada vez que guarda una página para no hacerla de nuevo. ¿Es la misma si cambia el idioma? ¿Y si la pide otra persona? Si se deja algo fuera de la clave, alguien ve la página de otro. Pasó en la Navidad de 2015 en Steam, la tienda de videojuegos: por un error al guardar páginas, durante un rato hubo quien vio la cuenta de otras personas.

## Variantes

La oficial ya apunta. Aquí están la que no apunta, para ver qué cuenta en realidad, y una idea de hace casi trescientos años con la que hacen falta poquísimas sumas.

### Sin apuntar nada

Lo mismo, sin el cuaderno. Cada manera se encuentra una vez, de principio a fin.

```variante
funcion: particiones_sin_apuntar
tipo: Punto de partida
mide: llamadas = 2; llamadas = 2
datos: 5, 5, {}; 10, 10, {}; 20, 20, {}
iguales: 0 <= n <= 20 and mayor >= 0
```

```predecir
pregunta: Al repartir a 5 personas sin apuntar nada, ¿cuántas veces pasa por la línea 3, la de `return 1`?
respuesta: 7
comprobar: veces 3 particiones_sin_apuntar(5, 5)
si 1: Pasa una vez cada vez que consigue sentarlas a todas.
si 5: Eso son las personas. Cada vez que pasa por ahí ha terminado un reparto entero.
si 47: Esas son todas las llamadas. Muchas acaban en la línea 5, la de `return 0`.
pista: El resultado final solo se hace sumando ceros y unos. ¿Cuántos unos hacen falta?
explicacion: Un `return 1` por cada manera completa: 7. Todo lo demás es sumarlos.
```

Con 100 personas, el resultado se haría sumando unos: 190 millones. La oficial suma números que ya vienen sumados, y le basta con unas 10 000 llamadas.

```datos
round(veces(2, "particiones(100, 100, {})"), -3) = 10000
```

### La cuenta de Euler

Euler encontró en el siglo XVIII que cada número sale de unos pocos anteriores. Para las maneras de 6 personas se suman las de 5 y las de 4, y se restan las de 1. Los saltos hacia atrás son siempre los mismos: 1, 2, 5, 7, 12, 15… Dos se suman, dos se restan, y así.

```variante
funcion: particiones_de_euler
tipo: Otra idea
mide: llamadas = 2; sumas = 6 + 8
datos: 5, 5, {}; 20, 20, {}; 60, 60, {}
iguales: mayor >= n >= 0
```

```predecir
pregunta: Las maneras de 6, 5, 2 y 0 personas son 11, 7, 2 y 1. ¿Cuántas son las de 7?
respuesta: 15
comprobar: da particiones_de_euler(7)
si 21: Has sumado las cuatro. Los saltos de 5 y de 7 se restan.
si 18: Se suman las de 6 y las de 5. Las otras dos se restan.
si 16: Falta una resta, la del salto de 7: las de 0 personas.
si 17: Falta una resta, la del salto de 5: las de 2 personas.
pista: Desde 7, los saltos de 1 y de 2 llegan a 6 y a 5, y se suman. Los de 5 y de 7 llegan a 2 y a 0, y se restan.
explicacion: 11 + 7 − 2 − 1.
```

No se ve por qué es cierto, y al principio Euler tampoco sabía demostrarlo. Pero se puede comprobar contra la oficial, y es lo que hace la tabla de arriba. Con esta cuenta, y a mano, MacMahon llegó hasta 200 personas hace más de cien años: 3 972 999 029 388 maneras.

```datos
particiones(200, 200, {}) = 3972999029388
```

### Cuál usar

| Si… | Usa |
|---|---|
| Quieres entender qué se cuenta | `particiones` |
| Las mesas tienen un tope, y hay mucha gente | `particiones_por_tamanos`, un arreglo de «Llevar al límite» |
| No hay tope, y hay mucha gente | `particiones_de_euler` |
| No te fías de los datos | `particiones_comprobando`, el otro arreglo |
| Quieres ver lo que cuesta no apuntar | `particiones_sin_apuntar` |
| No puede haber dos iguales | `distintas`, la de «Cambiar» |
| Quieres la lista, y no cuántas son | `que_mesas`, un problema de «Resolver», o `partitions`. Es lo que sigue, «En la práctica» |

## En la práctica

Python no trae las particiones. SymPy, la librería de matemáticas exactas, sí.

### Lo que se usa

```python
from sympy import partition

partition(100)
```

```salida
190569292
```

Y si quieres verlas, y no solo saber cuántas son:

```python
from sympy.utilities.iterables import partitions

list(partitions(5))
```

```salida
[{5: 1}, {4: 1, 1: 1}, {3: 1, 2: 1}, {3: 1, 1: 2}, {2: 2, 1: 1}, {2: 1, 1: 3}, {1: 5}]
```

```python-nuevo
`from sympy import partition`: Cuántas maneras hay de partir un número. No recibe el tamaño máximo.
`partitions()`: Las da una a una. Cada una es un diccionario: la clave es el tamaño, y el valor, cuántas mesas hay de ese tamaño. `{2: 2, 1: 1}` son dos mesas de 2 y una de 1. Con `m=3` no pasan de tres mesas, y con `k=3`, no hay ninguna de más de 3.
```

### Qué hace distinto

`partition` usa la cuenta de Euler. Y cuando el número es muy grande, o está lejos de los que ya sabe, otra más moderna que da la respuesta casi de una vez, con decimales, y al final redondea: guarda tantos que el redondeo es seguro.

También tiene su cuaderno, y no lo tira al terminar. La segunda vez que le preguntas algo, contesta sin calcular.

### Cuánto se gana

```ventaja
pregunta: Con 80 personas, ¿cuánto más rápida será `partition`?
una: particiones(n, n, {})
otra: int(partition(n))
crece: personas
con: 10, 20, 40, 80
hasta: 150
importa: from sympy import partition
prepara: n = n
da: 20 a 20000
al crecer: se dispara
explicacion: Miles de veces, y crece. La tuya llena una tabla, y con el doble de personas tiene cuatro veces más casillas. SymPy hace pocas sumas, y además se acuerda de lo que le preguntaron antes.
```

### Qué límites quita

```destinos
particiones(600, 600, {}) = LIMITE → int(partition(600)) = 458004788008144308553622 | Desaparece | Con un millón de personas tarda menos de un segundo, y el número tiene más de mil cifras.
particiones(5, -1, {}) = RecursionError → int(partition(5)) = 7 | Desaparece | No pregunta por el tamaño de las mesas, así que no hay con qué equivocarse.
len(str(partition(1000000))) = 1108 | Aparece | El número tiene 1108 cifras. Contar los repartos se puede; escribirlos uno a uno, no podrá ningún ordenador.
```

### Una costumbre: ver si las preguntas se repiten

Un cuaderno solo sirve si se le pregunta dos veces lo mismo. Antes de ponerlo, cuenta:

```python
from collections import Counter

preguntas = Counter()

def maneras(n, mayor):
    preguntas[n, mayor] += 1
    if n == 0:
        return 1
    if n < 0 or mayor == 0:
        return 0
    return maneras(n - mayor, mayor) + maneras(n, mayor - 1)

maneras(20, 20)
[preguntas.total(), len(preguntas)]
```

```salida
[6173, 331]
```

```python-nuevo
`Counter()`: Un diccionario para contar. Si se le pregunta por algo que no ha visto, contesta 0, y por eso se le puede sumar sin haberlo creado antes.
`.total()`: La suma de todo lo que ha contado.
```

El primero son las llamadas, y el segundo, las preguntas distintas. Cuanto más lejos estén, más se gana apuntando. Con el factorial saldrían iguales: nunca pregunta dos veces lo mismo, y un cuaderno solo ocuparía sitio.

### Cuándo escribir la tuya

Cuando la pregunta no sea exactamente la de siempre: mesas con un tope, sin repetir, con un mínimo de gente. `partition` solo contesta a la suya, y a la tuya se le cambia un signo.

## Resolver

Cuatro problemas, de menos a más, y al final una función con un fallo, para romperla. No hacen falta para seguir.

### Cajas de botellas

Una bodega manda botellas en cajas, y las hay de todos los tamaños, de 1 a 6. Escribe `maneras_de_embalar`, que dice de cuántas maneras se puede preparar un pedido con todas las cajas llenas.

```problema
clase: Usarlo
casos: maneras_de_embalar(7) = 14; maneras_de_embalar(4) = 5; maneras_de_embalar(10) = 35; maneras_de_embalar(24) = 532; maneras_de_embalar(0) = 1; maneras_de_embalar(1) = 1
pista: Este código acierta con 4 botellas, y con 7 dice 15. ¿Qué manera está contando que no se puede?
pista: Una caja de 7. ¿Qué número de `particiones` pone el tope?
```

```empieza
def maneras_de_embalar(botellas):
    return particiones(botellas, botellas, {})
```

```resuelto
def maneras_de_embalar(botellas):
    return particiones(botellas, 6, {})
```

Son particiones con un tope, y el tope no depende del pedido. Reconocer un problema conocido debajo de otras palabras ahorra más trabajo que cualquier truco.

### Que nadie cene a solas

Otra vez las mesas, pero ahora no puede haber ninguna de una sola persona. Escribe `sin_nadie_solo`, que dice de cuántas maneras se puede repartir a un grupo. Hay una forma de hacerlo sin escribir otra función recursiva.

```problema
clase: Darle la vuelta
casos: sin_nadie_solo(5) = 2; sin_nadie_solo(4) = 2; sin_nadie_solo(6) = 4; sin_nadie_solo(10) = 12; sin_nadie_solo(1) = 0; sin_nadie_solo(0) = 1; sin_nadie_solo(50) = 30701
pista: Este código las cuenta todas. ¿Cuántas sobran? Son las que tienen, por lo menos, una mesa de 1.
pista: Coge una de las que sobran y levanta a alguien que cene a solas. Lo que queda es un reparto cualquiera de una persona menos. ¿Cuántos hay de esos?
```

```empieza
def sin_nadie_solo(gente):
    return particiones(gente, gente, {})
```

```resuelto
def sin_nadie_solo(gente):
    todas = particiones(gente, gente, {})
    con_alguien_solo = particiones(gente - 1, gente - 1, {})
    return todas - con_alguien_solo
```

A veces es más fácil contar lo que no quieres. Y funciona también con 0 personas: `particiones(-1, -1, {})` da 0, porque lo primero que se mira es si `n` es negativo.

### Qué mesas son

Para montar el comedor no basta con saber cuántas maneras hay: hay que verlas. Escribe `que_mesas`, que recibe la gente y la mesa más grande, y devuelve la lista de repartos. Cada uno, con las mesas de mayor a menor, y primero los que llevan la más grande.

```problema
clase: Combinarlo
casos: que_mesas(4, 2) = [[2, 2], [2, 1, 1], [1, 1, 1, 1]]; que_mesas(3, 3) = [[3], [2, 1], [1, 1, 1]]; que_mesas(0, 3) = [[]]; que_mesas(3, 0) = []; len(que_mesas(12, 12)) = 77
pista: Este código cuenta. Donde antes había un 1, porque estaban todas sentadas, ahora hace falta una lista con un reparto dentro. ¿Cuál? ¿Y donde había un 0?
pista: `[[]]` es un reparto sin mesas, y `[]`, ningún reparto. Como en las permutaciones, a cada reparto de los que quedan se le pone la mesa delante: `[mayor] + mesas`.
```

```empieza
def que_mesas(gente, mayor):
    if gente == 0:
        return 1
    if gente < 0 or mayor == 0:
        return 0
    con = que_mesas(gente - mayor, mayor)
    sin = que_mesas(gente, mayor - 1)
    return con + sin
```

```resuelto
def que_mesas(gente, mayor):
    if gente == 0:
        return [[]]
    if gente < 0 or mayor == 0:
        return []
    con = []
    for mesas in que_mesas(gente - mayor, mayor):
        con.append([mayor] + mesas)
    return con + que_mesas(gente, mayor - 1)
```

El programa es el mismo: donde se sumaban números, se juntan listas. El 1 se convierte en `[[]]`, y el 0, en `[]`. Aquí no se apunta nada, y tampoco ayudaría mucho: si hay que escribirlas todas, el trabajo es escribirlas.

### Esquinas cortadas

Una ciudad es una cuadrícula. Sales de la esquina de arriba a la izquierda, `(0, 0)`, y solo puedes ir hacia la derecha o hacia abajo. Algunas esquinas están cortadas. Escribe `caminos`, que recibe la fila y la columna a las que vas, la lista de las esquinas cortadas y un cuaderno, y dice de cuántas maneras se llega.

```problema
clase: Combinarlo
casos: caminos(2, 2, [], {}) = 6; caminos(2, 2, [(1, 1)], {}) = 2; caminos(3, 3, [(1, 1)], {}) = 8; caminos(3, 3, [(1, 2), (2, 0)], {}) = 7; caminos(1, 1, [(0, 1), (1, 0)], {}) = 0; caminos(0, 0, [], {}) = 1; caminos(0, 3, [(0, 1)], {}) = 0; caminos(20, 20, [], {}) = 137846528820
pista: Este código no mira si la esquina está cortada, y con 20 por 20 no termina. Son dos arreglos. En el primero, una esquina cortada es como salirse de la ciudad: ¿cuántos caminos llegan?
pista: `(fila, columna) in cortadas`. Para el segundo, el cuaderno: la clave es la esquina, `vistos[fila, columna]`. ¿Hace falta meter las cortadas en la clave? No, porque no cambian en todo el viaje.
```

```empieza
def caminos(fila, columna, cortadas, vistos):
    if fila < 0 or columna < 0:
        return 0
    if fila == 0 and columna == 0:
        return 1
    desde_arriba = caminos(fila - 1, columna, cortadas, vistos)
    desde_la_izquierda = caminos(fila, columna - 1, cortadas, vistos)
    return desde_arriba + desde_la_izquierda
```

```resuelto
def caminos(fila, columna, cortadas, vistos):
    if fila < 0 or columna < 0 or (fila, columna) in cortadas:
        return 0
    if fila == 0 and columna == 0:
        return 1
    if (fila, columna) not in vistos:
        desde_arriba = caminos(fila - 1, columna, cortadas, vistos)
        desde_la_izquierda = caminos(fila, columna - 1, cortadas, vistos)
        vistos[fila, columna] = desde_arriba + desde_la_izquierda
    return vistos[fila, columna]
```

Sin ninguna esquina cortada salen los números del triángulo de Pascal: allí cada uno también era la suma de dos vecinos. Con esquinas cortadas no hay ninguna cuenta que lo dé de golpe, y esto funciona igual.

### Tres repartos que salen bien

Quien escribió esta versión copió el cuaderno de Fibonacci tal cual. En los tres casos de abajo acierta.

```rompe
casos: particiones(3, 3, {}) = 3; particiones(3, 2, {}) = 2; particiones(5, 1, {}) = 1
vale: n >= 0 and mayor >= 0 and vistos == {} | La gente y la mesa más grande no pueden ser negativas, y el cuaderno tiene que estar vacío.
rompe: 4, 4, {}
pista: ¿Qué se apunta en el cuaderno, y con qué clave?
pista: Dos preguntas distintas pueden acabar en el mismo sitio. En los tres casos, eso no llega a pasar.
```

```rota
def particiones(n, mayor, vistos):
    if n == 0:
        return 1
    if n < 0 or mayor == 0:
        return 0
    if n not in vistos:
        con = particiones(n - mayor, mayor, vistos)
        sin = particiones(n, mayor - 1, vistos)
        vistos[n] = con + sin
    return vistos[n]
```

Solo apunta cuánta gente hay, y se olvida del tope. La segunda vez que se pregunta por el mismo grupo, con otro tope, contesta lo de la primera.

Es un fallo de los malos: no da ningún error, y las primeras veces acierta. Cuando algo recuerda, prueba dos preguntas que se parezcan mucho y no sean la misma. Y hazlas seguidas.
