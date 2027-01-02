# Recorrido en anchura
funcion: distancias
entradas: conexiones = [["Ana", "Leo"], ["Ana", "Eva"], ["Leo", "Luz"], ["Eva", "Hugo"], ["Luz", "Hugo"], ["Hugo", "Nico"]], inicio = "Ana"
columnas: actual, lejos
llamada: distancias(grafo(conexiones), inicio)
resumen: Dice a cuántos pasos está cada punto de una red, contando desde uno.
aprendes: a recorrer una red entera mirando a cada uno una sola vez, y llegar siempre por el camino más corto.
siguiente: Todo ha salido de una cola: quien antes llega, antes sale. Cambia solo eso, y que salga quien acaba de llegar. El programa es casi el mismo, y el recorrido no se parece en nada.

## A mano

Ana se entera hoy de un secreto. Nadie aguanta callado: **cada persona se lo cuenta al día siguiente a toda la gente que conoce**. ¿Qué día se entera Nico?

```dibujo
rumor
```

Se llega hasta él por dos lados. Por Eva y Hugo son tres días. Por Leo, Luz y Hugo, cuatro. Pero nadie ha tenido que comparar los dos caminos: Hugo se enteró **por el primero que llegó**, y lo que vino después ya no era noticia.

**Ahora tú.** Empieza de nuevo, pero imagina que lo sabe primero Luz. ¿Qué día se entera Eva?

```respuesta
**El segundo día.** Luz se lo cuenta a Leo y a Hugo. Al día siguiente, Hugo se lo dice a Eva y a Nico, y Leo, a Ana.
```

```datos
distancias(grafo([["Ana", "Leo"], ["Ana", "Eva"], ["Leo", "Luz"], ["Eva", "Hugo"], ["Luz", "Hugo"], ["Hugo", "Nico"]]), "Ana")["Nico"] == 3 = True
distancias(grafo([["Ana", "Leo"], ["Ana", "Eva"], ["Leo", "Luz"], ["Eva", "Hugo"], ["Luz", "Hugo"], ["Hugo", "Nico"]]), "Luz")["Eva"] == 2 = True
```

## Predecir

El programa no lleva la cuenta de los días. Tiene una **cola** con quien ya lo sabe y todavía no lo ha contado. Sale uno, lo cuenta, y quien se entera se pone al final.

```partes
2: Ana lo sabe desde el día 0
3-4: La cola: de momento, solo Ana
5-6: Mientras quede alguien por contarlo, que salga el primero
7-8: A cada persona que conoce, si no lo sabía…
9: …le apunta el día: uno más que el suyo
10: …y se pone en la cola, para contarlo cuando le toque
11: Lo que sabe cada uno, y desde cuándo
```

```predecir
pregunta: Ana y Hugo se hacen amigos. Si empieza Ana, ¿qué día se entera ahora Nico?
respuesta: 2
comprobar: da distancias(grafo([["Ana", "Leo"], ["Ana", "Eva"], ["Leo", "Luz"], ["Eva", "Hugo"], ["Luz", "Hugo"], ["Hugo", "Nico"], ["Ana", "Hugo"]]), "Ana")["Nico"]
si 3: Ese era el día antes de que se conocieran.
si 1: Nico no conoce a Ana. Se lo cuenta otra persona.
si 4: Ese es el camino largo, y ahora hay uno más corto.
pista: ¿Quién se lo cuenta a Nico? ¿Y qué día se entera esa persona?
explicacion: Ana se lo cuenta a Hugo el día 1, y Hugo a Nico el día 2. Una sola amistad más acerca a mucha gente.
```

```predecir
pregunta: Con las seis parejas del principio, ¿cuántas veces pregunta a alguien si ya lo sabía? Es la línea 8.
respuesta: 12
comprobar: veces 8 distancias(grafo([["Ana", "Leo"], ["Ana", "Eva"], ["Leo", "Luz"], ["Eva", "Hugo"], ["Luz", "Hugo"], ["Hugo", "Nico"]]), "Ana")
si 5: Esas son las veces que dice que no lo sabía.
si 6: Cada pareja se mira desde los dos lados: Ana pregunta a Leo, y después Leo pregunta a Ana.
si 36: No pregunta a todo el mundo, solo a quien conoce.
pista: Cada persona pregunta a toda su lista, también a quien se lo contó. ¿Cuántos nombres hay en todas las listas?
explicacion: Dos por pareja. Nadie repite, porque nadie pasa dos veces por la cola. Con mil parejas, dos mil preguntas.
```

