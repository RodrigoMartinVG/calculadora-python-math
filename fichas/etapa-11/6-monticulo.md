# Montículo
con: Monticulo
funcion: los_menores
entradas: numeros = [7, 4, 9, 2, 6, 3], cuantos = 2
columnas: numero, monticulo.datos
resumen: Da los números más pequeños de una lista, sin ordenar los demás.
aprendes: a tener siempre a mano el más urgente, sin gastar tiempo en ordenar al resto.

## A mano

En urgencias, a cada persona le dan un número al entrar: el 1 es lo más grave. No se atiende por orden de llegada, sino a quien peor está. Y no paran de llegar.

¿Hace falta tenerlos a todos en orden? No. **Solo importa quién entra ahora.** Que después vaya el del 7 o el del 9 da igual: antes de que les toque habrán llegado otros.

Así que se sientan en forma de árbol, con una sola regla: **nadie tiene debajo a alguien más urgente**. Entre los que están al lado, no hay regla.

```dibujo
monticulo
```

Cuando el 2 llega, sube cambiándose con quien tenga encima, mientras sea más urgente. Al 9 ni se le pregunta.

**Ahora tú.** Que entre el 2 a la consulta. Para no dejar un hueco arriba, sube **el último**, el 7, y desde ahí baja hasta donde le toque. Tiene debajo a dos: ¿con cuál se cambia, y por qué no vale el otro?

```respuesta
Con el **4**, el más urgente de los dos. Si subiera el 9, tendría debajo al 4, que va antes, y se rompería la regla. Queda el 4 arriba, y debajo, el 7 y el 9.
```

```datos
los_menores([4, 7, 9, 2], 1) == [2] = True
los_menores([4, 7, 9, 2], 2) == [2, 4] = True
los_menores([4, 7, 9, 2], 4) == [2, 4, 7, 9] = True
```

## Predecir

El árbol no tiene nodos ni flechas. Es **una lista normal**, leída por pisos: el 2, luego el 4 y el 9, luego el 7. Como no hay huecos, la posición de cada uno dice quién tiene encima: el de la posición `i` está debajo del de `(i - 1) // 2`.

```partes
6-7: El nuevo, al final de la lista
8-11: Mientras sea menor que el de encima, se cambian
14-15: Sale el de arriba, y el último ocupa su sitio
17-20: De los dos que tiene debajo, el más pequeño
21-24: Si es menor que él, se cambian, y sigue bajando
31-33: Todos al montículo
34-37: Sacar el menor, tantas veces como se pida
```

```predecir
pregunta: ¿En qué posición de la lista está el que hay **encima** del de la posición 11?
respuesta: 5
comprobar: da (11 - 1) // 2
si 6: Debajo del 6 están el 13 y el 14.
si 10: El 10 está al otro lado, debajo del 4.
si 12: Ese es el de al lado. Los dos tienen encima al mismo.
si 23: Ese es uno de los que tiene debajo.
si 4: Debajo del 4 están el 9 y el 10.
pista: Haz la cuenta de la línea 9.
explicacion: (11 − 1) // 2 son 5. Y al revés: debajo del 5 están 2 · 5 + 1 y 2 · 5 + 2, el 11 y el 12.
```

```predecir
pregunta: En un montículo hay un millón de números. Llega uno menor que todos. ¿Cuántas veces se cambia de sitio?
respuesta: 19
comprobar: da len(bin(1000001)) - 3
si 1000000: Solo se compara con los que tiene justo encima, y no con todos.
si 500000: Con cada cambio no adelanta a uno: sube un piso entero.
si 20: Son los pisos que hay. Para subir del último al primero hay que dar un paso menos.
si 1000: Muchos menos. En cada piso caben el doble que en el de encima.
pista: ¿Cuántos pisos hacen falta para un millón, si en cada uno caben el doble que en el anterior?
explicacion: Un millón cabe en 20 pisos. Entra en el de abajo y sube 19.
```

