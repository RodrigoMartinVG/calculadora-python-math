# Diccionarios que guardan más

parte: Trabajar con datos
pregunta: ¿Y si cada palabra lleva a muchas cosas?
programa: hace el índice de un libro
podras: agrupar lo que quieras, buscar al revés, guardar un mapa y elegir bien las claves

```python
def indice(lineas):
    sale = {}
    for n, linea in enumerate(lineas, 1):
        for palabra in linea.split():
            suyas = sale.setdefault(palabra, [])
            if n not in suyas:
                suyas.append(n)
    return sale


libro = ["el gato duerme", "duerme el sol", "un gato"]
for palabra, lineas in indice(libro).items():
    print(palabra, lineas)
```

```salida
el [1, 2]
gato [1, 3]
duerme [1, 2]
sol [2]
un [3]
```

## Una lista en cada clave

id: lista-en-cada-clave
idea: El valor de una clave puede ser una lista, y así cada una guarda muchas cosas.
mas: datos#agrupar-por-categoria-y-sumar

Este programa agrupa los nombres por su primera letra. Falla con el primero: en `grupos["a"]` todavía no hay ninguna lista.

`grupos.setdefault("a", [])` lo arregla. Si la clave no está, la apunta con una lista vacía. Y siempre te da su lista, así que detrás puede ir el `append`.

```python
grupos = {}
for nombre in ["ana", "ivo", "alba"]:
    grupos[nombre[0]].append(nombre)
print(grupos)
```

```salida
KeyError: 'a'
```

```cambia
pide: Arréglalo: `ana` y `alba` tienen que quedar juntas.
da: {'a': ['ana', 'alba'], 'i': ['ivo']}
con: append
pista: `grupos.setdefault(nombre[0], [])` en lugar de `grupos[nombre[0]]`. Lo demás se queda igual.
bien: También vale crear la lista antes, con `if nombre[0] not in grupos:`.
```

```solucion
grupos = {}
for nombre in ["ana", "ivo", "alba"]:
    grupos.setdefault(nombre[0], []).append(nombre)
print(grupos)
```

### 2

```ordena
pide: Agrupa las palabras por las letras que tienen. Ordena las líneas para que salga `{3: ['sol', 'mar'], 4: ['luna']}`. Una sobra.
da: {3: ['sol', 'mar'], 4: ['luna']}
pista: La clave es lo que mide la palabra. Lo que se guarda en ella es una lista, y se le añade.
bien: La que sobra guarda la palabra sola, sin lista. `mar` borraría a `sol`, porque las dos miden 3.
```

```lineas
print(grupos)
    grupos[len(p)] = p
for p in ["sol", "mar", "luna"]:
grupos = {}
    grupos.setdefault(len(p), []).append(p)
```

```solucion
grupos = {}
for p in ["sol", "mar", "luna"]:
    grupos.setdefault(len(p), []).append(p)
print(grupos)
```

### 3

```python
# Escribe aquí tu función


print(por_final([12, 7, 32, 47]))
```

```salida
NameError: name 'por_final' is not defined
```

```escribe
pide: Escribe `por_final`, que reciba números y devuelva un diccionario que los agrupe por su última cifra. Con estos, `{2: [12, 32], 7: [7, 47]}`.
pista: La última cifra es `n % 10`. Esa es la clave, y cada número se añade a su lista.
bien: Repartir en cajones es lo que hace un diccionario por dentro. Por eso no tiene que mirarlo todo para encontrar algo.
```

```casos
por_final([12, 7, 32, 47]) => {2: [12, 32], 7: [7, 47]}
por_final([5]) => {5: [5]}
por_final([]) => {}
```

```solucion
def por_final(v):
    grupos = {}
    for n in v:
        grupos.setdefault(n % 10, []).append(n)
    return grupos


print(por_final([12, 7, 32, 47]))
```

## La que se crea sola

id: se-crea-sola
idea: `defaultdict` es un diccionario que crea por su cuenta lo que falta.
mas: python#apuntar-cosas-por-su-nombre-un-diccionario

Entre paréntesis se le dice con qué: `list` pone una lista vacía, e `int`, un 0. Con él sobran `setdefault` y `get`. Viene con Python, pero hay que pedirlo en la primera línea.

Tiene una sorpresa: basta con mirar una clave que no está para que la cree. Si solo quieres saber si está, pregunta con `in`.

```python
from collections import defaultdict

grupos = defaultdict(list)
grupos["a"].append("ana")
print(grupos["z"])
print(len(grupos))
```

```salida
[]
2
```

```adivina
pide: Sin ejecutarlo: ¿cuántas claves hay al final?
opciones: 1 | 2 | 0
bien: La `a`, y también la `z`, que se creó sola al enseñarla. Con `grupos.get("z")` no se habría creado.
```

## Un diccionario en una línea

id: diccionario-en-una-linea
idea: Un diccionario también se puede escribir en una línea, con llaves y dos puntos.
mas: python#crear-una-lista-con-una-cuenta

