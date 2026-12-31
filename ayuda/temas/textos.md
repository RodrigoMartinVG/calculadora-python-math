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
