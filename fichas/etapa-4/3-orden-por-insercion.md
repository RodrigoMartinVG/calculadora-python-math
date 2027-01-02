# Orden por inserción
funcion: insercion
entradas: lista = [5, 2, 4, 6, 1, 3]
columnas: i, lista
resumen: Ordena como se ordenan las cartas en la mano: cada una va a su lugar.
aprendes: a poner una lista en orden, a decidir qué significa «orden» y a ver venir un método que se hace lento.
siguiente: Ordenar es preparar los datos una vez para preguntar muchas. Con las sumas se puede hacer lo mismo, y cuesta bastante menos.

## A mano

Te dan seis cartas: 5, 2, 4, 6, 1 y 3. Quieres ponerlas en orden.

Ir probando no es un plan. Seis cartas se pueden poner de 720 maneras, y solo una es la buena. Con una baraja de 52, el número de maneras tiene 68 cifras.

**Levántalas de una en una**, y ten siempre en orden las que ya están en la mano. Cada carta nueva **retrocede** hasta encontrar una que no sea mayor, y ahí se queda.

| Carta nueva | En la mano | Retrocede |
|---|---|---|
| 5 | 5 | |
| 2 | 2, 5 | 1 lugar |
| 4 | 2, 4, 5 | 1 lugar |
| 6 | 2, 4, 5, 6 | Nada |

Es lo que hace casi todo el mundo cuando juega, sin que nadie se lo haya enseñado.

**Ahora tú.** Sigue con el 1 y el 3. ¿Cuál de las dos retrocede más? Y en total, ¿cuántos pasos atrás han dado las seis?

```respuesta
El **1** retrocede 4 lugares, porque todas son mayores. El 3, tres: pasa por delante del 6, del 5 y del 4. En total son **9** pasos atrás: 1 + 1 + 0 + 4 + 3.
```

```datos
6 * 5 * 4 * 3 * 2 = 720
veces(6, "insercion([5, 2, 4, 6, 1, 3])") = 9
```

## Predecir

Aquí las cartas en la mano y las que faltan comparten la misma lista: la parte izquierda es la mano. Retroceder un lugar es intercambiarse con el número de al lado.

```partes
2: Trabajar con una copia
3-4: Levantar la carta siguiente
5-7: Retroceder mientras la de al lado sea mayor
8: Enseñar la mano
```

```predecir
pregunta: Con la lista `[4, 3, 2, 1]`, ¿cuántos intercambios se hacen?
respuesta: 6
comprobar: veces 6 insercion([4, 3, 2, 1])
si 3: Esas son las cartas que se mueven. El 2 y el 1 tienen que retroceder más de un lugar.
si 4: Una por carta sería si cada una retrocediera un solo lugar.
pista: El 3 retrocede 1 lugar. ¿Cuántos retrocede el 2, que tiene delante el 3 y el 4?
explicacion: El 3 retrocede 1 lugar, el 2 retrocede 2 y el 1 retrocede 3. En total, 1 + 2 + 3. Es el peor caso posible: cada número tiene que pasar por delante de todos los anteriores.
```

```repaso
pregunta: Al ordenar `{lista}` con `insercion`, ¿cuántos intercambios se hacen?
comprobar: veces 6 insercion({lista})
con: [2, 1, 3]; [3, 1, 2]; [5, 1, 4, 2]; [1, 2, 3, 4]; [4, 1, 2, 3]; [3, 3, 1]; [5, 4, 1, 2]
pista: Por cada número, cuenta cuántos de los que van antes que él son mayores.
explicacion: Uno por cada pareja que está al revés: cada número retrocede tantos lugares como mayores van antes que él. Si ya está en orden, ninguno.
```

## Ejecutar

Los números de la izquierda ya están ordenados. Cuando le toque a uno nuevo, toca la casilla en la que crees que va a quedar.

