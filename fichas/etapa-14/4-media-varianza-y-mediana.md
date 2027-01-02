# Media, varianza y mediana
funcion: resumir
entradas: datos = [12, 13, 15, 16, 29]
columnas: x, suma
resumen: Resume muchos números en tres: por dónde van, cuánto se separan y cuál queda en medio.
aprendes: a resumir datos sin engañarte, y a saber cuándo la media no dice nada.
siguiente: Ahora sabes simular y sabes resumir. En la próxima, alguien camina a ciegas, una moneda decide cada paso, y se averigua cuánto se aleja.

## A mano

En un bar hay cinco personas. Esto es lo que gana cada una al año, en miles de euros:

**12, 13, 15, 16, 19**

Suman 75, y entre cinco salen **15**. Es una buena manera de contar cómo es ese bar.

Se va la que gana 19 y entra una estrella del fútbol, que gana un millón: **1000**. Ahora suman 1056, y entre cinco salen **211**. De media, en ese bar ganan 211 000 euros al año. Nadie gana eso, ni nada que se le parezca.

Hay otra forma de contarlo: ponerlas en fila, de menos a más, y preguntar **a la de en medio**.

- Antes: 12, 13, **15**, 16, 19.
- Ahora: 12, 13, **15**, 16, 1000.

Sigue siendo 15. Es la **mediana**, que ya salió en un problema de la etapa 4, y a la estrella ni la nota.

**Ahora tú.** Cambia lo que gana la última y mira qué pasa con las dos.

```dibujo
bar
```

```respuesta
**La media se va detrás de la última.** Cada mil euros que gana de más la suben doscientos. La mediana sigue en 15, gane lo que gane, mientras sea la que más gana. Por eso, cuando alguien diga «el sueldo medio», conviene preguntar cuál de las dos es.
```

```datos
resumir([12, 13, 15, 16, 19])[0] = 15
round(resumir([12, 13, 15, 16, 1000])[0]) = 211
resumir([12, 13, 15, 16, 1000])[2] = 15
round(1000 * (resumir([12, 13, 15, 16, 20])[0] - resumir([12, 13, 15, 16, 19])[0])) == 200 = True
```

## Predecir

Falta un tercer número: **cuánto se separan**. Un bar donde todo el mundo gana 15 y otro donde la mitad gana 1 y la otra mitad 29 tienen la misma media, y no se parecen en nada. Se llama **desviación**, y ya la calculaste en la etapa 5, en un problema.

```partes
2: La media: se suma todo y se reparte
6: La desviación: lo que se aleja cada dato de la media
10: La mediana: la de en medio
11: Las tres juntas
```

```predecir
pregunta: Cuatro personas tienen un 6. Llega otra con un 11. ¿Cuánto es ahora la media?
respuesta: 7
comprobar: da int(resumir([6, 6, 6, 6, 11])[0])
si 8.5: Esa es la media de 6 y 11, como si fueran dos personas. El 6 cuenta cuatro veces.
si 6: Con un 11, algo tiene que subir.
si 35: Eso es la suma. Falta repartirla entre cinco.
pista: Suma las cinco y reparte.
explicacion: 4 × 6 + 11 son 35, y entre cinco, 7. El 11 trae 5 puntos de más, y se reparten: uno para cada persona.
```

```predecir
pregunta: En `[1, 2, 3, 4, 100]`, el 100 pasa a ser 1000. ¿Cuánto sube la mediana?
respuesta: 0
comprobar: da resumir([1, 2, 3, 4, 1000])[2] - resumir([1, 2, 3, 4, 100])[2]
si 180: Eso es lo que sube la media: 900 entre cinco.
si 900: Eso es lo que sube ese dato. ¿Cambia quién está en medio?
pista: ¿Quién era la de en medio? ¿Y ahora?
explicacion: El 3 sigue en medio. Para la mediana, el último es solo «uno que va después», esté donde esté.
```

