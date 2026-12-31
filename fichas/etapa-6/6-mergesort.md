# Mergesort
funcion: mergesort
con: mezclar
entradas: lista = [6, 2, 7, 9, 3, 4, 1, 5]
resumen: Parte la lista por la mitad, ordena cada mitad de la misma manera y las junta.
aprendes: a escribir una función que se llama a sí misma, y a fiarte de ella sin seguirla por dentro.

## A mano

La inserción se hace lenta: con diez veces más cartas, unas cien veces más comparaciones. Hay otra forma de ordenar, y empieza por algo mucho más fácil.

Esta vez te dan las cartas en dos montones, y **cada montón ya está en orden**, con la más baja encima: 2, 5, 8 y 1, 6, 7. ¿Cómo haces uno solo?

No hace falta mirarlas todas. La más baja tiene que estar encima de uno de los dos montones. Compara esas dos, toma la menor, ponla debajo de las que ya llevas y repite con lo que queda.

| Encima están | Tomas | Llevas |
|---|---|---|
| 2 y 1 | 1 | 1 |
| 2 y 6 | 2 | 1, 2 |
| 5 y 6 | 5 | 1, 2, 5 |

Cada comparación coloca una carta.

¿Y si te las dan todas revueltas? Pides ayuda. Das la mitad a una persona y la mitad a otra, **con estas instrucciones**, que son también las tuyas:

1. Si tienes una sola carta, devuélvela: ya está en orden.
2. Si tienes más, da cada mitad a otra persona, con estas mismas instrucciones.
3. Cuando te las devuelvan, en orden, júntalas en un montón y devuélvelo.

Nadie ordena un montón entero. Cada persona solo parte y junta, y al final está en orden.

**Ahora tú.** Termina de juntar los dos montones del principio. ¿Cuántas comparaciones hacen falta en total? ¿Y por qué son menos que cartas?

```datos
veces(6, "mezclar([2, 5, 8], [1, 6, 7])") = 5
```

## Predecir

Esas instrucciones, en Python, son una función que **se llama a sí misma**. Cada llamada es una persona más: tiene su propio montón, lo parte, espera a que se lo devuelvan y lo junta.

```partes
1-4: Dos montones en orden, y uno nuevo vacío
5-11: Tomar la menor de las dos de encima
12: Lo que queda en uno de los dos, debajo
15-16: Una sola ya está en orden
17: Partir
18-19: Ordenar cada mitad, con esta misma función
20: Juntarlas
```

```predecir
pregunta: Se llama a `mergesort` con 8 cartas. ¿Cuántas veces se llama a `mergesort` en total, contando esa?
respuesta: 15
comprobar: veces 15 mergesort([6, 2, 7, 9, 3, 4, 1, 5])
si 8: Esas son las que reciben una sola carta. Faltan las que tuvieron que partir.
si 7: Esas son las que parten. Las que reciben una sola carta también son llamadas.
si 14: Casi: falta contar la primera.
si 4: Hay cuatro pisos: con 8 cartas, con 4, con 2 y con 1. Pero en cada piso hay más de una llamada.
si 3: Esas son la primera y las dos que hace ella. Pero cada una de esas dos hace otras dos, y así.
si 22: Esas incluyen las 7 veces que se llama a `mezclar`. Cuenta solo las de `mergesort`.
pista: Cuéntalas por pisos. Hay 1 llamada con 8 cartas y 2 con 4 cartas. ¿Y después?
explicacion: 1 con las 8 cartas, 2 con cuatro, 4 con dos y 8 con una sola. En total, 1 + 2 + 4 + 8.
```

```repaso
pregunta: Al ordenar `{lista}` con `mergesort`, ¿cuántas veces se llama a la función, contando la primera?
comprobar: veces 15 mergesort({lista})
con: [2, 1]; [4, 1, 3]; [5, 3, 4, 1]; [3, 1, 2, 5, 4]; [2, 6, 1, 5, 3, 4]; [7, 1, 6, 2, 5, 3, 4]
pista: Cada carta acaba sola en una llamada. Suma las veces que ha habido que partir.
explicacion: El doble de cartas, menos una. Hay una llamada por cada carta sola, y otra por cada vez que se parte. Para separarlas todas hay que partir una vez menos que cartas.
```

## Ejecutar

Cada caja es una llamada, y está debajo de la que la hizo. Las cartas bajan al partir y suben, en orden, al juntar. Los montones están tumbados: la carta de encima es la de la izquierda.

Cuando una línea llama a otra función, «Siguiente» entra en ella. Con «Pasar por alto» vas a cuando ya ha terminado.