```repaso
pregunta: Las parejas son {conexiones}, y empieza {inicio}. ¿Qué día se entera "D"?
comprobar: da distancias(grafo({conexiones}), {inicio})["D"]
con: [["A", "B"], ["B", "C"], ["C", "D"]], "A"; [["A", "B"], ["B", "D"], ["A", "C"], ["C", "D"]], "A"; [["D", "A"], ["A", "B"], ["B", "D"]], "A"; [["A", "B"], ["B", "C"], ["C", "E"], ["E", "D"]], "A"; [["A", "B"], ["B", "C"], ["A", "C"], ["C", "E"], ["E", "D"]], "A"; [["A", "B"], ["B", "C"], ["C", "E"], ["E", "F"], ["F", "D"]], "A"
pista: Apunta quién lo sabe el día 1, después quién se entera el día 2…
explicacion: Es el número de pasos del camino más corto. Si hay varios caminos, cuenta el que llega antes.
```

## Ejecutar

El número es el día en que se entera cada uno. Con línea de puntos, quien espera en la cola: ya lo sabe, y aún no lo ha contado.

```frases
2: {inicio["inicio"]} lo sabe desde el día 0.
3: Prepara una cola con sitio para todos.
4: {inicio["inicio"]} se pone en la cola.
5 si len(pendientes) == 0: La cola está vacía: no queda nadie por contarlo.
5: {"Queda" if len(pendientes) == 1 else "Quedan"} {len(pendientes)} por contarlo.
6: Sale quien lleva más tiempo esperando.
7 si veces[8] == sum(len(red[x]) for x in list(lejos)[:len(lejos) - len(pendientes)]): {actual} ya se lo ha dicho a todos.
7 si veces[8] == sum(len(red[x]) for x in list(lejos)[:-len(pendientes) - 1]): {actual} lo sabe desde el día {lejos[actual]}. Se lo cuenta a quien conoce.
7: {actual} conoce a alguien más.
8 si vecino in lejos: {vecino} ya lo sabía, desde el día {lejos[vecino]}. No cambia nada.
8: {vecino} no lo sabía.
9: {vecino} se entera el día {lejos[actual] + 1}: uno después que {actual}.
10: Se pone al final de la cola.
11: Ya no cambia nada más.
fin: Devuelve {valor}. Es el día en que se entera cada uno, y también los pasos que hay hasta {inicio["inicio"]}.
```

```pregunta
6 si veces[6] in (2, 4) and len(pendientes) > 1: En la cola hay {len(pendientes)}. ¿A quién le toca contarlo?
opciones: {[pendientes.datos[(pendientes.primero + i) % len(pendientes.datos)] for i in range(len(pendientes))]}
respuesta: {pendientes.datos[pendientes.primero]}
comprobar: {luego(7)["actual"]}
acierto: Sí: lleva más tiempo esperando que los demás. Se enteró antes, o el mismo día.
fallo: Ya lo sabe, pero hay alguien delante en la cola.
```

```comparar
mide: veces que se pregunta a alguien si lo sabía
preguntando todos, cada día: {sum(len(suyos) for suyos in red.values()) * (lejos[actual] + 1) if "actual" in dir() else 0}
solo quien se acaba de enterar: {veces[8]}
```

Separa a Hugo de Eva y vuelve a ejecutarlo. ¿Cuánto más tarda en llegar a Nico? ¿Y si separas también a Hugo de Luz?

## Entender

**Por qué llega por el camino más corto.** Mira la cola en cualquier momento: dentro solo hay gente del mismo día o, como mucho, de dos días seguidos, y los de antes van delante. Así que salen **por orden de día**. Cuando alguien se entera, se lo ha contado la primera persona que podía. Nadie que salga después puede ofrecerle un día mejor.

**Por qué se apunta al entrar en la cola.** Si se apuntara al salir, mientras alguien espera podría llegar otra persona, ver que «no lo sabe», y ponerlo otra vez. Con un grupo de cien que se conocen todos, la cola se llenaría de repetidos.

**Por qué tarda tan poco.** Cada persona entra en la cola una vez, y al salir mira su lista una vez. Da igual cuántos caminos haya: se miran **las personas y las amistades, no los caminos**. Con veinte cruces ya puede haber un millón de caminos, y los cruces siguen siendo veinte.

**De dónde viene.** Edward Moore lo publicó en 1959 para salir de un laberinto por el camino más corto. En 1967, Stanley Milgram pidió a unas personas que hicieran llegar una carta a un desconocido pasándola solo a gente a la que conocían. Las que llegaron habían pasado por unas seis manos. De ahí lo de que todo el mundo está a seis pasos.

