# Búsqueda binaria
funcion: buscar_ordenada
entradas: lista = [2, 5, 8, 12, 16, 23, 38, 41, 47, 56, 60, 72, 81, 90, 95], x = 60
columnas: desde, hasta, medio
resumen: Encuentra un valor en una lista ordenada descartando la mitad cada vez.
aprendes: a buscar en una lista ordenada sin mirarla entera, y a no fallar en los bordes.
siguiente: Todo esto vale porque la lista está en orden. Falta saber ponerla.

## A mano

Tienes 15 cómics de una colección, ordenados por su número. ¿Está el 60? En el estante solo se ven los lomos, y son todos iguales: para saber qué número es uno, hay que sacarlo.

La forma torpe es ir sacándolos desde la izquierda. El 60 sale en el puesto 11. Y si buscas uno que no tienes, puede que los saques todos.

**Saca el del medio.** Es el 41, y buscas el 60. Como están en orden, los siete de su izquierda son todavía menores: descartados, sin tocarlos.

| Sacas el del medio de | Es | Quedan |
|---|---|---|
| Los 15 | El 41: menor | Los 7 de su derecha |
| Esos 7 | El 72: mayor | Los 3 de su izquierda |
| Esos 3 | El 56: menor | El de su derecha |
| Ese | El 60 | |

Cuatro cómics fuera, en lugar de 11.

Es lo mismo que hacías en la raíz cuadrada entera: partir el hueco por la mitad. Allí el hueco era de números, y aquí es de posiciones.

**Ahora tú.** Pide a alguien que piense un número del 1 al 100, y que a cada intento te diga «es ese», «es mayor» o «es menor». Propón siempre el del medio y cuenta los intentos. ¿Cuántos necesitas como mucho?

```respuesta
Como mucho, **7**. Con cada intento queda menos de la mitad: de 100 pasan a quedar 50, 25, 12, 6, 3 y 1. Con 7 preguntas se podría llegar hasta 127 números.
```

```datos
vueltas("buscar_ordenada([2, 5, 8, 12, 16, 23, 38, 41, 47, 56, 60, 72, 81, 90, 95], 60)") = 4
buscar([2, 5, 8, 12, 16, 23, 38, 41, 47, 56, 60, 72, 81, 90, 95], 60) + 1 = 11
2**7 - 1 = 127
max(vueltas(f"buscar_ordenada({list(range(1, 101))}, {x})") for x in range(1, 101)) = 7
```

## Predecir

`desde` y `hasta` son las posiciones entre las que todavía puede estar el valor.

```partes
2-3: Puede estar en cualquier sitio
4: Seguir mientras quede alguno
5: Elegir el del medio
6-7: Si es ese, ya está
8-9: Si es menor, fuera él y toda su izquierda
10-11: Si es mayor, fuera él y toda su derecha
12: No quedó ninguno: no está
```

```predecir
pregunta: Con 15 números hacen falta 4 vueltas como mucho. ¿Y con 1000?
respuesta: 10
comprobar: vueltas buscar_ordenada(range(1000), 999)
si 500: Eso sería descartar solo una mitad. En la vuelta siguiente se vuelve a partir.
si 9: Esas son las veces que se parte. Cuando queda uno solo, todavía hay que mirarlo.
pista: Escribe cuántos quedan en cada vuelta: 1000, 500, 250… hasta 1. ¿Cuántos números has escrito?
explicacion: Cada vuelta deja la mitad o menos: 1000, 500, 250, 125, 62, 31, 15, 7, 3, 1. Son 10 vueltas.
```

```repaso
pregunta: ¿Cuántas vueltas da el bucle de `buscar_ordenada({lista}, {x})`?
comprobar: vueltas buscar_ordenada({lista}, {x})
con: [2, 5, 8, 12, 16, 23, 38], 23; [2, 5, 8, 12, 16, 23, 38], 12; [2, 5, 8, 12, 16, 23, 38], 16; [1, 3, 5, 7], 7; [10, 20, 30, 40, 50], 10; [1, 2, 3, 4, 5, 6, 7, 8], 8; [4, 6, 9], 5
pista: Cada vuelta mira el del medio de los que quedan. Si quedan dos, mira el primero de ellos.
explicacion: Cada vuelta mira el del medio y descarta una mitad, y a él también. Acaba al encontrarlo, o cuando no queda ninguno.
```

## Ejecutar