```frases
6 si a[i] == b[j]: Hay un {a[i]} encima de los dos. Sube el del primero, que venía antes.
6: Encima están el {a[i]} y el {b[j]}. Sube el menor, el {min(a[i], b[j])}.
12 si i < len(a): El segundo se acabó. Lo que queda en el primero, {a[i:]}, sube sin comparar.
12: El primero se acabó. Lo que queda en el segundo, {b[j:]}, sube sin comparar.
15 si len(lista) == 0: No hay ninguna carta: no hay nada que ordenar.
15 si len(lista) == 1 and veces[15] == 1: Es una sola carta: no hay nada que ordenar.
15 si len(lista) == 1: Otra llamada, con una sola carta: {lista}.
15 si veces[15] == 1: La primera llamada recibe las {len(lista)} cartas.
15: Otra llamada, con su propia lista: {lista}.
16 si veces[15] == 1: Se devuelve tal cual.
16: Una carta sola ya está en orden: se devuelve tal cual, y sigue la llamada que esperaba.
17: Son {len(lista)} cartas. Se parten: {len(lista) // 2} a un lado y {len(lista) - len(lista) // 2} al otro.
18: Para ordenar la primera mitad, {lista[:mitad]}, la función se llama a sí misma.
19: La primera mitad ha vuelto en orden: {izquierda}. Ahora, la segunda: {lista[mitad:]}.
20: Las dos mitades están en orden, {izquierda} y {derecha}. Falta juntarlas.
fin si len(lista) < 2: Devuelve {lista}. No había nada que ordenar.
fin si veces[6] == 1: Devuelve {sorted(lista)}. Han hecho falta {veces[15]} llamadas y una comparación.
fin: Devuelve {sorted(lista)}. Han hecho falta {veces[15]} llamadas y {veces[6]} comparaciones.
```

```pregunta
18 si veces[18] == 1: La función se va a llamar a sí misma. ¿Qué lista recibe la llamada nueva?
opciones: {[lista, lista[:mitad], lista[mitad:]]}
respuesta: {lista[:mitad]}
comprobar: {lista}
acierto si mitad == 1: Solo la primera carta. La llamada nueva no sabe nada del resto.
acierto: Las {mitad} primeras. La llamada nueva no sabe nada del resto.
fallo si dicha == lista: Con la lista entera haría lo mismo que esta, y la siguiente también. No acabaría nunca.
fallo: Esa es la segunda mitad, y le toca después.

16 si veces[16] == 1: Esta llamada devuelve {lista} y termina. ¿Qué pasa ahora?
opciones: {["Termina todo", "Sigue la que la llamó"]}
respuesta: {"Termina todo" if veces[15] == 1 else "Sigue la que la llamó"}
comprobar: {"Sigue la que la llamó" if linea == 19 else "Termina todo"}
acierto si veces[15] == 1: No la llamó otra: era la primera, y la única.
acierto: Termina solo esta. La que la llamó estaba esperando, y sigue donde se quedó.
fallo si veces[15] == 1: No hay ninguna otra esperando: esta era la primera.
fallo: Termina solo esta llamada. Hay otras que siguen esperando lo que devuelva.

20 si len(lista) > 2: ¿Con cuántas comparaciones se juntan {izquierda} y {derecha}?
opciones: {range(1, len(lista) + 1)}
respuesta: {len(lista) - (sum(x >= izquierda[-1] for x in derecha) if izquierda[-1] <= derecha[-1] else sum(x > derecha[-1] for x in izquierda))}
comprobar: {luego(12)["i"] + luego(12)["j"]}
acierto si dicha == len(lista) - 1: Cada comparación sube una carta. Solo la última sube sin comparar: ya no queda ninguna enfrente.
acierto: Cada comparación sube una carta, hasta que un montón se acaba. Las {len(lista) - dicha} que quedan en el otro suben sin comparar.
fallo si dicha == len(lista): Sería una por carta, pero la última no tiene con quién compararse.
fallo si dicha < buena: Hacen falta más. Cada comparación sube una sola carta, y hay que seguir hasta que un montón se acabe.
fallo: Son menos. Mira cuál de los dos se acaba antes: lo que queda en el otro sube sin comparar.
```

```comparar
mide: comparaciones
todas con todas: {len(inicio["lista"]) * (len(inicio["lista"]) - 1) // 2}
inserción: {sum(sum(v > x for v in inicio["lista"][:k]) + any(v <= x for v in inicio["lista"][:k]) for k, x in enumerate(inicio["lista"])) if len(inicio["lista"]) <= 50 else None}
mergesort: {veces[6]}
```

