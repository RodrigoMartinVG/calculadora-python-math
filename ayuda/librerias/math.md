# math

resumen: Raíces, senos, logaritmos y cuentas con enteros que no tienen un signo propio.
pesa: viene con Python
documentacion: https://docs.python.org/es/3/library/math.html

Python trae sumas, productos y potencias con un signo. Para lo demás está `math`. Casi todo en ella es una función que recibe uno o dos números y da otro.

## Cuándo usarla

- **Sí**, para una cuenta suelta: una raíz, un seno, un máximo común divisor.
- **Con una lista entera de números**, mejor [numpy](libreria/numpy): hace la cuenta con todos a la vez.
- **Si quieres el resultado exacto**, mejor [sympy](libreria/sympy): su raíz de 8 es `2*sqrt(2)`, y no un número con decimales.

## Para empezar

```python
import math

math.sqrt(2), math.pi
```

```salida
(1.4142135623730951, 3.141592653589793)
```

## Lo principal

### math.sqrt(x)

La raíz cuadrada, con decimales. De un número negativo no hay, y da un error.

```python
import math

math.sqrt(16), math.sqrt(10)
```

```salida
(4.0, 3.1622776601683795)
```

### math.isqrt(n)

La raíz cuadrada sin decimales, exacta con enteros de cualquier tamaño.

```python
import math

math.isqrt(30), math.isqrt(10**20)
```

```salida
(5, 10000000000)
```

### math.gcd(a, b)

El máximo común divisor. Admite más de dos números. Su pareja es `math.lcm`, el mínimo común múltiplo.

```python
import math

math.gcd(48, 18), math.gcd(48, 18, 9), math.lcm(4, 6)
```

```salida
(6, 3, 12)
```

### math.factorial(n)

El producto de todos los números desde 1 hasta n: de cuántas formas se ordenan n cosas.

```python
import math

math.factorial(5), math.factorial(20)
```

```salida
(120, 2432902008176640000)
```

### math.comb(n, k)

De cuántas formas se eligen k cosas entre n, sin que importe el orden. Si importa, `math.perm`.

```python
import math

math.comb(49, 6), math.perm(10, 3)
```

```salida
(13983816, 720)
```

### math.floor(x) y math.ceil(x)

El entero de debajo y el de encima. Con negativos, «debajo» es más lejos del cero.

```python
import math

math.floor(2.7), math.ceil(2.1), math.floor(-2.1), int(-2.1)
```

```salida
(2, 3, -3, -2)
```

### math.sin(x), math.cos(x) y math.tan(x)

Seno, coseno y tangente. El ángulo va en radianes: `math.radians` pasa de grados a radianes.

```python
import math

math.sin(math.radians(30)), math.cos(0)
```

```salida
(0.49999999999999994, 1.0)
```

### math.log(x, base)

A qué exponente hay que elevar la base para que dé x. Sin base, usa el número e.

```python
import math

math.log(8, 2), math.log2(1000), math.log(math.e)
```

```salida
(3.0, 9.965784284662087, 1.0)
```

### math.isclose(a, b)

Dice si dos números con decimales son casi iguales. Es la forma buena de compararlos.

```python
import math

0.1 + 0.2 == 0.3, math.isclose(0.1 + 0.2, 0.3)
```

```salida
(False, True)
```

## Tareas completas

### La distancia entre dos puntos

El teorema de Pitágoras. `math.dist` lo hace de una vez, con cualquier número de coordenadas.

```python
import math

a = (1, 2)
b = (4, 6)
a_mano = math.sqrt((b[0] - a[0]) ** 2 + (b[1] - a[1]) ** 2)
print(a_mano, math.dist(a, b))
```

```salida
5.0 5.0
```

### Cuánto tarda en doblarse un ahorro

Con un 3 % al año, después de n años hay `1.03**n` veces lo del principio. El logaritmo despeja la n.

```python
import math

interes = 0.03
anos = math.log(2) / math.log(1 + interes)
print(f"{anos:.1f} años")
print(f"Comprobación: {(1 + interes) ** anos:.3f}")
```

```salida
23.4 años
Comprobación: 2.000
```

### Simplificar una fracción

Se dividen los dos números por su máximo común divisor.

```python
import math

arriba, abajo = 84, 36
comun = math.gcd(arriba, abajo)
print(f"{arriba // comun}/{abajo // comun}")
```

```salida
7/3
```

## Dónde se tropieza

### Los ángulos no van en grados

`math.sin(90)` no es 1: son 90 radianes, unas catorce vueltas.

```python
import math

math.sin(90), math.sin(math.radians(90))
```

```salida
(0.8939966636005579, 1.0)
```

### El seno de π no da cero

π tiene infinitas cifras y `math.pi` guarda dieciséis. Lo que falta aparece en el resultado: un número con quince ceros delante.

```python
import math

math.sin(math.pi)
```

```salida
1.2246467991473532e-16
```

### La raíz de un número enorme pierde cifras

`math.sqrt` pasa el número a decimales, y ahí caben unas dieciséis cifras. Con enteros grandes hay que usar `math.isqrt`.

```python
import math

n = 10**17 + 1
int(math.sqrt(n * n)) == n, math.isqrt(n * n) == n
```

```salida
(False, True)
```

## Por dentro

Tres de sus funciones hacen lo mismo que algoritmos tuyos: `math.gcd`, [mcd](algoritmo/mcd); `math.isqrt`, [raiz](algoritmo/raiz), y `math.comb`, una casilla de [pascal](algoritmo/pascal).

```python
import math

print(mcd(48, 18), math.gcd(48, 18))
print(raiz(30), math.isqrt(30))
print(pascal(6)[5][2], math.comb(5, 2))
```

```salida
6 6
5 5
10 10
```

## Además

`math.exp`, `math.log10`, `math.hypot`, `math.degrees`, `math.atan2`, `math.prod`, `math.fsum`, `math.trunc`, `math.inf`, `math.nan`, `math.e`, `math.tau`.
