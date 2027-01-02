# Quicksort y quickselect
funcion: quickselect
acompañan: quicksort
entradas: lista = [52, 47, 61, 39, 58, 44, 70, 49, 55], k = 2, semilla = 10
columnas: k, pivote, quedan, menores
resumen: Encuentra al tercero de una carrera, o a la persona del medio, sin ordenar a nadie.
aprendes: a tirar lo que no hace falta en cada vuelta, y a usar el azar para que nadie pueda ponerte el peor caso.
siguiente: Hasta aquí, el azar solo ayudaba. En la próxima hace él todo el trabajo: se calcula π viendo llover.

## A mano

Nueve personas han corrido una carrera. Tienes sus tiempos, en minutos, pero nadie ha hecho la clasificación:

**52, 47, 61, 39, 58, 44, 70, 49, 55**

¿Quién fue la tercera? Se puede ordenar todo y mirar. Pero solo preguntan por una. Prueba esto:

1. Coge a una cualquiera, por ejemplo la de **52**. ¿Quiénes llegaron antes? 47, 39, 44 y 49. Son cuatro, así que la tercera está ahí. **Las otras cinco ya no importan.**
2. De esas cuatro, coge otra: la de **49**. Antes llegaron 47, 39 y 44. Son tres, y la tercera está entre ellas.
3. Coge la de **39**. Antes no llegó nadie: es la primera. Ahora hay que buscar **la segunda de las que quedan**, 47 y 44.
4. Coge la de **47**. Antes llegó una. Es ella.

De las que descartaste no sabes en qué orden llegaron, y no lo has necesitado.

**Ahora tú.** Busca a la quinta, la del medio, empezando por la de 61. Cuando descartes a alguien que llegó antes, acuérdate de contarlo.

```respuesta
Es la de **52**. Antes que la de 61 llegaron siete, así que la quinta está entre ellas. Si después coges la de 52, antes llegaron cuatro: es ella.

¿Y si coges antes la de 44? Solo llegó una antes. Descartas a esas dos, y ya no buscas la quinta, sino **la tercera** de las que quedan: 52, 47, 58, 49 y 55.
```

```datos
quickselect([52, 47, 61, 39, 58, 44, 70, 49, 55], 2) = 47
quickselect([52, 47, 61, 39, 58, 44, 70, 49, 55], 4) == sorted([52, 47, 61, 39, 58, 44, 70, 49, 55])[4] = True
sorted([52, 47, 58, 49, 55])[2] = 52
```

## Predecir

`k` es **cuántas personas tiene delante** la que buscas. Por eso para la tercera `k` vale 2. Es la misma cuenta que con las posiciones de una lista, que empiezan en el 0.

```partes
1: Trae el azar de Python
4: El dado, y las que siguen en juego
7: Coger una cualquiera: el pivote
8: Las que van antes, y las que empatan con ella
10: Está entre las de antes: las demás se olvidan
12: Es ella
15: Está entre las de después: se olvidan las demás, pero se descuentan
17: No quedaba nadie en ese puesto
```

```predecir
pregunta: ¿Qué devuelve `quickselect([30, 10, 20, 10], 2)`?
respuesta: 20
comprobar: da quickselect([30, 10, 20, 10], 2)
si 10: Los dos 10 tienen delante a ninguno y a uno. Se busca el que tiene delante a dos.
si 30: El 10 está dos veces, y los dos cuentan.
pista: Ponlos en orden y cuenta desde el 0.
explicacion: En orden son 10, 10, 20, 30, y el que tiene dos delante es el 20. El programa llega a lo mismo sin ordenarlos.
```

```predecir
pregunta: Con 9 números iguales, ¿cuántas veces se elige pivote?
respuesta: 1
comprobar: veces 7 quickselect([7] * 9, 4)
si 9: Eso pasaría si en cada vuelta solo se quitara uno.
si 4: Eso pasaría si se fuera partiendo por la mitad.
pista: ¿Cuántos hay antes del pivote? ¿Y cuántos empatan con él?
explicacion: Antes no hay ninguno, y empatan los nueve. El que se busca es uno de esos, así que es el pivote.
```

