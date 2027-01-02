# Cambiar una lista

parte: Trabajar con datos
pregunta: ¿Y si los datos cambian mientras trabajas con ellos?
programa: lleva los asientos de un autobús
podras: cambiar lo que hay en una lista, meter y quitar, buscar sin que falle y devolver dos cosas de una vez

```python
def sentar(asientos, nombre):
    for i in range(len(asientos)):
        if asientos[i] == "-":
            asientos[i] = nombre
            return i


autobus = ["ana", "-", "luis", "-"]
print("Asiento", sentar(autobus, "ivo"))
print("Asiento", sentar(autobus, "eva"))
print("Asiento", sentar(autobus, "leo"))
print(autobus)
```

```salida
Asiento 1
Asiento 3
Asiento None
['ana', 'ivo', 'luis', 'eva']
```

## Cambiar uno

id: cambiar-uno
idea: Con la posición y un `=` se cambia un valor de la lista, y los demás se quedan igual.
mas: ficha/orden-por-insercion

`asientos[1]` a la derecha del `=` mira lo que hay. A la izquierda, lo cambia. Aquí un guion es un asiento libre.

También vale con una cuenta: `v[0] += 1` suma 1 al primero. Lo que no se puede es cambiar una posición que no existe. Para añadir está `append`.

```python
asientos = ["-", "-", "-"]
asientos[1] = "ana"
print(asientos)
```

```salida
['-', 'ana', '-']
```

```cambia
pide: Sube `luis`, que se sienta en el último. Después, `ana` se baja y deja su asiento libre.
da: ['-', '-', 'luis']
pista: Son dos líneas más, antes del `print`. El último es `asientos[2]`, o `asientos[-1]`.
bien: La lista ha cambiado dos veces, y sigue siendo la misma.
```

```solucion
asientos = ["-", "-", "-"]
asientos[1] = "ana"
asientos[2] = "luis"
asientos[1] = "-"
print(asientos)
```

### 2

```ordena
pide: `ana` y `eva` se cambian el sitio. Ordena las líneas para que salga `['eva', 'luis', 'ana']`. Una sobra.
da: ['eva', 'luis', 'ana']
pista: Antes de pisar el primer asiento hay que guardar quién estaba en él.
bien: Con la que sobra, `ana` ya no estaría en ningún sitio cuando hiciera falta. En Python se escribe también en una línea: `v[0], v[2] = v[2], v[0]`.
```

```lineas
v[2] = guardada
print(v)
v[2] = v[0]
v[0] = v[2]
v = ["ana", "luis", "eva"]
guardada = v[0]
```

```solucion
v = ["ana", "luis", "eva"]
guardada = v[0]
v[0] = v[2]
v[2] = guardada
print(v)
```

### 3

```python
v = [3, 8, 2, 9]
```

```escribe
pide: Escribe debajo un programa que ponga un 0 en la posición del mayor, y enseñe la lista. Con esta, `[3, 8, 2, 0]`.
pista: Recorre las posiciones con `range(len(v))`. Cuando `v[i] == max(v)`, pon ahí un 0 y sal con `break`.
bien: Sin el `break` seguiría: con el 9 fuera, el mayor pasa a ser otro, y podría borrarlo también.
```

```casos
v = [3, 8, 2, 9] => [3, 8, 2, 0]
v = [7, 1, 2] => [0, 1, 2]
v = [5] => [0]
```

```solucion
v = [3, 8, 2, 9]
for i in range(len(v)):
    if v[i] == max(v):
        v[i] = 0
        break
print(v)
```

## Meter y quitar

id: meter-y-quitar
idea: `insert` mete un valor donde le digas. `pop` lo quita, y además te lo da.
mas: python#anadir-y-quitar-elementos

`insert(1, 50)` pone un 50 en la posición 1, y los de detrás se corren un sitio.

`pop()` quita el último, y `pop(0)`, el primero. Lo que quita te lo da, y se puede guardar. Si sabes el valor y no la posición, está `remove(33)`.

```python
cola = [31, 32, 33]
primero = cola.pop(0)
cola.insert(1, 50)
print(primero)
print(cola)
```

```salida
31
[32, 50, 33]
```

