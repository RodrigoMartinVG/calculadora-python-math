# Vectores
funcion: producto_escalar
entradas: u = [4, 2], v = [1, 3]
columnas: i, total
resumen: Combina dos listas en un solo número, que dice cuánto apuntan hacia el mismo lado.
aprendes: a recorrer dos listas a la vez, por sus posiciones, y a resumirlas en un número.
siguiente: Las filas de una tabla ya son listas. Las columnas, todavía no: hay que darle la vuelta.

## A mano

Vas en bici. Cada minuto avanzas 4 calles hacia el este y 2 hacia el norte. Sopla un viento que empuja 1 hacia el este y 3 hacia el norte. ¿Te ayuda, te frena o te viene **de lado**?

La forma torpe es dibujar las dos flechas y medir el ángulo que forman. Si es menor que un ángulo recto, ayuda, y si es mayor, frena. Pero hay que dibujar con cuidado, y otra vez con cada viento.

**Compara lo que avanzáis en la misma dirección.** Hacia el este, 4 y 1. Hacia el norte, 2 y 3. Se multiplica cada pareja y se suma todo:

| Viento | Este | Norte | En total | |
|---|---|---|---|---|
| 1 y 3 | 4 × 1 | 2 × 3 | **10** | Ayuda |
| −3 y 1 | 4 × −3 | 2 × 1 | **−10** | Frena |
| −1 y 2 | 4 × −1 | 2 × 2 | **0** | De lado |

Dos multiplicaciones por viento, y ningún dibujo. El signo dice si ayuda o frena, y el 0, que viene justo de lado.

Una lista que dice cuánto se avanza en cada dirección, como `[4, 2]`, se llama **vector**. Y esta cuenta, **producto escalar**.

**Ahora tú**, con un viento de 2 hacia el este y −4 hacia el norte. Después dibuja las dos flechas en papel cuadriculado, y mira el ángulo.

```respuesta
4 × 2 + 2 × −4 = **0**. Viene justo de lado, y las dos flechas forman un ángulo recto.
```

```datos
producto_escalar([4, 2], [1, 3]) = 10
producto_escalar([4, 2], [-3, 1]) = -10
producto_escalar([4, 2], [-1, 2]) = 0
producto_escalar([4, 2], [2, -4]) = 0
```

## Predecir

Hay que recorrer dos listas a la vez. Por eso el bucle no va por los valores, sino por las **posiciones**: 0, 1, 2…

```partes
2: Empezar sin nada
3: Pasar por las posiciones, de una en una
4: Multiplicar la pareja, y sumarla
5: Entregar el total
```

La misma cuenta sirve para la compra: cuántos te llevas de cada cosa, por lo que vale cada una.

```predecir
pregunta: Te llevas 3 panes, ningún jamón y 2 quesos. Valen 1, 50 y 5. ¿Cuánto da `producto_escalar([3, 0, 2], [1, 50, 5])`?
respuesta: 13
comprobar: ultimo total producto_escalar([3, 0, 2], [1, 50, 5])
si 63: El 50 se multiplica por 0. No te llevas ningún jamón.
si 280: Esas son las dos sumas multiplicadas, 5 × 56. Aquí se multiplica cada pareja, y se suma después.
pista: Son tres parejas: 3 y 1, 0 y 50, 2 y 5.
explicacion: 3 × 1 + 0 × 50 + 2 × 5 = 13. El 50 no influye, por grande que sea: de eso te llevas 0.
```

```repaso
pregunta: ¿Cuánto da `producto_escalar({u}, {v})`?
comprobar: ultimo total producto_escalar({u}, {v})
con: [2, 1, 4], [3, 10, 1]; [1, -1], [5, 5]; [0, 6, 1], [9, 2, 3]; [2, 2, 2], [1, 2, 3]; [3, 4], [3, 4]; [5, 0, 1], [2, 8, -4]
pista: Multiplica los que están en el mismo sitio de cada lista, y suma los resultados.
explicacion: Se multiplica cada pareja, los dos que están en el mismo sitio, y se suma todo. Si uno de los dos es 0, esa pareja no cuenta.
```

## Ejecutar

Al llegar al final aparece en azul la **sombra** de `v` sobre la línea de `u`: la parte del viento que va en tu dirección. Arrastra la punta de `v`, o muévela con las flechas del teclado, hasta que el producto dé 0. Hay varias posiciones.

