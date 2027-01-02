# Componentes conexas
funcion: componentes
con: recorrer
entradas: conexiones = [["Alba", "Brea"], ["Brea", "Cima"], ["Duna", "Eras"], ["Faro", "Gozo"], ["Gozo", "Hoz"], ["Hoz", "Faro"]]
columnas: punto, grupo, grupos
llamada: componentes(grafo(conexiones))
resumen: Separa una red en los grupos que la forman: dentro de cada uno se llega a todos, y de uno a otro, no.
aprendes: a partir una red en trozos, y a usar un recorrido como pieza de algo mayor.
siguiente: Ya sabes adónde se llega y en cuántos pasos. Pero no se tarda lo mismo por una carretera de montaña que por una autopista. Cuando cada paso cuesta lo suyo, el camino más corto puede ser otro.

## A mano

Ha nevado toda la noche. Solo quedan abiertas estas carreteras:

- de Alba a Brea, y de Brea a Cima
- de Duna a Eras
- de Faro a Gozo, de Gozo a Hoz y de Hoz a Faro

Una quitanieves puede ir por todas las carreteras abiertas, pero **no puede saltar de un pueblo a otro si no hay una**. ¿Cuántas hacen falta para llegar a los ocho pueblos?

Deja una en Alba y mira hasta dónde llega: Brea y Cima. Táchalos. Pasa al siguiente pueblo **sin tachar**, que es Duna, y deja otra, que llega a Eras. Queda Faro, y desde ahí se alcanzan Gozo y Hoz. Son **tres**.

**Ahora tú.** Abren la carretera de Cima a Duna. ¿Con cuántas basta? ¿Y si cortan una de las tres que unen Faro, Gozo y Hoz?

```respuesta
Con **dos**: Alba, Brea, Cima, Duna y Eras quedan todos unidos.

Si cortan una de las de Faro, Gozo y Hoz, **no cambia nada**. Forman una vuelta, y siempre queda el otro lado.
```

```datos
len(componentes(grafo([["Alba", "Brea"], ["Brea", "Cima"], ["Duna", "Eras"], ["Faro", "Gozo"], ["Gozo", "Hoz"], ["Hoz", "Faro"]]))) == 3 = True
len(componentes(grafo([["Alba", "Brea"], ["Brea", "Cima"], ["Cima", "Duna"], ["Duna", "Eras"], ["Faro", "Gozo"], ["Gozo", "Hoz"], ["Hoz", "Faro"]]))) == 2 = True
len(componentes(grafo([["Alba", "Brea"], ["Brea", "Cima"], ["Cima", "Duna"], ["Duna", "Eras"], ["Faro", "Gozo"], ["Gozo", "Hoz"]]))) == 2 = True
```

## Predecir

`recorrer` es la de la ficha anterior, tal cual. Lo nuevo son las últimas nueve líneas, y hacen lo mismo que tú con el lápiz.

```partes
1-11: El recorrido que ya conoces
14-15: Los grupos, y los pueblos ya tachados
16-17: Pasa por todos los pueblos, y se para en los que no están tachados
18: Desde ahí, recorre todo lo que pueda. Eso es un grupo
19-20: Lo guarda, y tacha a todos los del grupo
21: Todos los grupos
```

```predecir
pregunta: Se abren dos carreteras más: de Cima a Duna y de Eras a Faro. ¿Cuántas veces se sale a recorrer? Es la línea 18.
respuesta: 1
comprobar: veces 18 componentes(grafo([["Alba", "Brea"], ["Brea", "Cima"], ["Duna", "Eras"], ["Faro", "Gozo"], ["Gozo", "Hoz"], ["Hoz", "Faro"], ["Cima", "Duna"], ["Eras", "Faro"]]))
si 3: Con esas dos carreteras, los tres grupos se han unido.
si 8: Solo se sale de los pueblos sin tachar. ¿Cuántos quedan después del primer recorrido?
si 2: ¿Queda algún pueblo al que no se llegue desde Alba?
pista: Sal de Alba y sigue todas las carreteras. ¿Qué pueblos te faltan al acabar?
explicacion: Desde Alba se llega a los ocho. Los otros siete ya están tachados, y no vuelve a salir.
```

