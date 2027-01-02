# Recorrido en profundidad
funcion: recorrer
entradas: conexiones = [["Entrada", "Lago"], ["Entrada", "Pozo"], ["Lago", "Salida"], ["Lago", "Grieta"], ["Pozo", "Grieta"], ["Pozo", "Sima"]], inicio = "Entrada"
columnas: actual, pendientes.datos
llamada: list(recorrer(grafo(conexiones), inicio))
resumen: Visita todos los puntos de una red yendo siempre hasta el fondo antes de volver.
aprendes: a explorar sin perderte ni dar vueltas, y a entregar lo que vas encontrando sin esperar al final.
siguiente: Un recorrido llega a todo lo que está unido. Así que lo que no pisa también dice algo: está en otro grupo. ¿Cuántos grupos hay?

## A mano

Estás en una cueva a oscuras, y solo ves los pasillos que salen de donde estás. Para no perderte llevas un taco de notas. En cada sitio nuevo apuntas adónde va cada pasillo, **una nota por pasillo y cada una encima de la anterior**. Después coges siempre la de arriba, y vas.

| Coges la nota de… | Apuntas | El taco, con la de arriba a la derecha |
|---|---|---|
| Entrada | Lago, Pozo | Lago · Pozo |
| Pozo | Entrada, Grieta, Sima | Lago · Entrada · Grieta · Sima |
| Sima | Pozo | Lago · Entrada · Grieta · Pozo |
| Pozo | nada: ya has estado | Lago · Entrada · Grieta |
| Grieta | Lago, Pozo | Lago · Entrada · Lago · Pozo |

La Sima no tenía salida. ¿Y qué has hecho para volver? Nada especial: coger la nota de arriba, como siempre. Las que quedan debajo son **los pasillos que dejaste sin mirar**, y la más reciente es la que está más cerca.

**Ahora tú.** Termina la tabla. De la Grieta sales hacia el Lago, y del Lago se va a la Entrada, a la Salida y a la Grieta. ¿Qué sitio pisas el último?

```respuesta
| Coges la nota de… | Apuntas | El taco, con la de arriba a la derecha |
|---|---|---|
| Pozo | nada: ya has estado | Lago · Entrada · Lago |
| Lago | Entrada, Salida, Grieta | Lago · Entrada · Entrada · Salida · Grieta |
| Grieta | nada: ya has estado | Lago · Entrada · Entrada · Salida |
| Salida | Lago | Lago · Entrada · Entrada · Lago |

El último sitio nuevo es **la Salida**. Las notas que quedan son de sitios que ya conoces.
```

```datos
list(recorrer(grafo([["Entrada", "Lago"], ["Entrada", "Pozo"], ["Lago", "Salida"], ["Lago", "Grieta"], ["Pozo", "Grieta"], ["Pozo", "Sima"]]), "Entrada")) == ["Entrada", "Pozo", "Sima", "Grieta", "Lago", "Salida"] = True
```

## Predecir

Es casi el programa de la ficha anterior. Donde había una cola hay **una pila**: sale lo último que entró.

```partes
2: Los sitios que ya se han pisado
3-4: El taco de notas, con la primera: la entrada
5-6: Mientras queden notas, coge la de arriba
7-8: Si ahí no había estado, lo apunta como pisado…
9: …y lo entrega en ese momento, sin esperar a acabar
10-11: Deja una nota por cada pasillo que sale de ahí
```

```predecir
pregunta: En la Entrada, apuntas primero el Pozo y después el Lago. Lo demás no cambia. ¿Cuántos sitios has pisado al llegar a la Salida, contando los dos?
respuesta: 6
comprobar: da list(recorrer(grafo([["Entrada", "Pozo"], ["Entrada", "Lago"], ["Lago", "Salida"], ["Lago", "Grieta"], ["Pozo", "Grieta"], ["Pozo", "Sima"]]), "Entrada")).index("Salida") + 1
si 3: Del Lago a la Salida hay un solo pasillo. Pero en el Lago, ¿cuál es la última nota que apuntas?
si 5: Cuenta también la Sima: es el último rincón antes de volver.
pista: Vas al Lago, y ahí apuntas Entrada, Salida y Grieta, en ese orden. ¿Cuál queda arriba?
explicacion: Tenía la Salida al lado, y antes ha ido a la Grieta, al Pozo y a la Sima. La pila no busca lo que está cerca. Solo promete que llegará a todo.
```

