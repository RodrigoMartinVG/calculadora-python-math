# difflib

resumen: Comparar dos textos o dos listas y ver qué ha cambiado.
pesa: viene con Python
documentacion: https://docs.python.org/es/3/library/difflib.html

Sirve para dos cosas: enseñar qué ha cambiado de una versión a otra, y encontrar lo que más se parece a algo. Compara igual de bien dos palabras, letra a letra, que dos listas de líneas.

## Cuándo usarla

- **Sí**, para enseñarle a alguien los cambios entre dos versiones, o para preguntar «¿querías decir…?».
- **Si necesitas un número exacto de cambios**, mejor tu [distancia](algoritmo/distancia): `difflib` da un parecido entre 0 y 1, no una cuenta.
- **Con textos de muchos miles de líneas** se vuelve lenta. Para archivos enteros está `git diff`.

## Para empezar

```python
from difflib import get_close_matches

get_close_matches("ordenadro", ["ratón", "ordenador", "ordenar"])
```

```salida
['ordenador', 'ordenar']
```

## Lo principal

### get_close_matches(palabra, lista, n, cutoff)

Las que más se parecen, de más a menos. `n` es cuántas quieres como mucho, y `cutoff`, el parecido que se les pide, entre 0 y 1. Si no se dicen, son 3 y 0.6.

```python
from difflib import get_close_matches

ciudades = ["Sevilla", "Segovia", "Soria", "Salamanca"]
print(get_close_matches("Sevila", ciudades, 1))
print(get_close_matches("Sevila", ciudades, 3, 0.4))
```

```salida
['Sevilla']
['Sevilla', 'Segovia', 'Soria']
```

### SequenceMatcher(None, a, b)

Prepara la comparación de dos textos o dos listas. Lo que dan las funciones siguientes sale de aquí. El primer dato casi siempre es `None`.

```python
from difflib import SequenceMatcher

compara = SequenceMatcher(None, "cero", "perro")
round(compara.ratio(), 2)
```

```salida
0.67
```

### ratio()

Cuánto se parecen, de 0 a 1. Es el doble de lo que comparten, entre lo que miden los dos juntos.

```python
from difflib import SequenceMatcher

print(SequenceMatcher(None, "sol", "sol").ratio())
print(SequenceMatcher(None, "sola", "cola").ratio())
print(SequenceMatcher(None, "sol", "mar").ratio())
```

```salida
1.0
0.75
0.0
```

### get_matching_blocks()

Los trozos que comparten: dónde empieza cada uno en `a`, dónde en `b`, y cuánto mide. El último siempre mide 0 y solo marca el final.

```python
from difflib import SequenceMatcher

for trozo in SequenceMatcher(None, "nevera", "verano").get_matching_blocks():
    print(trozo.a, trozo.b, "nevera"[trozo.a : trozo.a + trozo.size])
```

```salida
2 0 vera
6 6 
```

### get_opcodes()

Lo que hay que hacer para pasar del primero al segundo, trozo a trozo: dejarlo, cambiarlo, quitarlo o poner algo.

```python
from difflib import SequenceMatcher

a, b = "cero", "perro"
for que, a1, a2, b1, b2 in SequenceMatcher(None, a, b).get_opcodes():
    print(que, repr(a[a1:a2]), repr(b[b1:b2]))
```

```salida
replace 'c' 'p'
equal 'er' 'er'
insert '' 'r'
equal 'o' 'o'
```

### ndiff(antes, despues)

Todas las líneas con una marca delante: `-` si ya no está, `+` si es nueva y dos espacios si sigue. Las que empiezan por `?` señalan la letra que cambia.

```python
from difflib import ndiff

print("\n".join(ndiff(["hola", "que tal"], ["hola", "qué tal"])))
```

```salida
  hola
- que tal
?   ^

+ qué tal
?   ^

```

### unified_diff(antes, despues)

Solo lo que cambia y las líneas de alrededor, como lo enseña `git diff`. Con `lineterm=""`, si las líneas no llevan su salto.

```python
from difflib import unified_diff

antes = [f"línea {i}" for i in range(1, 10)]
despues = [*antes]
despues[4] = "línea nueva"
print("\n".join(unified_diff(antes, despues, "antes", "después", lineterm="", n=1)))
```

```salida
--- antes
+++ después
@@ -4,3 +4,3 @@
 línea 4
-línea 5
+línea nueva
 línea 6
```

## Tareas completas

### Preguntar «¿querías decir…?»

Si lo escrito no está en la lista, se propone lo más parecido. Si no se parece nada, se dice.

```python
from difflib import get_close_matches

ordenes = ["abrir", "cerrar", "guardar", "salir"]


def entender(escrito):
    if escrito in ordenes:
        return escrito
    parecidas = get_close_matches(escrito, ordenes, 1)
    return f"¿Querías decir «{parecidas[0]}»?" if parecidas else "No la conozco"


print(entender("cerrar"))
print(entender("gaurdar"))
print(entender("xyz"))
```

```salida
cerrar
¿Querías decir «guardar»?
No la conozco
```

### Contar las líneas que cambian

Se miran las marcas que pone `ndiff`. Las de `?` no son líneas de ninguna de las dos versiones.

```python
from difflib import ndiff

antes = ["def area(r):", "    return 3.14 * r * r"]
despues = ["from math import pi", "def area(r):", "    return pi * r * r"]
marcas = [linea[0] for linea in ndiff(antes, despues)]
print("nuevas:", marcas.count("+"), "quitadas:", marcas.count("-"))
```

```salida
nuevas: 2 quitadas: 1
```

## Dónde se tropieza

### Las mayúsculas y las tildes cuentan

Para `difflib`, `Á` y `a` se parecen tan poco como `x` y `a`. Conviene pasar antes los dos textos a minúsculas. Cómo quitar también las tildes está en [Textos y palabras](tema/textos).

```python
from difflib import get_close_matches

nombres = ["ANA", "LUIS"]
print(get_close_matches("ana", nombres))
print(get_close_matches("ana", [nombre.lower() for nombre in nombres]))
```

```salida
[]
['ana']
```

### ndiff no devuelve una lista

Va dando las líneas de una en una. Para verlas hay que juntarlas o meterlas en una lista, y solo se pueden recorrer una vez.

```python
from difflib import ndiff

cambios = ndiff(["a"], ["b"])
print(list(cambios))
print(list(cambios))
```

```salida
['- a', '+ b']
[]
```

## Por dentro

No busca lo más largo que comparten, como tu [subsecuencia](algoritmo/subsecuencia). Busca el trozo seguido más largo, y repite a su izquierda y a su derecha. A veces encuentra menos.

```python
from difflib import SequenceMatcher

a, b = "ABCBDAB", "BDCABA"
print(len(subsecuencia(a, b)))
print(sum(trozo.size for trozo in SequenceMatcher(None, a, b).get_matching_blocks()))
```

```salida
4
3
```

## Además

`Differ`, `HtmlDiff`, `context_diff`, `restore`, `find_longest_match`, `quick_ratio`, `IS_LINE_JUNK`.
