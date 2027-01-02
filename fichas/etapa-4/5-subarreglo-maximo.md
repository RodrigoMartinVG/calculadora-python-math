# Subarreglo máximo
funcion: mejor_tramo
entradas: lista = [2, -5, 4, -1, 3, -6, 5, -2]
columnas: x, actual, mejor
resumen: Encuentra el tramo que más suma, y lo hace en una sola pasada.
aprendes: a soltar lo que ya no sirve, y a ver cuánto cambia el trabajo según cómo pienses una misma pregunta.

## A mano

Un puesto del mercado apunta lo que gana o pierde cada día: 2, −5, 4, −1, 3, −6, 5 y −2. ¿Qué **días seguidos** fueron los mejores, todos juntos?

El 5 solo ya da 5. Pero 4, −1 y 3 dan 6: compensa pasar por el −1 para llegar al 3. ¿Y compensa pasar por el −6 para llegar al 5?

La forma torpe es sumar todos los tramos posibles. Con ocho días hay 36 tramos, y sumarlos uno por uno son 120 sumas.

**Si lo que llevas es negativo, suéltalo.** Pasa por los días una vez, sumando. Mientras el total no baje de 0, sigue. Si baja, empezar de cero mañana es mejor que arrastrarlo:

| Ese día | Llevas | Lo mejor hasta ahora |
|---|---|---|
| 2 | 2 | 2 |
| −5 | −3: suéltalo, 0 | 2 |
| 4 | 4 | 4 |
| −1 | 3 | 4 |
| 3 | 6 | 6 |

**Ahora tú.** Sigue con los tres días que faltan. ¿Cuánto llevas al terminar, y cuál fue el mejor momento?

```respuesta
| Ese día | Llevas | Lo mejor hasta ahora |
|---|---|---|
| −6 | 0 | 6 |
| 5 | 5 | 6 |
| −2 | 3 | 6 |

Terminas llevando **3**, y lo mejor fue **6**: los días de 4, −1 y 3. Después del −6 te quedas en 0, así que da igual seguir que empezar de nuevo.
```

La pregunta tiene historia. La hizo Ulf Grenander en 1977, que buscaba formas en imágenes, y encontró un método con una operación por tramo. Michael Shamos lo mejoró en una noche. Cuando lo contó en una charla, Jay Kadane, que estaba escuchando, encontró este en un minuto.

```datos
8 * 9 // 2 = 36
veces(7, "mejor_tramo_probando_todos([2, -5, 4, -1, 3, -6, 5, -2])") = 120
mejor_tramo([2, -5, 4, -1, 3, -6, 5, -2]) = 6
```

## Predecir

`actual` es lo que llevas en el tramo de ahora. `mejor`, lo más que has llegado a llevar.

```partes
2-3: Empezar sin nada
4: Pasar por cada día
5: Sumarlo, o soltar todo si baja de 0
6: Apuntar si es lo mejor hasta ahora
7: Decir lo mejor
```

```predecir
pregunta: ¿Cuánto da `mejor_tramo([3, -4, 5, -1, 2])`?
respuesta: 6
comprobar: ultimo mejor mejor_tramo([3, -4, 5, -1, 2])
si 5: Eso es lo que suma la lista entera, o el 5 él solo. Hay un tramo mejor.
si 10: Los números tienen que ir seguidos: no puedes saltarte los que restan.
pista: Después del 3 y el −4 llevas −1. ¿Lo arrastras hasta el 5, o lo sueltas?
explicacion: Se suelta, y se empieza de cero en el 5. Luego 4 y 6. El tramo es 5, −1 y 2.
```