```frases
2: total empieza en 0: todavía no se sumó nada.
3 si not u: Las listas están vacías: el bucle no empieza.
3 si veces[3] == 1: Se empieza por la posición 0.
3 si i == len(u) - 1: No quedan posiciones: el bucle termina.
3: Se pasa a la posición {i + 1}.
4 si i >= len(v): La lista v no tiene posición {i}: aquí falla.
4: En la posición {i} están {u[i]} y {v[i]}. Su producto, {u[i] * v[i]}, se suma a {total}.
5: El resultado está en total: {total}.
fin si len(u) == len(v) == 2 and total > 0: Devuelve {total}. Es positivo: el viento, que es v, ayuda.
fin si len(u) == len(v) == 2 and total < 0: Devuelve {total}. Es negativo: el viento, que es v, frena.
fin si len(u) == len(v) == 2 and any(u) and any(v): Devuelve {total}. El viento, que es v, viene justo de lado.
```

## Entender

**Por qué da 0 cuando son perpendiculares.** El resultado es el largo de `u` por el largo de la sombra que `v` deja sobre ella. Si las dos van hacia el mismo lado, la sombra es larga y el número, grande. Si forman un ángulo recto, no hay sombra. Y si `v` va hacia atrás, la sombra cae del otro lado y el resultado es negativo.

**Por qué sirve con más de dos números.** Al código le da igual cuántas posiciones haya. Un dron tiene tres: este, norte y arriba. Con 300 ya no hay dibujo posible, pero la cuenta sigue diciendo si dos listas van hacia el mismo lado.

**Cuánto cuesta.** Una multiplicación y una suma por posición. Con listas de un millón, son un millón de vueltas.

```lineas
1: Define la función `producto_escalar`, que recibe dos listas.
2: Lo que se lleva sumado. Empieza en 0.
3: Recorre las posiciones de `u`, de la 0 a la última.
4: Multiplica los dos números de esa posición y suma el resultado a `total`.
5: Devuelve la suma.
```

```python-nuevo
`len()`: Dice cuántos elementos tiene una lista: `len([4, 2, 7])` es `3`. Con `range(len(u))` se recorren sus posiciones: 0, 1 y 2.
`+=`: Suma a lo que ya había. `total += 5` es lo mismo que `total = total + 5`. Hay uno por cada operación: `-=`, `*=`, `//=`…
```

## Cambiar

Ahora `u` y `v` son dos **puntos** del plano. Haz que devuelva la distancia que los separa, al cuadrado. En cada posición, resta los dos números y multiplica el resultado por sí mismo.

```cambiar
funcion: distancia_cuadrada
pista: Guarda la resta con un nombre, por ejemplo `diferencia = u[i] - v[i]`. A `total` se le suma `diferencia * diferencia`.
casos: distancia_cuadrada([0, 0], [3, 4]) = 25; distancia_cuadrada([1, 2], [1, 2]) = 0; distancia_cuadrada([5, 1], [2, 5]) = 25; distancia_cuadrada([1, 1, 1], [2, 3, 4]) = 14
```

```inicio
def distancia_cuadrada(u, v):
    total = 0
    for i in range(len(u)):
        total += u[i] * v[i]
    return total
```

```solucion
def distancia_cuadrada(u, v):
    total = 0
    for i in range(len(u)):
        diferencia = u[i] - v[i]
        total += diferencia * diferencia
    return total