```repaso
pregunta: ¿Cuánto más grande es la media que la mediana de {datos}?
comprobar: da int(resumir({datos})[0] - resumir({datos})[2])
con: [1, 2, 3, 4, 10]; [0, 0, 0, 0, 20]; [5, 5, 5]; [1, 2, 12]; [2, 3, 4, 5, 6, 28, 50]; [7, 1, 40]; [4, 4, 10]
pista: La media: suma y reparte. La mediana: ponlos en orden y mira el de en medio.
explicacion: Cuando hay un dato mucho más grande que los demás, tira de la media, y la mediana ni se entera. Si las dos se parecen, ningún dato tira mucho hacia un lado.
```

## Ejecutar

La recta es un balancín: cada persona pesa lo mismo y está en su número. **La media es el sitio donde se queda en equilibrio.**

```frases
2: Primero, la media. La suma empieza en 0.
3 si veces[3] > len(datos): Ya están todos. Suman {suma}.
3 si veces[3] == 1: Pasa por todos, uno a uno.
3: De momento suman {suma}.
4: Suma {x}.
5: Lo reparte entre todos: {suma} / {len(datos)}.
6: La media es {round(media, 2)}. Ahora, cuánto se aleja cada uno de ahí.
7 si veces[7] > len(datos): Ya están todos. Los cuadrados suman {round(lejos, 2)}.
7 si veces[7] == 1: Vuelve a pasar por todos.
7: Los cuadrados van sumando {round(lejos, 2)}.
8: El {x} está a {round(abs(x - media), 2)}. Al cuadrado, {round((x - media) ** 2, 2)}.
9: Reparte {round(lejos, 2)} entre {len(datos)}. Y saca la raíz, para volver a las unidades del principio.
10: Por último, la que tiene {len(datos) // 2} delante. La busca `quickselect`, sin ordenar.
11: Las tres juntas.
fin: Devuelve {valor}. La media, la desviación y la mediana.
```

```pregunta
6: La media es {round(media, 2)}. ¿Dónde hay más gente?
opciones: {["Por debajo", "Igual en los dos lados", "Por encima"]}
respuesta: {["Igual en los dos lados", "Por encima", "Por debajo"][(sum(x > media for x in datos) > sum(x < media for x in datos)) - (sum(x > media for x in datos) < sum(x < media for x in datos))]}
comprobar: {"Por debajo" if [x < media for x in datos].count(True) > [x > media for x in datos].count(True) else "Por encima" if [x < media for x in datos].count(True) < [x > media for x in datos].count(True) else "Igual en los dos lados"}
acierto si dicha == "Igual en los dos lados": Sí. Aquí la media sí que parte a la gente por la mitad, pero no siempre pasa.
acierto: Sí. Son más, pero están más cerca. En un balancín, quien se sienta lejos puede con varios que están cerca.
fallo: Cuenta personas, y no lo lejos que están. Por debajo hay {sum(x < media for x in datos)}, y por encima, {sum(x > media for x in datos)}.

10: ¿Cuál es la mediana?
opciones: {sorted(set(datos))}
respuesta: {sorted(datos)[len(datos) // 2]}
comprobar: {fin["mediana"]}
acierto: Sí. Da igual lo lejos que estén las demás: solo importa cuántas hay a cada lado.
fallo si dicha < sorted(datos)[len(datos) // 2]: Tiene {sum(x < dicha for x in datos)} delante, y son pocas. Cuenta personas, de menos a más.
fallo: Tiene {sum(x < dicha for x in datos)} delante, y son demasiadas. Cuenta personas, de menos a más.
```

Arrastra a la de la derecha, cada vez más lejos. ¿Qué se mueve, y qué se queda quieto?

## Entender

**Por qué un solo dato puede con la media.** La media reparte lo que hay. Si alguien trae un millón, el millón se reparte, aunque sea de una sola persona. La mediana no reparte nada: cuenta cuántas van delante y cuántas detrás. Para moverla no basta con que alguien se vaya lejos: **tiene que cruzar por en medio**.

**Cuál es mejor.** Ninguna. Contestan a preguntas distintas:

- «¿Cuánto hay que comprar para todo el grupo?» La media: por el número de personas, da el total.
- «¿Cómo le va a una persona cualquiera?» La mediana.

Con sueldos, precios de casas o tiempos de espera las dos se separan mucho, y quien quiere convencerte elige la que le conviene.

**Por qué al cuadrado.** Lo que se aleja hacia un lado se anula con lo que se aleja hacia el otro: sumado tal cual, da siempre 0. Al cuadrado todo es positivo, y lo que está muy lejos pesa más. La suma de los cuadrados entre todos es la **varianza**. Su raíz, la **desviación**, vuelve a estar en euros. El nombre se lo puso Karl Pearson en 1893.

```lineas
1: Recibe una lista de números, en cualquier orden.
2: Aquí se irá juntando todo.
3: Primera pasada.
4: Uno más.
5: La media: el total, repartido.
6: Aquí se juntará lo que se alejan.
7: Segunda pasada. No se puede hacer a la vez que la primera, porque hacía falta la media.
8: La distancia a la media, al cuadrado. Así no se anulan unas con otras.
9: La media de esos cuadrados es la varianza. Con la raíz, la desviación.
10: La que tiene la mitad delante. Se busca con `quickselect`, sin ordenar la lista.
11: Tres resultados de una vez.
```

```datos
sum(x - 15 for x in [12, 13, 15, 16, 19]) = 0
```

## Cambiar

Con la mediana se sabe quién está en medio. ¿Y cómo está de repartida la gente? Se usa mucho otra pareja de números: **los que dejan dentro a la mitad de en medio**. Por debajo del primero hay más o menos una cuarta parte, y por encima del último, otra. Escribe `cuartiles`, que devuelve los tres: el que tiene un cuarto delante, la mediana y el que tiene tres cuartos delante.

```cambiar
funcion: cuartiles
pista: `quickselect(datos, k)` da el que tiene `k` delante. Con 12 datos, un cuarto son 3. ¿Y tres cuartos?
casos: cuartiles([12, 13, 15, 16, 19]) = (13, 15, 16); cuartiles([12, 13, 15, 16, 1000]) = (13, 15, 16); cuartiles([8, 1, 7, 2, 6, 3, 5, 4]) = (3, 5, 7); cuartiles([5]) = (5, 5, 5); cuartiles([0, 1, 2, 3, 4, 5, 6]) = (1, 3, 5); cuartiles(list(range(100))) = (25, 50, 75)
```

```inicio
def cuartiles(datos):
    mediana = quickselect(datos, len(datos) // 2)
    return mediana, mediana, mediana
```

```solucion
def cuartiles(datos):
    primero = quickselect(datos, len(datos) // 4)
    mediana = quickselect(datos, len(datos) // 2)
    tercero = quickselect(datos, 3 * len(datos) // 4)
    return primero, mediana, tercero
```

La estrella de fútbol tampoco los mueve. Con esos tres números, el menor y el mayor se hace un dibujo muy usado, la caja con bigotes, que enseña de un vistazo cómo están repartidos miles de datos.

## Llevar al límite

```limite
resumir([]) = ZeroDivisionError | Correcto. Sin datos no hay nada que repartir, y avisa.
resumir([7]) = (7.0, 0.0, 7) | Correcto. Con un solo dato no hay nada que se separe.
resumir([1, 2, 3, 4]) = (2.5, 1.118033988749895, 3) | Falla. Son cuatro, y en medio hay dos: el 2 y el 3. Se queda con uno, y no dice nada del otro.
resumir([170, 172, 168, 1.71]) = (127.9275, 72.88542905649935, 170) | Falla. Son alturas en centímetros, y la última está en metros. La media es la de alguien de ocho años, y no avisa.
```

