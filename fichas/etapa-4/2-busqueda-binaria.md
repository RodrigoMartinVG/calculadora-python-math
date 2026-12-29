# Búsqueda binaria
funcion: buscar_ordenada
entradas: lista = [2, 5, 8, 12, 16, 23, 38, 41, 47, 56, 60, 72, 81, 90, 95], x = 60
columnas: desde, hasta, medio
resumen: Encuentra un valor en una lista ordenada descartando la mitad cada vez.

## A mano

Pide a alguien que piense un número del 1 al 100. Tú propones uno y te contesta «es ese», «es mayor» o «es menor». ¿Por cuál empiezas?

Si dices 1, casi siempre descartas un solo número. Si dices 50, descartas **la mitad**, sea cual sea la respuesta. Después dices el del medio de lo que queda, y así:

| Propones | Te dicen | Quedan |
|---|---|---|
| 50 | Es mayor | Del 51 al 100 |
| 75 | Es menor | Del 51 al 74 |
| 62 | Es mayor | Del 63 al 74 |

Sigue hasta encontrar el 70, siempre con el del medio, y cuenta las preguntas. Nunca hacen falta más de 7.

Es lo mismo que hacías en la raíz cuadrada entera. Ahora se busca dentro de una lista **ordenada**.

## Predecir

`desde` y `hasta` son las posiciones entre las que todavía puede estar el valor.

```predecir
pregunta: Con 15 números hacen falta 4 vueltas como mucho. ¿Y con 1000?
respuesta: 10
comprobar: vueltas buscar_ordenada(range(1000), 999)
explicacion: Cada vuelta deja la mitad o menos: 1000, 500, 250, 125, 62, 31, 15, 7, 3, 1. Son 10 vueltas. Con el doble de números solo haría falta una más.
```

## Ejecutar

La línea de puntos marca la altura del valor que se busca. Las barras que se apagan ya están descartadas. Prueba con `x = 95`, que es el último, y con `x = 61`, que no está.

```frases
2: Puede estar en cualquier parte. La primera posición posible es la 0.
3 si len(lista) == 0: La lista está vacía: la última posición sería la −1, antes que la primera.
3: La última posición posible es la {len(lista) - 1}.
4 si desde > hasta: No queda ninguna posición: el {x} no está en la lista.
4 si desde == hasta: Queda una sola posición, la {desde}.
4: Quedan {hasta - desde + 1} posiciones: de la {desde} a la {hasta}.
5: Se mira la del medio, la {(desde + hasta) // 2}.
6 si lista[medio] == x: En la posición {medio} está el {x}. Encontrado.
6: En la posición {medio} hay un {lista[medio]}. No es el {x}.
7: Se devuelve su posición, la {medio}.
8 si lista[medio] < x: El {lista[medio]} es menor que el {x}. Y los de su izquierda, también.
8: El {lista[medio]} es mayor que el {x}. Y los de su derecha, también.
9: Se descarta hasta la posición {medio}: se sigue desde la {medio + 1}.
11: Se descarta desde la posición {medio}: se sigue hasta la {medio - 1}.
12: No se encontró: se devuelve None.
```

```comparar
mide: números mirados
De uno en uno: {next((k + 1 for k in range(len(lista)) if lista[k] == x), len(lista))}
Por el del medio: {veces[5]}
```

## Entender

**Por qué se puede descartar la mitad.** Como la lista está ordenada, mirar un número informa de todos los que tiene a un lado. Si el del medio es menor que el que buscas, los de su izquierda lo son también. No hace falta mirarlos.

**Qué es verdad en todas las vueltas.** Si el valor está en la lista, está entre `desde` y `hasta`. Cada vuelta descarta solo posiciones en las que no puede estar.

**Por qué termina.** El `+ 1` y el `- 1` sacan siempre al del medio. Así, el tramo es más corto en cada vuelta, y acaba vacío aunque el valor no esté.

**Cuánto cuesta.** Con un millón de números, 20 vueltas. De uno en uno serían hasta un millón. Y con el doble, dos millones, son 21: una más.

```datos
vueltas("buscar_ordenada(range(1000000), 999999)") = 20
vueltas("buscar_ordenada(range(2000000), 1999999)") = 21
```

```lineas
1: Define la función `buscar_ordenada`, que recibe una lista ordenada y el valor que se busca.
2: La primera posición en la que puede estar.
3: La última posición en la que puede estar.
4: Repite mientras quede alguna posición posible.
5: Calcula la posición del medio. Si no es exacta, la redondea hacia abajo.
6: Mira si el valor está justo ahí.
7: Si está, devuelve la posición y termina.
8: Si no, mira si el del medio es menor que el que se busca.
9: Entonces está más a la derecha: descarta el del medio y toda su izquierda.
10: Si no es igual ni menor, es mayor.
11: Entonces está más a la izquierda: descarta el del medio y toda su derecha.
12: Se acabaron las posiciones: el valor no está.
```

```python-nuevo
`elif`: Es un «si no» con otra condición: se mira solo si no se cumplió el `if` de arriba. Así se elige entre tres caminos o más.
```

## Cambiar

Cuando el valor no está, haz que diga **en qué posición habría que ponerlo** para que la lista siga ordenada.

```cambiar
funcion: donde_va
pista: Se cambia una sola línea. Cuando el bucle termina sin encontrarlo, a la izquierda de `desde` son todos menores, y de `desde` en adelante son todos mayores.
casos: donde_va([10, 20, 30], 25) = 2; donde_va([10, 20, 30], 5) = 0; donde_va([10, 20, 30], 35) = 3; donde_va([10, 20, 30], 20) = 1; donde_va([1, 3, 5, 7, 9, 11, 13], 10) = 5; donde_va([], 5) = 0
```

```inicio
def donde_va(lista, x):
    desde = 0
    hasta = len(lista) - 1
    while desde <= hasta:
        medio = (desde + hasta) // 2
        if lista[medio] == x:
            return medio
        elif lista[medio] < x:
            desde = medio + 1
        else:
            hasta = medio - 1
    return None
```

```solucion
def donde_va(lista, x):
    desde = 0
    hasta = len(lista) - 1
    while desde <= hasta:
        medio = (desde + hasta) // 2
        if lista[medio] == x:
            return medio
        elif lista[medio] < x:
            desde = medio + 1
        else:
            hasta = medio - 1
    return desde
```

El algoritmo ya lo sabía. Solo faltaba decirlo.

## Llevar al límite

```limite
buscar_ordenada([], 5) = None | Correcto. No hay ninguna posición posible y el bucle no empieza.
buscar_ordenada([4, 4, 4, 4], 4) = 1 | Correcto, pero no es el primero ni el último. Si hay repetidos, da uno cualquiera.
buscar_ordenada([9, 2, 5], 9) = None | Falla. El 9 está, pero la lista no está ordenada. Miró el 2, creyó que a su izquierda todos eran menores, y lo descartó.
buscar_ordenada(range(1000000), 999999) = 999999 | Correcto, y con 20 vueltas para un millón de números.
```

**En la práctica.** Python la trae en la librería `bisect`. Si la lista no está ordenada, hay que ordenarla antes: compensa si vas a buscar muchas veces.

**Dónde vuelve.** Con la misma idea se resuelven ecuaciones, en la bisección (etapa 5).