```adivina
pide: Son los turnos de una cola. Sin ejecutarlo: ¿cómo queda?
opciones: [50, 32, 33] | [32, 50, 33] | [32, 33, 50]
bien: Al irse el 31, el 32 pasa a la posición 0, y el 50 entra detrás.
```

### 2

```ordena
pide: Una cola: se atiende al primero y, si llega alguien, se pone al final. Ordena las líneas para que salga `luis` y después `['eva', 'ivo']`. Una sobra.
da: luis | ['eva', 'ivo']
pista: Se va `ana`, llega `ivo`, y a quien toca ahora es `luis`.
bien: La que sobra atiende al último en llegar. Así funciona un montón de platos, y no una cola.
```

```lineas
print(cola)
turno = cola.pop(0)
turno = cola.pop()
print(turno)
cola.append("ivo")
cola = ["luis", "eva"]
```

```solucion
cola = ["luis", "eva"]
cola.append("ivo")
turno = cola.pop(0)
print(turno)
print(cola)
```

### 3

```python
veces = 2
```

```escribe
pide: Coge la lista `[1, 2, 3, 4, 5]` y pasa el primero al final tantas veces como diga `veces`. Con 2 sale `[3, 4, 5, 1, 2]`.
pista: En cada vuelta, `v.append(v.pop(0))`: quita el primero, y lo que ha quitado lo pone detrás.
bien: Con 5 queda como al principio, y por eso con 7 sale lo mismo que con 2. Es lo que hace `%`: quedarse con lo que sobra.
```

```casos
veces = 2 => [3, 4, 5, 1, 2]
veces = 0 => [1, 2, 3, 4, 5]
veces = 7 => [3, 4, 5, 1, 2]
```

```solucion
veces = 2
v = [1, 2, 3, 4, 5]
for i in range(veces):
    v.append(v.pop(0))
print(v)
```

## Si está, y dónde

id: si-esta
idea: `in` pregunta si algo está en una lista, e `index` dice en qué posición.
mas: listas#saber-si-algo-esta-y-donde

Por dentro, los dos hacen lo mismo: miran uno por uno desde el principio. `index` da la posición del primero que encuentra.

Si no está, `index` falla con un `ValueError`. Por eso se pregunta antes con `in`, o con `not in` si lo que interesa es que falte.

```python
cola = ["ana", "luis", "eva"]
if "eva" in cola:
    print(cola.index("eva"))
```

```salida
2
```

```cambia
pide: Busca a `ivo`, que no está. En ese caso tiene que salir `No ha venido`.
da: No ha venido
con: ivo
pista: Cambia el nombre en las dos líneas, y añade un `else`.
bien: Prueba a borrar el `if`: `index` se para con un error, porque no tiene ninguna posición que dar.
```

```solucion
cola = ["ana", "luis", "eva"]
if "ivo" in cola:
    print(cola.index("ivo"))
else:
    print("No ha venido")
```

### 2

```python
vistos = []
for n in [3, 5, 3, 7, 5]:
    if n not in vistos:
        vistos.append(n)
print(vistos)
```

```salida
[3, 5, 7]
```

```sigue
pide: Sin ejecutarlo: ¿cuánto vale `vistos` al acabar cada vuelta?
pista: Solo se añade si no estaba. Cuando se repite, la vuelta no cambia nada.
bien: Así se quitan los repetidos sin desordenar los demás.
```

```tabla
n | vistos
3 | [3]
5 | ¿[3, 5]?
3 | ¿[3, 5]?
7 | ¿[3, 5, 7]?
5 | ¿[3, 5, 7]?
```

### 3

```python
v = [4, 7, 4, 9]
```

```escribe
pide: Escribe debajo un programa que diga `hay repetidos` o `todos distintos`.
pista: Ve guardando los que salen en otra lista. Si uno ya estaba en ella, hay repetidos.
bien: También se puede mirar `v.count(n)`, que cuenta cuántas veces está cada uno. Es más corto, y recorre la lista muchas más veces.
```

```casos
v = [4, 7, 4, 9] => hay repetidos
v = [1, 2, 3] => todos distintos
v = [] => todos distintos
v = [5, 6, 6] => hay repetidos
```