```frases
2: Se hace una copia, para no cambiar la lista que te dieron.
3 si len(lista) < 2: Con menos de dos números no hay nada que ordenar.
3 si veces[3] == 1: El primero, él solo, ya está ordenado. Se toma el segundo, el {lista[1]}.
3 si veces[3] == len(lista): No quedan números: el bucle termina.
3: Hasta la posición {i} está ordenado. Se toma el siguiente, el {lista[i + 1]}.
4: El {lista[i]} empieza en la posición {i}, y va a retroceder.
5 si j == 0: Llegó al principio: no puede retroceder más.
5 si type(lista[j - 1]) != type(lista[j]): Se compara un número con un texto: aquí falla.
5 si lista[j - 1] > lista[j]: A su izquierda está el {lista[j - 1]}, que es mayor que el {lista[j]}.
5: A su izquierda está el {lista[j - 1]}, que no es mayor que el {lista[j]}. Ya está en su lugar.
6: El {lista[j]} y el {lista[j - 1]} se intercambian.
7: Ahora está en la posición {j - 1}.
8: Todos están en su lugar.
fin si len(lista) < 2: Devuelve {lista}. No había nada que ordenar.
fin si type(lista[0]) is str: Devuelve {lista}. Es el orden de Python, y no el de un diccionario.
fin si veces[6] == 0: Devuelve {lista}. Ya venía en orden, y no se ha movido nadie.
fin: Devuelve {lista}. La mano está en orden, con {veces[6]} pasos atrás entre todas las cartas.
```

```pregunta
5 si j == i and i > 1: ¿En qué posición va a quedar el {lista[i]}?
opciones: {range(i + 1)}
respuesta: {sum(v <= lista[i] for v in lista[:i])}
comprobar: {luego(3)["j"]}
acierto si dicha == i: Se queda donde está. A su izquierda está el {lista[i - 1]}, que no es mayor.
acierto si dicha == 0: Es el más chico hasta ahora: retrocede hasta el principio.
acierto: Retrocede hasta tener a su izquierda el {lista[dicha - 1]}, que no es mayor.
fallo si dicha < sum(v <= lista[i] for v in lista[:i]): Ahí se pasaría de largo: el {lista[dicha]} no es mayor que el {lista[i]}.
fallo: Tiene que retroceder más: a su izquierda quedaría el {lista[dicha - 1]}, que es mayor.
```

## Entender

**Por qué la izquierda está siempre ordenada.** Al principio es un solo número, y uno solo está ordenado. Cada número nuevo retrocede hasta que a su izquierda no hay ninguno mayor. Los que deja a su derecha son todos mayores que él. Así que, con él dentro, la izquierda sigue ordenada.

**Cuánto cuesta.** Depende de cómo venga la lista. Si ya está en orden, nadie retrocede. Si está al revés, 100 números piden 4950 intercambios, y 1000 piden 499 500. Aquí está el problema: con diez veces más números, **cien veces más** trabajo.

```datos
veces(6, "insercion(list(range(100, 0, -1)))") = 4950
sum(range(1000)) = 499500
```

```lineas
1: Define la función `insercion`, que recibe una lista.
2: Hace una copia y trabaja con ella. La lista original no cambia.
3: Toma los números de uno en uno, desde el segundo.
4: `j` es la posición del número que está retrocediendo.
5: Repite mientras no esté al principio y el de su izquierda sea mayor.
6: Intercambia los dos números.
7: El número está ahora una posición más a la izquierda.
8: Devuelve la lista ordenada.
```

```python-nuevo
Intercambiar dos casillas: Es el `a, b = b, a` de Euclides. Sirve igual con dos casillas de una lista.
`list()`: Hace una lista nueva con los mismos elementos. Con `b = a` no se copia nada: serían dos nombres para la misma lista. Con un texto, da una lista con sus letras.
```

## Cambiar

Haz que ordene **de mayor a menor**.

```cambiar
funcion: de_mayor_a_menor
pista: Basta con cambiar un signo. ¿Con qué vecino tiene que dejar de intercambiarse?
casos: de_mayor_a_menor([5, 2, 4]) = [5, 4, 2]; de_mayor_a_menor([1, 2, 3]) = [3, 2, 1]; de_mayor_a_menor([2, 2]) = [2, 2]; de_mayor_a_menor([]) = []
```