Bajo el dibujo hay tres barras. Las dos primeras ya son el total de otras formas de ordenar, para comparar. Con más cartas, la diferencia crece. Prueba con 10 puestas al revés: `[10, 9, 8, 7, 6, 5, 4, 3, 2, 1]`.

## Entender

**Fíate de la llamada.** Para entender la línea 18 no hace falta seguir todo lo que pasa dentro. Basta con saber qué promete la función: recibe una lista y la devuelve en orden. Si lo cumple con las dos mitades, y `mezclar` las junta bien, también lo cumple con la lista entera.

¿Y por qué lo cumple con las mitades? Por lo mismo, con mitades más cortas. Y así hasta una sola carta, que ya está en orden sin hacer nada. Desde ahí hacia arriba, cada llamada recibe dos montones bien ordenados, y los junta.

**Por qué no sigue para siempre.** Cada llamada recibe una lista más corta que la de quien la llamó. Tarde o temprano llega una sola carta, y esa se devuelve sin llamar a nadie. Es el **caso base**, y sin él no habría final.

**Cada llamada tiene sus variables.** Todas llaman `lista` a lo suyo, y ninguna ve la de las demás. Mientras una espera, sus variables se quedan como estaban.

**Cuánto cuesta.** Cada comparación coloca una carta, y la última no tiene con quién compararse. Por eso los dos montones del principio, con 6 cartas, se juntan con 5 comparaciones.

Ahora mira el dibujo por pisos. En cada uno están las 8 cartas, y subirlas al de arriba cuesta menos de 8 comparaciones. Los pisos que hay que subir son las veces que 8 se puede partir por la mitad: 3. En total, menos de 3 × 8, que son 24. Con 1000 cartas son 10 pisos: menos de 10 000 comparaciones.

| Cartas, al revés | Inserción | Mergesort |
|---|---|---|
| 10 | 45 | 19 |
| 100 | 4950 | 356 |
| 1000 | 499 500 | 5044 |

De 100 a 1000 cartas, la inserción hace unas cien veces más comparaciones. Mergesort, unas catorce. Con el doble de cartas solo hay un piso más.

```datos
veces(6, "mergesort(list(range(10, 0, -1)))") = 19
veces(6, "mergesort(list(range(100, 0, -1)))") = 356
veces(6, "mergesort(list(range(1000, 0, -1)))") = 5044
sum(range(10)) = 45
sum(range(100)) = 4950
sum(range(1000)) = 499500
```

```lineas
1: Define `mezclar`, que recibe dos listas que ya están en orden.
2: Aquí se van juntando.
3: `i` es la posición de la primera de `a` que aún no ha subido.
4: `j`, la de la primera de `b`.
5: Repite mientras queden en las dos.
6: Compara las dos de encima. Con `<=`, si empatan sube la de `a`.
7: Sube la de `a`.
8: Y se pasa a la siguiente de `a`.
9: Si no, la menor es la de `b`.
10: Sube la de `b`.
11: Y se pasa a la siguiente de `b`.
12: Una de las dos se acabó. Lo que queda en la otra va detrás. De la que se acabó no queda nada, y sumarla no cambia nada.
14: Define `mergesort`, que recibe una lista cualquiera.
15: Con una carta, o ninguna, no hay nada que ordenar.
16: Se devuelve tal cual. Es el caso base.
17: Cuántas van en la primera mitad. Si son impares, la segunda lleva una más.
18: Se ordena la primera mitad, con esta misma función.
19: Se ordena la segunda.
20: Se juntan las dos, y eso es lo que devuelve.
```

```python-nuevo
Recursión: Una función que se llama a sí misma. Necesita dos cosas: un caso base, que contesta sin llamar a nadie, y que cada llamada esté más cerca de él que la que la hizo.
```

## Cambiar

Haz que cada número salga **una sola vez**, aunque esté repetido.

```cambiar
funcion: sin_repetidos
pista: Dentro de cada mitad ya no hay repetidos, así que los iguales solo pueden estar uno en cada montón. Si `a[i]` y `b[j]` son iguales, ¿cómo haces que suba solo uno?
casos: sin_repetidos([3, 1, 3, 2, 1]) = [1, 2, 3]; sin_repetidos([4, 1, 2, 1]) = [1, 2, 4]; sin_repetidos([2, 2, 2, 2]) = [2]; sin_repetidos([4, 1]) = [1, 4]; sin_repetidos([2, 1, 4, 3]) = [1, 2, 3, 4]; sin_repetidos([]) = []
```