```repaso
pregunta: ¿Cuántos cambios de sitio hay al **meter** los números en `los_menores({numeros}, {cuantos})`? Es la línea 10.
comprobar: veces 10 los_menores({numeros}, {cuantos})
con: [3, 2, 1], 1; [1, 2, 3], 1; [4, 3, 2, 1], 1; [2, 1, 3], 1; [2, 3, 1, 0], 1; [3, 1, 2], 1
pista: Mételos de uno en uno. Cada uno entra el último y sube mientras tenga encima a uno mayor.
explicacion: Los que llegan siendo los menores suben hasta arriba. Los demás se quedan por el camino.
```

## Ejecutar

El árbol y, debajo, la lista. Son la misma cosa: cuando dos se cambian en uno, se cambian en la otra.

```frases
31: Prepara un montículo sin nadie.
32 si len(numeros) == 0: No ha llegado nadie.
32 si veces[32] > len(numeros): Ya han entrado todos. El menor está arriba.
32: Llega el {numeros[veces[32] - 1]}.
33: El {numero} se sienta en el primer sitio libre. Desde ahí subirá lo que le toque.
8 si i == 0: El {dato} está arriba del todo.
8 si self.datos[i] < self.datos[(i - 1) // 2]: El {dato} es menor que el {self.datos[(i - 1) // 2]}, que está encima.
8: El {dato} no es menor que el {self.datos[(i - 1) // 2]}, que está encima. Ahí se queda.
10: Se cambian el {self.datos[i]} y el {self.datos[arriba]}.
34: Ahora, a sacar. Todavía no ha salido ninguno.
35 si len(salida) >= cuantos: Ya están los que se pedían.
35 si len(monticulo.datos) == 0: No queda nadie más.
35: {"Falta" if cuantos - len(salida) == 1 else "Faltan"} {cuantos - len(salida)}. El siguiente es el de arriba.
36 si len(monticulo.datos) == 1: Sale el {monticulo.datos[0]}, y no queda nadie.
36: Sale el {monticulo.datos[0]}. A su sitio sube el último, el {monticulo.datos[-1]}.
21 si self.datos[i] <= self.datos[abajo]: Debajo del {self.datos[i]}, el menor es el {self.datos[abajo]}. Está bien puesto.
21: Debajo del {self.datos[i]}, el menor es el {self.datos[abajo]}. Tiene que subir.
23: Se cambian el {self.datos[i]} y el {self.datos[abajo]}.
37: Ya se puede contestar.
fin si len(monticulo.datos) == 0: Devuelve {valor}. Han salido todos.
fin: Devuelve {valor}. Los demás siguen ahí sin ordenar, y no hacía falta.
```

```pregunta
36 si veces[36] == 1 and len(monticulo.datos) > 3 and monticulo.datos[1] != monticulo.datos[2] and monticulo.datos[-1] > min(monticulo.datos[1:3]): Sale el {monticulo.datos[0]}, y arriba se pone el último, el {monticulo.datos[-1]}. ¿Con cuál se va a cambiar?
opciones: {sorted(set(monticulo.datos[1:-1]))}
respuesta: {min(monticulo.datos[1:3])}
comprobar: {luego(23)["self"].datos[luego(23)["abajo"]]}
acierto: Sí. Es el único que puede estar arriba.
fallo si dicha in monticulo.datos[1:3]: Está debajo de él, pero si sube ese, tendría debajo al {buena}, que es menor.
fallo: Solo se cambia con los que tiene justo debajo.
```

Pide los seis en lugar de dos. ¿En qué orden salen? Pon después los números de mayor a menor, y mira cuánto trabajo hay al meterlos.

## Entender

**Por qué el de arriba es siempre el menor.** Cada uno es menor o igual que los que tiene debajo. Y esos, que los suyos. Bajando así se llega a todos: el de arriba no puede ser mayor que ninguno.

**Por qué no están en orden.** Porque nadie lo ha pedido. Entre el 4 y el 9, que están al lado, no hay regla, y eso es lo que se ahorra. Ordenar es contestar a **todas** las preguntas; aquí solo se contesta a una, las veces que haga falta.

**Por qué cabe en una lista.** El árbol se llena por pisos y de izquierda a derecha, sin dejar huecos. Entonces no hace falta guardar quién está debajo de quién: se calcula. Por eso al sacar el primero sube el último, y no uno de los de debajo: es el único que se puede quitar sin dejar un hueco.