```

Es el teorema de Pitágoras, y sirve igual con 2 números que con 300. Mide lo lejos que están dos listas; el producto escalar, si van hacia el mismo lado.

## Llevar al límite

El algoritmo da por hecho que las dos listas miden lo mismo, y que sumar no pierde nada. Las dos cosas pueden fallar.

```limite
producto_escalar([], []) = 0 | Correcto. Sin nada que sumar, queda el 0 del principio.
producto_escalar([1, 2], [3, 4, 5]) = 11 | Falla sin avisar. El 5 sobra y nadie lo mira, porque el bucle solo recorre `u`. Al revés, con la larga delante, sí da un error: `v` no tiene posición 2.
producto_escalar([0.1, 0.2, 0.3], [1, 1, 1]) = 0.6000000000000001 | Falla por muy poco. Debería dar 0,6. En cada suma se pierde algo, y con muchas se nota.
```

```arreglo
caso: producto_escalar([1, 2], [3, 4, 5])
pista: Si a una lista le falta un número, no hay forma de saber cuál. ¿Cuándo conviene darse cuenta?
idea: Antes de empezar se comparan los largos. Si no coinciden, se niega y dice por qué. Da igual cuál de las dos sea la larga: el aviso es el mismo.
prueba: producto_escalar_seguro([1, 2], [3, 4, 5]) = ValueError; producto_escalar_seguro([3, 4, 5], [1, 2]) = ValueError; producto_escalar_seguro([4, 2], [1, 3]) = 10; producto_escalar_seguro([], []) = 0
```

```arreglado
producto_escalar_seguro
```

```arreglo
caso: producto_escalar([0.1, 0.2, 0.3], [1, 1, 1])
pista: El ordenador guarda unas 16 cifras de cada decimal. Al sumar, las que no caben se pierden. ¿Se puede saber cuánto se ha perdido?
idea: Se mira cuánto ha crecido el total de verdad, y se compara con lo que querías añadir. La diferencia es lo perdido. Se guarda, y se suma con el número siguiente.
prueba: producto_escalar_sin_perder([0.1, 0.2, 0.3], [1, 1, 1]) = 0.6; producto_escalar_sin_perder([0.1] * 1000, [1] * 1000) = 100.0; producto_escalar_sin_perder([4, 2], [1, 3]) = 10
cuesta: Tres cuentas más por vuelta. Y solo arregla las sumas: 0.1 × 3 ya da 0.30000000000000004 al multiplicar, porque el 0.1 no se guarda exacto, y eso no lo recupera.
```

```arreglado
producto_escalar_sin_perder
```

**Ya sabes** recorrer dos listas a la vez y resumirlas en un número. Vuelve dentro de dos fichas: multiplicar matrices es hacer muchos productos escalares.

**Hoy** así se busca por parecido. pgvector, que añade esa búsqueda a la base de datos PostgreSQL, guarda cada texto o cada foto como una lista de números, y tiene un signo solo para esta cuenta: `<#>`. La da con el signo cambiado, para que lo más parecido salga primero.

## Variantes

La oficial va por posiciones. Compárala con la forma en que se suele escribir, y con otra que llega al mismo número midiendo solo distancias.

### Emparejar en lugar de contar

Las posiciones no le importan a nadie: solo sirven para sacar las parejas. `zip` las da ya hechas.

```variante
funcion: producto_escalar_emparejando
tipo: Escrita de otra forma
datos: [4, 2], [1, 3]; [3, 0, 2], [1, 50, 5]
iguales: len(u) == len(v)
```

```predecir
pregunta: Con `[5, 0, 2]` y `[1, 9, 3]`, ¿cuánto vale `b` en la última vuelta?
respuesta: 3
comprobar: ultimo b producto_escalar_emparejando([5, 0, 2], [1, 9, 3])
si 2: Ese es `a`, que viene de la primera lista.
si 9: Esa es la segunda pareja, y falta una.
pista: En cada vuelta, `a` sale de la primera lista y `b`, de la segunda.
explicacion: Las parejas son 5 y 1, 0 y 9, 2 y 3. En la última, `a` es 2 y `b` es 3.
```

Con `strict=True`, si una lista se acaba antes que la otra, da un error. Es el arreglo de «Llevar al límite», en dos palabras.

```python-nuevo
`zip()`: Empareja dos listas: primero da los dos primeros, después los dos segundos… Con `for a, b in zip(u, v)` se saca cada pareja a dos variables.
`strict=True`: Que avise si no miden lo mismo. Si no se pone, `zip` se para cuando se acaba la más corta, y lo que sobra se ignora.
```

### Medir solo distancias

Un albañil comprueba una esquina sin medir ángulos. Marca 3 metros en una pared y 4 en la otra. Si entre las dos marcas hay 5, es recta, porque 9 + 16 = 25. Si hay menos, la esquina es más cerrada; si hay más, más abierta. Eleva al cuadrado lo que midas y réstaselo a 25. Lo que queda **es** el doble del producto escalar, y por eso el código termina dividiendo entre 2.

```variante
funcion: producto_con_distancias
tipo: Otra idea
mide: multiplicaciones = 4; multiplicaciones = 6 + 7 + 8
datos: [4, 2], [1, 3]; [3, 0], [0, 4]; [1, 2, 3], [4, 5, 6]
iguales: len(u) == len(v)
```