```inicio
def juntar(a, b):
    juntas = []
    i = 0
    j = 0
    while i < len(a) and j < len(b):
        if a[i] <= b[j]:
            juntas.append(a[i])
            i += 1
        else:
            juntas.append(b[j])
            j += 1
    return juntas + a[i:] + b[j:]


def sin_repetidos(lista):
    if len(lista) <= 1:
        return lista
    mitad = len(lista) // 2
    return juntar(sin_repetidos(lista[:mitad]), sin_repetidos(lista[mitad:]))
```

```solucion
def juntar(a, b):
    juntas = []
    i = 0
    j = 0
    while i < len(a) and j < len(b):
        if a[i] == b[j]:
            i += 1
        elif a[i] < b[j]:
            juntas.append(a[i])
            i += 1
        else:
            juntas.append(b[j])
            j += 1
    return juntas + a[i:] + b[j:]


def sin_repetidos(lista):
    if len(lista) <= 1:
        return lista
    mitad = len(lista) // 2
    return juntar(sin_repetidos(lista[:mitad]), sin_repetidos(lista[mitad:]))
```

La función que parte no ha cambiado: todo pasa al juntar. Con este mismo esqueleto se resuelven problemas muy distintos, y lo que cambia es siempre cómo se juntan las dos respuestas.

## Llevar al límite

```limite
mergesort([]) = [] | Correcto. El caso base es `<= 1` y no `== 1` por esta lista: con `== 1` se partiría una y otra vez en dos listas vacías.
mergesort([2, 1]) = [1, 2] | Correcto, pero cuesta más de lo que parece. Para dos cartas hace tres llamadas y ejecuta 18 líneas. La inserción, 9.
mergesort(list(range(30000)))[:5] = LIMITE | La página se detiene antes, porque aquí se anota cada línea. En el laboratorio tarda menos de un segundo. Pero hay trabajo de sobra: la lista ya venía en orden, y aun así se parte entera y se vuelve a juntar, carta a carta.
mergesort(["10", "9", "100"]) = ["10", "100", "9"] | Falla si querías ordenar números. Al leerlos de un archivo llegan con comillas: son textos, y se comparan letra a letra: el 1 va antes que el 9.
```

```arreglo
caso: mergesort(list(range(30000)))[:5]
pista: Las dos mitades han vuelto en orden. Mira la última de la primera y la primera de la segunda. ¿Cuándo no hace falta juntarlas carta a carta?
idea: Si la mayor de la izquierda no pasa de la menor de la derecha, todo lo de la izquierda va delante. Basta con poner una lista detrás de la otra.
prueba: mergesort_mirando_antes(list(range(30000)))[:5] = [0, 1, 2, 3, 4]; mergesort_mirando_antes([6, 2, 7, 9, 3, 4, 1, 5]) = [1, 2, 3, 4, 5, 6, 7, 9]; mergesort_mirando_antes([]) = []
cuesta: Una comparación más cada vez que se junta. Si la lista viene revuelta, solo acierta con los trozos muy cortos, y se gana poco: con 30 000 números revueltos la página se detiene igual.
```

```arreglado
mergesort_mirando_antes
```

```arreglo
caso: mergesort(["10", "9", "100"])
pista: La lista tiene que salir con los mismos textos. Pero ¿hay que comparar los textos?
idea: La función recibe otra función, `medida`, que dice qué se compara de cada uno. Con `int` se comparan los números, y en la lista siguen los textos. Con `len`, sale de la más corta a la más larga. Cambia la línea que compara, y las dos que se llaman a sí mismas, que tienen que pasar la medida. Para tenerlo todo junto, lo que hacía `mezclar` va dentro.
prueba: mergesort_segun(["10", "9", "100"], int) = ['9', '10', '100']; mergesort_segun(["tres", "dos", "uno"], len) = ['dos', 'uno', 'tres']; mergesort_segun([], int) = []
cuesta: Cada comparación vuelve a medir las dos. Si medir es lento, conviene hacerlo una sola vez, antes de empezar. Es lo que hace `sorted` con su `key`.
```

```arreglado
mergesort_segun
```

**Ya sabes** escribir una función que se llama a sí misma, con su caso base, y ordenar listas de miles de cartas sin que se haga eterno.

**Hoy** se ordena así lo que no cabe en la memoria. Una base de datos como PostgreSQL ordena un trozo, lo guarda en el disco, sigue con otro y al final los junta. La idea es de las primeras que hubo: John von Neumann la escribió en 1945, para un ordenador que solo existía en papel.

## Variantes

La oficial hace dos cosas: partir por la mitad y llamarse a sí misma. Las dos primeras variantes quitan una de las dos, a ver qué pasa. La tercera las deja, pero para antes. En todas `mezclar` es la misma, y sus comparaciones también se cuentan.

### Partir en uno y los demás

