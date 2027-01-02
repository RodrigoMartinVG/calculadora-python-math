# Árbol binario de búsqueda
con: ArbolBusqueda
funcion: ordenar_con_arbol
entradas: numeros = [8, 3, 10, 1, 6, 14]
columnas: numero
observar: arbol.en_orden()
resumen: Ordena una lista colgando cada número de un árbol: los menores a la izquierda y los mayores a la derecha.
aprendes: a guardar datos de manera que cada pregunta descarte de golpe todo un lado.
siguiente: Un árbol lo tiene todo en orden. Pero muchas veces solo interesa uno: el más urgente, el más barato, el siguiente. Para eso hay un árbol más sencillo, y ni siquiera hacen falta nodos.

## A mano

Piensa un número del 1 al 100, y lo adivino con preguntas. «¿Es más alto que 50?» No. «¿Y que 25?» Sí. «¿Y que 37?»… Con cada respuesta tiro la mitad, y en siete preguntas lo tengo.

Ahora imagina un camino con cruces. En cada cruce hay un cartel con un número: **los menores, a la izquierda; los mayores, a la derecha**. Son las mismas preguntas, ya puestas en el suelo. El camino lo hacen los propios números, según van llegando:

1. El 8 es el primero. Pone su cartel en la entrada.
2. El 3 llega al 8. Es menor: a la izquierda. No hay nadie, así que pone ahí su cartel.
3. El 10 es mayor que 8: a la derecha. Tampoco hay nadie.
4. El 1 llega al 8 y va a la izquierda. Llega al 3, y otra vez a la izquierda.
5. El 6 va a la izquierda en el 8 y a la derecha en el 3.

El 6 se ha comparado con el 8 y con el 3. Con el 10, no: en cuanto fue a la izquierda, **todo lo de la derecha dejó de importar**.

**Ahora tú.** Así ha quedado. Llega el 14.

```dibujo
arbol
```

Y una cosa más: ¿cómo recorrerías los cruces para leerlos todos de menor a mayor?

```respuesta
El 14 es mayor que 8 y mayor que 10: acaba a la derecha del 10.

Para leerlos en orden, en cada cruce se hace siempre lo mismo: **primero todo lo de la izquierda, después su cartel y después todo lo de la derecha**. Salen 1, 3, 6, 8, 10 y 14.
```

```datos
ordenar_con_arbol([8, 3, 10, 1, 6]) == [1, 3, 6, 8, 10] = True
ordenar_con_arbol([8, 3, 10, 1, 6, 14]) == [1, 3, 6, 8, 10, 14] = True
7 == len(bin(100)) - 2 = True
```

## Predecir

A un dibujo así se le llama **árbol**, aunque crezca hacia abajo. Cada cruce es un `ArbolBusqueda`, y lo que cuelga de él, también: es un árbol hecho de árboles más chicos.

```partes
2-5: Un árbol nuevo: un número, y nadie debajo
8-12: Si es menor, a la izquierda. Y si ya hay alguien, que se ocupe él
13-17: Si es mayor, a la derecha, igual
19-22: Leerlo en orden: los menores, él, y los mayores
25-27: El primero arriba, y los demás, colgando
28: Leerlo
```

```predecir
pregunta: ¿Cuántas comparaciones hacen falta para colgar 8, 3, 10, 1 y 6? Cuenta las veces que se hace la línea 8.
respuesta: 6
comprobar: veces 8 ordenar_con_arbol([8, 3, 10, 1, 6])
si 5: El 8 no se compara con nadie, y hay números que se comparan con dos.
si 10: Eso sería comparar todos con todos.
si 4: Eso es una por número. El 1 y el 6 pasan por dos cruces.
pista: Para cada número, cuenta los cruces por los que pasa antes de encontrar sitio.
explicacion: El 3 y el 10, una cada uno. El 1 y el 6, dos: con el 8 y con el 3.
```

