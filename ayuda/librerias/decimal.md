# decimal

resumen: Decimales exactos, con las cifras que quieras. Para dinero.
pesa: viene con Python
documentacion: https://docs.python.org/es/3/library/decimal.html

El ordenador guarda los números en base 2, y ahí 0.1 no se puede escribir entero, igual que un tercio no cabe en 0.333. Un `Decimal` se guarda en base 10, como se escribe a mano.

## Cuándo usarla

- **Sí**, para dinero, facturas y medidas en las que cada cifra cuenta.
- **Para tercios, séptimos y repartos exactos**, mejor [fractions](libreria/fractions): en base 10 un tercio tampoco cabe.
- **Para cuentas de ciencia o dibujos**, no hace falta: los decimales de siempre aciertan en unas quince cifras y van varias veces más rápido.

## Para empezar

```python
from decimal import Decimal

Decimal("0.1") + Decimal("0.2"), 0.1 + 0.2
```

```salida
(Decimal('0.3'), 0.30000000000000004)
```

## Lo principal

### Decimal("2.50")

Se crea desde un texto, y recuerda las cifras que se escribieron.

```python
from decimal import Decimal

precio = Decimal("2.50")
print(precio, precio * 3)
```

```salida
2.50 7.50
```

### n.quantize(modelo)

Redondea dejando tantas cifras como el modelo.

```python
from decimal import Decimal

centimos = Decimal("0.01")
Decimal("3.14159").quantize(centimos), Decimal("2").quantize(centimos)
```

```salida
(Decimal('3.14'), Decimal('2.00'))
```

### ROUND_HALF_UP

Cómo se redondea lo que queda justo en medio. Así, hacia arriba, como en la escuela.

```python
from decimal import ROUND_HALF_UP, Decimal

mitad = Decimal("2.5")
unidad = Decimal("1")
mitad.quantize(unidad), mitad.quantize(unidad, rounding=ROUND_HALF_UP)
```

```salida
(Decimal('2'), Decimal('3'))
```

### getcontext().prec

Con cuántas cifras se calcula. De entrada, veintiocho.

```python
from decimal import Decimal, getcontext

getcontext().prec = 50
print(Decimal(2).sqrt())
getcontext().prec = 28
```

```salida
1.4142135623730950488016887242096980785696718753769
```

### localcontext()

Cambia las cifras solo dentro del `with`. Al salir vuelve a como estaba.

```python
from decimal import Decimal, localcontext

with localcontext() as contexto:
    contexto.prec = 5
    print(Decimal(1) / 7)
print(Decimal(1) / 7)
```

```salida
0.14286
0.1428571428571428571428571429
```

### n.normalize()

Quita los ceros que sobran al final.

```python
from decimal import Decimal

Decimal("2.500").normalize(), Decimal("0.100").normalize()
```

```salida
(Decimal('2.5'), Decimal('0.1'))
```

## Tareas completas

### El total de una compra con su impuesto

Se redondea una vez, al final, y hacia arriba en la mitad.

```python
from decimal import ROUND_HALF_UP, Decimal

compra = {"pan": "1.15", "café": "3.49", "fruta": "4.20"}
suma = sum(Decimal(precio) for precio in compra.values())
impuesto = (suma * Decimal("0.21")).quantize(Decimal("0.01"), rounding=ROUND_HALF_UP)
print("Suma    ", suma)
print("Impuesto", impuesto)
print("Total   ", suma + impuesto)
```

```salida
Suma     8.84
Impuesto 1.86
Total    10.70
```

### Repartir una cuenta sin perder un céntimo

Se cuenta en céntimos enteros, y los que sobran se dan de uno en uno.

```python
from decimal import Decimal

total, personas = Decimal("100.00"), 3
centimos = int(total * 100)
cada, sobran = divmod(centimos, personas)
partes = [Decimal(cada + (i < sobran)) / 100 for i in range(personas)]
print(*partes)
print("Suman", sum(partes))
```

```salida
33.34 33.33 33.33
Suman 100.00
```

### Treinta decimales del número e

Se suma 1 + 1/1 + 1/2 + 1/6 + 1/24… hasta que lo que se añade ya no cambia nada.

```python
from decimal import Decimal, localcontext

with localcontext() as contexto:
    contexto.prec = 35
    suma, trozo, n = Decimal(0), Decimal(1), 0
    while suma + trozo != suma:
        suma = suma + trozo
        n = n + 1
        trozo = trozo / n
    print(round(suma, 30), "con", n, "sumas")
```

```salida
2.718281828459045235360287471353 con 32 sumas
```

## Dónde se tropieza

### Crearlo desde un número con decimales

Sin comillas, 0.1 ya llega con su error.

```python
from decimal import Decimal

print(Decimal(0.1))
print(Decimal("0.1"))
```

```salida
0.1000000000000000055511151231257827021181583404541015625
0.1
```

### Mezclarlo con decimales normales

Python no deja, para que el error no se cuele sin avisar. Con enteros sí se puede.

```python
from decimal import Decimal

try:
    Decimal("1.5") + 0.5
except TypeError as error:
    print(error)
Decimal("1.5") + 1
```

```salida
unsupported operand type(s) for +: 'decimal.Decimal' and 'float'
Decimal('2.5')
```

### Creer que round redondea como en la escuela

En la mitad justa va al número par más cercano. Así, en una suma larga, los que suben y los que bajan se compensan.

```python
from decimal import Decimal

print([round(Decimal(texto)) for texto in ["0.5", "1.5", "2.5", "3.5"]])
```

```salida
[0, 2, 2, 4]
```

## Por dentro

Guarda las cifras por un lado y dónde va la coma por otro. Escribir un número con cifras y potencias es lo que hace tu [a_base](algoritmo/a_base); aquí la base es diez.

```python
from decimal import Decimal

signo, cifras, coma = Decimal("3.14").as_tuple()
print(cifras, coma)
print(a_base(314, 10))
```

```salida
(3, 1, 4) -2
314
```

## Además

`n.is_nan()`, `n.exp()`, `n.ln()`, `n.log10()`, `n.compare(otro)`, `n.as_integer_ratio()`, `ROUND_DOWN`, `ROUND_CEILING`, `ROUND_FLOOR`.
