# Divisores y primos

resumen: Dividir sin que sobre, partir un número en primos y encontrar primos.
algoritmos: mcd, es_primo, es_primo_probable, delata, factorizar, divisores, es_perfecto, criba
librerias: math, sympy

Casi todo sale de una sola cuenta: `a % b`, lo que sobra al dividir `a` entre `b`. Si no sobra nada, `b` es un divisor de `a`.

## Saber si un número divide a otro

Con el resto. Vale también para saber si un número es par.

```python
print(84 % 7 == 0)
print([n for n in range(1, 31) if n % 7 == 0])
```

```salida
True
[7, 14, 21, 28]
```

## Encontrar primos: uno suelto o muchos

Para un número suelto, `es_primo`. Para tenerlos todos hasta un tope, `criba`, que es mucho más rápida que preguntar uno por uno.

```python
print(es_primo(9973))
print(criba(50))
print(len(criba(100000)))
```

```salida
True
[2, 3, 5, 7, 11, 13, 17, 19, 23, 29, 31, 37, 41, 43, 47]
9592
```

## Calcular el mínimo común múltiplo

Se multiplican y se quita lo que tienen en común. Dice, por ejemplo, cada cuánto coinciden dos autobuses.

```python
a, b = 12, 18
print(a * b // mcd(a, b))
```

```salida
36
```

## Escribir los factores como potencias

`Counter` cuenta cuántas veces sale cada primo.

```python
from collections import Counter

veces = Counter(factorizar(360))
print(" × ".join(f"{p}^{k}" for p, k in veces.items()))
```

```salida
2^3 × 3^2 × 5^1
```

## Ver los divisores por parejas

Cada divisor tiene su pareja, que multiplicada por él da el número. Basta con llegar a la raíz.

```python
n = 36
for d in range(1, raiz(n) + 1):
    if n % d == 0:
        print(d, "×", n // d)
```

```salida
1 × 36
2 × 18
3 × 12
4 × 9
6 × 6
```

## Comprobar un primo enorme

Probando divisores no se acabaría nunca. `es_primo_probable` les pregunta a unos cuantos testigos, y `isprime`, de `sympy`, también.

```python
from sympy import isprime

print(es_primo_probable(2**127 - 1), isprime(2**127 - 1))
print(es_primo_probable(2**127 + 1), isprime(2**127 + 1))
```

```salida
True True
False False
```