```predecir
pregunta: Un árbol tiene 1000 números, bien repartidos. ¿Con cuántos te comparas, como mucho, para encontrar uno?
respuesta: 10
comprobar: da len(bin(1000)) - 2
si 1000: Eso pasa si están mal repartidos, uno debajo de otro.
si 500: Cada comparación no descarta uno: descarta un lado entero.
si 100: Cuenta cuántas veces se puede partir 1000 por la mitad.
pista: En el primer piso hay 1 número, en el segundo 2, en el tercero 4, en el cuarto 8… ¿Con cuántos pisos caben mil?
explicacion: Con 10 pisos caben 1023. Con un millón de números serían 20.
```

```repaso
pregunta: Estos números llegan a un árbol de búsqueda en este orden: `{numeros}`. ¿Cuántas veces se compara alguno con un cartel, sumando las de todos?
comprobar: veces 8 ordenar_con_arbol({numeros})
con: [2, 1, 3]; [1, 2, 3]; [4, 2, 6, 1]; [4, 2, 1, 3]; [1, 2, 3, 4]; [3, 1, 2]
pista: Dibuja el árbol. Cada número se compara con los que tiene encima, y con nadie más.
explicacion: Es la suma de los pisos que baja cada uno. Si llegan en orden, cada número baja un piso más que el anterior.
```

## Ejecutar

El árbol, según va creciendo. Se ve por dónde baja cada número, y qué parte ya no hace falta mirar.

```frases
25 si len(numeros) == 0: No hay ninguno que poner arriba.
25: El primero, el {numeros[0]}, se queda arriba del todo.
26 si veces[26] >= len(numeros): Ya están todos colgados.
26: Llega el {numeros[veces[26]]}.
27: El {numero} empieza por arriba.
8 si valor < self.valor: {valor} es menor que {self.valor}: a la izquierda.
8 si valor > self.valor: {valor} es mayor que {self.valor}: a la derecha.
8: Ya hay un {self.valor}. No va a ningún lado, y no se guarda otra vez.
10: A la izquierda del {self.valor} no hay nadie. El {valor} se queda ahí.
15: A la derecha del {self.valor} no hay nadie. El {valor} se queda ahí.
28: Ahora se lee, empezando por lo que cuelga más a la izquierda.
22 si self.menor is None and self.mayor is None: Debajo del {self.valor} no hay nadie: solo él.
22: El {self.valor} pone delante {antes} y detrás {despues}.
fin si len(valor) < len(numeros): Devuelve {valor}. Son menos de los que llegaron: los repetidos se han perdido.
fin: Devuelve {valor}. En el árbol ya estaban en orden; solo había que leerlos.
```

```pregunta
27 si veces[26] == len(numeros) - 1 and len(numeros) > 2 and numero not in numeros[:-1]: Llega el último, el {numero}. ¿Debajo de quién se queda?
opciones: {numeros[:-1]}
respuesta: {max((n for n in numeros[:-1] if n in (max((a for a in numeros[:-1] if a < numero), default=None), min((a for a in numeros[:-1] if a > numero), default=None))), key=numeros.index)}
comprobar: {luego(15)["self"].valor}
acierto: Sí. Y con los del otro lado ni se ha comparado.
fallo si dicha == numeros[0]: Por ahí empieza, pero en ese lado ya hay alguien.
fallo: Empieza por arriba, y en cada cruce, menor a la izquierda y mayor a la derecha.
```

Escribe los mismos números en orden, de menor a mayor. ¿Qué forma tiene ahora el árbol?

## Entender

**Por qué sale en orden.** En cada cruce, **todo** lo que cuelga a la izquierda es menor, no solo el que está justo debajo. Así que basta con leer la izquierda entera, luego el cruce y luego la derecha entera. Y para leer la izquierda, que también es un árbol, se hace lo mismo.

**Por qué el orden de llegada lo decide todo.** Si llegan mezclados, cada cruce parte más o menos por la mitad, y el árbol queda ancho y bajo: con 500 números al azar salen unos 20 pisos. Si llegan ya en orden, cada uno se cuelga a la derecha del anterior, y los mismos 500 son 500 pisos. Es una rama sola: una lista enlazada, que hay que recorrer entera.