```predecir
pregunta: Una cueva tiene mil pasillos seguidos, y solo se piden los dos primeros sitios. ¿En cuántos llega a entrar el programa? Es la línea 8.
respuesta: 2
comprobar: veces 8 list(zip(range(2), recorrer(grafo([[n, n + 1] for n in range(1000)]), 0)))
si 1001: Eso pasaría con `return`: la cueva entera, y después la lista. Aquí hay un `yield`.
si 3: Se para justo al entregar el segundo, antes de mirar sus pasillos.
si 1000: Los pasillos son mil, pero nadie le ha pedido que siga.
pista: Con `yield` se entrega un sitio y se queda en pausa hasta que se pide otro.
explicacion: Entrega uno, espera, entrega otro, y nadie le pide más. Quien busca algo puede parar en cuanto lo encuentra, y el resto de la cueva no se llega a mirar.
```

```repaso
pregunta: Las parejas son {conexiones}, y se empieza en {inicio}. ¿En qué lugar se pisa "D", contando desde 1?
comprobar: da list(recorrer(grafo({conexiones}), {inicio})).index("D") + 1
con: [["A", "B"], ["A", "C"], ["A", "D"]], "A"; [["A", "D"], ["A", "C"], ["A", "B"]], "A"; [["A", "B"], ["A", "C"], ["C", "D"], ["B", "E"]], "A"; [["A", "D"], ["A", "B"], ["B", "C"], ["C", "E"]], "A"; [["A", "B"], ["B", "D"], ["A", "C"]], "A"; [["A", "C"], ["A", "B"], ["B", "E"], ["E", "D"]], "A"; [["A", "D"], ["A", "C"], ["C", "B"], ["B", "E"]], "A"
pista: Apunta los vecinos en el orden en que salen en las parejas, y coge siempre el último.
explicacion: De cada sitio se va por el último pasillo apuntado, y no se vuelve a los otros hasta acabar con todo lo que hay detrás de ese.
```

## Ejecutar

Con línea de puntos, lo que todavía no se ha visto. El número dice en qué orden se pisa cada sitio.

```frases
2: Prepara dónde apuntar los sitios pisados.
3: Un taco de notas, sin ninguna.
4: La primera nota: {inicio["inicio"]}.
5 si len(pendientes) == 0: No quedan notas. La cueva está entera.
5: {"Queda una nota" if len(pendientes) == 1 else f"Quedan {len(pendientes)} notas"}.
6: Coge la de arriba, que es la última que se apuntó.
7 si actual in vistos: En {actual} ya ha estado. La nota se tira.
7: En {actual} no ha estado todavía.
8: Entra en {actual}, y lo apunta como pisado.
9: Entrega {actual} a quien lo ha pedido.
10 si veces[11] == sum(len(red[sitio]) for sitio in vistos): Ya ha apuntado todos los pasillos de {actual}.
10 si veces[11] == sum(len(red[sitio]) for sitio in vistos - {actual}): Mira qué pasillos salen de {actual}.
10: Sale otro pasillo de {actual}.
11: Apunta {vecino}, y deja la nota encima.
fin: Ha terminado. Ha entregado {len(vistos)} {"sitio" if len(vistos) == 1 else "sitios, de uno en uno"}.
```

```pregunta
6 si veces[6] in (2, 3, 5) and pendientes.datos[-1] not in vistos and len({*pendientes.datos} - vistos) > 1: ¿A qué sitio va ahora?
opciones: {sorted({*pendientes.datos} - vistos)}
respuesta: {pendientes.datos[-1]}
comprobar: {luego(7)["actual"]}
acierto: Sí: es la última nota que se apuntó, y por eso está arriba.
fallo: Esa nota está en el taco, pero tiene otras encima.
```

```comparar
mide: pasillos que habría que andar de verdad
yendo en el orden de la cola: {(sum(distancias(red, uno)[otro] for uno, otro in zip(list(distancias(red, inicio["inicio"]))[:len(vistos)], list(distancias(red, inicio["inicio"]))[1:len(vistos)])) if "vistos" in dir() else 0) if len(red) < 13 else None}
yendo en el orden de la pila: {(sum(distancias(red, uno)[otro] for uno, otro in zip(list(recorrer(red, inicio["inicio"]))[:len(vistos)], list(recorrer(red, inicio["inicio"]))[1:len(vistos)])) if "vistos" in dir() else 0) if len(red) < 13 else None}
```

