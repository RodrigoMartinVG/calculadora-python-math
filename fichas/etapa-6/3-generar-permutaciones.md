# Generar permutaciones
funcion: permutaciones
entradas: lista = [1, 2, 3]
resumen: Hace la lista de todos los órdenes posibles. Prueba cada elemento el primero, y pide los órdenes de los demás.
aprendes: a recorrer todas las posibilidades sin olvidar ninguna y sin repetir.
siguiente: Aquí entraban todos, y se elegía el orden. En la siguiente el orden da igual, y se elige quién entra.

## A mano

Tienes tres recados y quieres hacerlos andando lo menos posible. Para elegir el camino más corto hay que mirar todos los órdenes. El factorial ya dijo que con 3 son 6. Pero no dijo **cuáles**.

Apúntalos según se te ocurran: 1 2 3, 3 1 2, 2 1 3… Con seis todavía sale. Con cuatro recados son 24, y así es casi seguro que repitas uno y olvides otro. Hace falta un sistema.

**Decide solo el primero.** Si el primero es el 1, quedan el 2 y el 3, y hay que escribir todos los órdenes de esos dos. Eso es el mismo problema, con un recado menos. Cuando acabes, haz lo mismo con el 2 delante, y después con el 3.

| Primero | Los demás | Salen |
|---|---|---|
| 1 | 2 3, 3 2 | 1 2 3, 1 3 2 |
| 2 | 1 3, 3 1 | 2 1 3, 2 3 1 |
| 3 | 1 2, 2 1 | 3 1 2, 3 2 1 |

Así no se escapa ninguno, porque todos empiezan por alguno de los tres. Y no se repite ninguno, porque los de una fila no empiezan igual que los de otra.

A cada uno de esos órdenes se le llama una **permutación**.

**Ahora tú**, con cuatro recados. Escribe solo los que empiezan por 1. ¿Cuántos son? ¿Y cuál es el último de los 24?

```respuesta
Son **6**, los órdenes de 2, 3 y 4 con el 1 delante: 1 2 3 4, 1 2 4 3, 1 3 2 4, 1 3 4 2, 1 4 2 3 y 1 4 3 2. El último de los 24 es **4 3 2 1**.
```

```datos
sum(orden[0] == 1 for orden in permutaciones([1, 2, 3, 4])) = 6
permutaciones([1, 2, 3, 4])[-1] == [4, 3, 2, 1] = True
```

## Predecir

`lista[:i]` es lo que hay antes de la posición `i`, y `lista[i + 1 :]`, lo que hay después. Juntas son la lista sin ese elemento.

```partes
2-3: Con uno solo, no hay nada que elegir
4: Todavía no se ha escrito ninguno
5-6: Cada uno, por turno, va el primero
7-8: Detrás, todos los órdenes de los demás
9: Entregarlos
```

```predecir
pregunta: Con tres recados, ¿cuántas veces se llama a `permutaciones` en total, contando la primera?
respuesta: 10
comprobar: veces 2 permutaciones([1, 2, 3])
si 6: Esas son las últimas, las que reciben un solo recado. Faltan las que llamaron a esas.
si 4: Esas son la primera y las tres que hace. Pero cada una de esas tres recibe dos recados, y también llama.
si 9: Casi: falta contar la primera.
si 3: Esas son las que hace la primera. Cada una hace otras dos.
si 16: Con un solo recado ya no se llama a nadie: es el caso base.
pista: La primera hace tres. Cada una de esas recibe dos recados. ¿Cuántas hace ella?
explicacion: 1 con los tres recados, 3 con dos y 6 con uno. Hay seis últimas porque hay seis órdenes.
```