**De dónde viene.** Es de 1964, de J. W. J. Williams, que lo inventó para ordenar: se mete todo y se va sacando el menor. Ordenar así se llama *Heapsort*. Lo de tener siempre a mano al más urgente resultó más útil que lo de ordenar.

```lineas
1: Una clase nueva: un montículo.
2: Se crea sin nada.
3: Es una lista normal.
5: Mete un dato.
6: Lo pone al final.
7: En qué posición ha quedado.
8: Mientras no esté arriba del todo y sea menor que el que tiene encima…
9: …mira en qué posición está el de encima…
10: …y se cambian.
11: Ahora está un piso más arriba.
13: Quita el menor y lo devuelve.
14: El primero y el último se cambian.
15: Ahora el menor está al final, y quitar el último no mueve a nadie.
16: El que ha subido está en la posición 0.
17: Mientras tenga a alguien debajo.
18: El de debajo, a la izquierda.
19: ¿Hay otro a la derecha, y es más pequeño?
20: Entonces interesa ese.
21: ¿Ya es menor que los dos?
22: Está en su sitio.
23: Si no, se cambian.
24: Ahora está un piso más abajo.
25: Devuelve el que se quitó.
27: Lo que contesta a `len(monticulo)`.
28: Cuántos hay.
30: Define la función. Recibe los números y cuántos se quieren.
31: Un montículo vacío.
32: Recorre los números.
33: Mete cada uno.
34: Los que van saliendo.
35: Mientras falten y queden.
36: Saca el menor.
37: Devuelve los que han salido.
```

En la línea 19, primero se pregunta si hay alguien a la derecha. Si se mirara antes cuál es menor, con dos números daría un `IndexError`.

## Cambiar

Ahora, los más grandes. Escribe `los_mayores`, **sin tocar la clase**. Solo cambia lo que metes y lo que sacas.

```cambiar
funcion: los_mayores
pista: Si le cambias el signo a todos, ¿cuál es el menor? El de 7, 4 y 9 pasa a ser el −9.
casos: los_mayores([7, 4, 9, 2], 2) = [9, 7]; los_mayores([5, 5, 1], 2) = [5, 5]; los_mayores([3], 5) = [3]; los_mayores([], 2) = []; los_mayores([-1, -5], 1) = [-1]
```

```inicio
def los_mayores(numeros, cuantos):
    monticulo = Monticulo()
    for numero in numeros:
        monticulo.poner(numero)
    salida = []
    while len(salida) < cuantos and len(monticulo) > 0:
        salida.append(monticulo.quitar())
    return salida
```

```solucion
def los_mayores(numeros, cuantos):
    monticulo = Monticulo()
    for numero in numeros:
        monticulo.poner(-numero)
    salida = []
    while len(salida) < cuantos and len(monticulo) > 0:
        salida.append(-monticulo.quitar())
    return salida
```

Es un truco que vas a ver mucho: en lugar de cambiar la herramienta, se cambian los datos al entrar y se deshace al salir.

## Llevar al límite

```limite
los_menores([3, 1, 2], 10) = [1, 2, 3] | Correcto. Se piden diez y hay tres: da los tres.
los_menores([3, 1, 3, 1], 3) = [1, 1, 3] | Correcto. Los repetidos no se pierden.
Monticulo().quitar() = IndexError | Correcto. No hay nadie a quien sacar, y se detiene.
los_menores([(2, "Leo"), (1, "Zoe"), (1, "Ana")], 2) = [(1, 'Ana'), (1, 'Zoe')] | Falla. Zoe y Ana son igual de urgentes, y Zoe llegó antes. Pero pasa Ana: con la misma urgencia, se comparan los nombres.
```

```arreglo
caso: los_menores([(2, "Leo"), (1, "Zoe"), (1, "Ana")], 2)
pista: Las parejas se comparan por lo primero y, si empatan, por lo segundo. ¿Qué tendría que ir en segundo lugar?
idea: En qué momento llegó. Entre la urgencia y el nombre se mete un número que va subiendo, y ese no se repite nunca.
prueba: atender_por_llegada([(2, "Leo"), (1, "Zoe"), (1, "Ana")]) = ["Zoe", "Ana", "Leo"]; atender_por_llegada([]) = []; atender_por_llegada([(1, "b"), (1, "a"), (1, "c")]) = ["b", "a", "c"]
```