La línea de puntos marca la altura del valor que se busca. Las barras que se apagan ya están descartadas. Prueba con `x = 95`, que es el último, y con `x = 61`, que no está.

```frases
2: Puede estar en cualquier parte. La primera posición posible es la 0.
3 si len(lista) == 0: La lista está vacía: la última posición sería la −1, antes que la primera.
3: La última posición posible es la {len(lista) - 1}.
4 si desde > hasta: No queda ninguna posición donde pueda estar el {x}.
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
fin si len(lista) == 0: Devuelve None. No había ninguno donde buscar.
fin si veces[7] and medio + 1 > veces[5]: Devuelve {medio}. El {x} está. Han bastado {veces[5]} miradas, en lugar de {medio + 1}.
fin si veces[7] and veces[5] == 1: Devuelve {medio}. El {x} está, y ha salido a la primera.
fin si veces[7]: Devuelve {medio}. El {x} está, y ha salido con {veces[5]} miradas.
fin si x in lista: Devuelve None. Pero el {x} sí está: la lista no estaba en orden.
fin: Devuelve None. El {x} no está, y para saberlo han bastado {veces[5]} miradas de {len(lista)}.
```

```comparar
mide: números mirados
De uno en uno: {next((k + 1 for k in range(len(lista)) if lista[k] == x), len(lista))}
Por el del medio: {veces[5]}
```

## Entender

**Por qué se puede descartar la mitad.** Como la lista está ordenada, mirar un número informa de todos los que tiene a un lado. Si el del medio es menor que el que buscas, los de su izquierda lo son también.

**Qué es verdad en todas las vueltas.** Si el valor está en la lista, está entre `desde` y `hasta`. Cada vuelta descarta solo posiciones en las que no puede estar.

**Por qué termina.** El `+ 1` y el `- 1` sacan siempre al del medio. Así el tramo es más corto en cada vuelta, y acaba vacío aunque el valor no esté. Sin ellos, con dos posiciones se quedaría dando vueltas para siempre.

**Cuánto cuesta.** Del 1 al 100, 7 intentos como mucho. Con un millón de números, 20 vueltas, y con dos millones, 21. Ya te pasó en la multiplicación campesina, al partir un número por la mitad. Ahora pasa con una lista: con diez veces más datos, tres o cuatro vueltas más.

```datos
vueltas("buscar_ordenada(range(1, 101), 100)") = 7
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

Cuando el valor no está, haz que diga **en qué posición habría que ponerlo** para que la lista siga ordenada. Es el hueco del estante donde va un cómic nuevo.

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
buscar_ordenada(range(1000000), 999999) = 999999 | Correcto, y con 20 vueltas para un millón de números.
buscar_ordenada([4, 4, 4, 4], 4) = 1 | Falla si querías el primero. Con repetidos da uno cualquiera, el que le cae en medio.
buscar_ordenada([9, 2, 5], 9) = None | Falla. El 9 está, pero la lista no está en orden. Miró el 2, creyó que a su izquierda todos eran menores, y lo descartó.
```

```arreglo
caso: buscar_ordenada([4, 4, 4, 4], 4)
pista: Has encontrado un 4. Si hubiera otro antes, ¿en qué mitad estaría?
idea: Al encontrarlo no se termina. Se apunta dónde está y se sigue buscando a su izquierda, como si no hubiera servido. Lo último que se apunte es el primero de todos.
prueba: buscar_la_primera([4, 4, 4, 4], 4) = 0; buscar_la_primera([1, 4, 4, 7, 7], 7) = 3; buscar_la_primera([1, 4, 4, 7], 5) = None
cuesta: Da siempre todas las vueltas, aunque lo encuentre a la primera. Con un millón de números siguen siendo unas 20.
```

```arreglado
buscar_la_primera
```

```arreglo
caso: buscar_ordenada([9, 2, 5], 9)
pista: ¿Se puede saber si una lista está en orden sin mirarla entera?
idea: No se puede: habría que mirarlos todos, y entonces es mejor buscar de uno en uno. Lo que se arregla son los datos. Se ordena una vez, con `sorted`, y se busca en la lista ordenada todas las veces que haga falta. Cómo se ordena es la ficha siguiente.
prueba: buscar_ordenada(sorted([9, 2, 5]), 9) = 2; buscar_ordenada(sorted([9, 2, 5]), 4) = None
cuesta: Contesta la posición en la lista ordenada, que no es la misma que en la tuya. Y ordenar cuesta más que buscar una vez de uno en uno: compensa si vas a buscar muchas.
```

