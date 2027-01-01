# Los números perfectos hasta 10 000
respuesta: [6, 28, 496, 8128]

## Enunciado

Un número es **perfecto** si es la suma de sus divisores, sin contarse a sí mismo: 6 = 1 + 2 + 3. Encuentra todos los que hay hasta 10 000 y guárdalos en una lista, de menor a mayor. Empieza en el 2: el 1 no tiene más divisores que él mismo.

Con `divisores` sale en pocas líneas, pero son 50 millones de pruebas y tarda. Haz que salga enseguida.

## Escalón

### Los divisores, de dos en dos

Es la mitad difícil del problema de cierre: sumar los divisores de un número deprisa, sin contar el propio número. Si 3 divide a 36, el 12 también, porque 3 × 12 = 36. Al encontrar el pequeño ya se tiene el grande, y no hace falta llegar hasta él. Rellena los dos huecos, escritos `___`.

```problema
casos: suma_de_divisores(28) = 28; suma_de_divisores(12) = 16; suma_de_divisores(36) = 55; suma_de_divisores(16) = 15; suma_de_divisores(7) = 1; suma_de_divisores(6) = 6
pista: El pequeño de cada pareja nunca se pasa de la raíz. En `es_primo` ya escribiste cuándo merece la pena seguir.
pista: `d` es el pequeño. El grande es lo que sale al dividir `n` entre `d`, y está escrito en la línea de arriba.
```

```empieza
def suma_de_divisores(n):
    suma = 1
    d = 2
    while ___:
        if n % d == 0:
            suma = suma + d
            if d != n // d:
                suma = suma + ___
        d = d + 1
    return suma
```

```resuelto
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
```

La suma empieza en 1 porque el 1 divide a todos. El segundo `if` evita sumar dos veces el 6 de 36, que es su propia pareja. Con el 28 han salido 28: es perfecto. Ahora falta preguntárselo a todos.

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

Prueba a factorizarlos: `factorizar(8128)` da seis doses y un 127, que en binario son siete unos. Todos los perfectos pares tienen esa forma: uno o varios doses, y uno de los primos hechos de unos de los problemas mezclados. El 3 da el 6, el 7 da el 28, el 31 da el 496 y el 127, el 8128. Euclides demostró que los números hechos así son perfectos. Que no hay ningún otro par lo demostró Euler, dos mil años después. Con el siguiente, el 8191, se llega a 33 550 336 sin probar uno por uno: es 8191 × 4096.
