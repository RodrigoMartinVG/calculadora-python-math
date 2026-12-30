# Cómo se hace

Recetas cortas para el laboratorio. Las pruebas ejecutan cada una y comparan lo que imprime con su bloque `salida`. Un bloque `archivo` crea antes ese archivo.

## Repetir algo un número de veces

`range(5)` da 0, 1, 2, 3 y 4: empieza en 0 y no llega al 5.

```python
for i in range(5):
    print(i * i)
```

```salida
0
1
4
9
16
```

## Repetir mientras se cumpla algo

Dentro tiene que cambiar algo. Si no, no termina nunca.

```python
n = 100
while n > 1:
    n = n // 2
    print(n)
```

```salida
50
25
12
6
3
1
```

## Elegir entre varios casos

Se prueban en orden, y solo se ejecuta el primero que se cumple.

```python
n = 0
if n > 0:
    print("positivo")
elif n < 0:
    print("negativo")
else:
    print("cero")
```

```salida
cero
```

## Crear una lista con una cuenta

Dentro de los corchetes va primero qué se guarda, y después, para qué valores.

```python
cuadrados = [n * n for n in range(1, 6)]
print(cuadrados)
```

```salida
[1, 4, 9, 16, 25]
```

## Quedarse con los que cumplen algo

El `if` del final decide cuáles entran.

```python
primos = [n for n in range(30) if es_primo(n)]
print(primos)
```

```salida
[2, 3, 5, 7, 11, 13, 17, 19, 23, 29]
```

## Recorrer una lista sabiendo la posición

`enumerate` da cada elemento con su posición, que empieza en 0.

```python
for i, letra in enumerate("sol"):
    print(i, letra)
```

```salida
0 s
1 o
2 l
```

## Recorrer dos listas a la vez

`zip` las empareja, y se para en la más corta.

```python
for nombre, edad in zip(["Ana", "Luis"], [31, 27]):
    print(nombre, edad)
```

```salida
Ana 31
Luis 27
```

## Coger un trozo de una lista

Desde una posición hasta justo antes de otra. Con −1 se cuenta desde el final.

```python
lista = [10, 20, 30, 40, 50]
print(lista[1:3])
print(lista[:2], lista[2:])
print(lista[-1])
```

```salida
[20, 30]
[10, 20] [30, 40, 50]
50
```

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

## Copiar una lista de verdad

Con `=` no se copia: son dos nombres para la misma lista. Para una lista de listas hace falta `deepcopy`.

```python
from copy import deepcopy

a = [1, 2]
igual = a
copia = list(a)
a.append(3)
print(igual, copia)

tabla = [[1, 2], [3, 4]]
otra = deepcopy(tabla)
tabla[0][0] = 99
print(otra)
```

```salida
[1, 2, 3] [1, 2]
[[1, 2], [3, 4]]
```

## Juntar texto y números

Con una `f` delante de las comillas, lo que va entre llaves se calcula.

```python
a, b = 48, 18
print(f"El mayor divisor común de {a} y {b} es {mcd(a, b)}")
```

```salida
El mayor divisor común de 48 y 18 es 6
```

## Redondear al enseñar un número

`:.2f` quiere decir con dos decimales. El número no cambia, solo cómo se ve.

```python
x = 2 / 3
print(f"{x:.2f}")
print(round(x, 4))
```

```salida
0.67
0.6667
```

## Separar un texto en trozos

`split` corta y `join` junta. `int` convierte un texto en número.

```python
texto = "3, 14, 15"
numeros = [int(trozo) for trozo in texto.split(",")]
print(numeros)
print("-".join(["a", "b", "c"]))
```

```salida
[3, 14, 15]
a-b-c
```

## Apuntar cosas por su nombre: un diccionario

Guarda parejas de clave y valor. `get` evita el error cuando la clave no está.

```python
precios = {"pan": 2, "leche": 3}
precios["café"] = 5
print(precios["pan"])
print(precios.get("té", 0))
for cosa, precio in precios.items():
    print(cosa, precio)
```

```salida
2
0
pan 2
leche 3
café 5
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

## Crear una matriz de ceros

Cada fila tiene que ser una lista nueva. `[[0] * 3] * 2` repite la misma fila, y al cambiar una cambian todas.

```python
A = [[0] * 3 for fila in range(2)]
A[0][1] = 7
print(A)
```

```salida
[[0, 7, 0], [0, 0, 0]]
```

## Enseñar una tabla alineada

`:>5` reserva cinco espacios y alinea a la derecha.

```python
for fila in pascal(4):
    print("".join(f"{n:>5}" for n in fila))
```

```salida
    1
    1    1
    1    2    1
    1    3    3    1
```

## Escribir una función

Lo que va después del `=` se usa cuando no se da ese dato. Con comas se devuelven varias cosas.

```python
def repartir(total, entre=2):
    return total // entre, total % entre


