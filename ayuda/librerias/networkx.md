# networkx

resumen: Redes: caminos más cortos, puntos importantes y dibujos.
pesa: 15 MB, o 2 si ya se descargó matplotlib
documentacion: https://networkx.org/documentation/stable/

Una red son puntos y las líneas que los unen: ciudades y carreteras, personas y amistades, páginas y enlaces. Aquí está casi todo lo que se puede preguntar sobre una.

## Cuándo usarla

- **Sí**, para buscar caminos, ver qué está conectado o dibujar la red.
- **Para una red pequeña y una sola pregunta**, basta con un [diccionario](redes) y unas pocas líneas.
- **Con millones de puntos**, no: está escrita en Python y se queda corta.

## Para empezar

```python
import networkx as nx

red = nx.Graph([("A", "B"), ("B", "C"), ("C", "D"), ("A", "D")])
nx.shortest_path(red, "A", "C"), nx.number_of_edges(red)
```

```salida
(['A', 'B', 'C'], 4)
```

## Lo principal

### nx.Graph(líneas)

Crea la red con una lista de parejas. Los puntos aparecen solos. También acepta un diccionario de vecinos.

```python
import networkx as nx

red = nx.Graph({"casa": ["parque", "tienda"], "parque": ["escuela"]})
list(red.nodes), list(red.edges)
```

```salida
(['casa', 'parque', 'tienda', 'escuela'], [('casa', 'parque'), ('casa', 'tienda'), ('parque', 'escuela')])
```

### nx.DiGraph(líneas)

Con líneas de un solo sentido, como los enlaces de una página a otra.

```python
import networkx as nx

enlaces = nx.DiGraph([("inicio", "fotos"), ("fotos", "inicio"), ("inicio", "contacto")])
enlaces.has_edge("inicio", "contacto"), enlaces.has_edge("contacto", "inicio")
```

```salida
(True, False)
```

### red.add_edge(a, b, weight=n)

Añade una línea. Con `weight` se le pone un peso: kilómetros, minutos o euros.

```python
import networkx as nx

red = nx.Graph()
red.add_edge("Lugo", "León", weight=230)
red["Lugo"]["León"]["weight"]
```

```salida
230
```

### red.neighbors(a) y red.degree(a)

Con quién está unido un punto, y cuántas líneas tiene.

```python
import networkx as nx

red = nx.Graph([("A", "B"), ("A", "C"), ("B", "C"), ("C", "D")])
list(red.neighbors("C")), red.degree("C")
```

```salida
(['A', 'B', 'D'], 3)
```

### nx.shortest_path(red, desde, hasta)

El camino más corto. Con `weight="weight"` cuenta los pesos, y no los pasos.

```python
import networkx as nx

red = nx.Graph()
red.add_weighted_edges_from([("A", "B", 1), ("B", "C", 1), ("A", "C", 5)])
nx.shortest_path(red, "A", "C"), nx.shortest_path(red, "A", "C", weight="weight")
```

```salida
(['A', 'C'], ['A', 'B', 'C'])
```

### nx.connected_components(red)

Los trozos sueltos: dentro de cada uno se puede llegar de un punto a otro.

```python
import networkx as nx

red = nx.Graph([(1, 2), (2, 3), (4, 5)])
list(nx.connected_components(red))
```

```salida
[{1, 2, 3}, {4, 5}]
```

### nx.minimum_spanning_tree(red)

Las líneas que hacen falta para unirlo todo gastando lo menos posible.

```python
import networkx as nx

red = nx.Graph()
red.add_weighted_edges_from([("A", "B", 4), ("B", "C", 3), ("A", "C", 9), ("C", "D", 2)])
sorted(nx.minimum_spanning_tree(red).edges(data="weight"))
```

```salida
[('A', 'B', 4), ('B', 'C', 3), ('C', 'D', 2)]
```

### nx.draw(red)

La dibuja con matplotlib. Con `with_labels` pone los nombres. Las líneas salen negras, y sobre un fondo oscuro no se ven: mejor grises.

```python
import matplotlib.pyplot as plt
import networkx as nx

red = nx.Graph([("A", "B"), ("B", "C"), ("C", "D"), ("D", "A"), ("A", "C")])
lugares = nx.circular_layout(red)
nx.draw(red, lugares, with_labels=True, node_size=900, font_color="white", edge_color="gray")
plt.show()
```

![Una red de cuatro puntos, A, B, C y D, en círculo: cada uno unido a los de al lado, y A también a C](libreria-networkx-dibujo.png)

## Tareas completas

### La ruta más rápida entre dos estaciones

Los pesos son minutos. `shortest_path_length` da la suma.

```python
import networkx as nx

metro = nx.Graph()
metro.add_weighted_edges_from(
    [("Sol", "Norte", 7), ("Norte", "Puerto", 9), ("Sol", "Museo", 3), ("Museo", "Puerto", 8)]
)
ruta = nx.shortest_path(metro, "Sol", "Puerto", weight="weight")
minutos = nx.shortest_path_length(metro, "Sol", "Puerto", weight="weight")
print(" → ".join(ruta), "en", minutos, "minutos")
```

```salida
Sol → Museo → Puerto en 11 minutos
```

### En qué orden hacer unas tareas

Cada flecha va de lo que hay que hacer antes a lo que va después.

```python
import networkx as nx

receta = nx.DiGraph(
    [("comprar", "cortar"), ("cortar", "cocinar"), ("encender el horno", "cocinar")]
)
print(list(nx.topological_sort(receta)))
```

```salida
['comprar', 'encender el horno', 'cortar', 'cocinar']
```

### Quién es más importante en un grupo

Una medida sencilla: por cuántos caminos cortos se pasa por cada persona.

```python
import networkx as nx

grupo = nx.Graph(
    [("Ana", "Luis"), ("Ana", "Eva"), ("Luis", "Eva"), ("Eva", "Iván"), ("Iván", "Sara")]
)
paso = nx.betweenness_centrality(grupo)
for nombre in sorted(paso, key=paso.get, reverse=True)[:2]:
    print(nombre, round(paso[nombre], 2))
```

```salida
Eva 0.67
Iván 0.5
```

## Dónde se tropieza

### Un camino que no existe

Si no se puede llegar, falla. Se pregunta antes con `has_path`.

```python
import networkx as nx

red = nx.Graph([(1, 2), (3, 4)])
nx.has_path(red, 1, 4), nx.has_path(red, 1, 2)
```

```salida
(False, True)
```

### Olvidar el peso

Sin `weight`, cuenta pasos. El camino con menos pasos puede ser el más largo.

```python
import networkx as nx

red = nx.Graph()
red.add_weighted_edges_from([("A", "B", 1), ("B", "C", 1), ("A", "C", 50)])
print(nx.shortest_path_length(red, "A", "C"), "paso, pero", red["A"]["C"]["weight"], "km")
print(nx.shortest_path_length(red, "A", "C", weight="weight"), "km")
```

```salida
1 paso, pero 50 km
2 km
```

## Por dentro

Una red es un diccionario de diccionarios: para cada punto, sus vecinos y los datos de cada línea.

```python
import networkx as nx

red = nx.Graph([("A", "B"), ("A", "C")])
nx.to_dict_of_lists(red), dict(red["A"])
```

```salida
({'A': ['B', 'C'], 'B': ['A'], 'C': ['A']}, {'B': {}, 'C': {}})
```

## Además

`red.remove_node()`, `red.remove_edge()`, `nx.is_connected()`, `nx.diameter()`, `nx.pagerank()`, `nx.greedy_color()`, `nx.cycle_basis()`, `nx.adjacency_matrix()`.