```lineas
1: Define la función. Recibe la red, que es un diccionario de listas, y desde quién se empieza.
2: Un diccionario con los días. El primero se entera el día 0.
3: La cola de la etapa anterior. Como nadie entra dos veces, no hace falta más sitio que personas.
4: Entra el primero.
5: Mientras la cola no esté vacía.
6: Sale quien lleva más tiempo.
7: Recorre a quien conoce.
8: ¿No lo sabía?
9: Un día más que quien se lo cuenta.
10: Y espera su turno para contarlo.
11: Devuelve los días.
```

`lejos` hace dos trabajos: guarda la respuesta, y sirve para saber a quién se ha visto ya. Por eso no hace falta una lista de «vistos».

## Cambiar

Saber que Nico está a 3 pasos no dice por dónde se va. Escribe `camino`, que recibe la red, quién empieza y a quién se quiere llegar, y devuelve la lista de nombres, del primero al último. Si no se llega, `None`.

```cambiar
funcion: camino
pista: Este código apunta en `viene` quién se lo contó a cada uno, pero solo devuelve las puntas. Desde el final, ¿cómo sabes quién va justo antes? ¿Y antes de ese?
casos: camino({"A": ["B"], "B": ["A", "C"], "C": ["B", "D"], "D": ["C"]}, "A", "D") = ["A", "B", "C", "D"]; camino({"A": ["B"], "B": ["A"]}, "A", "B") = ["A", "B"]; camino({"A": ["B"], "B": ["A"]}, "A", "A") = ["A"]; camino({"A": [], "B": []}, "A", "B") = None; camino({"A": ["B", "C"], "B": ["A", "D"], "C": ["A", "E"], "D": ["B", "E"], "E": ["C", "D"]}, "A", "E") = ["A", "C", "E"]; camino({"A": ["B"], "B": ["A", "C"], "C": ["B"]}, "C", "A") = ["C", "B", "A"]
```

```inicio
def camino(red, inicio, fin):
    viene = {inicio: None}
    pendientes = Cola(len(red))
    pendientes.poner(inicio)
    while len(pendientes) > 0:
        actual = pendientes.quitar()
        for vecino in red[actual]:
            if vecino not in viene:
                viene[vecino] = actual
                pendientes.poner(vecino)
    if fin not in viene:
        return None
    return [inicio, fin]
```

```solucion
def camino(red, inicio, fin):
    viene = {inicio: None}
    pendientes = Cola(len(red))
    pendientes.poner(inicio)
    while len(pendientes) > 0:
        actual = pendientes.quitar()
        for vecino in red[actual]:
            if vecino not in viene:
                viene[vecino] = actual
                pendientes.poner(vecino)
    if fin not in viene:
        return None
    pasos = []
    while fin is not None:
        pasos.append(fin)
        fin = viene[fin]
    return pasos[::-1]
```

Se busca hacia delante y se lee hacia atrás, como en la subsecuencia de la etapa 7. Cada uno sabe solo quién va antes, y con eso basta.

## Llevar al límite

```limite
distancias(grafo([["Ana", "Leo"], ["Hugo", "Nico"]]), "Ana") = {'Ana': 0, 'Leo': 1} | Correcto. Hugo y Nico no salen. No es un descuido: no se enteran nunca.
max(distancias(grafo([[n, n + 1] for n in range(9000)]), 0).values()) = 9000 | Correcto. 9001 personas en fila, y el último se entera el día 9000. Como no se llama a sí misma, no hay tope de llamadas.
distancias(grafo([["Ana", "Leo"]]), "Eva") = KeyError | Correcto. Eva no está en la red, y no se inventa nada.
distancias({"Ana": ["Leo"]}, "Ana") = KeyError | Falla. Ana conoce a Leo, pero la red no tiene lista para Leo. Pasa mucho cuando las flechas van en un solo sentido y las escribe otra persona.
```

```arreglo
caso: distancias({"Ana": ["Leo"]}, "Ana")
pista: A Leo se le busca y no está. ¿Qué lista le corresponde a alguien de quien no se sabe a quién conoce?
idea: Una vacía. Antes de empezar, se repasa la red y se le pone una a cada nombre que salga en la lista de otro y no tenga la suya.
prueba: distancias_de_ida({"Ana": ["Leo"]}, "Ana") = {'Ana': 0, 'Leo': 1}; distancias_de_ida({"Ana": ["Leo", "Eva"], "Eva": ["Ana"]}, "Ana") = {'Ana': 0, 'Leo': 1, 'Eva': 1}; distancias_de_ida({"Ana": []}, "Ana") = {'Ana': 0}
```

