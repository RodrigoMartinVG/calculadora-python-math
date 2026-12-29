# Subarreglo máximo
funcion: mejor_tramo
entradas: lista = [2, -5, 4, -1, 3, -6, 5, -2]
columnas: x, actual, mejor
resumen: Encuentra el tramo que más suma. La misma pregunta, resuelta de tres maneras.

## A mano

Cada número es lo que ganaste o perdiste un día: 2, −5, 4, −1, 3, −6, 5 y −2. ¿Qué **días seguidos** habrían dado más en total?

El 5 solo ya da 5. Pero 4, −1 y 3 dan 6: compensa pasar por el −1 para llegar al 3. ¿Y compensa pasar por el −6 para llegar al 5?

Se puede responder de tres maneras:

1. Sumar cada tramo posible desde cero.
2. Preparar los totales de la ficha anterior y hacer una resta por tramo.
3. Recorrer la lista una sola vez, con una idea nueva.

La idea es esta: si lo que llevas acumulado es **negativo**, arrastrarlo solo resta. Es mejor soltarlo y empezar de cero.

## Predecir

`actual` es lo que llevas en el tramo de ahora. `mejor`, el mayor valor que tuvo.

```predecir
pregunta: ¿Cuánto da `mejor_tramo([3, -4, 5, -1, 2])`?
respuesta: 6
comprobar: ultimo mejor mejor_tramo([3, -4, 5, -1, 2])
explicacion: Después del 3 y el −4 se llevaría −1: se empieza de cero. Luego 5, 4 y 6. El tramo es 5, −1 y 2.
```

## Ejecutar

Debajo se cuentan las sumas y restas que haría cada método. Al terminar, duplica la lista varias veces y mira qué le pasa a cada uno.

```frases
2: El mejor empieza en 0, que es lo que suma no elegir ningún día.
3: Todavía no se lleva nada acumulado.
4 si veces[4] > len(lista): No quedan números: el bucle termina.
4 si veces[4] == 1: Se empieza por el primero: {lista[0]}.
4: El siguiente es {lista[veces[4] - 1]}.
5 si actual + x < 0: Se llevaría {actual + x}: menos que nada. Se suelta todo y se empieza de cero.
5 si x < 0: Se llevaban {actual} y se pierden {-x}. Quedan {actual + x}: no es negativo y se sigue.
5: Se llevaban {actual} y se suman {x}: {actual + x}.
6 si actual > mejor: {actual} supera a {mejor}: es el mejor tramo hasta ahora.
6: {actual} no supera a {mejor}. El mejor sigue igual.
7: El mejor tramo suma {mejor}.
```

```comparar
mide: sumas y restas
Cada tramo desde cero: {len(lista) * (len(lista) + 1) * (len(lista) + 2) // 6}
Con los totales: {len(lista) + len(lista) * (len(lista) + 1) // 2}
Una sola pasada: {veces[5]}
```

## Entender

**Por qué se puede empezar de cero.** Supón que el mejor tramo empezara arrastrando algo negativo. Quitándole ese comienzo sumaría más, así que no sería el mejor. Por eso un comienzo negativo no sirve nunca, y se puede soltar sin mirar atrás.

**Por qué no se escapa ninguno.** `actual` es siempre lo máximo que puede sumar un tramo que termina justo ahí. El mejor de todos termina en algún sitio, y al pasar por él queda apuntado.

**Cuánto cuesta.** Aquí se ve la diferencia entre los tres métodos:

| Números | Cada tramo desde cero | Con los totales | Una sola pasada |
|---|---|---|---|
| 10 | 220 | 65 | 10 |
| 100 | 171 700 | 5150 | 100 |
| 1000 | 167 167 000 | 501 500 | 1000 |

Con diez veces más números, el primero trabaja unas mil veces más; el segundo, unas cien, y el tercero, diez. Eso importa más que lo rápido que sea el ordenador.

```datos
10 * 11 * 12 // 6 = 220
10 + 10 * 11 // 2 = 65
100 * 101 * 102 // 6 = 171700
100 + 100 * 101 // 2 = 5150
1000 * 1001 * 1002 // 6 = 167167000
1000 + 1000 * 1001 // 2 = 501500
```

