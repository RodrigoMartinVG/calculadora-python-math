# Búsqueda lineal y máximo
funcion: buscar_maximo
acompañan: buscar
entradas: lista = [6, 3, 5, 9, 7, 9]
columnas: i, mejor
observar: lista[mejor]
resumen: Recorre una lista recordando solo lo mejor que ha visto.
aprendes: a quedarte con lo mejor de una lista en una sola pasada, y a contestar bien cuando no hay nada que elegir.
siguiente: Aquí hay que mirar todos los números. Si la lista está ordenada, para encontrar uno basta con mirar unos pocos.

## A mano

Un termómetro apunta los grados una vez cada hora, desde las doce de la noche: 6, 3, 5, 9, 7 y 9. ¿**A qué hora** hizo más calor?

La forma torpe es ir hora por hora y comprobar que ninguna la supera. La hora 0 tiene 6 grados: se compara con las seis, y pierde. La hora 1, con otras seis, y también pierde. Hasta llegar a la hora 3, que no pierde con nadie, van 24 comparaciones.

**Recuerda solo la mejor hasta ahora.** Pasa por las horas una vez, y compara cada una nada más que con la que llevas apuntada:

| Hora | Grados | La mejor hasta ahora |
|---|---|---|
| 0 | 6 | La 0, con 6 |
| 1 | 3 | La 0 |
| 2 | 5 | La 0 |
| 3 | 9 | La 3, con 9 |
| 4 | 7 | La 3 |
| 5 | 9 | La 3: empata, y no la supera |

Son 5 comparaciones: una por hora, menos la primera.

**Ahora tú.** Pide a alguien que escriba diez números en papelitos y te los enseñe de uno en uno. No hace falta que recuerdes los diez. ¿Qué dos cosas tienes que recordar para decir al final cuál era el mayor, y en qué lugar salió?

```respuesta
**El mayor hasta ahora, y en qué lugar salió.** Cuando aparece otro más alto, cambian los dos a la vez. Un programa puede volver a mirar la lista, así que le basta con recordar el lugar.
```

```datos
veces(5, "maximo_comparando_todos([6, 3, 5, 9, 7, 9])") = 24
veces(6, "buscar_maximo([6, 3, 5, 9, 7, 9])") = 5
```

## Predecir

La función no devuelve los grados, sino **la posición**: la hora. Con la posición se llega a los grados, `lista[3]`. Con los grados habría que volver a buscar la hora.

```partes
2-3: Si no hay nada, decirlo
4: Empezar con el primero apuntado
5: Pasar por los demás
6-7: Si este gana, apuntarlo
8: Decir dónde está el mejor
```

```predecir
pregunta: Con la lista `[2, 4, 6, 8]`, ¿cuántas veces se ejecuta la línea 7, la que cambia el mejor?
respuesta: 3
comprobar: veces 7 buscar_maximo([2, 4, 6, 8])
si 4: El primero ya está apuntado antes de empezar el bucle.
si 1: El mayor es uno solo, pero antes de llegar a él hay otros que ganan al que llevabas.
pista: Empieza apuntado el 2. ¿Le gana el 4? ¿Y al 4, el 6?
explicacion: Cada número supera a los anteriores, así que cambia en todas las vueltas. Con `[8, 6, 4, 2]` no cambiaría ninguna: el primero ya era el mayor.
```