```repaso
pregunta: ¿Cuántas veces se llama a `permutaciones` en `permutaciones({lista})`, contando la primera?
comprobar: veces 2 permutaciones({lista})
con: [8]; [4, 9]; [2, 7, 5]; [1, 2, 3, 4]; [6, 3]; [9, 1, 5, 7]; [5, 4, 3, 2, 1]
pista: Hazlo por pisos. La primera hace tantas llamadas como elementos tenga la lista. Cada una de esas, una menos.
explicacion: En cada piso se multiplica por los que quedan, hasta que queda uno solo, y se suman todos los pisos.
```

## Ejecutar

Cada caja es una llamada. En azul, lo que ya se decidió por el camino; en blanco, lo que falta por colocar. Las que están pegadas a la derecha ya no tienen nada que elegir, y son los órdenes completos.

Son muchos pasos. «Pasar por alto» se salta una rama entera.

```frases
2 si veces[2] == 1: La primera llamada recibe {lista}.
2 si len(lista) < 2: Otra llamada, con {lista}. Queda uno solo.
2: Otra llamada, con los que faltan por colocar: {lista}.
3 si len(lista) == 0: No hay nada que ordenar. Hay un orden, y está vacío.
3: Con uno solo hay un orden. Lo devuelve, y sigue la que la llamó.
4: Aquí se irán apuntando los órdenes de {lista}.
5 si todas == []: Hay que probar cada uno el primero. Empieza por el {lista[0]}.
5 si len(todas) == factorial(len(lista)): Ya han ido todos los primeros.
5: Ya están los que empiezan por {lista[i]}. Toca el siguiente.
6: Va primero el {lista[i]}. ¿Quiénes quedan?
7 si len(todas) == i * factorial(len(resto)): Pide todos los órdenes de {resto}, y espera.
7 si len(todas) == (i + 1) * factorial(len(resto)): No quedan más órdenes de {resto}.
7: Toma el siguiente orden de {resto}.
8: A {orden} le pone el {lista[i]} delante, y lo apunta.
9: Esta llamada ha terminado. Devuelve {todas}.
fin si len(lista) == 0: Devuelve 1 fila. Es el único orden, y no tiene nada dentro.
fin si len(lista) == 1: Devuelve 1 fila. Con uno solo hay un orden.
fin: Devuelve {len(todas)} filas. Son todos los órdenes de {lista}, sin repetir ninguno.
```

```pregunta
7 si veces[7] == 1 and len(resto) > 1: Pide los órdenes de {resto}. ¿Cuántos le van a devolver?
opciones: {range(1, factorial(len(resto)) + 2)}
respuesta: {factorial(len(resto))}
comprobar: {len(luego(9)["todas"])}
acierto si dicha == 2: Dos: uno, y el mismo dado la vuelta. No hace falta seguir la llamada para saberlo.
acierto: Es el factorial de {len(resto)}. No hace falta seguir la llamada para saberlo.
fallo si dicha < buena: Hay más. Cada uno de los {len(resto)} puede ir el primero.
fallo: Son menos. Es el factorial de {len(resto)}: cuántas maneras hay de ordenar esos.

8 si len(lista) == len(inicio["lista"]) and veces[8] > 4 and len(orden) > 1: Le han devuelto {orden}. ¿Qué número le pone delante?
opciones: {lista}
respuesta: {lista[i]}
comprobar: {todas[-1][0]}
acierto: El {dicha} es el que se apartó para que fuese el primero.
fallo: El {dicha} ya está en {orden}. Falta el que se apartó antes de preguntar.
```

Desde el último paso, toca el 4 en «Recados». El árbol gana una columna, y en la última hay más cajas que en todas las demás juntas. Con cinco volvería a pasar, y con seis.

## Entender

**Todo lo que puede pasar, en forma de árbol.** Cada decisión abre una rama por cada opción, y al final de cada rama hay una posibilidad completa. Recorrer el árbol entero es mirar todas las posibilidades. Muchísimos programas hacen esto por dentro: los que juegan al ajedrez, los que hacen horarios, los que buscan una ruta.

