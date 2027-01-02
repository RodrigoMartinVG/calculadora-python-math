# Lista enlazada
con: Nodo, poner_en_orden, desenlazar
funcion: ordenar_enlazando
entradas: numeros = [12, 9, 17, 10, 15]
columnas: numero
observar: desenlazar(primero)
resumen: Ordena una lista de números colando cada uno en su sitio, sin mover a los que ya estaban.
aprendes: a encadenar datos para poder colar uno en medio sin tocar los demás.
siguiente: Aquí, para encontrar un sitio hay que recorrer la cadena desde el principio. En la próxima se encuentra una palabra entre un millón mirando en un solo sitio.

## A mano

En la sala de espera cada persona se sienta donde quiere. Solo tiene que recordar una cosa: **quién va detrás de ella**. En la puerta hay un cartel con quién es la primera.

| Cita | Detrás va la de las… |
|---|---|
| 9 | 12 |
| 12 | 17 |
| 17 | nadie |

Llega alguien con cita a las 10. No sabe dónde colarse, así que pregunta en orden:

1. En el cartel pone que la primera es la de las 9. La de las 9 va antes que ella. Sigue.
2. Detrás va la de las 12. Esa ya no va antes. **Su sitio está entre las dos.**
3. Apunta que detrás de ella va la de las 12.
4. La de las 9 cambia su papel: ahora detrás va la de las 10.

| Cita | Detrás va la de las… |
|---|---|
| 9 | **10** |
| 10 | **12** |
| 12 | 17 |
| 17 | nadie |

Nadie se ha levantado de su silla. Se han escrito dos papeles, y habrían sido dos también con mil personas en la sala. Lo que sí ha hecho falta es **preguntar** hasta dar con el sitio.

**Ahora tú.** Llega alguien con cita a las 8. ¿Qué papeles cambian?

```respuesta
El suyo, donde apunta que detrás va la de las 9, y **el cartel de la puerta**, que ahora dice que la primera es la de las 8. Nadie más escribe nada. El cartel solo cambia cuando quien llega va antes que todas.
```

```datos
ordenar_enlazando([9, 12, 17, 10]) == [9, 10, 12, 17] = True
ordenar_enlazando([9, 12, 17, 10, 8]) == [8, 9, 10, 12, 17] = True
```

## Predecir

Cada persona de la sala es un `Nodo`: guarda un valor y cuál es el nodo siguiente. Con saber quién es el primero, se llega a todos.

```partes
1-4: Un nodo: un valor, y quién va detrás
7-9: Buscar el sitio, recordando siempre el anterior
10: El nuevo, que ya apunta a quien va detrás
11-12: Si va delante de todos, es el nuevo primero
13-14: Si no, el anterior pasa a apuntar al nuevo
16-22: Recorrer la cadena y hacer una lista normal
24-28: Colar los números, de uno en uno
```

```predecir
pregunta: La cadena es 9 → 12 → 17 y llega el 10. ¿Qué número tiene `nodo` cuando se para el bucle de la línea 8?
respuesta: 12
comprobar: da min(n for n in [9, 12, 17] if n >= 10)
si 9: Ese es el de `antes`. El bucle se para en el primero que ya no va delante.
si 10: El 10 todavía no está en la cadena. Se crea en la línea 10.
si 17: Se para antes: basta con uno que no vaya delante.
pista: El bucle sigue mientras `nodo.valor < 10`. ¿Con cuál deja de ser verdad?
explicacion: `antes` tiene el 9 y `nodo`, el 12. El sitio es el que hay entre los dos.
```

```predecir
pregunta: Los números del 1 al 100 llegan **ya en orden**. ¿Cuántas veces se hace la línea 9?
respuesta: 4950
comprobar: veces 9 ordenar_enlazando(list(range(1, 101)))
si 0: Eso sería si llegaran al revés: cada uno se pondría el primero, sin preguntar a nadie.
si 100: Cada número pasa por delante de todos los que ya están, y no solo de uno.
si 5000: Muy cerca. El primero no pasa por delante de nadie.
pista: El 2 pasa por delante de uno, el 3, de dos… y el 100, de 99. ¿Cuánto suman?
explicacion: 0 + 1 + 2 + … + 99 son 4950. Cada uno va el último, y para saberlo recorre la cadena entera. Que ya estén en orden es **lo peor** que puede pasar.
```