```arreglado
distancias_de_ida
```

`dict(red)` hace una copia. Sin ella, la función dejaría nombres nuevos en la red de quien la llamó.

**Ya sabes** encontrar el camino con menos pasos en cualquier red, aunque haya millones de caminos.

**Hoy** lo usan muchos juegos en los que un personaje te persigue sorteando paredes. Y el bote de pintura de un programa de dibujo: la mancha crece por igual hacia todos los lados hasta que topa con un borde.

## Variantes

La primera no tiene cola y pregunta mucho más. La segunda es la misma, contada por días. La tercera sale de los dos lados a la vez.

### Repasando hasta que nada cambie

Se recorren todas las amistades y, si alguien puede enterarse antes, se corrige. Y otra vez, hasta que en una vuelta entera no cambie nada.

```variante
funcion: distancias_corrigiendo
tipo: Punto de partida
mide: veces que pregunta = 8; veces que pregunta = 10
llama: distancias_corrigiendo(grafo(conexiones), inicio)
datos: [["Ana", "Leo"], ["Ana", "Eva"], ["Leo", "Luz"], ["Eva", "Hugo"], ["Luz", "Hugo"], ["Hugo", "Nico"]], "Ana"; [["Ana", "Leo"], ["Ana", "Eva"], ["Leo", "Luz"], ["Eva", "Hugo"], ["Luz", "Hugo"], ["Hugo", "Nico"]], "Nico"
iguales: True
```

```predecir
pregunta: Cinco personas están en fila: A conoce a B, B a C, C a D y D a E. La red las recorre de A a E, y empieza a saberlo E. ¿Cuántas vueltas completas da?
respuesta: 5
comprobar: veces 7 distancias_corrigiendo(grafo([["A", "B"], ["B", "C"], ["C", "D"], ["D", "E"]]), "E")
si 1: En la primera vuelta solo se entera D. Cuando se miró a los demás, aún no se sabía nada.
si 4: Con 4 ya lo saben todos, pero todavía no lo sabe el programa.
si 2: Eso pasa si empieza A: cada uno se entera justo antes de que le toque.
pista: En cada vuelta se entera una persona más. ¿Y cómo sabe que ha acabado?
explicacion: Cuatro para que se enteren todos y una más para comprobar que nada cambia. Con la red al revés, habrían bastado dos.
```

Depende del orden en que estén guardados, y eso no es buena señal. Vuelve en la ficha de Dijkstra, porque sabe hacer algo que las demás no saben.

### Día a día

Sin cola: una lista con quien se ha enterado hoy, y otra con quien se entera mañana.

```variante
funcion: distancias_por_dias
tipo: Escrita de otra forma
mide: veces que pregunta = 8; veces que pregunta = 8
llama: distancias_por_dias(grafo(conexiones), inicio)
datos: [["Ana", "Leo"], ["Ana", "Eva"], ["Leo", "Luz"], ["Eva", "Hugo"], ["Luz", "Hugo"], ["Hugo", "Nico"]], "Ana"; [["Ana", "Leo"], ["Ana", "Eva"], ["Leo", "Luz"], ["Eva", "Hugo"], ["Luz", "Hugo"], ["Hugo", "Nico"]], "Hugo"
iguales: True
```

```predecir
pregunta: Empieza Ana, con la red de siempre. ¿Cuántas listas de «mañana» se preparan?
respuesta: 4
comprobar: veces 5 distancias_por_dias(grafo([["Ana", "Leo"], ["Ana", "Eva"], ["Leo", "Luz"], ["Eva", "Hugo"], ["Luz", "Hugo"], ["Hugo", "Nico"]]), "Ana")
si 3: Nico se entera el día 3, y todavía tiene que contarlo.
si 6: Se prepara una por día, no una por persona.
si 5: El último día no se entera nadie nuevo, y ahí se acaba.
pista: Una por cada día en que alguien tiene algo que contar. ¿Cuál es el último?
explicacion: Los días 0, 1, 2 y 3. El 3 lo cuenta Nico, la lista de mañana queda vacía y se termina.
```

Hace exactamente las mismas preguntas. Se elige por comodidad: esta sabe siempre qué día es, y va bien si cada día hay que hacer algo más.

### Desde los dos lados

Si solo interesa una persona, no hace falta avisar a todo el mundo. Se sale de las dos a la vez, avanzando siempre por el lado que tenga menos gente, hasta que se encuentran.