**La recursión recorre el árbol sola.** Baja por la primera rama hasta el final, vuelve un paso atrás, prueba la siguiente, y así. Nadie le ha dicho que vuelva atrás. Vuelve porque la llamada termina, y sigue la que esperaba, con su `lista` y su `i` tal como las dejó.

**Por qué salen todos.** La función promete dar todos los órdenes de lo que recibe. Si lo cumple con dos elementos, con tres también: cada orden de tres empieza por alguno, y detrás lleva un orden de los otros dos.

**Por qué son tantos.** Es el factorial, otra vez. Con 10 recados ya son 3 628 800 órdenes, y con 15, más de un billón. La lista crece tan deprisa que, desde 10, un ordenador mil veces más rápido solo te deja añadir dos recados más.

```datos
factorial(10) = 3628800
factorial(15) > 10**12 = True
factorial(12) / factorial(10) < 1000 < factorial(13) / factorial(10) = True
```

```lineas
1: Define `permutaciones`, que recibe una lista.
2: ¿Hay uno solo, o ninguno?
3: Entonces hay un único orden, que es la propia lista. Se devuelve dentro de otra, porque se promete una lista de órdenes.
4: Aquí se apuntan.
5: Por cada posición de la lista:
6: Los demás: lo que va antes de `i` y lo que va después.
7: Pide todos los órdenes de los demás, y los va tomando de uno en uno.
8: A cada uno le pone delante el elegido. `[lista[i]]` es una lista con un solo elemento, para poder sumarla.
9: Los devuelve todos.
```

```python-nuevo
`lista[1:]`: Ya salió en el juego de la vida. Es un trozo de la lista, desde la posición 1 hasta el final. `lista[:3]` es desde el principio hasta la 3, sin incluirla.
```

## Cambiar

Son cuatro recados, pero hoy solo te da tiempo a hacer dos. ¿Qué órdenes hay ahora? Escribe `ordenes_de`, que recibe la lista y cuántos se van a hacer.

```cambiar
funcion: ordenes_de
pista: Es lo que cambiaste en el factorial para contar los podios. ¿Cuándo ya no hay que elegir a nadie más?
casos: ordenes_de([1, 2, 3], 2) = [[1, 2], [1, 3], [2, 1], [2, 3], [3, 1], [3, 2]]; ordenes_de([1, 2, 3], 1) = [[1], [2], [3]]; ordenes_de([4, 5], 0) = [[]]; ordenes_de([7, 8], 2) = [[7, 8], [8, 7]]; len(ordenes_de([1, 2, 3, 4, 5, 6, 7, 8], 3)) = 336
```

```inicio
def ordenes_de(lista, cuantos):
    if len(lista) <= 1:
        return [lista]
    todas = []
    for i in range(len(lista)):
        resto = lista[:i] + lista[i + 1 :]
        for orden in ordenes_de(resto, cuantos):
            todas.append([lista[i]] + orden)
    return todas
```

```solucion
def ordenes_de(lista, cuantos):
    if cuantos == 0:
        return [[]]
    todas = []
    for i in range(len(lista)):
        resto = lista[:i] + lista[i + 1 :]
        for orden in ordenes_de(resto, cuantos - 1):
            todas.append([lista[i]] + orden)
    return todas
```

Con 8 y 3 salen 336: los podios de la carrera de 8 personas. Allí los contaste, y aquí están uno a uno.

El caso base devuelve `[[]]`, y no `[]`. No es lo mismo: `[[]]` es «hay una manera, y consiste en no hacer nada», y `[]`, «no hay ninguna manera». Con `[]` no saldría ningún orden, porque no habría a qué ponerle nada delante.

## Llevar al límite

