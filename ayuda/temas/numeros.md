# Números y cálculo exacto

resumen: Raíces, potencias, decimales y fracciones, sin sorpresas al redondear.
algoritmos: raiz, heron, potencia, multiplicar, a_base, cifras_binarias, evaluar, Fraccion
librerias: math, fractions, decimal, gmpy2

En Python un entero puede ser tan grande como quieras y siempre es exacto. Un número con decimales guarda unas dieciséis cifras, y de ahí vienen casi todas las sorpresas.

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

## Calcular un porcentaje

El 21 % de algo es multiplicarlo por 0,21. Subirlo un 21 % es multiplicarlo por 1,21, y bajarlo, por 0,79.

```python
precio = 80
print(f"{precio * 21 / 100:.2f}")
print(f"{precio * 1.21:.2f}")
print(f"{15 / 60:.0%}")
```

```salida
16.80
96.80
25%
```

## Quitar el signo: el valor absoluto

`abs` da lo lejos que está un número del 0. Con una resta, lo lejos que están dos números, sin mirar cuál es mayor.

```python
print(abs(-3), abs(3))
print(abs(12 - 20))
```

```salida
3 3
8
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

## Elegir con qué hacer una raíz cuadrada

Hay tres, y no dan lo mismo. `math.sqrt` da decimales. `math.isqrt` y tu `raiz` dan el entero de debajo, exacto. Para dejarla escrita sin calcular está `sympy`.

```python
import math

print(math.sqrt(30))
print(math.isqrt(30), raiz(30))
print(30**0.5)
```

```salida
5.477225575051661
5 5
5.477225575051661
```

## Separar las cifras de un número

El resto de dividir entre 10 es la última cifra, y la división entera quita esa cifra.

```python
n = 4071
cifras = []
while n > 0:
    cifras.append(n % 10)
    n = n // 10
print(cifras[::-1])
print([int(cifra) for cifra in str(4071)])
```

```salida
[4, 0, 7, 1]
[4, 0, 7, 1]
```

## Pasar un número a otra base, y volver

`int` con dos datos lee un texto escrito en esa base.

```python
print(a_base(13, 2), a_base(255, 16))
print(int("1101", 2), int("FF", 16))
print(f"{13:b} {255:x}")
```

```salida
1101 FF
13 255
1101 ff
```

## Saber en qué cifra acaba una potencia enorme

`pow` con tres datos da el resto sin llegar a calcular la potencia, que aquí tendría 477 cifras.

```python
print(pow(3, 1000, 10))
print(3**1000 % 10)
```

```salida
1
1
```

## Redondear hacia arriba o hacia abajo

`//` da el entero de debajo. Para el de encima está `math.ceil`. `round` va al más cercano, y si está justo en medio, al par.

```python
import math

print(17 // 5, math.ceil(17 / 5), round(17 / 5))
print(round(2.5), round(3.5))
```

```salida
3 4 3
2 4
```

## Hacer cuentas con números complejos

Se escriben con `j`, pegada al número. El módulo es la distancia al cero, y el argumento, el ángulo, en radianes.

```python
import cmath
import math

z = 3 + 4j
print(z * (1 - 2j))
print("módulo", abs(z))
print("argumento", cmath.phase(z), "o", math.degrees(cmath.phase(z)), "grados")
print("partes", z.real, z.imag, "y su conjugado", z.conjugate())
```

```salida
(11-2j)
módulo 5.0
argumento 0.9272952180016122 o 53.13010235415598 grados
partes 3.0 4.0 y su conjugado (3-4j)
```
