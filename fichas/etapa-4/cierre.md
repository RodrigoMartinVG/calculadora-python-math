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

Todavía se puede más: con la lista ordenada, un dedo en cada punta y un poco de cuidado, basta una sola pasada. ¿Qué dedo hay que mover si la suma se queda corta?

Fíjate en qué ha pasado en esta etapa. Empezaba preguntando cuánto cambia el tiempo cuando los datos crecen, y la respuesta depende de la idea. Si tuvieras 20 000 números en lugar de 2000, comparar todos con todos costaría cien veces más. Con las búsquedas, unas trece. Y el ordenador sería el mismo.
