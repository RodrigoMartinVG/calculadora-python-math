# Factorización por tanteo
funcion: factorizar
entradas: n = 140
columnas: n, d
observar: n % d
resumen: Descompone un número en los primos que, multiplicados, lo forman.

## A mano

Todo número se puede escribir como un producto de primos. Para encontrarlos, divide siempre por **el número más chico que puedas** y sigue con lo que queda:

| Queda | Lo divides entre |
|---|---|
| 140 | 2 |
| 70 | 2 |
| 35 | 5 |
| 7 | 7 |
| 1 | |

La respuesta está en la columna de la derecha: 140 = **2 × 2 × 5 × 7**.

Hazlo en papel con 90. Deberían salirte cuatro factores.

## Predecir

La idea nueva es la **lista**: muchos valores guardados con un solo nombre. Aquí se llama `factores` y empieza vacía.

```predecir
pregunta: Al calcular `factorizar(64)` salen seis factores, todos 2. ¿Cuántas vueltas da el bucle?
respuesta: 5
comprobar: vueltas factorizar(64)
explicacion: Cada vuelta saca un 2: quedan 32, 16, 8, 4 y 2. Al quedar 2, el bucle termina, porque 2 × 2 ya se pasa. El último 2 lo añade la línea 11.
```

## Ejecutar

El dibujo es la misma tabla que hiciste en papel: a la izquierda lo que queda, a la derecha el divisor que se prueba.

```frases
2: Se prepara una lista vacía. Aquí irán los factores.
3: El primer divisor que se prueba es el 2.
4 si d * d <= n: {d} × {d} = {d * d}, que no se pasa de {n}. Se prueba con {d}.
4: {d} × {d} = {d * d}, que se pasa de {n}: el bucle termina.
5 si n % d == 0: {d} divide a {n}: es un factor.
5: {d} no divide a {n}.
6: El {d} se añade al final de la lista.
7: Queda por descomponer {n} entre {d}, que son {n // d}.
9: Se pasa al siguiente: el {d + 1}.
10 si n > 1: Queda {n}. Ningún número más chico lo divide, así que es primo.
10 si n == 1: Queda 1: no hay nada más que sacar.
10: {n} no es mayor que 1: no se añade nada.
11: El {n} es el último factor.
12: En la lista están todos los factores.
```

```pregunta
7 si veces[7] <= 2: Ya salió un {d}. ¿Qué queda por descomponer de {n}?
opciones: {sorted({n // d, n - d, n})}
respuesta: {n // d}
acierto: {n} entre {d} son {dicha}. Ahora se busca otro factor, empezando otra vez por el {d}.
fallo si dicha == n: Del {n} ya se sacó un {d}. Queda algo más chico.
fallo: Eso es restar. Los factores se multiplican, así que sacar uno es dividir.

5 si d == 4 and n > 4: Toca probar el 4 con {n}. ¿Puede salir un 4 como factor?
opciones: {["Sí", "No"]}
respuesta: {"No"}
comprobar: {"No" if linea == 9 else "Sí"}
acierto: Si el 4 dividiera a {n}, también lo dividiría el 2. Y los 2 ya se sacaron todos.
fallo: Lo que se divide entre 4 también se divide entre 2, y de {n} ya se sacaron todos los 2.
```

## Entender

**Por qué todos los factores son primos.** El código no lo comprueba en ningún sitio, y sin embargo siempre se cumple. Cuando se llega a probar el 4, ya se sacaron todos los 2, así que el 4 no puede dividir a lo que queda. Con el 6 pasa lo mismo: ya no quedan ni 2 ni 3. Solo puede entrar en la lista un número al que no divide ninguno anterior, y eso es un primo.

**Por qué se añade lo que queda.** Cuando `d * d` se pasa de `n`, ningún número puede dividirlo: es el mismo motivo que en la ficha de primalidad. Lo que queda es un primo, o es 1.

**Por qué termina.** En cada vuelta, o `n` se achica o `d` crece. En algún momento `d * d` se pasa de `n`.

**Cuánto cuesta.** Depende de los factores, no del tamaño. Con 1 000 000 bastan 14 vueltas, porque está hecho de doses y cincos. Con 1 000 003, que es primo, hacen falta 999.

```datos
vueltas("factorizar(1000000)") = 14
vueltas("factorizar(1000003)") = 999
```

```lineas
1: Define la función `factorizar`, que recibe un número.
2: Prepara una lista vacía para guardar los factores.
3: El primer divisor que se prueba es el 2.
4: Repite mientras `d` por `d` no se pase de lo que queda.
5: Pregunta si `d` divide exactamente a `n`.
6: Lo divide: añade `d` a la lista.
7: Sigue con lo que queda. Fíjate en que `d` no cambia: puede volver a servir.
8: Si no lo divide…
9: …prueba con el siguiente.
10: Al salir del bucle, pregunta si quedó algo sin descomponer.
11: Lo que quedó es primo: es el último factor.
12: Devuelve la lista completa.
```

```python-nuevo
`[]`: Es una lista: muchos valores en orden, guardados con un solo nombre. Sin nada dentro, está vacía.
`.append()`: Añade un valor al final de una lista. Delante del punto va la lista: `factores.append(2)`.
```

## Cambiar

Haz que diga **cuántas veces** entra un factor en un número. En 140, el 2 entra dos veces y el 3, ninguna. Este código se queda corto, porque solo mira una vez.

```cambiar
funcion: veces_factor
pista: Mientras se pueda seguir dividiendo, hay que seguir contando. ¿Qué palabra repite un bloque mientras se cumple algo?
casos: veces_factor(140, 2) = 2; veces_factor(140, 3) = 0; veces_factor(1024, 2) = 10; veces_factor(1000000, 5) = 6
```

```inicio
def veces_factor(n, d):
    cuantas = 0
    if n % d == 0:
        cuantas = cuantas + 1
        n = n // d
    return cuantas
```

```solucion
def veces_factor(n, d):
    cuantas = 0
    while n % d == 0:
        cuantas = cuantas + 1
        n = n // d
    return cuantas
```

Una sola palabra cambia todo: `if` mira una vez y `while` insiste.

## Llevar al límite

```limite
factorizar(97) = [97] | Correcto. Es primo, y su único factor es él mismo.
factorizar(1) = [] | Correcto. El 1 no tiene factores primos, y la lista queda vacía.
factorizar(-12) = [] | Falla. El bucle no empieza y parece que −12 no tuviera factores. Se arregla quitando antes el signo.
factorizar(1000036000099) = LIMITE | Es 1 000 003 × 1 000 033, dos primos. Hay que probar un millón de números hasta llegar al primero.
```

```datos
1000036000099 // 1000033 = 1000003
1000036000099 // 1000003 = 1000033
```

Multiplicar esos dos primos es inmediato, y recuperarlos a partir del resultado es larguísimo. Esa diferencia es la que protege las compras por internet.

**En la práctica.** Python no trae una función para esto. La librería `sympy` tiene una, `factorint`, con métodos mucho más rápidos.

**Dónde vuelve.** En el cifrado RSA (etapa 10), que es seguro porque nadie sabe deshacer deprisa un producto de primos enormes.