```arreglado
atender_por_llegada
```

**Ya sabes** tener siempre el primero a mano sin ordenar a los demás.

**Hoy**, cuando el mapa del teléfono te busca un camino, tiene un montículo con los cruces a los que puede llegar, y cada vez sigue por el que está más cerca. Lo vas a hacer en la etapa que viene.

## Variantes

La primera es la que se escribe sin pensar, y casi siempre está bien. La segunda guarda diez aunque lleguen mil millones.

### Ordenando todo

```variante
funcion: los_menores_ordenando
tipo: Punto de partida
mide: renglones = 33 + 36; renglones = 2
datos: [7, 4, 9, 2, 6, 3], 2; [1, 2, 3, 4, 5, 6, 7, 8], 3; [8, 7, 6, 5, 4, 3, 2, 1], 3
iguales: cuantos >= 0
```

```predecir
pregunta: Quieres los 10 menores de una lista de 1000. ¿Cuántos números ordena para nada?
respuesta: 990
comprobar: da 1000 - len(los_menores_ordenando(list(range(1000)), 10))
si 10: Esos son los que sí hacen falta.
si 1000: Los ordena todos, y diez sirven.
si 0: `sorted` no sabe que solo quieres diez.
pista: `sorted` los pone todos en orden, y después se cogen los diez primeros.
explicacion: Los 990 que no se van a mirar también quedan en su sitio exacto.
```

Una línea, y `sorted` es muy rápido. Si ya los tienes todos, le gana a tu montículo, sean mil o cien mil: está escrito en C. Lo que no puede hacer es atender a quien **va llegando**: con cada uno habría que ordenar otra vez.

### Guardando solo los que hacen falta

Si quieres diez, basta con guardar diez. Cuando llega uno nuevo, se compara con **el peor de los guardados**. Si es mejor, ocupa su sitio. Hace falta un montículo con el mayor arriba: el truco del signo, otra vez.

```variante
funcion: los_menores_de_paso
tipo: Otra idea
mide: entran en el montículo = 33; entran en el montículo = 5 + 8
datos: [7, 4, 9, 2, 6, 3], 2; [1, 2, 3, 4, 5, 6, 7, 8], 3; [8, 7, 6, 5, 4, 3, 2, 1], 3
iguales: cuantos >= 0
```

```predecir
pregunta: Llegan 1000 números, **de mayor a menor**, y quieres los 10 menores. ¿Cuántas veces se cambia uno guardado por otro? Es la línea 8.
respuesta: 990
comprobar: veces 8 los_menores_de_paso(list(range(1000, 0, -1)), 10)
si 0: Eso pasaría si llegaran de menor a mayor: los diez primeros ya serían los buenos.
si 10: Esos son los que entran al principio, por la línea 5.
si 1000: Los diez primeros no quitan a nadie.
pista: Cada número que llega es menor que todos los de antes. ¿A cuántos tiene que echar?
explicacion: Todos entran, y los diez primeros sin echar a nadie. Si llegan mezclados son muchos menos: unas decenas.
```

En la memoria nunca hay más de diez. Se puede leer un archivo que no cabe en el ordenador, línea a línea, y saber cuáles son las diez mejores.

### Cuál usar

| Si… | Usa |
|---|---|
| Van llegando mientras otros salen | `los_menores`: el montículo |
| Los tienes todos y son unos miles | `los_menores_ordenando` |
| Son muchísimos y quieres pocos | `los_menores_de_paso` |
| Hay empates y tiene que contar quién llegó antes | `atender_por_llegada`, el arreglo de «Llevar al límite» |
| Es para un programa de verdad | `heapq`. Es lo que sigue, «En la práctica» |

## En la práctica

Python trae los montículos en `heapq`. En inglés se llaman *heap*, que es un montón de cosas echadas unas encima de otras.

### Lo que se usa