**Ya sabes** descartar la mitad de una vez. Con la misma idea se resuelven ecuaciones para las que no hay fórmula, en la bisección (etapa 5).

**Hoy**, cuando un programa deja de funcionar y nadie sabe desde cuándo, se busca así. Git, que guarda la historia de casi todos los programas, trae la orden `git bisect`: prueba la versión de en medio, le dices si va bien o mal, y pasa a la mitad que toca. Entre 1000 cambios encuentra el culpable con unas diez pruebas.

## Variantes

La oficial pregunta dos cosas de cada número, y abre siempre por la mitad. Compárala con una que pregunta menos, y con otra que elige mejor por dónde abrir.

### Con una sola pregunta por vuelta

La oficial mira primero si es el que buscas, y después si es menor. Pero acertar es raro: casi siempre la primera pregunta se gasta para nada. Aquí solo se pregunta si es menor, y al final, una vez, si es ese.

```variante
funcion: buscar_con_una_pregunta
tipo: Escrita de otra forma
mide: preguntas = 6 + 8; preguntas = 6 + 10
datos: [2, 5, 8, 12, 16, 23, 38, 41, 47, 56, 60, 72, 81, 90, 95], 60; [2, 5, 8, 12, 16, 23, 38, 41, 47, 56, 60, 72, 81, 90, 95], 61; [2, 5, 8, 12, 16, 23, 38, 41, 47, 56, 60, 72, 81, 90, 95], 41
iguales: lista == sorted({*lista})
```

```predecir
pregunta: El cómic 41 está justo en medio de los 15. ¿Cuántas vueltas da esta para encontrarlo?
respuesta: 4
comprobar: vueltas buscar_con_una_pregunta([2, 5, 8, 12, 16, 23, 38, 41, 47, 56, 60, 72, 81, 90, 95], 41)
si 1: Así es en la oficial. Esta lo tiene delante en la primera vuelta y no se entera, porque nunca pregunta si es ese.
pista: En la primera vuelta mira el 41 y pregunta «¿es menor que 41?». Le dicen que no. ¿Sabe que ha acertado?
explicacion: Da siempre todas las vueltas. A cambio, en cada una pregunta una cosa y no dos.
```

Con un millón de números, en el peor caso, son unas 20 preguntas en lugar de 40. Además, con repetidos da siempre el primero. Python la escribe así.

### Abrir por donde toca

Si buscas «zapato» en un diccionario de papel, no lo abres por la mitad: lo abres casi por el final. Esta hace esa cuenta. Si buscas el 60 y la lista va del 2 al 95, estará a algo más de la mitad del camino.

```variante
funcion: buscar_a_ojo
tipo: Otra idea
mide: miradas = 5; miradas = 8
datos: [2, 5, 8, 12, 16, 23, 38, 41, 47, 56, 60, 72, 81, 90, 95], 60; [10, 20, 30, 40, 50, 60, 70, 80, 90, 100, 110, 120], 110; [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 1000], 14
iguales: lista == sorted({*lista})
```

```predecir
pregunta: En `[10, 20, 30, 40, 50, 60, 70, 80]` se busca el 70. ¿Cuántas miradas necesita?
respuesta: 1
comprobar: veces 8 buscar_a_ojo([10, 20, 30, 40, 50, 60, 70, 80], 70)
si 3: Esas son las de la oficial: el 40, el 60 y el 70.
pista: Van de 10 en 10. Si la lista empieza en 10, ¿en qué posición tiene que estar el 70?
explicacion: Los números van a pasos iguales, así que la cuenta da la posición exacta. Con un millón de números a pasos iguales, también es una.
```

Ahora mira la tercera fila de la tabla. El 1000 del final la engaña: al lado de él, el 14 parece estar pegado al comienzo, y prueba siempre la primera casilla que queda. Son 14 miradas contra 3. La oficial no mira **cuánto** valen los números, solo quién es mayor, y por eso nunca le va mal. Una idea que depende de cómo son los datos obliga a mirar los datos.

```datos
veces(8, "buscar_a_ojo([1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 1000], 14)") = 14
veces(5, "buscar_ordenada([1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 1000], 14)") = 3
```

### Cuál usar

