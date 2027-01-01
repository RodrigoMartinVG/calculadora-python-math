# statistics

resumen: Media, mediana y cuánto varían unos datos.
pesa: viene con Python
documentacion: https://docs.python.org/es/3/library/statistics.html

Resume una lista de números en uno o dos: cuál es el centro y cuánto se alejan de él.

## Cuándo usarla

- **Sí**, con listas normales, de hasta unos miles de números. No hay que descargar nada, y con `Fraction` y `Decimal` da el resultado exacto.
- **Con cientos de miles de números**, mejor [numpy](libreria/numpy): hace lo mismo mucho más rápido.
- **Con tablas de varias columnas**, mejor [pandas](libreria/pandas), que además agrupa.

## Para empezar

```python
import statistics

notas = [7, 5, 8, 6, 9, 7]
statistics.mean(notas), statistics.median(notas)
```

```salida
(7, 7.0)
```

## Lo principal

### mean(datos)

La media: se suman todos y se divide entre cuántos hay.

```python
import statistics

statistics.mean([2, 4, 9]), statistics.mean([1, 2])
```

```salida
(5, 1.5)
```

### median(datos)

El del medio, una vez ordenados. Si son pares, la mitad entre los dos del centro.

```python
import statistics

statistics.median([9, 2, 4]), statistics.median([9, 2, 4, 5])
```

```salida
(4, 4.5)
```

### mode(datos)

El que más se repite. Sirve también con palabras.

```python
import statistics

statistics.mode(["azul", "rojo", "azul", "verde"])
```

```salida
'azul'
```

### multimode(datos)

Todos los que empatan en el primer puesto.

```python
import statistics

statistics.multimode([1, 1, 2, 2, 3])
```

```salida
[1, 2]
```

### stdev(datos)

La desviación típica: cuánto se alejan de la media, más o menos. Cuanto mayor, más dispersos.

```python
import statistics

juntos, separados = [9, 10, 11], [0, 10, 20]
statistics.stdev(juntos), statistics.stdev(separados)
```

```salida
(1.0, 10.0)
```

### quantiles(datos, n=4)

Los puntos que parten los datos en grupos igual de grandes. Con 4, en cuartos.

```python
import statistics

statistics.quantiles(range(1, 12), n=4)
```

```salida
[3.0, 6.0, 9.0]
```

### correlation(x, y)

Si dos cosas suben a la vez, se acerca a 1. Si una sube cuando la otra baja, a −1. Cerca de 0, no van juntas en línea recta.

```python
import statistics

horas = [1, 2, 3, 4, 5]
notas = [4, 5, 7, 8, 9]
round(statistics.correlation(horas, notas), 3)
```

```salida
0.991
```

### linear_regression(x, y)

La recta que mejor pasa entre los puntos.

```python
import statistics

recta = statistics.linear_regression([1, 2, 3, 4], [3, 5, 7, 9])
recta.slope, recta.intercept
```

```salida
(2.0, 1.0)
```

## Tareas completas

### Encontrar los datos raros

Una regla sencilla: mirar los que están a más de dos desviaciones de la media.

```python
import statistics

pulso = [62, 65, 61, 64, 66, 63, 118, 62]
media, desvio = statistics.mean(pulso), statistics.stdev(pulso)
print(f"media {media:.1f}, desviación {desvio:.1f}")
print([p for p in pulso if abs(p - media) > 2 * desvio])
```

```salida
media 70.1, desviación 19.4
[118]
```

### Adivinar el siguiente valor

Con la recta de los días anteriores se calcula el que viene. Vale si la cosa sigue igual.

```python
import statistics

dias = [1, 2, 3, 4, 5]
visitas = [12, 15, 19, 22, 24]
recta = statistics.linear_regression(dias, visitas)
print("Cada día suben", round(recta.slope, 1))
print("El día 6:", round(recta.slope * 6 + recta.intercept, 1))
```

```salida
Cada día suben 3.1
El día 6: 27.7
```

### Qué parte de la gente mide más de 1,85

Si las alturas se reparten en forma de campana, basta con la media y la desviación.

```python
from statistics import NormalDist

alturas = NormalDist(mu=175, sigma=7)
print(f"{1 - alturas.cdf(185):.1%}")
print("El 10 % más alto pasa de", round(alturas.inv_cdf(0.9)), "cm")
```

```salida
7.7%
El 10 % más alto pasa de 184 cm
```

## Dónde se tropieza

### Fiarse de la media con un valor enorme

Un solo sueldo muy alto mueve la media, y la mediana no se entera.

```python
import statistics

sueldos = [1200, 1300, 1250, 1400, 30000]
statistics.mean(sueldos), statistics.median(sueldos)
```

```salida
(7030, 1300)
```

### stdev o pstdev

Con unos pocos datos de muchos posibles, `stdev`. Si están todos los que hay, `pstdev`.

```python
import statistics

datos = [2, 4, 4, 4, 5, 5, 7, 9]
round(statistics.stdev(datos), 3), statistics.pstdev(datos)
```

```salida
(2.138, 2.0)
```

### Una lista vacía

No hay media de nada, y falla. Conviene mirarlo antes.

```python
import statistics

try:
    statistics.mean([])
except statistics.StatisticsError as error:
    print(error)
```

```salida
mean requires at least one data point
```

## Por dentro

La mediana ordena los datos y mira el del centro. Con tu [insercion](algoritmo/insercion) sale igual, y con [quickselect](algoritmo/quickselect), sin ordenarlos del todo.

```python
import statistics

datos = [9, 2, 4, 7, 5]
ordenados = insercion(datos)
print(ordenados, ordenados[len(datos) // 2], statistics.median(datos))
print(quickselect(datos, len(datos) // 2))
```

```salida
[2, 4, 5, 7, 9] 5 5
5
```

## Además

`fmean()`, `geometric_mean()`, `harmonic_mean()`, `median_low()`, `median_high()`, `variance()`, `pvariance()`, `covariance()`, `kde()`.
