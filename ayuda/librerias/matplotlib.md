# matplotlib

resumen: Gráficas de funciones, de datos y de casillas. Salen debajo del bloque.
pesa: 13 MB
documentacion: https://matplotlib.org/stable/
corto: plt

Dibuja a partir de listas: una con las posiciones hacia la derecha y otra con las alturas. Cada orden añade algo a la gráfica, y `plt.show()` la enseña. Por costumbre se importa como `plt`.

## Cuándo usarla

- **Sí**, para ver una función, comparar datos o contar cuántas veces sale cada valor.
- **Para una mirada rápida**, basta elegir el nombre en la memoria: el laboratorio ya dibuja listas y matrices.
- **Para dibujar una red de puntos**, mejor [networkx](libreria/networkx), que la dibuja con esta misma librería.

## Para empezar

```python
import matplotlib.pyplot as plt

xs = [k / 10 for k in range(-30, 31)]
plt.plot(xs, [x**2 - 3 for x in xs])
plt.grid()
plt.show()
```

![Una parábola que baja hasta menos 3 y vuelve a subir, sobre una cuadrícula](parabola.png)

## Lo principal

### plt.plot(xs, ys)

Une los puntos con una línea. Con `"o"` los deja sueltos. Con una sola lista, las posiciones son 0, 1, 2…

```python
import matplotlib.pyplot as plt

plt.plot([3, 1, 4, 1, 5], "o")
plt.show()
```

![Cinco puntos sueltos a las alturas 3, 1, 4, 1 y 5](puntos.png)

### plt.bar(xs, alturas)

Barras. Las posiciones también pueden ser palabras.

```python
import matplotlib.pyplot as plt

plt.bar(["lun", "mar", "mié"], [12, 7, 15])
plt.show()
```

![Tres barras: lunes 12, martes 7 y miércoles 15](barras.png)

### plt.hist(datos, bins)

Reparte los datos en tramos y cuenta cuántos caen en cada uno. `bins` es cuántos tramos.

```python
import random

import matplotlib.pyplot as plt

random.seed(1)
sumas = [sum(random.randint(1, 6) for dado in range(3)) for tirada in range(5000)]
plt.hist(sumas, bins=range(3, 20))
plt.show()
```

![Barras más altas en el centro, alrededor de 10 y 11, y muy bajas en los extremos](histograma.png)

### plt.scatter(xs, ys)

Un punto por pareja. Para ver si dos cosas van juntas.

```python
import matplotlib.pyplot as plt

plt.scatter([1, 2, 3, 4, 5], [52, 55, 61, 60, 68])
plt.xlabel("horas de estudio")
plt.ylabel("nota")
plt.show()
```

![Cinco puntos que casi siempre suben hacia la derecha: a más horas, más nota](dispersion.png)

### plt.imshow(matriz)

Cada casilla de una matriz, de un color.

```python
import matplotlib.pyplot as plt

plt.imshow([[i * j % 7 for j in range(7)] for i in range(7)])
plt.colorbar()
plt.show()
```

![Una cuadrícula de 7 por 7 con un color según el valor de cada casilla](casillas.png)

### plt.title, plt.xlabel y plt.legend

El título, el nombre de cada eje y qué es cada línea. `legend` usa el `label` de cada una.

```python
import matplotlib.pyplot as plt

xs = range(1, 21)
plt.plot(xs, [n * n for n in xs], label="n²")
plt.plot(xs, [n**3 / 10 for n in xs], label="n³ / 10")
plt.title("Cuál crece más")
plt.legend()
plt.show()
```

![Dos curvas con su nombre: la de n al cubo empieza por debajo y acaba muy por encima](leyenda.png)

### plt.subplots(filas, columnas)

Varias gráficas en una sola imagen. A partir de ahí se dibuja en cada hueco.

```python
import matplotlib.pyplot as plt

figura, (izq, der) = plt.subplots(1, 2, figsize=(8, 3))
izq.plot([1, 4, 9, 16])
izq.set_title("Una línea")
der.bar([1, 2, 3, 4], [1, 4, 9, 16])
der.set_title("Barras")
plt.show()
```

![Dos gráficas, una al lado de la otra: los mismos números con una línea y con barras](dos-huecos.png)

## Tareas completas

### Ver dónde se cortan dos funciones

Se dibujan las dos en el mismo intervalo. Se cruzan donde valen lo mismo.

```python
import matplotlib.pyplot as plt

xs = [k / 20 for k in range(0, 61)]
plt.plot(xs, [x**2 for x in xs], label="x²")
plt.plot(xs, [2 * x + 1 for x in xs], label="2x + 1")
plt.axvline(1 + 2**0.5, color="gray", linestyle="--")
plt.legend()
plt.grid()
plt.show()
```

![Una parábola y una recta que se cruzan donde está la línea discontinua, cerca de 2,4](cruce.png)

### Cuántos divisores tiene cada número

Los primos son las barras más bajas, las de 2.

```python
import matplotlib.pyplot as plt

numeros = range(1, 41)
plt.bar(numeros, [len(divisores(n)) for n in numeros])
plt.xlabel("número")
plt.ylabel("divisores")
plt.show()
```

![Una barra por número, del 1 al 40. La más alta es la del 36, con 9](divisores.png)

### El Juego de la vida, paso a paso

Un planeador en cuatro momentos.

```python
import matplotlib.pyplot as plt

tablero = [[0] * 8 for fila in range(8)]
for i, j in [(0, 1), (1, 2), (2, 0), (2, 1), (2, 2)]:
    tablero[i][j] = 1

figura, huecos = plt.subplots(1, 4, figsize=(10, 3))
for paso, hueco in enumerate(huecos):
    hueco.imshow(tablero, cmap="Blues")
    hueco.set_title(f"Paso {paso * 4}")
    for vez in range(4):
        tablero = vida(tablero)
plt.show()
```

![Cuatro tableros. El planeador baja una casilla en diagonal en cada uno](planeador.png)

## Dónde se tropieza

### La curva sale a picos

Solo une los puntos que le das. Con pocos se ven las rectas: pide más.

```python
import math

import matplotlib.pyplot as plt

pocos = range(0, 11)
muchos = [k / 20 for k in range(0, 201)]
plt.plot(pocos, [math.sin(x) for x in pocos], label="11 puntos")
plt.plot(muchos, [math.sin(x) for x in muchos], label="201 puntos")
plt.legend()
plt.show()
```

![El mismo seno dos veces: con 11 puntos, a picos; con 201, redondeado](picos.png)

### Dos gráficas salen una encima de otra

Mientras no llegue `plt.show()`, todo va al mismo dibujo. Va uno al final de cada gráfica.

```python
import matplotlib.pyplot as plt

plt.plot([1, 2, 3])
plt.show()
plt.plot([3, 2, 1])
plt.show()
```

![Una línea que sube](sube.png)

![Una línea que baja](baja.png)

## Por dentro

Para pasar de un número a un punto de la imagen hace una regla de tres: el menor va a un borde y el mayor, al otro. Es lo mismo que hacen los dibujos de esta web.

```python
def lugar(valor, menor, mayor, ancho):
    return (valor - menor) / (mayor - menor) * ancho


[lugar(v, 10, 30, 400) for v in [10, 15, 30]]
```

```salida
[0.0, 100.0, 400.0]
```

## Además

`plt.axhline`, `plt.fill_between`, `plt.contour`, `plt.pie`, `plt.boxplot`, `plt.errorbar`, `plt.xlim`, `plt.xscale("log")`, `plt.xticks`, `plt.annotate`, `plt.style.use`, `plt.savefig`.