```repaso
pregunta: Estas citas llegan en este orden: `{numeros}`. Cada una se cuela en su sitio, preguntando desde el principio de la fila. ¿Por delante de cuántas pasa, sumando las de todas?
comprobar: veces 9 ordenar_enlazando({numeros})
con: [3, 1, 2]; [1, 3, 2]; [3, 2, 1]; [1, 2, 3, 4]; [4, 1, 2, 3]; [1, 4, 2, 3]; [2, 1, 4, 3]
pista: Para cada cita que llega, cuenta cuántas de las que ya están son anteriores a ella.
explicacion: Cada cita deja atrás a todas las que son anteriores a ella y ya habían llegado.
```

## Ejecutar

Cada caja es un nodo, y se queda donde la pusieron: en orden de llegada. Lo que cambia son las flechas.

```frases
25: La sala está vacía. No hay ni primero.
26 si veces[26] > len(numeros): Ya no llega nadie más.
26: Llega el {numeros[veces[26] - 1]}.
27: Va a buscar su sitio, empezando por el primero.
8 si nodo is None and antes is None: No hay nadie a quien preguntar.
8 si nodo is None: Detrás del {antes.valor} no hay nadie. El {valor} va al final.
8 si nodo.valor < valor: El {nodo.valor} va antes que el {valor}. Pregunta al siguiente.
8: El {nodo.valor} ya no va antes que el {valor}. El sitio es justo delante.
10 si nodo is None: El {valor} tiene su caja. No apunta a nadie.
10: El {valor} tiene su caja, y ya apunta al {nodo.valor}.
12: Nadie va delante del {valor}: ahora es el primero.
13: La flecha del {antes.valor} pasa a apuntar al {valor}. Nadie más cambia.
28: Sigue las flechas desde el primero, y apunta lo que encuentra.
fin si numeros == [12, 9, 17, 10, 15]: Devuelve {valor}. Las cajas siguen en el orden en que llegaron.
fin: Devuelve {valor}. Para colar {len(numeros)}, no se ha movido ninguno.
```

```pregunta
27 si veces[26] == len(numeros) and len(numeros) > 2 and min(numeros[:-1]) < numeros[-1]: Llega el último, el {numeros[-1]}. ¿Detrás de quién va?
opciones: {sorted(set(numeros[:-1]))}
respuesta: {max(n for n in numeros[:-1] if n < numeros[-1])}
comprobar: {luego(13)["antes"].valor}
acierto: Sí. Es el único que tiene que cambiar su flecha.
fallo si dicha >= numeros[-1]: El {dicha} no va antes que el {numeros[-1]}.
fallo: El {dicha} va antes, pero hay otro más cerca.
```

Escribe los números en orden y vuelve a ejecutarlo. Después, al revés. ¿En cuál se pregunta más?

## Entender

**Por qué no se mueve nadie.** En una lista normal, el orden es el sitio: el tercero es el que está en la casilla 2. Para colar a alguien ahí, los de detrás tienen que correrse. En una cadena el orden **no depende de dónde esté cada uno**, sino de a quién apunta. Cambiar a quién apunta no mueve a nadie.

**Por qué hay que recorrerla.** Es el precio. En una lista normal se puede ir directamente a la casilla 500. En una cadena no hay casillas: para llegar al quinientos hay que pasar por los 499 anteriores. Por eso aquí no sirve la búsqueda binaria.

**Por qué en ese orden.** Primero, el nuevo apunta al siguiente. Después, el anterior suelta el suyo y apunta al nuevo. Si se hace al revés, cuando el anterior suelta al siguiente **ya nadie sabe dónde está**, y se pierde el resto de la cadena.

**De dónde viene.** Las inventaron Allen Newell, Cliff Shaw y Herbert Simon hacia 1955. Querían un programa que demostrara teoremas, y no podían saber de antemano cuánto iba a crecer cada demostración. Con cadenas daba igual: siempre se puede enganchar otro trozo.

