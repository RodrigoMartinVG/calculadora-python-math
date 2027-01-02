# Dijkstra
funcion: dijkstra
entradas: carreteras = [["Alba", "Brea", 7], ["Alba", "Cima", 3], ["Cima", "Brea", 2], ["Brea", "Duna", 4], ["Cima", "Eras", 8], ["Duna", "Eras", 1], ["Eras", "Faro", 5]], inicio = "Alba"
columnas: actual, total, lejos
llamada: dijkstra(mapa(carreteras), inicio)
acompañan: mapa
resumen: Dice lo menos que se tarda en llegar a cada punto de una red, cuando cada tramo cuesta lo suyo.
aprendes: a encontrar el camino que menos cuesta, y a saber cuándo una respuesta ya es definitiva.

## A mano

Ya no hay nieve. Quieres ir de Alba a Eras, y de cada carretera sabes los minutos:

| De | A | Minutos |
|---|---|---|
| Alba | Brea | 7 |
| Alba | Cima | 3 |
| Cima | Brea | 2 |
| Brea | Duna | 4 |
| Cima | Eras | 8 |
| Duna | Eras | 1 |

Con la cola de la ficha del rumor ganaría el camino **con menos carreteras**: Alba, Cima, Eras. Son dos, y 11 minutos. Mira este otro: Alba, Cima, Brea, Duna y Eras. Son cuatro, y tardas 3 + 2 + 4 + 1 = **10**.

¿Cómo se encuentra sin probarlos todos? Apunta a cuánto está cada pueblo al que ya sabes ir, y quédate siempre con **el que esté más cerca**:

- Desde Alba: Cima a 3, Brea a 7. El más cercano es **Cima**, y sus 3 minutos ya no los mejora nadie: por cualquier otro lado se empieza tardando 7.
- Desde Cima, Brea está a 3 + 2 = 5. Mejor que los 7 de antes. Y Eras, a 11.
- El más cercano ahora es **Brea**, a 5. Desde ahí, Duna a 9.
- Después **Duna**, a 9, y Eras pasa de 11 a 10.

**Ahora tú.** Arreglan la carretera de Alba a Brea, y ahora se tarda 4. ¿Por dónde vas a Eras? ¿Y cuánto tardas?

```respuesta
Por **Brea y Duna**: 4 + 4 + 1 = **9** minutos. Por Cima se llega a Brea en 5, y ahora es mejor ir derecho, en 4.
```

```datos
dijkstra(mapa([["Alba", "Brea", 7], ["Alba", "Cima", 3], ["Cima", "Brea", 2], ["Brea", "Duna", 4], ["Cima", "Eras", 8], ["Duna", "Eras", 1]]), "Alba")["Eras"] == 10 = True
dijkstra(mapa([["Alba", "Brea", 4], ["Alba", "Cima", 3], ["Cima", "Brea", 2], ["Brea", "Duna", 4], ["Cima", "Eras", 8], ["Duna", "Eras", 1]]), "Alba")["Eras"] = 9
```

## Predecir

La red la hace `mapa`. Es como `grafo`, pero de cada vecino guarda también los minutos:

```python
mapa([["Alba", "Brea", 7], ["Alba", "Cima", 3]])
```

```salida
{'Alba': {'Brea': 7, 'Cima': 3}, 'Brea': {'Alba': 7}, 'Cima': {'Alba': 3}}
```

Y el programa es el de siempre. Ahora lo que falta por mirar está en tu **montículo**, que saca siempre lo menor.

```partes
2: Los pueblos ya decididos, y sus minutos
3-4: El montículo. A donde estás, se llega en 0
5-6: Saca el que menos tarda de todos los apuntados
7-8: Si no estaba decidido, ya lo está
9-10: Apunta cuánto se tarda en llegar a cada vecino pasando por él
11: Los minutos hasta cada pueblo
```

```predecir
pregunta: Con los minutos del principio, ponen un semáforo entre Cima y Brea, y se tardan 6 en vez de 2. ¿Cuánto se tarda ahora de Alba a Eras?
respuesta: 11
comprobar: da dijkstra(mapa([["Alba", "Brea", 7], ["Alba", "Cima", 3], ["Cima", "Brea", 6], ["Brea", "Duna", 4], ["Cima", "Eras", 8], ["Duna", "Eras", 1], ["Eras", "Faro", 5]]), "Alba")["Eras"]
si 10: Eso era antes del semáforo.
si 12: Ese es un camino de verdad, por Brea y Duna. Hay otro un minuto mejor.
si 14: Por Cima y Brea ya no compensa. ¿Y sin pasar por Brea?
pista: Hay tres que pueden ganar. Por Cima directo, por Brea directo, y por Cima y Brea. Suma cada uno.
explicacion: Por Cima son 3 + 8 = 11. Un semáforo en una carretera cambia el camino entero, y no solo ese tramo.
```