Es como una lista en una línea, pero delante del `for` van dos cosas: la clave, dos puntos y su valor. El `if` del final funciona igual.

Si una clave se repite, se queda el último valor. Y con llaves, pero sin los dos puntos, no sale un diccionario, sino un conjunto.

```python
palabras = ["el", "gato", "duerme"]
letras = {p: len(p) for p in palabras}
print(letras)
```

```salida
{'el': 2, 'gato': 4, 'duerme': 6}
```

```cambia
pide: Haz que solo entren las palabras de más de tres letras.
da: {'gato': 4, 'duerme': 6}
con: for
pista: Va detrás de `palabras`, antes de cerrar la llave: `if len(p) > 3`.
bien: Sirve para cuentas que se van a usar muchas veces: se hacen una vez y después solo se miran.
```

```solucion
palabras = ["el", "gato", "duerme"]
letras = {p: len(p) for p in palabras if len(p) > 3}
print(letras)
```

## Darle la vuelta

id: darle-la-vuelta
idea: Un diccionario se busca por la clave. Para buscar por el valor, se hace otro al revés.

Este dice dónde vive cada persona. Al darle la vuelta tendría que decir quién vive en cada sitio, pero `ana` ha desaparecido.

Una clave no se repite, y un valor sí: en Soria viven dos. La segunda ha borrado a la primera. Siempre que pueda haber varios, en cada clave hace falta una lista.

```python
vive = {
    "ana": "Soria",
    "ivo": "Lugo",
    "eva": "Soria",
}
quien = {
    sitio: nombre
    for nombre, sitio in vive.items()
}
print(quien)
```

```salida
{'Soria': 'eva', 'Lugo': 'ivo'}
```

```cambia
pide: Haz que en cada sitio salga la lista de quienes viven en él.
da: {'Soria': ['ana', 'eva'], 'Lugo': ['ivo']}
con: append
pista: En una línea ya no cabe. Empieza con `quien = {}`, recorre `vive.items()` y usa `setdefault(sitio, [])`.
bien: Mira siempre si han salido todos. Aquí entraban tres personas y salían dos, y no hubo ningún error.
```

```solucion
vive = {
    "ana": "Soria",
    "ivo": "Lugo",
    "eva": "Soria",
}
quien = {}
for nombre, sitio in vive.items():
    quien.setdefault(sitio, []).append(nombre)
print(quien)
```

## Uno dentro de otro

id: uno-dentro-de-otro
idea: El valor de una clave puede ser otro diccionario, y se pide como en una tabla: primero uno y después el otro.
mas: ficha/representar-un-grafo

`minutos["plaza"]` es el diccionario de la plaza: adónde se va desde allí y cuánto se tarda. Con otros corchetes detrás, un solo camino.

Así se guarda un mapa, una red de metro o quién conoce a quién. Un `for` recorre las claves de un diccionario, e `in` también pregunta por ellas.

```python
minutos = {
    "plaza": {"mercado": 3, "puerto": 7},
    "puerto": {"plaza": 7, "faro": 4},
}
print(minutos["plaza"]["puerto"])
for sitio in minutos["puerto"]:
    print(sitio)
```

```salida
7
plaza
faro
```

```cambia
pide: Haz que al lado de cada sitio salga también cuánto se tarda.
da: 7 | plaza 7 | faro 4
con: for
pista: Con las parejas, `for sitio, m in minutos["puerto"].items():`. O pidiéndolo cada vez: `minutos["puerto"][sitio]`.
bien: `minutos["mercado"]` fallaría. Se puede llegar hasta él, pero nadie ha apuntado adónde se va desde allí.
```

```solucion
minutos = {
    "plaza": {"mercado": 3, "puerto": 7},
    "puerto": {"plaza": 7, "faro": 4},
}
print(minutos["plaza"]["puerto"])
for sitio, m in minutos["puerto"].items():
    print(sitio, m)
```

### 2

```ordena
pide: De `a` a `b` hay 3 minutos, y de `b` a `c`, 4. Ordena las líneas para que salga lo que dura la ruta entera: 7. Una sobra.
da: 7
pista: La ruta tiene tres sitios y dos tramos. Cada tramo va de un sitio al siguiente.
bien: La que sobra se queda a medias: da todo lo que sale de un sitio, que es un diccionario, y no un número.
```

```lineas
print(total)
    total += mapa[ruta[i]][ruta[i + 1]]
ruta = ["a", "b", "c"]
    total += mapa[ruta[i]]
for i in range(len(ruta) - 1):
total = 0
mapa = {"a": {"b": 3}, "b": {"c": 4}}
```

```solucion
mapa = {"a": {"b": 3}, "b": {"c": 4}}
ruta = ["a", "b", "c"]
total = 0
for i in range(len(ruta) - 1):
    total += mapa[ruta[i]][ruta[i + 1]]
print(total)
```

### 3

```python
minutos = {
    "plaza": {"mercado": 3, "puerto": 7},
    "puerto": {"plaza": 7, "faro": 4},
    "faro": {"puerto": 4},
}
desde = "plaza"
```

