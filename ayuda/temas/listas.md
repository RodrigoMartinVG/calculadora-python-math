# Listas: buscar y ordenar

resumen: Encontrar algo, ordenar, contar y sumar trozos de una lista.
algoritmos: buscar_maximo, buscar, buscar_ordenada, insercion, mezclar, mergesort, quicksort, quickselect, acumular, mejor_tramo
librerias: bisect, collections, itertools

Las posiciones empiezan en 0. Para listas cortas cualquier forma sirve. Con miles de elementos, lo que más cambia es si la lista está ordenada o no.

## Sumar, contar y buscar el mayor

```python
notas = [6, 9, 4, 9]
print(sum(notas), len(notas), max(notas))
print(sum(notas) / len(notas))
print(notas.count(9))
```

```salida
28 4 9
7.0
2
```

## Saber si algo está, y dónde

`in` dice si está. `index` da la primera posición, y falla si no está.

```python
nombres = ["Ana", "Luis", "Eva", "Luis"]
print("Eva" in nombres, "Juan" in nombres)
print(nombres.index("Luis"))
print([i for i, nombre in enumerate(nombres) if nombre == "Luis"])
```

```salida
True False
1
[1, 3]
```

## Buscar en una lista ordenada

En cada vuelta descarta la mitad. `bisect` dice además dónde habría que poner un valor que no está.

```python
import bisect

lista = [10, 20, 30, 40]
print(buscar_ordenada(lista, 30))
print(bisect.bisect_left(lista, 35))
bisect.insort(lista, 35)
print(lista)
```

```salida
2
3
[10, 20, 30, 35, 40]
```

## Ordenar de menor a mayor, o de mayor a menor

`sorted` da una lista nueva. `sort` ordena la que hay, y no da nada.

```python
notas = [7, 9, 4]
print(sorted(notas))
print(sorted(notas, reverse=True))
notas.sort()
print(notas)
```

```salida
[4, 7, 9]
[9, 7, 4]
[4, 7, 9]
```

## Ordenar por un criterio

`key` es la función que dice por qué se ordena. `sorted` da una lista nueva y no toca la de antes.

```python
palabras = ["pera", "uva", "melón"]
print(sorted(palabras))
print(sorted(palabras, key=len))
print(sorted(palabras, key=len, reverse=True))
```

```salida
['melón', 'pera', 'uva']
['uva', 'pera', 'melón']
['melón', 'pera', 'uva']
```

## Quedarse con los tres mayores

Si solo quieres unos pocos, [heapq](libreria/heapq) no necesita ordenar toda la lista.

```python
import heapq

puntos = [40, 95, 12, 88, 67, 91]
print(heapq.nlargest(3, puntos))
print(sorted(puntos, reverse=True)[:3])
```

```salida
[95, 91, 88]
[95, 91, 88]
```

## Quitar los repetidos sin desordenar

Un diccionario no repite claves y recuerda en qué orden llegaron. Con `set` se pierde ese orden.

```python
lista = [3, 1, 3, 2, 1]
print(list(dict.fromkeys(lista)))
```

```salida
[3, 1, 2]
```

## Contar cuántas veces sale cada cosa

```python
from collections import Counter

veces = Counter("abracadabra")
print(veces["a"])
print(veces.most_common(2))
```

```salida
5
[('a', 5), ('b', 2)]
```

## Sumar un tramo muchas veces

Se guardan los totales una sola vez. Después, la suma de cualquier tramo es una resta.

```python
ventas = [5, 8, 2, 9, 4]
totales = acumular(ventas)
print(totales)
print(totales[4] - totales[1], sum(ventas[1:4]))
```

```salida
[0, 5, 13, 15, 24, 28]
19 19
```