```predecir
pregunta: Con los minutos del principio, ¿en qué lugar queda decidida Eras? Alba es la primera.
respuesta: 5
comprobar: da list(dijkstra(mapa([["Alba", "Brea", 7], ["Alba", "Cima", 3], ["Cima", "Brea", 2], ["Brea", "Duna", 4], ["Cima", "Eras", 8], ["Duna", "Eras", 1], ["Eras", "Faro", 5]]), "Alba")).index("Eras") + 1
si 3: Está a dos carreteras, pero aquí el orden lo dan los minutos.
si 4: Duna está a 9 y Eras, a 10.
si 6: La última es Faro: para llegar hay que pasar por Eras.
pista: Se deciden de menos a más minutos: 0, 3, 5…
explicacion: Alba a 0, Cima a 3, Brea a 5, Duna a 9 y Eras a 10. Se apuntó pronto, con 11, pero antes de sacarla apareció un camino mejor.
```

```repaso
pregunta: Las carreteras son {carreteras}, y se sale de {inicio}. ¿Cuántos minutos se tarda hasta "D"?
comprobar: da dijkstra(mapa({carreteras}), {inicio})["D"]
con: [["A", "B", 3], ["B", "D", 4], ["A", "D", 9]], "A"; [["A", "B", 2], ["A", "D", 5], ["B", "D", 1]], "A"; [["A", "B", 6], ["A", "C", 2], ["C", "B", 3], ["B", "D", 1]], "A"; [["A", "D", 2], ["A", "B", 1], ["B", "D", 5]], "A"; [["A", "B", 4], ["B", "C", 4], ["C", "D", 4], ["A", "D", 13]], "A"; [["A", "C", 5], ["C", "D", 3], ["A", "B", 3], ["B", "D", 6]], "A"
pista: Apunta los vecinos de A con sus minutos, y quédate con el más cercano. Después, los de ese.
explicacion: Gana el camino que suma menos, aunque tenga más carreteras.
```

## Ejecutar

Con «?», lo mejor que se sabe hasta ahora. Cuando la pierde, ya está decidido.

```frases
2: Todavía no hay ningún pueblo decidido.
3: Un montículo vacío. Arriba estará siempre el que menos tarda.
4: A {inicio["inicio"]} se llega en 0 minutos: ya estás ahí.
5 si len(pendientes) == 0: No queda nada apuntado.
5: {"Queda uno apuntado" if len(pendientes) == 1 else f"Quedan {len(pendientes)} apuntados"}.
6: Saca del montículo el que menos tarda.
7 si actual in lejos: Sale {actual}, a {total}. Pero ya estaba decidido, a {lejos[actual]}.
7: Sale {actual}, a {total}. No estaba decidido.
8: Ningún otro camino puede ser mejor. {actual} queda a {total}.
9 si veces[10] == sum(len(red[pueblo]) for pueblo in lejos): Ya ha mirado todas las carreteras de {actual}.
9 si veces[10] == sum(len(red[pueblo]) for pueblo in lejos if pueblo != actual): Mira qué carreteras salen de {actual}.
9: Sale otra carretera de {actual}.
10 si vecino in lejos: De vuelta a {vecino} serían {total} + {minutos} = {total + minutos}. Lo apunta, aunque no servirá.
10: A {vecino}, pasando por aquí: {total} + {minutos} = {total + minutos}. Lo apunta.
11: Todos los pueblos a los que se llega están decididos.
fin: Devuelve {valor}. Son los minutos desde {inicio["inicio"]} hasta cada uno.
```

```pregunta
6 si pendientes.datos[0][1] not in lejos and len({pueblo for _, pueblo in pendientes.datos} - set(lejos)) > 1: ¿Qué pueblo queda decidido ahora?
opciones: {sorted({pueblo for _, pueblo in pendientes.datos} - set(lejos))}
respuesta: {pendientes.datos[0][1]}
comprobar: {luego(7)["actual"]}
acierto: Sí: a {pendientes.datos[0][0]} minutos. Por cualquiera de los otros ya se tarda eso o más, antes de seguir.
fallo: Ese está apuntado, pero hay uno más cerca.
```

Toca los 8 minutos de Cima a Eras y bájalos. ¿A partir de qué número deja de compensar ir por Brea y Duna?

## Entender

**Por qué el más cercano ya es definitivo.** Cima está a 3, y es lo menor que hay apuntado. Si hubiera un camino mejor hasta ella, tendría que empezar por alguno de los otros. Pero llegar a esos ya cuesta 3 o más, y a partir de ahí **solo se puede sumar**. Así que no lo hay. Esto pasa con cada uno que sale.

**Por qué un pueblo se apunta varias veces.** Brea entró con 7 y después con 5. No se busca el 7 para corregirlo. Se deja, y como el 5 sale antes, cuando le toca al 7 Brea ya está decidida y se tira.

