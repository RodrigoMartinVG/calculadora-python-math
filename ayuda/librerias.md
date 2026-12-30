# Librerías

Las que se pueden usar en el laboratorio. `pesa` es lo que se descarga la primera vez. Las pruebas ejecutan los ejemplos de las que vienen con Python, y las del navegador, los demás.

## math
pesa: viene con Python

Raíces, senos, logaritmos y otras cuentas. Trae hechos dos algoritmos que ya conoces.

```python
import math

mcd(48, 18), math.gcd(48, 18), math.isqrt(30), math.pi
```

## fractions
pesa: viene con Python

Fracciones exactas. Las simplifica buscando el máximo común divisor.

```python
from fractions import Fraction

Fraction(18, 48) + Fraction(1, 8)
```

## decimal
pesa: viene con Python

Decimales exactos, con las cifras que quieras. Para dinero, por ejemplo.

```python
from decimal import Decimal

Decimal("0.1") + Decimal("0.2"), 0.1 + 0.2
```

## random
pesa: viene con Python

Números al azar, barajar y elegir.

```python
import random

[random.randint(1, 6) for tirada in range(10)]
```

## statistics
pesa: viene con Python

Media, mediana y cuánto varían los datos.

```python
import statistics

statistics.mean([2, 4, 9]), statistics.median([2, 4, 9])
```

## itertools
pesa: viene con Python

Combinaciones, ordenaciones y sumas acumuladas.

```python
from itertools import accumulate, combinations

acumular([4, 2, 7]), list(accumulate([4, 2, 7], initial=0)), list(combinations("abc", 2))
```

## collections
pesa: viene con Python

Contar cosas, colas y diccionarios con valor por defecto.

```python
from collections import Counter

Counter(factorizar(360))
```

## bisect
pesa: viene con Python

Búsqueda binaria en una lista ordenada. Dice dónde va un valor, aunque no esté.

```python
import bisect

lista = [10, 20, 30, 40]
buscar_ordenada(lista, 30), bisect.bisect_left(lista, 30), bisect.bisect_left(lista, 35)
```

## numpy
pesa: 3 MB

Matrices y listas de números, cientos de veces más rápidas que las de Python.

```python
import numpy as np

A = [[2, 1], [1, 3]]
print(producto(A, A))
np.array(A) @ np.array(A)
```

## sympy
pesa: 5 MB

Fórmulas con letras: derivar, simplificar, resolver ecuaciones y factorizar.

```python
import sympy

x = sympy.symbols("x")
factorizar(360), sympy.factorint(360), sympy.solve(x**2 - 5 * x + 6), sympy.diff(x**3)
```

## matplotlib
pesa: 13 MB

Gráficas. El dibujo sale debajo del bloque.

```python
import matplotlib.pyplot as plt

plt.bar(range(10), [len(divisores(n)) for n in range(10)])
plt.title("Cuántos divisores tiene cada número")
plt.show()
```

## networkx
pesa: 15 MB, o 2 si ya se descargó matplotlib

Redes: caminos más cortos, puntos importantes y dibujos.

```python
import networkx as nx

red = nx.Graph([("A", "B"), ("B", "C"), ("C", "D"), ("A", "D")])
nx.shortest_path(red, "A", "C"), nx.number_of_edges(red)
```

## scipy
pesa: 17 MB

Ecuaciones sin fórmula, integrales y estadística.

```python
from scipy import integrate, optimize

raiz_de_2 = optimize.bisect(lambda x: x * x - 2, 0, 2)
area, error = integrate.quad(lambda x: x * x, 0, 3)
round(raiz_de_2, 6), round(area, 6)
```

## pandas
pesa: 8 MB

Tablas de datos: leer archivos CSV, filtrar y agrupar.

```python
import pandas as pd

tabla = pd.DataFrame({"n": range(1, 9)})
tabla["primo"] = tabla["n"].map(es_primo)
tabla.groupby("primo")["n"].sum()
```

## gmpy2
pesa: 0,5 MB

Las mismas cuentas con enteros enormes, mucho más rápido.

```python
import gmpy2

gmpy2.is_prime(2305843009213693951), gmpy2.gcd(48, 18)
```
