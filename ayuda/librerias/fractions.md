# fractions

resumen: Fracciones exactas, que se suman y se comparan sin perder nada.
pesa: viene con Python
documentacion: https://docs.python.org/es/3/library/fractions.html

Para Python, `1/3` es 0.3333333333333333: se corta. Una `Fraction` guarda los dos números, el de arriba y el de abajo, y así un tercio es un tercio.

## Cuándo usarla

- **Sí**, cuando el resultado tiene que ser exacto: repartos, probabilidades, ecuaciones con enteros.
- **Para dinero**, mejor [decimal](libreria/decimal): se escribe y se redondea como en papel.
- **Con miles de cuentas seguidas**, no: los números de arriba y de abajo crecen y todo se vuelve lento.

## Para empezar

```python
from fractions import Fraction

Fraction(1, 3) + Fraction(1, 6)
```

```salida
Fraction(1, 2)
```

## Lo principal

### Fraction(arriba, abajo)

Crea una fracción y la simplifica sola. Con `print` se lee mejor.

```python
from fractions import Fraction

f = Fraction(18, 48)
print(f)
f
```

```salida
3/8
Fraction(3, 8)
```

### Fraction("0.75")

Desde un texto. También lee `"3/4"`.

```python
from fractions import Fraction

Fraction("0.75"), Fraction("3/4") == Fraction("0.75")
```

```salida
(Fraction(3, 4), True)
```

### +, −, *, / y **

Las cuentas de siempre. Con enteros se pueden mezclar.

```python
from fractions import Fraction

medio = Fraction(1, 2)
print(medio * 3, medio / 5, medio**3, 1 - medio)
```

```salida
3/2 1/10 1/8 1/2
```

### f.numerator y f.denominator

El número de arriba y el de abajo, ya simplificados.

```python
from fractions import Fraction

f = Fraction(10, 4)
f.numerator, f.denominator
```

```salida
(5, 2)
```

### float(f)

El número con decimales, para enseñarlo o dibujarlo.

```python
from fractions import Fraction

float(Fraction(2, 3))
```

```salida
0.6666666666666666
```

### f.limit_denominator(tope)

La fracción más cercana que no pase de ese número abajo. Sirve para reconocer un decimal.

```python
from fractions import Fraction

print(Fraction(0.3333).limit_denominator(100))
print(Fraction(3.14159265).limit_denominator(1000))
```

```salida
1/3
355/113
```

## Tareas completas

### La suma de 1/2 + 1/4 + 1/8…

Cada vez falta la mitad para llegar a 1. Con fracciones se ve exactamente cuánto falta.

```python
from fractions import Fraction

suma = Fraction(0)
for k in range(1, 6):
    suma = suma + Fraction(1, 2**k)
    print(suma, "faltan", 1 - suma)
```

```salida
1/2 faltan 1/2
3/4 faltan 1/4
7/8 faltan 1/8
15/16 faltan 1/16
31/32 faltan 1/32
```

### La probabilidad de sacar al menos un seis

Con cuatro tiradas, lo contrario es no sacar ninguno: cinco de cada seis, cuatro veces seguidas.

```python
from fractions import Fraction

ninguno = Fraction(5, 6) ** 4
print(1 - ninguno, "=", f"{float(1 - ninguno):.1%}")
```

```salida
671/1296 = 51.8%
```

## Dónde se tropieza

### Crearla desde un número con decimales

0.1 ya llega con su error, y la fracción lo copia entero. Se escribe entre comillas.

```python
from fractions import Fraction

print(Fraction(0.1))
print(Fraction("0.1"))
```

```salida
3602879701896397/36028797018963968
1/10
```

### Mezclarla con decimales

Al juntarla con un número con decimales, el resultado deja de ser exacto.

```python
from fractions import Fraction

Fraction(1, 3) + 1, Fraction(1, 3) + 1.0
```

```salida
(Fraction(4, 3), 1.3333333333333333)
```

## Por dentro

Para simplificar divide los dos números por su máximo común divisor: el [mcd](algoritmo/mcd) de tu primera ficha.

```python
from fractions import Fraction

arriba, abajo = 18, 48
comun = mcd(arriba, abajo)
print(arriba // comun, abajo // comun, Fraction(arriba, abajo))
```

```salida
3 8 3/8
```

## Además

`f.as_integer_ratio()`, `Fraction.from_float()`, `Fraction.from_decimal()`, `round(f)`, `math.floor(f)`.