**Por qué es el mismo programa.** Compáralo con los de las otras dos fichas. Sale algo de lo pendiente, se mira si es nuevo, y se apuntan sus vecinos. Con una cola sale **el primero que entró**, y se avanza por pasos. Con una pila, **el último**, y se va hasta el fondo. Con un montículo, **el menor**, y se avanza por minutos. Si todas las carreteras tardaran lo mismo, el montículo y la cola darían el mismo resultado.

**Lo que necesita.** Que ningún tramo reste. Si se pudiera llegar a un sitio y ganar tiempo, lo decidido dejaría de ser definitivo. Y una sola carretera entre cada dos pueblos: si le das dos, `mapa` se queda con la última que lee, aunque sea la peor.

```datos
mapa([["Alba", "Brea", 3], ["Alba", "Brea", 7]])["Alba"]["Brea"] == 7 = True
```

**De dónde viene.** Edsger Dijkstra lo pensó en 1956, en la terraza de un café de Ámsterdam, en unos veinte minutos y sin papel. Lo enseñó con un mapa de 64 ciudades de los Países Bajos, y lo publicó tres años después, en dos páginas y media.

```lineas
1: Define la función. Recibe el mapa y de dónde se sale.
2: Lo que se sabe seguro: los minutos hasta cada pueblo decidido.
3: El montículo de la etapa anterior.
4: Cada apunte son dos cosas: los minutos y el pueblo. Los minutos van delante, porque se ordena por lo primero.
5: Mientras quede algo apuntado.
6: Saca el de menos minutos, y separa las dos cosas.
7: ¿Es la primera vez que sale este pueblo?
8: Entonces es la mejor manera de llegar, y se guarda.
9: Recorre sus carreteras: con quién lo unen, y cuánto se tarda.
10: Apunta al vecino con los minutos de llegar hasta aquí y los de este tramo.
11: Devuelve los minutos.
```

## Cambiar

Un navegador no dice solo «10 minutos». Dice por dónde. Escribe `por_donde`, que recibe el mapa, de dónde se sale y adónde se va, y devuelve la lista de los pueblos del mejor camino, con los dos incluidos. Si no se llega, `None`.

```cambiar
funcion: por_donde
pista: El final ya sabe rehacer el camino si `viene` dice por quién se llegó a cada uno. ¿Quién lo sabe? El que lo apunta en el montículo. Que cada apunte lleve una cosa más.
casos: por_donde({"A": {"B": 7, "C": 3}, "B": {"A": 7, "C": 2}, "C": {"A": 3, "B": 2}}, "A", "B") = ["A", "C", "B"]; por_donde({"A": {"B": 4}, "B": {"A": 4}}, "A", "B") = ["A", "B"]; por_donde({"A": {"B": 4}, "B": {"A": 4}}, "A", "A") = ["A"]; por_donde({"A": {}, "B": {}}, "A", "B") = None; por_donde({"A": {"B": 1, "C": 9}, "B": {"A": 1, "D": 1}, "C": {"A": 9, "D": 1}, "D": {"B": 1, "C": 1}}, "A", "C") = ["A", "B", "D", "C"]
```

```inicio
def por_donde(red, inicio, fin):
    viene = {}
    pendientes = Monticulo()
    pendientes.poner((0, inicio))
    while len(pendientes) > 0:
        total, actual = pendientes.quitar()
        if actual not in viene:
            viene[actual] = None
            for vecino, minutos in red[actual].items():
                pendientes.poner((total + minutos, vecino))
    if fin not in viene:
        return None
    pueblos = []
    while fin is not None:
        pueblos.append(fin)
        fin = viene[fin]
    return pueblos[::-1]
```

```solucion
def por_donde(red, inicio, fin):
    viene = {}
    pendientes = Monticulo()
    pendientes.poner((0, inicio, None))
    while len(pendientes) > 0:
        total, actual, desde = pendientes.quitar()
        if actual not in viene:
            viene[actual] = desde
            for vecino, minutos in red[actual].items():
                pendientes.poner((total + minutos, vecino, actual))
    if fin not in viene:
        return None
    pueblos = []
    while fin is not None:
        pueblos.append(fin)
        fin = viene[fin]
    return pueblos[::-1]
```

En la ficha del rumor bastaba con apuntar a quien llegaba primero. Aquí no: el primero que apuntó Brea fue Alba, y no era el bueno. Por eso **de dónde viene** viaja dentro de cada apunte, y se guarda solo al decidir.

## Llevar al límite