```repaso
pregunta: ¿Qué da `quickselect({lista}, {k})`?
comprobar: da quickselect({lista}, {k})
con: [5, 1, 9, 1, 7], 3, 1; [4, 4, 4, 9], 3, 1; [6, 3, 0, 3], 0, 1; [12, 40, 25, 33, 18], 2, 1; [2, 2, 11, 2], 2, 1; [8, 3, 6], 1, 1; [1, 5, 1, 5, 14], 4, 1
pista: ¿Cuál tendría {k} delante si estuvieran en orden?
explicacion: Es el que tiene {k} delante. Los repetidos cuentan cada uno por su lado.
```

## Ejecutar

Cada número es una persona y su tiempo. En cada vuelta se separan en tres grupos, y las que se descartan quedan sin color.

```frases
4: Prepara el dado.
5: Hace una copia. Al principio, las {len(lista)} siguen en juego.
6 si len(quedan) == 1: Solo queda una.
6: Quedan {len(quedan)}. Se busca a la que tiene {k} delante.
7 si len(quedan) == 1: El pivote solo puede ser ella.
7: Coge una cualquiera de las {len(quedan)}. Será el pivote.
8: Ha salido el {pivote}. Separa las que van antes.
9 si menores: Antes que el {pivote} {"va 1" if len(menores) == 1 else f"van {len(menores)}"}. Ahora, las que empatan con él.
9: Antes que el {pivote} no va ninguna. Ahora, las que empatan con él.
10: ¿Está entre las que van antes?
11: Sí: antes van {len(menores)}, y se busca a la que tiene {k} delante. Las demás se olvidan.
12: No está entre las de antes. ¿Es el {pivote}?
13 si k == len(menores): Sí: el {pivote} tiene {len(menores)} delante, justo {"la que se pedía" if len(menores) == 1 else "las que se pedían"}.
13: Sí: con el {pivote} empatan {len(iguales)}, y la que tiene {k} delante es una de ellas.
15: Tampoco. Si está, será entre las que van después. Las demás se olvidan.
16: Pero las olvidadas siguen yendo delante. Se descuentan: {k} − {len(menores) + len(iguales)}.
17: Ya no queda nadie. El puesto que se pedía no existe.
fin: Devuelve {valor}. De las demás no se sabe en qué orden van, y no ha hecho falta.
```

```pregunta
10: Se busca a la que tiene {k} delante, y antes que el {pivote} {"va 1" if len(menores) == 1 else f"van {len(menores)}"}. ¿Dónde está?
opciones: {["Antes", f"Es el {pivote}", "Después"]}
respuesta: {"Antes" if k < len(menores) else f"Es el {pivote}" if k < len(menores) + len(iguales) else "Después"}
comprobar: {"Antes" if sorted(quedan)[k] < pivote else f"Es el {pivote}" if sorted(quedan)[k] == pivote else "Después"}
acierto si dicha == "Antes": Sí. Entre esas hay una con {k} delante. Todas las demás sobran.
acierto si dicha == "Después": Sí. Las que se quitan iban delante, y habrá que descontarlas.
acierto si len(iguales) == 1: Sí. Tiene delante justo las que se pedían.
acierto: Sí. Es una de las {len(iguales)} que empatan.
fallo si dicha == "Antes" and not menores: Antes no va ninguna.
fallo si dicha == "Antes": Ahí hay {len(menores)}. La última de ellas tiene menos de {k} delante.
fallo si dicha == "Después": Las de después tienen delante a todas las de antes y además al {pivote}. Son demasiadas.
fallo si k < len(menores): El {pivote} tiene {len(menores)} delante. Son demasiadas.
fallo: El {pivote} tiene {len(menores)} delante. Son pocas.
```

Toca otro puesto, abajo, y mira qué se descarta cada vez.

## Entender

**Por qué se puede tirar casi todo.** Saber cuántas van antes que el pivote ya dice a qué lado está la que buscas. El orden de las del otro lado no cambia la respuesta. Ordenar contesta a todas las preguntas de una vez, y aquí solo se hacía una.

**Cuánto cuesta.** Si el pivote cae por el medio, cada vuelta deja la mitad: 1000, después unas 500, después 250… Todo junto no llega a 2000. Casi nunca cae justo en el medio, así que en la práctica se miran unas tres veces y media los que hay. Con el doble de números, el doble de trabajo.