Abre un pasillo de la Sima a la Salida y vuelve a ejecutarlo. ¿Llega antes? ¿Y qué sitio se queda ahora para el final?

## Entender

**Por qué una pila lo cambia todo.** Con la cola, lo que acabas de descubrir espera detrás de todo lo anterior, y por eso se avanza por igual hacia todas partes. Con la pila, lo que acabas de descubrir **va primero**. Siempre se sigue desde donde se está, hasta que no hay por dónde.

**Por qué no hace falta pensar cómo volver.** Las notas de un sitio quedan encima de las de los sitios anteriores. Cuando se gastan todas las de una galería, asoma la última del cruce de antes. Es lo que hacían las reinas al quitar la última puesta. Allí la pila la llevaba Python, con las llamadas, y aquí la llevas tú.

**Por qué no da vueltas sin fin.** Al coger una nota, lo primero es mirar si ahí ya se ha estado. Hay notas repetidas, una por pasillo y lado, pero cada sitio se pisa **una sola vez**.

**Para qué sirve ir tan a ciegas.** Si la cueva es de verdad y hay que andarla, casi siempre se anda menos: de un sitio al siguiente se retrocede poco. Con el orden de la cola, habría que cruzar la cueva de lado a lado una y otra vez. Y cuando da igual el orden, porque solo importa **a qué se llega**, las dos valen lo mismo.

**De dónde viene.** Charles Trémaux, un ingeniero francés del siglo XIX, lo ideó para salir de los laberintos: una marca en el suelo al entrar en cada pasillo, y nunca pasar más de dos veces por el mismo. En los años setenta, Robert Tarjan y John Hopcroft resolvieron con él, y muy deprisa, un montón de preguntas sobre redes.

```lineas
1: Define la función. Recibe la red y dónde se empieza.
2: Un conjunto, para saber enseguida si ya se ha estado en un sitio.
3: La pila de la etapa anterior.
4: La primera nota es la de la entrada.
5: Mientras queden notas.
6: Coge la de arriba.
7: ¿Es un sitio nuevo?
8: Lo apunta como pisado.
9: Lo entrega y se queda en pausa. Cuando le pidan otro, seguirá por la línea siguiente.
10: Mira los pasillos que salen de ahí.
11: Deja una nota por cada uno.
```

```python-nuevo
`{*pasillo}`: Saca lo que hay dentro de una lista y lo mete en un conjunto, para poder comparar sin que importe el orden. El `*` también vale dentro de otra lista: `[*[1, 2], 3]` es `[1, 2, 3]`. Hace falta en un problema.
```

La llamada lleva `list` porque la función no devuelve una lista. Va entregando, y `list` pide hasta que no queda nada.

## Cambiar

Ya no quieres ver la cueva entera: quieres salir. Escribe `hasta_la_salida`, que recibe la red, dónde se empieza y cuál es la salida, y devuelve la lista de los sitios que se pisan hasta llegar a ella, con ella incluida. Si no se llega, `None`.

```cambiar
funcion: hasta_la_salida
pista: Dentro del `for` tienes cada sitio nada más pisarlo. Es el momento de mirar si es la salida. Si el `for` se acaba, es que no estaba.
casos: hasta_la_salida({"A": ["B", "C"], "B": ["A"], "C": ["A"]}, "A", "C") = ["A", "C"]; hasta_la_salida({"A": ["B", "C"], "B": ["A"], "C": ["A"]}, "A", "B") = ["A", "C", "B"]; hasta_la_salida({"A": ["B"], "B": ["A"], "C": []}, "A", "C") = None; hasta_la_salida({"A": ["B"], "B": ["A"]}, "A", "A") = ["A"]; hasta_la_salida({"A": ["B"], "B": ["A", "C", "D"], "C": ["B"], "D": ["B"]}, "A", "D") = ["A", "B", "D"]
```

```inicio
def hasta_la_salida(red, inicio, salida):
    pisados = []
    for sitio in recorrer(red, inicio):
        pisados.append(sitio)
    return pisados
```