```limite
dijkstra({"Alba": {"Brea": 4}, "Brea": {"Alba": 4}, "Cima": {}}, "Alba") = {'Alba': 0, 'Brea': 4} | Correcto. A Cima no se puede ir, y no sale.
dijkstra({"Puerto": {"Valle": 4, "Lago": 6}, "Lago": {"Valle": -3}, "Valle": {}}, "Puerto") = {'Puerto': 0, 'Valle': 4, 'Lago': 6} | Falla. Es lo que gasta de batería un coche eléctrico. Del Lago al Valle es todo bajada, y recupera 3. Por el Lago se llega al Valle gastando 6 − 3 = 3, y dice 4.
dijkstra(mapa([[n, n + 1, 1] for n in range(100000)]), 50000)[50003] = LIMITE | Falla. Solo se quería saber cómo ir tres calles más allá. Y se pone a decidir una ciudad de cien mil cruces.
```

```arreglo
caso: dijkstra({"Puerto": {"Valle": 4, "Lago": 6}, "Lago": {"Valle": -3}, "Valle": {}}, "Puerto")
pista: El Valle se decidió pronto, con 4, y después apareció algo mejor. ¿Y si no se diera nada por definitivo?
idea: Repasar todos los tramos y corregir lo que se pueda mejorar. Y otra vez, hasta que no cambie nada. Ya lo hiciste con el rumor. Si tras tantos repasos como pueblos todavía mejora, es que hay una vuelta en la que se gana siempre, y no tiene solución.
prueba: dijkstra_corrigiendo({"Puerto": {"Valle": 4, "Lago": 6}, "Lago": {"Valle": -3}, "Valle": {}}, "Puerto") = {'Puerto': 0, 'Valle': 3, 'Lago': 6}; dijkstra_corrigiendo({"A": {"B": -1}, "B": {"A": -1}}, "A") = ValueError
cuesta: Mira todos los tramos en cada repaso. En un mapa grande puede tardar cientos de veces más.
```

```arreglado
dijkstra_corrigiendo
```

```arreglo
caso: dijkstra(mapa([[n, n + 1, 1] for n in range(100000)]), 50000)[50003]
pista: Sabes dónde está el destino. ¿Qué cruces no merece la pena ni mirar?
idea: Los que se alejan. A los minutos que se llevan se les suma lo que falta como mínimo, en línea recta. Así sale antes el que va en la buena dirección, y al llegar se para. Lo que falta hay que calcularlo de menos o justo, y nunca de más.
prueba: dijkstra_hacia(mapa([[n, n + 1, 1] for n in range(100000)]), 50000, 50003, lambda n: abs(n - 50003)) = 3; dijkstra_hacia(mapa([["Alba", "Brea", 7], ["Alba", "Cima", 3], ["Cima", "Brea", 2]]), "Alba", "Brea", lambda pueblo: 0) = 5
```

```arreglado
dijkstra_hacia
```

`falta` es una función que le das tú, porque solo tú sabes qué es «estar cerca» en tu mapa. Si siempre da 0, es el Dijkstra de la ficha, pero se para al llegar. Este método se llama A\*, «A estrella», y se inventó en 1968 para que un robot cruzara una habitación.

**Ya sabes** encontrar el mejor camino en cualquier red en la que moverse cueste algo: minutos, dinero, batería o miedo.

**Hoy** los navegadores parten de esta idea, con mucho trabajo hecho de antemano para contestar al instante. Y en muchas redes de ordenadores, los aparatos deciden así por dónde mandar cada mensaje.

## Variantes

La primera es la que publicó Dijkstra, sin montículo. La segunda no busca el menor: deja pasar el tiempo.

### Mirándolos todos

Guarda un solo número por pueblo, el mejor hasta ahora. Para saber cuál es el más cercano, mira toda la lista.

```variante
funcion: dijkstra_sin_monton
tipo: Punto de partida
mide: apuntes que hace = 10; apuntes que hace = 10
datos: [["Alba", "Brea", 7], ["Alba", "Cima", 3], ["Cima", "Brea", 2], ["Brea", "Duna", 4], ["Cima", "Eras", 8], ["Duna", "Eras", 1], ["Eras", "Faro", 5]], "Alba"; [["A", "B", 9], ["A", "C", 6], ["A", "D", 3], ["D", "C", 1], ["C", "B", 1]], "A"
llama: dijkstra_sin_monton(mapa(carreteras), inicio)
iguales: True
```

```python-nuevo
`apuntados.pop(actual)`: En un diccionario, `.pop()` quita esa clave y devuelve lo que guardaba.
```

```predecir
pregunta: Con el mapa del principio y saliendo de Alba, ¿cuántas veces tiene que buscar el más cercano? Decide uno cada vez, en la línea 6.
respuesta: 6
comprobar: veces 6 dijkstra_sin_monton(mapa([["Alba", "Brea", 7], ["Alba", "Cima", 3], ["Cima", "Brea", 2], ["Brea", "Duna", 4], ["Cima", "Eras", 8], ["Duna", "Eras", 1], ["Eras", "Faro", 5]]), "Alba")
si 7: Esas son las carreteras. Aquí se busca una vez por pueblo.
si 15: Con el montículo salen 15 apuntes, contando los repetidos. Aquí no hay repetidos.
pista: ¿Cuántos pueblos hay que decidir?
explicacion: Una por pueblo. Parecen pocas, pero cada una mira todos los apuntados. Con diez mil pueblos pueden ser millones de miradas.
```