```repaso
pregunta: Con la lista `{lista}`, ¿cuántas veces cambia `mejor` dentro del bucle de `buscar_maximo`?
comprobar: veces 7 buscar_maximo({lista})
con: [3, 1, 4, 1, 5, 9]; [9, 5, 4, 1]; [1, 2, 2, 3]; [5, 8, 8, 8]; [1, 3, 2, 5, 4, 7, 9]; [4, 6, 5, 7, 6]
pista: Empieza apuntado el primero. Solo cambia cuando llega uno mayor que el apuntado, y no si es igual.
explicacion: Cambia cada vez que llega uno mayor que todos los anteriores. Si es igual, se queda el que estaba.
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
6 si lista[i] is None or lista[mejor] is None: Se compara un número con None, que es nada: aquí falla.
6 si type(lista[i]) != type(lista[mejor]): Se compara un número con un texto: aquí falla.
6 si lista[i] > lista[mejor]: El {lista[i]} es mayor que el {lista[mejor]}, el mejor hasta ahora.
6: El {lista[i]} no es mayor que el {lista[mejor]}, el mejor hasta ahora.
7: El mejor pasa a ser el de la posición {i}.
8: Se vieron todos. El mayor es el {lista[mejor]}, en la posición {mejor}.
fin si not lista: Devuelve None. No había nada que elegir.
fin si type(lista[mejor]) is str: Devuelve {mejor}. Pero comparar textos no es comparar números.
fin si len(lista) > 2 and None not in lista: Devuelve {mejor}. Es la hora de más calor, con {lista[mejor]} grados, y han bastado {veces[6]} comparaciones.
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

En la multiplicación campesina, el **invariante** era una cantidad que no cambiaba. También puede ser una frase como esta, que es verdad en todas las vueltas. Encontrarla es la mejor forma de entender un bucle.

**Cuánto cuesta.** Una comparación por número, menos el primero. Con diez veces más números, diez veces más trabajo. Y hay que mirarlos todos: si dejas uno, podría ser justo el mayor. Que tampoco basta con menos comparaciones se ve en «Variantes».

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

Haz que busque **un valor concreto** y devuelva en qué posición está. Si no está, `None`. A esto se le llama búsqueda lineal: va en línea, de uno en uno.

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

Los cuatro primeros salen bien. En los otros dos, los datos llegan como llegan de verdad.

```limite
buscar_maximo([7]) = 0 | Correcto. Con un solo número el bucle no empieza, y el mejor es el primero.
buscar_maximo([4, 4, 4]) = 0 | Correcto. Si hay empate se queda el primero, porque solo se cambia por uno mayor.
buscar_maximo([-5, -2, -9]) = 1 | Correcto. Si se empezara apuntando un 0, en lugar del primer número, con negativos ganaría siempre ese 0.
buscar_maximo([]) = None | Correcto. No hay máximo, y decirlo es mejor que inventarse uno.
buscar_maximo(["9", "10", "7"]) = 0 | Falla sin avisar. Son textos, y se comparan letra a letra: el «9» va detrás del «1» de «10». Pasa a menudo, porque de un archivo todo llega como texto.
buscar_maximo([3, None, 5]) = TypeError | Falla. A la hora 1 el termómetro no apuntó nada, y con nada no se puede comparar.
```

```arreglo
caso: buscar_maximo(["9", "10", "7"])
pista: El texto «10» no gana al «9», pero el número que hay dentro sí. ¿Qué habría que comparar en la línea 6?
idea: Lo que mide cada elemento, y no el elemento. Podrías escribir `int(…)` en la línea 6, pero otro día querrás comparar el largo, o el precio. Así que la función recibe también con qué medir: `int`, `len` o una que escribas tú.
prueba: buscar_maximo_segun(["9", "10", "7"], int) = 1; buscar_maximo_segun(["sol", "estrella", "luna"], len) = 1; buscar_maximo_segun([3, -8, 5], abs) = 1
cuesta: En cada vuelta mide dos veces, y al mejor ya lo había medido antes. Si medir es lento, conviene guardarlo.
```

```arreglado
buscar_maximo_segun
```

```python-nuevo
Dar una función a otra, `medida()`: Una función también es un dato. Se pasa sin paréntesis, `int` y no `int()`, porque no se quiere usar ahora: la usará quien la recibe.
```

```arreglo
caso: buscar_maximo([3, None, 5])
pista: Los huecos se pueden saltar. Pero si el primero también puede ser un hueco, ¿con cuál se empieza?
idea: Con ninguno. `mejor` empieza siendo `None`, y el primer número que aparezca se apunta sin competir con nadie. De paso, la lista vacía deja de ser un caso aparte.
prueba: buscar_maximo_con_huecos([3, None, 5]) = 2; buscar_maximo_con_huecos([None, -4, -7]) = 1; buscar_maximo_con_huecos([None, None]) = None; buscar_maximo_con_huecos([]) = None
cuesta: Deja de avisar. Si faltan casi todas las horas, la respuesta parece igual de buena.
```

```arreglado
buscar_maximo_con_huecos
```

```python-nuevo
`is` e `is not`: Preguntan si algo es justo eso. Con `None` se usan siempre, en lugar de `==` y `!=`.
```

**Ya sabes** recorrer una lista recordando solo lo que hace falta. Vuelve en la última ficha de esta etapa, donde hay que recordar dos cosas a la vez.

**Hoy** los programas que escriben texto, como los asistentes, dan una puntuación a cada trozo de palabra que podría venir después. La forma más simple de elegir es esta: la posición de la puntuación más alta. Es lo que hace `transformers`, una librería muy usada para esos programas, si ni tú ni el modelo piden otra cosa.

## Variantes

La oficial recuerda uno y hace una pasada. Compárala con la que no recuerda nada, y con otra que organiza un torneo.

### Comparar cada uno con todos

La forma torpe del comienzo. Prueba los números de uno en uno, y se queda con el primero al que nadie supera.

```variante
funcion: maximo_comparando_todos
tipo: Punto de partida
mide: comparaciones = 6; comparaciones = 5
datos: [6, 3, 5, 9, 7, 9]; [1, 2, 3, 4, 5, 6, 7, 8]; [8, 7, 6, 5, 4, 3, 2, 1]
iguales: True
```

```predecir
pregunta: Con `[1, 2, 3, 4]`, ¿cuántas comparaciones hace?
respuesta: 16
comprobar: veces 5 maximo_comparando_todos([1, 2, 3, 4])
si 3: Esas son las de la oficial. Esta no recuerda nada de un número al siguiente.
si 12: Casi. El bucle de dentro pasa por todos, y cada número se compara también consigo mismo.
si 4: Con esas solo descartas el primero.
pista: El mayor es el último, así que hay que probar los cuatro. ¿Con cuántos se compara cada uno?
explicacion: Cuatro por cuatro. Con ocho números serían 64: el doble de números, y cuatro veces más trabajo.
```

Con suerte, si el mayor es el primero, las dos van casi igual. Pero de un método importa lo que hace en el peor caso. Con 1000 números en orden son 999 comparaciones contra 1 000 000.

### Por eliminatorias

Como en un torneo: los números se enfrentan por parejas, y el mayor pasa a la ronda siguiente. Si sobra uno, pasa sin jugar.

```variante
funcion: maximo_por_eliminatorias
tipo: Otra idea
mide: comparaciones = 6; comparaciones = 8
datos: [6, 3, 5, 9, 7, 9]; [1, 2, 3, 4, 5, 6, 7, 8]; [8, 7, 6, 5, 4, 3, 2, 1]
iguales: len(lista) > 0
```

```predecir
pregunta: Con 8 números, ¿cuántas comparaciones hace en total?
respuesta: 7
comprobar: veces 8 maximo_por_eliminatorias([3, 8, 1, 6, 2, 7, 5, 4])
si 4: Esas son las de la primera ronda. Quedan cuatro ganadores.
si 3: Esas son las rondas.
si 8: Con ocho se eliminaría también al ganador.
pista: En la primera ronda hay 4 enfrentamientos. ¿Cuántos hay en la segunda, y en la final?
explicacion: 4, 2 y 1. No es casualidad: cada comparación elimina a uno, y hay que eliminar a siete.
```

Las mismas que la oficial, y ahora se ve por qué **no se puede con menos**. Lo hagas como lo hagas, cada comparación descarta a uno como mucho, y hay que descartar a todos menos al ganador. Con 1000 números son 999.

Lo que cambia es el orden. Los enfrentamientos de una ronda no dependen unos de otros, así que se pueden repartir entre varios ordenadores. Con 1000 números son 10 rondas.

```datos
veces(6, "buscar_maximo(list(range(1000)))") = 999
1000 * 1000 = 1000000
veces(4, "maximo_por_eliminatorias(list(range(1000)))") = 10
```

### Cuál usar

| Si… | Usa |
|---|---|
| Quieres la posición del mayor | `buscar_maximo` |
| Hay que comparar algo que se calcula | `buscar_maximo_segun`, el arreglo de «Llevar al límite» |
| Pueden faltar datos | `buscar_maximo_con_huecos` |
| Los datos están repartidos entre varios ordenadores | La idea de `maximo_por_eliminatorias` |
| Quieres la más fácil de entender, y la lista es corta | `maximo_comparando_todos` |
| Es para un programa tuyo | `max`, o `np.argmax`. Es lo que sigue, «En la práctica» |

## En la práctica

Es de lo que más se hace con una lista, y Python lo trae hecho.

### Lo que se usa

`max`, que da el número y no su posición:

```python
max([6, 3, 5, 9, 7, 9]), max(["sol", "estrella", "luna"], key=len), max([], default=None)
```

```salida
(9, 'estrella', None)
```

Si lo que quieres es la posición, [numpy](libreria/numpy) tiene la tuya:

```python
import numpy as np

