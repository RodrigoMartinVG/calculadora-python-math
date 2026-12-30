# Divisores y números perfectos
funcion: divisores
acompañan: es_perfecto
entradas: n = 28
columnas: d
observar: n % d
resumen: Reúne todos los números que dividen a otro, y descubre que van de a pares.

## A mano

¿Qué números dividen a 28? Puedes probar todos, del 1 al 28. Pero cada vez que encuentras uno, aparece otro gratis:

| Divisor | Pareja |
|---|---|
| 1 | 28, porque 1 × 28 = 28 |
| 2 | 14, porque 2 × 14 = 28 |
| 4 | 7, porque 4 × 7 = 28 |

Son seis: 1, 2, 4, 7, 14 y 28. Ahora suma todos menos el propio 28: 1 + 2 + 4 + 7 + 14 = **28**. Un número que es la suma de sus divisores se llama **perfecto**, y hay muy pocos.

Busca en papel los divisores de 36. Son nueve, un número impar. ¿Cómo puede ser, si van de a pares?

## Predecir

La idea nueva es `for`: repetir un bloque una vez con cada número de un tramo. Aquí ya se sabe desde el principio cuántas vueltas va a dar.

```predecir
pregunta: Al calcular `divisores(36)`, ¿cuántas veces se ejecuta la línea 5, la que añade a la lista?
respuesta: 9
comprobar: veces 5 divisores(36)
explicacion: Una por divisor: 1, 2, 3, 4, 6, 9, 12, 18 y 36. El bucle da 36 vueltas, pero solo en 9 hay algo que añadir. El 6 es su propia pareja, porque 6 × 6 = 36, y por eso son impares.
```

## Ejecutar

Cada arco une un divisor con su pareja. La raya del centro marca la raíz de `n`. Fíjate en qué queda a cada lado, y en cuánto trabajo se hace después de pasarla.

```frases
2: Se prepara una lista vacía. Aquí irán los divisores.
3 si n < 1: No hay ningún número entre 1 y {n}: el bucle no empieza.
3 si veces[3] == 1: Se empieza por el 1.
3 si d == n: El {n} era el último: el bucle termina.
3: Se pasa al siguiente número: el {d + 1}.
4 si n % d == 0: Al repartir {n} en grupos de {d} no sobra nada: es un divisor.
4 si n % d == 1: Al repartir {n} en grupos de {d} sobra 1.
4: Al repartir {n} en grupos de {d} sobran {n % d}.
5 si d * d > n: El {d} se añade. Es la pareja del {n // d}, que ya había salido.
5 si d * d == n: El {d} se añade. {d} × {d} = {n}: es su propia pareja.
5: El {d} se añade. Su pareja es el {n // d}: {d} × {n // d} = {n}.
6: En la lista están todos los divisores.
```

```pregunta
5 si d * d < n and veces[5] <= 3: El {d} divide a {n}. ¿Qué otro divisor sale gratis?
opciones: {sorted({n // d, n - d, 2 * d + 1})}
respuesta: {n // d}
comprobar: {[e for e in fin["encontrados"] if e * d == n][0]}
acierto: {d} × {dicha} = {n}. Los dos dividen a {n}: van de a pares.
fallo: {d} × {dicha} = {d * dicha}, y tiene que dar justo {n}.
```

```comparar
mide: pruebas
Hasta n, como este código: {veces[4]}
Solo hasta la raíz: {sum(k * k <= n for k in range(1, veces[4] + 1))}
```

## Entender

**Por qué van de a pares.** Si `d` divide a `n`, al dividir sale otro número entero, y ese también divide a `n`. Uno de los dos es chico y el otro, grande. En medio está la raíz: si los dos fueran mayores que ella, su producto se pasaría de `n`.

**Por qué alcanza con llegar a la raíz.** Todos los divisores que hay después son pareja de alguno de antes. Este código los busca igual, uno por uno, porque así es más fácil de leer. El rápido para en la raíz y añade cada pareja en el momento: `d` y `n // d`. Solo hay que cuidar que, cuando son iguales, no entre dos veces.

**Por qué termina.** Un `for` recorre una cantidad fija de números. A diferencia de `while`, no puede quedarse dando vueltas para siempre.

**Cuánto cuesta.** Una prueba por cada número hasta `n`. Con 1 000 000 es un millón de pruebas. Hasta la raíz serían 1000.

```lineas
1: Define la función `divisores`, que recibe un número.
2: Prepara una lista vacía.
3: Repite las líneas de abajo una vez por cada número del 1 al `n`. En cada vuelta, `d` vale uno de ellos.
4: Pregunta si `d` divide exactamente a `n`.
5: Lo divide: lo añade a la lista.
6: Devuelve la lista completa.
```

```python-nuevo
`for` y `range`: Repiten un bloque con cada número de un tramo. `range(2, 6)` da 2, 3, 4 y 5: el final no entra. Por eso aquí se escribe `n + 1`.
```

## Cambiar

Haz que diga si un número es **perfecto**: si es igual a la suma de sus divisores, sin contarse a sí mismo.

```cambiar
funcion: es_perfecto
pista: No hace falta guardar los divisores, solo ir sumándolos. Recorre hasta `n` sin incluirlo, y al final compara: `return suma == n` devuelve `True` o `False`.
casos: es_perfecto(28) = True; es_perfecto(6) = True; es_perfecto(12) = False; es_perfecto(496) = True; es_perfecto(1) = False
```

```inicio
def es_perfecto(n):
    suma = 0
    for d in range(1, n + 1):
        if n % d == 0:
            suma = suma + d
    return suma
```

```solucion
def es_perfecto(n):
    suma = 0
    for d in range(1, n):
        if n % d == 0:
            suma = suma + d
    return suma == n
```

Euclides ya estudiaba los números perfectos. Se conocen poco más de cincuenta, todos pares, y nadie sabe si existe alguno impar.

## Llevar al límite

```limite
divisores(1) = [1] | Correcto. El 1 solo se divide a sí mismo.
divisores(36) = [1, 2, 3, 4, 6, 9, 12, 18, 36] | Correcto. Son impares porque el 6 es pareja de sí mismo. Pasa con todos los cuadrados, y solo con ellos.
divisores(0) = [] | Falla. Cualquier número divide a 0, así que tendrían que ser infinitos. El bucle no empieza y la lista queda vacía.
divisores(10000000) = LIMITE | Son diez millones de pruebas. Parando en la raíz serían 3162.
```

```datos
sum(k * k <= 10000000 for k in range(1, 5000)) = 3162
```

**En la práctica.** Python no trae una función para esto. En `sympy` se llama `divisors`.

**Dónde vuelve.** En el problema con el que se cierra esta etapa: encontrar los números perfectos hasta 10 000 sin que tarde.
