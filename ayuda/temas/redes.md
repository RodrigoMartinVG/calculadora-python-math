# Redes y simulaciones

resumen: Cosas unidas entre sí, y cosas que cambian paso a paso.
algoritmos: vida, vecinos, hanoi
librerias: networkx, random

Una red son puntos y uniones: calles, amistades, páginas que se enlazan. Una simulación repite una regla muchas veces y mira qué pasa. Tus algoritmos de redes llegan en la etapa 12.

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

## Ver hasta dónde se llega

Se parte de un punto y se van apuntando los vecinos que aún no se habían visto.

```python
red = {"A": ["B", "C"], "B": ["A", "D"], "C": ["A"], "D": ["B"], "E": []}

vistos = ["A"]
for punto in vistos:
    for vecino in red[punto]:
        if vecino not in vistos:
            vistos.append(vecino)
print(vistos)
```

```salida
['A', 'B', 'C', 'D']
```

## Encontrar el camino más corto

`networkx` lo trae hecho.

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