**Para qué sirve el azar.** El peor caso existe: que salga siempre el más pequeño y en cada vuelta se vaya uno solo. Con 1000 números, para llegar al del medio habría que mirar 1000, después 999, después 998… En total, 375 750, en lugar de unos 3400. Si el pivote fuera siempre el primero, ese caso sería **una lista ya ordenada**, que es de lo más corriente. Con un dado, el peor caso ya no depende de los datos, sino de la mala suerte. Y que el dado falle tantas veces seguidas no va a pasar.

**De dónde sale.** Tony Hoare tenía 25 años y trabajaba en Moscú en un traductor automático. El diccionario estaba en una cinta, en orden alfabético, y había que ordenar las palabras de cada frase antes de buscarlas. Para eso inventó `quicksort`: partir con un pivote y ordenar cada parte. La de encontrar una sola la publicó a la vez, en 1961, con el nombre de `Find`.

```lineas
1: Trae la librería del azar.
3: La semilla va la última, y se puede no poner.
4: Un generador propio, como en la ficha anterior.
5: Una copia, porque cada vez van a quedar menos.
6: Mientras quede alguien. Si el puesto existe, nunca se llega a quedar sin nadie: antes se sale por la línea 13.
7: Una cualquiera de las que quedan. Todas tienen las mismas posibilidades.
8: Las que van antes, en el orden en que estaban.
9: Las que empatan. Al menos hay una, el propio pivote: por eso siempre se avanza.
10: Si las de antes son más de `k`, la que se busca es una de ellas.
11: Se sigue solo con esas. `k` no cambia: por delante no se ha quitado a nadie.
12: Si no está antes, ¿llega contando también las que empatan?
13: Es una de las que empatan, y todas valen lo mismo.
14: Si no, está después.
15: Se sigue con las que van después.
16: Las que se quitan iban por delante. Hay que descontarlas.
17: No había nadie en ese puesto, y se avisa con el mismo error que da una lista.
```

```datos
sum(1000 // 2**k for k in range(10)) < 2000 = True
sum(range(500, 1001)) = 375750
```

## Cambiar

Quickselect sigue solo con una parte. **¿Y si sigue con las dos?** Entonces acaban todas en su sitio: es quicksort. Escribe `ordenar_partiendo`, que recibe una lista y la devuelve en orden. Llámala con las de antes y con las de después, y junta lo que salga.

```cambiar
funcion: ordenar_partiendo
pista: Si las de antes ya están en orden, y las de después también, ¿cómo queda la lista entera? Las que empatan con el pivote van en medio, y a esas no hay que ordenarlas.
casos: ordenar_partiendo([5, 2, 8, 1, 9, 3]) = [1, 2, 3, 5, 8, 9]; ordenar_partiendo([]) = []; ordenar_partiendo([4, 4, 1, 4]) = [1, 4, 4, 4]; ordenar_partiendo(list(range(50, 0, -1))) == list(range(1, 51)) = True
```

```inicio
import random


def ordenar_partiendo(lista):
    if len(lista) <= 1:
        return list(lista)
    pivote = random.choice(lista)
    menores = [x for x in lista if x < pivote]
    iguales = [x for x in lista if x == pivote]
    mayores = [x for x in lista if x > pivote]
    return menores + iguales + mayores
```

```python-nuevo
`random.choice()`: Uno cualquiera de la lista, con el generador que comparte todo el programa.
```

```solucion
import random


def ordenar_partiendo(lista):
    if len(lista) <= 1:
        return list(lista)
    pivote = random.choice(lista)
    menores = [x for x in lista if x < pivote]
    iguales = [x for x in lista if x == pivote]
    mayores = [x for x in lista if x > pivote]
    return ordenar_partiendo(menores) + iguales + ordenar_partiendo(mayores)
```

Compárala con `mergesort`, la de la etapa 6. Aquella parte sin mirar, y el trabajo lo hace al juntar. Esta trabaja al partir, y juntar es solo poner una detrás de otra. El dado no lleva semilla porque no hace falta: salga lo que salga, el resultado es el mismo.

## Llevar al límite

