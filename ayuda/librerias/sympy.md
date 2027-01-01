# sympy

resumen: Fórmulas con letras y resultados exactos: resolver, simplificar, derivar.
pesa: 5 MB
documentacion: https://docs.sympy.org/latest/

Calcula como en un papel. Una letra es una letra, sin valor, y el resultado puede ser otra fórmula. La raíz de 8 no es 2.828…: es `2*sqrt(2)`.

## Cuándo usarla

- **Sí**, para despejar, simplificar, derivar, integrar y para matrices con fracciones exactas.
- **Para un número y nada más**, mejor [math](libreria/math): es más corto y mucho más rápido.
- **Con muchos datos**, mejor [numpy](libreria/numpy).

## Para empezar

```python
from sympy import solve, symbols

x = symbols("x")
solve(x**2 - 5 * x + 6, x)
```

```salida
[2, 3]
```

## Lo principal

### symbols("x y")

Crea las letras. Hay que hacerlo antes de usarlas en una fórmula.

```python
from sympy import symbols

x, y = symbols("x y")
(x + y) + (x - y)
```

```salida
2*x
```

### solve(formula, x)

Los valores de x que hacen que la fórmula valga 0.

```python
from sympy import solve, symbols

x = symbols("x")
print(solve(2 * x - 6, x))
print(solve(x**2 - 2, x))
```

```salida
[3]
[-sqrt(2), sqrt(2)]
```

### expand y factor

`expand` quita los paréntesis y `factor` los pone.

```python
from sympy import expand, factor, symbols

x = symbols("x")
print(expand((x + 1) ** 3))
print(factor(x**2 - 9))
```

```salida
x**3 + 3*x**2 + 3*x + 1
(x - 3)*(x + 3)
```

### simplify(formula)

La deja más corta, si sabe cómo.

```python
from sympy import cos, simplify, sin, symbols

x = symbols("x")
simplify(sin(x) ** 2 + cos(x) ** 2)
```

```salida
1
```

### diff e integrate

La derivada y la integral. Con `(x, 0, 2)`, el área entre 0 y 2.

```python
from sympy import diff, integrate, symbols

x = symbols("x")
print(diff(x**3, x))
print(integrate(x**2, x))
print(integrate(x**2, (x, 0, 2)))
```

```salida
3*x**2
x**3/3
8/3
```

### formula.subs(x, valor)

Pone un número en el lugar de la letra.

```python
from sympy import symbols

x = symbols("x")
f = x**2 - 3
f.subs(x, 5)
```

```salida
22
```

### Matrix(filas)

Una matriz con números exactos: determinante, inversa, rango y forma escalonada.

```python
from sympy import Matrix

A = Matrix([[2, 1], [1, 3]])
print(A.det())
print(A.inv())
```

```salida
5
Matrix([[3/5, -1/5], [-1/5, 2/5]])
```

### factorint(n) y isprime(n)

Los factores primos, como un diccionario de primo y cuántas veces. Y si un número es primo.

```python
from sympy import factorint, isprime

print(factorint(360))
print(isprime(2**61 - 1))
```

```salida
{2: 3, 3: 2, 5: 1}
True
```

### N(formula, cifras)

El número con decimales, con las cifras que quieras.

```python
from sympy import N, pi, sqrt

print(N(sqrt(2)))
print(N(pi, 40))
```

```salida
1.41421356237310
3.141592653589793238462643383279502884197
```

## Tareas completas

### Resolver un sistema de ecuaciones

2x + y = 5 y x + 3y = 10. `Eq` escribe una igualdad con sus dos lados.

```python
from sympy import Eq, solve, symbols

x, y = symbols("x y")
solve([Eq(2 * x + y, 5), Eq(x + 3 * y, 10)], [x, y])
```

```salida
{x: 1, y: 3}
```

### Buscar el punto más alto

Una pelota sube y baja según `20*t - 5*t**2`. Arriba del todo ni sube ni baja: la derivada vale 0.

```python
from sympy import diff, solve, symbols

t = symbols("t")
altura = 20 * t - 5 * t**2
momento = solve(diff(altura, t), t)[0]
print("A los", momento, "segundos está a", altura.subs(t, momento), "metros")
```

```salida
A los 2 segundos está a 20 metros
```

### Encontrar la fórmula de una suma

1 + 2 + … + n. `summation` la busca y `factor` la deja como en los libros.

```python
from sympy import factor, summation, symbols

k, n = symbols("k n")
formula = factor(summation(k, (k, 1, n)))
print(formula)
print(formula.subs(n, 100), sum(range(1, 101)))
```

```salida
n*(n + 1)/2
5050 5050
```

## Dónde se tropieza

### 1/3 se calcula antes de llegar

Python divide primero y a sympy le llega un número cortado. Se escribe con `Rational`.

```python
from sympy import Rational, symbols

x = symbols("x")
print(x + 1 / 3)
print(x + Rational(1, 3))
```

```salida
x + 0.333333333333333
x + 1/3
```

### La raíz y el seno son los suyos

Los de `math` solo entienden números, y con una letra dan un error. Se importan de sympy.

```python
from sympy import sqrt, symbols

x = symbols("x")
print(sqrt(8), sqrt(x**2 + 1))
```

```salida
2*sqrt(2) sqrt(x**2 + 1)
```

### Con == no se pregunta si dos fórmulas valen lo mismo

Pregunta si están escritas igual. Para lo otro, se restan y se simplifica: si da 0, valen lo mismo.

```python
from sympy import simplify, symbols

x = symbols("x")
print((x + 1) ** 2 == x**2 + 2 * x + 1)
print(simplify((x + 1) ** 2 - (x**2 + 2 * x + 1)))
```

```salida
False
0
```

## Por dentro

`factorint` empieza como tu [factorizar](algoritmo/factorizar), probando divisores pequeños. Si con eso no basta, cambia a métodos que llegan mucho más lejos.

```python
from sympy import factorint

print(factorizar(360))
print(factorint(360))
print(factorint(1000003 * 1000033))
```

```salida
[2, 2, 2, 3, 3, 5]
{2: 3, 3: 2, 5: 1}
{1000003: 1, 1000033: 1}
```

## Además

`limit`, `series`, `together`, `apart`, `nsolve`, `dsolve`, `lambdify`, `latex`, `plot`, `Poly`, `gcd`, `divisors`, `primerange`, `binomial`, `Matrix.rref`, `Matrix.eigenvals`.