```lineas
1: Una clase nueva: una pieza de la cadena.
2: Se crea con un valor y con el nodo que irá detrás.
3: Lo que guarda.
4: El nodo siguiente. No es un número ni una posición: es el propio objeto. O `None`, si no hay.
6: Cuela un valor en una cadena que ya está en orden, y devuelve cuál es ahora el primero.
7: `nodo` recorre la cadena, y `antes` va siempre uno por detrás.
8: Mientras quede cadena y el de ahora vaya antes que el nuevo…
9: …avanzan los dos. `antes` se queda donde estaba `nodo`.
10: Crea el nodo nuevo. Su siguiente es donde se ha parado `nodo`.
11: ¿No se ha pasado por delante de nadie?
12: Entonces el nuevo es el primero.
13: El de antes apunta al nuevo.
14: El primero sigue siendo el que era.
16: Convierte una cadena en una lista normal.
17: La lista, vacía.
18: Se empieza por el primero.
19: Mientras haya nodo.
20: Apunta su valor.
21: Pasa al siguiente.
22: Devuelve la lista.
24: Define la función. Recibe los números en cualquier orden.
25: Una cadena vacía es no tener primero.
26: Recorre los números.
27: Cuela uno. Puede que el primero cambie, y por eso se guarda lo que devuelve.
28: Devuelve la cadena, convertida en una lista.
```

`nodo = nodo.siguiente` es a una cadena lo que `i = i + 1` a una lista. Lo vas a ver en todas partes.

```python-nuevo
`una = otra = None`: Pone lo mismo en las dos. Si es un objeto, las dos llevan al mismo. Hace falta en un problema.
```

## Cambiar

Alguien se cansa y se va. Escribe `sin_el`, que recibe los números y cuál se va, y devuelve los demás en orden. Si está repetido, se va uno solo. Si no está, no pasa nada.

```cambiar
funcion: sin_el
pista: El que va delante tiene que apuntar al que va detrás: `antes.siguiente = nodo.siguiente`. ¿Y si no hay nadie delante? ¿Y si no se ha encontrado?
casos: sin_el([12, 9, 17], 12) = [9, 17]; sin_el([12, 9, 17], 9) = [12, 17]; sin_el([12, 9, 17], 17) = [9, 12]; sin_el([12, 9], 5) = [9, 12]; sin_el([5, 5], 5) = [5]; sin_el([], 3) = []
```

```inicio
def sin_el(numeros, cual):
    primero = None
    for numero in numeros:
        primero = poner_en_orden(primero, numero)
    antes, nodo = None, primero
    while nodo is not None and nodo.valor != cual:
        antes, nodo = nodo, nodo.siguiente
    # aquí, nodo es el que se va
    return desenlazar(primero)
```

```solucion
def sin_el(numeros, cual):
    primero = None
    for numero in numeros:
        primero = poner_en_orden(primero, numero)
    antes, nodo = None, primero
    while nodo is not None and nodo.valor != cual:
        antes, nodo = nodo, nodo.siguiente
    if nodo is None:
        return desenlazar(primero)
    if antes is None:
        primero = nodo.siguiente
    else:
        antes.siguiente = nodo.siguiente
    return desenlazar(primero)
```

Al que se va no hay que borrarlo. En cuanto nadie apunta a él, no se le encuentra, y Python recoge su sitio.

```python-nuevo
`.remove()`: Lo mismo en una lista normal: quita el primero que sea igual a lo que se le da. Los de detrás se corren un sitio, y si no está, da un error.
```

## Llevar al límite

```limite
ordenar_enlazando([]) = [] | Correcto. Una cadena sin primero es una cadena vacía.
ordenar_enlazando([5, 3, 5]) = [3, 5, 5] | Correcto. Los repetidos no se pierden: el segundo 5 se pone delante del primero.
ordenar_enlazando(list(range(3000, 0, -1))) == list(range(1, 3001)) = True | Correcto, y enseguida. Llegan al revés: cada uno se pone el primero sin preguntar a nadie.
ordenar_enlazando(list(range(3000))) = LIMITE | Falla. Los mismos números, ya en orden. Cada uno recorre la cadena entera para ponerse el último: más de cuatro millones de pasos.
```

```arreglo
caso: ordenar_enlazando(list(range(3000)))
pista: Si el que acaba de entrar es el 1500 y ahora llega el 1501, ¿hace falta volver a empezar por el 0?
idea: Dejar un dedo en el último que entró. Si el nuevo va detrás de él, se busca desde ahí. Si va delante, se vuelve al principio.
prueba: ordenar_con_dedo(list(range(3000))) == list(range(3000)) = True; ordenar_con_dedo([12, 9, 17, 10, 15]) = [9, 10, 12, 15, 17]; ordenar_con_dedo([]) = []
cuesta: Si llegan en cualquier orden ayuda poco: aún recorre dos de cada tres.
```