Hace menos apuntes, y a cambio busca. Cuál gana depende de **cuántos hay apuntados a la vez**:

- En unas calles en cuadrícula son pocos: se avanza como una mancha, y solo está apuntado el borde. Con unos miles de cruces, esta va mejor.
- Si casi todos están unidos con casi todos, también gana esta, y por mucho. El montículo se llena de apuntes repetidos.
- En una red revuelta, como la de los vuelos, enseguida está apuntado casi todo. Ahí gana el montículo, y cuanto más grande es, por más.

### Un reloj

Sale un coche por cada carretera a la vez, y un reloj avanza de minuto en minuto. Cuando un coche llega a un pueblo el primero, ese es el mejor tiempo, y de ahí salen otros.

```variante
funcion: dijkstra_minuto_a_minuto
tipo: Otra idea
mide: apuntes que salen = 7; apuntes que salen = 7
datos: [["Alba", "Brea", 7], ["Alba", "Cima", 3], ["Cima", "Brea", 2], ["Brea", "Duna", 4], ["Cima", "Eras", 8], ["Duna", "Eras", 1], ["Eras", "Faro", 5]], "Alba"; [["A", "B", 9], ["A", "C", 6], ["A", "D", 3], ["D", "C", 1], ["C", "B", 1]], "A"
llama: dijkstra_minuto_a_minuto(mapa(carreteras), inicio)
iguales: all(minutos >= 1 and minutos == int(minutos) for _, _, minutos in carreteras)
```

```predecir
pregunta: Hay dos pueblos, y una carretera de 60 minutos entre ellos. ¿Cuántas veces avanza el reloj? Cuenta también hasta que vuelve el coche que da la vuelta. Es la línea 11.
respuesta: 121
comprobar: veces 11 dijkstra_minuto_a_minuto(mapa([["A", "B", 60]]), "A")
si 2: El reloj no sabe cuándo va a pasar algo. Pasa por todos los minutos, uno a uno.
si 60: El coche llega en el 60. Después sale otro, de vuelta.
si 120: Casi: empieza en el minuto 0, y ese también cuenta.
pista: El último coche llega en el minuto 120. ¿Y el primer minuto, cuál es?
explicacion: Del 0 al 120 van 121, y solo en tres ha pasado algo. Si en vez de minutos fueran segundos, trabajaría sesenta veces más para lo mismo.
```

Con números pequeños y enteros va muy bien, y no necesita montículo. Con decimales, o con un tramo de 0 minutos, no acaba nunca: el reloj pasa de largo. El montículo hace lo mismo que este reloj, pero **salta directamente al siguiente minuto en el que pasa algo**.

### Cuál usar

| Si… | Usa |
|---|---|
| Cada tramo cuesta distinto, y ninguno resta | `dijkstra` |
| Todos cuestan lo mismo | `distancias`, la del rumor: con una cola basta |
| Algún tramo resta | `dijkstra_corrigiendo`, el arreglo de «Llevar al límite» |
| Vas a un solo sitio y sabes por dónde cae | `dijkstra_hacia`, el otro arreglo |
| El mapa es pequeño o en cuadrícula, o casi todos están unidos con todos | `dijkstra_sin_monton` |
| Los costes son enteros, de 1 en adelante, y pequeños | `dijkstra_minuto_a_minuto` |
| El mapa es enorme | `shortest_path`, de SciPy. Es lo que sigue, «En la práctica» |

## En la práctica

`networkx` para trabajar cómodo, y SciPy cuando hay muchos pueblos o hay que preguntar muchas veces.

### Lo que se usa

```python
import networkx as nx

carreteras = [["Alba", "Brea", 7], ["Alba", "Cima", 3], ["Cima", "Brea", 2], ["Brea", "Duna", 4], ["Cima", "Eras", 8], ["Duna", "Eras", 1]]
red = nx.Graph()
red.add_weighted_edges_from(carreteras, weight="minutos")
print(nx.shortest_path(red, "Alba", "Eras"))
print(nx.shortest_path(red, "Alba", "Eras", weight="minutos"))
nx.shortest_path_length(red, "Alba", "Eras", weight="minutos")
```

```salida
['Alba', 'Cima', 'Eras']
['Alba', 'Cima', 'Brea', 'Duna', 'Eras']
10
```

```python-nuevo
`.add_weighted_edges_from()`: Añade a la red una lista de tramos, cada uno con su coste. `weight` es el nombre que se le da.
`nx.shortest_path_length()`: Lo que cuesta el mejor camino. Sin `weight`, cuántos tramos tiene.
```

Las dos primeras líneas de la salida son la misma pregunta con y sin `weight`. Si se te olvida, no da ningún error: te lleva por donde hay menos carreteras.