print(repartir(17))
parte, sobra = repartir(17, 5)
print(parte, sobra)
```

```salida
(8, 1)
3 2
```

## Avisar de un dato que no sirve

`raise` detiene la función y dice por qué. Es mejor que devolver un número equivocado. Con `try` se puede seguir adelante.

```python
def inverso(x):
    if x == 0:
        raise ValueError("el 0 no tiene inverso")
    return 1 / x


try:
    print(inverso(4))
    print(inverso(0))
except ValueError as error:
    print("No se pudo:", error)
```

```salida
0.25
No se pudo: el 0 no tiene inverso
```

## Comprobar que una función va bien

`assert` no dice nada si se cumple, y da un error si no.

```python
def doble(n):
    return n + n


assert doble(4) == 8
assert doble(-1) == -2
print("Todo bien")
```

```salida
Todo bien
```

## Comparar números con decimales

Los decimales se guardan con un error minúsculo. No se pregunta si son iguales, sino si son casi iguales.

```python
import math

print(0.1 + 0.2 == 0.3)
print(math.isclose(0.1 + 0.2, 0.3))
```

```salida
False
True
```

## Hacer cuentas exactas con fracciones

```python
from fractions import Fraction

print(Fraction(1, 3) + Fraction(1, 6))
print(Fraction(18, 48))
```

```salida
1/2
3/8
```

## Usar el azar

Con `seed` sale siempre lo mismo, y así se puede repetir una prueba.

```python
import random

random.seed(1)
tiradas = [random.randint(1, 6) for tirada in range(1000)]
print(len(tiradas), min(tiradas), max(tiradas))
print(random.choice(["cara", "cruz"]) in ["cara", "cruz"])
```

```salida
1000 1 6
True
```

## Usar tus funciones desde el cuaderno

Se importan del archivo por su nombre, sin `.py`. Si cambias el archivo, vuelve a ejecutar esta línea.

```archivo areas.py
def cuadrado(lado):
    return lado * lado


def rectangulo(largo, ancho):
    return largo * ancho
```

```python
from areas import cuadrado, rectangulo

print(cuadrado(5) + rectangulo(3, 4))
```

```salida
37
```

## Ejecutar un archivo entero desde un bloque

`run_path` da un diccionario con todo lo que definió el archivo.

```archivo dados.py
total = 0
for cara in range(1, 7):
    total = total + cara
print("Las caras suman", total)
```

```python
import runpy

datos = runpy.run_path("dados.py")
print(datos["total"] / 6)
```

```salida
Las caras suman 21
3.5
```

## Leer un archivo de texto

`with` lo cierra al terminar. Cada línea llega como un texto.

```archivo medidas.txt
12
7
30
```

```python
with open("medidas.txt") as archivo:
    medidas = [int(linea) for linea in archivo]
print(medidas, sum(medidas))
```

```salida
[12, 7, 30] 49
```

## Leer una tabla de un archivo CSV

Cada fila llega como un diccionario con los nombres de la primera línea. Todo son textos: los números hay que convertirlos.

```archivo ventas.csv
mes,total
enero,120
febrero,95
marzo,140
```

```python
import csv

with open("ventas.csv") as archivo:
    filas = list(csv.DictReader(archivo))
print(filas[0]["mes"], sum(int(fila["total"]) for fila in filas))
```

```salida
enero 355
```

## Guardar resultados en un archivo

Con `"w"` se escribe desde cero, y con `"a"` se añade al final. El archivo aparece en las pestañas.

```python
with open("primos.txt", "w") as archivo:
    for n in criba(20):
        print(n, file=archivo)

print(open("primos.txt").read().split())
```

```salida
['2', '3', '5', '7', '11', '13', '17', '19']
```

## Medir cuánto tarda algo

Cada bloque ya dice lo que tardó. Para medir solo una parte:

```python
import time

antes = time.perf_counter()
primos = criba(100000)
tardo = time.perf_counter() - antes
print(len(primos), "primos")
print("en menos de 10 segundos:", tardo < 10)
```

```salida
9592 primos
en menos de 10 segundos: True
```

## Comparar dos métodos cuando los datos crecen

Si al doblar los datos el tiempo se dobla, crece igual que ellos. Si se multiplica por cuatro, mucho más.

```python
import time


def medir(funcion, dato):
    antes = time.perf_counter()
    funcion(dato)
    return (time.perf_counter() - antes) * 1000


print("datos", "inserción", "sorted")
for n in [200, 400, 800]:
    lista = list(range(n, 0, -1))
    print(n, f"{medir(insercion, lista):.2f} ms", f"{medir(sorted, lista):.2f} ms")
```

## Dibujar una gráfica

La primera vez se descarga `matplotlib`, que pesa 13 MB. El dibujo sale debajo del bloque.

```python
import matplotlib.pyplot as plt

x = list(range(-10, 11))
plt.plot(x, [evaluar([1, 0, -4], n) for n in x])
plt.axhline(0, color="gray")
plt.title("x² − 4")
plt.show()
```
