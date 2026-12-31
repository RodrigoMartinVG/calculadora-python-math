# Guardar y encontrar

resumen: Qué usar para guardar cosas según lo que vas a pedirles: la última, la primera, la menor o una en concreto.
algoritmos: Pila, equilibrados, Cola, quien_queda, Nodo, poner_en_orden, desenlazar, ordenar_enlazando, Tabla, contar, ArbolBusqueda, ordenar_con_arbol, Monticulo, los_menores
librerias: collections, heapq, bisect

Casi todo se puede guardar en una lista. Lo que cambia es cuánto cuesta sacarlo después. Antes de elegir, pregúntate qué le vas a pedir.

| Le vas a pedir | En Python | Cómo funciona por dentro |
|---|---|---|
| La última que entró | Una lista, con `append` y `pop` | [Pila](algoritmo/Pila) |
| La primera que entró | `deque`, con `append` y `popleft` | [Cola](algoritmo/Cola) |
| La menor | `heapq` | [Monticulo](algoritmo/Monticulo) |
| Una, por su nombre | Un diccionario | [Tabla](algoritmo/Tabla) |
| Si está o no | Un conjunto | [Tabla](algoritmo/Tabla) |
| Las que hay entre dos valores | Una lista en orden y `bisect` | [ArbolBusqueda](algoritmo/ArbolBusqueda) |

## Deshacer lo último que se hizo

Lo último que se guarda es lo primero que sale. Con la lista vacía, `pop` da un error: por eso se mira antes.

```python
texto, antes = "", []
for escrito in ["Hola", " mundo", " cruel"]:
    antes.append(texto)
    texto += escrito
print(texto)
if antes:
    texto = antes.pop()
print(texto)
```

```salida
Hola mundo cruel
Hola mundo
```

## Atender por orden de llegada

En una lista, `pop(0)` corre a todos los demás un sitio. En un `deque`, sacar por delante cuesta lo mismo con diez que con un millón.

```python
from collections import deque

cola = deque(["Ana", "Leo"])
cola.append("Eva")
while cola:
    print("Pasa", cola.popleft())
```

```salida
Pasa Ana
Pasa Leo
Pasa Eva
```

## Atender primero lo más urgente

Se guardan parejas, con la urgencia delante. El 1 es lo más urgente. A igual urgencia decide lo segundo: el número de llegada.

```python
import heapq

espera = []
for llegada, (urgencia, quien) in enumerate([(3, "Leo"), (1, "Ana"), (3, "Eva"), (2, "Iris")]):
    heapq.heappush(espera, (urgencia, llegada, quien))
while espera:
    urgencia, llegada, quien = heapq.heappop(espera)
    print(urgencia, quien)
```

```salida
1 Ana
2 Iris
3 Leo
3 Eva
```

## Guardar solo los últimos

Con `maxlen`, al entrar uno nuevo se va el más antiguo.

```python
from collections import deque

ultimas = deque(maxlen=3)
for pagina in ["inicio", "fotos", "mapa", "precios", "contacto"]:
    ultimas.append(pagina)
print(list(ultimas))
```

```salida
['mapa', 'precios', 'contacto']
```

## Encontrar por el nombre

`get` permite decir qué dar si no está. Con corchetes, daría un `KeyError`.

```python
telefonos = {"Ana": "555 0101", "Leo": "555 0102"}
telefonos["Eva"] = "555 0103"
print(telefonos["Leo"])
print(telefonos.get("Iris", "no lo tengo"))
```

```salida
555 0102
no lo tengo
```

## Ver si algo ya ha salido

Con una lista hay que mirarla entera cada vez. Un conjunto va directo a su casilla.

```python
vistos, repetidos = set(), []
for matricula in ["1234 BCD", "5678 FGH", "1234 BCD", "9012 JKL"]:
    if matricula in vistos:
        repetidos.append(matricula)
    vistos.add(matricula)
print(repetidos)
```

```salida
['1234 BCD']
```

## Los que hay entre dos valores

En una lista en orden, `bisect` dice dónde empieza y dónde acaba el trozo.

```python
import bisect

precios = sorted([12, 45, 30, 8, 22, 60])
desde, hasta = bisect.bisect_left(precios, 10), bisect.bisect_right(precios, 30)
print(precios[desde:hasta])
```

```salida
[12, 22, 30]
```