En lugar de dos mitades, una carta a un lado y todas las demás al otro.

```variante
funcion: mergesort_de_uno_en_uno
con: mezclar
tipo: Punto de partida
mide: comparaciones = 6; comparaciones = 6
datos: [6, 2, 7, 9, 3, 4, 1, 5]; [1, 2, 3, 4, 5, 6, 7, 8]; [8, 7, 6, 5, 4, 3, 2, 1]
iguales: True
```

```predecir
pregunta: Con `[8, 7, 6, 5, 4, 3, 2, 1]`, la oficial hace 12 comparaciones. ¿Cuántas hace esta?
respuesta: 28
comprobar: veces 6 mergesort_de_uno_en_uno([8, 7, 6, 5, 4, 3, 2, 1])
si 7: Junta siete veces, pero en casi todas compara más de una vez.
si 12: Partir por la mitad o de una en una no da igual. Mira cuántas cartas adelantan al 8.
pista: El 8 es la carta suelta, y las otras siete ya están en orden. ¿Cuántas suben antes que él? ¿Y con el 7?
explicacion: 7 + 6 + 5 + 4 + 3 + 2 + 1. Se comparan todas con todas.
```

Es la inserción, escrita con recursión: cada carta busca su sitio entre las que ya están en orden. Y como ella, es muy rápida si la lista ya venía bien. Lo que ahorra trabajo en la oficial es partir **por la mitad**.

Además, aquí se quedan esperando tantas llamadas como cartas. Python admite unas mil a la vez: con una lista de 1000, da un `RecursionError`. Partiendo por la mitad, con un millón de cartas solo esperan 20.

### Sin recursión, de abajo arriba

Al final se llega siempre a las cartas sueltas. ¿Y si se empieza por ahí? Se juntan de dos en dos, después los montones que salen, y así hasta que queda uno.

```variante
funcion: mergesort_de_abajo_arriba
con: mezclar
tipo: Escrita de otra forma
mide: comparaciones = 6; comparaciones = 6
datos: [6, 2, 7, 9, 3, 4, 1, 5]; [5, 2, 4, 6, 1, 3]; [1, 2, 3, 4, 5, 6, 7, 8]
iguales: True
```

```predecir
pregunta: Con 5 cartas sueltas, ¿cuántas vueltas da el `while` hasta que queda un solo montón?
respuesta: 3
comprobar: veces 21 mergesort_de_abajo_arriba([5, 2, 4, 1, 3])
si 2: Con cuatro cartas serían 2. La quinta se queda sola, y al final también hay que juntarla.
si 4: Se junta cuatro veces, pero varias en la misma vuelta.
pista: 5 montones. Se juntan de dos en dos, y al que sobra se le pone al lado uno vacío. ¿Cuántos quedan?
explicacion: De 5 montones pasan a ser 3, después 2 y después 1.
```

Con 8 cartas las dos hacen lo mismo, porque los montones coinciden. Con 6 parten en sitios distintos, y por eso no cuentan igual.

Todo lo que se escribe con recursión se puede escribir con bucles. Aquí los bucles dicen **cómo** se hace, vuelta a vuelta. La recursión dice **qué** tiene que cumplirse: dos mitades en orden, y juntarlas. Cuál se lee mejor depende del problema.

### Con la inserción en los trozos cortos

Con dos cartas, tres llamadas son demasiadas. Esta deja de partir mucho antes: cuando quedan 8 o menos, las ordena `insercion`. El 8 no tiene nada de especial: `sorted` lo hace con trozos de hasta 64.

```variante
funcion: mergesort_con_insercion
con: mezclar, insercion
tipo: Otra idea
mide: líneas ejecutadas = todas; líneas ejecutadas = todas
datos: [2, 1]; [6, 2, 7, 9, 3, 4, 1, 5]; [13, 5, 16, 2, 9, 11, 3, 7, 15, 1, 10, 6, 14, 4, 12, 8]
iguales: True
```

```predecir
pregunta: Con 20 cartas, a `mergesort` se la llama 39 veces. ¿Y a `mergesort_con_insercion`, contando la primera?
respuesta: 7
comprobar: veces 24 mergesort_con_insercion(list(range(20)))
si 3: Con 10 cartas todavía se parte: son más de 8.
si 4: Esos son los trozos que ordena `insercion`. Faltan las que partieron.
si 11: Esas incluyen las 4 veces que se llama a `insercion`. No cuentan.
pista: 20 se parte en 10 y 10. ¿Se puede parar ya?
explicacion: 1 con 20 cartas, 2 con diez y 4 con cinco. Las de cinco ya no parten.
```