```lineas
1: Define la función `mejor_tramo`, que recibe una lista de números.
2: Lo más que sumó algún tramo. Empieza en 0, que es lo que suma un tramo vacío.
3: Lo que se lleva en el tramo de ahora.
4: Recorre los números de uno en uno.
5: Añade el número al tramo. Si queda negativo, lo suelta y vuelve a 0.
6: Si el tramo de ahora supera al mejor, lo apunta.
7: Devuelve lo que suma el mejor.
```

```python-nuevo
`max()`: Da el mayor de varios valores: `max(3, 8)` es `8`. Con una lista, el mayor de la lista.
`import`: Trae una librería: herramientas que vienen con Python, pero no están cargadas. Se escribe una vez, al comienzo.
`time.perf_counter()`: Da la hora en segundos, con mucha precisión. Se mira antes y después de un cálculo, y la resta es lo que tardó.
```

**Mídelo tú.** Este código compara dos de los métodos en el laboratorio. Cambia el 300 por 600 y mira por cuánto se multiplica cada tiempo.

```laboratorio
import time

datos = []
for n in range(300):
    datos.append(n * n * 7 % 101 - 50)

antes = time.perf_counter()
totales = acumular(datos)
mejor = 0
for desde in range(len(datos)):
    for hasta in range(desde + 1, len(totales)):
        mejor = max(mejor, totales[hasta] - totales[desde])
print("Con los totales:", mejor, "en", time.perf_counter() - antes, "s")

antes = time.perf_counter()
mejor = mejor_tramo(datos)
print("Una sola pasada:", mejor, "en", time.perf_counter() - antes, "s")
```

## Cambiar

Saber cuánto suma no alcanza: haz que diga **qué tramo es**. Tiene que devolver una lista con `desde` y `hasta`, contando como en `range`.

```cambiar
funcion: cual_tramo
pista: Hace falta recordar dónde empezó el tramo de ahora. Cuando `actual` queda negativo se vuelve a 0, y el siguiente empieza en `i + 1`. Cuando se supera el mejor, se apuntan los dos bordes.
casos: cual_tramo([2, -5, 4, -1, 3, -6, 5, -2]) = [2, 5]; cual_tramo([1, 2, 3]) = [0, 3]; cual_tramo([-1, 1]) = [1, 2]; cual_tramo([1]) = [0, 1]; cual_tramo([-3, -1]) = [0, 0]
```

```inicio
def cual_tramo(lista):
    mejor = 0
    actual = 0
    comienzo = 0
    desde = 0
    hasta = 0
    for i in range(len(lista)):
        actual = actual + lista[i]
        if actual < 0:
            actual = 0
        if actual > mejor:
            mejor = actual
    return [desde, hasta]
```

```solucion
def cual_tramo(lista):
    mejor = 0
    actual = 0
    comienzo = 0
    desde = 0
    hasta = 0
    for i in range(len(lista)):
        actual = actual + lista[i]
        if actual < 0:
            actual = 0
            comienzo = i + 1
        if actual > mejor:
            mejor = actual
            desde = comienzo
            hasta = i + 1
    return [desde, hasta]
```

Sigue siendo una sola pasada. Recordar un poco más no cuesta casi nada.

## Llevar al límite

```limite
mejor_tramo([]) = 0 | Correcto. No hay ningún día que elegir.
mejor_tramo([1, 2, 3]) = 6 | Correcto. Si no hay negativos, lo mejor es la lista entera.
mejor_tramo([-3, -1, -2]) = 0 | Depende de lo que quieras. Responde 0, que es no elegir ningún día. Si hay que elegir al menos uno, la respuesta sería −1, y el código tendría que cambiar.
```

**En la práctica.** Se conoce como algoritmo de Kadane. Encuentra el tramo que más destaca en una serie de números. Si son todos positivos, como unas ventas, primero se le resta la media a cada uno. Sin eso, el mejor tramo sería siempre la lista entera.

**Dónde vuelve.** Guardar la mejor respuesta que termina en cada lugar es una forma de programación dinámica, la idea de toda la etapa 7.

Es la última ficha de la etapa 4. La misma pregunta puede costar mil veces más o mil veces menos según cómo la pienses.