```arreglado
ordenar_con_dedo
```

**Ya sabes** guardar un orden sin que dependa del sitio de cada cosa.

**Hoy** una memoria USB guarda así tus archivos. Una foto va repartida en trozos por donde haya hueco, y una tabla dice qué trozo va detrás de cada uno. Por eso no hay que sacarla mientras se copia: puede quedar una flecha a medias, y el resto de la foto sigue ahí, pero nadie sabe dónde.

## Variantes

La primera quita un `if`. La segunda no usa ningún objeto.

### Con un nodo de mentira

El caso raro es ir delante de todos, porque entonces no hay `antes`. ¿Y si siempre lo hubiera? Se pone al principio un nodo que no es de nadie.

```variante
funcion: ordenar_con_nodo_falso
tipo: Escrita de otra forma
mide: preguntas = 8; preguntas = 5
datos: [12, 9, 17, 10, 15]; [1, 2, 3, 4, 5, 6]; [6, 5, 4, 3, 2, 1]
iguales: True
```

```predecir
pregunta: Con cinco números, ¿cuántos nodos crea esta?
respuesta: 6
comprobar: veces 2+7 ordenar_con_nodo_falso([12, 9, 17, 10, 15])
si 5: Esos son los de los números. ¿Y el de la línea 2?
si 10: Uno por cada número, y uno solo más.
pista: Mira cuántas veces se hace la línea 2 y cuántas la 7.
explicacion: Uno por número y el de mentira, que se crea una sola vez. Al final se devuelve lo que hay detrás de él.
```

Recorre lo mismo, y hay un caso menos que pensar y que probar. **Si algo es una excepción, a veces se puede hacer que deje de serlo.** La fila de ceros que ponías de más en las tablas de la etapa 7 es la misma idea.

### Con posiciones

Una flecha puede ser un número: en qué posición de la lista está el siguiente. Así bastan dos listas, la de los números y la de las flechas.

```variante
funcion: ordenar_con_posiciones
tipo: Otra idea
mide: preguntas = 8; preguntas = 6
datos: [12, 9, 17, 10, 15]; [1, 2, 3, 4, 5, 6]; [6, 5, 4, 3, 2, 1]
iguales: True
```

```predecir
pregunta: Con `[12, 9, 17, 10, 15]`, ¿cuánto vale `primero` al terminar?
respuesta: 1
comprobar: ultimo primero ordenar_con_posiciones([12, 9, 17, 10, 15])
si 9: El 9 es el número. ¿En qué posición de la lista está?
si 0: En la posición 0 está el 12, que fue el primero en llegar.
si 2: Las posiciones empiezan a contar por el 0.
pista: `primero` no es un número de la lista, sino una posición. ¿Dónde está el menor?
explicacion: El menor es el 9, y está en la posición 1. A partir de ahí, `siguiente` lleva al 3, al 0, al 4 y al 2.
```

La lista de números no cambia nunca. Es como funciona la memoria USB, y como se hacía en los primeros lenguajes, que solo tenían números y listas.

### Cuál usar

| Si… | Usa |
|---|---|
| Quieres verlo claro | `ordenar_enlazando` |
| Vas a escribir una cadena tú | `ordenar_con_nodo_falso`: menos casos, menos fallos |
| Los datos ya están en una lista que no se puede tocar | `ordenar_con_posiciones` |
| Llegan casi en orden | `ordenar_con_dedo`, el arreglo de «Llevar al límite» |
| Solo quieres ordenar | `sorted`, siempre |

## En la práctica

Si lo que quieres es tener una lista siempre en orden, en Python se usa una lista normal.

### Lo que se usa

```python
from bisect import insort


def con_insort(numeros):
    orden = []
    for numero in numeros:
        insort(orden, numero)
    return orden


con_insort([12, 9, 17, 10, 15])
```

```salida
[9, 10, 12, 15, 17]
```

```python-nuevo
`insort()`: Mete un dato en una lista que ya está en orden, en el sitio que le toca.
```

### Qué hace distinto

