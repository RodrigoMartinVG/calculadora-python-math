# Sumas acumuladas
funcion: acumular
entradas: lista = [4, 2, 7, 1, 3]
columnas: x, sumas
resumen: Prepara una lista para sumar cualquier tramo con una sola resta.

## A mano

Anotas cuántos kilómetros caminas cada día: 4, 2, 7, 1 y 3. Al lado escribes **cuánto llevas en total**:

| Día | Kilómetros | Total |
|---|---|---|
| Antes de empezar | | 0 |
| Lunes | 4 | 4 |
| Martes | 2 | 6 |
| Miércoles | 7 | 13 |
| Jueves | 1 | 14 |
| Viernes | 3 | 17 |

¿Cuánto caminaste de martes a jueves? Puedes sumar 2 + 7 + 1. O puedes restar: el jueves llevabas 14 y el lunes llevabas 4. **14 − 4 = 10.**

Calcula de las dos formas lo que caminaste de miércoles a viernes.

## Predecir

La lista de los totales tiene una casilla más que la original, porque empieza en 0. Con ella se puede volver atrás.

```predecir
pregunta: `acumular` devolvió `[0, 5, 3, 7]`. ¿Cuál era el último número de la lista original?
respuesta: 4
comprobar: ultimo x acumular([5, -2, 4])
explicacion: Se pasó de 3 a 7, así que se sumó un 4. Por lo mismo, el del medio era 3 − 5 = −2. Los totales guardan toda la información de la lista.
```

## Ejecutar

Cada total queda justo en la frontera entre dos números. Al terminar, arrastra los dos bordes del tramo y mira qué totales se restan.

```frases
2: Antes del primer número no hay nada sumado: el primer total es 0.
3 si len(sumas) > len(lista): No quedan números: el bucle termina.
3 si len(sumas) == 1: Se empieza por el primer número, el {lista[0]}.
3: Se pasa al siguiente número, el {lista[len(sumas) - 1]}.
4 si x < 0: Al último total, {sumas[-1]}, se le quita {-x}: queda {sumas[-1] + x}.
4: Al último total, {sumas[-1]}, se le suma {x}: queda {sumas[-1] + x}.
5: Ya están los {len(sumas)} totales.
```

## Entender

**Por qué la suma de un tramo es una resta.** El total del jueves cuenta todo desde el principio. El del lunes también, pero se detiene antes. Lo que tienen en común se va al restar, y queda justo lo del medio.

**Para qué sirve el 0 del principio.** Sin él, un tramo que empieza en el primer número sería un caso aparte: no habría nada que restarle.

**Por qué termina.** El `for` pasa una vez por cada número.

**Cuánto cuesta.** Una suma por número, una sola vez. A partir de ahí, cada tramo cuesta una resta, mida lo que mida. Si vas a preguntar por un solo tramo no compensa. Si vas a preguntar por mil, sí.

```lineas
1: Define la función `acumular`, que recibe una lista de números.
2: La lista de totales empieza con un 0: antes de empezar no hay nada sumado.
3: Recorre los números de uno en uno.
4: Suma el número al último total y añade el resultado al final.
5: Devuelve la lista de totales.
```

```python-nuevo
`sumas[-1]`: El último elemento de una lista. Los números negativos cuentan desde el final: `[4, 2, 7][-1]` es `7`, y `[4, 2, 7][-2]` es `2`.
```

## Cambiar

Esta función recibe **la lista de totales** y dice cuánto suma el tramo que va de `desde` hasta justo antes de `hasta`, contando como en `range`. Ahora está mal. Arréglala sin ningún bucle.

```cambiar
funcion: suma_tramo
pista: En el dibujo, el tramo tiene un borde a cada lado, y cada borde tiene su total. Son `sumas[desde]` y `sumas[hasta]`.
casos: suma_tramo([0, 4, 6, 13, 14, 17], 1, 4) = 10; suma_tramo([0, 4, 6, 13, 14, 17], 0, 5) = 17; suma_tramo([0, 4, 6, 13, 14, 17], 2, 3) = 7; suma_tramo([0, 4, 6, 13, 14, 17], 2, 2) = 0
```

```inicio
def suma_tramo(sumas, desde, hasta):
    total = 0
    for i in range(desde, hasta):
        total += sumas[i]
    return total
```

```solucion
def suma_tramo(sumas, desde, hasta):
    return sumas[hasta] - sumas[desde]
```

Un bucle entero se ha convertido en una resta. El trabajo no desapareció: se hizo una vez, antes.

## Llevar al límite

```limite
acumular([]) = [0] | Correcto. No se sumó nada, y el total sigue siendo 0.
acumular([5, 2, 7, 1, 3]) = [0, 5, 7, 14, 15, 18] | Aquí está su punto débil. Solo cambió el primer número, de 4 a 5, y cambian todos los totales que vienen después. Si los datos cambian a menudo, hay que rehacerlo todo cada vez.
acumular([0.1, 0.2, 0.3]) = [0, 0.1, 0.30000000000000004, 0.6000000000000001] | Falla por muy poco. Con decimales, el error de cada suma se arrastra a las siguientes.
```

**En la práctica.** Python lo trae como `accumulate`, en la librería `itertools`. No pone el 0 del principio: hay que pedírselo con `accumulate(lista, initial=0)`. La librería `numpy` lo llama `cumsum`, y tampoco lo pone.

**Dónde vuelve.** En la ficha siguiente, y al calcular áreas con la regla del trapecio (etapa 5).