```solucion
def hasta_la_salida(red, inicio, salida):
    pisados = []
    for sitio in recorrer(red, inicio):
        pisados.append(sitio)
        if sitio == salida:
            return pisados
    return None
```

`recorrer` no sabe nada de salidas, y no ha hecho falta tocarlo. Él recorre, y quien lo usa decide cuándo parar. Eso es lo que da `yield`: dos trabajos distintos en dos funciones distintas.

## Llevar al límite

```limite
list(recorrer(grafo([["A", "B"], ["B", "C"], ["C", "A"]]), "A")) = ['A', 'C', 'B'] | Correcto. Es una vuelta cerrada, y no se pierde. Pero a B, que estaba al lado, llega el último y por el camino largo.
list(recorrer(grafo([[n, n + 1] for n in range(9000)]), 0))[-1] = 9000 | Correcto. 9000 pasillos hacia dentro, y las notas caben de sobra.
[len(list(paseo)) for paseo in [recorrer(grafo([["A", "B"], ["B", "C"]]), "A")] * 2] = [3, 0] | Falla. Es el mismo paseo, usado dos veces. La primera da 3 sitios. A la segunda ya no queda nada, y no avisa.
```

```arreglo
caso: [len(list(paseo)) for paseo in [recorrer(grafo([["A", "B"], ["B", "C"]]), "A")] * 2]
pista: Lo que se entrega de uno en uno se gasta al usarlo. ¿Dónde lo puedes dejar para tenerlo siempre a mano?
idea: En una lista. Se pide todo una vez, se guarda, y después se usa cuantas veces haga falta. A cambio hay que esperar al final, y ocupa sitio.
prueba: [len(list(paseo)) for paseo in [recorrer_en_lista(grafo([["A", "B"], ["B", "C"]]), "A")] * 2] = [3, 3]; recorrer_en_lista(grafo([["A", "B"], ["B", "C"]]), "B") = ['B', 'C', 'A']
```

```arreglado
recorrer_en_lista
```

Y si lo que importa es lo cerca que está cada cosa, este recorrido no sirve. Para eso es el de la ficha anterior.

**Ya sabes** recorrer cualquier red sin perderte, y parar en cuanto encuentras lo que buscas.

**Hoy** tu ordenador lo hace cuando te dice cuánto ocupa una carpeta: entra en la primera, en la primera de dentro, y así hasta el fondo.

## Variantes

La primera cambia la pila por una cola, y nada más. La segunda no tiene pila: se la pide prestada a Python.

### Con una cola

Es esta misma función con otra línea 3. En lugar de la última nota, se coge la primera. Tu cola tiene los sitios contados, así que hay que decirle cuántas notas puede haber: una por cada pasillo de cada sitio, y la de la entrada.

```variante
funcion: recorrer_en_anchura
tipo: Otra idea
mide: notas que apunta = 11; notas que apunta = 11
llama: list(recorrer_en_anchura(grafo(conexiones), inicio))
datos: [["Entrada", "Lago"], ["Entrada", "Pozo"], ["Lago", "Salida"], ["Lago", "Grieta"], ["Pozo", "Grieta"], ["Pozo", "Sima"]], "Entrada"; [["Entrada", "Lago"], ["Entrada", "Pozo"], ["Lago", "Salida"], ["Lago", "Grieta"], ["Pozo", "Grieta"], ["Pozo", "Sima"]], "Salida"
iguales: True
compara: sorted(una) == sorted(otra)
```

```predecir
pregunta: En la cueva del principio y con una cola, ¿cuántos sitios se han pisado al llegar a la Salida, contando los dos?
respuesta: 4
comprobar: da list(recorrer_en_anchura(grafo([["Entrada", "Lago"], ["Entrada", "Pozo"], ["Lago", "Salida"], ["Lago", "Grieta"], ["Pozo", "Grieta"], ["Pozo", "Sima"]]), "Entrada")).index("Salida") + 1
si 6: Ese es el número con la pila.
si 3: Ese sería el camino más corto: Entrada, Lago, Salida. Pero antes de alejarse mira todo lo que está cerca.
pista: Primero la Entrada y después sus dos vecinos. ¿Qué nota dejó primero el Lago?
explicacion: Entrada, Lago, Pozo y Salida. Apunta las mismas notas que la otra, y las coge en otro orden.
```

Hace el mismo trabajo, línea por línea. Lo que decide cómo se explora no es el programa: es **dónde se guarda lo que falta por mirar**.