```variante
funcion: distancia_por_los_dos_lados
tipo: Para casos difíciles
mide: listas que lee = 6; listas que lee = 13
llama: distancia_por_los_dos_lados(grafo(conexiones), inicio, "Nico")
datos: [["Ana", "Leo"], ["Ana", "Eva"], ["Leo", "Luz"], ["Eva", "Hugo"], ["Luz", "Hugo"], ["Hugo", "Nico"]], "Ana"; [["Ana", "Leo"], ["Ana", "Eva"], ["Leo", "Luz"], ["Eva", "Hugo"], ["Luz", "Hugo"], ["Hugo", "Nico"]], "Luz"
iguales: any("Nico" in pareja for pareja in conexiones)
compara: una.get("Nico") == otra
```

```predecir
pregunta: Cada persona conoce a 10 nuevas, y el amigo que buscas está a 6 pasos. Saliendo solo de ti, el sexto día se entera un millón. Saliendo de los dos lados, ¿cuántos se enteran el último día de cada lado?
respuesta: 1000
comprobar: da 10 ** ((distancia_por_los_dos_lados(grafo([[n, n + 1] for n in range(6)]), 0, 6)) // 2)
si 500000: No se reparten la gente, sino los pasos.
si 10000: Cada lado da la mitad de los pasos: ¿cuántos son?
si 1000000: Eso es llegando hasta el final. Se encuentran a medio camino.
pista: Se encuentran a 3 pasos de cada uno. ¿Cuántos se enteran el tercer día?
explicacion: 10 por 10 por 10 en cada lado: unos pocos miles en total, en lugar de un millón.
```

### Cuál usar

| Si… | Usa |
|---|---|
| Quieres los pasos a todos los sitios | `distancias` |
| Hay quien solo sale en la lista de otro | `distancias_de_ida`, el arreglo de «Llevar al límite» |
| Cada día hay que hacer algo | `distancias_por_dias` |
| Buscas a una sola persona en una red enorme | `distancia_por_los_dos_lados` |
| Hay tramos que restan, y una red pequeña | `distancias_corrigiendo`, con los cambios que verás en la ficha de Dijkstra |
| Quieres también el camino, y no escribirlo | `nx.shortest_path`. Es lo que sigue, «En la práctica» |

## En la práctica

`networkx` hace este recorrido de varias maneras, según lo que se le pregunte.

### Lo que se usa

```python
import networkx as nx

red = nx.Graph([["Ana", "Leo"], ["Ana", "Eva"], ["Leo", "Luz"], ["Eva", "Hugo"], ["Luz", "Hugo"], ["Hugo", "Nico"]])
print(nx.single_source_shortest_path_length(red, "Ana"))
print(nx.shortest_path(red, "Ana", "Nico"))
sorted(nx.ego_graph(red, "Hugo", radius=1))
```

```salida
{'Ana': 0, 'Leo': 1, 'Eva': 1, 'Luz': 2, 'Hugo': 2, 'Nico': 3}
['Ana', 'Eva', 'Hugo', 'Nico']
['Eva', 'Hugo', 'Luz', 'Nico']
```

```python-nuevo
`nx.single_source_shortest_path_length()`: Los pasos desde un punto a todos los demás. Lo mismo que `distancias`.
`nx.ego_graph()`: El trozo de red que queda cerca de un punto. `radius` es hasta cuántos pasos.
```

### Qué hace distinto

Casi nada. Por dentro va por días, como la segunda variante. Cuando se le pide el camino entre dos puntos sale de los dos lados, como la tercera. Y si no hay camino, no devuelve `None`: da un error, `NetworkXNoPath`.

### Cuánto se gana

```ventaja
pregunta: Con 20 000 personas, ¿cuánto más rápida será la de `networkx`?
una: distancias(red, 0)
otra: dict(nx.single_source_shortest_path_length(otra_red, 0))
crece: personas
con: 2000, 6000, 20000
hasta: 40000
importa: import random
importa: import networkx as nx
prepara: conexiones = [[k, random.randrange(k)] for k in range(1, n)] + [random.sample(range(n), 2) for _ in range(2 * n)]
prepara: red, otra_red = grafo(conexiones), nx.Graph(conexiones)
da: 0.7 a 5
al crecer: se detiene
explicacion: Poco o nada. Las dos hacen el mismo trabajo y las dos están escritas en Python. Cuando una librería no cambia la idea ni el idioma, no puede ganar mucho. Para redes de millones hay que salir de Python: eso se verá en la ficha que sigue, con SciPy.
```

### Qué límites quita