```predecir
pregunta: En otra comarca hay 10 pueblos y están cortadas todas las carreteras. ¿Cuántos grupos salen?
respuesta: 10
comprobar: da len(componentes({pueblo: [] for pueblo in range(10)}))
si 0: Un pueblo solo también es un grupo, de uno. Alguien tiene que salir de él.
si 1: Para estar en el mismo grupo hay que poder llegar de uno a otro, y aquí no se puede.
pista: ¿Hasta dónde llega una quitanieves que sale de un pueblo sin carreteras?
explicacion: Cada uno es un grupo de un solo pueblo. El número de grupos dice lo partida que está una red: aquí, todo lo posible.
```

```repaso
pregunta: Las parejas son {conexiones}. ¿Cuántos grupos hay?
comprobar: da len(componentes(grafo({conexiones})))
con: [["A", "B"], ["C", "D"]]; [["A", "B"], ["B", "C"], ["C", "A"]]; [["A", "B"], ["C", "D"], ["E", "F"]]; [["A", "B"], ["B", "C"], ["C", "D"], ["D", "E"]]; [["A", "B"], ["C", "D"], ["E", "F"], ["G", "H"]]; [["A", "B"], ["A", "C"], ["A", "D"], ["E", "F"]]; [["A", "B"], ["B", "C"], ["D", "E"], ["E", "F"], ["G", "H"]]
pista: Empieza por A y tacha todo a lo que se llegue. Después, el primero que quede sin tachar.
explicacion: Uno por cada vez que hay que empezar de nuevo.
```

## Ejecutar

Cada color es un grupo, y el número dice en qué orden se ha encontrado.

```frases
9 si len(vistos) == 1: Empieza por {actual}.
9: Desde ahí se llega a {actual}.
14: Todavía no hay ningún grupo.
15: Ni ningún pueblo tachado.
16 si vistos == set(red) and punto == list(red)[-1]: Ya ha pasado por todos.
16: Mira el pueblo que sigue.
17 si punto in vistos: {punto} ya está tachado: es del grupo {[punto in grupo for grupo in grupos].index(True) + 1}.
17: {punto} está sin tachar: no es de ningún grupo todavía.
18: Sale de {punto}, a ver hasta dónde se llega.
19: {"Solo estaba él" if len(grupo) == 1 else f"Son {len(grupo)} pueblos"}. Guarda el grupo.
20: Los tacha, para no volver a salir de ninguno.
21: No queda ninguno sin tachar.
fin: Devuelve {valor}. {"Es un grupo" if len(valor) == 1 else f"Son {len(valor)} grupos"}.
```

```pregunta
16 si grupos and set(red) - vistos and punto == [suyo for suyo in red if suyo in grupos[-1]][0]: Va a pasar por los pueblos en el orden en que salen en las parejas. ¿Desde cuál saldrá otra vez?
opciones: {list(red)}
respuesta: {[pueblo for pueblo in red if pueblo not in vistos][0]}
comprobar: {[pueblo for pueblo in red if pueblo not in vistos][0]}
acierto: Sí: es el primero que no está en ningún grupo.
fallo si [dicha in grupo for grupo in grupos].count(True): Ese ya está en un grupo: no hace falta salir de él.
fallo: Ese no está en ningún grupo, pero antes se encuentra con otro que tampoco.
```

```comparar
mide: pueblos que se pisan
saliendo de todos los pueblos: {(sum(len(set(recorrer(red, pueblo))) for pueblo in list(red)[: veces[17]])) if len(red) < 13 else None}
saliendo solo de los que faltan: {veces[8]}
```

Corta la carretera de Brea a Cima. ¿Cuántos grupos esperabas? Mira lo que dice debajo del dibujo.

## Entender

