# Datos y archivos

resumen: Leer y guardar archivos, usar los tuyos y sacar algo en claro de una tabla.
algoritmos: resumir, ajustar_recta, minimos_cuadrados
librerias: statistics, pandas, collections, numpy, scipy

Los archivos están a la izquierda del laboratorio, en Funciones y en Datos. Un programa los encuentra por su nombre, como en cualquier ordenador.

## Escribir una tabla de datos

Una lista en la que cada fila es un diccionario con los nombres de las columnas. En **Crear** se escribe casilla a casilla, o se pega una hoja de cálculo.

```python
ventas = [
    {"día": "lunes", "kilos": 3},
    {"día": "martes", "kilos": 5.5},
]
print(ventas[1]["kilos"])
print(sum(fila["kilos"] for fila in ventas))
print(max(ventas, key=lambda fila: fila["kilos"]))
```

```salida
5.5
8.5
{'día': 'martes', 'kilos': 5.5}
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

## Leer un CSV de Excel, con punto y coma

En español, Excel separa las columnas con `;` y los decimales con una coma. Lo primero se dice con `delimiter`. Lo segundo se cambia al convertir cada número.

```archivo gastos.csv
mes;total
enero;120,50
febrero;95,25
```

```python
import csv

with open("gastos.csv") as archivo:
    filas = list(csv.DictReader(archivo, delimiter=";"))
totales = [float(fila["total"].replace(",", ".")) for fila in filas]
print(totales, sum(totales))
```

```salida
[120.5, 95.25] 215.75
```

## Calcular la media, la mediana y cuánto varían

La mediana es la del medio: un dato muy raro no la mueve, y a la media sí.

```python
import statistics

sueldos = [1200, 1300, 1250, 1400, 9000]
print(statistics.mean(sueldos))
print(statistics.median(sueldos))
print(round(statistics.pstdev(sueldos)))
```

```salida
2830
1300
3086
```

## Ver cómo se reparten los datos: un histograma

Junta los datos en tramos del mismo ancho y cuenta cuántos caen en cada uno. `bins` dice cuántos tramos.

```python
import matplotlib.pyplot as plt

alturas = [158, 161, 163, 165, 166, 168, 169, 170, 171, 172, 174, 178, 185]
plt.hist(alturas, bins=6, edgecolor="white")
plt.xlabel("altura en centímetros")
plt.show()
```

![Seis barras, una por tramo de altura: las de en medio son las más altas](histograma-alturas.png)

## Agrupar por categoría y sumar

`defaultdict(int)` empieza cada grupo en 0, y así no hay que mirar si ya existía.

```python
from collections import defaultdict

gastos = [("comida", 12), ("bus", 3), ("comida", 8), ("bus", 3)]
total = defaultdict(int)
for que, cuanto in gastos:
    total[que] = total[que] + cuanto
print(dict(total))
```

```salida
{'comida': 20, 'bus': 6}
```

## Ajustar una recta a unos datos

`linregress` da cuánto sube, dónde empieza y cuánto suele equivocarse lo que sube. Es [ajustar_recta](algoritmo/ajustar_recta), con más respuestas. Dibuja siempre los puntos: una recta se puede ajustar a cualquier cosa.

```python
from scipy.stats import linregress

pisos = [1, 2, 3, 4, 5]
segundos = [4, 5, 9, 10, 12]
recta = linregress(pisos, segundos)
print(f"{recta.slope:.2f} segundos por piso, y {recta.intercept:.2f} de puertas")
print(f"por piso, lo normal es equivocarse en unos {recta.stderr:.2f}")
```

```salida
2.10 segundos por piso, y 1.70 de puertas
por piso, lo normal es equivocarse en unos 0.25
```

## Ajustar una curva que tú elijas

Se escribe la fórmula como una función: primero la `x`, y después lo que hay que averiguar. `p0` es por dónde empezar a buscar. Aquí, a qué temperatura empezó un café, y cuánto pierde.

```python
import numpy as np
from scipy.optimize import curve_fit


def cafe(minuto, empieza, pierde):
    return 20 + (empieza - 20) * np.exp(-pierde * minuto)


minutos = [0, 5, 10, 15, 20]
grados = [88, 63, 46, 35, 30]
mejores = curve_fit(cafe, minutos, grados, p0=[80, 0.1])[0]
print(mejores.round(3))
```

```salida
[88.365  0.097]
```

## Guardar resultados en un archivo

Con `"w"` se escribe desde cero, y con `"a"` se añade al final. El archivo aparece en el explorador, a la izquierda.

```python
with open("primos.txt", "w") as archivo:
    for n in criba(20):
        print(n, file=archivo)

print(open("primos.txt").read().split())
```

```salida
['2', '3', '5', '7', '11', '13', '17', '19']
```

## Guardar y recuperar un diccionario

JSON es un archivo de texto con la misma forma que las listas y los diccionarios.

```python
import json

with open("puntos.json", "w") as archivo:
    json.dump({"Ana": 7, "Luis": 5}, archivo)

with open("puntos.json") as archivo:
    puntos = json.load(archivo)
print(puntos["Ana"] + puntos["Luis"])
```

```salida
12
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

## Que un archivo no haga cosas al importarlo

Al importar un archivo se ejecuta entero. Lo que va dentro de `if __name__ == "__main__":` solo se hace al ejecutarlo a él, con su botón. Ahí se ponen las pruebas: en este ejemplo no salen.

```archivo saludos.py
def saludo(nombre):
    return f"Hola, {nombre}"


if __name__ == "__main__":
    print("Probando:", saludo("nadie"))
```

```python
from saludos import saludo

print(saludo("Ana"))
```

```salida
Hola, Ana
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