```escribe
pide: Escribe debajo un programa que diga cuál es el sitio más cercano a `desde`.
pista: Recorre `minutos[desde].items()` y quédate con el que menos tarde, igual que al buscar el mayor de una lista.
bien: Repitiendo esto en cada sitio se encuentra el camino más corto de un mapa entero. Es un algoritmo famoso, el de Dijkstra, y está en Aprender.
```

```casos
desde = "plaza" => mercado
desde = "puerto" => faro
desde = "faro" => puerto
```

```solucion
minutos = {
    "plaza": {"mercado": 3, "puerto": 7},
    "puerto": {"plaza": 7, "faro": 4},
    "faro": {"puerto": 4},
}
desde = "plaza"
cerca = None
for sitio, m in minutos[desde].items():
    if cerca is None or m < menos:
        cerca, menos = sitio, m
print(cerca)
```

## Qué puede ser una clave

id: que-puede-ser-clave
idea: Una clave no puede cambiar. Vale un número, un texto o una tupla, y no vale una lista.
mas: ficha/tabla-hash

El diccionario elige dónde guarda cada cosa mirando su clave. Si la clave cambiara después, no la volvería a encontrar. El error lo dice con una palabra rara, `unhashable`.

Con tuplas se apuntan las casillas ocupadas de un tablero, sin guardar las vacías. Entre los corchetes se pueden ahorrar los paréntesis: `barcos[2, 3]`.

```python
barcos = {}
barcos[[2, 3]] = "fragata"
print(barcos)
```

```salida
TypeError: cannot use 'list' as a dict key (unhashable type: 'list')
```

```cambia
pide: Haz que la casilla sea una clave que valga, y que salga `{(2, 3): 'fragata'}`.
da: {(2, 3): 'fragata'}
con: fragata
pista: Cambia los corchetes de dentro por paréntesis, o quítalos.
bien: Un tablero de mil por mil con tres barcos ocupa tres parejas, y no un millón de casillas.
```

```solucion
barcos = {}
barcos[2, 3] = "fragata"
print(barcos)
```

## Cambiarlo mientras lo recorres

id: cambiarlo-y-recorrer
idea: Tampoco se quita nada de un diccionario mientras se recorre. Pero aquí Python avisa.

`del stock["pan"]` borra una clave. Al hacerlo dentro del bucle, el programa se para en la vuelta siguiente: el diccionario ha cambiado de tamaño mientras se recorría.

Con una lista habría seguido sin decir nada, y se habría saltado alguno. Un error molesta menos que un resultado malo. El arreglo es el de siempre: recorrer otra cosa, o construir uno nuevo.

```python
stock = {"pan": 0, "sal": 3, "arroz": 0}
for cosa in stock:
    if stock[cosa] == 0:
        del stock[cosa]
print(stock)
```

```salida
RuntimeError: dictionary changed size during iteration
```

```cambia
pide: Arréglalo para que quede solo lo que no se ha acabado.
da: {'sal': 3}
con: stock
pista: `for cosa in list(stock):` recorre una copia de las claves. Así se puede borrar del de verdad.
bien: Cambiar el valor de una clave que ya está sí se puede. Lo que no puede cambiar es cuántas hay.
```

```solucion
stock = {"pan": 0, "sal": 3, "arroz": 0}
for cosa in list(stock):
    if stock[cosa] == 0:
        del stock[cosa]
print(stock)
```

## Desde cero: el índice de un libro

id: indice
idea: De cada palabra, la lista de líneas en que sale. Lo escribes tú.

Escribe `indice`, que reciba las líneas de un texto y devuelva un diccionario:

1. Recorre las líneas con su número, contando desde 1.
2. Parte cada una en palabras.
3. Añade el número de la línea a la lista de esa palabra.
4. Si una palabra sale dos veces en la misma línea, se apunta una sola.

```python
# Escribe aquí tu función


libro = ["un gato", "el sol", "mi gato"]
print(indice(libro)["gato"])
```

```salida
NameError: name 'indice' is not defined
```

```escribe
pide: Escribe la función en lugar de la primera línea. La prueba pregunta en qué líneas sale `gato`.
pista: `for n, linea in enumerate(lineas, 1):` y, dentro, otro bucle por `linea.split()`. La lista sale de `setdefault`.
bien: Con un índice ya hecho, encontrar una palabra es inmediato. Es lo que tiene por dentro cualquier buscador.
```

```casos
libro = ["un gato", "el sol", "mi gato"] => [1, 3]
libro = ["gato"] => [1]
libro = ["el gato ve al gato", "un gato"] => [1, 2]
```

```solucion
def indice(lineas):
    sale = {}
    for n, linea in enumerate(lineas, 1):
        for palabra in linea.split():
            suyas = sale.setdefault(palabra, [])
            if n not in suyas:
                suyas.append(n)
    return sale


libro = ["un gato", "el sol", "mi gato"]
print(indice(libro)["gato"])
```