```solucion
v = [4, 7, 4, 9]
vistos = []
repetidos = False
for n in v:
    if n in vistos:
        repetidos = True
    vistos.append(n)
if repetidos:
    print("hay repetidos")
else:
    print("todos distintos")
```

## Cambiarlos todos

id: cambiarlos-todos
idea: Para cambiar los valores de una lista hacen falta sus posiciones, y no basta con recorrerlos.
mas: python#recorrer-una-lista-sabiendo-la-posicion

Este programa quería doblarlos, y no dobla ninguno. En cada vuelta, `n` es un nombre para el valor que toca. `n = n * 2` le da a ese nombre otro valor, y la lista ni se entera.

Lo que cambia la lista es `v[i] = …`. Y las posiciones salen de `range(len(v))`, que con tres valores da 0, 1 y 2.

```python
v = [1, 2, 3]
for n in v:
    n = n * 2
print(v)
```

```salida
[1, 2, 3]
```

```cambia
pide: Haz que los doble de verdad, en la misma lista.
da: [2, 4, 6]
con: v
pista: `for i in range(len(v)):` y, dentro, `v[i] = v[i] * 2`.
bien: Si la lista de antes no te hace falta, `v = [n * 2 for n in v]` es más corto. Crea otra y le pone el mismo nombre.
```

```solucion
v = [1, 2, 3]
for i in range(len(v)):
    v[i] = v[i] * 2
print(v)
```

### 2

```python
v = [3, 1, 4, 1, 5]
for i in range(1, len(v)):
    v[i] = v[i] + v[i - 1]
print(v)
```

```salida
[3, 4, 8, 9, 14]
```

```sigue
pide: Sin ejecutarlo: ¿cuánto vale `v[i]` al acabar cada vuelta?
pista: El de la izquierda ya ha cambiado. En la segunda vuelta, `v[1]` vale 4, y no 1.
bien: Son las sumas acumuladas: en cada sitio está la suma de todos hasta ahí. El último es el total.
```

```tabla
i | v[i]
1 | 4
2 | ¿8?
3 | ¿9?
4 | ¿14?
```

### 3

```python
v = [4, -2, 7, -5]
```

```escribe
pide: Escribe debajo un programa que ponga a 0 los negativos, en la misma lista, y la enseñe.
pista: Recorre las posiciones. Dentro, `if v[i] < 0:` y, si se cumple, `v[i] = 0`.
bien: La lista mide lo mismo que antes. Cambiar los valores mientras se recorre no da problemas. Quitarlos, sí: es la página siguiente.
```

```casos
v = [4, -2, 7, -5] => [4, 0, 7, 0]
v = [-1] => [0]
v = [1, 2] => [1, 2]
```

```solucion
v = [4, -2, 7, -5]
for i in range(len(v)):
    if v[i] < 0:
        v[i] = 0
print(v)
```

## Quitar mientras recorres

id: quitar-y-recorrer
idea: Si quitas valores de una lista mientras la recorres, el bucle se salta algunos.
mas: python#quedarse-con-los-que-cumplen-algo

Este programa quería quitar los pares, y ha dejado un 4. El `for` va mirando posiciones: la 0, la 1, la 2. Al quitar el primer 4, los demás se corren un sitio, y el segundo 4 pasa a la posición 0. Pero el `for` ya va por la 1.

No falla ni avisa. Y con otra lista, sin dos pares seguidos, habría salido bien.

```python
v = [4, 4, 5, 6]
for n in v:
    if n % 2 == 0:
        v.remove(n)
print(v)
```

```salida
[4, 5]
```

```cambia
pide: Arréglalo: solo tiene que quedar el 5.
da: [5]
con: for
pista: No quites nada. Haz una lista nueva con los que se quedan: `[n for n in v if …]`.
bien: Es la regla: se recorre una lista y se construye otra. Si hay que quitar de verdad, se recorre una copia, con `v.copy()`.
```

```solucion
v = [4, 4, 5, 6]
print([n for n in v if n % 2 != 0])
```

## Una función puede cambiar tu lista

id: funcion-cambia
idea: Una función no recibe una copia de la lista, sino la misma.
mas: python#copiar-una-lista-de-verdad