```arreglo
caso: resumir([1, 2, 3, 4])
pista: Con un número par de datos, ¿qué puestos son los dos de en medio?
idea: Buscar también el de al lado, y dar el punto medio entre los dos. Si hay un número impar de datos, los dos son el mismo, y no cambia nada.
prueba: resumir_con_pares([1, 2, 3, 4]) = (2.5, 1.118033988749895, 2.5); resumir_con_pares([5, 1, 9]) = (5.0, 3.265986323710904, 5.0); resumir_con_pares([0, 10]) = (5.0, 5.0, 5.0)
cuesta: La mediana ya no es la de nadie. Con personas da igual, pero si los datos son tallas de zapato, puede salir una que no se fabrica.
```

```arreglado
resumir_con_pares
```

```arreglo
caso: resumir([170, 172, 168, 1.71])
pista: Un dato muy raro está siempre en uno de los dos extremos.
idea: Ordenar, quitar unos pocos por cada lado y hacer la media de los demás. Así se puntúan los saltos de trampolín: se tachan las notas más altas y las más bajas, y ningún juez puede torcer el resultado.
prueba: media_recortada([170, 172, 168, 1.71], 1) = 169.0; media_recortada([12, 13, 15, 16, 1000], 1) = 14.666666666666666; media_recortada([4, 6], 0) = 5.0
cuesta: También se van datos buenos. Y hay que decir que se han quitado, y cuántos.
```

```arreglado
media_recortada
```

**Ya sabes** resumir una lista en tres números, y que si la media y la mediana no se parecen, hay algo que mirar.

**Hoy** se usa en todo lo que lleve la palabra «medio»: el sueldo, la nota, la temperatura. Y la desviación está en la letra pequeña: dice si esa media se parece a alguien.

## Variantes

Las dos sacan la media y la desviación en una sola pasada. Una de ellas tiene una trampa.

### De una pasada, con los cuadrados

Hay una fórmula que no necesita la media para empezar: la media de los cuadrados, menos el cuadrado de la media. Es la que se enseña para hacerlo con calculadora.

```variante
funcion: resumir_con_cuadrados
tipo: Punto de partida
mide: datos leídos = 4 + 8; datos leídos = 4
datos: [12, 13, 15, 16, 29]; [1, 2, 3, 4]; [170, 172, 168, 171, 169, 175, 160]
compara: all(abs(a - b) < 1e-6 for a, b in zip(una, otra))
iguales: len(datos) > 0
```

```predecir
pregunta: Para `[1, 2, 3]`, los cuadrados suman 14 y la media es 2. ¿Cuánto es tres veces la varianza?
respuesta: 2
comprobar: da round(3 * resumir_con_cuadrados([1, 2, 3])[1] ** 2)
si 14: Falta quitar el cuadrado de la media, una vez por cada dato.
si 10: Se ha quitado 4 una sola vez, y son tres datos.
pista: 14 menos tres veces 2 × 2.
explicacion: 14 − 12. Es lo mismo que sumar lo que se aleja cada uno: 1, 0 y 1.
```

Hace la mitad de camino y da lo mismo. Hasta que los números son grandes y están muy juntos. Entonces resta dos cantidades enormes casi iguales, y las cifras que importaban ya se habían perdido. Es lo que viste en [Punto flotante por dentro](/fichas/punto-flotante-por-dentro):

```datos
resumir([1e9 + 0.1, 1e9 + 0.2, 1e9 + 0.3])[1] == 0.08164962889273894 = True
isinstance(resumir_con_cuadrados([1e9 + 0.1, 1e9 + 0.2, 1e9 + 0.3])[1], complex) = True
```

Con tres números cerca de mil millones, separados por una décima, la varianza le sale negativa. Y de su raíz sale un número con `j`, un número complejo, donde tendría que haber un 0,08.

### Dato a dato, sin guardar nada

¿Y si los datos llegan de uno en uno, y son tantos que no se pueden guardar? Cada dato nuevo mueve un poco la media: lo que se aleja de ella, repartido entre todos los que van.

```variante
funcion: resumir_al_vuelo
tipo: Para casos difíciles
mide: datos leídos = 4 + 8; datos leídos = 4
datos: [12, 13, 15, 16, 29]; [1, 2, 3, 4]; [170, 172, 168, 171, 169, 175, 160]
compara: all(abs(a - b) < 1e-6 for a, b in zip(una, otra))
iguales: len(datos) > 0
```