Todo lo contrario que tú. **Encuentra** el sitio enseguida, porque una lista normal permite la búsqueda binaria. Y después **mueve** a todos los de detrás. Tú buscas despacio y no mueves nada; `insort` busca deprisa y lo mueve todo.

### Cuánto se gana

```ventaja
pregunta: Con 800 números en cualquier orden, ¿cuánto más rápido será `insort`?
una: ordenar_enlazando(numeros)
otra: con_insort(numeros)
crece: números
con: 5, 100, 800
hasta: 900
importa: import random
importa: from bisect import insort
importa: def con_insort(numeros):
importa:     orden = []
importa:     for numero in numeros:
importa:         insort(orden, numero)
importa:     return orden
prepara: numeros = random.sample(range(10 * n), n)
da: 10 a 200
al crecer: se dispara
explicacion: Decenas de veces, y cada vez más, **aunque mueva doscientos números cada vez**. Moverlos es copiar un trozo de memoria de golpe. Recorrer una cadena es ir saltando de un objeto a otro, y hacerlo en Python.
```

Es la lección de esta ficha: que algo haga menos cosas no quiere decir que tarde menos. **Hay que medirlo.**

Aquí no se puede pasar de 900. Cuando una cadena ya no hace falta, Python suelta el primer nodo; ese suelta al que apuntaba, y así, todos a medias hasta el último. En un navegador no hay sitio para miles.

### Qué límites quita

```destinos
ordenar_enlazando(list(range(3000))) = LIMITE → con_insort(list(range(3000))) == list(range(3000)) = True | Desaparece | Buscar el sitio cuesta doce preguntas como mucho, y al final no hay nadie a quien mover.
insort([5, 1, 2], 4) = None | Aparece | Da por hecho que la lista ya está en orden. Si no lo está, lo mete donde no es y **no avisa**.
```

### Una costumbre: guardar antes de soltar

El fallo más corriente con una cadena es cambiar una flecha cuando todavía hacía falta la de antes:

```python
from algoritmos import Nodo

primero = Nodo(9, Nodo(12, None))
nuevo = Nodo(10, None)

primero.siguiente = nuevo
nuevo.siguiente = primero.siguiente
print(nuevo.siguiente is nuevo)
```

```salida
True
```

```python-nuevo
`is`: Con objetos, pregunta si dos nombres llevan **al mismo**, y no a dos que se parecen.
```

El 10 se apunta a sí mismo, y el 12 se ha perdido. Las dos líneas estaban bien; el orden, no. Antes de escribir encima de algo, pregúntate **si aún lo vas a necesitar**. Vale también fuera de las cadenas: un programa bien hecho, al guardar tu trabajo, escribe primero el archivo nuevo, y solo cuando está entero quita el viejo.

### Cuándo escribir la tuya

Para ordenar, nunca. Una cadena gana cuando **ya tienes el nodo en la mano** y no hay que buscarlo. Es lo que hace `lru_cache`, el que recordaba resultados en la etapa 7: un diccionario le dice dónde está cada uno, y una cadena, cuál lleva más tiempo sin usarse. Cada vez que se usa uno, lo desengancha y lo engancha al final, sin mover a los demás. Para eso, allí cada nodo sabe también quién va delante de él.

## Resolver

Cuatro problemas, de menos a más, y al final una función con un fallo, para romperla. No hacen falta para seguir.

Todos empiezan montando una cadena, que ya está escrita: engancha los valores de atrás hacia delante, cada uno delante del anterior.

### Todos al revés

Escribe `dar_la_vuelta`, que recibe unos valores, los encadena y hace que cada flecha apunte hacia el otro lado. Sin crear nodos nuevos: solo cambian las flechas.

```problema
clase: Usarlo
casos: dar_la_vuelta([1, 2, 3]) = [3, 2, 1]; dar_la_vuelta(["a", "b"]) = ["b", "a"]; dar_la_vuelta([7]) = [7]; dar_la_vuelta([]) = []; dar_la_vuelta([5, 5, 1, 8]) = [8, 1, 5, 5]
pista: Este código solo devuelve el primero. En cuanto su flecha apunta hacia atrás, ¿cómo se llega al siguiente?
pista: Hay que guardarlo antes: `despues = nodo.siguiente`. Luego se cambia la flecha, y luego se avanza hasta `despues`.
```

