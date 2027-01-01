# Fórmulas con letras

resumen: Calcular una cuenta escrita en un texto, y derivar o acortar una fórmula sin darle un valor a la x.
algoritmos: calcular, operar, leer_formula, Operacion, Suma, Producto, derivar, simplificar
librerias: sympy

Aquí la x no vale nada: es una letra. Con una función de Python, `f(3)` da un número. Con una fórmula guardada, se puede mirar cada parte, derivarla y volver a escribirla.

Para lo que escribes tú, `sympy` sabe mucho más. Cada una de las de la librería cabe en veinte líneas, y se lee entera.

## Calcular una cuenta que está en un texto

Con espacios entre cada cosa, también en los paréntesis.

```python
cuenta = "2 + 3 * ( 7 - 4 )"
calcular(cuenta)
```

```salida
11.0
```

## Guardar una fórmula

`leer_formula` la convierte en partes, unas dentro de otras. Al escribirla, pone todos los paréntesis.

```python
formula = leer_formula("2 * x + 3")
print(formula)
print(formula.signo, formula.a, formula.b)
```

```salida
( ( 2 * x ) + 3 )
+ ( 2 * x ) 3
```

## Saber lo que vale con un número

Se cambia la letra por el número, y se calcula.

```python
formula = leer_formula("x * x + 3 * x")
for x in range(4):
    print(x, calcular(str(formula).replace("x", str(x))))
```

```salida
0 0.0
1 4.0
2 10.0
3 18.0
```

## Derivar una fórmula

`derivar` aplica las reglas y no acorta nada. De eso se encarga `simplificar`.

```python
formula = leer_formula("x * x + 3 * x")
larga = derivar(formula, "x")
print(larga)
print(simplificar(larga))
```

```salida
( ( ( 1 * x ) + ( x * 1 ) ) + ( ( 0 * x ) + ( 3 * 1 ) ) )
( ( x + x ) + 3 )
```

## Buscar dónde deja de subir

Donde la derivada vale 0. Aquí, la altura de una pelota, y el momento en que empieza a caer.

```python
altura = leer_formula("20 * t + -5 * t * t")
cambio = simplificar(derivar(altura, "t"))


def velocidad(t):
    return calcular(str(cambio).replace("t", str(t)))


round(biseccion(velocidad, 0, 4), 6)
```

```salida
2.0
```

## Integrar una fórmula

Sin límites da la fórmula de la que esta es la derivada. Con ellos, el área entre dos puntos. Se comprueba derivando el resultado: se vuelve al principio.

```python
from sympy import diff, integrate, symbols

x = symbols("x")
f = x**2
F = integrate(f, x)
print(F)
print(integrate(f, (x, 0, 2)))
print(diff(F, x) == f)
```

```salida
x**3/3
8/3
True
```

## Calcular un límite

A qué se acerca una fórmula cuando la letra se acerca a un valor. Por los dos lados puede no ser lo mismo: se dice con `"+"`, desde los mayores, o `"-"`, desde los menores. Si no se dice, `sympy` mira solo desde los mayores: del límite de 1/x en 0 contesta que es infinito, y en realidad no existe.

```python
from sympy import limit, oo, sin, symbols

x = symbols("x")
print(limit(sin(x) / x, x, 0))
print(limit((1 + 1 / x) ** x, x, oo))
print(limit(1 / x, x, 0, "+"), limit(1 / x, x, 0, "-"))
print(limit(1 / x, x, 0))
```

```salida
1
E
oo -oo
oo
```

## Lo mismo, con `sympy`

Conoce también potencias, raíces y senos. La primera vez se descarga, y tarda un poco.

```python
import sympy

x = sympy.Symbol("x")
formula = (x + 1) ** 2
print(sympy.diff(formula, x))
print(sympy.expand(formula))
print(formula.subs(x, 3))
```

```salida
2*x + 2
x**2 + 2*x + 1
16
```