```python
import heapq

espera = []
for persona in [(2, "Leo"), (1, "Zoe"), (3, "Ana")]:
    heapq.heappush(espera, persona)
print(heapq.heappop(espera))
heapq.nsmallest(2, [7, 4, 9, 2, 6, 3])
```

```salida
(1, 'Zoe')
[2, 3]
```

```python-nuevo
`heapq.heappush()`: Mete un dato en un montículo, que es una lista normal.
`heapq.heappop()`: Saca el menor.
`heapq.nsmallest()`: Los menores de una lista, en orden. Primero cuántos y después la lista.
`heapq.heapify()`: Convierte en montículo una lista cualquiera, en el sitio.
```

### Qué hace distinto

No hay ninguna clase: son funciones que trabajan sobre **tu** lista. Y `nsmallest` no mete todos: es la variante de guardar solo los que hacen falta.

### Cuánto se gana

```ventaja
pregunta: Los 10 menores de 100 000 números. ¿Cuánto más rápido será `nsmallest`?
una: los_menores(numeros, 10)
otra: nsmallest(10, numeros)
crece: números
con: 100, 10000, 100000
hasta: 200000
importa: import random
importa: from heapq import nsmallest
prepara: numeros = random.sample(range(10 * n), n)
da: 6 a 120
al crecer: se detiene
explicacion: Unas diez veces. La tuya mete los cien mil en el montículo. `nsmallest` guarda diez, y a casi todos los demás los descarta con una sola comparación.
```

### Qué límites quita

```destinos
los_menores([(2, "Leo"), (1, "Zoe"), (1, "Ana")], 2) = [(1, 'Ana'), (1, 'Zoe')] → heapq.nsmallest(2, [(2, "Leo"), (1, "Zoe"), (1, "Ana")], key=lambda p: p[0]) = [(1, 'Zoe'), (1, 'Ana')] | Desaparece | Con `key` solo mira la urgencia, y quienes empatan salen como llegaron. Con `heappush` no hay `key`: hay que meter el número de llegada, como hiciste tú.
heapq.heappop([5, 1, 2]) = 5 | Aparece | Se fía de ti. Si la lista no era un montículo, saca el primero, sea el menor o no, **sin avisar**. Antes hay que pasarla por `heapify`.
```

### Una costumbre: no hacer más de lo que te piden

Si te piden el menor, no ordenes. Si te preguntan si hay alguno, no los cuentes. Python tiene herramientas que **paran en cuanto lo saben**:

```python
def es_alto(n):
    print("miro el", n)
    return n > 5


any(es_alto(n) for n in [3, 8, 1, 9, 2])
```

```salida
miro el 3
miro el 8
True
```

De cinco, ha mirado dos. Con `len([n for n in numeros if es_alto(n)]) > 0` la respuesta es la misma, y los habría mirado todos.

### Cuándo escribir la tuya

Nunca hace falta: `heapq` viene con Python. Lo que hay que saber es **cuándo** usarlo. La pista es una frase: «de todos los que tengo, dame siempre el que más o el que menos, mientras siguen llegando».

## Resolver

Cuatro problemas, de menos a más, y al final una función con un fallo, para romperla. No hacen falta para seguir.

### Muchas listas en una

Cada tienda de una cadena manda sus ventas del día, ya ordenadas por la hora. Hay que juntarlas todas en una sola lista, en orden. Escribe `juntar_listas`.

Basta con tener en el montículo **la primera de cada una**: la menor de todas tiene que estar ahí.

```problema
clase: Usarlo
casos: juntar_listas([[1, 4], [2, 3], [0, 9]]) = [0, 1, 2, 3, 4, 9]; juntar_listas([[], [1]]) = [1]; juntar_listas([]) = []; juntar_listas([[5]]) = [5]; juntar_listas([[1, 1], [1]]) = [1, 1, 1]; juntar_listas([[7, 8], [1, 2, 3]]) = [1, 2, 3, 7, 8]
pista: Este código saca la primera de cada lista y nada más. Cuando sale una, ¿quién tiene que ocupar su lugar?
pista: La siguiente de **su misma** lista, si la hay: `monticulo.poner((listas[cual][donde + 1], cual, donde + 1))`.
```