```empieza
def dar_la_vuelta(valores):
    primero = None
    for valor in valores[::-1]:
        primero = Nodo(valor, primero)
    antes, nodo = None, primero
    while nodo is not None:
        nodo.siguiente = antes
        antes, nodo = nodo, nodo.siguiente
    return desenlazar(antes)
```

```resuelto
def dar_la_vuelta(valores):
    primero = None
    for valor in valores[::-1]:
        primero = Nodo(valor, primero)
    antes, nodo = None, primero
    while nodo is not None:
        despues = nodo.siguiente
        nodo.siguiente = antes
        antes, nodo = nodo, despues
    return desenlazar(antes)
```

Es la costumbre de «En la práctica»: guardar antes de soltar. Este problema sale mucho en entrevistas de trabajo.

### El tercero por el final

Vas andando por un tren, de la cabeza a la cola. Tu vagón es el tercero por el final, pero no sabes cuántos hay, y no quieres llegar al fondo y volver. Escribe `por_el_final`, que recibe los vagones y cuántos hay que contar desde el final, y devuelve cuál es. Recorre la cadena **una sola vez**. Siempre hay vagones de sobra.

```problema
clase: Darle la vuelta
casos: por_el_final([4, 8, 1, 9, 3], 3) = 1; por_el_final([4, 8, 1, 9, 3], 1) = 3; por_el_final([4, 8, 1, 9, 3], 5) = 4; por_el_final([7], 1) = 7; por_el_final([2, 6], 2) = 2
pista: Si vais dos, y quien va delante os saca unos vagones de ventaja, ¿dónde estás tú cuando llega al fondo?
pista: En este código los dos salen a la vez, y acaban juntos en el último. Antes del `while`, haz que `delante` avance `cual - 1` vagones.
```

```empieza
def por_el_final(vagones, cual):
    primero = None
    for vagon in vagones[::-1]:
        primero = Nodo(vagon, primero)
    delante = primero
    detras = primero
    while delante.siguiente is not None:
        delante = delante.siguiente
        detras = detras.siguiente
    return detras.valor
```

```resuelto
def por_el_final(vagones, cual):
    primero = None
    for vagon in vagones[::-1]:
        primero = Nodo(vagon, primero)
    delante = primero
    for _ in range(cual - 1):
        delante = delante.siguiente
    detras = primero
    while delante.siguiente is not None:
        delante = delante.siguiente
        detras = detras.siguiente
    return detras.valor
```

Dos que avanzan a la vez, con una distancia fija entre ellos, sirven para medir desde el final sin saber dónde está el final.

### ¿Se muerde la cola?

Alguien se equivocó con una flecha, y quien recorra la cadena puede que no acabe nunca. Escribe `da_vueltas`, que recibe a qué posición apunta cada nodo, o `None` si no apunta a nadie. Se empieza siempre por el nodo 0. Devuelve si, siguiendo las flechas, se dan vueltas sin fin.

```problema
clase: Darle la vuelta
casos: da_vueltas([1, 2, 0]) = True; da_vueltas([1, 2, None]) = False; da_vueltas([1, None]) = False; da_vueltas([1, 2, 3, 2]) = True; da_vueltas([None, 2, 1]) = False; da_vueltas([2, None, 1]) = False; da_vueltas([1, 0, None]) = True; da_vueltas([0]) = True; da_vueltas([1, 1]) = True
pista: Este código mira si alguna flecha va hacia atrás. Pero puede que a ese nodo no se llegue, y se puede ir hacia atrás y salir. Hay que andar el camino.
pista: Pon a andar a dos desde el nodo 0, y que uno dé dos pasos cada vez. Si hay vuelta, el rápido acaba alcanzando al lento por detrás: son el mismo nodo, y eso se pregunta con `is`.
```

```empieza
def da_vueltas(flechas):
    nodos = [Nodo(i, None) for i in range(len(flechas))]
    for i, flecha in enumerate(flechas):
        if flecha is not None:
            nodos[i].siguiente = nodos[flecha]
    for nodo in nodos:
        if nodo.siguiente is not None and nodo.siguiente.valor <= nodo.valor:
            return True
    return False
```

```resuelto
def da_vueltas(flechas):
    nodos = [Nodo(i, None) for i in range(len(flechas))]
    for i, flecha in enumerate(flechas):
        if flecha is not None:
            nodos[i].siguiente = nodos[flecha]
    lento = rapido = nodos[0]
    while rapido is not None and rapido.siguiente is not None:
        lento = lento.siguiente
        rapido = rapido.siguiente.siguiente
        if lento is rapido:
            return True
    return False
```