```limite
permutaciones([]) = [[]] | Correcto. Es el factorial de 0: hay una sola manera de no hacer nada.
permutaciones([1, 1]) = [[1, 1], [1, 1]] | Falla, si los dos unos son la misma cosa. La función mira en qué posición está cada uno, y no cuánto vale.
permutaciones([1, 2, 3, 4, 5, 6, 7, 8, 9, 10])[0] = LIMITE | La página se detiene antes. En el laboratorio salen, pero son 3 628 800 listas, y tardan unos segundos. Con dos cosas más ya no caben en la memoria.
```

```arreglo
caso: permutaciones([1, 1])
pista: El segundo 1 abre una rama igual que la que ya abrió el primero. ¿Cómo se sabe que un número ya ha ido delante?
idea: Antes de abrir una rama, mirar si ese número está en lo que va antes de `i`. Si está, ya fue el primero, y se salta.
prueba: permutaciones_sin_repetir([1, 1]) = [[1, 1]]; permutaciones_sin_repetir([1, 1, 2]) = [[1, 1, 2], [1, 2, 1], [2, 1, 1]]; permutaciones_sin_repetir([1, 2]) = [[1, 2], [2, 1]]; permutaciones_sin_repetir([]) = [[]]
cuesta: Contar cada vez en lo que va antes. A cambio se ahorra ramas enteras: con seis unos, la oficial da 720 listas iguales, y esta, una.
```

```arreglado
permutaciones_sin_repetir
```

```arreglo
caso: permutaciones([1, 2, 3, 4, 5, 6, 7, 8, 9, 10])[0]
pista: Nadie va a mirar tres millones de listas. ¿Se puede ir directamente a la que hace el número un millón?
idea: Con 10 recados, cada comienzo tiene detrás 362 880 órdenes. El un millón, contando desde 0, es el 999 999. Al dividirlo entre 362 880 sale 2: desde 0, es la tercera rama. Con lo que sobra se hace igual, con un recado menos.
prueba: permutacion_numero(999999, [0, 1, 2, 3, 4, 5, 6, 7, 8, 9]) = [2, 7, 8, 3, 9, 1, 5, 4, 6, 0]; permutacion_numero(0, [1, 2, 3]) = [1, 2, 3]; permutacion_numero(5, [1, 2, 3]) = [3, 2, 1]
cuesta: Da una, y no todas. Pero con eso basta para sacar un orden al azar, o para repartirse el trabajo entre varios ordenadores.
```

```arreglado
permutacion_numero
```

**Ya sabes** recorrer todas las posibilidades de un problema, aunque se ramifiquen, sin perderte por el camino.

**Hoy**, si son pocas, se miran todas. Si son muchas, se recorta: en cuanto una rama ya no puede ser buena, se abandona sin llegar al final. Así elige su jugada Stockfish, uno de los mejores programas de ajedrez. Los programas de reparto no miran todos los órdenes de sus paquetes. Con 30 paquetes no les daría tiempo ni mirando un billón por segundo desde que se formó la Tierra.

```datos
factorial(9) = 362880
999999 // factorial(9) = 2
factorial(6) = 720
factorial(30) / 1e12 / (365.25 * 24 * 3600) > 4.6e9 = True
```

## Variantes

La oficial elige quién va primero. La primera variante saca a uno y mira dónde ponerlo. La segunda no hace ningún árbol: de cada orden saca el siguiente.

### Meterlo en todos los huecos

Se aparta el primero, se piden los órdenes de los demás, y en cada uno se mete el apartado en todos los huecos: delante, en medio y detrás.

```variante
funcion: permutaciones_insertando
tipo: Otra idea
mide: llamadas = 2; llamadas = 2
datos: [1, 2]; [1, 2, 3]; [1, 2, 3, 4]
iguales: len(lista) < 3
```