**Qué sabe hacer que la tabla hash no.** La tabla encuentra uno exacto, y más deprisa. El árbol contesta también a «¿cuál va después?», «¿cuáles hay entre 5 y 10?», «¿cuál es el menor?». En la tabla los vecinos caen cada uno en una punta.

**De dónde viene.** Lo encontraron varias personas hacia 1960, cada una por su cuenta. En 1962, dos matemáticos soviéticos, Gueorgui Adelson-Velski y Evgueni Landis, encontraron cómo hacer que el árbol **se enderece solo** mientras crece. Así, da igual en qué orden lleguen.

```lineas
1: Una clase nueva: un cruce, con todo lo que cuelga de él.
2: Se crea con un número.
3: El número del cartel.
4: Lo que cuelga a la izquierda. Todavía, nada.
5: Lo que cuelga a la derecha.
7: Cuelga un número en su sitio.
8: ¿Va a la izquierda?
9: ¿Está libre?
10: Cuelga ahí un árbol nuevo, de un solo número.
11: Si no…
12: …que lo coloque el que ya está. Es la misma función, un piso más abajo.
13: ¿Va a la derecha? Si es igual, no va a ningún lado.
14: ¿Está libre?
15: Cuelga ahí un árbol nuevo.
16: Si no…
17: …que lo coloque el que ya está.
19: Devuelve todos los números en orden.
20: Todos los de la izquierda, en orden. Si no hay, una lista vacía.
21: Todos los de la derecha.
22: Los menores, él y los mayores.
24: Define la función. Recibe los números en cualquier orden.
25: El primero es la raíz del árbol, lo de arriba del todo.
26: Recorre los demás.
27: Cada uno entra por arriba y baja hasta encontrar sitio.
28: Lee el árbol entero.
```

```python-nuevo
`a if x < y else b`: Elige entre dos valores sin escribir un `if` de varias líneas. Se lee tal cual: esto, si pasa aquello; si no, lo otro.
```

Las líneas 12, 17, 20 y 21 llaman a la misma función sobre un árbol más chico. Es la recursión de la etapa 6, y aquí el caso base es no tener a nadie debajo.

## Cambiar

Escribe `preguntas_hasta`, que dice con cuántos números hay que compararse para encontrar uno. Si no está, `None`.

```cambiar
funcion: preguntas_hasta
pista: Este código baja siempre por la izquierda. ¿De qué depende el lado? ¿Y cómo está `nodo` cuando se acaba el camino sin encontrarlo?
casos: preguntas_hasta([8, 3, 10, 1, 6, 14], 8) = 1; preguntas_hasta([8, 3, 10, 1, 6, 14], 6) = 3; preguntas_hasta([8, 3, 10, 1, 6, 14], 14) = 3; preguntas_hasta([8, 3, 10, 1, 6, 14], 7) = None; preguntas_hasta([1, 2, 3, 4, 5], 5) = 5; preguntas_hasta([4], 9) = None
```

```inicio
def preguntas_hasta(numeros, cual):
    arbol = ArbolBusqueda(numeros[0])
    for numero in numeros[1:]:
        arbol.insertar(numero)
    preguntas = 1
    nodo = arbol
    while nodo is not None and nodo.valor != cual:
        nodo = nodo.menor
        preguntas += 1
    return preguntas
```

```solucion
def preguntas_hasta(numeros, cual):
    arbol = ArbolBusqueda(numeros[0])
    for numero in numeros[1:]:
        arbol.insertar(numero)
    preguntas = 1
    nodo = arbol
    while nodo is not None and nodo.valor != cual:
        nodo = nodo.menor if cual < nodo.valor else nodo.mayor
        preguntas += 1
    return preguntas if nodo is not None else None
```

Buscar no necesita recursión: solo se baja, y nunca hay que volver. Prueba con `[1, 2, 3, 4, 5]` y con los mismos en otro orden.

## Llevar al límite