```limite
quickselect([3, 1, 2], 5) = IndexError | Correcto. Son tres, y nadie tiene cinco delante. Se queda sin gente, y avisa.
quicksort([3, 1, 2, 3, 1]) = [1, 1, 2, 3, 3] | Correcto. Los repetidos siguen todos, cada uno por su lado.
quickselect([("Ana", 52), ("Leo", 39), ("Mar", 47)], 0) = ('Ana', 52) | Falla. Se pedía a quien llegó antes, y da a quien va antes en la lista de clase. Compara por el nombre, que es lo primero de cada pareja.
quickselect([31.5, float("nan"), 29.0, 30.0], 1, 1) = IndexError | Falla. A una persona no le tomaron el tiempo, y un hueco no va antes ni después de nadie. Si sale de pivote, no queda nadie. Con otra semilla acierta.
```

```python-nuevo
`float("nan")`: Un hueco entre los números: «aquí tendría que haber un dato». Sale mucho al leer archivos. Cualquier comparación con él da `False`, hasta `==` consigo mismo.
```

```arreglo
caso: quickselect([("Ana", 52), ("Leo", 39), ("Mar", 47)], 0)
pista: Lo que se compara no es la pareja, sino algo suyo. En `sorted` eso se dice con `key`.
idea: Recibir también una función que diga qué se mide de cada cual, y comparar siempre a través de ella. Lo que se devuelve es la persona entera, y así se sabe quién es.
prueba: quickselect_por([("Ana", 52), ("Leo", 39), ("Mar", 47)], 0, lambda quien: quien[1]) = ('Leo', 39); quickselect_por(["sol", "mar", "tierra", "luz"], 3, len) = 'tierra'; quickselect_por([3, 1, 2], 2, lambda x: -x) = 1
cuesta: Mide varias veces a la misma persona. Si medir es lento, conviene apuntarlo antes.
```

```arreglado
quickselect_por
```

```arreglo
caso: quickselect([31.5, float("nan"), 29.0, 30.0], 1, 1)
pista: Antes de buscar puestos hay que decidir qué se hace con quien no tiene tiempo.
idea: Apartarlos al principio. Un hueco no va el último ni el primero: no está en la clasificación. `math.isnan` dice si un número es un hueco.
prueba: quickselect_sin_huecos([31.5, float("nan"), 29.0, 30.0], 1, 1) = 30.0; quickselect_sin_huecos([5, 3, 4], 0, 1) = 3; quickselect_sin_huecos([float("nan"), 2.0], 0, 1) = 2.0
cuesta: Ahora son menos, y el del medio ya no es el que era. Hay que decir cuántos se han quitado.
```

```arreglado
quickselect_sin_huecos
```

```python-nuevo
`math.isnan()`: Si un número es un hueco. Preguntarlo con `==` no sirve, porque un hueco no es igual ni a sí mismo.
```

`sorted` lo hace peor: con un hueco en medio puede dejar la lista sin ordenar, y no dice nada.

**Ya sabes** encontrar a quien ocupa un puesto sin hacer la clasificación, y por qué un dado protege del peor caso.

**Hoy** se usa para calcular la mediana de una tabla enorme y para decir cuánto tarda una web para casi todo el mundo. `np.median` y `np.percentile` llevan una como esta por dentro.

## Variantes

La primera es la que se escribe sin pensar en el peor caso. La segunda es la de Hoare. La tercera no usa el azar, y nunca sale mal.

### Siempre el primero

Sin dado: el pivote es el primero de la lista. Una línea menos y una sorpresa.

```variante
funcion: quickselect_con_el_primero
tipo: Punto de partida
mide: vueltas = 7; vueltas = 4
datos: [52, 47, 61, 39, 58, 44, 70, 49, 55], 2, 10; [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20], 10, 1; [3, 1, 2], 1, 1
iguales: 0 <= k < len(lista)
```

```predecir
pregunta: Con los números del 1 al 9 ya en orden, ¿cuántas vueltas da para llegar al del medio, el que tiene 4 delante?
respuesta: 5
comprobar: veces 4 quickselect_con_el_primero([1, 2, 3, 4, 5, 6, 7, 8, 9], 4)
si 1: Solo acertaría a la primera si el pivote fuera el 5, y es el 1.
si 3: Eso sería si en cada vuelta se fuera la mitad. ¿Cuántos se van cuando el pivote es el menor?
si 9: Serían nueve para llegar al último. El del medio está antes.
pista: El primer pivote es el 1. ¿Cuántos se descartan?
explicacion: En cada vuelta se va uno solo: 1, 2, 3, 4, y a la quinta sale el 5. Con mil números serían 501 vueltas.
```