grados = np.array([6, 3, 5, 9, 7, 9])
np.argmax(grados)
```

```salida
np.int32(3)
```

Para el menor están `min` y `np.argmin`, que se usan igual.

```python-nuevo
`max()` y `min()`: El mayor y el menor de una lista, o de varios valores: `max(3, 8)` es `8`.
`key=len`: Con qué se mide cada uno. Es la `medida` de tu arreglo: una función, sin paréntesis.
`default=None`: Qué contestar si la lista está vacía.
`np.argmax()`: La posición del mayor. Con un empate, la del primero.
```

### Qué hace distinto

Nada, en el método: las dos pasan una vez y recuerdan el mejor. Lo que cambia es quién da las vueltas. Con la tuya, Python lee dos líneas por cada número. En `np.argmax`, el bucle entero se hace fuera de Python, en un programa ya preparado para eso. Y como en un array todos los números son del mismo tipo, no hay que comprobarlo en cada comparación.

### Cuánto se gana

```ventaja
pregunta: Con 100 000 números, ¿cuánto más rápido será `np.argmax`?
una: buscar_maximo(lista)
otra: np.argmax(A)
crece: números
con: 10, 1000, 10000, 100000
hasta: 1000000
importa: import numpy as np
importa: import random
prepara: lista = [random.randrange(1000000) for _ in range(n)]
prepara: A = np.array(lista)
da: 30 a 3000
al crecer: se dispara
explicacion: Decenas de veces, o más, y las dos hacen las mismas comparaciones. Con diez números puede ganar la tuya: llamar a `numpy` también cuesta, y ahí no hay vueltas que ahorrar.
```

### Qué límites quita

```destinos
buscar_maximo(["9", "10", "7"]) = 0 → max(["9", "10", "7"], key=int) = '10' | Desaparece | Pero hay que decírselo. Sin `key=int` contesta «9», igual que la tuya.
buscar_maximo([3, None, 5]) = TypeError → max([3, None, 5]) = TypeError | Sigue | Tampoco sabe qué hacer con un hueco. Es una decisión, y la tienes que tomar tú.
max([]) = ValueError | Aparece | La tuya da None. `max` da un error si no le dices qué contestar con `default`.
```

### Una costumbre: distinguir el 0 de la nada

Este programa busca un 5 que está en la lista:

```python
lista = [5, 3, 8]
lugar = buscar(lista, 5)
if lugar:
    print("Está en la posición", lugar)