Lo que se ahorra no son comparaciones, sino todo lo demás: llamar, partir y crear listas. Con pocas cartas, la inserción sola gana a las dos. Con muchas y revueltas, juntas ganan a cada una por separado. Es lo que hace Python por dentro.

```datos
veces(15, "mergesort(list(range(20)))") = 39
```

### Cuál usar

| Si… | Usa |
|---|---|
| Son muchas, y quieres el código más corto | `mergesort` |
| Puede que ya vengan en orden, y puede que no | `mergesort_mirando_antes`, un arreglo de «Llevar al límite» |
| Lo que se compara no es el valor, sino algo suyo | `mergesort_segun`, el otro |
| Son muchas y vienen revueltas | `mergesort_con_insercion` |
| No quieres que haya llamadas esperando | `mergesort_de_abajo_arriba` |
| Vienen casi en orden, o son pocas | `insercion` |
| Quieres ver qué pasa si no se parte por la mitad | `mergesort_de_uno_en_uno`. Para nada más |
| Es para un programa tuyo | `sorted`. Es lo que sigue, «En la práctica» |

## En la práctica

Para ordenar, `sorted`, como ya viste. Pero la otra mitad de esta ficha, juntar lo que ya está en orden, también tiene su función.

### Lo que se usa

`merge`, que viene con Python, en `heapq`. Recibe listas que ya están en orden:

```python
from heapq import merge

norte = ["08:15", "09:40", "12:05"]
sur = ["07:50", "09:10", "11:30", "13:00"]
list(merge(norte, sur))
```

```salida
['07:50', '08:15', '09:10', '09:40', '11:30', '12:05', '13:00']
```

Admite más de dos. También `key` y `reverse`, como `sorted`, pero entonces las listas tienen que venir ya en ese orden: con `reverse=True`, de mayor a menor.

```python-nuevo
`from heapq import merge`: Da en orden los elementos de varias listas que ya lo están. No hace una lista: los va dando de uno en uno, y `list()` los recoge.
```

### Qué hace distinto

`merge` solo mira el primero de cada lista, y no pide el siguiente hasta que hace falta. Por eso puede juntar archivos que no caben en la memoria: de cada uno le basta con una línea.

`sorted` también junta trozos en orden, pero no parte por la mitad. Recorre la lista y aprovecha los trozos que ya vienen ordenados. Si son cortos, los alarga con la inserción, como la última variante.

### Cuánto se gana

```ventaja
pregunta: Con la inserción, la ventaja de `sorted` se disparaba. Con 1000 números revueltos, ¿cuánto más rápido será que `mergesort`?
una: mergesort(lista)
otra: sorted(lista)
crece: números
con: 10, 100, 1000
hasta: 30000
importa: import random
prepara: lista = [random.randrange(1000000) for _ in range(n)]
da: 5 a 300
al crecer: se detiene
explicacion: Decenas de veces, y con más números apenas cambia. La idea es la misma, y las comparaciones crecen igual en las dos. Lo que se gana es que `sorted` no está escrito en Python. Con la inserción cambiaba el método, y por eso la ventaja no paraba de crecer.
```

### Qué límites quita

```destinos
mergesort(list(range(30000)))[:5] = LIMITE → sorted(range(30000))[:5] = [0, 1, 2, 3, 4] | Desaparece | La recorre una vez, ve que ya está en orden y no parte nada.
mergesort(["10", "9", "100"]) = ["10", "100", "9"] → sorted(["10", "9", "100"]) = ['10', '100', '9'] | Sigue | Para Python siguen siendo textos. Con `sorted(lista, key=int)` salen como números.
list(merge([3, 1], [2])) = [2, 3, 1] | Aparece | `merge` da por hecho que cada lista viene en orden. Si no es así, no avisa, y lo que sale tampoco lo está.
```

### Una costumbre: probar cada pieza por separado

```python
assert mezclar([2, 5, 8], [1, 6, 7]) == [1, 2, 5, 6, 7, 8]
assert mezclar([], [4]) == [4]
assert mezclar([1, 2], [8, 9]) == [1, 2, 8, 9]
assert mergesort([3, 1, 2]) == [1, 2, 3]
"Todo bien"
```

```salida
'Todo bien'
```

Si la lista final sale mal, ¿qué ha fallado, partir o juntar? Con todo en una función habría que adivinarlo. Aquí `mezclar` se prueba sola, y primero, porque no depende de nadie. Si ella está bien, el fallo está en la que la usa.

Por eso se parte un programa en funciones: no solo para no repetir código, también para poder mirar cada pieza sin las demás.

### Cuándo escribir la tuya