```repaso
pregunta: ¿Cuánto da `mejor_tramo({lista})`?
comprobar: ultimo mejor mejor_tramo({lista})
con: [4, -1, 2, -7, 3]; [-2, 1, -3, 4, -1, 3]; [1, -5, 6, -2, 4]; [-3, -1, -2]; [2, 3, -10, 4]; [3, -1, 3, -1, 3]
pista: Ve sumando desde el primero. Si lo que llevas baja de 0, suéltalo y empieza de cero en el siguiente.
explicacion: Se va sumando, y se apunta lo más que se ha llegado a llevar. Cuando lo que se lleva baja de 0 se suelta, porque a lo que viene solo le restaría.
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
fin si not lista: Devuelve 0. No había ningún día que elegir.
fin si max(lista) <= 0: Devuelve 0. Ningún día ganó nada, y lo mejor es no elegir ninguno.
fin si min(lista) >= 0: Devuelve {mejor}. Ningún día se pierde, y el mejor tramo son todos.
fin: Devuelve {mejor}. Es lo que suman los mejores días seguidos, con una sola pasada por los {len(lista)}.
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

**Cuánto cuesta.** Una suma por número. Al lado de los otros dos métodos se ve la diferencia. «Con los totales» es preparar los de la ficha anterior y hacer una resta por tramo:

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
Nunca menos que 0, `max(…, 0)`: Entre un número y el 0, se queda con el mayor. Si el número es negativo, sale 0.
```

**Mídelo tú.** Este código compara dos de los métodos en el laboratorio, con 300 números cualquiera, unos positivos y otros negativos. La pasada única es tan corta que se repite mil veces, para que el reloj la note. Cambia el 300 por 600 y mira por cuánto se multiplica cada tiempo.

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
for vez in range(1000):
    mejor = mejor_tramo(datos)
print("Una sola pasada, mil veces:", mejor, "en", time.perf_counter() - antes, "s")
```

## Cambiar

Saber cuánto suma no alcanza: haz que diga **qué tramo es**. Tiene que devolver una lista con `desde` y `hasta`, contando como en `range`. La línea 5 está escrita aquí con un `if`, para que haya sitio donde apuntar algo más.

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
mejor_tramo([12, 9, 15, 20, 18, 7]) = 81 | Falla si buscas la buena racha. Un puesto que gana todos los días no tiene nada que soltar, y el mejor tramo son todos. Es verdad, y no dice nada.
mejor_tramo([-3, -1, -2]) = 0 | Falla si tienes que elegir al menos un día. Responde 0, que es no elegir ninguno. El menos malo era el de −1.
```

```arreglo
caso: mejor_tramo([12, 9, 15, 20, 18, 7])
pista: Un día normal se ganan unos 13. ¿Qué día fue bueno, el de 12 o el de 15?
idea: Se le resta a cada día lo normal. Los que quedan por debajo pasan a ser negativos, y el método vuelve a tener qué soltar. Lo normal puede ser la media, o lo que tú esperabas.
prueba: mejor_racha([12, 9, 15, 20, 18, 7], 13) = 14; mejor_racha([12, 9, 15, 20, 18, 7], 0) = 81; mejor_racha([5, 5, 5], 5) = 0
cuesta: Tienes que decidir qué es normal, y la respuesta depende de eso. Los 14 no son lo que ganó en esa racha, sino lo que ganó de más.
```

```arreglado
mejor_racha
```

```arreglo
caso: mejor_tramo([-3, -1, -2])
pista: El 0 del comienzo es el tramo vacío. ¿Con qué se puede empezar, si el vacío no vale?
idea: Con el primer día. Después, cada día elige entre seguir con lo que lleva y empezar él solo: `max(actual + x, x)`. Ya no hay ningún 0 al que volver.
prueba: mejor_tramo_con_alguno([-3, -1, -2]) = -1; mejor_tramo_con_alguno([2, -5, 4, -1, 3, -6, 5, -2]) = 6; mejor_tramo_con_alguno([]) = ValueError
cuesta: Con la lista vacía no hay respuesta, y tiene que dar un error.
```

```arreglado
mejor_tramo_con_alguno
```

**Ya sabes** guardar la mejor respuesta que termina en cada sitio, y con ella sacar la del siguiente. Se llama programación dinámica, y es toda la etapa 7.

**Hoy** se usa para saber si una máquina se está desajustando. A cada medida se le resta lo normal y un margen, se va sumando, y si baja de 0 se vuelve a 0. Es la línea 5. Un día malo no significa nada, pero muchos días un poco malos se acumulan, y al pasar de un tope suena la alarma. En las fábricas se llama CUSUM, de «suma acumulada» en inglés.