```predecir
pregunta: Van nueve datos y la media es 20. Llega un 30. ¿Cuánto es ahora?
respuesta: 21
comprobar: da round(resumir_al_vuelo([20] * 9 + [30])[0])
si 25: Esa es la media de 20 y 30. Pero el 20 vale por nueve.
si 30: El nuevo no se queda con todo: es uno de diez.
pista: El 30 trae 10 de más. ¿Entre cuántos se reparten?
explicacion: Trae 10 de más, y ahora son diez: 1 para cada uno. No ha hecho falta saber cuáles eran los nueve.
```

La encontró B. P. Welford en 1962. Solo recuerda tres números, da igual que pasen mil datos o mil millones, y además no tiene el problema de la anterior. Lo que no puede dar es la mediana: para saber quién está en medio hay que acordarse de todos.

### Cuál usar

| Si… | Usa |
|---|---|
| Los datos están en una lista | `resumir` |
| Hay un número par de datos, y quieres el punto medio | `resumir_con_pares`, un arreglo de «Llevar al límite» |
| Puede haber datos absurdos | `media_recortada`, el otro |
| Quieres ver cómo están repartidos | `cuartiles`, la de «Cambiar» |
| Llegan de uno en uno, o no caben en la memoria | `resumir_al_vuelo` |
| Lo haces a mano, con pocos números y pequeños | `resumir_con_cuadrados`. Para nada más |

## En la práctica

Python trae las tres en `statistics`. Con una tabla de verdad, `pandas` las da todas juntas.

### Lo que se usa

```python
import statistics

datos = [12, 13, 15, 16, 29]
print(statistics.mean(datos), statistics.median(datos))
print(statistics.pstdev(datos), statistics.stdev(datos))
```

```salida
17 15
6.164414002968976 6.892024376045111
```

```python-nuevo
`statistics.mean()`: La media.
`statistics.median()`: La mediana. Con un número par de datos, el punto medio entre los dos de en medio.
`statistics.pstdev()`: La desviación, como la de esta ficha. Se usa cuando están **todos** los datos.
`statistics.stdev()`: La desviación cuando solo tienes unos pocos de muchos.
```

```python
import pandas as pd

pd.Series([12, 13, 15, 16, 29]).describe()
```

```salida
count     5.000000
mean     17.000000
std       6.892024
min      12.000000
25%      13.000000
50%      15.000000
75%      16.000000
max      29.000000
dtype: float64
```

```python-nuevo
`pd.Series()`: Una columna de una tabla.
`.describe()`: Un resumen: cuántos hay, la media, la desviación, el menor, los cuartiles y el mayor.
```

### Qué hace distinto

Hay **dos** desviaciones, y conviene saber cuál te están dando. `pstdev` divide entre los que hay, como la tuya. `stdev` divide entre **uno menos**, y da un poco más. Es la que se usa cuando los datos son una muestra, como mil personas de un país: con unas pocas se ve menos variedad de la que hay, y ese uno menos lo compensa. NumPy da la primera, y `pandas`, la segunda. Con muchos datos, apenas se nota.

`statistics` además es muy exacta: suma con fracciones, y no pierde ni la última cifra. A cambio, es lenta.

### Cuánto se gana

```ventaja
pregunta: Con 100 000 números, ¿cuánto más rápido será NumPy al dar las tres cosas?
una: [round(x, 6) for x in resumir(lista)]
otra: [round(x, 6) for x in con_numpy(tabla)]
crece: números
con: 10, 1000, 100000
hasta: 300000
importa: import random
importa: import numpy as np
importa: def con_numpy(tabla):
importa:     return float(tabla.mean()), float(tabla.std()), float(np.median(tabla))
prepara: lista = [random.randrange(1000) for _ in range(n + 1)]
prepara: tabla = np.array(lista)
da: 3 a 300
explicacion: Unas decenas de veces. Con diez números no vale la pena: preparar cada operación le cuesta más que hacerla.
```