```predecir
pregunta: Con `[3, 0]` y `[0, 4]`, las dos paredes, ¿cuánto vale `separacion` al terminar?
respuesta: 25
comprobar: ultimo separacion producto_con_distancias([3, 0], [0, 4])
si 5: Esa es la distancia. Aquí se guarda al cuadrado, y así no hay que sacar raíces.
si 0: Ese es el resultado final. `separacion` es solo una de sus tres partes.
pista: En la primera posición, 3 − 0. En la segunda, 0 − 4. Cada una se multiplica por sí misma.
explicacion: 9 + 16 = 25. Los dos largos al cuadrado también son 9 y 16. Al restar queda 0: la esquina es recta.
```

Multiplica el triple, así que no se usa para ir más rápido. Lo que sirve es su última línea, cuando solo puedes medir distancias. Y deja ver por qué el producto habla de ángulos: si las flechas no cambian de largo, cuanto más juntas están las puntas, mayor es.

Divide con `//` porque, con enteros, esa resta siempre es par. Con decimales hay que poner `/`.

### Cuál usar

| Si… | Usa |
|---|---|
| Quieres entender la cuenta | `producto_escalar` |
| Las listas llegan de fuera, y pueden no medir lo mismo | `producto_escalar_seguro`, o `zip` con `strict=True` |
| La escribes en un programa tuyo | La forma de `producto_escalar_emparejando` |
| Son muchos decimales y tienen que cuadrar | `producto_escalar_sin_perder`, el arreglo de «Llevar al límite», o `math.sumprod` |
| Solo sabes distancias | `producto_con_distancias`, su última línea |
| Son listas de miles de números | `u @ v`, de `numpy`. Es lo que sigue, «En la práctica» |

## En la práctica

Python trae esta cuenta, y `numpy` tiene un signo para ella.

### Lo que se usa

`@`, de [numpy](libreria/numpy), entre dos arrays:

```python
import numpy as np

u = np.array([4, 2])
v = np.array([1, 3])
u @ v
```

```salida
np.int32(10)
```

`np.int32(10)` es 10: lo demás dice qué tipo de entero usa `numpy`. En tu ordenador es fácil que ponga `int64`.

Y si no hay más que una cuenta, `math.sumprod`, que viene con Python y recibe listas normales:

```python
import math

math.sumprod([4, 2], [1, 3])
```

```salida
10
```

```python-nuevo
`np.array()`: Convierte una lista en un array de `numpy`.
`@`: Entre dos arrays con una sola dirección, el producto escalar.
`math.sumprod()`: El producto escalar de dos listas. El nombre es «suma de productos».
```

### Qué hace distinto

Es la misma cuenta. `numpy` guarda los números juntos y todos del mismo tipo, así que puede multiplicarlos de un tirón, sin que Python mire uno por uno qué son. `math.sumprod` va por otro lado: con decimales lleva aparte lo que se pierde al sumar, como el segundo arreglo, y además lo que se pierde al multiplicar.

### Cuánto se gana

```ventaja
pregunta: Con listas de 100 000 números, ¿cuánto más rápido será `@`?
una: producto_escalar(u, v)
otra: a @ b
crece: números
con: 2, 10, 100, 1000, 10000, 100000
hasta: 200000
importa: import numpy as np
importa: import random
prepara: u = [random.randrange(100) for _ in range(n)]
prepara: v = [random.randrange(100) for _ in range(n)]
prepara: a = np.array(u)
prepara: b = np.array(v)
da: 15 a 500
al crecer: se detiene
explicacion: Con dos números gana la tuya: llamar a `numpy` cuesta más que hacer la cuenta. Con cien ya compensa, y con miles son decenas de veces. Después ya no crece: los dos hacen el doble de trabajo con el doble de números. Aquí las listas ya estaban convertidas en arrays. Convertirlas también cuesta: si es para una sola cuenta, mejor `math.sumprod`.
```

### Qué límites quita

```destinos
producto_escalar([1, 2], [3, 4, 5]) = 11 → np.array([1, 2]) @ np.array([3, 4, 5]) = ValueError | Avisa | Compara los largos antes de empezar. `math.sumprod` también.
producto_escalar([0.1, 0.2, 0.3], [1, 1, 1]) = 0.6000000000000001 → math.sumprod([0.1, 0.2, 0.3], [1, 1, 1]) = 0.6 | Desaparece | Guarda lo que se pierde. Con `@` no se puede contar con eso.
int(np.array([100000]) @ np.array([100000])) = 1410065408 | Aparece | Tenía que dar 10 000 000 000. Un entero de Python crece lo que haga falta. Los de `numpy` tienen un sitio fijo: aquí, en el navegador, hasta unos 2000 millones, y en casi todos los ordenadores, 19 cifras. Si no cabe, sale otro número, y nadie avisa.
```