## Variantes

Aquí están escritos los otros dos métodos de la tabla, y uno más, que también da una sola pasada.

### Sumar cada tramo desde cero

La forma torpe. Un bucle elige dónde empieza, otro dónde acaba, y el tercero suma.

```variante
funcion: mejor_tramo_probando_todos
tipo: Punto de partida
mide: sumas = 5; sumas = 7
datos: [2, -5, 4, -1, 3, -6, 5, -2]; [1, 2, 3, 4, 5, 6, 7, 8, 9, 10]
iguales: True
```

```predecir
pregunta: Con 3 números, ¿cuántos tramos prueba? El tramo vacío no cuenta.
respuesta: 6
comprobar: veces 8 mejor_tramo_probando_todos([1, 2, 3])
si 3: Esos son los de un solo número. Faltan los de dos y el de tres.
si 9: Un tramo no puede acabar antes de empezar.
si 10: Esas son las sumas. Los tramos son menos, porque los largos necesitan varias.
pista: Cuenta los de un número, los de dos seguidos y el de los tres.
explicacion: 3 de un número, 2 de dos y 1 de tres. Con ocho días son 8 + 7 + 6… hasta 1: los 36 del comienzo.
```

Son tres bucles, uno dentro de otro. Con el doble de números trabaja unas ocho veces más. Pero es tan simple que cuesta equivocarse, y eso la hace útil: en «En la práctica» sirve para comprobar las otras.

### Con los totales

Prepara los totales de la ficha anterior. Así cada tramo es una resta, y el tercer bucle desaparece.

```variante
funcion: mejor_tramo_con_totales
tipo: Otra idea
mide: sumas = 5; restas = 6
datos: [2, -5, 4, -1, 3, -6, 5, -2]; [1, 2, 3, 4, 5, 6, 7, 8, 9, 10]
iguales: True
```

```predecir
pregunta: Con 10 números hace 55 restas. ¿Y con 20?
respuesta: 210
comprobar: veces 6 mejor_tramo_con_totales(range(20))
si 110: Eso es el doble. Pero se duplican los comienzos y también los finales.
si 220: Muy cerca. Es casi cuatro veces más.
pista: Son 20 + 19 + 18… hasta 1. O 20 × 21 entre 2.
explicacion: Casi cuatro veces más con el doble de números. Trabaja lo mismo que el de Grenander.
```

### Restar el menor total

Con los totales delante, para cada final interesa un solo comienzo: el que tenga **el menor total** hasta ahí. Y para saberlo basta con recordarlo por el camino, como en la primera ficha.

```variante
funcion: mejor_tramo_con_el_menor
tipo: Otra idea
mide: sumas = 5; sumas y restas = 6 + 7
datos: [2, -5, 4, -1, 3, -6, 5, -2]; [1, 2, 3, 4, 5, 6, 7, 8, 9, 10]
iguales: True
```

```predecir
pregunta: Con `[2, -5, 4, -1, 3]`, los totales son 0, 2, −3, 1, 0 y 3. ¿Cuánto vale `menor` al final?
respuesta: -3
comprobar: ultimo menor mejor_tramo_con_el_menor([2, -5, 4, -1, 3])
si 0: Empieza en 0, pero hay un total más bajo.
si -5: Ese es el menor de los números. Aquí se guarda el menor de los totales.
pista: Mira los totales, y no la lista.
explicacion: Y el mejor tramo es 3 − (−3) = 6: el último total menos el menor.
```

Una sola pasada, igual que la oficial, y sin la idea de soltar. Dos caminos distintos llegan al mismo sitio. Este se entiende mejor si vienes de los totales, y además se puede escribir con `numpy`.

### Cuál usar

| Si… | Usa |
|---|---|
| Quieres lo que suma el mejor tramo | `mejor_tramo` |
| Casi todos los números son positivos | `mejor_racha`, el arreglo de «Llevar al límite» |
| Hay que elegir al menos uno | `mejor_tramo_con_alguno` |
| Los datos están en un array de `numpy` | La idea de `mejor_tramo_con_el_menor` |
| Quieres saber si una función tuya acierta | Compárala con `mejor_tramo_probando_todos`, con listas cortas |
| Quieres entender de dónde sale la del menor total | `mejor_tramo_con_totales` |

