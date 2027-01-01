# itertools

resumen: Recorrer combinaciones, ordenaciones y parejas sin escribir los bucles.
pesa: viene con Python
documentacion: https://docs.python.org/es/3/library/itertools.html

Sus funciones no dan una lista: dan algo que va soltando los elementos de uno en uno. Se recorre con un `for` y, para verlo entero, se pone dentro de `list`.

## Cuándo usarla

- **Sí**, para probar todos los casos: todas las parejas, todos los repartos, todos los órdenes.
- **Solo para saber cuántos hay**, no hace falta recorrerlos: `math.comb` y `math.perm` de [math](libreria/math) lo calculan.
- **Con muchos elementos**, cuidado: con 15 cosas ya hay más de un billón de órdenes.

## Para empezar

```python
from itertools import combinations

list(combinations(["Ana", "Luis", "Eva"], 2))
```

```salida
[('Ana', 'Luis'), ('Ana', 'Eva'), ('Luis', 'Eva')]
```

## Lo principal

### combinations(lista, k)

Todos los grupos de k elementos, sin importar el orden.

```python
from itertools import combinations

[sum(grupo) for grupo in combinations([1, 5, 10], 2)]
```

```salida
[6, 11, 15]
```

### permutations(lista, k)

Todas las formas de ordenarlos. Sin k, usa todos.

```python
from itertools import permutations

["".join(orden) for orden in permutations("sol")]
```

```salida
['sol', 'slo', 'osl', 'ols', 'lso', 'los']
```

### product(una, otra)

Todas las parejas de una lista con otra. Son dos bucles, uno dentro de otro. `repeat=2` empareja una consigo misma.

```python
from itertools import product

print(list(product("ab", [1, 2])))
print(len(list(product(range(1, 7), repeat=2))))
```

```salida
[('a', 1), ('a', 2), ('b', 1), ('b', 2)]
36
```

### accumulate(lista)

Los totales que se van llevando. `initial=0` hace que empiece en 0.

```python
from itertools import accumulate

print(list(accumulate([4, 2, 7])))
print(list(accumulate([4, 2, 7], max)))
```

```salida
[4, 6, 13]
[4, 4, 7]
```

### pairwise(lista)

Cada elemento con el siguiente. Para ver cuánto cambia una lista de un número a otro.

```python
from itertools import pairwise

precios = [10, 12, 9, 15]
[b - a for a, b in pairwise(precios)]
```

```salida
[2, -3, 6]
```

### chain(una, otra)

Una lista detrás de otra. `chain.from_iterable` aplana una lista de listas.

```python
from itertools import chain

list(chain.from_iterable([[1, 2], [3], [4, 5]]))
```

```salida
[1, 2, 3, 4, 5]
```

### count(desde) e islice(cosa, cuantos)

`count` cuenta sin parar nunca. `islice` coge solo los primeros.

```python
from itertools import count, islice

primos = (n for n in count(2) if es_primo(n))
list(islice(primos, 10))
```

```salida
[2, 3, 5, 7, 11, 13, 17, 19, 23, 29]
```

### groupby(lista)

Junta los iguales que están seguidos.

```python
from itertools import groupby

[(letra, len(list(grupo))) for letra, grupo in groupby("aaabccd")]
```

```salida
[('a', 3), ('b', 1), ('c', 2), ('d', 1)]
```

## Tareas completas

### Pagar justo con estas monedas

Aquí las monedas son las que tienes, y cada una se usa una vez. Se prueban todos los grupos: de una, de dos, de tres… El primero que suma lo que se busca usa las menos posibles. Si de cada una hay las que hagan falta, tu [monedas](algoritmo/monedas).

```python
from itertools import combinations

tengo = [1, 2, 2, 5, 10, 20]
busco = 14


def pagar(tengo, busco):
    for cuantas in range(1, len(tengo) + 1):
        for grupo in combinations(tengo, cuantas):
            if sum(grupo) == busco:
                return grupo
    return None


pagar(tengo, busco)
```

```salida
(2, 2, 10)
```

### La vuelta más corta por cuatro sitios

Se prueban todos los órdenes y se mide cada uno. `min` se queda con el mejor.

```python
from itertools import pairwise, permutations
from math import dist

sitios = {"casa": (0, 0), "pan": (3, 1), "banco": (1, 4), "parque": (4, 4)}


def largo(vuelta):
    return sum(dist(sitios[a], sitios[b]) for a, b in pairwise(vuelta))


vueltas = [("casa", *orden, "casa") for orden in permutations(["pan", "banco", "parque"])]
mejor = min(vueltas, key=largo)
print(mejor, round(largo(mejor), 2))
```

```salida
('casa', 'pan', 'parque', 'banco', 'casa') 13.45
```

## Dónde se tropieza

### Se gasta al recorrerlo

Lo que da solo se puede recorrer una vez. La segunda ya no queda nada. Para usarlo más veces, guárdalo con `list`.

```python
from itertools import combinations

parejas = combinations([1, 2, 3], 2)
print(len(list(parejas)))
print(len(list(parejas)))
```

```salida
3
0
```

### groupby no junta los que están separados

Solo mira si el siguiente es igual. Para juntarlos todos, primero se ordena.

```python
from itertools import groupby

letras = "abab"
print([letra for letra, grupo in groupby(letras)])
print([letra for letra, grupo in groupby(sorted(letras))])
```

```salida
['a', 'b', 'a', 'b']
['a', 'b']
```

## Por dentro

`accumulate` hace lo mismo que tu [acumular](algoritmo/acumular). La diferencia es que la tuya empieza en 0.

```python
from itertools import accumulate

print(acumular([4, 2, 7]))
print(list(accumulate([4, 2, 7], initial=0)))
```

```salida
[0, 4, 6, 13]
[0, 4, 6, 13]
```

## Además

`combinations_with_replacement`, `cycle`, `repeat`, `takewhile`, `dropwhile`, `filterfalse`, `zip_longest`, `batched`, `compress`, `starmap`, `tee`.