```limite
ordenar_con_arbol([5]) = [5] | Correcto. Un árbol de un solo número.
ordenar_con_arbol([3, 1, 3]) = [1, 3] | Falla. El segundo 3 no va ni a la izquierda ni a la derecha: se pierde.
ordenar_con_arbol([]) = IndexError | Falla. Una lista vacía ya está en orden, pero la línea 25 quiere poner un primero.
ordenar_con_arbol(list(range(2000))) = LIMITE | Falla. Ya venían en orden: una rama sola de dos mil pisos. Y con unos mil, Python se habría quedado sin sitio para tantas llamadas, una dentro de otra.
```

```arreglo
caso: ordenar_con_arbol([3, 1, 3])
pista: El árbol no puede guardar dos veces el mismo. ¿Puede haber al lado algo que recuerde cuántas veces ha llegado cada uno?
idea: Contar aparte las veces, en un diccionario. Al leer el árbol, cada número se escribe tantas veces como llegó.
prueba: ordenar_con_arbol_barajando([3, 1, 3]) = [1, 3, 3]; ordenar_con_arbol_barajando([2, 2, 2]) = [2, 2, 2]
```

```arreglado
ordenar_con_arbol_barajando
```

```python-nuevo
`random.shuffle()`: El `.shuffle()` de la etapa 10, sin hacer antes un generador. Desordena la misma lista.
```

```arreglo
caso: ordenar_con_arbol([])
pista: Es el único caso en que no hay raíz.
idea: Preguntarlo al principio, y contestar enseguida. Es la misma función de arriba.
prueba: ordenar_con_arbol_barajando([]) = []; ordenar_con_arbol_barajando([5]) = [5]
```

```arreglado
ordenar_con_arbol_barajando
```

```arreglo
caso: ordenar_con_arbol(list(range(2000)))
pista: Lo malo no son los números, sino el orden en que llegan. ¿Y si no te fías de ese orden?
idea: Barajarlos antes. Sigue siendo posible que salgan en orden, pero con dos mil números no lo vas a ver nunca.
prueba: ordenar_con_arbol_barajando(list(range(2000))) == list(range(2000)) = True
cuesta: Hay que tenerlos todos antes de empezar. Si van llegando de uno en uno hace falta un árbol que se enderece solo.
```

```arreglado
ordenar_con_arbol_barajando
```

**Ya sabes** guardar datos de modo que buscar uno descarte la mitad con cada pregunta.

**Hoy** las carpetas de tu ordenador son un árbol, las páginas web son un árbol, y un programa, cuando Python lo lee, también. Los de búsqueda están en casi todas las bases de datos: con ellos encuentran a un cliente entre millones mirando en tres o cuatro sitios.

## Variantes

La primera hace el mismo árbol sin que la función se llame a sí misma. La segunda consigue lo mismo sin árbol.

### Bajando con un bucle

Para colgar un número solo se baja. Con un `while` basta, y al colgar no se acumulan llamadas.

```variante
funcion: ordenar_con_arbol_bajando
tipo: Escrita de otra forma
mide: pisos bajados = 8; pisos bajados = 7
datos: [8, 3, 10, 1, 6, 14]; [1, 2, 3, 4, 5, 6]; [4, 2, 6, 1, 3, 5, 7]
iguales: len(numeros) > 0
```

```predecir
pregunta: Con `[8, 3, 10, 1, 6, 14]`, ¿cuántas veces se hace la línea 7, la que baja un piso?
respuesta: 8
comprobar: veces 7 ordenar_con_arbol_bajando([8, 3, 10, 1, 6, 14])
si 5: Esa sería una por número. El 1, el 6 y el 14 bajan dos pisos.
si 6: Faltan los segundos pisos de alguno, o has contado el 8, que no baja.
si 3: Esos son los que bajan dos. Cuenta también los que bajan uno.
pista: Son las mismas comparaciones que hacía la oficial. ¿Cuántas eran sin el 14?
explicacion: Las 6 de antes, y dos más del 14, que pasa por el 8 y por el 10.
```