Para ordenar, nunca. Para juntar, cuando al juntar quieras hacer algo más: sumar lo que tiene la misma fecha, quedarte con uno de cada, o apuntar lo que está en una lista y falta en la otra. En los tres casos se avanza por dos listas en orden, mirando solo lo que toca de cada una.

## Resolver

Cuatro problemas, de menos a más, y al final una función con un fallo, para romperla. No hacen falta para seguir.

### Una sola fila

Un museo tiene dos puertas. En cada una se apunta en qué minuto entra cada persona, y al cerrar quieres un solo registro. Escribe `una_sola_fila`, que recibe los dos, cada uno ya en orden, y devuelve uno con todos los minutos en orden.

```problema
clase: Usarlo
casos: una_sola_fila([5, 12, 40], [3, 20]) = [3, 5, 12, 20, 40]; una_sola_fila([7, 7], [7]) = [7, 7, 7]; una_sola_fila([30, 31], [1, 2]) = [1, 2, 30, 31]; una_sola_fila([], [4, 9]) = [4, 9]; una_sola_fila([], []) = []
pista: Este código pone un registro detrás del otro. Solo sale bien si la segunda puerta se abrió cuando ya se había cerrado la primera.
pista: Cada registro ya viene en orden, así que no hay que ordenar: hay que juntar. ¿Qué función de esta ficha hace justo eso?
```

```empieza
def una_sola_fila(una, otra):
    return una + otra
```

```resuelto
def una_sola_fila(una, otra):
    return mezclar(una, otra)
```

También saldría con `mergesort(una + otra)`, que ordena desde cero lo que ya estaba casi hecho. Si por cada puerta entran 500 personas, y se van turnando, son 5431 comparaciones en lugar de 999.

```datos
veces(6, "mezclar(list(range(0, 1000, 2)), list(range(1, 1000, 2)))") = 999
veces(6, "mergesort(list(range(0, 1000, 2)) + list(range(1, 1000, 2)))") = 5431
```

### Las rondas de un torneo

En un torneo se juega de dos en dos, y quien pierde se va a casa. Si son impares, una persona pasa a la ronda siguiente sin jugar. Escribe `rondas`, que recibe cuántas personas empiezan y devuelve cuántas rondas hacen falta para que quede una.

```problema
clase: Usarlo
casos: rondas(1) = 0; rondas(2) = 1; rondas(4) = 2; rondas(5) = 3; rondas(8) = 3; rondas(64) = 6; rondas(1000) = 10
pista: El caso base ya está: con una persona no se juega. Con más, se juega una ronda, y queda el mismo problema con menos gente.
pista: Es `1 +` las rondas que faltan después, y esas las sabe contar `rondas`. ¿Con cuántas personas? De 5 quedan 3: dos que ganaron y quien no jugó.
```

```empieza
def rondas(personas):
    if personas <= 1:
        return 0
    return 1
```

```resuelto
def rondas(personas):
    if personas <= 1:
        return 0
    return 1 + rondas((personas + 1) // 2)
```

Son los pisos de `mergesort`. Con 1000 personas se juegan 10 rondas, y 1000 cartas se parten como mucho 10 veces hasta quedarse solas.

### Los diarios de varias tiendas

Cada tienda de una cadena manda la hora de sus ventas, ya en orden. Escribe `juntar_todas`, que recibe una lista con las listas de todas las tiendas y devuelve una sola, en orden. Siempre hay al menos una tienda.

```problema
clase: Darle la vuelta
casos: juntar_todas([[3, 8], [1, 9], [2, 5]]) = [1, 2, 3, 5, 8, 9]; juntar_todas([[4, 6]]) = [4, 6]; juntar_todas([[2], [1]]) = [1, 2]; juntar_todas([[5], [], [1, 7], [3]]) = [1, 3, 5, 7]; juntar_todas([[1, 2], [3], [4], [0], [9, 9]]) = [0, 1, 2, 3, 4, 9, 9]
pista: Este código junta las dos primeras y se olvida de las demás. Con una sola tienda no hay nada que juntar, y ese caso ya está.
pista: Parte `listas` por la mitad, como `mergesort` parte sus cartas. Si te fías de `juntar_todas`, cada mitad vuelve hecha una sola lista. ¿Y con esas dos?
```

```empieza
def juntar_todas(listas):
    if len(listas) == 1:
        return listas[0]
    return mezclar(listas[0], listas[1])
```

```resuelto
def juntar_todas(listas):
    if len(listas) == 1:
        return listas[0]
    mitad = len(listas) // 2
    return mezclar(juntar_todas(listas[:mitad]), juntar_todas(listas[mitad:]))
```