### Qué límites quita

```destinos
resumir([1, 2, 3, 4]) = (2.5, 1.118033988749895, 3) → statistics.median([1, 2, 3, 4]) = 2.5 | Desaparece | Da el punto medio entre los dos.
resumir([170, 172, 168, 1.71]) = (127.9275, 72.88542905649935, 170) → statistics.median([170, 172, 168, 1.71]) = 169.0 | Sigue | Ninguna librería sabe que es un error. Pero la mediana casi no se entera, y compararla con la media lo descubre.
```

### Una costumbre: decir de cuántos es la media

Una tienda tiene un 5 de nota, y otra, un 4,7. ¿Cuál es mejor? Falta un dato:

```python
from algoritmos import resumir

opiniones = {
    "La nueva": [5],
    "La de siempre": [5, 5, 4, 5, 5, 4, 5, 5, 5, 4],
}
for tienda, notas in opiniones.items():
    media = resumir(notas)[0]
    print(f"{tienda}: {media:.1f} de {len(notas)}")
```

```salida
La nueva: 5.0 de 1
La de siempre: 4.7 de 10
```

Un 5 de una sola opinión no es una media: es una persona. Con pocos datos, cualquier cosa sale muy alta o muy baja, y por eso los pueblos más sanos de un país son casi siempre muy pequeños. Y los menos sanos, también. Al lado de cada media, escribe siempre de cuántos es.

### Cuándo escribir la tuya

Cuando los datos pasan y no se guardan: un sensor, una web con mucho tráfico, un juego. `resumir_al_vuelo` ocupa siete líneas.

## Resolver

Cuatro problemas, de menos a más, y al final una función con un fallo, para romperla. No hacen falta para seguir.

### Quién es más regular

Tres personas han tirado con arco, y tienes los puntos de cada una. Escribe `el_mas_regular`, que recibe un diccionario con las tiradas de cada cual, y devuelve el nombre de **quien tiene las tiradas más parecidas entre sí**, acierte mucho o poco.

```problema
clase: Usarlo
casos: el_mas_regular({"Ana": [2, 9, 3, 2], "Leo": [8, 8, 7, 8], "Mar": [10, 8, 6, 9]}) = "Leo"; el_mas_regular({"Ana": [1, 1, 1], "Leo": [10, 9, 10]}) = "Ana"; el_mas_regular({"Ana": [5, 9, 5, 9, 5, 9], "Leo": [7, 7, 7, 2, 7, 7]}) = "Leo"; el_mas_regular({"Ana": [0, 10]}) = "Ana"; el_mas_regular({"Ana": [1, 2, 3, 4, 5, 6, 7, 8], "Leo": [4, 6, 4, 6, 4, 6, 4, 6]}) = "Leo"
pista: Este código da a quien mejor tira. ¿Cuál de los tres resultados de `resumir` dice cuánto se separan?
pista: El segundo, `resumir(...)[1]`. Y se busca el menor, no el mayor.
```

```empieza
def el_mas_regular(tiradas):
    return max(tiradas, key=lambda quien: resumir(tiradas[quien])[0])
```

```resuelto
def el_mas_regular(tiradas):
    return min(tiradas, key=lambda quien: resumir(tiradas[quien])[1])
```

En un arquero conviene que la media sea alta y la desviación, baja. Pero entre una persona muy regular que falla siempre por el mismo lado y otra que acierta a veces, la primera es más fácil de corregir. En una fábrica pasa igual: primero se consigue que las piezas salgan todas iguales, y después se ajusta la medida.

### En cuál te fue mejor

Sacaste un 7 en lengua y un 8 en mates. Pero en lengua casi nadie pasó del 5, y en mates casi todo el mundo tuvo un 9. Escribe `en_cual_mejor`, que recibe un diccionario: de cada examen, las notas de la clase y la tuya. Devuelve el examen en el que mejor quedaste comparándote con los demás: **donde más te alejas de la media hacia arriba, contando en desviaciones**. En todos hay alguna nota distinta de las otras.