| Si… | Usa |
|---|---|
| Quieres entender el método | `buscar_ordenada` |
| Puede haber repetidos y quieres el primero | `buscar_la_primera` |
| Comparar es lento, como con textos largos | `buscar_con_una_pregunta`, que además da el primero |
| Los números van a pasos parecidos, y son muchísimos | La idea de `buscar_a_ojo` |
| La lista no está en orden, y solo buscas una vez | `buscar`, de la ficha anterior |
| Es para un programa tuyo | `bisect_left`. Es lo que sigue, «En la práctica» |

## En la práctica

Python la trae hecha, en una librería que se llama *bisect*: partir en dos.

### Lo que se usa

`bisect_left`, de [bisect](libreria/bisect):

```python
from bisect import bisect_left, bisect_right

numeros = [2, 5, 8, 12, 16, 16, 16, 23]
bisect_left(numeros, 16), bisect_right(numeros, 16), bisect_left(numeros, 10)
```

```salida
(4, 7, 3)
```

El primer 16 está en la posición 4. El último acaba justo antes de la 7. Y el 10, que no está, iría en la 3: es tu `donde_va`.

```python-nuevo
`from bisect import bisect_left`: Dónde está el primero de los que valen eso. Si no hay ninguno, dónde iría.
`from bisect import bisect_right`: La posición que va justo detrás del último.
```

### Qué hace distinto

Es `buscar_con_una_pregunta`, casi línea por línea, salvo el final: no comprueba si lo ha encontrado. Contesta un lugar, y mirar qué hay en él es cosa tuya.

Cuando los datos no caben en la memoria, este trabajo lo hace una base de datos. Le pides que cree un **índice**, y guarda aparte los valores en orden, para no leer la tabla entera cada vez que buscas.

### Cuánto se gana

```ventaja
pregunta: Con un millón de números en orden, ¿cuánto más rápida será `bisect_left`?
una: buscar_ordenada(lista, x)
otra: bisect_left(lista, x)
crece: números
con: 10, 1000, 100000, 1000000
hasta: 1000000
importa: from bisect import bisect_left
importa: import random
prepara: lista = list(range(0, 3 * n, 3))
prepara: x = 3 * random.randrange(n)
da: 3 a 100
al crecer: se detiene
explicacion: Unas cuantas veces, y con más números sigue casi igual. Las dos dan unas 20 vueltas, y en tan pocas no hay mucho que ganar. El salto grande ya lo habías dado tú, al pasar de un millón de miradas a 20. Cambiar de idea gana mucho más que cambiar de librería.
```

### Qué límites quita

```destinos
buscar_ordenada([4, 4, 4, 4], 4) = 1 → bisect_left([4, 4, 4, 4], 4) = 0 | Desaparece | Da siempre el primero.
buscar_ordenada([9, 2, 5], 9) = None → bisect_left([9, 2, 5], 9) = 3 | Sigue | Tampoco comprueba si la lista está en orden, y contesta un disparate con la misma seguridad.
bisect_left([2, 5, 8], 6) = 2 | Aparece | El 6 no está, y no lo dice. Hay que mirar si en esa posición está lo que buscas, y antes, que esa posición exista.
```

### Una costumbre: probar los bordes

Parece un algoritmo fácil, y es de los que peor se escriben. El que traía Java estuvo mal unos nueve años: con más de mil millones de datos, la suma de la línea 5 no cabía en sus enteros y salía negativa. En Python los enteros no tienen tope, pero queda el fallo más común, que es equivocarse en un borde:

```python
def buscar_mal(lista, x):
    desde = 1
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


lista = [10, 20, 30, 40, 50]
buscar_mal(lista, 30), buscar_mal(lista, 10), buscar_mal(lista, 50)
```

```salida
(2, None, 4)
```

Encuentra el del medio y el último. El 10 está, y dice que no. Falla un solo número: quien la escribió empezó a contar en 1. Cambia `desde = 1` por `desde = 0` y vuelve a ejecutarlo.

Con probar el 30 no te habrías enterado. Por eso se prueban siempre los mismos sitios: la lista vacía, la que tiene uno solo, el primero, el último, uno que debería ir antes de todos, uno después de todos y uno entre dos.

### Cuándo escribir la tuya

`bisect_left` busca un valor en una lista ordenada, y para eso no hace falta otra. Pero la idea vale para mucho más: la versión de un programa que falla, o el camión más chico que hace un reparto. Cuando no hay lista, o no está en orden, la escribes tú, como en los tres últimos problemas.