else:
    print("No está")
```

```salida
No está
```

Está, y es el primero. `buscar` ha contestado bien: 0. Pero en un `if`, Python toma el 0 como un «no», y `None` también. El programa solo se equivoca con el primero de la lista, así que puedes probarlo veinte veces sin verlo.

Cambia `if lugar:` por `if lugar is not None:` y vuelve a ejecutarlo. Cuando una función puede contestar `None`, se pregunta por `None` con su nombre.

### Cuándo escribir la tuya

Para el mayor de una lista, nunca. Lo que te llevas es el recorrido. En cuanto hay que recordar algo más, como cuántas veces cambió el mejor, no hay función hecha, y son cinco líneas.

## Resolver

Cuatro problemas, de menos a más, y al final una función con un fallo, para romperla. No hacen falta para seguir.

### La tienda más barata

Un comparador guarda lo que cuesta un mismo libro en varias tiendas. Un 0 quiere decir que no les queda. Escribe `mas_barato`, que recibe los precios y devuelve la posición de la tienda más barata de las que lo tienen. Si no le queda a ninguna, `None`.

```problema
clase: Usarlo
casos: mas_barato([12, 9, 15, 10]) = 1; mas_barato([12, 0, 15, 10]) = 3; mas_barato([0, 20, 5]) = 2; mas_barato([0, 8, 8]) = 1; mas_barato([3, 1]) = 1; mas_barato([7]) = 0; mas_barato([0, 0]) = None
pista: Buscar el menor es cambiar un signo. Pero un 0 ganaría siempre: es un hueco, y hay que saltárselo.
pista: Empieza con `mejor = None`, como en el arreglo de los huecos. El primer precio que no sea 0 se apunta sin competir.
```

```empieza
def mas_barato(precios):
    mejor = 0
    for i in range(1, len(precios)):
        if precios[i] > precios[mejor]:
            mejor = i
    return mejor
```

```resuelto
def mas_barato(precios):
    mejor = None
    for i in range(len(precios)):
        if precios[i] > 0:
            if mejor is None or precios[i] < precios[mejor]:
                mejor = i
    return mejor
```

Apuntar «no queda» con un 0 es una trampa: parece un precio, y muy bueno. Si los datos los guardas tú, usa `None` para lo que no hay.

### Vistas al mar

Los edificios de una calle están en fila, del más cercano al mar al más lejano. Uno tiene vistas si es **más alto que todos** los que tiene delante. Escribe `con_vistas`, que recibe las alturas en ese orden y devuelve cuántos edificios ven el mar.

```problema
clase: Darle la vuelta
casos: con_vistas([3, 5, 2, 4, 8, 8, 9]) = 4; con_vistas([7, 6, 5]) = 1; con_vistas([1, 2, 3]) = 3; con_vistas([5, 5, 5]) = 1; con_vistas([]) = 0
pista: Este código compara cada uno con el de delante. ¿Con quién hay que compararlo de verdad?
pista: Con el más alto hasta ahora. Cada vez que lo supera uno, ese tiene vistas, y pasa a ser el más alto.
```

```empieza
def con_vistas(alturas):
    cuantos = 0
    for i in range(len(alturas)):
        if i == 0 or alturas[i] > alturas[i - 1]:
            cuantos += 1
    return cuantos
