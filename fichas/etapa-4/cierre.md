# Dos números que suman 1.000
respuesta: [397, 603]

## Enunciado

En esta lista hay 2.000 números, y solo dos de ellos suman 1.000. ¿Cuáles son? Guárdalos en una lista, primero el menor.

Comparar todos con todos son casi 2 millones de sumas. Encuéntralos con unas 22.000.

```inicio
numeros = []
for n in range(1, 2001):
    numeros.append(13 * n * n % 30011)
```

## Pista

Si uno de los dos es el 397, el otro solo puede ser 1.000 − 397. No hay que probar parejas: para cada número, hay que **buscar** el que le falta. Y buscar es rápido si la lista está ordenada.

## Solución

```solucion
numeros = []
for n in range(1, 2001):
    numeros.append(13 * n * n % 30011)
ordenados = sorted(numeros)
for x in ordenados:
    lugar = buscar_ordenada(ordenados, 1000 - x)
    if lugar != None and x < 500:
        respuesta = [x, 1000 - x]
```

## Después

Ordenar cuesta trabajo, pero se hace una vez. Después, cada búsqueda son 11 preguntas y no 2.000. Preparar los datos antes de preguntar es lo mismo que hacían las sumas acumuladas.

Todavía se puede más: con la lista ordenada, un dedo en cada punta y un poco de cuidado, basta una sola pasada. ¿Qué dedo hay que mover si la suma se queda corta?