Es lo de «Dos nombres, una lista»: `v`, dentro de la función, es otro nombre para `cola`. Lo que le haga ahí dentro se ve fuera.

Con un número no pasa, porque no se puede cambiar por dentro. Para que nadie se lleve una sorpresa, una función hace una de las dos cosas: cambia la lista o devuelve otra.

```python
def atender(v):
    print("Pasa", v.pop(0))


cola = ["ana", "luis", "eva"]
atender(cola)
atender(cola)
print(cola)
```

```salida
Pasa ana
Pasa luis
['eva']
```

```adivina
pide: Sin ejecutarlo: ¿qué queda en `cola` al final?
opciones: ['ana', 'luis', 'eva'] | ['eva'] | ['luis', 'eva']
bien: Cada llamada quita uno de la lista de verdad.
```

### 2

```python
def mediana(v):
    v.sort()
    return v[len(v) // 2]


llegada = [7, 9, 4]
print(mediana(llegada))
print("Llegó primero:", llegada[0])
```

```salida
7
Llegó primero: 4
```

```cambia
pide: El primero en llegar fue el 7. La función desordena una lista que no es suya: arréglala.
da: 7 | Llegó primero: 7
con: def
pista: Dentro, `v = sorted(v)` crea otra lista, y la de fuera se queda como estaba.
bien: Quien llama a `mediana` espera un número, y no que le toquen sus datos.
```

```solucion
def mediana(v):
    v = sorted(v)
    return v[len(v) // 2]


llegada = [7, 9, 4]
print(mediana(llegada))
print("Llegó primero:", llegada[0])
```

### 3

```python
# Escribe aquí tu función


v = [3, 8, 2]
print(sin_el_mayor(v), v)
```

```salida
NameError: name 'sin_el_mayor' is not defined
```

```escribe
pide: Escribe `sin_el_mayor`, que reciba una lista y devuelva otra igual, pero sin el número más grande. La que recibe no puede cambiar.
pista: Haz una copia con `v.copy()`, quítale `max(v)` con `remove` y devuélvela.
bien: El programa enseña también la de fuera, y sigue entera. Quitándolo de `v` directamente, habrían salido las dos sin él.
```

```casos
v = [3, 8, 2] => [3, 2] [3, 8, 2]
v = [5] => [] [5]
v = [9, 1, 9] => [1, 9] [9, 1, 9]
```

```solucion
def sin_el_mayor(v):
    otra = v.copy()
    otra.remove(max(v))
    return otra


v = [3, 8, 2]
print(sin_el_mayor(v), v)
```

## Una tupla: devolver dos cosas

id: tupla
idea: Con comas entre ellos, varios valores van juntos en una tupla: como una lista, pero no se puede cambiar.
mas: ficha/euclides-extendido

Sirve sobre todo para que una función devuelva dos cosas. `return 2, 9` devuelve una sola, que es la tupla `(2, 9)`.

Al recibirla se reparte: con `menor, mayor = …`, el primer nombre se queda el primer valor, y el segundo, el otro. Tiene que haber tantos nombres como valores. Con los corchetes se mira igual que una lista: `t[0]`.

```python
def extremos(v):
    return min(v), max(v)


menor, mayor = extremos([4, 9, 2])
print(mayor - menor)
print(extremos([4, 9, 2]))
```

```salida
7
(2, 9)
```

```cambia
pide: Haz que la función devuelva además, en último lugar, cuántos valores hay. Tiene que salir `(2, 9, 3)`.
da: 7 | (2, 9, 3)
con: return
pista: Otra coma en el `return`. Y ahora son tres valores: donde se reparten hacen falta tres nombres.
bien: Con dos nombres para tres valores, Python se para: no sabe qué hacer con el que sobra.
```

```solucion
def extremos(v):
    return min(v), max(v), len(v)


menor, mayor, cuantos = extremos([4, 9, 2])
print(mayor - menor)
print(extremos([4, 9, 2]))
```

### 2