Es más larga y se lee peor, porque hay que recordar quién quedó `encima`. Y no lo arregla todo: leer el árbol, al final, sigue siendo recursivo, porque ahí sí hay que volver a subir. Con mil números ya en orden falla igual que la oficial.

### Con una lista y por mitades

Si la lista está siempre en orden, el árbol sobra: el de en medio hace de raíz, y las mitades, de ramas. Es la búsqueda binaria de la etapa 4.

```variante
funcion: ordenar_con_mitades
tipo: Otra idea
mide: comparaciones = 8; comparaciones = 7
datos: [8, 3, 10, 1, 6, 14]; [1, 2, 3, 4, 5, 6]; [4, 2, 6, 1, 3, 5, 7]
iguales: len(numeros) > 0
```

```predecir
pregunta: Llegan del 1 al 8, ya en orden. La oficial compara 28 veces. ¿Y esta?
respuesta: 13
comprobar: veces 7 ordenar_con_mitades([1, 2, 3, 4, 5, 6, 7, 8])
si 28: Aquí no hay rama que se tuerza: la lista siempre se puede partir por la mitad.
si 8: Con una comparación por número no siempre se sabe dónde va.
si 24: Tres solo hacen falta con siete en la lista. Con menos, menos.
pista: Cada número cae al final, así que de cada mitad se queda la derecha. Con siete en la lista se mira el de en medio y quedan tres; el de en medio de esos, y queda uno; y ese. ¿Y con menos?
explicacion: Ninguna, una, una, dos, dos, dos, dos y tres. Con cien números en orden son 480, y la oficial hace 4950. Una lista en orden es el árbol más bajo que puede haber.
```

¿Y dónde está la trampa? En `insert`, que mueve a todos los de detrás. **El árbol no mueve a nadie; la lista no se tuerce nunca.** Con unos miles van a la par, porque mover es muy barato. Con decenas de miles, y si llegan mezclados, gana el árbol, y cada vez por más.

```datos
veces(7, "ordenar_con_mitades(list(range(1, 101)))") = 480
```

### Cuál usar

| Si… | Usa |
|---|---|
| Quieres ver cómo se cuelgan | `ordenar_con_arbol` |
| Puede llegar cualquier cosa: en orden, repetidos o nada | `ordenar_con_arbol_barajando`, el arreglo de «Llevar al límite» |
| Quieres ver cómo se baja sin que la función se llame a sí misma | `ordenar_con_arbol_bajando` |
| Tienes unos miles, y preguntas más que añades | `ordenar_con_mitades`, o `insort`, que es lo mismo |
| Solo quieres ordenar una vez | `sorted` |

## En la práctica

Python no trae ningún árbol de búsqueda. Para lo que se suele necesitar basta una lista en orden y `bisect`, de la etapa 4.

### Lo que se usa

```python
from bisect import bisect_left, bisect_right

orden = sorted([8, 3, 10, 1, 6, 14])
desde = bisect_left(orden, 3)
hasta = bisect_right(orden, 8)
orden[desde:hasta]
```

```salida
[3, 6, 8]
```

Todos los que hay entre 3 y 8, sin mirar los demás.

### Qué hace distinto

Es el árbol más bajo posible, sin flechas y sin nodos. Lo que no puede hacer es crecer gratis.

Donde sí hay árboles es en las bases de datos. Pero no parten en dos: en cada cruce hay **cientos** de carteles, y cientos de ramas. Leer del disco es lento, y da igual leer un número que mil seguidos, así que conviene bajar pocos pisos. Con doscientas ramas por cruce, cuatro pisos llegan a más de mil millones de filas. Eso es lo que se crea cuando alguien «le pone un índice» a una tabla.

```datos
200**4 == 1600000000 = True
```

### Cuánto se gana

