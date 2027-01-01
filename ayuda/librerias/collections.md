# collections

resumen: Contar cosas, colas y diccionarios con valor por defecto.
pesa: viene con Python
documentacion: https://docs.python.org/es/3/library/collections.html

Listas y diccionarios preparados para una tarea: contar, agrupar o hacer cola. Hacen lo mismo que ya sabes escribir, con menos líneas.

## Cuándo usarla

- **Sí**, para contar cuántas veces sale cada cosa, para agrupar y para una cola de la que se saca por delante.
- **Si solo cuentas una cosa**, basta con `lista.count(x)`.
- **Con tablas de muchas columnas**, mejor [pandas](libreria/pandas).

## Para empezar

```python
from collections import Counter

Counter(factorizar(360))
```

```salida
Counter({2: 3, 3: 2, 5: 1})
```

## Lo principal

### Counter(cosas)

Un diccionario con cuántas veces sale cada cosa. De lo que no está, da 0.

```python
from collections import Counter

letras = Counter("abracadabra")
letras["a"], letras["z"]
```

```salida
(5, 0)
```

### c.most_common(n)

Los que más se repiten, con su cuenta.

```python
from collections import Counter

Counter("abracadabra").most_common(3)
```

```salida
[('a', 5), ('b', 2), ('r', 2)]
```

### Sumar y restar cuentas

Dos `Counter` se suman, y se restan sin bajar de cero.

```python
from collections import Counter

tengo = Counter(manzanas=5, peras=1)
necesito = Counter(manzanas=2, peras=3)
print(tengo + necesito)
print("Faltan", necesito - tengo)
```

```salida
Counter({'manzanas': 7, 'peras': 4})
Faltan Counter({'peras': 2})
```

### defaultdict(list)

Un diccionario que crea la lista la primera vez que se usa una clave.

```python
from collections import defaultdict

grupos = defaultdict(list)
for palabra in ["sol", "mar", "luna", "río", "nube"]:
    grupos[len(palabra)].append(palabra)
dict(grupos)
```

```salida
{3: ['sol', 'mar', 'río'], 4: ['luna', 'nube']}
```

### deque(cosas)

Una cola: se añade y se quita por los dos lados igual de rápido.

```python
from collections import deque

cola = deque(["Ana", "Luis"])
cola.append("Eva")
primera = cola.popleft()
primera, cola
```

```salida
('Ana', deque(['Luis', 'Eva']))
```

### deque(maxlen=n)

Guarda solo los últimos. Al llegar uno nuevo, el más viejo sale.

```python
from collections import deque

ultimos = deque(maxlen=3)
for n in range(1, 7):
    ultimos.append(n)
ultimos
```

```salida
deque([4, 5, 6], maxlen=3)
```

### namedtuple("Punto", "x y")

Una tupla con nombre para cada parte. Se lee mejor que `p[0]`.

```python
from collections import namedtuple

Punto = namedtuple("Punto", "x y")
p = Punto(3, 4)
p, p.x + p.y
```

```salida
(Punto(x=3, y=4), 7)
```

## Tareas completas

### Las palabras más usadas de un texto

```python
from collections import Counter

texto = "el perro y el gato y el ratón"
for palabra, veces in Counter(texto.split()).most_common(2):
    print(palabra, veces)
```

```salida
el 3
y 2
```

### Ver si dos palabras tienen las mismas letras

Basta con comparar las cuentas. El orden da igual.

```python
from collections import Counter

Counter("roma") == Counter("amor"), Counter("roma") == Counter("rama")
```

```salida
(True, False)
```

### El camino más corto en una red

Se visita por orden de llegada, así que la primera vez que se llega a un sitio es por el camino más corto.

```python
from collections import deque

red = {"A": ["B", "C"], "B": ["D"], "C": ["D", "E"], "D": ["F"], "E": ["F"], "F": []}
cola, vistos = deque([["A"]]), {"A"}
while cola:
    camino = cola.popleft()
    if camino[-1] == "F":
        break
    for vecino in red[camino[-1]]:
        if vecino not in vistos:
            vistos.add(vecino)
            cola.append(camino + [vecino])
print(" → ".join(camino))
```

```salida
A → B → D → F
```

## Dónde se tropieza

### Mirar una clave en un defaultdict la crea

Solo con preguntar ya aparece. Para mirar sin crear, `in` o `.get()`.

```python
from collections import defaultdict

cuentas = defaultdict(int)
cuentas["a"]
"b" in cuentas, cuentas.get("c"), dict(cuentas)
```

```salida
(False, None, {'a': 0})
```

### Usar una lista como cola

`lista.pop(0)` mueve todos los demás un sitio. Con miles de elementos se nota; `popleft` no mueve nada.

```python
from collections import deque

lista, cola = [1, 2, 3], deque([1, 2, 3])
lista.pop(0), cola.popleft(), lista == list(cola)
```

```salida
(1, 1, True)
```

## Por dentro

`Counter` recorre las cosas una vez y suma 1 en su casilla. Escrito a mano es un diccionario y un bucle.

```python
from collections import Counter

cuentas = {}
for primo in factorizar(360):
    cuentas[primo] = cuentas.get(primo, 0) + 1
cuentas, cuentas == Counter(factorizar(360))
```

```salida
({2: 3, 3: 2, 5: 1}, True)
```

## Además

`c.elements()`, `c.total()`, `c.update()`, `d.rotate()`, `d.appendleft()`, `OrderedDict`, `ChainMap`.
