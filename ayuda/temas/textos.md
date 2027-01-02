# Textos y palabras

resumen: Contar letras, encontrar la palabra que se parece y ver qué cambió entre dos versiones.
algoritmos: subsecuencia, distancia
librerias: difflib, collections

Un texto se recorre letra a letra, igual que una lista, y sus posiciones también empiezan en 0. Para el ordenador, `A`, `a` y `á` son tres letras distintas: por eso casi siempre conviene arreglar los textos antes de compararlos.

## Buscar un trozo dentro de un texto

`in` dice si está; `find`, en qué posición empieza. Si no está, `find` da -1.

```python
frase = "el tren sale a las ocho"
print("tren" in frase)
print(frase.find("tren"), frase.find("avión"))
print(frase.replace("ocho", "nueve"))
```

```salida
True
3 -1
el tren sale a las nueve
```

## Buscar por la forma: expresiones regulares

Para cuando no sabes qué pone, pero sí cómo es: una hora, una fecha, un código. La `r` de delante de las comillas hace que las barras se queden como están.

| Se escribe | Encuentra |
|---|---|
| `\d` | Una cifra |
| `\w` | Una letra, una cifra o `_` |
| `\s` | Un espacio o un salto de línea |
| `.` | Cualquier letra o signo |
| `[aeiou]` | Uno de esos |
| `+`, `*`, `?` | Lo de delante: una vez o más, las que sean, una o ninguna |
| `{4}` | Lo de delante, cuatro veces |
| `( )` | Un trozo que interesa por separado |

```python
import re

aviso = "Nació el 3/4/1998 y llegó el 12/10/2020"
print(re.findall(r"\d+/\d+/\d{4}", aviso))
dia, mes, año = re.search(r"(\d+)/(\d+)/(\d+)", aviso).groups()
print(dia, mes, año)
print(re.sub(r"\d", "#", "Tel. 600 12"))
```

```salida
['3/4/1998', '12/10/2020']
3 4 1998
Tel. ### ##
```

## Quitar los espacios de los lados de un texto

`strip` quita los espacios y los saltos de línea de los dos lados. Los de en medio se quedan: para dejar uno solo entre palabra y palabra, se corta y se junta.

```python
escrito = "  Ana   Ruiz \n"
print(repr(escrito.strip()))
print(" ".join(escrito.split()))
```

```salida
'Ana   Ruiz'
Ana Ruiz
```

## Dar la vuelta a un texto o a una lista

`[::-1]` lo recorre entero de atrás adelante, y da uno nuevo.

```python
palabra = "reconocer"
print("hola"[::-1])
print([1, 2, 3][::-1])
print(palabra == palabra[::-1])
```

```salida
aloh
[3, 2, 1]
True
```

## Comparar sin mirar mayúsculas ni tildes

`casefold` quita las mayúsculas. `normalize` separa cada tilde de su letra, y así se puede dejar fuera. La ñ también pierde la suya, y se queda en n.

```python
from unicodedata import combining, normalize


def sencillo(texto):
    letras = normalize("NFD", texto.casefold())
    return "".join(letra for letra in letras if not combining(letra))


print(sencillo("Ángela Ibáñez"))
print(sencillo("CAMIÓN") == sencillo("camion"))
```

```salida
angela ibanez
True
```

## Contar cuántas veces sale cada letra

`Counter` hace la cuenta y las da de más a menos.

```python
from collections import Counter

letras = Counter("abracadabra")
print(letras["a"])
print(letras.most_common(3))
```

```salida
5
[('a', 5), ('b', 2), ('r', 2)]
```

## Contar las palabras de un texto

`split`, sin nada dentro, corta por los espacios. `strip` quita los signos que quedan pegados.

```python
from collections import Counter

texto = "La casa es la casa de Ana, y Ana no está."
palabras = [trozo.strip(".,").lower() for trozo in texto.split()]
print(len(palabras))
print(Counter(palabras).most_common(2))
```

```salida
11
[('la', 2), ('casa', 2)]
```

## Encontrar la palabra que más se parece

`min` se queda con la que está a menos toques. Con `key` se le dice qué tiene que mirar.

```python
nombres = ["Carmen", "Carlos", "Marcos", "Lucía"]
escrito = "Carols"

mejor = min(nombres, key=lambda nombre: distancia(escrito, nombre))
print(mejor, distancia(escrito, mejor))
```

```salida
Carlos 2
```

## Ver qué cambió entre dos versiones

`ndiff` compara línea a línea. Con `-` va lo que ya no está, y con `+`, lo nuevo.

```python
from difflib import ndiff

ayer = ["pan", "leche", "huevos"]
hoy = ["pan", "café", "huevos", "sal"]
print("\n".join(ndiff(ayer, hoy)))
```

```salida
  pan
- leche
+ café
  huevos
+ sal
```

## Saber si dos textos llevan las mismas letras

Ordenadas quedan iguales. Es lo que hace falta para buscar anagramas.

```python
print(sorted("roma"), sorted("amor"))
print(sorted("roma") == sorted("amor"))
```

```salida
['a', 'm', 'o', 'r'] ['a', 'm', 'o', 'r']
True
```