### Una costumbre: guardar cada dato con su nombre

`[3, 1, 4]` y `[2, 10, 1]` son una compra. ¿Cuánto vale el queso? Hay que acordarse de que iba segundo. Y si alguien ordena una lista y no la otra, sale otro total, y ningún error. Mejor que cada número lleve su nombre:

```python
compra = {"pan": 3, "queso": 1, "huevos": 4}
precios = {"huevos": 1, "pan": 2, "queso": 10}

total = 0
for cosa in compra:
    total += compra[cosa] * precios[cosa]
total
```

```salida
20
```

Los precios están en otro orden, y da igual. Si faltara uno, daría un `KeyError` con su nombre. Las listas a secas se dejan para cuando el lugar significa algo, como este y norte, o para el momento de hacer la cuenta.

```python-nuevo
Un diccionario escrito a mano: En `{"pan": 3}`, delante de los dos puntos va el nombre, y detrás, su valor. Con `compra["pan"]` se lee ese valor, y `for cosa in compra` va dando los nombres. Los usarás mucho en la etapa 7, y en la 11 construirás uno por dentro.
```

### Cuándo escribir la tuya

Casi nunca: `math.sumprod` viene con Python y hace lo mismo con más cuidado. Lo que te llevas es saber leerla. Cuando un programa dice que dos textos se parecen 0,83, ahora sabes qué ha multiplicado, y que un 0 no es un error.

## Resolver

Cuatro problemas, de menos a más, y al final una función con un fallo, para romperla. No hacen falta para seguir.

### El balancín

En un balancín, un niño que pesa poco puede con uno que pesa más, si se sienta más lejos del centro. Lo que empuja cada uno es su peso por su distancia. Los de la izquierda tienen la distancia en negativo. Escribe `en_equilibrio`, que recibe los pesos y los lugares, y devuelve si queda quieto: `True` o `False`.

```problema
clase: Usarlo
casos: en_equilibrio([20, 40], [-2, 1]) = True; en_equilibrio([30, 30], [-1, 2]) = False; en_equilibrio([10, 20, 40], [-4, -2, 2]) = True; en_equilibrio([25, 25], [-3, 3]) = True; en_equilibrio([15], [1]) = False; en_equilibrio([15], [-1]) = False
pista: ¿Cuánto empuja cada uno? ¿Y cuánto tienen que sumar todos para que no se mueva?
pista: Es el producto escalar de los pesos por los lugares. Tiene que dar 0.
```

```empieza
def en_equilibrio(pesos, lugares):
    return sum(lugares) == 0
```

```resuelto
def en_equilibrio(pesos, lugares):
    return producto_escalar(pesos, lugares) == 0
```

El 0 dice que nadie gana: ni la izquierda ni la derecha. En la bici, ni ayuda ni frena. Es la misma cuenta, y la misma respuesta.

### El código de barras

Al pasar un producto por la caja, el lector comprueba que lo ha leído bien. El código tiene 13 cifras. La primera se multiplica por 1, la segunda por 3, la tercera por 1, la cuarta por 3… Si la suma acaba en 0, está bien. Escribe `codigo_valido`, que recibe una lista con las 13 cifras y devuelve `True` o `False`.

```problema
clase: Usarlo
casos: codigo_valido([9, 7, 8, 0, 3, 0, 6, 4, 0, 6, 1, 5, 7]) = True; codigo_valido([9, 7, 8, 0, 3, 0, 6, 4, 0, 6, 1, 7, 5]) = False; codigo_valido([4, 0, 0, 6, 3, 8, 1, 3, 3, 3, 9, 3, 1]) = True; codigo_valido([4, 0, 0, 6, 3, 8, 1, 3, 3, 3, 9, 3, 2]) = False
pista: Falta una lista: la de los números por los que se multiplica. ¿Cómo la harías sin escribirla entera?
pista: `[1, 3] * 6 + [1]` tiene 13 números. Y para saber si algo acaba en 0, mira lo que sobra al dividir entre 10.
```

```empieza
def codigo_valido(cifras):
    pesos = [1] * 13
    return producto_escalar(cifras, pesos) % 10 == 0
```

```resuelto
def codigo_valido(cifras):
    pesos = [1, 3] * 6 + [1]
    return producto_escalar(cifras, pesos) % 10 == 0
```

Si todas valieran lo mismo, cambiar de sitio dos cifras vecinas no se notaría. Con el 1 y el 3 casi siempre se nota. Se escapa cuando las dos se llevan 5, como un 1 y un 6: la suma cambia en 10, y sigue acabando igual.