```empieza
def juntar_listas(listas):
    monticulo = Monticulo()
    for cual, lista in enumerate(listas):
        if len(lista) > 0:
            monticulo.poner((lista[0], cual, 0))
    salida = []
    while len(monticulo) > 0:
        dato, cual, donde = monticulo.quitar()
        salida.append(dato)
    return salida
```

```resuelto
def juntar_listas(listas):
    monticulo = Monticulo()
    for cual, lista in enumerate(listas):
        if len(lista) > 0:
            monticulo.poner((lista[0], cual, 0))
    salida = []
    while len(monticulo) > 0:
        dato, cual, donde = monticulo.quitar()
        salida.append(dato)
        if donde + 1 < len(listas[cual]):
            monticulo.poner((listas[cual][donde + 1], cual, donde + 1))
    return salida
```

Es la mezcla de Mergesort con más de dos listas. Python la trae como `heapq.merge`. Así se ordena lo que no cabe en la memoria: por trozos, y al final se juntan.

### ¿Cuántas salas hacen falta?

En una oficina hay reuniones, cada una con su hora de empezar y de acabar. Escribe `salas`, que dice cuántas salas hacen falta como mínimo. Si una acaba a las 11, a las 11 puede empezar otra en la misma.

```problema
clase: Usarlo
casos: salas([(9, 11), (10, 12), (11, 13)]) = 2; salas([(9, 10), (10, 11), (11, 12)]) = 1; salas([(9, 12), (9, 12), (9, 12)]) = 3; salas([]) = 0; salas([(13, 14), (9, 17), (10, 11)]) = 2; salas([(9, 10), (12, 13), (12, 14)]) = 2
pista: En el montículo está a qué hora queda libre cada sala. Este código abre una nueva con cada reunión. ¿Cuándo no hace falta?
pista: Cuando la que antes acaba ya ha acabado: `acaban.datos[0] <= empieza`. Entonces se quita, y se pone otra vez con su nueva hora.
```

```empieza
def salas(reuniones):
    acaban = Monticulo()
    for empieza, acaba in sorted(reuniones):
        acaban.poner(acaba)
    return len(acaban)
```

```resuelto
def salas(reuniones):
    acaban = Monticulo()
    for empieza, acaba in sorted(reuniones):
        if len(acaban) > 0 and acaban.datos[0] <= empieza:
            acaban.quitar()
        acaban.poner(acaba)
    return len(acaban)
```

Solo se mira la sala que antes queda libre. Si esa sigue ocupada, las demás también. Era lo que faltaba en las ventanillas de la cola, cuando cada persona tarda distinto.

### Juntar tablones

Hay que unir varios tablones en uno solo. Cada unión se cobra según **lo largo que quede**: unir uno de 4 y uno de 6 cuesta 10. Escribe `unir_tablones`, que devuelve lo menos que se puede pagar.

```problema
clase: Darle la vuelta
casos: unir_tablones([1, 1, 1, 1]) = 8; unir_tablones([8, 4, 6, 12]) = 58; unir_tablones([5]) = 0; unir_tablones([]) = 0; unir_tablones([3, 2]) = 5; unir_tablones([2, 2, 3, 3]) = 20
pista: Este código va añadiendo tablones siempre al mismo, y así los primeros se pagan una y otra vez. ¿Qué dos conviene unir en cada momento?
pista: Los dos más cortos **que haya entonces**. El que resulta es un tablón más: devuélvelo al montículo y vuelve a elegir.
```

```empieza
def unir_tablones(largos):
    tablones = Monticulo()
    for largo in largos:
        tablones.poner(largo)
    pagado = 0
    unido = tablones.quitar() if len(tablones) > 0 else 0
    while len(tablones) > 0:
        unido += tablones.quitar()
        pagado += unido
    return pagado
```

```resuelto
def unir_tablones(largos):
    tablones = Monticulo()
    for largo in largos:
        tablones.poner(largo)
    pagado = 0
    while len(tablones) > 1:
        unido = tablones.quitar() + tablones.quitar()
        pagado += unido
        tablones.poner(unido)
    return pagado
```