```destinos
distancias({"Ana": ["Leo"]}, "Ana") = KeyError → dict(nx.single_source_shortest_path_length(nx.DiGraph({"Ana": ["Leo"]}), "Ana")) = {'Ana': 0, 'Leo': 1} | Desaparece | Al hacer la red, cada nombre que sale tiene su sitio. `DiGraph` es la de un solo sentido.
nx.shortest_path(nx.Graph([["Ana", "Leo"], ["Hugo", "Nico"]]), "Ana", "Nico") = NetworkXNoPath | Aparece | Si no hay camino, da un error. Pregunta antes con `nx.has_path`.
```

### Una costumbre: apuntar de dónde viene cada dato

En «Cambiar» has guardado quién se lo contó a cada uno. Costaba lo mismo que apuntar el día, y sin eso no habría forma de saber el camino. Pasa con todo: al guardar un resultado, guarda también **de dónde ha salido**. En ese momento es gratis, y después es imposible.

```python
precios = [("mercado", "pan", 1.2), ("súper", "pan", 1.0), ("súper", "uvas", 3.1), ("mercado", "uvas", 2.4)]

mejor = {}
for tienda, cosa, precio in precios:
    if cosa not in mejor or precio < mejor[cosa][0]:
        mejor[cosa] = (precio, tienda)
mejor
```

```salida
{'pan': (1.0, 'súper'), 'uvas': (2.4, 'mercado')}
```

Con solo el precio sabrías lo que te ibas a gastar, y no adónde ir.

### Cuándo escribir la tuya

A menudo. Muchas redes no están escritas en ningún sitio: los movimientos de un juego, las casillas de un mapa, las palabras que se parecen. Para pasárselas a `networkx` habría que apuntarlas todas antes. Con la tuya se pueden ir calculando los vecinos **cuando hacen falta**.

## Resolver

Cuatro problemas, de menos a más, y al final una función con un fallo, para romperla. No hacen falta para seguir.

### De una palabra a otra

Cambiando una letra cada vez, y pasando siempre por palabras de la lista, ¿en cuántos cambios se va de una a otra? Escribe `de_palabra_en_palabra`, que recibe las palabras, la primera y la última, y devuelve cuántos cambios hacen falta. Si no se puede, `None`. La primera siempre se parece a alguna.

```problema
clase: Usarlo
casos: de_palabra_en_palabra(["casa", "cama", "capa", "copa", "cosa"], "cama", "copa") = 2; de_palabra_en_palabra(["pan", "pez", "paz", "par", "mar", "sol"], "pez", "mar") = 3; de_palabra_en_palabra(["pan", "par", "sol", "sal"], "pan", "sol") = None; de_palabra_en_palabra(["pan", "par"], "pan", "par") = 1; de_palabra_en_palabra(["pan", "par"], "par", "par") = 0; de_palabra_en_palabra(["sol", "sal", "sabe"], "sol", "sabe") = None; de_palabra_en_palabra(["pares", "pan", "par"], "par", "pares") = None
pista: Ya están las parejas de palabras que se parecen. ¿Qué dos funciones tuyas convierten eso en «a cuántos pasos está cada una»?
pista: `distancias(grafo(conexiones), inicio)` es un diccionario. Con `.get(fin)` da el número, o `None` si esa palabra no está.
```

```empieza
def cambia_una(una, otra):
    distintas = sum(letra != suya for letra, suya in zip(una, otra))
    return len(una) == len(otra) and distintas == 1

def de_palabra_en_palabra(palabras, inicio, fin):
    conexiones = []
    for i in range(len(palabras)):
        for otra in palabras[i + 1 :]:
            if cambia_una(palabras[i], otra):
                conexiones.append([palabras[i], otra])
    return len(conexiones)
```

```resuelto
def cambia_una(una, otra):
    distintas = sum(letra != suya for letra, suya in zip(una, otra))
    return len(una) == len(otra) and distintas == 1

def de_palabra_en_palabra(palabras, inicio, fin):
    conexiones = []
    for i in range(len(palabras)):
        for otra in palabras[i + 1 :]:
            if cambia_una(palabras[i], otra):
                conexiones.append([palabras[i], otra])
    return distancias(grafo(conexiones), inicio).get(fin)
```

Lo inventó Lewis Carroll, el de *Alicia*, para entretener a dos niñas en unas Navidades. Lo llamó *Doublets*.

### Los saltos de un caballo

En ajedrez, un caballo avanza dos casillas en una dirección y una en la otra. ¿Cuántos saltos necesita para ir de una casilla a otra? Escribe `saltos_de_caballo`, que recibe dos casillas, cada una como `(fila, columna)`, con números del 0 al 7.