```predecir
pregunta: Con `[1, 2, 3, 4]`, la oficial hace 41 llamadas. ¿Cuántas hace esta?
respuesta: 4
comprobar: veces 2 permutaciones_insertando([1, 2, 3, 4])
si 24: Esos son los órdenes que salen. Aquí cada llamada hace una sola, y no una por elemento.
si 41: Mira la línea que se llama a sí misma. ¿Cuántas veces se ejecuta en cada llamada?
si 5: Con un solo elemento ya no llama a nadie.
pista: Cada llamada quita un elemento y llama una vez. ¿Con cuántos para?
explicacion: Con 4, con 3, con 2 y con 1. El trabajo está en los huecos.
```

Salen los mismos, pero **en otro orden**: con tres empieza por 1 2 3, 2 1 3, 2 3 1. Por eso en la tabla no coinciden. Si solo se van a contar o a mirar todos, da igual. Si se buscan los primeros, no.

Aquí no se pregunta dos veces lo mismo. La oficial, con cuatro, pide dos veces los órdenes de `[3, 4]`: una cuando ya ha puesto 1 y 2, y otra cuando ha puesto 2 y 1.

```datos
veces(2, "permutaciones([1, 2, 3, 4])") = 41
```

### Del último al siguiente

Un cuentakilómetros no recuerda por qué números ha pasado: del que tiene saca el siguiente. Aquí igual. Se busca desde la derecha el primero que se pueda hacer más grande cambiándolo por uno de los que lleva detrás, se cambia por el menor que sirva, y lo que queda detrás se pone de menor a mayor.

```variante
funcion: permutaciones_una_tras_otra
tipo: Para casos difíciles
mide: listas nuevas = 8; listas nuevas = 2 + 13
datos: [1, 2, 3]; [1, 1, 2]; [1, 1, 1, 1]
iguales: all(x < y for x, y in zip(lista, lista[1:]))
```

```predecir
pregunta: Con `[1, 1, 2]`, la oficial da 6 órdenes. ¿Cuántos da esta?
respuesta: 3
comprobar: veces 3+14 permutaciones_una_tras_otra([1, 1, 2])
si 6: La oficial cuenta dos veces cada uno, porque hay dos unos. Esta va de cada orden a otro mayor, y nunca vuelve al mismo.
si 2: Esos son los que añade. El primero, 1 1 2, ya estaba.
pista: Empieza en 1 1 2, y cada orden es mayor que el anterior, leído como un número. ¿Por cuáles pasa?
explicacion: 112, 121 y 211. Como cada uno es mayor que el anterior, no puede repetir.
```

Para encontrar el siguiente busca, desde el final, el primer número que sea menor que el que tiene detrás. Lo cambia por el que le sigue en tamaño, y pone lo demás de menor a mayor. Si no hay ninguno, la lista está del revés y ya se ha terminado. `while True` repite sin preguntar nada: de ahí solo se sale con el `return`.

Para sacar el siguiente solo hace falta el de ahora, así que se puede parar en cualquier momento y seguir otro día desde ahí. Es muy antigua: la describió Narayana, un matemático indio, en 1356. Hoy viene hecha en C++, con el nombre de `next_permutation`.

### Cuál usar

| Si… | Usa |
|---|---|
| Quieres entender el árbol | `permutaciones` |
| Hay cosas repetidas | `permutaciones_sin_repetir`, un arreglo de «Llevar al límite» |
| Solo quieres una, y sabes qué número hace | `permutacion_numero`, el otro |
| Solo quieres ordenar unas cuantas de ellas | `ordenes_de`, la de «Cambiar» |
| Da igual en qué orden salgan, y quieres pocas llamadas | `permutaciones_insertando` |
| Quieres poder parar y seguir otro día | `permutaciones_una_tras_otra` |
| Es para un programa tuyo | `permutations`, de `itertools`. Es lo que sigue, «En la práctica» |

## En la práctica

### Lo que se usa

`permutations`, que viene con Python, en `itertools`:

```python
from itertools import permutations

list(permutations([1, 2, 3], 2))
```

```salida
[(1, 2), (1, 3), (2, 1), (2, 3), (3, 1), (3, 2)]
```