## Resolver

Cuatro problemas, de menos a más, y al final una función con un fallo, para romperla. No hacen falta para seguir.

### La página del diccionario

Arriba de cada página de un diccionario está escrita la primera palabra que hay en ella. Escribe `pagina`, que recibe esas primeras palabras, en orden, y una palabra que quieres buscar. Devuelve en qué página está, contando desde la 0. Las palabras van en minúsculas y sin tildes, y ninguna que busques va antes que la primera.

```problema
clase: Usarlo
casos: pagina(["abad", "casa", "luna", "pino"], "gato") = 1; pagina(["abad", "casa", "luna", "pino"], "luna") = 2; pagina(["abad", "casa", "luna", "pino"], "zorro") = 3; pagina(["abad", "casa", "luna", "pino"], "abad") = 0; pagina(["abad"], "mesa") = 0; pagina(["abad", "bota", "cien", "duna", "eco"], "dado") = 2
pista: «gato» no encabeza ninguna página, y `buscar_ordenada` contesta `None`. ¿En qué posición iría, y en qué página está entonces?
pista: Iría en la 2, así que está en la página de antes. Copia aquí el bucle de `buscar_ordenada`: cuando termina sin encontrarlo, `hasta` se ha quedado justo ahí.
```

```empieza
def pagina(primeras, palabra):
    return buscar_ordenada(primeras, palabra)
```

```resuelto
def pagina(primeras, palabra):
    desde = 0
    hasta = len(primeras) - 1
    while desde <= hasta:
        medio = (desde + hasta) // 2
        if primeras[medio] <= palabra:
            desde = medio + 1
        else:
            hasta = medio - 1
    return hasta
```

Funciona con palabras sin cambiar nada, porque solo se pregunta cuál va antes. Y al acabar, `desde` y `hasta` se han cruzado: uno apunta a la primera que se pasa, y el otro, a la última que no.

### La lista girada

Los turnos de una clínica van de menor a mayor, pero alguien pasó unos cuantos del final al principio: `[40, 50, 60, 10, 20, 30]`. Escribe `donde_empieza`, que recibe la lista y devuelve la posición del menor. No hay repetidos. Intenta no mirarlos todos.

```problema
clase: Darle la vuelta
casos: donde_empieza([40, 50, 60, 10, 20, 30]) = 3; donde_empieza([1, 2, 3]) = 0; donde_empieza([2, 3, 1]) = 2; donde_empieza([3, 1, 2]) = 1; donde_empieza([5]) = 0; donde_empieza([2, 1]) = 1; donde_empieza([7, 8, 9, 1, 2, 3, 4, 5, 6]) = 3
pista: La lista son dos trozos en orden. Mira el del medio y el último: ¿qué te dice que el del medio sea mayor?
pista: Que el salto de los grandes a los chicos está a su derecha, y el menor también. Si es menor que el último, el menor es él, o está a su izquierda: no lo descartes.
```

```empieza
def donde_empieza(lista):
    return buscar_maximo(lista)
```

```resuelto
def donde_empieza(lista):
    desde = 0
    hasta = len(lista) - 1
    while desde < hasta:
        medio = (desde + hasta) // 2
        if lista[medio] > lista[hasta]:
            desde = medio + 1
        else:
            hasta = medio
    return desde
```

La lista no está ordenada, y aun así se descarta la mitad. No hacía falta el orden, sino una pregunta que diga **a qué lado mirar**. Fíjate en `hasta = medio`, sin restar 1: el del medio todavía puede ser el que buscas.

### La cima

Una ruta de montaña sube hasta la cima y después baja, sin tramos llanos. Escribe `cima`, que recibe la altura de cada punto y devuelve la posición del más alto. Con `buscar_maximo` sale, mirándolos todos. Hazlo mirando unos pocos.

```problema
clase: Darle la vuelta
casos: cima([100, 300, 500, 400, 200]) = 2; cima([1, 2, 3]) = 2; cima([3, 2, 1]) = 0; cima([5]) = 0; cima([10, 20, 30, 40, 50, 60, 5]) = 5; cima([1, 9, 8, 7, 6, 5, 4]) = 1
pista: Estás en un punto cualquiera y no ves la cima. ¿Cómo sabes si queda delante o detrás?
pista: Mira el punto siguiente. Si es más alto, estás subiendo, y la cima está más adelante. Si no, ya la has pasado, o estás en ella.
```