Es la mitad de cómo se comprime un archivo `.zip`. Primero se quitan los trozos repetidos, y después se hace esto: en lugar de tablones hay letras, y en lugar de su largo, cuántas veces salen; las que menos salen se unen antes, y les toca un código más largo. Se le ocurrió a David Huffman en 1951, para librarse del examen final.

### El de en medio

Mientras llegan datos, quieres saber en cada momento **el de en medio**: el que tiene la mitad por debajo y la mitad por encima. Escribe `el_de_en_medio`, que devuelve el de cada momento. Si son pares, el menor de los dos de en medio.

Ordenar cada vez es demasiado. La idea son **dos montículos**: en uno, la mitad de abajo, con el mayor a mano; en el otro, la de arriba, con el menor a mano.

```problema
clase: Combinarlo
casos: el_de_en_medio([5, 1, 9, 3]) = [5, 1, 5, 3]; el_de_en_medio([1, 2, 3, 4, 5]) = [1, 1, 2, 2, 3]; el_de_en_medio([5, 4, 3, 2, 1]) = [5, 4, 4, 3, 3]; el_de_en_medio([]) = []; el_de_en_medio([7, 7, 7]) = [7, 7, 7]; el_de_en_medio([2, 8, 1]) = [2, 2, 2]
pista: Este código reparte bien, pero puede acabar con todos en el mismo lado. Para que el de en medio esté a mano, `abajo` tiene que tener los mismos que `arriba`, o uno más.
pista: Después de repartir, compara cuántos hay. Si `arriba` tiene más, pasa uno a `abajo`: `abajo.poner(-arriba.quitar())`. Si `abajo` tiene dos más, al revés.
```

```empieza
def el_de_en_medio(numeros):
    abajo, arriba = Monticulo(), Monticulo()
    salida = []
    for numero in numeros:
        if len(abajo) == 0 or numero <= -abajo.datos[0]:
            abajo.poner(-numero)
        else:
            arriba.poner(numero)
        salida.append(-abajo.datos[0])
    return salida
```

```resuelto
def el_de_en_medio(numeros):
    abajo, arriba = Monticulo(), Monticulo()
    salida = []
    for numero in numeros:
        if len(abajo) == 0 or numero <= -abajo.datos[0]:
            abajo.poner(-numero)
        else:
            arriba.poner(numero)
        if len(arriba) > len(abajo):
            abajo.poner(-arriba.quitar())
        elif len(abajo) > len(arriba) + 1:
            arriba.poner(-abajo.quitar())
        salida.append(-abajo.datos[0])
    return salida
```

Es la **mediana** de la etapa 4, y ahora sin ordenar otra vez con cada dato que llega.

### Siempre por la izquierda

Quien la escribió metió el montículo dentro de la función, y al bajar se ahorró una comparación. En los tres casos de abajo acierta.

```rompe
casos: los_menores([7, 4, 9, 2], 2) = [2, 4]; los_menores([1, 2, 3], 3) = [1, 2, 3]; los_menores([5], 1) = [5]
rompe: [4, 7, 5, 8, 9, 6], 3
vale: cuantos >= 0 | No se puede pedir un número negativo.
pista: Al bajar, ¿con cuál de los dos de debajo se cambia?
pista: Siempre con el de la izquierda. Hace falta que el menor de los dos esté a la derecha, y pedir unos cuantos.
```

```rota
def los_menores(numeros, cuantos):
    monticulo = Monticulo()
    for numero in numeros:
        monticulo.poner(numero)
    datos = monticulo.datos
    salida = []
    while len(salida) < cuantos and len(datos) > 0:
        datos[0], datos[-1] = datos[-1], datos[0]
        salida.append(datos.pop())
        i = 0
        while 2 * i + 1 < len(datos) and datos[i] > datos[2 * i + 1]:
            datos[i], datos[2 * i + 1] = datos[2 * i + 1], datos[i]
            i = 2 * i + 1
    return salida
```

Si sube el de la izquierda y el menor era el de la derecha, queda **debajo de uno mayor que él**, y la regla se rompe. El primero que sale está bien; el siguiente, ya no se sabe.

Es un fallo de los que cuestan encontrar, porque el primer resultado siempre es bueno. Cuando algo da varios, comprueba **también los últimos**.