## En la práctica

Esta vez no hay ninguna función que lo haga. Ni Python ni `numpy` la traen: se arma con piezas más chicas.

### Lo que se usa

`accumulate`, de [itertools](libreria/itertools), no solo suma. Si le das una función, en cada paso hace lo que diga:

```python
from itertools import accumulate


def seguir(actual, x):
    return max(actual + x, 0)


list(accumulate([2, -5, 4, -1, 3, -6, 5, -2], seguir, initial=0))
```

```salida
[0, 2, 0, 4, 3, 6, 0, 5, 3]
```

Son los valores de `actual`, uno detrás de otro. El mejor es el mayor: `max` de todo eso.

Con `numpy` no sirve, porque cada paso depende del anterior y hay que ir de uno en uno. Se usa la idea del menor total, que son cuatro operaciones con la lista entera:

```python
import numpy as np


def mejor_con_numpy(A):
    totales = np.cumsum(np.append(0, A))
    return np.max(totales - np.minimum.accumulate(totales))


mejor_con_numpy(np.array([2, -5, 4, -1, 3, -6, 5, -2]))
```

```salida
np.int32(6)
```

```python-nuevo
`accumulate(lista, seguir)`: Junta los números con la función que le des. Recibe dos cosas: lo que se lleva y el número nuevo.
`np.append()`: Un array con más números al final. `np.append(0, A)` es un 0 y detrás los de A.
`np.minimum.accumulate()`: El menor hasta ahora, para cada casilla.
`np.max()`: El mayor de un array.
```

### Qué hace distinto

La de `numpy` pasa por los números cuatro veces, y no una: los totales, los menores, las restas y el máximo. Hace más trabajo y tarda menos, porque ninguna de esas pasadas la da Python. Lo que ha cambiado es el método: la idea de soltar no se podía escribir con listas enteras, y la del menor, sí.

### Cuánto se gana

```ventaja
pregunta: Con 100 000 números, ¿cuánto más rápida será la de `numpy`?
una: mejor_tramo(lista)
otra: mejor_con_numpy(A)
crece: números
con: 10, 1000, 10000, 100000
hasta: 1000000
importa: import numpy as np
importa: import random
importa: def mejor_con_numpy(A):
importa:     totales = np.cumsum(np.append(0, A))
importa:     return np.max(totales - np.minimum.accumulate(totales))
prepara: lista = [random.randrange(-50, 50) for _ in range(n)]
prepara: A = np.array(lista)
da: 5 a 1000
al crecer: se detiene
explicacion: Decenas de veces, o más. Con diez números pierde: prepararse le cuesta más que toda la cuenta. Las dos crecen igual, así que con listas grandes la ventaja deja de aumentar.
```

### Qué límites quita

```destinos
mejor_tramo([12, 9, 15, 20, 18, 7]) = 81 → int(mejor_con_numpy(np.array([12, 9, 15, 20, 18, 7]) - 13)) = 14 | Desaparece | Para restarle lo normal a todos basta con escribir `- 13`. Decidir que eran 13 sigue siendo cosa tuya.
mejor_tramo([-3, -1, -2]) = 0 → int(mejor_con_numpy(np.array([-3, -1, -2]))) = 0 | Sigue | También cuenta con el tramo vacío, por el 0 que se añade al principio.
np.max(np.cumsum([])) = ValueError | Aparece | Si le quitas ese 0, con la lista vacía `np.max` no tiene nada que mirar, y da un error.
```

### Una costumbre: comparar con la forma torpe

¿Cómo sabes que un método rápido no falla nunca? Con los cinco ejemplos que se te ocurren, no. Ponlo a competir con el lento, que es tan simple que te fías de él, con mil listas al azar:

```python
import random

from algoritmos.variantes import mejor_tramo_probando_todos

for prueba in range(1000):
    lista = []
    for dia in range(random.randrange(10)):
        lista.append(random.randrange(-9, 10))
    assert mejor_tramo(lista) == mejor_tramo_probando_todos(lista)

print("Mil listas, y siempre lo mismo")
```

```salida
Mil listas, y siempre lo mismo
```

Cambia `assert mejor_tramo(lista)` por `assert sum(lista)` y vuelve a ejecutarlo: se detiene enseguida, con `AssertionError`. Las listas cortas son las que mejor encuentran fallos, porque salen vacías, con un solo número o con todos negativos, que es donde uno no mira.

Así se han comprobado todos los métodos de esta web.

```python-nuevo
`random.randrange()`: Un entero al azar. Cuenta como `range`: con `(-9, 10)`, sale del −9 al 9.
```

### Cuándo escribir la tuya

Aquí, siempre: no hay otra. Pasa más de lo que parece. Las librerías traen lo que necesita todo el mundo, y casi todos los programas tienen una pregunta que es solo suya. Para esa hacen falta las ideas, y esta etapa te ha dado cinco.

## Resolver

Cuatro problemas, de menos a más, y al final una función con un fallo, para romperla. No hacen falta para seguir.

### Días sin fallar

Una aplicación de idiomas apunta un 1 si ese día practicaste y un 0 si no. Escribe `racha`, que recibe la lista y devuelve cuántos días seguidos duró la racha más larga.

```problema
clase: Usarlo
casos: racha([1, 1, 0, 1, 1, 1, 0, 1]) = 3; racha([1, 1, 1]) = 3; racha([0, 0]) = 0; racha([1, 0, 1, 0]) = 1; racha([0, 1, 1]) = 2; racha([]) = 0
pista: Este código cuenta todos los días buenos. ¿Qué tiene que pasar con lo que llevas cuando llega un 0?
pista: Se suelta: `actual` vuelve a 0. Y `mejor` recuerda lo más alto que llegó.
```

```empieza
def racha(dias):
    actual = 0
    for dia in dias:
        actual += dia
    return actual
```

```resuelto
def racha(dias):
    mejor = 0
    actual = 0
    for dia in dias:
        if dia == 1:
            actual += 1
        else:
            actual = 0
        mejor = max(mejor, actual)
    return mejor
```

Aquí un solo fallo lo borra todo. En `mejor_tramo`, un día malo solo resta, y se suelta cuando pesa más que todo lo bueno.

### Un trozo de ADN

El ADN se escribe con cuatro letras: A, C, G y T. En las zonas con muchas C y muchas G suele haber más genes. Para encontrarlas, cada C y cada G suma 1, y cada A y cada T resta 1. Escribe `zona_rica`, que recibe el ADN como texto y devuelve lo que suma el mejor tramo, o 0 si ninguno suma más.

```problema
clase: Usarlo
casos: zona_rica("ATGCGCAATT") = 4; zona_rica("GCAGC") = 3; zona_rica("AATT") = 0; zona_rica("GATTC") = 1; zona_rica("CCC") = 3; zona_rica("GGTTTTCC") = 2; zona_rica("") = 0
pista: Cuentas cuántas hay en total, estén donde estén. Hacen falta las que están juntas.
pista: Convierte cada letra en un 1 o en un −1, guárdalos en una lista, y ya tienes quien busca el mejor tramo.
```

```empieza
def zona_rica(adn):
    cuantas = 0
    for letra in adn:
        if letra == "C" or letra == "G":
            cuantas += 1
    return cuantas
```

```resuelto
def zona_rica(adn):
    puntos = []
    for letra in adn:
        if letra == "C" or letra == "G":
            puntos.append(1)
        else:
            puntos.append(-1)
    return mejor_tramo(puntos)
```

El método no sabe nada de ADN. Lo que has hecho es dar puntos: a favor lo que buscas, y en contra lo que no. Con eso, «dónde hay mucho de algo» es siempre la misma pregunta.

### Un día sí y otro no

A una fotógrafa le ofrecen un trabajo cada día de la semana, cada uno con su pago. Son agotadores: si acepta uno, al día siguiente descansa. Escribe `trabajos`, que recibe los pagos y devuelve lo máximo que puede ganar.

