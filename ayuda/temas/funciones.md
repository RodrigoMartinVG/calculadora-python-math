# Funciones y gráficas

resumen: Dibujar una función, ver dónde vale cero, cuánto sube y qué área encierra.
algoritmos: biseccion, newton, derivada, trapecio, punto_medio, simpson, Polinomio, dividir
librerias: matplotlib, sympy, scipy, math

Aquí están también las formas cortas de hacer lo que todavía no tiene su algoritmo, con el código a la vista. En **Crear**, dentro del laboratorio, se escribe la fórmula y sale la curva.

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

![La parábola x al cuadrado menos 4, que corta la línea del cero en menos 2 y en 2](corte.png)

## Hacer una tabla de valores

Los mismos números con los que se dibuja la curva.

```python
def f(x):
    return x**2 - 3


for x in range(-3, 4):
    print(f"{x:>3} {f(x):>4}")
```

```salida
 -3    6
 -2    1
 -1   -2
  0   -3
  1   -2
  2    1
  3    6
```

## Guardar un polinomio en una lista

Se guardan sus números, del de la potencia mayor al que va suelto. `evaluar` da lo que vale en un punto.

```python
# Polinomio: x**2 - 3*x + 2
p = [1, -3, 2]
print(evaluar(p, 5))
print([x for x in range(-10, 11) if evaluar(p, x) == 0])
```

```salida
12
[1, 2]
```

## Ver dónde vale cero

Si en un extremo es negativa y en el otro positiva, en medio pasa por 0. Se parte por la mitad y se sigue por el lado donde cambia de signo.

```python
def f(x):
    return x**2 - 3


izq, der = 0, 5
while der - izq > 0.000001:
    medio = (izq + der) / 2
    if f(izq) * f(medio) <= 0:
        der = medio
    else:
        izq = medio
print(round(izq, 5))
```

```salida
1.73205
```

## Encontrar las raíces de un polinomio

Son los números en los que vale 0. Se da la lista de sus coeficientes, desde la potencia más alta: aquí, x² − 3x + 2. `sympy` las da exactas y dice cuántas veces sale cada una. `numpy` las da con decimales, y siempre puede: también las de x² + 1, que nunca vale 0 con números normales y las tiene complejas.

```python
import numpy as np
from sympy import Poly, roots, symbols

p = [1, -3, 2]
x = symbols("x")
print(roots(Poly(p, x)))
print(np.roots(p))
print(np.roots([1, 0, 1]))
```

```salida
{2: 1, 1: 1}
[2. 1.]
[-0.+1.j  0.-1.j]
```

## Medir la pendiente en un punto

Cuánto sube entre dos puntos muy juntos, dividido entre lo que se avanza.

```python
def f(x):
    return x**2 - 3


h = 0.001
print(round((f(2 + h) - f(2 - h)) / (2 * h), 6))
```

```salida
4.0
```

## Medir el área debajo de una curva

Se rellena de rectángulos muy finos y se suman. Cuantos más, mejor sale.

```python
def f(x):
    return x**2


partes = 1000
ancho = 3 / partes
print(round(sum(f((k + 0.5) * ancho) * ancho for k in range(partes)), 4))
```

```salida
9.0
```

## Buscar el punto más alto

Se prueban muchos valores y `max` se queda con el mejor. `key` dice qué se compara.

```python
def altura(t):
    return 20 * t - 5 * t**2


momentos = [k / 100 for k in range(0, 401)]
mejor = max(momentos, key=altura)
print(mejor, altura(mejor))
```

```salida
2.0 20.0
```

## Despejar una ecuación con letras

`sympy` da el resultado exacto, y todos los que haya.

```python
from sympy import solve, symbols

x = symbols("x")
print(solve(x**2 - 3, x))
```

```salida
[-sqrt(3), sqrt(3)]
```