### Llamándose a sí misma

Entra en un sitio y, por cada pasillo, se llama a sí misma desde el otro lado. Al terminar vuelve sola, como siempre que acaba una función.

```variante
funcion: recorrer_llamandose
tipo: Escrita de otra forma
mide: veces que mira si ya estuvo = 7; veces que mira si ya estuvo = 5
llama: list(recorrer_llamandose(grafo(conexiones), inicio, set()))
datos: [["Entrada", "Lago"], ["Entrada", "Pozo"], ["Lago", "Salida"], ["Lago", "Grieta"], ["Pozo", "Grieta"], ["Pozo", "Sima"]], "Entrada"; [["Entrada", "Lago"], ["Entrada", "Pozo"], ["Lago", "Salida"], ["Lago", "Grieta"], ["Pozo", "Grieta"], ["Pozo", "Sima"]], "Salida"
iguales: True
compara: sorted(una) == sorted(otra)
```

```predecir
pregunta: Con la cueva del principio, ¿cuántas veces se llama a sí misma? Es la línea 6.
respuesta: 5
comprobar: veces 6 list(recorrer_llamandose(grafo([["Entrada", "Lago"], ["Entrada", "Pozo"], ["Lago", "Salida"], ["Lago", "Grieta"], ["Pozo", "Grieta"], ["Pozo", "Sima"]]), "Entrada", set()))
si 6: A la Entrada la llamas tú. A los demás sitios, ella.
si 12: Esas son las veces que mira si ya estuvo. Solo se llama cuando la respuesta es que no.
pista: Una vez por cada sitio en el que entra, menos el primero.
explicacion: Hay seis sitios, y en el primero la metes tú. Los otros cinco se pisan una vez cada uno.
```

Va por el primer pasillo de cada sitio, y la oficial, por el último. Aparte de eso, el camino es el mismo. Se lee mejor, pero cada paso hacia dentro es una llamada sin terminar. En una cueva de mil sitios seguidos, Python se niega con un `RecursionError`: hay demasiadas llamadas abiertas a la vez. La oficial guarda notas en una lista, y llega al final.

### Cuál usar

| Si… | Usa |
|---|---|
| Hay que mirarlo todo, o encontrar algo y parar | `recorrer` |
| Vas a usar el resultado más de una vez | `recorrer_en_lista`, el arreglo de «Llevar al límite» |
| Importa lo cerca que está cada cosa | `recorrer_en_anchura`, o `distancias` si quieres también los pasos |
| La red es pequeña y quieres un código corto | `recorrer_llamandose` |
| Son las carpetas de un disco | `os.walk`. Es lo que sigue, «En la práctica» |
| La red es enorme, y de números | `depth_first_order`, de SciPy, en la misma parte |

## En la práctica

La red que recorres más a menudo es la de las carpetas: unas están dentro de otras. Para esa, Python trae su propio recorrido, y también entrega de uno en uno.

### Lo que se usa

```python
import os

for carpeta in ("viaje/fotos/playa", "viaje/fotos/nieve", "viaje/mapas"):
    os.makedirs(carpeta, exist_ok=True)

pisadas = [carpeta for carpeta, dentro, archivos in os.walk("viaje")]
sorted(pisadas)
```

```salida
['viaje', 'viaje/fotos', 'viaje/fotos/nieve', 'viaje/fotos/playa', 'viaje/mapas']
```

```python-nuevo
`import os`: Las carpetas, los archivos y otras cosas del ordenador.
`os.makedirs()`: Crea una carpeta y las que hagan falta por el camino. Con `exist_ok=True`, si ya estaba no se queja.
`os.walk()`: Recorre una carpeta y todo lo de dentro. De cada una entrega tres cosas: su nombre, las carpetas que tiene y los archivos.
```

Para las demás redes está `networkx`, y para las muy grandes, SciPy:

```python
import networkx as nx
from scipy.sparse import coo_array
from scipy.sparse.csgraph import depth_first_order

pasillos = [[0, 1], [0, 2], [1, 3], [1, 4], [2, 4], [2, 5]]
print(list(nx.dfs_preorder_nodes(nx.Graph(pasillos), 0)))

desde, hasta = zip(*pasillos)
tabla = coo_array(([1] * 6, (desde, hasta)))
tabla.resize(6, 6)
orden, por_donde = depth_first_order(tabla, 0, directed=False)
print(orden)
```

