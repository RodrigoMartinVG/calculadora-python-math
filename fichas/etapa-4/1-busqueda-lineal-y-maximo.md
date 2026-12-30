# Búsqueda lineal y máximo
funcion: buscar_maximo
acompañan: buscar
entradas: lista = [6, 3, 5, 9, 7, 9]
columnas: i, mejor
observar: lista[mejor]
resumen: Recorre una lista recordando solo lo mejor que ha visto.

## A mano

Pide a alguien que escriba diez números en papelitos y te los enseñe **de uno en uno**. Tienes que decir cuál fue el mayor. No hace falta recordar los diez: basta con uno, el mejor hasta ese momento. Con cada papelito decides si lo cambias o no.

Con 6, 3, 5, 9, 7 y 9:

| Aparece | El mejor hasta ahora |
|---|---|
| 6 | 6 |
| 3 | 6 |
| 5 | 6 |
| 9 | 9 |
| 7 | 9 |
| 9 | 9 |

Un ordenador ve las listas así, una casilla cada vez. No tiene la mirada de conjunto con la que tú encuentras el 9 de un vistazo.

## Predecir

La función no devuelve el número mayor, sino **en qué posición está**. Con la posición se llega al número, pero al revés no.

```predecir
pregunta: Con la lista `[2, 4, 6, 8]`, ¿cuántas veces se ejecuta la línea 7, la que cambia el mejor?
respuesta: 3
comprobar: veces 7 buscar_maximo([2, 4, 6, 8])
explicacion: Cada número supera a los anteriores, así que cambia en todas las vueltas. Con `[8, 6, 4, 2]` no cambiaría ninguna: el primero ya era el mayor.
```

## Ejecutar

La barra que más resalta es el mejor hasta ahora. El dibujo se detiene cuando un número supera al que tiene justo antes, y te pregunta si eso alcanza.

```frases
2 si len(lista) == 0: La lista está vacía: no hay ningún máximo.
2: La lista tiene {len(lista)} números: se puede buscar.
3: Se devuelve None, que significa «nada».
4: Solo se vio el primero, el {lista[0]}. De momento es el mejor.
5 si veces[5] == len(lista): No quedan posiciones: el bucle termina.
5 si veces[5] == 1: Se empieza por la posición 1.
5: Se pasa a la posición {i + 1}.
6 si type(lista[i]) != type(lista[mejor]): Se compara un número con un texto: aquí falla.
6 si lista[i] > lista[mejor]: El {lista[i]} es mayor que el {lista[mejor]}, el mejor hasta ahora.
6: El {lista[i]} no es mayor que el {lista[mejor]}, el mejor hasta ahora.
7: El mejor pasa a ser el de la posición {i}.
8: Se vieron todos. El mayor es el {lista[mejor]}, en la posición {mejor}.
```

```pregunta
6 si lista[i] > lista[i - 1]: El {lista[i]} es mayor que el {lista[i - 1]}, que tiene justo antes. ¿Cambia el mejor?
opciones: {["Sí", "No"]}
respuesta: {"Sí" if lista[i] > lista[mejor] else "No"}
comprobar: {"Sí" if linea == 7 else "No"}
acierto si dicha == "Sí": El mejor era el {lista[mejor]}, y el {lista[i]} lo supera.
acierto si lista[i] == lista[mejor]: Empata con el mejor, y no lo supera. Se queda el que llegó antes.
acierto: Ganar al de al lado no alcanza. El mejor es el {lista[mejor]}.
fallo si lista[i] > lista[mejor]: El mejor hasta ahora es el {lista[mejor]}, y el {lista[i]} es mayor.
fallo si lista[i] == lista[mejor]: Se cambia solo si es mayor, y aquí son iguales.
fallo: No se compara con el de al lado, sino con el mejor: el {lista[mejor]}.
```

## Entender

**Por qué funciona.** Al empezar cada vuelta, `mejor` es la posición del mayor de los números que quedaron atrás. Es cierto al principio, porque atrás solo está el primero. Y cada vuelta lo mantiene cierto, porque compara el nuevo con el mejor de todos los anteriores. Al terminar, atrás están todos.

Una frase que es verdad en todas las vueltas se llama **invariante**. Encontrarla es la mejor forma de entender un bucle.

**Por qué termina.** El `for` pasa una vez por cada posición.

**Cuánto cuesta.** Una comparación por número, menos el primero. No se puede hacer con menos: si un número no se mira, podría ser justo el mayor.

```lineas
1: Define la función `buscar_maximo`, que recibe una lista.
2: Pregunta si la lista está vacía.
3: Si lo está, no hay nada que buscar: devuelve `None` y termina.
4: Empieza suponiendo que el mejor es el primero, el de la posición 0.
5: Recorre las demás posiciones, de la 1 a la última.
6: Compara el número de esa posición con el mejor hasta ahora.
7: Si es mayor, el mejor pasa a ser ese.
8: Devuelve la posición del mejor.
```

```python-nuevo
`None`: Significa «nada». Sirve para decir que no hay respuesta, que no es lo mismo que responder 0. Si una función termina sin `return`, también da `None`.
```

## Cambiar

Haz que busque **un valor concreto** y devuelva en qué posición está. Si no está, `None`. A esto se le llama búsqueda lineal.

```cambiar
funcion: buscar
pista: Ya no hay ningún «mejor». Recorre todas las posiciones, desde la 0, y en cuanto encuentres el valor devuelve la posición con `return`, dentro del bucle. El `return None` va al final, fuera.
casos: buscar([5, 3, 8], 8) = 2; buscar([5, 3, 8], 5) = 0; buscar([5, 3, 8], 4) = None; buscar([7, 7], 7) = 0; buscar([], 1) = None
```

```inicio
def buscar(lista, x):
    mejor = 0
    for i in range(1, len(lista)):
        if lista[i] > lista[mejor]:
            mejor = i
    return mejor
```

```solucion
def buscar(lista, x):
    for i in range(len(lista)):
        if lista[i] == x:
            return i
    return None
```

Si el valor está al principio termina enseguida. Si no está, hay que mirarlos todos para saberlo.

## Llevar al límite

```limite
buscar_maximo([7]) = 0 | Correcto. Con un solo número el bucle no empieza, y el mejor es el primero.
buscar_maximo([4, 4, 4]) = 0 | Correcto. Si hay empate se queda el primero, porque solo se cambia por uno mayor.
buscar_maximo([-5, -2, -9]) = 1 | Correcto. Si `mejor` hubiera empezado siendo el número 0 en vez de la posición 0, con negativos fallaría.
buscar_maximo([]) = None | Correcto. No hay máximo, y decirlo es mejor que inventarse uno.
buscar_maximo([3, "a"]) = TypeError | Falla. Python no sabe si un número es mayor que una letra.
```

**En la práctica.** Python trae `max`: `max([6, 3, 9])` es `9`. Y para buscar un valor, `lista.index(x)`. Por dentro hacen lo mismo que tú.

**Dónde vuelve.** Recordar lo mejor hasta el momento es también la clave del subarreglo máximo, el último tema de esta etapa.
