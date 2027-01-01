# Conjuntos y grupos

resumen: Ver qué comparten dos listas, qué les falta, y repartir las cosas en grupos.
algoritmos: interseccion, clases, es_equivalencia
librerias: collections, pandas

Un conjunto no guarda el orden ni las veces, solo si algo está o no está. A cambio contesta enseguida, tenga diez elementos o un millón. Dentro caben números, textos y tuplas, pero no listas.

## Ver qué comparten dos listas

`&` es lo que está en las dos, `|` lo que está en alguna y `-` lo que solo está en la primera. Funciona entre conjuntos. Si lo que tienes son listas, pásalas antes: `set(lista)`.

```python
tengo = {12, 27, 5, 40}
busca = {27, 3, 40}
print(sorted(tengo & busca))
print(sorted(tengo | busca))
print(sorted(busca - tengo))
```

```salida
[27, 40]
[3, 5, 12, 27, 40]
[3]
```

## Saber si está todo lo que hace falta

`<=` entre dos conjuntos pregunta si el primero cabe entero dentro del segundo.

```python
receta = {"harina", "huevos", "leche"}
despensa = {"harina", "leche", "sal", "café"}
print(receta <= despensa)
print("Falta:", receta - despensa)
```

```salida
False
Falta: {'huevos'}
```

## Encontrar los que están repetidos

El conjunto lleva lo que ya ha salido. Si vuelve a salir, está repetido.

```python
vistos, repetidos = set(), set()
for x in [4, 7, 4, 1, 7, 4]:
    if x in vistos:
        repetidos.add(x)
    vistos.add(x)
print(sorted(repetidos))
```

```salida
[4, 7]
```

## Agrupar por una etiqueta

Con `defaultdict(list)`, una clave que no está empieza con una lista vacía. La etiqueta puede ser cualquier cuenta: aquí, cuántas letras tiene.

```python
from collections import defaultdict

grupos = defaultdict(list)
for palabra in ["sol", "mesa", "mar", "luna", "avión"]:
    grupos[len(palabra)].append(palabra)
print(dict(grupos))
```

```salida
{3: ['sol', 'mar'], 4: ['mesa', 'luna'], 5: ['avión']}
```

## Guardar parejas en un conjunto

Una lista no puede estar dentro de un conjunto. Una tupla, sí, y por eso las casillas de un tablero se escriben entre paréntesis.

```python
ocupadas = {(0, 1), (2, 2)}
ocupadas.add((1, 1))
print((2, 2) in ocupadas, (2, 3) in ocupadas)
print(sorted(ocupadas))
```

```salida
True False
[(0, 1), (1, 1), (2, 2)]
```

## Hacer una tabla de verdad

`product` da todos los casos, y `sep="\t"` los pone en columnas. «Si p, entonces q» solo es falso cuando p se cumple y q no: se escribe `not p or q`.

```python
from itertools import product

print("p", "q", "si p, q", sep="\t")
for p, q in product([True, False], repeat=2):
    print(p, q, not p or q, sep="\t")
```

```salida
p	q	si p, q
True	True	True
True	False	False
False	True	True
False	False	True
```

## Saber si una frase es siempre verdad

Lo es si se cumple en todos los casos. Aquí, que negar «p y q» es lo mismo que decir «no p o no q». Si no lo es, se pueden ver los casos en los que falla: los de «p o q» son uno.

```python
from itertools import product

casos = list(product([True, False], repeat=2))
print(all((not (p and q)) == (not p or not q) for p, q in casos))
print([(p, q) for p, q in casos if not (p or q)])
```

```salida
True
[(False, False)]
```