Es más corta, y con datos revueltos va igual de bien. Por eso es peligrosa: en las pruebas no se nota, y el día que alguien le da una lista que ya estaba en orden, se para todo.

### En una sola lista

La oficial hace listas nuevas en cada vuelta. Esta mueve los números dentro de una sola: pone los menores delante, el pivote detrás de ellos, y ya sabe qué puesto ocupa.

```variante
funcion: quickselect_en_su_sitio
tipo: Escrita de otra forma
mide: vueltas = 7; vueltas = 8
datos: [52, 47, 61, 39, 58, 44, 70, 49, 55], 2, 10; [1, 2, 3, 4, 5, 6, 7, 8, 9], 4, 1; [7, 7, 7, 7, 7, 7, 7, 7], 4, 1
iguales: 0 <= k < len(lista)
```

```predecir
pregunta: Con diez sietes, la oficial acaba en una vuelta. ¿Cuántas da esta hasta el que tiene 5 delante?
respuesta: 6
comprobar: veces 8 quickselect_en_su_sitio([7] * 10, 5, 1)
si 1: Esta no tiene un grupo aparte para los que empatan.
si 5: Con cinco ha quitado los que van delante. Falta la que lo encuentra.
si 10: Ni para llegar al último hacen falta diez.
pista: Ninguno es menor que el pivote. ¿En qué puesto queda?
explicacion: El pivote acaba siempre delante de todos, y solo se descarta ese. Con muchos repetidos, esta es la que lo pasa mal.
```

Gasta la mitad de memoria, y así estaba escrita la de Hoare, cuando en un ordenador cabían unos miles de números. Es la que llevan por dentro las librerías, con un arreglo para los repetidos.

### Elegir con cuidado

¿Se puede asegurar un buen pivote sin azar? Se hacen grupos de cinco, se saca el del medio de cada uno y, de todos esos, el del medio. Para buscar ese último se llama a sí misma.

```variante
funcion: quickselect_seguro
tipo: Para casos difíciles
mide: líneas ejecutadas = todas; líneas ejecutadas = todas
datos: [52, 47, 61, 39, 58, 44, 70, 49, 55], 2, 10; [1, 2, 3, 4, 5, 6, 7, 8, 9], 4, 1; [5, 3, 8, 1, 9, 2, 7, 4, 6, 0, 11, 15, 13, 12, 14, 10], 7, 3
iguales: 0 <= k < len(lista)
```

```predecir
pregunta: Con los números del 0 al 24, los grupos son 0 a 4, 5 a 9… ¿Qué pivote elige?
respuesta: 12
comprobar: da quickselect_seguro([2, 7, 12, 17, 22], 2)
si 2: Ese es el del medio del primer grupo. Falta mirar los otros cuatro.
si 10: Ese es el primero del tercer grupo. De cada grupo se coge el del medio.
si 24: Ese es el mayor de todos.
pista: Los del medio de cada grupo son 2, 7, 12, 17 y 22.
explicacion: El del medio de esos cinco, el 12. Y está justo en el centro de los veinticinco.
```

Por cada lado del pivote quedan siempre al menos unas tres de cada diez, así que nunca se va una sola. La encontraron en 1973 cinco personas, y cuatro de ellas ganaron después el premio Turing. En la práctica es más lenta, aunque la tabla diga que ejecuta menos líneas: cada una de las suyas hace mucho más trabajo, porque ordena grupos. Tanto cuidado cuesta más que un poco de mala suerte.

### Cuál usar

| Si… | Usa |
|---|---|
| Quieres uno solo de una lista larga | `quickselect` |
| Quieres saber de quién es | `quickselect_por`, un arreglo de «Llevar al límite» |
| Puede haber datos que faltan | `quickselect_sin_huecos`, el otro |
| Apenas queda memoria | `quickselect_en_su_sitio` |
| Alguien puede elegir los datos para hacerte daño, y no te fías ni del dado | `quickselect_seguro` |
| Los quieres todos en orden | `ordenar_partiendo`, la de «Cambiar», o `sorted` |
| La lista es corta, o vas a preguntar por varios | `sorted`: lo que sigue, «En la práctica» |
| Quieres ver qué pasa sin el dado | `quickselect_con_el_primero`. Para nada más |

