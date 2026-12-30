# bisect

resumen: Búsqueda binaria en una lista ordenada, y dónde poner algo nuevo.
pesa: viene con Python
documentacion: https://docs.python.org/es/3/library/bisect.html

En una lista ordenada, dice en qué lugar va un valor, esté o no. Mira el del centro y descarta la mitad cada vez: en un millón de números le bastan unas veinte miradas.

## Cuándo usarla

- **Sí**, con una lista ya ordenada en la que se busca muchas veces.
- **Para saber solo si algo está**, y sin importar el orden, mejor un conjunto: `x in set(lista)`.
- **Con una lista sin ordenar**, no: contesta igual, sin avisar de que puede estar mal.

## Para empezar

```python
import bisect

lista = [10, 20, 30, 40]
buscar_ordenada(lista, 30), bisect.bisect_left(lista, 30), bisect.bisect_left(lista, 35)
```

```salida
(2, 2, 3)
```

## Lo principal

### bisect_left(lista, x)

El primer lugar donde se puede poner `x` sin desordenar. Si ya está, el suyo.

```python
import bisect

bisect.bisect_left([10, 20, 20, 30], 20)
```

```salida
1
```

### bisect_right(lista, x)

Lo mismo, pero detrás de los que son iguales. También se llama `bisect`.

```python
import bisect

bisect.bisect_right([10, 20, 20, 30], 20)
```

```salida
3
```

### insort(lista, x)

Mete `x` en su sitio. La lista sigue ordenada.

```python
import bisect

lista = [10, 20, 40]
bisect.insort(lista, 30)
lista
```

```salida
[10, 20, 30, 40]
```

### key=

Cuando se ordenó por una parte de cada cosa, se dice cuál.

```python
import bisect

ventas = [("lunes", 5), ("martes", 12), ("jueves", 30)]
bisect.bisect_left(ventas, 12, key=lambda venta: venta[1])
```

```salida
1
```

### lo= y hi=

Busca solo en un trozo, desde `lo` hasta antes de `hi`.

```python
import bisect

bisect.bisect_left([1, 5, 9, 13, 17], 13, lo=2, hi=5)
```

```salida
3
```

## Tareas completas

### Poner nota a una puntuación

Los cortes van en una lista, y el lugar en el que cae da la nota.

```python
import bisect

cortes = [50, 60, 70, 90]
notas = ["suspenso", "aprobado", "bien", "notable", "sobresaliente"]
for puntos in [49, 50, 75, 100]:
    print(puntos, notas[bisect.bisect_right(cortes, puntos)])
```

```salida
49 suspenso
50 aprobado
75 notable
100 sobresaliente
```

### Contar cuántos hay entre dos valores

Se restan dos lugares. No hace falta recorrer los de en medio.

```python
import bisect

primos = criba(1000)
desde = bisect.bisect_left(primos, 100)
hasta = bisect.bisect_right(primos, 200)
print("Entre 100 y 200 hay", hasta - desde, "primos")
print("El primero es", primos[desde])
```

```salida
Entre 100 y 200 hay 21 primos
El primero es 101
```

## Dónde se tropieza

### Una lista sin ordenar

No falla: da un lugar cualquiera. Hay que ordenarla antes.

```python
import bisect

lista = [30, 10, 40, 20]
print("Dice", bisect.bisect_left(lista, 20), "y está en", lista.index(20))
lista.sort()
print("Ordenada, dice", bisect.bisect_left(lista, 20), "y está en", lista.index(20))
```

```salida
Dice 2 y está en 3
Ordenada, dice 1 y está en 1
```

### Creer que dice si está

Da un lugar aunque no esté. Hay que mirar qué hay en él, y que no sea el final.

```python
import bisect

lista = [10, 20, 30]
for x in [20, 25, 99]:
    lugar = bisect.bisect_left(lista, x)
    print(x, lugar, lugar < len(lista) and lista[lugar] == x)
```

```salida
20 1 True
25 2 False
99 3 False
```

### Muchos insort seguidos

Encontrar el sitio es rápido, pero hacer hueco mueve todos los que van detrás. Para meter muchos de golpe, se añaden y se ordena una vez.

```python
lista = [10, 20, 30]
lista.extend([25, 5, 15])
lista.sort()
lista
```

```salida
[5, 10, 15, 20, 25, 30]
```

## Por dentro

Es tu [buscar_ordenada](algoritmo/buscar_ordenada). La diferencia está en lo que da cuando no lo encuentra: la tuya, `None`, y esta, dónde iría.

```python
import bisect

lista = [10, 20, 30, 40]
print(buscar_ordenada(lista, 25), bisect.bisect_left(lista, 25))
```

```salida
None 2
```

## Además

`insort_left()`, `insort_right()`, `bisect()`.