```salida
[0, 1, 3, 4, 2, 5]
[0 1 3 4 2 5]
```

```python-nuevo
`nx.dfs_preorder_nodes()`: El recorrido en profundidad de una red de `networkx`, de uno en uno.
`from scipy.sparse import coo_array`: Una tabla en la que solo se guardan las casillas que no son cero. Recibe lo que hay en ellas, y en qué fila y columna están.
`.resize()`: Cambia el tamaño de la tabla. Aquí, seis filas y seis columnas.
`from scipy.sparse.csgraph import depth_first_order`: El recorrido en profundidad, sobre una de esas tablas. Da el orden, y desde dónde se llegó a cada uno.
```

### Qué hace distinto

Las dos van por el primer pasillo de cada sitio, como la variante que se llama a sí misma, pero sin el tope de llamadas. `os.walk` ni siquiera apunta dónde ha estado. En un disco no hace falta: una carpeta está dentro de **una sola**, así que no hay vueltas. Si hay accesos directos que puedan formarlas, no entra en ellos, a no ser que se lo pidas.

SciPy pide números en lugar de nombres. A cambio, guarda la red como una tabla sin los ceros, que Python no toca: la recorre un programa en C.

### Cuánto se gana

```ventaja
pregunta: Con una red de 20 000 sitios, ¿cuánto más rápido será SciPy?
una: len(list(recorrer(red, 0)))
otra: len(depth_first_order(tabla, 0, directed=False)[0])
crece: sitios
con: 2000, 6000, 20000
hasta: 40000
importa: import random
importa: from scipy.sparse import coo_array
importa: from scipy.sparse.csgraph import depth_first_order
prepara: conexiones = [[k, random.randrange(k)] for k in range(1, n)] + [random.sample(range(n), 2) for _ in range(2 * n)]
prepara: red = grafo(conexiones)
prepara: desde, hasta = zip(*conexiones)
prepara: tabla = coo_array(([1] * len(conexiones), (desde, hasta)), shape=(n, n)).tocsr()
da: 4 a 60
al crecer: se detiene
explicacion: Más de diez veces. El método es el mismo, y lo que cambia es quién lo hace: no es Python, es C, sobre números puestos en fila. La ventaja no crece sin parar, porque las dos miran cada sitio y cada pasillo el mismo número de veces.
```

### Qué límites quita

```destinos
[len(list(paseo)) for paseo in [recorrer(grafo([["A", "B"], ["B", "C"]]), "A")] * 2] = [3, 0] → [len(list(paseo)) for paseo in [nx.dfs_preorder_nodes(nx.Graph([["A", "B"], ["B", "C"]]), "A")] * 2] = [3, 0] | Sigue | `networkx` también entrega de uno en uno, y también se gasta.
list(os.walk("no existe")) = [] | Aparece | Si te equivocas en el nombre de la carpeta, `os.walk` no se queja: no entrega nada.
```

### Una costumbre: no cambiar lo que estás recorriendo

Quieres quitar las notas que no llegan a 5:

```python
notas = [4, 3, 8, 2, 9]
for nota in notas:
    if nota < 5:
        notas.remove(nota)
notas
```

```salida
[3, 8, 9]
```

El 3 sigue ahí. Al quitar el 4, los demás se corren un sitio a la izquierda, y el `for` pasa al segundo, que ya es el 8. **Se ha saltado el 3 sin avisar.** Con un diccionario o un conjunto sí avisa: da un error. Lo seguro es hacer una lista nueva y no tocar la que recorres:

```python
notas = [4, 3, 8, 2, 9]
[nota for nota in notas if nota >= 5]
```

```salida
[8, 9]
```

¿Y la pila de esta ficha, que cambia todo el rato? No se recorre con un `for`. El `while` mira en cada vuelta qué queda, y por eso puede crecer y menguar sin que se pierda nada.

### Cuándo escribir la tuya

Con carpetas y con redes ya hechas, nunca. Pero la forma de esta función, **una pila de cosas pendientes y un conjunto de cosas vistas**, sale sola cada vez que hacer una cosa descubre otras por hacer: seguir enlaces, instalar un programa que necesita otros, buscar una pieza dentro de otra.

## Resolver