## En la práctica

Con listas de las de todos los días se ordena y se mira. Con millones de números, NumPy trae la de esta ficha.

### Lo que se usa

```python
import numpy as np

tiempos = [52, 47, 61, 39, 58, 44, 70, 49, 55]
print(sorted(tiempos)[2])
print(np.partition(tiempos, 2)[2])
```

```salida
47
47
```

```python-nuevo
`np.partition()`: La lista con el que ocupa ese puesto en su sitio, los menores delante y los mayores detrás, sin ordenar.
```

Para quedarse con los primeros y nada más, está `heapq.nsmallest`, que viste con el montículo:

```python
import heapq

heapq.nsmallest(3, [52, 47, 61, 39, 58, 44, 70, 49, 55])
```

```salida
[39, 44, 47]
```

### Qué hace distinto

`np.partition` es la de «En una sola lista», con dos cuidados: mira tres números y se queda con el del medio como pivote, y si ve que no avanza, cambia a la que elige con cuidado. No tira el dado, y aun así no se le puede poner el peor caso.

`sorted` hace más trabajo del que pides, pero cada paso le cuesta muchísimo menos, porque no está escrito en Python.

### Cuánto se gana

```ventaja
pregunta: Ordenar es más trabajo que buscar uno solo. Aun así, con 1000 números, ¿cuánto más rápido será `sorted`?
una: quickselect(lista, len(lista) // 2)
otra: sorted(lista)[len(lista) // 2]
crece: números
con: 10, 100, 1000
hasta: 300000
importa: import random
prepara: lista = [random.randrange(1000000) for _ in range(n)]
da: 1.5 a 30
al crecer: se detiene
explicacion: Gana unas cuantas veces, aunque haga más. Pero fíjate en que la ventaja se encoge: con diez números era enorme. Prueba con 300 000. Por ahí se igualan, porque ordenar crece un poco más deprisa que buscar uno.
```

### Qué límites quita

```destinos
quickselect([("Ana", 52), ("Leo", 39), ("Mar", 47)], 0) = ('Ana', 52) → sorted([("Ana", 52), ("Leo", 39), ("Mar", 47)], key=lambda quien: quien[1])[0] = ('Leo', 39) | Desaparece | `key` dice qué se mide, igual que `quickselect_por`.
quickselect([31.5, float("nan"), 29.0, 30.0], 1, 1) = IndexError → float(np.nanmedian([31.5, float("nan"), 29.0, 30.0])) = 30.0 | Desaparece | `np.nanmedian` busca al del medio y aparta los huecos antes. Con `np.median`, un solo hueco hace que salga `nan`.
```

### Una costumbre: mirar en qué se va el tiempo

Cuando un programa va lento, casi nadie acierta a la primera dónde está la culpa. Python lo dice. Esta función da el puesto de cada corredor, y tarda demasiado:

```python
import cProfile


def puestos(tiempos):
    return [sorted(tiempos).index(uno) + 1 for uno in tiempos]


tiempos = [n * 7919 % 10007 for n in range(1000)]
mirar = cProfile.Profile()
mirar.runcall(puestos, tiempos)
mirar.print_stats("tottime")
```

```python-nuevo
`cProfile.Profile()`: Alguien que apunta cuántas veces se llama a cada función y cuánto tarda.
`.runcall()`: Ejecuta una función mientras lo apunta. Primero la función y después sus datos.
`.print_stats()`: Enseña la tabla. Con `"tottime"`, primero lo que más tarda.
```

Ejecútalo y mira dos columnas. `tottime` son los segundos que se van en cada función, y la primera de la lista es la culpable: `sorted`. `ncalls` dice por qué: se llama **1000 veces**, una por corredor, y siempre con la misma lista. Basta con ordenar una vez, fuera del bucle:

```python
def puestos(tiempos):
    orden = {}
    for i, uno in enumerate(sorted(tiempos), start=1):
        orden.setdefault(uno, i)
    return [orden[uno] for uno in tiempos]


puestos([52, 47, 61, 39, 47])
```

Con `setdefault`, quien empata se queda con el primer puesto, como antes: mejorar un programa no puede cambiar lo que contesta.

Primero se mira y después se cambia. Sin mirar, lo normal es pasar la tarde mejorando algo que tardaba una milésima.

### Cuándo escribir la tuya