**Por qué basta un recorrido por grupo.** `recorrer` no para hasta haber pisado todo lo que se puede pisar. Lo que sale de él es un grupo entero: no falta nadie, porque si se pudiera llegar, habría llegado. Así que no hay que volver a salir de ninguno de sus pueblos.

**Por qué nadie está en dos grupos.** Si un pueblo estuviera en dos, por él se podría pasar de uno a otro. Entonces serían el mismo.

**Por qué da igual por dónde se empiece.** Desde Cima se llega a los mismos sitios que desde Alba. Cambia el orden en que salen los grupos, pero no quién está en cada uno.

**Cuánto tarda.** Tres recorridos, y cada pueblo se pisa **una sola vez** entre los tres. Lo mismo que costaría recorrer una red de ocho pueblos unidos.

**El pueblo que se pierde.** Si Cima se queda sin carreteras, no sale en ninguna pareja, y `grafo` no sabe que existe. Para que cuente, hay que dar también los nombres: es lo que hacía `grafo_con_todos`, en la segunda ficha. Cuando cuentes grupos, pregúntate siempre **quién puede faltar en los datos**.

**De dónde viene.** A cada trozo se le llama *componente conexa*. Mirar así una red viene de lejos: Gustav Kirchhoff lo hizo en 1847 para calcular circuitos eléctricos. El programa, con un recorrido por trozo, lo publicaron John Hopcroft y Robert Tarjan en 1973.

```lineas
1: La función de la ficha anterior. Desde aquí hasta la línea 11 no cambia nada.
2: Lo que ya se ha pisado en este recorrido.
3: La pila con lo que falta por mirar.
4: Se empieza por un punto.
5: Mientras quede algo en la pila.
6: Saca lo último que entró.
7: ¿Es la primera vez que se llega?
8: Lo apunta como pisado.
9: Lo entrega.
10: Mira a quién está unido.
11: Lo deja en la pila.
13: Define la función. Recibe la red.
14: La lista de los grupos, vacía.
15: El conjunto de los que ya están en alguno.
16: Pasa por todos los puntos de la red.
17: ¿No está todavía en ningún grupo?
18: Recorre todo lo que se alcanza desde él, y lo junta en un conjunto.
19: Es un grupo nuevo.
20: Añade a los vistos todos los del grupo, de una vez.
21: Devuelve los grupos.
```

```python-nuevo
`|=`: Añade a un conjunto todo lo que hay en otro. Como `+=` con los números.
```

También se podría escribir `vistos = vistos | grupo`, y daría lo mismo. Pero eso hace **un conjunto nuevo** cada vez, copiando todo lo anterior. Con miles de grupos, se pasaría el rato copiando.

## Cambiar

Solo hay una quitanieves. Mejor llevarla donde llegue a más pueblos. Escribe `el_mas_grande`, que recibe una red y devuelve el grupo con más puntos. Si hay varios iguales, el primero, y si la red está vacía, `set()`.

```cambiar
funcion: el_mas_grande
pista: Este código se queda con el último, sin mirar cuántos son. Compara cada grupo con el mejor que llevas.
casos: el_mas_grande({1: [2], 2: [1], 3: [4, 5], 4: [3], 5: [3], 6: []}) = {3, 4, 5}; el_mas_grande({1: [2], 2: [1], 3: []}) = {1, 2}; el_mas_grande({1: [], 2: []}) = {1}; el_mas_grande({}) = set(); el_mas_grande({1: [2], 2: [1], 3: [4], 4: [3]}) = {1, 2}
```

```inicio
def el_mas_grande(red):
    mayor = set()
    for grupo in componentes(red):
        mayor = grupo
    return mayor
```

```solucion
def el_mas_grande(red):
    mayor = set()
    for grupo in componentes(red):
        if len(grupo) > len(mayor):
            mayor = grupo
    return mayor
```

Cuando se va abriendo una carretera detrás de otra, al azar, los grupos pequeños se van juntando. Y de pronto, con muy pocas más, casi todos están en uno enorme. Pasa igual con los contagios y con las amistades.

## Llevar al límite