Cuatro problemas, de menos a más, y al final una función con un fallo, para romperla. No hacen falta para seguir.

### Lo que ocupa una carpeta

Cada carpeta ocupa lo suyo, y también lo de las que tiene dentro. Escribe `cuanto_ocupa`, que recibe qué carpetas hay dentro de cada una, lo que ocupan los archivos sueltos de cada una, y una carpeta. Devuelve lo que ocupa con todo lo de dentro.

```problema
clase: Usarlo
casos: cuanto_ocupa({"fotos": ["playa", "nieve"], "playa": [], "nieve": []}, {"fotos": 1, "playa": 20, "nieve": 30}, "fotos") = 51; cuanto_ocupa({"fotos": ["playa", "nieve"], "playa": [], "nieve": []}, {"fotos": 1, "playa": 20, "nieve": 30}, "playa") = 20; cuanto_ocupa({"casa": ["fotos"], "fotos": ["playa"], "playa": []}, {"casa": 5, "fotos": 0, "playa": 7}, "casa") = 12; cuanto_ocupa({"sola": []}, {"sola": 3}, "sola") = 3
pista: Este código suma las que están justo dentro, y no las de dentro de esas. ¿Quién te da todas, hasta el fondo?
pista: `recorrer(dentro, carpeta)` entrega la carpeta y todo lo que cuelga de ella. Falta sumar lo de cada una.
```

```empieza
def cuanto_ocupa(dentro, sueltos, carpeta):
    total = sueltos[carpeta]
    for otra in dentro[carpeta]:
        total += sueltos[otra]
    return total
```

```resuelto
def cuanto_ocupa(dentro, sueltos, carpeta):
    return sum(sueltos[otra] for otra in recorrer(dentro, carpeta))
```

El diccionario de carpetas ya era una red: de cada una, adónde se puede ir. No ha hecho falta `grafo`, porque aquí solo se va en un sentido, hacia dentro.

### Si se para la bomba

En una casa, cada cosa necesita otras para funcionar: el riego, la bomba, y la bomba, la luz. Escribe `que_se_para`, que recibe lo que necesita cada cosa y una que se ha estropeado, y devuelve la lista de todo lo que deja de funcionar, con ella incluida y en orden alfabético.

```problema
clase: Darle la vuelta
casos: que_se_para({"riego": ["bomba"], "bomba": ["luz"], "luz": []}, "bomba") = ["bomba", "riego"]; que_se_para({"riego": ["bomba"], "bomba": ["luz"], "luz": []}, "luz") = ["bomba", "luz", "riego"]; que_se_para({"riego": ["bomba"], "bomba": ["luz"], "luz": []}, "riego") = ["riego"]; que_se_para({"wifi": ["luz"], "tele": ["luz", "wifi"], "luz": [], "gas": []}, "wifi") = ["tele", "wifi"]; que_se_para({"gas": []}, "gas") = ["gas"]
pista: Este código da todo lo que la bomba necesita. Tú quieres lo contrario: lo que la necesita a ella. ¿Qué le pasa a las flechas?
pista: Haz otra red con las flechas al revés: si el riego necesita la bomba, en la lista de la bomba va el riego. Y recorre esa.
```

```empieza
def que_se_para(necesita, rota):
    return sorted(recorrer(necesita, rota))
```

```resuelto
def que_se_para(necesita, rota):
    afecta = {cosa: [] for cosa in necesita}
    for cosa in necesita:
        for otra in necesita[cosa]:
            afecta[otra].append(cosa)
    return sorted(recorrer(afecta, rota))
```

La misma red contesta a dos preguntas según hacia dónde se sigan las flechas: «¿qué me hace falta?» y «¿a quién le hago falta?».

### ¿Hay otra manera de volver?

Van a cerrar un pasillo de la cueva. Escribe `hay_otra_vuelta`, que recibe los pasillos y los dos sitios que une el que se cierra, y dice si después se podrá ir de uno a otro dando un rodeo.

