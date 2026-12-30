# Primalidad por tanteo
funcion: es_primo
entradas: n = 91
observar: n % d
resumen: Decide si un número es primo buscando algún divisor.
aprendes: a contestar sí o no, y a parar en cuanto se sabe la respuesta.

## A mano

¿Es primo 91? Un número es primo si es mayor que 1 y solo lo dividen el 1 y él mismo. Así que hay que buscar otro divisor:

| Pruebas con | Resto de 91 |
|---|---|
| 2 | 1 |
| 3 | 1 |
| 4 | 3 |
| 5 | 1 |
| 6 | 1 |
| 7 | 0 |

El 7 lo divide: 91 = 7 × 13, así que **no es primo**.

Con 97 ninguno funciona, y puedes parar en el 9. **No hace falta probar el 10**, porque 10 × 10 ya se pasa de 97. Enseguida verás por qué eso alcanza.

Hazlo en papel con 53. ¿Hasta qué número tienes que probar?

## Predecir

Esta función puede terminar en tres sitios distintos, uno por cada `return`. Busca en cuál termina con 49 antes de responder.

```predecir
pregunta: Al calcular `es_primo(49)`, ¿cuál es el último número `d` que llega a probar?
respuesta: 7
comprobar: ultimo d es_primo(49)
explicacion: 7 × 7 es 49, y la condición dice «menor o igual», así que el 7 sí se prueba. Si dijera solo «menor», el programa aseguraría que 49 es primo.
```

## Ejecutar

Reproduce primero con 91 y después con 97. Mira en qué línea termina cada uno.

Luego usa **Cambia el alto**. Con 36, busca todas las parejas de divisores: al pasar de 6, que es la raíz, vuelven a salir las mismas del revés.

```frases
2 si n < 2: {n} es menor que 2.
2: {n} no es menor que 2: hay que probar.
3: Los números menores que 2 no son primos.
4: El primer divisor que se prueba es el 2.
5 si d * d <= n: {d} × {d} = {d * d}, que no se pasa de {n}. Se prueba con {d}.
5: {d} × {d} = {d * d}, que se pasa de {n}. No hace falta probar más.
6 si n % d == 0: Al repartir {n} en grupos de {d}, no sobra nada.
6 si n % d == 1: Al repartir {n} en grupos de {d}, sobra 1.
6: Al repartir {n} en grupos de {d}, sobran {n % d}.
7: {d} divide a {n}: no es primo.
8: {d} no sirve. Se pasa al siguiente.
9: Ningún número lo ha dividido: {n} es primo.
```

## Entender

**Por qué alcanza con llegar a la raíz.** Si `n` es el producto de dos números, no pueden ser los dos mayores que su raíz cuadrada, porque el producto se pasaría de `n`. Así que, si hay algún divisor, al menos uno aparece antes. Escribir `d * d <= n` es una forma de decir «hasta la raíz» sin calcularla.

**Por qué termina.** O encuentra un divisor, o `d` sigue creciendo hasta que su cuadrado se pasa de `n`.

**Cuánto cuesta.** Depende de la suerte. Un número par se resuelve en una vuelta. Un primo es el peor caso, porque obliga a probarlo todo: con 1 000 003 son 999 vueltas.

**Qué se podría mejorar.** Si el 2 no lo divide, tampoco lo dividen el 4 ni el 6. Se hacen pruebas de más.

```lineas
1: Define la función `es_primo`, que recibe un solo número.
2: Pregunta si `n` es menor que 2.
3: El 1, el 0 y los negativos no son primos. Responde que no y termina aquí mismo.
4: El primer divisor que se prueba es el 2.
5: Repite mientras `d` por `d` no se pase de `n`.
6: Pregunta si `d` divide exactamente a `n`.
7: Encontró un divisor: no es primo. Termina sin probar los demás.
8: Pasa al siguiente candidato.
9: Si llegó hasta aquí, ningún número lo dividió: es primo.
```

```python-nuevo
`True` y `False`: Son «verdadero» y «falso». Una función puede responder con ellos a una pregunta de sí o no.
`<=`: Significa «menor o igual». Confundirlo con `<` es un error muy común.
`return` en medio: En cuanto se llega a un `return`, la función termina. Lo que hay debajo ya no se ejecuta.
```

## Cambiar

Haz que devuelva **el divisor más chico** mayor que 1, en vez de decir solo si es primo. Si el número es primo, ese divisor es él mismo.

```cambiar
funcion: menor_divisor
pista: Solo tienes que cambiar lo que devuelven dos de los tres `return`. Piensa qué variable tiene el dato en cada momento.
casos: menor_divisor(91) = 7; menor_divisor(12) = 2; menor_divisor(97) = 97; menor_divisor(49) = 7; menor_divisor(2) = 2; menor_divisor(1000001) = 101
```

```inicio
def menor_divisor(n):
    if n < 2:
        return False
    d = 2
    while d * d <= n:
        if n % d == 0:
            return False
        d = d + 1
    return True
```

```solucion
def menor_divisor(n):
    if n < 2:
        return False
    d = 2
    while d * d <= n:
        if n % d == 0:
            return d
        d = d + 1
    return n
```

Acabas de escribir la pieza principal para descomponer un número en factores, que es la primera ficha de la etapa 2.

## Llevar al límite

```limite
es_primo(1) = False | Correcto, gracias a las líneas 2 y 3. Sin ellas diría que es primo.
es_primo(2) = True | Correcto. El bucle no empieza, porque 2 × 2 ya se pasa de 2.
es_primo(2147483647) = True | Es primo, y hacen falta 46 339 vueltas para saberlo.
es_primo(2305843009213693951) = LIMITE | También es primo, pero harían falta unos 1500 millones de vueltas. La página se detiene antes.
```

El último caso no es un error del código: es un límite **del método**. Un número con el doble de cifras no cuesta el doble, sino muchísimo más.

**En la práctica.** Para números grandes se usa Miller-Rabin, que responde en un instante.

**Dónde vuelve.** En la criba de Eratóstenes (etapa 2) y en Miller-Rabin (etapa 10).
