# Orden por inserción
funcion: insercion
entradas: lista = [5, 2, 4, 6, 1, 3]
columnas: i, lista
resumen: Ordena como se ordenan las cartas en la mano: cada una va a su lugar.

## A mano

Toma seis cartas y levántalas de una en una. Las que tienes en la mano están siempre en orden. Cada carta nueva **retrocede** hasta encontrar una que no sea mayor, y ahí se queda.

Con 5, 2, 4, 6, 1 y 3:

| Carta nueva | En la mano |
|---|---|
| 5 | 5 |
| 2 | 2, 5 |
| 4 | 2, 4, 5 |
| 6 | 2, 4, 5, 6 |

Sigue tú con el 1 y el 3. ¿Cuál de las dos retrocede más?

## Predecir

Aquí las cartas en la mano y las que faltan comparten la misma lista: la parte izquierda es la mano. Retroceder un lugar es intercambiarse con el número de al lado.

```predecir
pregunta: Con la lista `[4, 3, 2, 1]`, ¿cuántos intercambios se hacen?
respuesta: 6
comprobar: veces 6 insercion([4, 3, 2, 1])
explicacion: El 3 retrocede 1 lugar, el 2 retrocede 2 y el 1 retrocede 3. En total, 1 + 2 + 3. Es el peor caso posible: cada número tiene que pasar por delante de todos los anteriores.
```

## Ejecutar

Los números de la izquierda ya están ordenados. Cuando le toque a uno nuevo, toca la casilla en la que crees que va a quedar.

```frases
2: Se hace una copia, para no cambiar la lista que te dieron.
3 si len(lista) < 2: Con menos de dos números no hay nada que ordenar.
3 si veces[3] == 1: El primero, él solo, ya está ordenado. Se toma el segundo, el {lista[1]}.
3 si veces[3] == len(lista): No quedan números: el bucle termina.
3: Hasta la posición {i} está ordenado. Se toma el siguiente, el {lista[i + 1]}.
4: El {lista[i]} empieza en la posición {i}, y va a retroceder.
5 si j == 0: Llegó al principio: no puede retroceder más.
5 si type(lista[j - 1]) != type(lista[j]): Se compara un número con un texto: aquí falla.
5 si lista[j - 1] > lista[j]: A su izquierda está el {lista[j - 1]}, que es mayor que el {lista[j]}.
5: A su izquierda está el {lista[j - 1]}, que no es mayor que el {lista[j]}. Ya está en su lugar.
6: El {lista[j]} y el {lista[j - 1]} se intercambian.
7: Ahora está en la posición {j - 1}.
8: Todos están en su lugar.
```

```pregunta
5 si j == i and i > 1: ¿En qué posición va a quedar el {lista[i]}?
opciones: {range(i + 1)}
respuesta: {sum(v <= lista[i] for v in lista[:i])}
comprobar: {luego(3)["j"]}
acierto si dicha == i: Se queda donde está. A su izquierda está el {lista[i - 1]}, que no es mayor.
acierto si dicha == 0: Es el más chico hasta ahora: retrocede hasta el principio.
acierto: Retrocede hasta tener a su izquierda el {lista[dicha - 1]}, que no es mayor.
fallo si dicha < sum(v <= lista[i] for v in lista[:i]): Ahí se pasaría de largo: el {lista[dicha]} no es mayor que el {lista[i]}.
fallo: Tiene que retroceder más: a su izquierda quedaría el {lista[dicha - 1]}, que es mayor.
```

## Entender

**Por qué la izquierda está siempre ordenada.** Al principio es un solo número, y uno solo está ordenado. Cada número nuevo retrocede hasta que a su izquierda no hay ninguno mayor. Los que deja a su derecha son todos mayores que él. Así que, con él dentro, la izquierda sigue ordenada.

**Por qué termina.** El bucle de dentro se detiene al llegar al principio, y el de fuera pasa una vez por número.

**Cuánto cuesta.** Depende de cómo esté la lista. Si ya está ordenada, nadie retrocede. Si está al revés, 100 números piden 4.950 intercambios, y 1.000 piden 499.500: con diez veces más números, cien veces más trabajo.

```datos
veces(6, "insercion(list(range(100, 0, -1)))") = 4950
sum(range(1000)) = 499500
```

```lineas
1: Define la función `insercion`, que recibe una lista.
2: Hace una copia y trabaja con ella. La lista original no cambia.
3: Toma los números de uno en uno, desde el segundo.
4: `j` es la posición del número que está retrocediendo.
5: Repite mientras no esté al principio y el de su izquierda sea mayor.
6: Intercambia los dos números.
7: El número está ahora una posición más a la izquierda.
8: Devuelve la lista ordenada.
```

```python-nuevo
`a, b = b, a`: Intercambia dos valores a la vez. Sin esto haría falta una tercera variable para no perder uno. Vale también para dos casillas de una lista.
`list()`: Hace una lista nueva con los mismos elementos. Con `b = a` no se copia nada: serían dos nombres para la misma lista. `list(range(3))` es `[0, 1, 2]`.
```

## Cambiar

Haz que ordene **de mayor a menor**.

```cambiar
funcion: de_mayor_a_menor
pista: Basta con cambiar un signo. ¿Con qué vecino tiene que dejar de intercambiarse?
casos: de_mayor_a_menor([5, 2, 4]) = [5, 4, 2]; de_mayor_a_menor([1, 2, 3]) = [3, 2, 1]; de_mayor_a_menor([2, 2]) = [2, 2]; de_mayor_a_menor([]) = []
```

```inicio
def de_mayor_a_menor(lista):
    lista = list(lista)
    for i in range(1, len(lista)):
        j = i
        while j > 0 and lista[j - 1] > lista[j]:
            lista[j - 1], lista[j] = lista[j], lista[j - 1]
            j = j - 1
    return lista
```

```solucion
def de_mayor_a_menor(lista):
    lista = list(lista)
    for i in range(1, len(lista)):
        j = i
        while j > 0 and lista[j - 1] < lista[j]:
            lista[j - 1], lista[j] = lista[j], lista[j - 1]
            j = j - 1
    return lista
```

Lo que significa «ordenado» está en una sola comparación. Si la cambias, ordenas por lo que quieras.

## Llevar al límite

```limite
insercion([]) = [] | Correcto. No hay nada que mover.
insercion([3, 3, 1]) = [1, 3, 3] | Correcto. Dos números iguales no se intercambian entre sí: conservan su orden.
insercion(list(range(1000, 0, -1))) = LIMITE | Mil números al revés son 499.500 intercambios, y esta página se detiene antes porque anota cada línea. En el laboratorio tarda menos de un segundo, pero con diez mil ya es para esperar.
insercion(["uva", "Zorro", "árbol"]) = ["Zorro", "uva", "árbol"] | Falla si querías orden alfabético. Python compara las letras por su número: primero todas las mayúsculas, después las minúsculas, y al final las que llevan tilde.
insercion([2, "a"]) = TypeError | Falla. Un número y un texto no se pueden comparar.
```

**En la práctica.** Se usa `sorted`: `sorted([3, 1, 2])` es `[1, 2, 3]`. Parte la lista en tramos y los va juntando. Para los tramos cortos usa inserción, porque con pocos números es difícil hacerlo mejor.

**Dónde vuelve.** En mergesort (etapa 6), que con listas largas hace muchas menos comparaciones.