### ¿Es recta la esquina?

Tienes el plano de una casa, y cada esquina es un punto. Escribe `esquina_recta`, que recibe tres puntos seguidos, `a`, `b` y `c`, y devuelve si la pared que va de `b` a `a` y la que va de `b` a `c` forman un ángulo recto: `True` o `False`.

```problema
clase: Darle la vuelta
casos: esquina_recta([0, 3], [0, 0], [4, 0]) = True; esquina_recta([2, 5], [1, 1], [5, 0]) = True; esquina_recta([0, 0], [1, 1], [2, 2]) = False; esquina_recta([4, 2], [0, 0], [1, 3]) = False; esquina_recta([1, 2, 3], [1, 2, 0], [5, 2, 0]) = True
pista: Un punto no es una flecha. La flecha que va de `b` a `a` es lo que hay que avanzar: `a[i] - b[i]` en cada posición.
pista: Con las dos flechas, haz el producto escalar. Puedes restar y multiplicar en la misma línea.
```

```empieza
def esquina_recta(a, b, c):
    total = 0
    for i in range(len(b)):
        total += a[i] * c[i]
    return total == 0
```

```resuelto
def esquina_recta(a, b, c):
    total = 0
    for i in range(len(b)):
        total += (a[i] - b[i]) * (c[i] - b[i])
    return total == 0
```

El último caso tiene tres números por punto: es una pared que sube. El código es el mismo. Con enteros, la respuesta es exacta; con decimales, habría que preguntar si está muy cerca de 0.

### ¿Quién tiene tus gustos?

Tú y otras personas habéis puntuado las mismas películas, de −5 a 5. Escribe `quien_se_parece`, que recibe tus notas y una tabla con las de los demás, una fila por persona, y devuelve la posición de quien más se parece a ti. Coincidir en una película que os encanta, o que odiáis, cuenta más que en una que os da igual. Llevaros la contraria resta. Si hay empate, la primera.

```problema
clase: Combinarlo
casos: quien_se_parece([5, -3, 4], [[4, -2, 5], [-5, 5, 0], [0, 1, 1]]) = 0; quien_se_parece([5, -5], [[1, 1], [-2, 3], [3, -4]]) = 2; quien_se_parece([1, 1], [[2, 3], [3, 2]]) = 0; quien_se_parece([1, 1], [[-5, -5], [-1, -1]]) = 1
pista: Una película que os gusta a los dos suma. Una que odiáis los dos, también. Y si a uno le gusta y al otro no, resta. ¿Qué cuenta hace eso?
pista: Recorre las posiciones de la tabla y recuerda cuál va ganando. No recuerdes su puntuación: recuerda su posición.
```

```empieza
def quien_se_parece(mias, demas):
    mejor = 0
    for i in range(len(demas)):
        if sum(demas[i]) > sum(demas[mejor]):
            mejor = i
    return mejor
```

```resuelto
def quien_se_parece(mias, demas):
    mejor = 0
    for i in range(len(demas)):
        if producto_escalar(mias, demas[i]) > producto_escalar(mias, demas[mejor]):
            mejor = i
    return mejor
```

Es la idea de muchos programas que recomiendan. Tiene una trampa: quien pone siempre 5 y −5 gana con facilidad, porque sus números son grandes. Para evitarlo se divide entre lo que miden las dos flechas, y queda solo la dirección.

### Con el primero ya sumado

Esta función empieza el total con el primer producto, en lugar de con 0. Después suma los demás.

```rompe
casos: producto_escalar([1, 2, 3], [4, 5, 6]) = 32; producto_escalar([5], [3]) = 15; producto_escalar([0, 0], [7, 8]) = 0
vale: len(u) == len(v) | Las dos listas tienen que medir lo mismo.
rompe: [], []
pista: ¿Qué línea se ejecuta siempre, midan lo que midan las listas?
pista: Con listas de un solo número acierta. ¿Hay listas más cortas todavía?
```

```rota
def producto_escalar(u, v):
    total = u[0] * v[0]
    for i in range(1, len(u)):
        total += u[i] * v[i]
    return total
```

Con dos listas vacías se pide la primera casilla, y no la hay. La de la ficha empieza en 0 y no da ninguna vuelta: contesta 0.

Una lista vacía parece un caso inventado, pero llega sola: es lo que queda cuando se han quitado todos los elementos. Es a las listas lo que el 0 a los números.