```problema
clase: Usarlo
casos: en_cual_mejor({"lengua": ([4, 5, 5, 6, 5], 7), "mates": ([9, 9, 10, 8, 9], 8)}) = "lengua"; en_cual_mejor({"lengua": ([2, 8, 2, 8], 7), "mates": ([4, 5, 5, 6], 6.5)}) = "mates"; en_cual_mejor({"historia": ([1, 9, 5], 6), "música": ([5, 6, 7], 6)}) = "historia"; en_cual_mejor({"uno": ([3, 4, 5], 3), "otro": ([0, 5, 10], 3)}) = "otro"; en_cual_mejor({"lengua": ([0, 5, 5, 5, 5, 5, 5, 10], 8), "mates": ([3, 7, 3, 7], 7)}) = "lengua"
pista: Este código mira cuántos puntos quedaste por encima de la media. Un punto por encima es mucho si todo el mundo sacó lo mismo, y es poco si hubo de todo.
pista: Divide lo que te alejas de la media entre la desviación de ese examen. Así se mide en «veces lo normal», y se puede comparar.
```

```empieza
def en_cual_mejor(examenes):
    def ventaja(cual):
        notas, mia = examenes[cual]
        return mia - resumir(notas)[0]

    return max(examenes, key=ventaja)
```

```resuelto
def en_cual_mejor(examenes):
    def ventaja(cual):
        notas, mia = examenes[cual]
        media, desviacion, _ = resumir(notas)
        return (mia - media) / desviacion

    return max(examenes, key=ventaja)
```

Ese número, cuántas desviaciones te alejas de la media, sirve para comparar cosas que no se pueden comparar: una altura con un peso, una nota con un tiempo. Cuando un médico dice que un bebé está «dentro de lo normal», es lo que ha mirado.

### La nota que hace falta

Llevas varias notas y queda un examen, que cuenta como los demás. Escribe `nota_necesaria`, que recibe las notas que tienes y la media que quieres, y devuelve qué hay que sacar. Si con un 0 ya llega, devuelve 0. Si no llega ni con un 10, `None`.

```problema
clase: Darle la vuelta
casos: nota_necesaria([6, 7, 5], 6.5) = 8.0; nota_necesaria([4, 4], 5) = 7; nota_necesaria([2, 3, 4], 6) = None; nota_necesaria([8, 9], 5) = 0; nota_necesaria([4, 5], 6) = 9; nota_necesaria([5, 5], 7) = None; nota_necesaria([2], 6) = 10; round(nota_necesaria([5, 6, 7], 6.2), 6) = 6.8
pista: Este código resta la media que tienes de la que quieres. Prueba con 4 y 4, para llegar a un 5: ¿basta con sacar un 6?
pista: Con el último serán `len(notas) + 1`. ¿Cuánto tienen que sumar entre todas para que la media sea esa? Lo que falte es la nota.
```

```empieza
def nota_necesaria(notas, quiero):
    return quiero + (quiero - sum(notas) / len(notas))
```

```resuelto
def nota_necesaria(notas, quiero):
    falta = quiero * (len(notas) + 1) - sum(notas)
    if falta > 10:
        return None
    return max(0, falta)
```

La media se deshace multiplicando: una media de 5 en tres exámenes son 15 puntos, caigan donde caigan. Y cuantas más notas hay, menos mueve la media una nueva. Con dos notas, un 10 la cambia mucho. Con veinte, apenas.

### ¿Puede ser casualidad?

Un grupo ha estudiado con música y otro en silencio, y las medias no son iguales. ¿Es por la música, o habría salido igual repartiéndolos a suertes? Escribe `por_casualidad`, que recibe las notas de los dos grupos, cuántas veces se prueba y la semilla. Cada vez **junta a todo el mundo, baraja, y hace dos grupos nuevos** del mismo tamaño. Devuelve en qué parte de las veces la diferencia entre las medias es **tan grande como la de verdad, o más**.