```problema
clase: Darle la vuelta
casos: trabajos([3, 2, 5, 10, 7]) = 15; trabajos([5, 1, 1, 5]) = 10; trabajos([2, 1, 4, 9]) = 11; trabajos([1, 9, 1]) = 9; trabajos([7]) = 7; trabajos([]) = 0
pista: Alternar no siempre es lo mejor: en `[5, 1, 1, 5]` conviene descansar dos días seguidos. Para cada día hay dos opciones. ¿Qué tienes que saber para elegir?
pista: Lo más que se podía ganar hasta ayer, si hoy descansa, y hasta anteayer, si hoy trabaja. Con esos dos números, el de hoy es `max(ayer, anteayer + pago)`.
```

```empieza
def trabajos(pagos):
    pares = 0
    impares = 0
    for i in range(len(pagos)):
        if i % 2 == 0:
            pares += pagos[i]
        else:
            impares += pagos[i]
    return max(pares, impares)
```

```resuelto
def trabajos(pagos):
    anteayer = 0
    ayer = 0
    for pago in pagos:
        hoy = max(ayer, anteayer + pago)
        anteayer = ayer
        ayer = hoy
    return ayer
```

En `mejor_tramo` se guardaba lo mejor que termina hoy. Aquí, lo mejor hasta hoy. Decidir qué se guarda es toda la dificultad: después, el código es una suma y un `max`.

### El tablero redondo

Un juego de mesa tiene las casillas en círculo, y en cada una ganas o pierdes fichas. Entras por donde quieras, avanzas casilla a casilla y sales cuando quieras, sin pasar dos veces por la misma. También puedes no entrar, y te quedas en 0. Escribe `en_circulo`, que recibe la lista y devuelve lo más que puedes ganar. Después de la última casilla viene la primera.

```problema
clase: Combinarlo
casos: en_circulo([5, -3, 5]) = 10; en_circulo([4, -1, 2, -10, 3]) = 8; en_circulo([1, -2, 3, -2]) = 3; en_circulo([1, 2, 3]) = 6; en_circulo([-3, -2, -3]) = 0; en_circulo([]) = 0
pista: Si el tramo da la vuelta por el final, lo que dejas fuera también es un tramo, y ese no da la vuelta. ¿Cómo tiene que ser?
pista: El que **menos** suma. Y el que menos suma es el que más suma si cambias todos los signos. Lo que ganas entonces es `sum(lista)` más eso.
```

```empieza
def en_circulo(lista):
    return mejor_tramo(lista)
```

```resuelto
def en_circulo(lista):
    opuestos = []
    for x in lista:
        opuestos.append(-x)
    return max(mejor_tramo(lista), sum(lista) + mejor_tramo(opuestos))
```

Buscar lo que sobra, en lugar de lo que quieres, es una vuelta que conviene tener a mano. Poner la lista dos veces seguidas parece más fácil, pero con `[1, 2, 3]` daría 12: pasaría dos veces por las mismas casillas.

### Cortar en cada número negativo

Un número negativo siempre resta. Esta función corta el tramo en cuanto encuentra uno.

```rompe
casos: mejor_tramo([1, 2, 3]) = 6; mejor_tramo([4, -9, 5, 1]) = 6; mejor_tramo([-3, -1]) = 0
rompe: [4, -1, 5]
pista: En el segundo caso, ¿cuánto se llevaba al llegar al −9? ¿Convenía seguir?
pista: Pon entre dos números grandes un negativo que quite poco.
```

```rota
def mejor_tramo(lista):
    mejor = 0
    actual = 0
    for x in lista:
        if x < 0:
            actual = 0
        else:
            actual = actual + x
        mejor = max(mejor, actual)
    return mejor
```

Atravesar el −1 cuesta 1, y al otro lado hay 5: el tramo entero suma 8. Esta función se queda con 5. La de la ficha solo corta cuando lo que lleva baja de 0, porque es lo único que ya no ayuda.

En los casos de arriba, o no había negativos, o quitaban tanto que daba igual cortar. Faltaba el término medio.