```limite
componentes({}) = [] | Correcto. Una red vacía no tiene ningún grupo, y el `for` no da ni una vuelta.
componentes({"Alba": ["Brea"], "Brea": ["Alba"], "Cima": []}) = [{'Alba', 'Brea'}, {'Cima'}] | Correcto. Cima está sola, y es un grupo de uno. Aquí sale porque la red la nombra.
componentes({"Alba": [], "Brea": ["Alba"]}) = [{'Alba'}, {'Alba', 'Brea'}] | Falla. La calle va de Brea a Alba y no al revés, y Alba sale en dos grupos.
```

```arreglo
caso: componentes({"Alba": [], "Brea": ["Alba"]})
pista: Con calles de un solo sentido, llegar no quiere decir poder volver. ¿Cuándo dirías que dos pueblos están de verdad en el mismo grupo?
idea: Cuando se puede ir y también volver. Se recorre la red desde el pueblo, y otra vez con todas las flechas al revés, que dice quién puede llegar hasta él. El grupo son los que salen en las dos.
prueba: componentes_ida_y_vuelta({"Alba": [], "Brea": ["Alba"]}) = [{'Alba'}, {'Brea'}]; componentes_ida_y_vuelta({1: [2], 2: [3], 3: [1, 4], 4: []}) = [{1, 2, 3}, {4}]; componentes_ida_y_vuelta({1: [2], 2: [1]}) = [{1, 2}]
```

```arreglado
componentes_ida_y_vuelta
```

El `&` es el de los conjuntos: se queda con lo que está en los dos lados.

**Ya sabes** decir en cuántos trozos está partida una red, y quién está en cada uno.

**Hoy** lo usan los microscopios para contar células en una foto: cada mancha es un grupo de puntos claros que se tocan. Y las redes sociales, para saber si dos personas pueden encontrarse.

## Variantes

La primera no recorre nada: pinta. La segunda va juntando grupos pequeños, y no necesita tener todas las carreteras desde el principio.

### Pintando y repintando

Cada pueblo empieza con su propio color, un número. Si dos vecinos tienen colores distintos, los dos se quedan con el menor. Se repasa todo una y otra vez, hasta que ya no cambia nada.

```variante
funcion: componentes_pintando
tipo: Punto de partida
mide: carreteras que mira, desde los dos lados = 11; carreteras que mira, desde los dos lados = 10
datos: [["Alba", "Brea"], ["Brea", "Cima"], ["Duna", "Eras"], ["Faro", "Gozo"], ["Gozo", "Hoz"], ["Hoz", "Faro"]]; [["D", "E"], ["B", "C"], ["C", "D"], ["A", "B"]]
llama: componentes_pintando(grafo(conexiones))
iguales: True
```

```predecir
pregunta: Con los ocho pueblos del principio, ¿cuántas veces los repasa todos? Es la línea 7.
respuesta: 2
comprobar: veces 7 componentes_pintando(grafo([["Alba", "Brea"], ["Brea", "Cima"], ["Duna", "Eras"], ["Faro", "Gozo"], ["Gozo", "Hoz"], ["Hoz", "Faro"]]))
si 1: Con una quedan bien pintados, pero el programa todavía no lo sabe.
si 3: Esos son los grupos. Aquí se pintan todos a la vez.
si 8: Esos son los pueblos, y en cada repaso los mira todos.
pista: ¿Cuándo sabe que ha terminado? Cuando en un repaso entero no cambia nada.
explicacion: En el primero pinta, y en el segundo comprueba que no queda nada por cambiar. Aquí ha habido suerte con el orden: en el segundo dato de la tabla hacen falta tres.
```

Es la misma idea de «Repasando hasta que nada cambie», de la ficha del rumor. Siempre acaba bien, y casi siempre trabaja de más.

### Juntando grupos

Al principio, cada pueblo es un grupo de uno. Por cada carretera que une dos grupos distintos, se juntan, y **los del pequeño se mudan al grande**.

