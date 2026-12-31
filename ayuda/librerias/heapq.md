# heapq

resumen: Tener siempre a mano el menor, aunque sigan entrando más.
pesa: viene con Python
documentacion: https://docs.python.org/es/3/library/heapq.html

Convierte una lista normal en un montículo: el menor está siempre en el sitio 0. Meter y sacar cuesta muy poco, porque los demás no se ordenan.

## Cuándo usarla

- **Sí**, si entran y salen cosas todo el rato y siempre quieres la menor: turnos, avisos, caminos.
- **Sí**, para quedarte con unos pocos de una lista enorme.
- **Si no entra nada nuevo**, basta con ordenar una vez: `sorted(lista)`.
- **Para uno solo**, `min(lista)`.

## Para empezar

```python
import heapq

espera = []
for urgencia in [5, 2, 8, 1]:
    heapq.heappush(espera, urgencia)
heapq.heappop(espera), heapq.heappop(espera), espera
```

```salida
(1, 2, [5, 8])
```

## Lo principal

### heappush(lista, x)

Mete `x` y lo sube hasta donde le toca. La lista empieza vacía o ya hecha montículo.

```python
import heapq

lista = [2, 5, 8]
heapq.heappush(lista, 1)
lista
```

```salida
[1, 2, 8, 5]
```

### heappop(lista)

Saca el menor. El siguiente queda en el sitio 0.

```python
import heapq

lista = [1, 2, 8, 5]
heapq.heappop(lista), lista[0]
```

```salida
(1, 2)
```

### heapify(lista)

Convierte en montículo una lista que ya tienes. La cambia, y no devuelve nada.

```python
import heapq

lista = [7, 4, 9, 2, 6, 3]
heapq.heapify(lista)
lista[0], lista
```

```salida
(2, [2, 4, 3, 7, 6, 9])
```

### nsmallest(n, cosas) y nlargest(n, cosas)

Los `n` menores o los `n` mayores, en orden. Con `key` se dice por qué se comparan.

```python
import heapq

notas = {"Ana": 9, "Leo": 6, "Eva": 8, "Iris": 7}
heapq.nlargest(2, notas, key=notas.get), heapq.nsmallest(1, notas.values())
```

```salida
(['Ana', 'Eva'], [6])
```

### heapreplace(lista, x)

Saca el menor y mete `x`, de una vez. Es más rápido que hacerlo en dos pasos.

```python
import heapq

mejores = [6, 8, 9]
heapq.heapreplace(mejores, 7), mejores
```

```salida
(6, [7, 8, 9])
```

### merge(una, otra)

Junta varias que ya están en orden. No crea la lista: va dando de una en una.

```python
import heapq

list(heapq.merge([1, 4, 9], [2, 3, 10], [5]))
```

```salida
[1, 2, 3, 4, 5, 9, 10]
```

## Tareas completas

### Atender por urgencia

Se guardan tuplas, con la urgencia delante. El número de llegada desempata, y así dos con la misma urgencia salen en el orden en que llegaron.

```python
import heapq

espera = []
for llegada, (urgencia, tarea) in enumerate([(2, "llamar"), (1, "apagar"), (2, "barrer")]):
    heapq.heappush(espera, (urgencia, llegada, tarea))
while espera:
    print(heapq.heappop(espera)[2])
```

```salida
apagar
llamar
barrer
```

### Los tres mayores, sin guardarlos todos

Se guardan solo tres. Si llega uno mejor que el peor de ellos, ocupa su sitio. Sirve para datos que no caben en la memoria.

```python
import heapq

mejores = []
for n in range(1, 100_001):
    puntos = n * 7919 % 100_003
    if len(mejores) < 3:
        heapq.heappush(mejores, puntos)
    elif puntos > mejores[0]:
        heapq.heapreplace(mejores, puntos)
print(sorted(mejores, reverse=True))
```

```salida
[100002, 100001, 100000]
```

## Dónde se tropieza

### La lista no está en orden

Solo se sabe quién es el primero. Para verlos todos en orden hay que sacarlos, o usar `sorted`.

```python
import heapq

lista = [7, 4, 9, 2, 6, 3]
heapq.heapify(lista)
print(lista)
print(sorted(lista))
```

```salida
[2, 4, 3, 7, 6, 9]
[2, 3, 4, 6, 7, 9]
```

### Dos tuplas que empatan en lo primero

Entonces compara lo segundo, y hay cosas que no se comparan, como los diccionarios: da un `TypeError`. Un número de llegada en medio lo evita.

```python
import heapq

espera = []
for llegada, quien in enumerate([{"nombre": "Ana"}, {"nombre": "Leo"}]):
    heapq.heappush(espera, (1, llegada, quien))
print(heapq.heappop(espera))
try:
    (1, {"nombre": "Ana"}) < (1, {"nombre": "Leo"})
except TypeError as error:
    print(error)
```

```salida
(1, 0, {'nombre': 'Ana'})
'<' not supported between instances of 'dict' and 'dict'
```

### Querer el mayor

Aquí siempre sale el menor. Se guardan cambiados de signo, y se vuelve a cambiar al sacarlos.

```python
import heapq

lista = []
for n in [5, 2, 8]:
    heapq.heappush(lista, -n)
-heapq.heappop(lista)
```

```salida
8
```

## Por dentro

Es tu [Monticulo](algoritmo/Monticulo): el que está en el sitio `i` tiene encima al del sitio `(i - 1) // 2`. Aquí no hay objeto: es una lista normal, y las funciones la cuidan.

```python
import heapq

monticulo, lista = Monticulo(), []
for n in [7, 4, 9, 2, 6, 3]:
    monticulo.poner(n)
    heapq.heappush(lista, n)
monticulo.datos == lista, lista
```

```salida
(True, [2, 4, 3, 7, 6, 9])
```

## Además

`heappushpop()`, y desde Python 3.14 los mismos para el mayor: `heapify_max()`, `heappush_max()`, `heappop_max()`.