```empieza
def cima(alturas):
    return len(alturas) // 2
```

```resuelto
def cima(alturas):
    desde = 0
    hasta = len(alturas) - 1
    while desde < hasta:
        medio = (desde + hasta) // 2
        if alturas[medio] < alturas[medio + 1]:
            desde = medio + 1
        else:
            hasta = medio
    return desde
```

Con un millón de puntos bastan unos 40 vistazos: dos por vuelta. Es el mismo código que el de la lista girada, con otra pregunta. Aprender a encontrarla es casi todo lo que hay que aprender de este algoritmo.

### El camión más chico

Un camión tiene que repartir unos paquetes, en el orden en que están. Lleva en cada viaje todos los que puede, hasta que el siguiente no cabe. Escribe `camion`, que recibe los pesos y cuántos viajes puede hacer como mucho, y devuelve cuántos kilos tiene que aguantar el más chico que sirve. `viajes_con` ya está hecha: dice cuántos viajes hace uno que aguanta cierto peso.

```problema
clase: Combinarlo
casos: camion([3, 2, 4, 1, 5], 2) = 9; camion([3, 2, 4, 1, 5], 3) = 5; camion([3, 2, 4, 1, 5], 1) = 15; camion([3, 2, 4, 1, 5], 5) = 5; camion([10, 1, 1], 2) = 10; camion([7], 1) = 7; camion([4, 4, 4, 4], 2) = 8; camion([5, 3, 4], 2) = 7
pista: No hay ninguna lista donde buscar. Pero si uno de 9 kilos sirve, uno de 10 también. ¿Entre qué dos pesos está la respuesta?
pista: Entre el paquete más pesado y la suma de todos. Prueba el del medio: si le bastan los viajes, vale ese o uno más chico, así que `hasta = medio`. Si no, tiene que aguantar más.
```

```empieza
def camion(pesos, viajes):
    return max(pesos)


def viajes_con(pesos, aguanta):
    viajes = 1
    carga = 0
    for peso in pesos:
        if carga + peso > aguanta:
            viajes += 1
            carga = 0
        carga += peso
    return viajes
```

```resuelto
def camion(pesos, viajes):
    desde = max(pesos)
    hasta = sum(pesos)
    while desde < hasta:
        medio = (desde + hasta) // 2
        if viajes_con(pesos, medio) <= viajes:
            hasta = medio
        else:
            desde = medio + 1
    return desde


def viajes_con(pesos, aguanta):
    viajes = 1
    carga = 0
    for peso in pesos:
        if carga + peso > aguanta:
            viajes += 1
            carga = 0
        carga += peso
    return viajes
```

Se combina con la raíz cuadrada entera. Aquí se busca una **respuesta**, y no un dato: se propone una, se comprueba si sirve y se descarta la mitad. Comprobar es fácil y calcularla directamente no lo es. Cuando te pase eso, prueba con una búsqueda binaria.

### Un igual que sobraba

La de la ficha sigue mientras `desde <= hasta`. A quien escribió esta le pareció que ese igual sobraba, y lo quitó.

```rompe
casos: buscar_ordenada([1, 3, 5, 7, 9], 5) = 2; buscar_ordenada([10, 20], 10) = 0; buscar_ordenada([4, 6, 9], 7) = None
vale: lista == sorted(lista) | La lista tiene que estar ordenada.
rompe: [2, 5, 8], 8
pista: ¿Cuántos números quedan por mirar cuando `desde` y `hasta` son iguales? ¿Qué hace entonces el bucle?
pista: Busca un número que no sea de los primeros que se miran: por ejemplo, el último de la lista.
```

```rota
def buscar_ordenada(lista, x):
    desde = 0
    hasta = len(lista) - 1
    while desde < hasta:
        medio = (desde + hasta) // 2
        if lista[medio] == x:
            return medio
        elif lista[medio] < x:
            desde = medio + 1
        else:
            hasta = medio - 1
    return None
```

Cuando solo queda uno por mirar, se marcha sin mirarlo. Si era el que se buscaba, contesta que no está. Muchos los encuentra antes, y por eso parece que funciona. Pero falla con más de la tercera parte de la lista.

En una lista conviene buscarlos todos, uno por uno, y no solo el de en medio. Con una lista de un solo elemento, esta falla a la primera.