```inicio
def de_mayor_a_menor(lista):
    lista = list(lista)
    for i in range(1, len(lista)):
        j = i
        while j > 0 and lista[j - 1] > lista[j]:
            lista[j - 1], lista[j] = lista[j], lista[j - 1]
            j = j - 1
    return lista
```

```solucion
def de_mayor_a_menor(lista):
    lista = list(lista)
    for i in range(1, len(lista)):
        j = i
        while j > 0 and lista[j - 1] < lista[j]:
            lista[j - 1], lista[j] = lista[j], lista[j - 1]
            j = j - 1
    return lista
```

Lo que significa «ordenado» está en una sola comparación. Si la cambias, ordenas por lo que quieras.

## Llevar al límite

```limite
insercion([]) = [] | Correcto. No hay nada que mover.
insercion([3, 3, 1]) = [1, 3, 3] | Correcto. Dos números iguales no se intercambian entre sí: conservan su orden.
insercion(list(range(1000, 0, -1))) = LIMITE | La página se detiene antes. Mil números al revés son 499 500 intercambios, y aquí se anota cada línea. En el laboratorio tarda menos de un segundo, pero con diez mil ya es para esperar.
insercion(["uva", "Zorro", "árbol"]) = ["Zorro", "uva", "árbol"] | Falla si querías el orden de un diccionario. Python compara las letras por su número: primero todas las mayúsculas, después las minúsculas, y al final las que llevan tilde.
```

```arreglo
caso: insercion(list(range(1000, 0, -1)))
pista: El 1 está en el último puesto y tiene que llegar al primero, de uno en uno. ¿Y si al principio los pasos fueran más largos?
idea: Primero se compara cada número con el que está 500 puestos antes. Después con el de 250, con el de 125… hasta 1. El código es el mismo, con `salto` donde ponía 1. Los que estaban muy lejos cruzan la lista en pocos pasos, y cuando toca ir de uno en uno ya casi no queda nada que mover. Lo publicó Donald Shell en 1959.
prueba: insercion_a_saltos(list(range(1000, 0, -1))) == list(range(1, 1001)) = True; insercion_a_saltos([5, 2, 4, 6, 1, 3]) = [1, 2, 3, 4, 5, 6]; insercion_a_saltos([]) = []
cuesta: Dos números iguales pueden cambiar de orden entre sí, porque uno salta por encima del otro.
```

```arreglado
insercion_a_saltos
```

```arreglo
caso: insercion(["uva", "Zorro", "árbol"])
pista: Las palabras se tienen que quedar como están. Pero ¿hay que comparar justo esas palabras?
idea: Se compara una clave: la misma palabra en minúsculas y sin tildes. La ñ se cambia por `n~`, porque ese signo va detrás de todas las letras, y así «ñu» queda después de «nube». Se ordenan parejas de clave y palabra, y al final la clave se tira.
prueba: insercion_alfabetica(["uva", "Zorro", "árbol"]) = ['árbol', 'uva', 'Zorro']; insercion_alfabetica(["ñu", "oca", "nube", "Nácar"]) = ['Nácar', 'nube', 'ñu', 'oca']; insercion_alfabetica([]) = []
cuesta: Son las reglas del español. En sueco, por ejemplo, la «ä» va detrás de la «z».
```

```arreglado
insercion_alfabetica
```

```python-nuevo
`.lower()`: El mismo texto, en minúsculas.
`.replace()`: El mismo texto con unas letras cambiadas por otras: `"pan".replace("a", "u")` es `"pun"`.
Comparar dos listas: Decide la primera casilla en la que son distintas. Por eso las parejas se ordenan por su clave.
```

Con los saltos largos, los mil números al revés se ordenan con 4700 intercambios en lugar de 499 500. No es lo mejor que se puede hacer: con listas enormes gana Mergesort (etapa 6), que parte de otra idea.

```datos
veces(8, "insercion_a_saltos(list(range(1000, 0, -1)))") = 4700
```

