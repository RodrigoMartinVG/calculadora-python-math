# gmpy2

resumen: Cuentas con enteros enormes, y preguntas sobre primos ya resueltas.
pesa: 0,5 MB
documentacion: https://gmpy2.readthedocs.io/

Python ya maneja enteros de cualquier tamaño. Esta librería trae hechas varias preguntas sobre ellos, como cuál es el primo siguiente. En un ordenador también hace las cuentas mucho más rápido cuando tienen miles de cifras. **En esta web no:** dentro del navegador multiplica más despacio que Python.

## Cuándo usarla

- **Sí**, para buscar primos enormes o hacer cuentas de criptografía, aquí y fuera.
- **Sí**, para ir más rápido con enteros de miles de cifras, pero en un programa que se ejecute en tu ordenador.
- **Con números de menos de cien cifras**, no compensa: los enteros de Python van igual de bien.
- **Para factorizar o resolver**, mejor [sympy](libreria/sympy).

## Para empezar

```python
import gmpy2

gmpy2.is_prime(2305843009213693951), gmpy2.gcd(48, 18)
```

```salida
(True, mpz(6))
```

## Lo principal

### gmpy2.mpz(n)

Un entero de los suyos. Se usa como los de siempre, y al mezclarlo con uno de Python gana él.

```python
import gmpy2

n = gmpy2.mpz(2) ** 200
print(n)
type(n + 1).__name__, int(n) == 2**200
```

```salida
1606938044258990275541962092341162602522202993782792835301376
('mpz', True)
```

### gmpy2.is_prime(n)

Dice si es primo sin probar divisores. Con números enormes acierta con una seguridad casi total, no completa.

```python
import gmpy2

gmpy2.is_prime(97), gmpy2.is_prime(91), gmpy2.is_prime(2**521 - 1)
```

```salida
(True, False, True)
```

### gmpy2.next_prime(n)

El primer primo que viene después.

```python
import gmpy2

gmpy2.next_prime(100), gmpy2.next_prime(10**30)
```

```salida
(mpz(101), mpz(1000000000000000000000000000057))
```

### gmpy2.isqrt(n)

La raíz cuadrada entera, exacta aunque el número sea enorme.

```python
import gmpy2

gmpy2.isqrt(99), gmpy2.isqrt(10**40)
```

```salida
(mpz(9), mpz(100000000000000000000))
```

### gmpy2.gcdext(a, b)

El máximo común divisor `g`, y dos números `s` y `t` con los que `a*s + b*t` da `g`.

```python
import gmpy2

g, s, t = gmpy2.gcdext(240, 46)
print(g, s, t, 240 * s + 46 * t)
```

```salida
2 -9 47 2
```

### gmpy2.invert(a, m)

El número que, multiplicado por `a`, deja resto 1 al dividir entre `m`.

```python
import gmpy2

inverso = gmpy2.invert(3, 11)
inverso, 3 * inverso % 11
```

```salida
(mpz(4), mpz(1))
```

### gmpy2.powmod(a, n, m)

El resto de una potencia enorme, sin llegar a calcularla. Hace lo mismo que `pow(a, n, m)`.

```python
import gmpy2

gmpy2.powmod(7, 10**100, 13), pow(7, 10**100, 13)
```

```salida
(mpz(9), 9)
```

## Tareas completas

### Un primo de cincuenta cifras

Se empieza en un número cualquiera y se busca el siguiente primo.

```python
import gmpy2

primo = gmpy2.next_prime(10**49 + 12345)
print(primo)
print(len(str(primo)), "cifras, y", "es" if gmpy2.is_prime(primo) else "no es", "primo")
```

```salida
10000000000000000000000000000000000000000000012369
50 cifras, y es primo
```

### Primos de la forma 2ⁿ − 1

Se llaman de Mersenne. Los primos más grandes que se conocen son casi todos de esta clase.

```python
import gmpy2

print([n for n in range(2, 700) if gmpy2.is_prime(gmpy2.mpz(2) ** n - 1)])
```

```salida
[2, 3, 5, 7, 13, 17, 19, 31, 61, 89, 107, 127, 521, 607]
```

## Dónde se tropieza

### Lo que da no es un int

Es un `mpz`. Se ve distinto, y alguna librería no lo acepta. Con `int` vuelve a ser de Python.

```python
import gmpy2

m = gmpy2.gcd(48, 18)
m, int(m), m == 6
```

```salida
(mpz(6), 6, True)
```

### Dividir con /

Da un número con decimales, y pierde cifras. Para enteros, `//`, como en Python.

```python
import gmpy2

n = gmpy2.mpz(10) ** 30 + 1
print(n / 1)
print(n // 1)
```

```salida
1e+30
1000000000000000000000000000001
```

## Por dentro

`gcd` da lo mismo que tu [mcd](algoritmo/mcd). La diferencia está en cómo multiplica y divide números muy largos: parte las cifras en trozos, en vez de ir una por una.

```python
import gmpy2

a, b = 2**300 * 9, 6**80
gmpy2.gcd(a, b) == mcd(a, b), len(str(mcd(a, b)))
```

```salida
(True, 26)
```

## Además

`lcm()`, `fac()`, `fib()`, `bincoef()`, `jacobi()`, `iroot()`, `is_square()`, `num_digits()`, `mpfr`, `mpq`, `get_context().precision`.