Se llama **la tortuga y la liebre**. En cada paso la liebre se acerca uno a la tortuga, así que no puede saltársela. Sirve para saber cuándo empieza a repetirse un generador de números al azar, como el de la etapa anterior, sin guardar ni uno.

### Dos filas en una

Dos consultas se juntan, y cada una tiene su cadena, ya en orden. Escribe `juntar_cadenas`, que recibe los valores de las dos y devuelve los de la cadena que resulta. Es la mezcla de Mergesort, pero sin copiar nada: **los nodos son los mismos** y solo cambian las flechas.

```problema
clase: Combinarlo
casos: juntar_cadenas([1, 4], [2, 3]) = [1, 2, 3, 4]; juntar_cadenas([1, 2], [3, 4]) = [1, 2, 3, 4]; juntar_cadenas([], [5]) = [5]; juntar_cadenas([5], []) = [5]; juntar_cadenas([], []) = []; juntar_cadenas([2, 2, 9], [2, 3]) = [2, 2, 2, 3, 9]
pista: Este código usa el nodo de mentira, y elige bien. Pero se para en cuanto se acaba una de las dos. ¿Qué pasa con lo que queda de la otra?
pista: Ya está enganchado entre sí: basta con una flecha. Después del bucle, `ultimo.siguiente` tiene que ser la que no sea `None`.
```

```empieza
def juntar_cadenas(unos, otros):
    una = otra = None
    for valor in unos[::-1]:
        una = Nodo(valor, una)
    for valor in otros[::-1]:
        otra = Nodo(valor, otra)
    falso = ultimo = Nodo(None, None)
    while una is not None and otra is not None:
        if una.valor <= otra.valor:
            ultimo.siguiente, una = una, una.siguiente
        else:
            ultimo.siguiente, otra = otra, otra.siguiente
        ultimo = ultimo.siguiente
    return desenlazar(falso.siguiente)
```

```resuelto
def juntar_cadenas(unos, otros):
    una = otra = None
    for valor in unos[::-1]:
        una = Nodo(valor, una)
    for valor in otros[::-1]:
        otra = Nodo(valor, otra)
    falso = ultimo = Nodo(None, None)
    while una is not None and otra is not None:
        if una.valor <= otra.valor:
            ultimo.siguiente, una = una, una.siguiente
        else:
            ultimo.siguiente, otra = otra, otra.siguiente
        ultimo = ultimo.siguiente
    if una is not None:
        ultimo.siguiente = una
    else:
        ultimo.siguiente = otra
    return desenlazar(falso.siguiente)
```

Con listas, lo que queda hay que copiarlo dato a dato. Aquí, aunque quede un millón, es una flecha. Es de las pocas veces en que una cadena gana de verdad.

### Sin el caso raro

Quien la escribió vio que con el primer número ya hay cadena, y así se ahorra preguntar si hay alguien delante. En los tres casos de abajo acierta.

```rompe
casos: ordenar_enlazando([9, 12, 17, 10]) = [9, 10, 12, 17]; ordenar_enlazando([5, 5]) = [5, 5]; ordenar_enlazando([3]) = [3]
rompe: [12, 9]
vale: len(numeros) > 0 | Tiene que haber al menos un número.
pista: Cada número se coloca **detrás** de otro. ¿De cuál no puede ir detrás?
pista: Prueba con un número que vaya delante de todos y no llegue el primero.
```

```rota
def ordenar_enlazando(numeros):
    primero = Nodo(numeros[0], None)
    for numero in numeros[1:]:
        antes = primero
        while antes.siguiente is not None and antes.siguiente.valor < numero:
            antes = antes.siguiente
        antes.siguiente = Nodo(numero, antes.siguiente)
    return desenlazar(primero)
```

Al primero que llega no se le compara nunca con nadie: se queda delante, sea el que sea. Es casi la variante del nodo de mentira, con una diferencia: allí el de delante **no es de nadie**, y no importa que no se mueva.

Los tres casos empezaban por el menor. Con lo que va en orden, prueba siempre **los dos extremos**: uno que vaya delante de todos y otro que vaya detrás.
