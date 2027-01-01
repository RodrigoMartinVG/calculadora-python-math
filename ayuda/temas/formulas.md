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