```problema
clase: Combinarlo
casos: hay_otra_vuelta([["A", "B"], ["B", "C"], ["C", "A"]], "A", "B") = True; hay_otra_vuelta([["A", "B"], ["B", "C"]], "B", "C") = False; hay_otra_vuelta([["A", "B"], ["B", "C"], ["C", "D"], ["D", "B"]], "A", "B") = False; hay_otra_vuelta([["A", "B"], ["B", "C"], ["C", "D"], ["D", "B"]], "D", "C") = True; hay_otra_vuelta([["A", "B"]], "A", "B") = False
pista: Con el pasillo puesto siempre se puede. Quítalo de la lista antes de hacer la red. Puede estar escrito en los dos órdenes.
pista: Al quitarlo, un sitio puede quedarse sin ningún pasillo y no salir en la red. Si `uno` no está, la respuesta es `False`.
```

```empieza
def hay_otra_vuelta(pasillos, uno, otro):
    red = grafo(pasillos)
    return otro in recorrer(red, uno)
```

```resuelto
def hay_otra_vuelta(pasillos, uno, otro):
    quedan = [pasillo for pasillo in pasillos if {*pasillo} != {uno, otro}]
    red = grafo(quedan)
    return uno in red and otro in recorrer(red, uno)
```

Un pasillo sin rodeo se llama *puente*. En una red de ordenadores o de carreteras son los que hay que vigilar: si cae uno, hay quien se queda aislado.

### Una lista que no se acaba nunca

Los números primos no terminan, así que no caben en una lista. Pero sí en una función que los entregue de uno en uno. Escribe `los_primeros_primos`, que recibe cuántos quieres y devuelve una lista con ellos.

```problema
clase: Combinarlo
casos: los_primeros_primos(5) = [2, 3, 5, 7, 11]; los_primeros_primos(1) = [2]; los_primeros_primos(0) = []; los_primeros_primos(10) = [2, 3, 5, 7, 11, 13, 17, 19, 23, 29]
pista: `los_primos` entrega todos los números, sean primos o no. Ya tienes una función que sabe distinguirlos.
pista: Pon el `yield` dentro de un `if` con `es_primo(numero)`. Lo demás ya está bien: `zip` deja de pedir en cuanto se acaba el `range`.
```

```empieza
def los_primos():
    numero = 2
    while numero > 0:
        yield numero
        numero += 1

def los_primeros_primos(cuantos):
    return [primo for _, primo in zip(range(cuantos), los_primos())]
```

```resuelto
def los_primos():
    numero = 2
    while numero > 0:
        if es_primo(numero):
            yield numero
        numero += 1

def los_primeros_primos(cuantos):
    return [primo for _, primo in zip(range(cuantos), los_primos())]
```

`los_primos` tiene un bucle que no acaba, y el programa acaba igual. Con `yield`, quien decide cuánto se trabaja es el que pide.

### Notas que no se repiten

A quien la escribió le molestaban las notas repetidas. Ahora tacha cada sitio **en cuanto ve el pasillo**, y así no se apunta dos veces. Pisa todos los sitios, y ninguno dos veces. Pero ya no es el mismo recorrido.

```rompe
casos: list(recorrer(grafo([["A", "B"], ["B", "C"]]), "A")) = ['A', 'B', 'C']; list(recorrer(grafo([["A", "B"], ["B", "C"], ["C", "A"]]), "A")) = ['A', 'C', 'B']; list(recorrer(grafo([["A", "B"], ["A", "C"], ["B", "D"]]), "A")) = ['A', 'C', 'B', 'D']
rompe: list(recorrer(grafo([["A", "B"], ["A", "C"], ["A", "D"], ["B", "D"]]), "A"))
vale: True | Una red hecha con `grafo`.
pista: Un sitio se tacha desde el primer cruce que lo ve. ¿Qué pasa si después se encuentra otro pasillo hacia él, más adentro?
pista: Empieza con tres pasillos que salgan de A. Después une el último de esos sitios con el primero.
```

```rota
def recorrer(red, inicio):
    vistos = {inicio}
    pendientes = Pila()
    pendientes.poner(inicio)
    while len(pendientes) > 0:
        actual = pendientes.quitar()
        yield actual
        for vecino in red[actual]:
            if vecino not in vistos:
                vistos.add(vecino)
                pendientes.poner(vecino)
```

Está en D, y de ahí sale un pasillo a B. Pero B se tachó al principio, desde A, y su nota está en el fondo del taco. Así que da media vuelta y se va a C. Ya no va **hasta el fondo**: deja un pasillo sin seguir porque alguien lo vio antes de lejos. Con la cola no importaba, porque el primero que lo ve es también el primero que llega. Con la pila, no.