```

```resuelto
def con_vistas(alturas):
    cuantos = 0
    mayor = 0
    for altura in alturas:
        if altura > mayor:
            mayor = altura
            cuantos += 1
    return cuantos
```

Has contado cuántas veces cambia el mejor. En la oficial es la línea 7, la que predecías al principio, y uno más: el primero, que siempre ve el mar. Allí era un paso intermedio, y aquí es la respuesta.

### La medalla de plata

En un concurso se ganan y se pierden puntos, y al final no hay empates. Escribe `segundo`, que recibe los puntos de cada participante, dos o más, y devuelve los de quien quedó segundo. Con una sola pasada.

```problema
clase: Darle la vuelta
casos: segundo([3, 9, 7]) = 7; segundo([9, 3, 7]) = 7; segundo([1, 2]) = 1; segundo([2, 1]) = 1; segundo([5, 8, 6, 7]) = 7; segundo([-4, -2, -9]) = -4
pista: Este código solo cambia la plata cuando alguien gana el oro. ¿Qué pasa con uno que supera a la plata y no al oro?
pista: Haz que el nuevo entre por abajo: si supera a la plata, se la queda. Y si después la plata supera al oro, se intercambian. Empieza las dos en `None`: si no, el primero ocupa los dos puestos.
```

```empieza
def segundo(puntos):
    oro = puntos[0]
    plata = puntos[0]
    for x in puntos:
        if x > oro:
            plata = oro
            oro = x
    return plata
```

```resuelto
def segundo(puntos):
    oro = None
    plata = None
    for x in puntos:
        if plata is None or x > plata:
            plata = x
        if oro is None or plata > oro:
            oro, plata = plata, oro
    return plata
```

Con dos cosas que recordar, lo difícil es que ninguna se quede atrás. Entrar por abajo y subir vale también para los tres primeros, o para todos: así se ordena una lista entera en «Orden por inserción».

### La nota que más se repite

Una profesora tiene las notas de un examen, todas enteras y de 0 a 10. Quiere saber cuál se repite más. Si hay empate, la más baja. Escribe `mas_repetida`.

```problema
clase: Combinarlo
casos: mas_repetida([7, 5, 7, 9, 5, 7]) = 7; mas_repetida([10, 0, 10]) = 10; mas_repetida([8, 4]) = 4; mas_repetida([6]) = 6; mas_repetida([3, 0, 0]) = 0
pista: Solo hay once notas posibles. En la criba había una casilla por número. ¿Qué guardarías aquí en cada una?
pista: Cuántas veces ha salido. Con las once casillas llenas, la pregunta es en cuál está el número más grande, y para eso ya tienes `buscar_maximo`.
```

```empieza
def mas_repetida(notas):
    veces = [0] * 11
    return veces
```

```resuelto
def mas_repetida(notas):
    veces = [0] * 11
    for nota in notas:
        veces[nota] += 1
    return buscar_maximo(veces)
```

Aquí la posición no lleva a la respuesta: **es** la respuesta. Y el empate sale solo, porque `buscar_maximo` se queda con el primero, que es la nota más baja. A la que más se repite se la llama **moda**.

### El mayor, desde cero

Esta función apunta el mayor que ha visto. Como todavía no ha visto ninguno, empieza por el 0.

```rompe
casos: buscar_maximo([3, 9, 4]) = 1; buscar_maximo([5]) = 0; buscar_maximo([]) = None
rompe: [-5, -2, -8]
pista: Para que un número se apunte tiene que ser mayor que el apuntado. ¿Cuál es el primero con el que se compara?
pista: ¿Y si ninguno de la lista es mayor que 0?
```

```rota
def buscar_maximo(lista):
    mejor = None
    mayor = 0
    for i in range(len(lista)):
        if lista[i] > mayor:
            mayor = lista[i]
            mejor = i
    return mejor
```

Si todos son negativos, ninguno le gana al 0, y contesta que la lista no tiene mayor. Las temperaturas de una semana entera bajo cero la rompen. La de la ficha empieza por el primero de la lista, que siempre es uno de verdad.

Inventarse un valor para empezar es arriesgado, porque puede ganarles a todos.