```ventaja
pregunta: Con 10 000 números mezclados, ¿cuánto más rápido será `sorted`?
una: ordenar_con_arbol(numeros)
otra: sorted(numeros)
crece: números
con: 10, 1000, 10000
hasta: 20000
importa: import random
prepara: numeros = random.sample(range(10 * n), n)
da: 8 a 120
al crecer: se detiene
explicacion: Unas decenas de veces, y siempre parecido. Tu árbol compara el doble: en muchos cruces pregunta si es menor, y después si es mayor. Pero la diferencia grande es otra: hacerlo en Python, de nodo en nodo, o en C y con todo seguido en la memoria.
```

### Qué límites quita

```destinos
ordenar_con_arbol([3, 1, 3]) = [1, 3] → sorted([3, 1, 3]) = [1, 3, 3] | Desaparece | No pierde ninguno.
ordenar_con_arbol([]) = IndexError → sorted([]) = [] | Desaparece | Vacía entra y vacía sale.
ordenar_con_arbol(list(range(2000))) = LIMITE → sorted(range(2000)) == list(range(2000)) = True | Desaparece | Si ya vienen en orden va aún más deprisa: lo nota, y casi no hace nada.
```

### Una costumbre: dibujar el caso más chico

Con las flechas es fácil perderse, y mirar el código no ayuda. Antes de escribir, **haz un dibujo con cuatro o cinco**. Y si algo no sale, que el programa te enseñe el suyo, para compararlos:

```python
from algoritmos import ArbolBusqueda


def dibujar(nodo, margen=""):
    if nodo is not None:
        dibujar(nodo.mayor, margen + "    ")
        print(margen + str(nodo.valor))
        dibujar(nodo.menor, margen + "    ")


arbol = ArbolBusqueda(8)
for numero in [3, 10, 1, 6]:
    arbol.insertar(numero)
dibujar(arbol)
```

```salida
    10
8
        6
    3
        1
```

Está tumbado: gira la cabeza a la izquierda y verás el de «A mano». Son cinco líneas, y ahorran horas.

### Cuándo escribir la tuya

Para guardar números, casi nunca. Pero vas a escribir muchos árboles que **no** son de búsqueda: una carpeta con carpetas dentro, los comentarios de una noticia con sus respuestas, las jugadas de una partida. La clase es la misma: un valor, y lo que cuelga de él.

## Resolver

Cuatro problemas, de menos a más, y al final una función con un fallo, para romperla. No hacen falta para seguir.

### Entre dos precios

En una tienda, alguien pide lo que cueste entre 5 y 9 euros. Escribe `precios_entre`, que recibe los precios, según llegaron, y los dos límites. Devuelve los que hay, en orden, y **cuántos precios ha tenido que mirar**. Si a un lado no puede haber ninguno, no se entra.

```problema
clase: Usarlo
casos: precios_entre([8, 3, 10, 1, 6, 14], 5, 9) = ([6, 8], 4); precios_entre([8, 3, 10, 1, 6, 14], 11, 20) = ([14], 3); precios_entre([8, 3, 10, 1, 6, 14], 0, 99) = ([1, 3, 6, 8, 10, 14], 6); precios_entre([8, 3, 10, 1, 6, 14], 6, 6) = ([6], 3); precios_entre([8, 3, 10, 1, 6, 14], 3, 10) = ([3, 6, 8, 10], 4); precios_entre([8, 3, 10, 1, 6, 14], 15, 20) = ([], 3)
pista: Encuentra los que hay, pero los mira todos. Si estás en el 3 y buscas a partir de 5, ¿puede haber alguno a su izquierda?
pista: Solo se baja a la izquierda si `desde < nodo.valor`, y a la derecha si `nodo.valor < hasta`. Si no se baja, es como si no hubiera nadie: `([], 0)`.
```

```empieza
def mirar(nodo, desde, hasta):
    if nodo is None:
        return [], 0
    menores, unos = mirar(nodo.menor, desde, hasta)
    mayores, otros = mirar(nodo.mayor, desde, hasta)
    suyo = [nodo.valor] if desde <= nodo.valor <= hasta else []
    return menores + suyo + mayores, unos + 1 + otros


def precios_entre(precios, desde, hasta):
    arbol = ArbolBusqueda(precios[0])
    for precio in precios[1:]:
        arbol.insertar(precio)
    return mirar(arbol, desde, hasta)
```