El segundo dato es cuántos se eligen, como en tu `ordenes_de`. Si no se pone, todos.

```python-nuevo
`from itertools import permutations`: Va dando todos los órdenes, de uno en uno. Es un generador, como los de `yield`.
`(1, 2)`: Una **tupla**. Es como una lista que no se puede cambiar: ni añadir, ni quitar, ni sustituir.
```

### Qué hace distinto

No hace el árbol. Guarda las posiciones y va de cada orden al siguiente, parecido a la última variante. Pero mira **posiciones**, y no valores, así que con dos unos repite igual que la tuya.

Y no los guarda. Da uno, espera, y da otro. La lista solo existe si la pides con `list()`.

### Cuánto se gana

```ventaja
pregunta: Con 8 recados, ¿cuánto más rápida será `permutations`?
una: permutaciones(lista)
otra: list(map(list, permutations(lista)))
crece: recados
con: 4, 6, 8
hasta: 9
importa: from itertools import permutations
prepara: lista = list(range(n))
da: 3 a 60
al crecer: se detiene
explicacion: Unas cuantas veces, y sube despacio. Los órdenes son los mismos, 40 320, y las dos tienen que hacerlos todos. Lo que se ahorra es ir en Python, uno a uno. Cuando lo que crece es el número de respuestas, ninguna librería lo arregla.
```

### Qué límites quita

```destinos
permutaciones([1, 2, 3, 4, 5, 6, 7, 8, 9, 10])[0] = LIMITE → next(permutations([1, 2, 3, 4, 5, 6, 7, 8, 9, 10])) = (1, 2, 3, 4, 5, 6, 7, 8, 9, 10) | Desaparece | Empieza al momento, y no llena la memoria. Recorrerlos todos sigue costando: con 15 serían días.
permutaciones([1, 1]) = [[1, 1], [1, 1]] → list(permutations([1, 1])) = [(1, 1), (1, 1)] | Sigue | Tampoco mira los valores.
next(permutations([1, 2])) == [1, 2] = False | Aparece | Lo que da son tuplas, y una tupla nunca es igual que una lista, aunque tenga lo mismo dentro.
```

### Una costumbre: mirar de uno en uno, sin guardar

¿Qué número más grande se puede formar poniendo seguidos el 3, el 34 y el 9? Con textos es fácil: se pegan.

```python
from itertools import permutations

mejor = 0
for orden in permutations(["3", "34", "9"]):
    mejor = max(mejor, int("".join(orden)))
mejor
```

```salida
9343
```

```python-nuevo
`.join()`: Pega varios textos en uno. Delante va lo que se pone entre medias: `"".join(["3", "34"])` es `"334"`.
```

Solo hay dos cosas en la memoria: el orden que se está mirando y el mejor hasta ahora. Da igual que sean 6 o seis millones. Si se hiciese primero la lista y después se buscase el mayor, habría que guardarlos todos para usarlos una sola vez.

Antes de hacer una lista, pregúntate si la vas a recorrer más de una vez. Si no, sobra.

### Cuándo escribir la tuya

Cuando puedas **recortar**. `permutations` da todos los órdenes completos, y tú los miras cuando ya están hechos. Si con los dos primeros ya se sabe que un orden no sirve, tu función puede no abrir esa rama, y ahorrarse todo lo que cuelga de ella.

## Resolver

Cuatro problemas, de menos a más, y al final una función con un fallo, para romperla. No hacen falta para seguir.

### El camino más corto

Sales de casa, haces todos los recados y vuelves. `distancias` es una tabla: en la fila 2, columna 3, está lo que hay del sitio 2 al 3. El sitio 0 es tu casa. Escribe `ruta_mas_corta`, que devuelve cuánto se anda por el camino más corto.

El código ya mide un camino: el que hace los recados en el orden de la tabla.