### Qué hace distinto

Es el mismo método. Entre dos puntos sale de los dos lados a la vez, como la última variante del rumor. Y comprueba lo que la tuya no: si al decidir un pueblo ve que se podía llegar por menos, avisa con un `ValueError`.

En los navegadores de verdad se prepara antes el mapa: se calculan atajos entre los cruces importantes, y la pregunta se contesta mirando solo unos cientos.

### Cuánto se gana

```ventaja
pregunta: Un mapa de 8000 pueblos. ¿Cuánto más rápido sacará SciPy los minutos desde uno a todos los demás?
una: sum(dijkstra(red, 0).values())
otra: int(shortest_path(tabla, method="D", indices=0).sum())
crece: pueblos
con: 100, 1000, 8000
hasta: 20000
importa: import random
importa: from scipy.sparse import coo_array
importa: from scipy.sparse.csgraph import shortest_path
prepara: red = mapa([[k, random.randrange(k), random.randint(1, 60)] for k in range(1, n) for _ in range(3)])
prepara: tramos = [(uno, otro, minutos) for uno, suyos in red.items() for otro, minutos in suyos.items()]
prepara: desde, hasta, minutos = zip(*tramos)
prepara: tabla = coo_array((minutos, (desde, hasta)), shape=(n, n)).tocsr()
da: 15 a 400
al crecer: se dispara
explicacion: Decenas de veces, y con mapas grandes, más de cien. El método es el mismo, con montículo y todo, pero escrito en C. Tu montículo es una clase de Python, y cada vez que se saca algo se ejecutan decenas de líneas.
```

### Qué límites quita

```destinos
dijkstra({"Puerto": {"Valle": 4, "Lago": 6}, "Lago": {"Valle": -3}, "Valle": {}}, "Puerto") = {'Puerto': 0, 'Valle': 4, 'Lago': 6} → nx.single_source_dijkstra_path_length(nx.DiGraph({"Puerto": {"Valle": {"weight": 4}, "Lago": {"weight": 6}}, "Lago": {"Valle": {"weight": -3}}}), "Puerto") = ValueError | Avisa | No lo resuelve, pero no da un número falso. La que sí puede es `nx.single_source_bellman_ford_path_length`, que corrige, como tu arreglo.
dijkstra(mapa([[n, n + 1, 1] for n in range(100000)]), 50000)[50003] = LIMITE → nx.astar_path_length(nx.path_graph(100001), 50000, 50003, heuristic=lambda uno, otro: abs(uno - otro)) = 3 | Desaparece | Es la misma idea que `dijkstra_hacia`, y `heuristic` es tu `falta`.
```

### Una costumbre: decir en qué se mide

Al programa le da igual si los números son minutos, kilómetros o euros. Suma lo que le des. Si en una lista hay minutos y en otra segundos, el resultado sale, y es falso. En 1999, una sonda que costó cientos de millones se perdió al llegar a Marte porque **un programa daba los impulsos en libras y el otro los leía en newtons**.

Lo más barato es decirlo en el nombre, donde no se puede pasar por alto:

```python
def minutos_de(km, km_por_hora):
    return 60 * km / km_por_hora

carreteras = [["Alba", "Brea", 12, 80], ["Brea", "Cima", 5, 50]]
[[uno, otro, minutos_de(km, velocidad)] for uno, otro, km, velocidad in carreteras]
```

```salida
[['Alba', 'Brea', 9.0], ['Brea', 'Cima', 6.0]]
```

Con `tiempo(distancia, velocidad)` haría las mismas cuentas, y habría que adivinar en qué.

### Cuándo escribir la tuya

Para un mapa de verdad, nunca: hay librerías y servicios que llevan años afinándose. La tuya sirve cuando lo raro es **la regla**: un camino que no puede pasar dos veces por el mismo color, un vale que solo se usa una vez, un coste que depende de la hora. Casi siempre basta con cambiar la línea que suma, o lo que se entiende por «un punto».

## Resolver

Cuatro problemas, de menos a más, y al final una función con un fallo, para romperla. No hacen falta para seguir. En todos, entre dos sitios hay como mucho un camino directo, y entre dos ciudades, un vuelo en cada sentido.

### El viaje más barato

De cada vuelo se sabe de dónde sale, adónde va y lo que cuesta. Y en cada uno hay que pagar aparte la misma tasa. Escribe `viaje_barato`, que recibe los vuelos, la tasa, la salida y el destino, y devuelve lo menos que cuesta llegar, con las escalas que hagan falta. Si no se puede, `None`.