```resuelto
def mirar(nodo, desde, hasta):
    if nodo is None:
        return [], 0
    menores, unos = mirar(nodo.menor, desde, hasta) if desde < nodo.valor else ([], 0)
    mayores, otros = mirar(nodo.mayor, desde, hasta) if nodo.valor < hasta else ([], 0)
    suyo = [nodo.valor] if desde <= nodo.valor <= hasta else []
    return menores + suyo + mayores, unos + 1 + otros


def precios_entre(precios, desde, hasta):
    arbol = ArbolBusqueda(precios[0])
    for precio in precios[1:]:
        arbol.insertar(precio)
    return mirar(arbol, desde, hasta)
```

Con un millón de precios y doce que cumplan, se miran unas decenas. Es lo que pasa cuando en una tienda de internet pones un precio mínimo y uno máximo.

### ¿Quién llega antes?

Es una carrera en la que cada persona sale cuando quiere y se mide su tiempo. Según van llegando, la pantalla dice **en qué puesto va cada una en ese momento**. Escribe `puesto_al_llegar`, que recibe los tiempos en el orden en que llegan. Quien empata se queda con el mejor de los dos puestos.

```problema
clase: Usarlo
casos: puesto_al_llegar([50, 40, 60, 45]) = [1, 1, 3, 2]; puesto_al_llegar([10, 10]) = [1, 1]; puesto_al_llegar([]) = []; puesto_al_llegar([1, 2, 3]) = [1, 2, 3]; puesto_al_llegar([3, 2, 1, 2]) = [1, 1, 1, 2]
pista: Este código pone a todo el mundo el último. Si la lista de tiempos está en orden, ¿qué te dice `bisect_left`?
pista: Cuántos hay por delante. El puesto es uno más, y el tiempo hay que meterlo ahí mismo: `orden.insert(lugar, tiempo)`.
```

```empieza
from bisect import bisect_left


def puesto_al_llegar(tiempos):
    orden = []
    puestos = []
    for tiempo in tiempos:
        lugar = len(orden)
        orden.insert(lugar, tiempo)
        puestos.append(lugar + 1)
    return puestos
```

```resuelto
from bisect import bisect_left


def puesto_al_llegar(tiempos):
    orden = []
    puestos = []
    for tiempo in tiempos:
        lugar = bisect_left(orden, tiempo)
        orden.insert(lugar, tiempo)
        puestos.append(lugar + 1)
    return puestos
```

Con un árbol también se puede, si cada cruce apunta cuántos tiene debajo. Y entonces no hay que mover a nadie al meter uno.

### ¿Está bien hecho?

Te llega un árbol ya hecho, escrito con listas: `[valor, izquierda, derecha]`, y `None` donde no hay nada. Escribe `bien_puesto`, que dice si de verdad es de búsqueda. **Todo** lo de la izquierda tiene que ser menor, y todo lo de la derecha, mayor.

```problema
clase: Darle la vuelta
casos: bien_puesto([8, [3, None, None], [10, None, None]]) = True; bien_puesto([8, [3, None, [9, None, None]], None]) = False; bien_puesto(None) = True; bien_puesto([8, [9, None, None], None]) = False; bien_puesto([8, None, [10, [7, None, None], None]]) = False; bien_puesto([8, [3, [1, None, None], [6, None, None]], [10, None, [14, None, None]]]) = True; bien_puesto([5, None, [5, None, None]]) = False
pista: Este código compara cada uno con el de justo encima. En el segundo caso, el 9 está bien puesto debajo del 3. ¿Y debajo del 8?
pista: Al bajar, lleva contigo entre qué dos números tiene que estar: a la izquierda, `bien_puesto(izquierda, mas_que, valor)`; a la derecha, `bien_puesto(derecha, valor, menos_que)`.
```