```problema
clase: Usarlo
casos: ruta_mas_corta([[0, 4, 1, 6], [4, 0, 5, 2], [1, 5, 0, 3], [6, 2, 3, 0]]) = 10; ruta_mas_corta([[0, 3], [3, 0]]) = 6; ruta_mas_corta([[0, 2, 9], [1, 0, 6], [15, 7, 0]]) = 17; ruta_mas_corta([[0, 1, 9, 9, 1], [1, 0, 1, 9, 9], [9, 1, 0, 1, 9], [9, 9, 1, 0, 1], [1, 9, 9, 1, 0]]) = 5
pista: Mide un orden. Tienes que medir todos los de `recados`, y quedarte con el menor. ¿Quién te los da?
pista: Lo de medir va dentro de un `for orden in permutaciones(recados)`. Para el primero todavía no hay ninguno con el que comparar: empieza con `mejor = None`.
```

```empieza
def ruta_mas_corta(distancias):
    recados = list(range(1, len(distancias)))
    largo = 0
    donde = 0
    for sitio in recados + [0]:
        largo += distancias[donde][sitio]
        donde = sitio
    return largo
```

```resuelto
def ruta_mas_corta(distancias):
    recados = list(range(1, len(distancias)))
    mejor = None
    for orden in permutaciones(recados):
        largo = 0
        donde = 0
        for sitio in orden + [0]:
            largo += distancias[donde][sitio]
            donde = sitio
        if mejor is None or largo < mejor:
            mejor = largo
    return mejor
```

Se llama **el problema del viajante**, y nadie conoce una manera rápida de resolverlo siempre. Con 10 sitios esto va bien. Con 100, los programas de verdad se conforman con un camino bastante bueno, o usan trucos que tardaron décadas en encontrarse.

### Una mesa redonda

Tres personas se sientan en una mesa redonda. Si todas se mueven un sitio, cada una sigue teniendo a la misma persona a su derecha: es el mismo orden. Escribe `en_mesa_redonda`, que devuelve solo los órdenes distintos, con la primera persona de la lista siempre delante.

```problema
clase: Darle la vuelta
casos: en_mesa_redonda([1, 2, 3]) = [[1, 2, 3], [1, 3, 2]]; en_mesa_redonda([7]) = [[7]]; en_mesa_redonda([4, 5]) = [[4, 5]]; len(en_mesa_redonda([1, 2, 3, 4, 5])) = 24
pista: Este código da 6 órdenes con tres personas, y cada uno está tres veces, girado. Si siempre empiezas por la misma persona, ¿quién queda por colocar?
pista: Deja quieta a `personas[0]`, pide los órdenes de `personas[1:]` y ponla delante de cada uno.
```

```empieza
def en_mesa_redonda(personas):
    return permutaciones(personas)
```

```resuelto
def en_mesa_redonda(personas):
    ordenes = []
    for orden in permutaciones(personas[1:]):
        ordenes.append([personas[0]] + orden)
    return ordenes
```

En una mesa redonda no hay primer sitio. Cuando varias respuestas son la misma vista desde otro lado, se fija una cosa y se deja mover el resto. Con 5 personas quedan 24 en lugar de 120.

```datos
factorial(5) = 120
```

### Descifrar la clave

Apuntaste las cifras de una clave, pero no en qué orden van. Solo recuerdas que, leída como un número, se podía dividir entre 7 sin que sobrase nada. Escribe `claves_posibles`, que recibe las cifras y devuelve todos los números que cumplen eso, de menor a mayor y sin repetir.

```problema
clase: Combinarlo
casos: claves_posibles([1, 2, 3, 4]) = [3241, 4123, 4312]; claves_posibles([3, 5]) = [35]; claves_posibles([1, 1]) = []; claves_posibles([7, 7]) = [77]; claves_posibles([2, 1, 3, 3]) = [1323, 2331, 3213]
pista: Este código ya forma todos los números, con la idea de Horner: lo que lleva, por 10, y la cifra que toca. ¿Cuáles hay que apuntar?
pista: Los que dan resto 0 al dividir entre 7, y todavía no están en `claves`: `claves.count(numero) == 0`. Salen desordenados, y para eso ya tienes `sorted`.
```