```variante
funcion: componentes_uniendo
tipo: Otra idea
mide: carreteras que mira, desde los dos lados = 11; carreteras que mira, desde los dos lados = 5
datos: [["Alba", "Brea"], ["Brea", "Cima"], ["Duna", "Eras"], ["Faro", "Gozo"], ["Gozo", "Hoz"], ["Hoz", "Faro"]]; [["D", "E"], ["B", "C"], ["C", "D"], ["A", "B"]]
llama: componentes_uniendo(grafo(conexiones))
iguales: True
```

```predecir
pregunta: Hay ocho pueblos y seis carreteras, las del principio. ¿Cuántas veces junta dos grupos en uno? Es la línea 7.
respuesta: 5
comprobar: veces 7 componentes_uniendo(grafo([["Alba", "Brea"], ["Brea", "Cima"], ["Duna", "Eras"], ["Faro", "Gozo"], ["Gozo", "Hoz"], ["Hoz", "Faro"]]))
si 6: Una de las seis une dos pueblos que ya estaban en el mismo grupo.
si 3: Esos son los grupos que quedan al final.
si 7: Con siete quedaría un solo grupo, y quedan tres.
pista: Empieza con ocho grupos y acaba con tres. ¿Cuántos quita cada vez que junta dos?
explicacion: Cada unión deja un grupo menos: de 8 a 3 van 5. La carretera que sobra es la que cierra la vuelta de Faro, Gozo y Hoz.
```

¿Por qué se muda el pequeño? Porque así cada pueblo se muda pocas veces: cada vez que lo hace, su grupo pasa a ser al menos el doble de grande. Con un millón de pueblos, nadie se muda más de veinte.

Con esta, si mañana se abre otra carretera, basta con juntar dos grupos. Con la oficial habría que empezar de nuevo.

### Cuál usar

| Si… | Usa |
|---|---|
| Ya tienes la red entera | `componentes` |
| Hay calles de un solo sentido | `componentes_ida_y_vuelta`, el arreglo de «Llevar al límite» |
| Las carreteras se abren poco a poco | `componentes_uniendo` |
| Cada punto solo puede hablar con sus vecinos, y nadie ve la red entera | `componentes_pintando` |
| Solo quieres saber si se llega de un sitio a otro | `recorrer`, y paras al encontrarlo |
| Son las manchas de una imagen | `label`, de SciPy. Es lo que sigue, «En la práctica» |

## En la práctica

Para redes, `networkx`. Para imágenes hay algo mejor, que no necesita que le hagas la red.

### Lo que se usa

```python
import networkx as nx

red = nx.Graph([["Alba", "Brea"], ["Brea", "Cima"], ["Duna", "Eras"], ["Faro", "Gozo"]])
red.add_node("Hoz")
print(nx.number_connected_components(red))
sorted(sorted(grupo) for grupo in nx.connected_components(red))
```

```salida
4
[['Alba', 'Brea', 'Cima'], ['Duna', 'Eras'], ['Faro', 'Gozo'], ['Hoz']]
```

```python-nuevo
`.add_node()`: Añade un punto a una red, aunque no esté unido a nadie.
`nx.number_connected_components()`: Cuántos grupos hay.
`nx.connected_components()`: Los grupos, de uno en uno, cada uno en un conjunto.
```

En una foto, cada punto claro está unido a los que tiene arriba, abajo y a los lados. Cada mancha es un grupo:

```python
import numpy as np
from scipy.ndimage import label

foto = np.array([[1, 1, 0, 0, 0], [0, 1, 0, 1, 1], [0, 0, 0, 1, 0], [1, 0, 0, 0, 0]])
manchas, cuantas = label(foto)
print(cuantas)
print(manchas)
```

```salida
3
[[1 1 0 0 0]
 [0 1 0 2 2]
 [0 0 0 2 0]
 [3 0 0 0 0]]
```

```python-nuevo
`from scipy.ndimage import label`: Recibe una imagen y da dos cosas: la misma imagen, con un número distinto en cada mancha, y cuántas hay.
```

### Qué hace distinto

