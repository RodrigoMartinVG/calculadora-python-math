# Combinaciones y azar

resumen: De cuántas formas puede pasar algo, cuál es la mejor, y probarlo tirando los dados.
algoritmos: pascal, factorial, permutaciones, subconjuntos, cabe, reinas, fibonacci, particiones, monedas, azar, barajar, estimar_pi, paseo, encadenar
librerias: random, itertools, math

Hay dos maneras de saber qué probabilidad tiene algo: contar todos los casos, o repetirlo muchas veces y ver cuántas sale. Con el ordenador se pueden hacer las dos y comparar.

## Usar el azar

Con `seed` sale siempre lo mismo, y así se puede repetir una prueba.

```python
import random

random.seed(1)
tiradas = [random.randint(1, 6) for tirada in range(1000)]
print(len(tiradas), min(tiradas), max(tiradas))
print(random.choice(["cara", "cruz"]) in ["cara", "cruz"])
```

```salida
1000 1 6
True
```

## Repetir un experimento muchas veces

Se escribe una función que lo hace una vez, y se repite. Cuantas más veces, más se acerca a la probabilidad.

```python
import random


def hay_un_seis():
    return any(random.randint(1, 6) == 6 for tirada in range(4))


random.seed(1)
veces = 10000
print(sum(hay_un_seis() for vez in range(veces)) / veces)
print(1 - (5 / 6) ** 4)
```

```salida
0.5115
0.5177469135802468
```

## Barajar y repartir

`shuffle` desordena la lista. Después se reparte por trozos.

```python
import random

random.seed(1)
cartas = list(range(1, 11))
random.shuffle(cartas)
print(cartas[:5], cartas[5:])
```

```salida
[7, 9, 10, 8, 6] [4, 1, 5, 2, 3]
```

## Ver todas las parejas de un grupo

Sin repetir ninguna: Ana y Luis es la misma pareja que Luis y Ana.

```python
from itertools import combinations

for a, b in combinations(["Ana", "Luis", "Eva"], 2):
    print(a, "y", b)
```

```salida
Ana y Luis
Ana y Eva
Luis y Eva
```

## Ver todos los órdenes posibles

Con 3 cosas son 6. Crece muy deprisa: con 10 son más de tres millones.

```python
from itertools import permutations

print(["".join(orden) for orden in permutations("abc")])
```

```salida
['abc', 'acb', 'bac', 'bca', 'cab', 'cba']
```

## Saber cuántas formas hay, sin verlas

Elegir 2 entre 5 es la casilla [5][2] del triángulo de Pascal. `math.comb` la calcula directamente.

```python
import math

print(pascal(6)[5][2], math.comb(5, 2))
print(math.comb(49, 6))
print(math.factorial(10))
```

```salida
10 10
13983816
3628800
```

## Calcular una probabilidad binomial

La de acertar justo `k` veces de `n`, si cada vez se acierta con probabilidad `p`. Aquí, tres caras en diez monedas.

```python
from math import comb


def binomial(k, n, p):
    return comb(n, k) * p**k * (1 - p) ** (n - k)


print("justo 3:", binomial(3, 10, 0.5))
print("3 o menos:", sum(binomial(k, 10, 0.5) for k in range(4)))
```

```salida
justo 3: 0.1171875
3 o menos: 0.171875
```
