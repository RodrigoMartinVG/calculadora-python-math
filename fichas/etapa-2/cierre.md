# Los números perfectos hasta 10 000
respuesta: [6, 28, 496, 8128]

## Enunciado

Un número es **perfecto** si es la suma de sus divisores, sin contarse a sí mismo: 6 = 1 + 2 + 3. Encuentra todos los que hay hasta 10 000 y guárdalos en una lista, de menor a mayor.

Con `divisores` sale en pocas líneas, pero son 50 millones de pruebas y tarda. Haz que salga enseguida.

## Pista

Los divisores van de a pares: si `d` divide a `n`, `n // d` también. Basta con probar mientras `d * d` no se pase de `n`, y sumar los dos a la vez. Ten cuidado cuando son el mismo número, y no sumes el propio `n`.

## Solución

```solucion
def suma_de_divisores(n):
    suma = 1
    d = 2
    while d * d <= n:
        if n % d == 0:
            suma = suma + d
            if d != n // d:
                suma = suma + n // d
        d = d + 1
    return suma


respuesta = []
for n in range(2, 10001):
    if suma_de_divisores(n) == n:
        respuesta.append(n)
```

## Después

Prueba a factorizarlos: `factorizar(8128)` da seis doses y un 127. Todos los perfectos pares tienen esa forma: varios doses y un primo que es una potencia de 2 menos 1. Euclides ya lo sabía. Con eso se puede encontrar el siguiente, 33 550 336, sin probar uno por uno.