```empieza
def claves_posibles(cifras):
    claves = []
    for orden in permutaciones(cifras):
        numero = 0
        for cifra in orden:
            numero = 10 * numero + cifra
        claves.append(numero)
    return claves
```

```resuelto
def claves_posibles(cifras):
    claves = []
    for orden in permutaciones(cifras):
        numero = 0
        for cifra in orden:
            numero = 10 * numero + cifra
        if numero % 7 == 0 and claves.count(numero) == 0:
            claves.append(numero)
    return sorted(claves)
```

De 24 claves quedan 3. No hizo falta ninguna idea brillante: se generan todas, se tiran las que no cumplen, y listo. Cuando las posibilidades son pocas, es la manera más segura de no equivocarse.

### Damas que no se atacan

En un tablero de ajedrez, la dama ataca en su fila, en su columna y en sus dos diagonales. ¿De cuántas maneras se pueden poner `n` damas en un tablero de `n` por `n` sin que ninguna ataque a otra? Escribe `damas`, que devuelve cuántas son.

Hay una por columna. Así que un orden dice en qué fila va cada una: `[2, 0, 3, 1]` es la primera en la fila 2, la segunda en la 0… Con eso ya no coinciden ni filas ni columnas. Faltan las diagonales.

```problema
clase: Combinarlo
casos: damas(4) = 2; damas(1) = 1; damas(2) = 0; damas(3) = 0; damas(5) = 10; damas(6) = 4; damas(7) = 40
pista: Este código cuenta todos los órdenes: sirve para torres, que no atacan en diagonal. Hay que contar solo los buenos. ¿Cómo se ve en los números que dos damas están en la misma diagonal?
pista: Están en la misma diagonal si se separan tantas filas como columnas: `abs(orden[i] - orden[j]) == j - i`. Mira todas las parejas, y si alguna se ataca, ese orden no cuenta.
```

```empieza
def damas(n):
    return len(permutaciones(list(range(n))))
```

```resuelto
def damas(n):
    buenas = 0
    for orden in permutaciones(list(range(n))):
        se_atacan = False
        for j in range(n):
            for i in range(j):
                if abs(orden[i] - orden[j]) == j - i:
                    se_atacan = True
        if not se_atacan:
            buenas += 1
    return buenas
```

Con 8 damas, el tablero de verdad, hay 92 maneras entre 40 320 órdenes. Aquí se ve bien qué es recortar: si las dos primeras ya se atacan, da igual dónde vayan las otras seis, y esta función las prueba todas de todas formas.

```datos
factorial(8) = 40320
```

### Tres listas que salen bien

Esta versión quita al elegido sin partir la lista en dos. En los tres casos de abajo acierta.

```rompe
casos: permutaciones([1, 2]) = [[1, 2], [2, 1]]; permutaciones([7]) = [[7]]; permutaciones([3, 1]) = [[3, 1], [1, 3]]
rompe: [1, 1]
pista: En los tres casos, ¿hay algún número que esté dos veces?
pista: Si el elegido es un 1, ¿cuántos unos se quedan fuera de `resto`?
```

```rota
def permutaciones(lista):
    if len(lista) <= 1:
        return [lista]
    todas = []
    for i in range(len(lista)):
        resto = []
        for x in lista:
            if x != lista[i]:
                resto.append(x)
        for orden in permutaciones(resto):
            todas.append([lista[i]] + orden)
    return todas
```

Con `[1, 1]` devuelve `[[1], [1]]`: ha perdido un elemento. Quitar uno y quitar todos los que se le parecen no es lo mismo, y solo se nota cuando hay repetidos.

Al probar una función que recibe una lista, prueba siempre tres: vacía, con uno y con repetidos.