```ordena
pide: Una función que reparte los segundos en minutos y segundos. Ordena las líneas para que salga `8 min y 20 s`. Una sobra.
da: 8 min y 20 s
pista: Primero la función entera. Después, la llamada, que reparte en dos nombres lo que le devuelven.
bien: Al llegar a un `return`, la función se acaba. Con dos seguidos, el segundo no se hace nunca.
```

```lineas
print(f"{m} min y {s} s")
    return segundos // 60
m, s = repartir(500)
    return segundos // 60, segundos % 60
def repartir(segundos):
```

```solucion
def repartir(segundos):
    return segundos // 60, segundos % 60


m, s = repartir(500)
print(f"{m} min y {s} s")
```

### 3

```python
# Escribe aquí tu función


print(el_mayor([4, 9, 2]))
```

```salida
NameError: name 'el_mayor' is not defined
```

```escribe
pide: Escribe `el_mayor`, que reciba una lista y devuelva dos cosas: el número más grande y su posición. Con esta, `(9, 1)`.
pista: El más grande es `max(v)`, y su posición la dice `v.index(…)`.
bien: Son dos pasadas por la lista. Con un bucle que guarde el mejor y su posición bastaría una.
```

```casos
el_mayor([4, 9, 2]) => (9, 1)
el_mayor([7]) => (7, 0)
el_mayor([1, 5, 5]) => (5, 1)
```

```solucion
def el_mayor(v):
    mayor = max(v)
    return mayor, v.index(mayor)


print(el_mayor([4, 9, 2]))
```

## Cuando no hay respuesta

id: sin-respuesta
idea: Si una función no tiene nada que devolver, puede devolver `None`, que quiere decir «nada».
mas: ficha/busqueda-binaria

Aquí se busca un 8, y no está. El bucle acaba sin pasar por el `return`, y una función que termina sin devolver nada da `None`. Se pregunta con `is None`, y no con `==`.

Devolver un 0 sería peor: el 0 es una posición de verdad, la primera. Quien llama creería que lo ha encontrado.

```python
def donde(v, x):
    for i in range(len(v)):
        if v[i] == x:
            return i


print(donde([4, 7, 9], 9))
print(donde([4, 7, 9], 8))
```

```salida
2
None
```

```cambia
pide: En lugar de `None`, que la segunda línea diga `No está`. La función se queda como está.
da: 2 | No está
con: is
pista: Guarda lo que devuelve: `sitio = donde([4, 7, 9], 8)`. Después, `if sitio is None:`.
bien: Con `if not sitio:` parecería que va igual. Pero el 0 también cuenta como `False`, y buscar el 4 diría que no está.
```

```solucion
def donde(v, x):
    for i in range(len(v)):
        if v[i] == x:
            return i


print(donde([4, 7, 9], 9))
sitio = donde([4, 7, 9], 8)
if sitio is None:
    print("No está")
```

## Desde cero: el primer asiento libre

id: asiento
idea: Recorrer, preguntar, cambiar y devolver. Lo escribes tú.

Los asientos de un autobús son una lista, y un guion es uno libre. Escribe `sentar(asientos, nombre)`:

1. Mira los asientos desde el primero.
2. En el primero que esté libre, apunta el nombre.
3. Devuelve qué asiento es, contando desde 0.
4. Si está lleno, que no devuelva nada.

```python
# Escribe aquí tu función


autobus = ["ana", "-", "-"]
print(sentar(autobus, "ivo"), autobus)
```

```salida
NameError: name 'sentar' is not defined
```

```escribe
pide: Escribe la función en lugar de la primera línea. Abajo ya está la prueba.
pista: Recorre `range(len(asientos))`. Dentro del `if` van dos líneas: cambiar ese asiento y `return i`.
bien: El `return` acaba la función, y por eso nadie ocupa dos sitios. Hace lo mismo que un `break`, y además contesta.
```

```casos
autobus = ["ana", "-", "-"] => 1 ['ana', 'ivo', '-']
autobus = ["-"] => 0 ['ivo']
autobus = ["ana", "luis"] => None ['ana', 'luis']
```

```solucion
def sentar(asientos, nombre):
    for i in range(len(asientos)):
        if asientos[i] == "-":
            asientos[i] = nombre
            return i


autobus = ["ana", "-", "-"]
print(sentar(autobus, "ivo"), autobus)
```
