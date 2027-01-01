# Redes y simulaciones

resumen: Cosas unidas entre sí, y cosas que cambian paso a paso.
algoritmos: grafo, distancias, recorrer, componentes, mapa, dijkstra, vida, vecinos, hanoi
librerias: networkx, random

Una red son puntos y uniones: calles, amistades, páginas que se enlazan. Una simulación repite una regla muchas veces y mira qué pasa.

## Apuntar una red en un diccionario

Cada punto con la lista de aquellos a los que está unido.

```python
red = {"A": ["B", "C"], "B": ["A", "D"], "C": ["A"], "D": ["B"]}
print(red["A"])
print("D" in red["C"])
print(max(red, key=lambda punto: len(red[punto])))
```

```salida
['B', 'C']
False
A
```

## Hacer la red con una lista de parejas

`grafo` reparte las parejas: cada uno, con la lista de los suyos.

```python
red = grafo([["Ana", "Leo"], ["Leo", "Eva"], ["Hugo", "Luz"]])
red
```

```salida
{'Ana': ['Leo'], 'Leo': ['Ana', 'Eva'], 'Eva': ['Leo'], 'Hugo': ['Luz'], 'Luz': ['Hugo']}
```

## Ver hasta dónde se llega

`distancias` dice a cuántos pasos está cada uno. A quien no sale, no se llega.

```python
red = grafo([["Ana", "Leo"], ["Leo", "Eva"], ["Hugo", "Luz"]])
lejos = distancias(red, "Ana")
lejos, "Luz" in lejos
```

```salida
({'Ana': 0, 'Leo': 1, 'Eva': 2}, False)
```

## Contar cuántos grupos hay

`componentes` da los que están unidos entre sí, aunque sea pasando por otros.

```python
red = grafo([["Ana", "Leo"], ["Leo", "Eva"], ["Hugo", "Luz"]])
grupos = componentes(red)
len(grupos), [sorted(grupo) for grupo in grupos]
```

```salida
(2, [['Ana', 'Eva', 'Leo'], ['Hugo', 'Luz']])
```

## Llegar por donde menos cuesta

Si cada tramo cuesta algo, se hace la red con `mapa`, y `dijkstra` dice lo que cuesta llegar a cada sitio.

```python
red = mapa([["casa", "plaza", 4], ["casa", "parque", 1], ["parque", "plaza", 2]])
dijkstra(red, "casa")
```

```salida
{'casa': 0, 'parque': 1, 'plaza': 3}
```

## Encontrar el camino más corto

Cuando se quiere saber por dónde se va, y no solo lo lejos que está, `networkx` lo trae hecho.

```python
import networkx as nx

red = nx.Graph([("A", "B"), ("B", "D"), ("A", "C"), ("C", "D"), ("D", "E")])
print(nx.shortest_path(red, "A", "E"))
print(nx.shortest_path_length(red, "A", "E"))
```

```salida
['A', 'B', 'D', 'E']
3
```

## Seguir algo que cambia día a día

Se guarda el valor de cada día en una lista, para verlo o dibujarlo después.

```python
agua = [100]
for dia in range(5):
    agua.append(agua[-1] * 0.8 + 5)
print([round(litros, 1) for litros in agua])
```

```salida
[100, 85.0, 73.0, 63.4, 55.7, 49.6]
```

## Mover el Juego de la vida varios pasos

Tres casillas en fila se ponen de pie y se vuelven a tumbar.

```python
tablero = [[0, 0, 0, 0, 0], [0, 0, 0, 0, 0], [0, 1, 1, 1, 0], [0, 0, 0, 0, 0], [0, 0, 0, 0, 0]]
for paso in range(2):
    tablero = vida(tablero)
    for fila in tablero:
        print("".join("#" if viva else "." for viva in fila))
    print()
```

```salida
.....
..#..
..#..
..#..
.....

.....
.....
.###.
.....
.....

```