`networkx` hace lo mismo que tú, un recorrido por grupo. `label` va fila por fila: le pone a cada punto el número del que tiene al lado o encima y, si los dos traen números distintos, apunta que son la misma mancha. Es **la idea de juntar grupos**, sin hacer la red.

### Cuánto se gana

```ventaja
pregunta: Una imagen de 200 por 200 puntos, con la mitad claros. ¿Cuánto más rápido contará las manchas SciPy?
una: len(componentes(red))
otra: int(label(foto)[1])
crece: puntos de lado
con: 10, 50, 200
hasta: 400
importa: import numpy as np
importa: from scipy.ndimage import label
prepara: foto = np.random.random((n, n)) < 0.5
prepara: claros = {(f, c) for f in range(n) for c in range(n) if foto[f, c]}
prepara: lados = [(-1, 0), (1, 0), (0, -1), (0, 1)]
prepara: red = {(f, c): [(f + x, c + y) for x, y in lados if (f + x, c + y) in claros] for f, c in claros}
da: 0.3 a 200
al crecer: se dispara
explicacion: Decenas de veces, y eso sin contar lo que se tarda en hacer la red. Con una de 10 por 10 van parecidas, porque preparar el trabajo cuesta siempre lo mismo. Con las de una cámara, de millones de puntos, la tuya no serviría.
```

### Qué límites quita

```destinos
componentes({"Alba": [], "Brea": ["Alba"]}) = [{'Alba'}, {'Alba', 'Brea'}] → sorted(sorted(grupo) for grupo in nx.strongly_connected_components(nx.DiGraph({"Alba": [], "Brea": ["Alba"]}))) = [['Alba'], ['Brea']] | Desaparece | Con flechas hay que usar la que lleva `strongly`: los grupos de ir y volver.
```

### Una costumbre: ordenar antes de enseñar

Un conjunto no tiene orden, y con textos se nota. Este programa puede escribir los tres pueblos en un orden hoy y en otro mañana, **sin que hayas tocado nada**:

```python
grupo = {"Cima", "Alba", "Brea"}
print(len(grupo))
```

```salida
3
```

Cambia `len(grupo)` por `grupo`, y apunta lo que sale. Es lo mismo y se ve distinto: cuesta comparar dos resultados, y parece que algo ha fallado. Por eso, cuando un conjunto se va a enseñar o a guardar, primero se ordena:

```python
grupo = {"Cima", "Alba", "Brea"}
sorted(grupo)
```

```salida
['Alba', 'Brea', 'Cima']
```

### Cuándo escribir la tuya

Cuando los datos no son ni una red ni una imagen: cuentas que comparten un correo, palabras que se parecen, archivos repetidos. Lo difícil ahí no son los grupos. Es decidir **qué significa estar unidos**.

## Resolver

Cuatro problemas, de menos a más, y al final una función con un fallo, para romperla. No hacen falta para seguir.

### ¿Cuántas islas?

Un mapa está dibujado con letras: `"#"` es tierra, y `"."`, agua. Dos trozos de tierra que se tocan por un lado son de la misma isla. Escribe `islas`, que recibe las filas del mapa y devuelve cuántas hay.

```problema
clase: Usarlo
casos: islas(["##..", "...#", "..##"]) = 2; islas(["#.#", ".#.", "#.#"]) = 5; islas(["...", "..."]) = 0; islas(["###", "#.#", "###"]) = 1; islas(["#"]) = 1
pista: La red está bien hecha: cada trozo de tierra, con los que tiene al lado. Pero aquí se cuentan trozos, y no islas.
pista: Una isla es un grupo de la red. Cuenta los grupos.
```

```empieza
def islas(mapa):
    tierra = {(f, c) for f, fila in enumerate(mapa) for c, letra in enumerate(fila) if letra == "#"}
    red = {}
    for f, c in tierra:
        lados = [(f - 1, c), (f + 1, c), (f, c - 1), (f, c + 1)]
        red[(f, c)] = [lado for lado in lados if lado in tierra]
    return len(red)
```