**Ya sabes** poner una lista en orden, y decidir en qué orden. La búsqueda de la ficha anterior, que pedía una lista ordenada, ya la puedes usar con cualquiera.

**Hoy** se usa la inserción dentro de otros métodos: con listas cortas es difícil ganarle. La usa Python por dentro, como verás en «En la práctica». Y bzip2, un programa para comprimir archivos que está en casi cualquier Linux, lleva dentro la de los saltos.

## Variantes

La oficial busca sitio a cada carta. Compárala con la que busca carta para cada sitio, y con otra que encuentra el sitio por mitades.

### Buscar cada vez la menor

Se busca la menor de todas las cartas y se pone la primera. De las que quedan, otra vez la menor, y va la segunda. Es `buscar_maximo` al revés, una vez por sitio.

```variante
funcion: seleccion
tipo: Otra idea
mide: preguntas = 5; preguntas = 6
datos: [5, 2, 4, 6, 1, 3]; [1, 2, 3, 4, 5, 6]; [6, 5, 4, 3, 2, 1]
iguales: True
```

```predecir
pregunta: Con `[1, 2, 3, 4, 5, 6]`, que ya está en orden, ¿cuántas preguntas hace?
respuesta: 15
comprobar: veces 6 seleccion([1, 2, 3, 4, 5, 6])
si 5: Esas son las de la oficial, que ve enseguida que cada una está en su sitio. Esta no tiene forma de saberlo.
si 0: Para saber que la primera es la menor hay que compararla con las demás.
pista: Para el primer sitio compara con las otras 5. Para el segundo, con las 4 que quedan. ¿Y después?
explicacion: 5 + 4 + 3 + 2 + 1. Hace siempre las mismas, venga como venga la lista.
```

En la última fila, cinco de las 20 preguntas de la oficial son solo para ver si la carta ya llegó al principio.

Esta mueve muy poco: un intercambio por sitio, como mucho. Conviene cuando mover sale caro y mirar es barato, como al ordenar cajas pesadas. En lo demás, la inserción aprovecha lo que ya viene en orden, y esta no.

### Encontrar el sitio por mitades

La mano está en orden. ¿Por qué retroceder de una en una, si ya sabes buscar en una lista ordenada?

```variante
funcion: insercion_a_mitades
tipo: Otra idea
mide: preguntas = 5; preguntas = 8
datos: [5, 2, 4, 6, 1, 3]; [1, 2, 3, 4, 5, 6]; [6, 5, 4, 3, 2, 1]
iguales: True
```

```predecir
pregunta: Con `[6, 5, 4, 3, 2, 1]`, la oficial hace 20 preguntas, 15 de ellas entre dos cartas. ¿Cuántas hace esta?
respuesta: 11
comprobar: veces 8 insercion_a_mitades([6, 5, 4, 3, 2, 1])
si 5: Una por carta no alcanza: con varias en la mano hay que partir más de una vez.
si 15: Así pregunta la oficial, a todas las de la mano. Al partir por la mitad, bastan unas pocas.
pista: Con una carta en la mano, 1 pregunta. Con dos o con tres, 2. Con cuatro o con cinco, 3. Súmalas.
explicacion: 1 + 2 + 2 + 3 + 3. Cuando la mano crece al doble, colocar una carta cuesta una pregunta más.
```

Con 1000 cartas son menos de 9000 preguntas, vengan como vengan. Pero hay truco. Para meter una carta en medio, `insert` tiene que apartar todas las de detrás. Ese trabajo no se ve en el código, y sigue creciendo cien veces cuando la lista crece diez.

```python-nuevo
`.insert()`: Mete un valor en una posición, y corre los de detrás: `mano.insert(0, 7)` pone un 7 el primero.
```

### Cuál usar

| Si… | Usa |
|---|---|
| Son pocos, o ya vienen casi en orden | `insercion` |
| Comparar es lento, y mover no | `insercion_a_mitades` |
| Mover es lento, y comparar no | `seleccion` |
| Son miles, y no puedes usar `sorted` | `insercion_a_saltos`, el arreglo de «Llevar al límite» |
| Son palabras en español | `insercion_alfabetica` |
| Es para un programa tuyo | `sorted`. Es lo que sigue, «En la práctica» |