Con un bucle también sale, juntando las tiendas una detrás de otra. Pero entonces las ventas de la primera se vuelven a mirar con cada tienda nueva. Por mitades, si son ocho tiendas, cada venta se mueve tres veces.

### El desorden, sin contarlo de uno en uno

En la ficha de la inserción contaste cuántas parejas de una lista están al revés: un número y, en cualquier sitio detrás, otro menor. Con 2000 números al revés son casi dos millones, y se contaban de una en una. Escribe `desorden_rapido`, que da el mismo número con mucho menos trabajo.

Casi todo está hecho. `contar` devuelve dos cosas, la lista en orden y cuántas parejas al revés ha visto. Con `a, en_a = contar(…)` se reparten: la lista en `a` y la cuenta en `en_a`. Falta justo lo importante: sumar las parejas que se ven al juntar.

```problema
clase: Combinarlo
casos: desorden_rapido([1, 2, 3]) = 0; desorden_rapido([3, 2, 1]) = 3; desorden_rapido([5, 2, 4, 6, 1, 3]) = 9; desorden_rapido([1, 1]) = 0; desorden_rapido([]) = 0; desorden_rapido(list(range(2000, 0, -1))) = 1999000
pista: Lo que está en `a` iba antes que lo que está en `b`. Una pareja al revés se nota cuando sube una de `b` y todavía quedan en `a`. ¿En qué línea pasa eso?
pista: La de `b` que sube no adelanta a una sola. Adelanta a todas las que quedan en `a`, y ya han subido `i`. ¿Cuántas hay que sumar a `cuantas`?
```

```empieza
def desorden_rapido(lista):
    return contar(lista)[1]


def contar(lista):
    if len(lista) <= 1:
        return [lista, 0]
    mitad = len(lista) // 2
    a, en_a = contar(lista[:mitad])
    b, en_b = contar(lista[mitad:])
    cuantas = en_a + en_b
    juntas = []
    i = 0
    j = 0
    while i < len(a) and j < len(b):
        if a[i] <= b[j]:
            juntas.append(a[i])
            i += 1
        else:
            juntas.append(b[j])
            j += 1
    return [juntas + a[i:] + b[j:], cuantas]
```

```resuelto
def desorden_rapido(lista):
    return contar(lista)[1]


def contar(lista):
    if len(lista) <= 1:
        return [lista, 0]
    mitad = len(lista) // 2
    a, en_a = contar(lista[:mitad])
    b, en_b = contar(lista[mitad:])
    cuantas = en_a + en_b
    juntas = []
    i = 0
    j = 0
    while i < len(a) and j < len(b):
        if a[i] <= b[j]:
            juntas.append(a[i])
            i += 1
        else:
            juntas.append(b[j])
            cuantas += len(a) - i
            j += 1
    return [juntas + a[i:] + b[j:], cuantas]
```

Una sola suma cuenta muchas parejas de golpe, porque `a` está en orden: si la de `b` es menor que una, también es menor que todas las de detrás. Así se mide cuánto se parecen los gustos de dos personas, aunque cada una haya puntuado miles de películas.

### Tres pruebas que salen bien

Esta función parte y junta, como la de la ficha. En los tres casos de abajo la lista sale en orden.

```rompe
casos: mergesort([2, 1]) = [1, 2]; mergesort([9, 3, 8, 1]) = [1, 3, 8, 9]; mergesort([7]) = [7]
rompe: [1, 2]
pista: Mira dónde está la carta más alta en los dos primeros casos: en la primera mitad o en la segunda.
pista: Cuando un montón se acaba, lo que queda en el otro tiene que subir. Lee la última línea de `mezclar`: ¿se acuerda de los dos?
```

```rota
def mezclar(a, b):
    juntas = []
    i = 0
    j = 0
    while i < len(a) and j < len(b):
        if a[i] <= b[j]:
            juntas.append(a[i])
            i += 1
        else:
            juntas.append(b[j])
            j += 1
    return juntas + a[i:]


def mergesort(lista):
    if len(lista) <= 1:
        return lista
    mitad = len(lista) // 2
    izquierda = mergesort(lista[:mitad])
    derecha = mergesort(lista[mitad:])
    return mezclar(izquierda, derecha)
```

Si el primer montón se acaba antes, lo que queda en el segundo se pierde. Con `[1, 2]` devuelve `[1]`. Lo curioso es que falla más cuanto mejor viene la lista: de una que ya estaba en orden solo queda la primera carta.

Al probar algo que ordena, no basta con mirar que lo que sale esté en orden. También hay que mirar que estén todas. Lo más rápido es contar si salen tantas como entraron, aunque eso no avisa si una se ha cambiado por otra.