Cuando los datos no caben en la memoria pero se pueden leer varias veces, y cuando lo que buscas no es un puesto, sino otra cosa que se pueda preguntar así: «¿está en este lado o en el otro?». Ahí la idea vale entera, y no hay ninguna función hecha.

## Resolver

Cuatro problemas, de menos a más, y al final una función con un fallo, para romperla. No hacen falta para seguir.

### La nota de corte

Hay unas plazas, y entran las notas más altas. La nota de corte es la de la última persona que entra. Escribe `nota_de_corte`, que recibe las notas y cuántas plazas hay. Si hay sitio para todo el mundo, es la nota más baja.

```problema
clase: Usarlo
casos: nota_de_corte([5, 8, 6, 9, 7], 2) = 8; nota_de_corte([9, 9, 8, 5], 2) = 9; nota_de_corte([5, 8, 8, 9, 7], 2) = 8; nota_de_corte([5, 6], 5) = 5; nota_de_corte([7.2, 9.1, 8.5, 6.0], 3) = 7.2; nota_de_corte([4, 4, 4], 1) = 4
pista: Este código cuenta desde abajo: da la segunda nota más baja. Si entran 2 de 5, ¿cuántas notas quedan por debajo de la de corte?
pista: Quedan `len(notas) - plazas`. Y si hay más plazas que gente, eso sale negativo: no puede bajar de 0.
```

```empieza
def nota_de_corte(notas, plazas):
    return quickselect(notas, plazas - 1)
```

```resuelto
def nota_de_corte(notas, plazas):
    return quickselect(notas, max(0, len(notas) - plazas))
```

Contar desde arriba o desde abajo es lo mismo, con una resta. Esa resta es de las que más se equivocan: se prueba con una lista de dos o tres, donde se puede contar con los dedos.

### Dónde poner la parada

En una calle muy larga se va a poner una parada de autobús, y se quiere que, entre toda la gente, se ande lo menos posible. Escribe `donde_poner`, que recibe en qué número vive cada persona, y devuelve dónde va la parada. Puede haber varias en el mismo número. Si hay varios sitios igual de buenos, el más bajo de los números donde vive alguien.

```problema
clase: Darle la vuelta
casos: donde_poner([1, 2, 3, 4, 100]) = 3; donde_poner([5]) = 5; donde_poner([0, 10]) = 0; donde_poner([40, 3, 9, 1, 3]) = 3; donde_poner([10, 0, 0]) = 0; donde_poner([0, 0, 0, 10, 20]) = 0; donde_poner([7, 20, 1, 9]) = 7
pista: La media de 1, 2, 3, 4 y 100 es 22. Prueba a mover la parada desde ahí un número hacia la izquierda. ¿Cuánta gente anda menos? ¿Y cuánta más?
pista: Mientras haya más gente a un lado que al otro, conviene moverse hacia ella. Se para cuando hay la misma. Si son un número par, de las dos personas del medio, la primera.
```

```empieza
def donde_poner(viven):
    return sum(viven) // len(viven)
```

```resuelto
def donde_poner(viven):
    return quickselect(viven, (len(viven) - 1) // 2)
```

Da igual lo lejos que esté la del 100: cuenta como una persona al otro lado, y nada más. El sitio desde el que menos se anda es **la mediana**, la del medio. La media sería la respuesta si molestara mucho más andar lejos que cerca. En [Media, varianza y mediana](/fichas/media-varianza-y-mediana) están las dos, una al lado de la otra.

### Los que más cerca están

Escribe `los_mas_cercanos`, que recibe una lista de números, un número `x` y cuántos se quieren. Devuelve los `cuantos` que más cerca están de `x`, **en el orden en que estaban en la lista**. No hay empates en el último puesto.

```problema
clase: Combinarlo
casos: los_mas_cercanos([10, 2, 14, 4, 7, 6], 5, 3) = [4, 7, 6]; los_mas_cercanos([1, 9, 20], 10, 1) = [9]; los_mas_cercanos([30, 10, 20], 10, 3) = [30, 10, 20]; los_mas_cercanos([-5, 8, 1], 0, 2) = [-5, 1]; los_mas_cercanos([2.5, 9.0, 4.0], 3, 2) = [2.5, 4.0]
pista: Este código da los más pequeños. Lo que hay que comparar no son los números, sino lo lejos que están de `x`.
pista: Haz la lista de las distancias y busca en ella la que ocupa el último puesto que entra. Entran todos los que están a esa distancia o menos.
```