```resuelto
def islas(mapa):
    tierra = {(f, c) for f, fila in enumerate(mapa) for c, letra in enumerate(fila) if letra == "#"}
    red = {}
    for f, c in tierra:
        lados = [(f - 1, c), (f + 1, c), (f, c - 1), (f, c + 1)]
        red[(f, c)] = [lado for lado in lados if lado in tierra]
    return len(componentes(red))
```

Es exactamente lo que hace `label` con una foto. En el segundo mapa, los trozos se tocan solo por las esquinas: que eso cuente o no es cosa tuya, y se decide en la lista `lados`.

### Las que no se pueden cortar

El ayuntamiento quiere arreglar las carreteras de una en una, y para eso hay que cortarlas. Escribe `imprescindibles`, que recibe las carreteras y devuelve la lista de las que, al cortarlas, dejan pueblos entre los que ya no se puede ir. En el orden en que están.

```problema
clase: Darle la vuelta
casos: imprescindibles([["A", "B"], ["B", "C"], ["C", "A"]]) = []; imprescindibles([["A", "B"], ["B", "C"]]) = [["A", "B"], ["B", "C"]]; imprescindibles([["A", "B"], ["B", "C"], ["C", "A"], ["C", "D"], ["D", "E"], ["E", "F"], ["F", "D"]]) = [["C", "D"]]; imprescindibles([["A", "B"], ["B", "C"], ["C", "A"], ["C", "D"]]) = [["C", "D"]]; imprescindibles([["A", "B"]]) = [["A", "B"]]
pista: La idea es buena: quitar cada una y mirar si hay más grupos. Pero ¿qué pasa con un pueblo que solo tenía esa carretera?
pista: Desaparece de la red, y nadie lo cuenta. Después de hacer la red con las que quedan, ponle una lista vacía a cada extremo que falte. Con `setdefault` es una línea.
```

```empieza
def imprescindibles(carreteras):
    antes = len(componentes(grafo(carreteras)))
    malas = []
    for i in range(len(carreteras)):
        red = grafo(carreteras[:i] + carreteras[i + 1 :])
        if len(componentes(red)) > antes:
            malas.append(carreteras[i])
    return malas
```

```resuelto
def imprescindibles(carreteras):
    antes = len(componentes(grafo(carreteras)))
    malas = []
    for i in range(len(carreteras)):
        red = grafo(carreteras[:i] + carreteras[i + 1 :])
        for pueblo in carreteras[i]:
            red.setdefault(pueblo, [])
        if len(componentes(red)) > antes:
            malas.append(carreteras[i])
    return malas
```

Es el fallo del que avisaba «Entender»: quien se queda solo no sale en las parejas. Aquí, además, era justo a quien se buscaba.

### ¿Son la misma persona?

En una tienda hay clientes repetidos. Si dos cuentas tienen el mismo correo, son de la misma persona, y si la segunda comparte otro con una tercera, también. Escribe `misma_persona`, que recibe los correos de cada cuenta y devuelve los grupos de cuentas. Cada grupo en orden alfabético, y los grupos, también.

```problema
clase: Combinarlo
casos: misma_persona({"ana": ["a@uno"], "anita": ["a@uno", "a@dos"], "ana2": ["a@dos"]}) = [["ana", "ana2", "anita"]]; misma_persona({"ana": ["a@uno"], "leo": ["l@uno"]}) = [["ana"], ["leo"]]; misma_persona({"ana": ["a@uno"], "leo": ["l@uno"], "anita": ["a@uno"]}) = [["ana", "anita"], ["leo"]]; misma_persona({"sin": []}) = [["sin"]]; misma_persona({}) = []
pista: Mete en la misma red las cuentas y los correos, cada cuenta unida a los suyos. Así, dos cuentas con el mismo correo quedan unidas a través de él.
pista: Los grupos salen con cuentas y correos mezclados. Quédate en cada uno con lo que sea una cuenta, y ordénalo.
```

```empieza
def misma_persona(correos):
    red = {cuenta: [] for cuenta in correos}
    return sorted(sorted(grupo) for grupo in componentes(red))
```