```problema
clase: Usarlo
casos: saltos_de_caballo((0, 0), (1, 2)) = 1; saltos_de_caballo((0, 0), (0, 3)) = 3; saltos_de_caballo((0, 0), (1, 1)) = 4; saltos_de_caballo((0, 0), (7, 7)) = 6; saltos_de_caballo((3, 3), (3, 3)) = 0; saltos_de_caballo((3, 3), (3, 4)) = 3; saltos_de_caballo((7, 7), (6, 6)) = 4
pista: La red son las 64 casillas, y el recorrido ya está. Pero este caballo también salta tres casillas en línea recta. ¿Dónde se decide eso?
pista: Sumar 3 no basta: 3 y 0 también suman 3. Tiene que ser un 1 y un 2, en cualquier orden.
```

```empieza
def saltos_de_caballo(desde, hasta):
    casillas = [(f, c) for f in range(8) for c in range(8)]
    red = {}
    for f, c in casillas:
        red[(f, c)] = []
        for otra_f, otra_c in casillas:
            if abs(f - otra_f) + abs(c - otra_c) == 3:
                red[(f, c)].append((otra_f, otra_c))
    return distancias(red, desde)[hasta]
```

```resuelto
def saltos_de_caballo(desde, hasta):
    casillas = [(f, c) for f in range(8) for c in range(8)]
    red = {}
    for f, c in casillas:
        red[(f, c)] = []
        for otra_f, otra_c in casillas:
            if sorted([abs(f - otra_f), abs(c - otra_c)]) == [1, 2]:
                red[(f, c)].append((otra_f, otra_c))
    return distancias(red, desde)[hasta]
```

La casilla de al lado en diagonal, desde la esquina, le cuesta cuatro saltos, y la esquina contraria, seis. Lo que está cerca en el tablero no está cerca **en la red**.

### Dos equipos

Quieres repartir a un grupo en dos equipos para que nadie juegue con alguien a quien conoce. Escribe `dos_equipos`, que recibe las parejas de conocidos y devuelve los dos equipos, con los nombres en el orden en que los da `distancias` al empezar por el primero de la primera pareja. Si no se puede, `None`. Todos están unidos, aunque sea a través de otros.

```problema
clase: Darle la vuelta
casos: dos_equipos([["Ana", "Leo"], ["Leo", "Eva"]]) = [["Ana", "Eva"], ["Leo"]]; dos_equipos([["Ana", "Leo"], ["Leo", "Eva"], ["Eva", "Ana"]]) = None; dos_equipos([["Ana", "Leo"], ["Ana", "Eva"], ["Leo", "Hugo"], ["Eva", "Hugo"]]) = [["Ana", "Hugo"], ["Leo", "Eva"]]; dos_equipos([["A", "B"], ["B", "C"], ["C", "D"], ["D", "E"], ["E", "A"]]) = None; dos_equipos([["Ana", "Leo"]]) = [["Ana"], ["Leo"]]; dos_equipos([["A", "B"], ["B", "C"], ["C", "D"]]) = [["A", "C"], ["B", "D"]]
pista: Los que están a un número par de pasos van en un equipo, y los demás, en el otro. Así quien conoces suele caer en el contrario. ¿Siempre?
pista: No siempre: con tres que se conocen entre sí, no hay manera. Antes de devolver nada, repasa las parejas. Si los dos están en el mismo equipo, `None`.
```

```empieza
def dos_equipos(conexiones):
    lejos = distancias(grafo(conexiones), conexiones[0][0])
    uno = [nombre for nombre in lejos if lejos[nombre] % 2 == 0]
    otro = [nombre for nombre in lejos if lejos[nombre] % 2 == 1]
    return [uno, otro]
```

```resuelto
def dos_equipos(conexiones):
    lejos = distancias(grafo(conexiones), conexiones[0][0])
    uno = [nombre for nombre in lejos if lejos[nombre] % 2 == 0]
    otro = [nombre for nombre in lejos if lejos[nombre] % 2 == 1]
    for nombre, conocido in conexiones:
        if (nombre in uno) == (conocido in uno):
            return None
    return [uno, otro]
```

Solo falla si hay una vuelta de un número **impar** de personas. Y como el reparto sale obligado desde la primera, si este no vale, no vale ninguno.

### Cuándo arde el último árbol

En un bosque visto desde arriba hay árboles, `"A"`, claros, `"."`, y árboles que ya arden, `"F"`. Cada minuto, el fuego pasa a los árboles de al lado: arriba, abajo, izquierda y derecha. Escribe `cuando_arde`, que recibe las filas y devuelve en qué minuto empieza a arder el último. Si alguno se salva, `None`. Siempre arde alguno al principio.

