# Dos números que suman 1000
respuesta: [397, 603]

## Enunciado

En esta lista hay 2000 números, y solo dos de ellos suman 1000. ¿Cuáles son? Guárdalos en una lista, primero el menor.

Comparar todos con todos son casi 2 millones de sumas. Encuéntralos mirando la lista unas 20 000 veces.

```inicio
numeros = []
for n in range(1, 2001):
    numeros.append(13 * n * n % 30011)
```

## Escalón

### Dos precios que suman 20

Tienes un vale de 20 euros y quieres gastarlo entero en dos cosas. ¿Cuáles? Nada cuesta justo la mitad del vale. Para cada precio hay que buscar el que le falta. Rellena los dos huecos, escritos `___`.

```problema
casos: pareja([3, 8, 12, 5], 20) = [8, 12]; pareja([9, 2, 5, 11], 13) = [2, 11]; pareja([1, 2, 3], 10) = None; pareja([7, 1], 8) = [1, 7]
pista: Si uno cuesta 8, el otro tiene que costar 12. ¿Cómo se escribe eso con `total` y `x`?
pista: `buscar_ordenada` dice dónde está o, si no está, `None`. Acuérdate de que «en el lugar 0» también es estar.
```

```empieza
def pareja(precios, total):
    ordenados = sorted(precios)
    for x in ordenados:
        lugar = buscar_ordenada(ordenados, ___)
        if ___:
            return [x, total - x]
    return None
```

```resuelto
def pareja(precios, total):
    ordenados = sorted(precios)
    for x in ordenados:
        lugar = buscar_ordenada(ordenados, total - x)
        if lugar is not None:
            return [x, total - x]
    return None
```

No se ha probado ninguna pareja. Se pregunta por cada precio, y el otro ya se sabe cuál tiene que ser. Con cuatro precios da igual, pero en el problema de cierre hay 2000.

## Pista

Si uno de los dos fuera el 250, el otro solo podría ser el 750. No hay que probar parejas: para cada número, hay que **buscar** el que le falta. Y buscar es rápido si la lista está ordenada.

## Solución

```solucion
numeros = []
for n in range(1, 2001):
    numeros.append(13 * n * n % 30011)
ordenados = sorted(numeros)
for x in ordenados:
    lugar = buscar_ordenada(ordenados, 1000 - x)
    if lugar is not None and x < 500:
        respuesta = [x, 1000 - x]
```

## Después

Ordenar cuesta trabajo, pero se hace una vez. Después, cada búsqueda son 11 miradas como mucho, y no 2000. El `x < 500` está para apuntar la pareja una sola vez, con el menor delante. Preparar los datos antes de preguntar es lo mismo que hacían las sumas acumuladas.

Todavía se puede más: con la lista ordenada, un dedo en cada punta y un poco de cuidado, basta una sola pasada. Si la suma se queda corta, se mueve el de la izquierda, hacia los mayores; si se pasa, el de la derecha. ¿Por qué no hace falta volver nunca atrás? Porque el número que dejas ya no puede sumar 1000 con ninguno de los que quedan.

Fíjate en qué ha pasado en esta etapa. Empezaba preguntando cuánto cambia el tiempo cuando los datos crecen, y la respuesta depende de la idea. Si tuvieras 20 000 números en lugar de 2000, comparar todos con todos costaría cien veces más. Con las búsquedas, unas trece. Y el ordenador sería el mismo.