```resuelto
def misma_persona(correos):
    red = {cuenta: [] for cuenta in correos}
    for cuenta, suyos in correos.items():
        for correo in suyos:
            red[cuenta].append(correo)
            red.setdefault(correo, []).append(cuenta)
    return sorted(sorted(set(correos) & grupo) for grupo in componentes(red))
```

No hace falta comparar cada cuenta con todas las demás. Con cien mil clientes serían miles de millones de comparaciones, y así es una pasada por sus correos.

### Unirlo todo por poco

Hay que llevar la luz a varios pueblos. De cada posible línea se sabe lo que cuesta, y basta con que **todos queden unidos**, aunque sea pasando por otros. Escribe `unir_gastando_poco`, que recibe las líneas, cada una como `[uno, otro, coste]`, y devuelve lo menos que se puede gastar. Con todas a la vez se llega a todos.

```problema
clase: Combinarlo
casos: unir_gastando_poco([["A", "B", 3], ["B", "C", 4], ["A", "C", 9]]) = 7; unir_gastando_poco([["A", "B", 5]]) = 5; unir_gastando_poco([["A", "B", 8], ["B", "C", 1], ["A", "C", 2], ["C", "D", 7]]) = 10; unir_gastando_poco([["A", "B", 1], ["C", "D", 1], ["A", "C", 5], ["B", "D", 4], ["A", "D", 6]]) = 6; unir_gastando_poco([["A", "B", 2], ["B", "C", 2], ["C", "A", 2]]) = 4
pista: Ya van de la más barata a la más cara. Falta no poner las que no hacen falta. ¿Cuándo sobra una línea?
pista: Cuando sus dos pueblos ya están en el mismo grupo con las que has elegido. Lo sabes con `componentes(grafo(elegidas))`, antes de añadirla.
```

```empieza
def unir_gastando_poco(lineas):
    elegidas = []
    total = 0
    for uno, otro, coste in sorted(lineas, key=lambda linea: linea[2]):
        elegidas.append([uno, otro])
        total += coste
    return total
```

```resuelto
def unir_gastando_poco(lineas):
    elegidas = []
    total = 0
    for uno, otro, coste in sorted(lineas, key=lambda linea: linea[2]):
        grupos = componentes(grafo(elegidas))
        if not any(uno in grupo and otro in grupo for grupo in grupos):
            elegidas.append([uno, otro])
            total += coste
    return total
```

Coger siempre la más barata puede salir caro a la larga: lo viste con las monedas. Aquí sí, y se puede demostrar. El problema lo resolvió primero Otakar Borůvka, en 1926, para llevar la electricidad a los pueblos de Moravia. Este método es de Joseph Kruskal, de 1956.

### Solo los de al lado

Quien la escribió no quiso recorrer la red. Por cada pueblo sin tachar, hace un grupo con él y con sus vecinos.

```rompe
casos: componentes(grafo([["A", "B"]])) = [{'A', 'B'}]; componentes(grafo([["A", "B"], ["C", "D"]])) = [{'A', 'B'}, {'C', 'D'}]; componentes(grafo([["A", "B"], ["B", "C"], ["C", "A"]])) = [{'A', 'B', 'C'}]
rompe: grafo([["A", "B"], ["B", "C"]])
vale: all(uno in red[otro] for uno in red for otro in red[uno]) | Una red hecha con `grafo`, en la que se va y se vuelve.
pista: En los tres casos, cada uno está unido directamente a todos los de su grupo.
pista: Haz un grupo en el que, para ir del primero al último, haya que pasar por otro.
```

```rota
def componentes(red):
    grupos = []
    vistos = set()
    for punto in red:
        if punto not in vistos:
            grupo = {punto, *red[punto]}
            grupos.append(grupo)
            vistos |= grupo
    return grupos
```

El vecino de tu vecino también es de tu grupo, y el suyo, y el siguiente. No se sabe cuántos pasos hay que dar: por eso hace falta **un recorrido**, que no para hasta que no queda nadie.