```problema
clase: Combinarlo
casos: cuando_arde(["FAA"]) = 2; cuando_arde(["FAAAF"]) = 2; cuando_arde(["F.A"]) = None; cuando_arde(["AFA", "AAA", "..A"]) = 3; cuando_arde(["F"]) = 0; cuando_arde(["FA.", ".AA", "F.A"]) = 4; cuando_arde(["AAF", "AAA", "FAA"]) = 2; cuando_arde(["AF"]) = 1; cuando_arde(["A", "F"]) = 1
pista: Este código hace bien la red, pero empieza en un solo fuego, el último que ha visto. ¿Cómo se empieza desde varios a la vez, si `distancias` recibe uno?
pista: Inventa un punto más, el rayo, unido a todos los que arden al principio. Empieza por él, y resta 1 al final.
```

```empieza
def cuando_arde(bosque):
    alto, ancho = len(bosque), len(bosque[0])
    arboles = [(f, c) for f in range(alto) for c in range(ancho) if bosque[f][c] != "."]
    red = {}
    for f, c in arboles:
        lados = [(f - 1, c), (f + 1, c), (f, c - 1), (f, c + 1)]
        red[(f, c)] = [lado for lado in lados if lado in arboles]
    fuegos = [(f, c) for f, c in arboles if bosque[f][c] == "F"]
    lejos = distancias(red, fuegos[-1])
    if len(lejos) < len(red):
        return None
    return max(lejos.values())
```

```resuelto
def cuando_arde(bosque):
    alto, ancho = len(bosque), len(bosque[0])
    arboles = [(f, c) for f in range(alto) for c in range(ancho) if bosque[f][c] != "."]
    red = {}
    for f, c in arboles:
        lados = [(f - 1, c), (f + 1, c), (f, c - 1), (f, c + 1)]
        red[(f, c)] = [lado for lado in lados if lado in arboles]
    red["rayo"] = [(f, c) for f, c in arboles if bosque[f][c] == "F"]
    lejos = distancias(red, "rayo")
    if len(lejos) < len(red):
        return None
    return max(lejos.values()) - 1
```

El rayo no existe, pero así no ha hecho falta tocar `distancias`. Muchas veces sale más a cuenta **cambiar los datos** que cambiar el programa.

### El primero que llega

Quien la escribió guarda en la cola a cada persona con su día, y lo apunta cuando sale a contarlo. En los tres casos de abajo acierta.

```rompe
casos: distancias(grafo([["Ana", "Leo"], ["Leo", "Eva"]]), "Ana") = {'Ana': 0, 'Leo': 1, 'Eva': 2}; distancias(grafo([["Ana", "Leo"], ["Ana", "Eva"], ["Ana", "Hugo"]]), "Ana") = {'Ana': 0, 'Leo': 1, 'Eva': 1, 'Hugo': 1}; distancias(grafo([["Ana", "Leo"], ["Ana", "Eva"], ["Leo", "Hugo"], ["Eva", "Hugo"]]), "Ana") = {'Ana': 0, 'Leo': 1, 'Eva': 1, 'Hugo': 2}
rompe: grafo([["Ana", "Leo"], ["Ana", "Eva"], ["Leo", "Eva"]]), "Ana"
vale: inicio in red and all(uno not in red[uno] for uno in red) | Una red hecha con `grafo`, sin nadie unido a sí mismo, y que empiece alguien de la red.
pista: Mientras alguien espera en la cola, para el programa todavía «no lo sabe». ¿Qué pasa si otra persona se lo quiere contar?
pista: Haz que dos que se enteran el mismo día se conozcan entre sí.
```

```rota
def distancias(red, inicio):
    lejos = {}
    pendientes = Cola(2 * len(red))
    pendientes.poner([inicio, 0])
    while len(pendientes) > 0:
        actual, dia = pendientes.quitar()
        lejos[actual] = dia
        for vecino in red[actual]:
            if vecino not in lejos:
                pendientes.poner([vecino, dia + 1])
    return lejos
```

Leo y Eva se enteran el día 1. Leo sale a contarlo, ve que Eva no está apuntada todavía y la pone otra vez, con un día 2. Cuando sale la segunda vez, ese 2 **tapa** el 1 bueno. En el tercer caso también hay uno repetido, Hugo, pero las dos veces con el mismo día, y no se nota. Lo que se apunta tarde se puede apuntar dos veces.