```problema
clase: Usarlo
casos: viaje_barato([["Lima", "Roma", 90], ["Lima", "Oslo", 30], ["Oslo", "Roma", 30]], 0, "Lima", "Roma") = 60; viaje_barato([["Lima", "Roma", 90], ["Lima", "Oslo", 30], ["Oslo", "Roma", 30]], 40, "Lima", "Roma") = 130; viaje_barato([["Lima", "Roma", 90]], 10, "Roma", "Lima") = None; viaje_barato([["Lima", "Roma", 90], ["Lima", "Oslo", 30], ["Oslo", "Roma", 30]], 20, "Lima", "Oslo") = 50; viaje_barato([["Lima", "Roma", 90], ["Roma", "Lima", 70]], 5, "Roma", "Lima") = 75
pista: La red y la búsqueda están bien, pero la tasa no la usa nadie. ¿Cuántas veces se paga en un viaje con una escala?
pista: Una por vuelo. Súmasela al precio de cada uno al hacer la red, y no hay que tocar nada más.
```

```empieza
def viaje_barato(vuelos, tasa, salida, destino):
    red = {}
    for desde, hasta, precio in vuelos:
        red.setdefault(hasta, {})
        red.setdefault(desde, {})[hasta] = precio
    return dijkstra(red, salida).get(destino)
```

```resuelto
def viaje_barato(vuelos, tasa, salida, destino):
    red = {}
    for desde, hasta, precio in vuelos:
        red.setdefault(hasta, {})
        red.setdefault(desde, {})[hasta] = precio + tasa
    return dijkstra(red, salida).get(destino)
```

Con una tasa alta deja de compensar hacer escala. El programa no sabe nada de tasas: lo sabe el mapa.

### La cuesta más suave

Vas en bici y no te importa dar un rodeo, pero sí lo empinado. De cada camino sabes la cuesta que tiene. Escribe `la_mas_suave`, que recibe los caminos y dos pueblos, y devuelve la peor cuesta que no hay más remedio que subir, eligiendo bien la ruta.

```problema
clase: Darle la vuelta
casos: la_mas_suave([["A", "B", 9], ["A", "C", 4], ["C", "B", 5]], "A", "B") = 5; la_mas_suave([["A", "B", 3]], "A", "B") = 3; la_mas_suave([["A", "B", 6], ["A", "C", 2], ["C", "D", 2], ["D", "B", 8]], "A", "B") = 6; la_mas_suave([["A", "B", 2], ["B", "C", 2], ["C", "D", 2], ["A", "D", 5]], "A", "D") = 2; la_mas_suave([["A", "B", 7]], "A", "A") = 0
pista: Este código suma las cuestas, como si fueran minutos. Pero dos cuestas de 4 no hacen una de 8. De una ruta, ¿qué número te importa?
pista: La mayor de las que lleva. En la línea que apunta al vecino, en lugar de `peor + cuesta`, quédate con la más grande de las dos.
```

```empieza
def la_mas_suave(caminos, inicio, fin):
    red = mapa(caminos)
    lejos = {}
    pendientes = Monticulo()
    pendientes.poner((0, inicio))
    while len(pendientes) > 0:
        peor, actual = pendientes.quitar()
        if actual not in lejos:
            lejos[actual] = peor
            for vecino, cuesta in red[actual].items():
                pendientes.poner((peor + cuesta, vecino))
    return lejos[fin]
```

```resuelto
def la_mas_suave(caminos, inicio, fin):
    red = mapa(caminos)
    lejos = {}
    pendientes = Monticulo()
    pendientes.poner((0, inicio))
    while len(pendientes) > 0:
        peor, actual = pendientes.quitar()
        if actual not in lejos:
            lejos[actual] = peor
            for vecino, cuesta in red[actual].items():
                pendientes.poner((max(peor, cuesta), vecino))
    return lejos[fin]
```

¿Por qué sigue valiendo? Porque al alargar una ruta, su peor cuesta puede subir o quedarse igual, pero **nunca bajar**. Es lo único que necesitaba el algoritmo.

### ¿Dónde quedamos?

Varias personas viven en pueblos distintos y quieren verse en uno. Escribe `donde_quedamos`, que recibe las carreteras y los pueblos de cada una, y devuelve el pueblo en el que **la que más tarda** tarda lo menos posible. Si hay varios, el primero por orden alfabético. Se puede ir de cualquiera a cualquiera.

```problema
clase: Combinarlo
casos: donde_quedamos([["A", "B", 5], ["B", "C", 5]], ["A", "C"]) = "B"; donde_quedamos([["A", "B", 1], ["B", "C", 9]], ["A", "C"]) = "B"; donde_quedamos([["A", "B", 4], ["B", "C", 4], ["C", "D", 4]], ["A", "A", "A", "D"]) = "B"; donde_quedamos([["A", "B", 3]], ["A"]) = "A"; donde_quedamos([["A", "B", 2], ["B", "C", 2], ["C", "D", 2], ["D", "E", 2]], ["A", "B", "E"]) = "C"
pista: Este código busca el sitio donde se tarda menos entre todos. En el tercer caso hay tres en A, y se olvida de quien vive en D. ¿Qué número hay que mirar de cada pueblo?
pista: El mayor de los tiempos, y no la suma. Lo demás está bien: una búsqueda desde cada persona.
```