```empieza
import math


def bien_puesto(arbol, mas_que=-math.inf, menos_que=math.inf):
    if arbol is None:
        return True
    valor, izquierda, derecha = arbol
    if izquierda is not None and izquierda[0] >= valor:
        return False
    if derecha is not None and derecha[0] <= valor:
        return False
    return bien_puesto(izquierda) and bien_puesto(derecha)
```

```resuelto
import math


def bien_puesto(arbol, mas_que=-math.inf, menos_que=math.inf):
    if arbol is None:
        return True
    valor, izquierda, derecha = arbol
    if not mas_que < valor < menos_que:
        return False
    return bien_puesto(izquierda, mas_que, valor) and bien_puesto(derecha, valor, menos_que)
```

Que cada vecino esté bien no quiere decir que lo esté el conjunto. Es un fallo muy corriente al comprobar algo: mirar solo de cerca.

### El más bajo posible

Tienes los números ya en orden y quieres el árbol más bajo. Escribe `en_que_orden`, que devuelve en qué orden hay que colgarlos: primero el de en medio; después, lo mismo con los que van delante, y después, con los que van detrás. Si son pares, el de en medio es el segundo de los dos.

```problema
clase: Combinarlo
casos: en_que_orden([1, 2, 3, 4, 5, 6, 7]) = [4, 2, 1, 3, 6, 5, 7]; en_que_orden([]) = []; en_que_orden([5]) = [5]; en_que_orden([1, 2]) = [2, 1]; en_que_orden([1, 2, 3, 4]) = [3, 2, 1, 4]
pista: Este código pone el de en medio delante y deja los demás como estaban. ¿Qué habría que hacer con cada mitad?
pista: Lo mismo que con la lista entera: es Mergesort, pero al bajar. Llama a `en_que_orden` con cada mitad.
```

```empieza
def en_que_orden(numeros):
    if len(numeros) == 0:
        return []
    medio = len(numeros) // 2
    return [numeros[medio]] + numeros[:medio] + numeros[medio + 1 :]
```

```resuelto
def en_que_orden(numeros):
    if len(numeros) == 0:
        return []
    medio = len(numeros) // 2
    delante = en_que_orden(numeros[:medio])
    detras = en_que_orden(numeros[medio + 1 :])
    return [numeros[medio]] + delante + detras
```

Dale el resultado a `ordenar_con_arbol` y mira el dibujo: siete números en tres pisos, sin un hueco.

### Una pregunta de menos

Quien la escribió la hizo con un bucle, para no usar recursión. En los tres casos de abajo acierta.

```rompe
casos: ordenar_con_arbol([8, 3, 10]) = [3, 8, 10]; ordenar_con_arbol([5]) = [5]; ordenar_con_arbol([2, 1, 3, 4]) = [1, 2, 3, 4]
rompe: [8, 3, 10, 1, 6]
vale: len(numeros) > 0 and len(set(numeros)) == len(numeros) | Al menos un número, y ninguno repetido.
pista: Lee la línea que decide el lado. ¿Con quién se compara?
pista: Siempre con el de arriba del todo. Hace falta un número que en el primer cruce vaya hacia un lado y en el segundo, hacia el otro.
```

```rota
def ordenar_con_arbol(numeros):
    arbol = ArbolBusqueda(numeros[0])
    for numero in numeros[1:]:
        rama = arbol
        while rama is not None:
            encima = rama
            rama = rama.menor if numero < arbol.valor else rama.mayor
        if numero < encima.valor:
            encima.menor = ArbolBusqueda(numero)
        else:
            encima.mayor = ArbolBusqueda(numero)
    return arbol.en_orden()
```

El 6 es menor que 8, así que va a la izquierda. Y como vuelve a preguntar al 8, otra vez a la izquierda, y otra. Acaba debajo del 1, y al leer el árbol sale delante del 3. Hay que preguntar **a quien tienes delante**, no al del principio.

Los tres casos tenían pocos números, o solo se torcían hacia un lado. Con un árbol, prueba siempre uno que **cambie de lado** al bajar.