## En la práctica

Nadie escribe su propio orden. Se usa el de Python, que es de los mejores que hay.

### Lo que se usa

`sorted`, que recibe una lista, un texto o un `range`, y da una lista nueva:

```python
palabras = ["estrella", "sol", "luna"]
sorted([5, 2, 4, 6, 1, 3]), sorted([5, 2, 4], reverse=True), sorted(palabras, key=len)
```

```salida
([1, 2, 3, 4, 5, 6], [5, 4, 2], ['sol', 'luna', 'estrella'])
```

Con `key` se le dice qué comparar. Es la clave de `insercion_alfabetica`, y aquí basta con escribir la función que la hace:

```python
def sin_tildes(palabra):
    clave = palabra.lower().replace("ñ", "n~")
    for cambio in ["áa", "ée", "íi", "óo", "úu", "üu"]:
        clave = clave.replace(cambio[0], cambio[1])
    return clave


sorted(["ñu", "uva", "Zorro", "árbol", "nube"], key=sin_tildes)
```

```salida
['árbol', 'nube', 'ñu', 'uva', 'Zorro']
```

```python-nuevo
`sorted()`: Una lista nueva y ordenada. La que recibe no cambia.
`reverse=True`: De mayor a menor.
`.sort()`: Ordena la lista misma, sin hacer otra. No devuelve nada.
```

### Qué hace distinto

Antes de ordenar, mira qué viene ya en orden. Recorre la lista buscando trozos que suban, y si uno baja, le da la vuelta. A los trozos cortos les va metiendo números con la inserción por mitades. Después junta los trozos de dos en dos, que es la idea de Mergesort.

Si la lista tiene menos de 64 elementos, no hay nada que juntar: lo hace todo la inserción.

### Cuánto se gana

```ventaja
pregunta: Con 1000 números revueltos, ¿cuánto más rápido será `sorted`?
una: insercion(lista)
otra: sorted(lista)
crece: números
con: 10, 100, 1000
hasta: 3000
importa: import random
prepara: lista = [random.randrange(1000000) for _ in range(n)]
da: 100 a 5000
al crecer: se dispara
explicacion: Cientos de veces, y con más números, más. Una parte es que `sorted` no está escrito en Python. Pero lo que hace que la ventaja crezca es el método: con diez veces más números, la tuya hace cien veces más comparaciones, y `sorted`, unas trece.
```

### Qué límites quita

```destinos
insercion(list(range(1000, 0, -1))) = LIMITE → sorted(range(1000, 0, -1))[:5] = [1, 2, 3, 4, 5] | Desaparece | Al revés es de lo que mejor se le da: la recorre una vez, ve que baja y le da la vuelta.
insercion(["uva", "Zorro", "árbol"]) = ["Zorro", "uva", "árbol"] → sorted(["uva", "Zorro", "árbol"]) = ['Zorro', 'uva', 'árbol'] | Sigue | Hay que darle la clave, como arriba. Qué va antes en tu idioma no lo sabe.
[3, 1, 2].sort() = None | Aparece | Ordena la lista, pero no la devuelve. Si escribes `lista = lista.sort()`, te quedas sin ella.
```

### Una costumbre: saber qué pasa con los empates

```python
def puntos(fila):
    return fila[1]


clase = [["Ana", 7], ["Bruno", 9], ["Carla", 7], ["Dani", 9]]
sorted(clase, key=puntos, reverse=True)
```

```salida
[['Bruno', 9], ['Dani', 9], ['Ana', 7], ['Carla', 7]]
```

Los empates salen por orden alfabético, y nadie lo ha pedido: es que ya venían así. Cuando dos empatan, `sorted` los deja como estaban. A un orden que hace eso se le llama **estable**.

Sirve para ordenar por dos cosas. Se ordena dos veces, y primero por la que menos importa: antes por el nombre, y después por los puntos.

`insercion` también es estable, porque solo intercambia si el de la izquierda es mayor. `insercion_a_saltos` no lo es. Si hay empates, conviene saber cuál tienes delante.