```empieza
def donde_quedamos(carreteras, personas):
    red = mapa(carreteras)
    tiempos = [dijkstra(red, persona) for persona in personas]
    return min(sorted(red), key=lambda pueblo: sum(suyos[pueblo] for suyos in tiempos))
```

```resuelto
def donde_quedamos(carreteras, personas):
    red = mapa(carreteras)
    tiempos = [dijkstra(red, persona) for persona in personas]
    return min(sorted(red), key=lambda pueblo: max(suyos[pueblo] for suyos in tiempos))
```

Con la suma se ahorra gasolina. Con el mayor, nadie se lleva la peor parte. Las dos son buenas respuestas, a preguntas distintas.

### Un vale para una carretera

Tienes un vale para pasar por **una** carretera sin que cuente. Escribe `con_un_vale`, que recibe las carreteras y dos pueblos, y devuelve los minutos del mejor camino, usando el vale donde más convenga. Se puede llegar de uno a otro.

```problema
clase: Combinarlo
casos: con_un_vale([["A", "B", 5], ["B", "C", 9]], "A", "C") = 5; con_un_vale([["A", "B", 5]], "A", "B") = 0; con_un_vale([["A", "B", 4], ["B", "D", 4], ["A", "C", 1], ["C", "D", 50]], "A", "D") = 1; con_un_vale([["A", "B", 3], ["B", "C", 3], ["C", "D", 3]], "A", "D") = 6; con_un_vale([["A", "B", 3]], "A", "A") = 0
pista: No vale hallar el mejor camino y quitarle su tramo más largo: mira el tercer caso. Estar en B con el vale no es lo mismo que estar en B sin él. ¿Y si fueran dos sitios distintos?
pista: Un punto es una pareja, `(pueblo, gastado)`. Cada carretera da tres tramos: entre los dos con el vale, entre los dos sin él, y otro de 0 minutos que lo gasta. Al final, el mejor de `(fin, False)` y `(fin, True)`.
```

```empieza
def con_un_vale(carreteras, inicio, fin):
    red = mapa(carreteras)
    return dijkstra(red, inicio)[fin]
```

```resuelto
def con_un_vale(carreteras, inicio, fin):
    red = {}
    for uno, otro, minutos in carreteras:
        for desde, hasta in ([uno, otro], [otro, uno]):
            for gastado in (False, True):
                red.setdefault((desde, gastado), {})[(hasta, gastado)] = minutos
            red[(desde, False)][(hasta, True)] = 0
    lejos = dijkstra(red, (inicio, False))
    return min(lejos[(fin, False)], lejos[(fin, True)])
```

Es como tener el mapa repetido en dos pisos: arriba, con el vale, y abajo, sin él. Usarlo es bajar por una escalera, y no hay forma de volver a subir. **Un punto de la red no tiene por qué ser un lugar**: es todo lo que hace falta saber para seguir.

### El que antes se ve

Quien la escribió decide los minutos de un pueblo **en cuanto lo ve**, y no cuando sale del montículo. Así no se apunta dos veces.

```rompe
casos: dijkstra(mapa([["A", "B", 3], ["B", "C", 4]]), "A") = {'A': 0, 'B': 3, 'C': 7}; dijkstra(mapa([["A", "B", 3], ["A", "C", 5], ["B", "C", 9]]), "A") = {'A': 0, 'B': 3, 'C': 5}; dijkstra(mapa([["A", "B", 2], ["A", "C", 4], ["B", "D", 3], ["C", "D", 3]]), "A") = {'A': 0, 'B': 2, 'C': 4, 'D': 5}
rompe: mapa([["A", "B", 7], ["A", "C", 3], ["C", "B", 2]]), "A"
vale: inicio in red and all(minutos >= 0 for suyos in red.values() for minutos in suyos.values()) | Un mapa hecho con `mapa`, sin minutos negativos, y que se salga de uno de sus pueblos.
pista: Falla cuando la primera manera de llegar a un pueblo no es la mejor.
pista: Haz un triángulo en el que ir directo tarde más que dar el rodeo.
```

```rota
def dijkstra(red, inicio):
    lejos = {inicio: 0}
    pendientes = Monticulo()
    pendientes.poner((0, inicio))
    while len(pendientes) > 0:
        total, actual = pendientes.quitar()
        for vecino, minutos in red[actual].items():
            if vecino not in lejos:
                lejos[vecino] = total + minutos
                pendientes.poner((total + minutos, vecino))
    return lejos
```

Es lo que hacía `distancias` con la cola, y allí estaba bien: el primero que te ve es siempre el mejor. Con minutos ya no. Ver un pueblo no es llegar a él, y hasta que no es **el más cercano de todos los apuntados**, puede aparecer algo mejor.