```empieza
def los_mas_cercanos(lista, x, cuantos):
    ultimo = quickselect(lista, cuantos - 1)
    return [n for n in lista if n <= ultimo]
```

```resuelto
def los_mas_cercanos(lista, x, cuantos):
    ultimo = quickselect([abs(n - x) for n in lista], cuantos - 1)
    return [n for n in lista if abs(n - x) <= ultimo]
```

Es la misma función de la nota de corte con otra medida. Con distancias entre canciones, entre casas en venta o entre caras, así empieza un «también te puede gustar».

### La mitad del dinero

Se oye mucho: «la mitad del dinero la tiene tal número de personas». Escribe `la_mitad_del_dinero`, que recibe lo que tiene cada una y devuelve **cuántas hacen falta, como mínimo, para juntar la mitad** del total.

```problema
clase: Combinarlo
casos: la_mitad_del_dinero([100, 1, 2, 3, 4]) = 1; la_mitad_del_dinero([5, 5, 5, 5]) = 2; la_mitad_del_dinero([10, 9, 8, 1, 1, 1]) = 2; la_mitad_del_dinero([7]) = 1; la_mitad_del_dinero([4, 3, 1, 4, 3]) = 2; la_mitad_del_dinero([1, 3, 3]) = 2; la_mitad_del_dinero([3, 9, 3]) = 1
pista: Este código las cuenta en el orden de la lista. Para que sean las menos posibles, ¿por quiénes hay que empezar?
pista: Por las que más tienen. Con `quicksort` están en orden, de menor a mayor: recórrela desde el final y para en cuanto llegues a la mitad.
```

```empieza
def la_mitad_del_dinero(tienen):
    junto = 0
    for cuantas, suyo in enumerate(tienen, start=1):
        junto += suyo
        if junto * 2 >= sum(tienen):
            return cuantas
```

```resuelto
def la_mitad_del_dinero(tienen):
    junto = 0
    for cuantas, suyo in enumerate(quicksort(tienen)[::-1], start=1):
        junto += suyo
        if junto * 2 >= sum(tienen):
            return cuantas
```

Aquí hace falta el orden, pero no el de todas: las que no llegan a contarse daba igual cómo estuvieran. Con millones de personas se puede hacer como quickselect, y mirar solo el lado donde se cruza la mitad.

### Un empate en la salida

Quien la escribió pensó que en una carrera nadie empata. En los cuatro casos de abajo acierta.

```rompe
casos: quickselect([5, 3, 8, 1], 2, 1) = 5; quickselect([9, 4, 6, 2, 7], 4, 2) = 9; quickselect([2, 2, 2], 1, 3) = 2; quickselect([8, 1, 1], 0, 4) = 1
rompe: [2, 2, 5, 6], 2, 1
vale: isinstance(lista, list) and isinstance(k, int) and 0 <= k < len(lista) | La lista va entre corchetes, y `k` es un puesto que existe: desde 0 hasta uno menos de los que hay.
pista: ¿Cuándo hay en `iguales` más de uno?
pista: Haz que empaten las dos primeras en llegar, y pide una que llegara después. Si aciertas a la primera, prueba con otra semilla: depende de qué pivote salga.
```

```rota
import random


def quickselect(lista, k, semilla=None):
    suerte = random.Random(semilla)
    quedan = list(lista)
    while quedan:
        pivote = suerte.choice(quedan)
        menores = [x for x in quedan if x < pivote]
        iguales = [x for x in quedan if x == pivote]
        if k < len(menores):
            quedan = menores
        elif k < len(menores) + len(iguales):
            return pivote
        else:
            quedan = [x for x in quedan if x > pivote]
            k -= len(menores) + 1
    raise IndexError("no hay nadie en ese puesto")
```

Al descartar, resta uno solo por el pivote, aunque empaten varias. Con empates, `k` se queda más grande de lo que toca: da uno que va después, o dice que en ese puesto no hay nadie. Y unas veces falla y otras no, según el pivote. Esos son los fallos más difíciles de encontrar: los que solo salen a veces. Por eso la semilla es un dato más: con ella, el fallo se puede repetir.