### Cuándo escribir la tuya

Para ordenar, nunca. Lo que haces tú es la clave: decidir qué va antes. Y te llevas otra cosa, que vale para cualquier programa: reconocer un bucle dentro de otro que da pasos cortos, y saber que se va a hacer lento cuando lleguen más datos.

## Resolver

Cuatro problemas, de menos a más, y al final una función con un fallo, para romperla. No hacen falta para seguir.

### De la más corta a la más larga

Vas a poner unas palabras en columna y quieres que formen una escalera. Escribe `por_largo`, que recibe una lista de palabras y devuelve otra, de la más corta a la más larga. Las que miden lo mismo se quedan en el orden en que estaban.

```problema
clase: Usarlo
casos: por_largo(["casa", "sol", "a", "mar"]) = ["a", "sol", "mar", "casa"]; por_largo(["tres", "dos", "uno"]) = ["dos", "uno", "tres"]; por_largo(["uno", "dos"]) = ["uno", "dos"]; por_largo(["bb", "a"]) = ["a", "bb"]; por_largo(["casa", "mesa", "pan", "a"]) = ["a", "pan", "casa", "mesa"]; por_largo([]) = []
pista: Todo el código vale menos una comparación. ¿Qué se compara ahora, y qué hay que comparar?
pista: `len(lista[j - 1]) > len(lista[j])`. Con `>` y no `>=`, las que empatan no se mueven.
```

```empieza
def por_largo(palabras):
    lista = list(palabras)
    for i in range(1, len(lista)):
        j = i
        while j > 0 and lista[j - 1] > lista[j]:
            lista[j - 1], lista[j] = lista[j], lista[j - 1]
            j = j - 1
    return lista
```

```resuelto
def por_largo(palabras):
    lista = list(palabras)
    for i in range(1, len(lista)):
        j = i
        while j > 0 and len(lista[j - 1]) > len(lista[j]):
            lista[j - 1], lista[j] = lista[j], lista[j - 1]
            j = j - 1
    return lista
```

Es `sorted(palabras, key=len)`, con una diferencia. Tu código mide las palabras en cada comparación. `sorted` mide cada una una sola vez, al empezar, y compara esas medidas.

### Las mismas letras

«Roma» y «amor» tienen las mismas letras, y «casa» y «caso», no. Escribe `son_anagramas`, que recibe dos palabras en minúsculas y devuelve `True` si una se puede escribir con las letras de la otra, usando todas.

```problema
clase: Usarlo
casos: son_anagramas("roma", "amor") = True; son_anagramas("roma", "mora") = True; son_anagramas("casa", "saca") = True; son_anagramas("casa", "caso") = False; son_anagramas("aab", "abb") = False; son_anagramas("sol", "sola") = False
pista: Este código solo ve las palabras escritas al revés. Lo que molesta es que las letras vengan en órdenes distintos.
pista: Ponlas en el mismo orden. `insercion("roma")` da `["a", "m", "o", "r"]`. ¿Qué da con «amor»?
```

```empieza
def son_anagramas(una, otra):
    return list(una) == list(reversed(otra))
```

```resuelto
def son_anagramas(una, otra):
    return insercion(una) == insercion(otra)
```

Ordenar no era lo que se pedía, pero deja las dos palabras en una forma que se puede comparar. Se usa mucho: cuando dos cosas son iguales salvo el orden, se ordenan y se mira si coinciden.

### ¿Cuánto desorden hay?

Pones tus películas en fila, de la que menos te gusta a la que más. Otra persona les pone nota, y apuntas sus notas en ese orden. Si opina como tú, van subiendo. Escribe `desorden`, que recibe las notas y devuelve cuántas **parejas** están al revés: una nota y, en cualquier sitio detrás, otra menor.

