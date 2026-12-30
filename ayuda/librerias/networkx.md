# networkx

resumen: Redes: caminos más cortos, puntos importantes y dibujos.
pesa: 15 MB, o 2 si ya se descargó matplotlib
documentacion: https://networkx.org/documentation/stable/

Redes: caminos más cortos, puntos importantes y dibujos.

## Para empezar

```python
import networkx as nx

red = nx.Graph([("A", "B"), ("B", "C"), ("C", "D"), ("A", "D")])
nx.shortest_path(red, "A", "C"), nx.number_of_edges(red)
```

```salida
(['A', 'B', 'C'], 4)
```