```problema
clase: Combinarlo
casos: por_casualidad([5, 6, 7], [5, 6, 7], 200, 1) = 1.0; por_casualidad([9], [2], 100, 1) = 1.0; abs(por_casualidad([8, 9, 10], [1, 2, 3], 5000, 2) - 0.1) < 0.025 = True; por_casualidad([10, 11, 12, 13, 14, 15], [1, 2, 3, 4, 5, 6], 3000, 3) < 0.02 = True; por_casualidad([4, 8], [5, 6, 7, 9], 300, 6) == por_casualidad([4, 8], [5, 6, 7, 9], 300, 6) = True; abs(por_casualidad([1, 2, 3], [8, 9, 10], 5000, 4) - 0.1) < 0.025 = True; abs(por_casualidad([7, 4, 8], [2, 3, 9], 5000, 5) - 0.7) < 0.04 = True
pista: Este código solo cuenta cuando gana el primer grupo. Si la diferencia al revés es igual de grande, también es casualidad.
pista: Las diferencias se comparan sin signo, con `abs`. Y `>=`, porque cuenta también la que es igual de grande.
```

```empieza
import random


def por_casualidad(unos, otros, veces, semilla=None):
    suerte = random.Random(semilla)
    de_verdad = resumir(unos)[0] - resumir(otros)[0]
    iguales = 0
    for _ in range(veces):
        todos = barajar(unos + otros, suerte.random())
        nuevos, resto = todos[: len(unos)], todos[len(unos) :]
        if resumir(nuevos)[0] - resumir(resto)[0] > de_verdad:
            iguales += 1
    return iguales / veces
```

```resuelto
import random


def por_casualidad(unos, otros, veces, semilla=None):
    suerte = random.Random(semilla)
    de_verdad = abs(resumir(unos)[0] - resumir(otros)[0])
    iguales = 0
    for _ in range(veces):
        todos = barajar(unos + otros, suerte.random())
        nuevos, resto = todos[: len(unos)], todos[len(unos) :]
        if abs(resumir(nuevos)[0] - resumir(resto)[0]) >= de_verdad - 1e-9:
            iguales += 1
    return iguales / veces
```

Si sale 0,4, no hay motivo para creérsela: repartiendo a suertes pasa casi la mitad de las veces. Si sale 0,01, es difícil que sea solo suerte, pero no imposible: le pasa a una de cada cien comparaciones donde no hay nada. Es la pregunta de cualquier estudio, desde una medicina hasta el color de un botón. Ese `1e-9` es por los decimales: dos medias iguales, calculadas en otro orden, pueden no serlo en la última cifra.

### La de en medio

Quien la escribió sabía que la mediana es la de en medio, y la cogió. En los cuatro casos de abajo acierta.

```rompe
casos: resumir([12, 13, 15, 16, 19]) = (15.0, 2.449489742783178, 15); resumir([7]) = (7.0, 0.0, 7); resumir([5, 5, 5, 5]) = (5.0, 0.0, 5); resumir([9, 5, 1]) = (5.0, 3.265986323710904, 5)
rompe: [3, 1, 2]
vale: isinstance(datos, list) and len(datos) > 0 and all(isinstance(x, (int, float)) for x in datos) | Una lista con números, y al menos uno.
pista: Mira en qué orden están los datos de los casos que acierta.
pista: Van de menos a más, o de más a menos. ¿Y si están revueltos?
```

```rota
def resumir(datos):
    suma = 0
    for x in datos:
        suma += x
    media = suma / len(datos)
    lejos = 0
    for x in datos:
        lejos += (x - media) ** 2
    desviacion = (lejos / len(datos)) ** 0.5
    mediana = datos[len(datos) // 2]
    return media, desviacion, mediana
```

Coge la que está en medio **de la lista**, y no la de en medio cuando están en orden. Con los datos ya ordenados acierta siempre, y por eso este fallo pasa todas las pruebas de quien escribe a mano ejemplos bonitos. Al probar algo que no promete que los datos vengan en orden, pon siempre una lista revuelta.