```problema
clase: Darle la vuelta
casos: desorden([1, 2, 3]) = 0; desorden([3, 2, 1]) = 3; desorden([2, 1]) = 1; desorden([5, 2, 4, 6, 1, 3]) = 9; desorden([1, 1]) = 0; desorden([]) = 0
pista: Este código solo cuenta las parejas que están una al lado de la otra. En `[3, 2, 1]`, el 3 y el 1 también están cambiados.
pista: Al ordenar por inserción, cada intercambio arregla una sola pareja. ¿Cuántos intercambios hacen falta?
```

```empieza
def desorden(lista):
    cuantas = 0
    for i in range(1, len(lista)):
        if lista[i - 1] > lista[i]:
            cuantas += 1
    return cuantas
```

```resuelto
def desorden(lista):
    lista = list(lista)
    cuantas = 0
    for i in range(1, len(lista)):
        j = i
        while j > 0 and lista[j - 1] > lista[j]:
            lista[j - 1], lista[j] = lista[j], lista[j - 1]
            cuantas += 1
            j = j - 1
    return cuantas
```

El trabajo de la inserción mide el desorden de la lista. Por eso es rápida con una lista casi ordenada, y lenta con una al revés. Los pasos atrás de las seis cartas del comienzo eran esto: 9.

```datos
veces(6, "insercion([5, 2, 4, 6, 1, 3])") = 9
```

### Los dos que más se parecen

En una tienda de pinturas, cada tono tiene un número. Escribe `mas_parecidos`, que recibe una lista con dos o más y devuelve otra con los dos más cercanos entre sí, el menor primero. Si hay varias parejas igual de cercanas, la de números más bajos.

```problema
clase: Combinarlo
casos: mas_parecidos([40, 12, 31, 18, 25]) = [12, 18]; mas_parecidos([1, 100, 50, 98]) = [98, 100]; mas_parecidos([5, 9, 5]) = [5, 5]; mas_parecidos([7, 3]) = [3, 7]; mas_parecidos([10, 1, 4]) = [1, 4]; mas_parecidos([20, 0, 8, 9]) = [8, 9]
pista: Comparar todos con todos funciona, y con 1000 tonos son casi 500 000 parejas. ¿Cuáles sobran si la lista está en orden?
pista: Todas menos las de vecinos. Ordena, y busca la menor diferencia entre uno y el anterior, recordando la mejor hasta ahora.
```

```empieza
def mas_parecidos(numeros):
    mejor = 1
    for i in range(2, len(numeros)):
        if numeros[i] - numeros[i - 1] < numeros[mejor] - numeros[mejor - 1]:
            mejor = i
    return [numeros[mejor - 1], numeros[mejor]]
```

```resuelto
def mas_parecidos(numeros):
    orden = insercion(numeros)
    mejor = 1
    for i in range(2, len(orden)):
        if orden[i] - orden[i - 1] < orden[mejor] - orden[mejor - 1]:
            mejor = i
    return [orden[mejor - 1], orden[mejor]]
```

Ordenar pone juntos los que se parecen, y después basta con mirar a los vecinos. El resto es la primera ficha: recordar la mejor pareja hasta ahora.

### Cada uno en su sitio

Esta función coloca cada número entre los anteriores, como la de la ficha. En los tres casos de abajo la lista sale ordenada.

```rompe
casos: insercion([1, 4, 2, 3]) = [1, 2, 3, 4]; insercion([0, 5, 5, 2]) = [0, 2, 5, 5]; insercion([7]) = [7]
rompe: [3, 1, 2]
pista: ¿Dónde está el más pequeño en los tres casos?
pista: El bucle sigue mientras `j` es mayor que 1. ¿A qué casilla no llega nunca un número?
```

```rota
def insercion(lista):
    lista = list(lista)
    for i in range(1, len(lista)):
        j = i
        while j > 1 and lista[j - 1] > lista[j]:
            lista[j - 1], lista[j] = lista[j], lista[j - 1]
            j = j - 1
    return lista
```

Ningún número llega a la primera casilla: el que estaba ahí se queda, sea cual sea. En los tres casos el más pequeño ya estaba el primero.

Para probar algo que ordena hacen falta listas desordenadas de varias maneras. La que está justo al revés es de las mejores, porque obliga a mover todos los números.
