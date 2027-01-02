# Relaciones
funcion: clases
acompañan: es_equivalencia
entradas: elementos = [23, 31, 27, 45, 38, 24], relacion = lambda x, y: x // 10 == y // 10
columnas: x, grupo, grupos
ademas: [[bool(relacion(x, y)) for y in elementos] for x in elementos]
resumen: Reparte unas cosas en grupos, con la regla que tú digas para saber cuáles van juntas.
aprendes: a darle a una función la regla con la que tiene que comparar, y a comprobar lo que esa regla tiene que cumplir.

## A mano

Organizas una cena para seis personas, de 23, 31, 27, 45, 38 y 24 años. Quieres repartirlas en mesas de gente parecida.

**Primera regla:** van juntos los de la misma década. Empiezas por quien tiene 23 y le buscas compañía: 27 y 24. Ya hay una mesa. Coges a otra persona sin sentar, la de 31, y con ella va la de 38. Queda la de 45, sola. Tres mesas, y cada uno en la suya.

**Segunda regla:** van juntos los que se llevan 5 años o menos. Parece igual de buena. Con quien tiene 23 van 24 y 27. Le toca a quien tiene 31, y busca compañía: se lleva 4 con quien tiene 27. Pero 27 ya está sentado en la otra mesa.

¿Lo cambias de mesa? Entonces 23 y 27 estarían separados, y se llevan 4. ¿Juntas las dos mesas? Entonces estarían juntos 23 y 31, que se llevan 8. **Con esa regla no hay ningún reparto bueno.** No es cuestión de buscar más.

**Ahora tú.** Prueba con estas otras dos reglas: «tienen el mismo número de hermanos» y «son amigos». ¿Cuál da mesas sin problemas?

```respuesta
**El número de hermanos.** Cada persona tiene uno solo, así que tiene una sola mesa.

Con «son amigos» pasa lo de los 5 años. Ana puede ser amiga de Leo, y Leo, de Eva, sin que Ana y Eva se conozcan. ¿En qué mesa se sienta Leo?
```

```datos
clases([23, 31, 27, 45, 38, 24], lambda x, y: x // 10 == y // 10) == [{23, 27, 24}, {31, 38}, {45}] = True
clases([23, 31, 27, 45, 38, 24], lambda x, y: abs(x - y) <= 5) == [{23, 24, 27}, {31, 27}, {45}, {38}] = True
27 - 23 = 4
31 - 23 = 8
```

## Predecir

La función recibe las cosas y también la regla. La regla es otra función: le das dos cosas y contesta `True` si van juntas. Se escribe con `lambda`, como en la etapa 5, y ahora con dos datos.

```partes
2-3: Ningún grupo todavía, y nadie colocado
4-5: Coge a uno que no esté en ningún grupo
6-9: Reúne a todos los que van con él
10-11: Guarda el grupo, y los da por colocados
12: Todos los grupos
```

```predecir
pregunta: ¿Cuántos grupos salen de `clases([4, 7, 10, 5, 8], lambda x, y: x % 3 == y % 3)`?
respuesta: 2
comprobar: da len(clases([4, 7, 10, 5, 8], lambda x, y: x % 3 == y % 3))
si 3: Al dividir entre 3 puede sobrar 0, 1 o 2. Pero aquí a ninguno le sobra 0.
si 5: Eso sería si cada uno fuera solo. ¿Cuánto les sobra a 4 y a 7?
pista: `%` es lo que sobra al dividir. ¿Cuánto sobra al dividir cada uno entre 3?
explicacion: A 4, 7 y 10 les sobra 1. A 5 y a 8, 2. Van juntos los que tienen el mismo resto, y los números no hace falta que se parezcan en nada más.
```

```repaso
pregunta: ¿Cuántos grupos salen de `{elementos}` con la regla `{relacion}`?
comprobar: da len(clases({elementos}, {relacion}))
con: [23, 31, 27], lambda x, y: x % 10 == y % 10; [1, 2, 3, 4, 5], lambda x, y: x % 2 == y % 2; [3, 6, 9], lambda x, y: x % 3 == y % 3; [10, 21, 32, 43], lambda x, y: x // 10 == y // 10; [1, 2, 3, 4, 5, 6, 7], lambda x, y: x % 5 == y % 5; [12, 24, 36, 17], lambda x, y: x % 12 == y % 12; [5, 14, 9, 12, 7], lambda x, y: x // 10 == y // 10
pista: Calcula para cada número lo que hay a un lado del `==`. ¿Cuántos resultados distintos salen?
explicacion: Hay un grupo por cada resultado distinto.
```

## Ejecutar

Las seis personas están en círculo. Cuando la regla dice que dos van juntas, se unen con una línea. Debajo se van llenando las mesas.

Con los botones cambia la regla. Con «se llevan 5 o menos», mira qué le pasa a quien tiene 27.

```frases
2: Todavía no hay ninguna mesa.
3: Y nadie está sentado.
4 si veces[4] > len(elementos): Ya ha pasado por todos.
4: Le toca a {elementos[veces[4] - 1]}.
5 si x in vistos: ¿{x} está sin sentar? No: ya tiene mesa.
5: ¿{x} está sin sentar? Sí. Hay que buscarle compañía.
6: Abre una mesa para {x}.
7 si veces[7] % (len(elementos) + 1) == 0: Ya ha comparado a {x} con todos.
7: Lo compara con {elementos[veces[7] % (len(elementos) + 1) - 1]}.
8 si x == y and relacion(x, y): ¿Va {x} consigo mismo? La regla dice que sí.
8 si relacion(x, y): ¿Van juntos {x} y {y}? La regla dice que sí.
8: ¿Van juntos {x} y {y}? La regla dice que no.
9 si y in vistos: Sienta a {y} en esta mesa. Pero ya estaba en otra.
9: Sienta a {y} en esta mesa.
10: La mesa está completa: {grupo}. Se guarda con las demás.
11: Apunta que esos ya están sentados.
12: Ya están todas las mesas.
fin si sum(len(g) for g in grupos) > len(set(elementos)): Devuelve {grupos}. Hay alguien en dos mesas: con esta regla no hay reparto.
fin si len(vistos) < len(set(elementos)): Devuelve {grupos}. Alguien se ha quedado sin mesa.
fin si not all(relacion(x, y) for g in grupos for x in g for y in g): Devuelve {grupos}. En una mesa hay dos que la regla no junta: tampoco es un reparto.
fin si len(grupos) == 0: Devuelve {grupos}. No había a quién repartir.
fin: Devuelve {grupos}. Cada uno está en una mesa, y solo en una.
```

```pregunta
6 si veces[6] <= 2 and len(elementos) <= 8 and relacion(x, x): Se abre una mesa para {x}. ¿Cuántos se sentarán en ella, contando a {x}?
opciones: {list(range(1, len(elementos) + 1))}
respuesta: {len({y for y in elementos if relacion(x, y)})}
comprobar: {len(luego(10)["grupo"])}
acierto: Sí. Son {sorted({y for y in elementos if relacion(x, y)})}.
fallo si dicha < buena: Son más. Compara a {x} con todos, y cuéntalo también.
fallo: Son menos. Compara a {x} con cada uno: ¿qué dice la regla?
```

Cambia ahora los años. Con la segunda regla, ¿encuentras seis edades en las que cada uno acabe en una sola mesa?

## Entender

**Cuándo funciona.** La regla tiene que cumplir tres cosas:

- **Cada uno va consigo mismo.** Si no, alguien se quedaría sin grupo.
- **Si uno va con otro, el otro va con él.** «Es más joven que» no lo cumple.
- **Si uno va con otro, y ese con un tercero, el primero va con el tercero.** «Se llevan 5 años o menos» no lo cumple: 23 va con 27, y 27 con 31, pero 23 no va con 31.

A una regla así se la llama **relación de equivalencia**. «Tiene los mismos años que», «mide lo mismo que», «deja el mismo resto que»: casi siempre llevan un «mismo».

De las dos que quedaban por probar, «tienen el mismo número de hermanos» sirve, y «son amigos» no. Un amigo de tu amigo puede no ser amigo tuyo, y falla la tercera.

**Por qué entonces nadie está en dos grupos.** Imagina que alguien estuviera en dos. Los del primero van con él, y él va con los del segundo. Por la tercera condición, los del primero van con los del segundo. Entonces no eran dos grupos: era uno.

Comprobarlo es escribir las tres condiciones, y mirar a todos:

```python
def es_equivalencia(elementos, relacion):
    if not all(relacion(x, x) for x in elementos):
        return False
    for x in elementos:
        for y in elementos:
            if relacion(x, y) and not relacion(y, x):
                return False
            for z in elementos:
                if relacion(x, y) and relacion(y, z) and not relacion(x, z):
                    return False
    return True

edades = [23, 31, 27, 45, 38, 24]
print(es_equivalencia(edades, lambda x, y: x // 10 == y // 10))
print(es_equivalencia(edades, lambda x, y: abs(x - y) <= 5))
```

```salida
True
False
```

**Y ya las usabas.** 1/2 y 2/4 son la misma fracción. Las 3 y las 15 son la misma hora en un reloj de agujas. En los dos casos hay cosas distintas que alguien decidió tratar como una sola.

```lineas
1: Define la función. Recibe las cosas y la regla.
2: La lista de grupos, vacía.
3: Los que ya están en algún grupo.
4: Pasa por cada elemento.
5: Si ya está en un grupo, no hay que hacer nada con él.
6: Empieza un grupo nuevo.
7: Lo compara con todos, también consigo mismo.
8: Llama a la regla. No sabe qué comprueba: solo si contesta `True` o `False`.
9: Si van juntos, entra en el grupo.
10: Guarda el grupo terminado.
11: Los del grupo ya están colocados.
12: Devuelve los grupos.
```

```python-nuevo
`lambda x, y`: Una función con dos datos, escrita en el sitio. Detrás de los dos puntos va lo que devuelve. Una regla contesta `True` o `False`.
`all()`: Dice si todos lo cumplen. En cuanto encuentra uno que no, para.
`any()`: Dice si lo cumple alguno. En cuanto lo encuentra, para.
`all(x > 0 for x in lista)`: Es como una lista hecha de golpe, sin corchetes. No guarda la lista: los va mirando de uno en uno.
```

## Cambiar

Hay reglas que no sirven para agrupar y sí para **ordenar**, como «es más bajo que». Escribe `es_orden`, que recibe lo mismo que `es_equivalencia` y dice si con esa regla se puede poner a todos en fila.

Tiene que cumplir dos cosas. De dos distintos, uno va delante del otro, y solo uno. Y si uno va delante de otro, y ese delante de un tercero, el primero va delante del tercero.

```cambiar
funcion: es_orden
pista: La segunda condición ya está. Para la primera, piensa en dos distintos. ¿Qué contestan `relacion(x, y)` y `relacion(y, x)` si ninguno va delante? ¿Y si van delante los dos?
casos: es_orden([3, 1, 2], lambda x, y: x < y) = True; es_orden([3, 1, 2], lambda x, y: x <= y) = True; es_orden([23, 31, 27], lambda x, y: x // 10 == y // 10) = False; es_orden([2, 8, 4], lambda x, y: y % x == 0) = True; es_orden([2, 3, 4], lambda x, y: y % x == 0) = False; es_orden(["piedra", "papel", "tijera"], lambda x, y: x + y in ["piedratijera", "tijerapapel", "papelpiedra"]) = False
```

```inicio
def es_orden(elementos, relacion):
    for x in elementos:
        for y in elementos:
            if relacion(x, y) and not relacion(y, x):
                return False
            for z in elementos:
                if relacion(x, y) and relacion(y, z) and not relacion(x, z):
                    return False
    return True
```

```solucion
def es_orden(elementos, relacion):
    for x in elementos:
        for y in elementos:
            if x != y and relacion(x, y) == relacion(y, x):
                return False
            for z in elementos:
                if relacion(x, y) and relacion(y, z) and not relacion(x, z):
                    return False
    return True
```

Los dos últimos casos fallan por motivos distintos. Entre 3 y 4 no hay quien vaya delante: ninguno divide al otro. Y en piedra, papel o tijera siempre gana uno, pero dan la vuelta, y no hay un primero.

«Es más bajo que» también falla si dos personas miden lo mismo: ninguna va delante. Para ponerlas en fila habría que decir qué se hace con los empates.

## Llevar al límite

```limite
clases([], lambda x, y: x == y) = [] | Correcto. Sin nadie, no hay grupos.
clases([5, 5, 3], lambda x, y: x == y) = [{5}, {3}] | Correcto si son números. Si eran dos personas de 5 años, falta una: un conjunto no guarda dos veces lo mismo. `agrupar_por`, en «Resolver», guarda a las dos.
clases([23, 31, 27], lambda x, y: abs(x - y) <= 5) = [{23, 27}, {27, 31}] | Falla. El 27 está en dos grupos, y no avisa.
clases([27, 23, 31], lambda x, y: abs(x - y) <= 5) = [{23, 27, 31}] | Falla. Son los mismos tres, en otro orden, y sale otra cosa. Y 23 y 31 están juntos sin que la regla lo diga.
```

```arreglo
caso: clases([23, 31, 27], lambda x, y: abs(x - y) <= 5)
pista: El fallo no está en `clases`. Está en lo que se le ha dado. ¿Quién sabe si una regla sirve?
idea: Preguntarle a `es_equivalencia` antes de empezar. Si dice que no, se para con un aviso claro, en lugar de dar unos grupos que no lo son.
prueba: clases_revisadas([23, 31, 27, 45], lambda x, y: x // 10 == y // 10) = [{23, 27}, {31}, {45}]; clases_revisadas([23, 31, 27], lambda x, y: abs(x - y) <= 5) = ValueError
cuesta: Comprobar es más trabajo que repartir. Con las seis edades, 392 preguntas a la regla, frente a 18.
```

```arreglado
clases_revisadas
```

```arreglo
caso: clases([27, 23, 31], lambda x, y: abs(x - y) <= 5)
pista: ¿Y si a dos los puede unir un tercero? Entonces 23 y 31 estarían juntos siempre, y no solo cuando el 27 va primero.
idea: Cambiar lo que se pide: van juntos los que están unidos por una cadena. Cada uno que llega junta en un solo grupo todos los grupos en los que tiene a alguien.
prueba: clases_en_cadena([27, 23, 31], lambda x, y: abs(x - y) <= 5) = [{23, 27, 31}]; clases_en_cadena([23, 31, 27], lambda x, y: abs(x - y) <= 5) = [{23, 27, 31}]; clases_en_cadena([1, 9, 2, 20], lambda x, y: abs(x - y) <= 5) = [{9}, {1, 2}, {20}]
cuesta: En un mismo grupo puede haber gente que no se parece en nada. Con edades de 20, 25, 30… hasta 90 saldría un solo grupo.
```

```arreglado
clases_en_cadena
```

**Ya sabes** darle a una función la regla, y no solo los datos. `clases` sirve para edades, palabras o fechas sin cambiarle ni una letra. Solo pide que se puedan guardar en un conjunto.

**Hoy** la aplicación de fotos de tu teléfono junta las de la misma persona con algo muy parecido a esas cadenas. Una cara de frente se parece a otra de medio lado, y esa, a una de perfil, aunque la primera y la última no se parezcan.

## Variantes

Las dos hacen lo mismo que la oficial, siempre que la regla sea una equivalencia. La primera le hace menos preguntas a la regla, sobre todo si hay muchos grupos. La segunda no le hace ninguna.

### Comparar con uno de cada grupo

Si 23 y 27 van juntos, compararse con uno es compararse con los dos. Basta con guardar un ejemplo de cada grupo y preguntar solo por él.

```variante
funcion: clases_con_ejemplo
tipo: Otra idea
mide: preguntas a la regla = 8; preguntas a la regla = 6
datos: [23, 31, 27, 45, 38, 24], lambda x, y: x // 10 == y // 10; [1, 2, 3, 4], lambda x, y: x == y; [2, 4, 6, 8], lambda x, y: x % 2 == y % 2
iguales: len(elementos) > 1 and es_equivalencia(elementos, relacion)
```

```predecir
pregunta: Con cuatro números que van todos juntos, ¿cuántas preguntas hace esta variante?
respuesta: 3
comprobar: veces 6 clases_con_ejemplo([2, 4, 6, 8], lambda x, y: x % 2 == y % 2)
si 4: El primero no tiene con quién compararse: todavía no hay ningún grupo.
si 6: Eso sería comparar todas las parejas. ¿Con cuántos se compara el 8?
pista: El 2 abre el grupo y queda de ejemplo. ¿Con quién se comparan los demás?
explicacion: El 4, el 6 y el 8, una vez cada uno, siempre con el 2.
```

```python-nuevo
`break`: Sale del bucle en ese momento, sin mirar los que quedan. Aquí, porque ya ha encontrado su grupo.
`.values()`: Los valores de un diccionario, sin las claves. Con `list()` se vuelven una lista.
```

Confía del todo en la tercera condición. Con «se llevan 5 o menos» el resultado cambiaría según quién hubiera quedado de ejemplo.

### Poner una etiqueta

En lugar de preguntar si dos son de la misma década, se calcula **la década de cada uno**. Los que tienen la misma etiqueta van al mismo cajón de un diccionario. No se comparan entre ellos nunca.

```variante
funcion: clases_por_etiqueta
llama: clases_por_etiqueta(elementos, lambda x: x // 10)
tipo: Otra idea
mide: preguntas a la regla = 8; etiquetas = 4
datos: [23, 31, 27, 45, 38, 24], lambda x, y: x // 10 == y // 10; [1, 12, 23, 34], lambda x, y: x // 10 == y // 10
iguales: len(elementos) > 0 and all(relacion(x, y) == (x // 10 == y // 10) for x in elementos for y in elementos)
```

```predecir
pregunta: La oficial, con 100 edades en 10 décadas, hace 1000 preguntas. ¿Cuántas etiquetas calcula esta?
respuesta: 100
comprobar: veces 4 clases_por_etiqueta(list(range(100)), lambda x: x // 10)
si 10: Esas son las etiquetas distintas. Pero hay que calcular la de cada uno.
pista: ¿Cuántas veces hace falta mirar a cada persona?
explicacion: Una por persona. El trabajo ya no depende de cuántos grupos haya.
```

A cambio, hay que saber cuál es la etiqueta. Para «la misma década» sale sola. Para «son la misma fracción» es la fracción simplificada. Para «es la misma cara en dos fotos» no la conoce nadie, y hay que comparar.

### Cuál usar

| Si… | Usa |
|---|---|
| Solo sabes decir si dos van juntos | `clases_con_ejemplo` |
| Quieres ver cómo se forma cada grupo | `clases` |
| Hay una etiqueta | `clases_por_etiqueta` |
| No sabes si la regla sirve | `clases_revisadas`, un arreglo de «Llevar al límite» |
| Valen las cadenas | `clases_en_cadena`, el otro arreglo |
| Es para un programa de verdad | `groupby`, de `pandas`. Es lo que sigue, «En la práctica» |

## En la práctica

Casi siempre hay una etiqueta. Por eso las librerías agrupan por etiquetas, y no por parejas.

### Lo que se usa

`groupby`, de [pandas](libreria/pandas). Los datos van en una tabla, y la etiqueta es una columna más:

```python
import pandas as pd

gente = pd.DataFrame({
    "nombre": ["Ana", "Luis", "Eva", "Sol", "Bea", "Iker"],
    "edad": [23, 31, 27, 45, 38, 24],
})
gente["década"] = gente["edad"] // 10 * 10
print(gente.groupby("década")["nombre"].agg(list))
```

```salida
década
20    [Ana, Eva, Iker]
30         [Luis, Bea]
40               [Sol]
Name: nombre, dtype: object
```

```python-nuevo
`pd.DataFrame()`: Una tabla. Se le da un diccionario: el nombre de cada columna y su lista.
`gente["edad"] // 10`: La cuenta se hace con toda la columna de una vez. Al guardarla en `gente["década"]`, la tabla gana una columna.
`.groupby()`: Junta las filas que tienen lo mismo en una columna.
`.agg()`: Dice qué hacer con cada grupo: ponerlo en una lista, contarlo, sumarlo, sacar la media…
```

La última línea solo dice qué columna es y de qué tipo.

### Qué hace distinto

Es `clases_por_etiqueta`: calcula la etiqueta de cada fila y las junta sin compararlas. Y no se queda en los grupos. Lo normal es querer un dato de cada uno, y lo saca en la misma línea:

```python
import pandas as pd

gente = pd.DataFrame({"edad": [23, 31, 27, 45, 38, 24]})
gente["década"] = gente["edad"] // 10 * 10
print(gente.groupby("década")["edad"].agg(["count", "mean"]))
```

```salida
        count       mean
década                  
20          3  24.666667
30          2  34.500000
40          1  45.000000
```

En orden: la década, cuántos hay y su edad media.

### Cuánto se gana

Lo que cambia el tiempo es la idea, no la librería. Aquí se compara la oficial con la de las etiquetas, las dos escritas en Python.

```ventaja
pregunta: Con 1000 números y cientos de grupos, ¿cuánto más rápido será poner etiquetas que preguntar por parejas?
una: clases(numeros, lambda x, y: x // 10 == y // 10)
otra: clases_por_etiqueta(numeros, lambda x: x // 10)
crece: números
con: 10, 100, 1000
hasta: 3000
importa: import random
importa: from algoritmos.variantes import clases_por_etiqueta
prepara: numeros = random.sample(range(10 * n), n)
da: 80 a 600
al crecer: se dispara
explicacion: Más de cien veces. Con diez veces más números, aquí también hay diez veces más grupos. Las etiquetas cuestan diez veces más, y las parejas, cien.
```

### Qué límites quita

```destinos
clases([23, 31, 27], lambda x, y: abs(x - y) <= 5) = [{23, 27}, {27, 31}] → pd.Series([23, 31, 27]).groupby(lambda x, y: abs(x - y) <= 5) = TypeError | Avisa | Esa regla no se puede ni pedir. Quiere una función de un solo dato, que dé la etiqueta, y con una etiqueta nadie cae en dos grupos.
clases([27, 23, 31], lambda x, y: abs(x - y) <= 5) = [{23, 27, 31}] → pd.Series([27, 23, 31]).groupby(lambda x, y: abs(x - y) <= 5) = TypeError | Avisa | En cualquier orden: el error está en la regla, y no en los datos.
int(pd.Series([23, 31, 27]).groupby([20, 30, None]).count().sum()) = 2 | Aparece | Eran tres. Al que no tiene etiqueta lo deja fuera sin avisar. Con `groupby(…, dropna=False)` se queda.
```

### Una costumbre: comprobar lo que un algoritmo da por hecho

`clases` da por hecho que la regla es una equivalencia. La búsqueda binaria, que la lista está ordenada. Euclides, que los números son enteros. Ninguno lo mira, y si no se cumple dan una respuesta con buena pinta, que es la peor manera de fallar.

Mirarlo cada vez sale caro. Lo normal es comprobarlo **una vez, con unos pocos datos**, al escribir el programa:

```python
muestra = [23, 31, 27, 45, 38, 24, 0, 9, 10]
assert es_equivalencia(muestra, lambda x, y: x // 10 == y // 10)
```

Si no dice nada, es que con esos datos no falla. No es una garantía: con 23, 24 y 27, «5 años o menos» también pasaría. Por eso conviene que en la muestra haya números muy distintos, y casos justos en el borde, como el 9 y el 10.

### Cuándo escribir la tuya

Cuando no hay etiqueta, y solo sabes decir si dos cosas son «la misma». Dos textos que casi coinciden, dos fotos, dos direcciones escritas de otra manera. Entonces compara con un ejemplo de cada grupo, y desconfía: «casi iguales» no es una equivalencia, por lo mismo que no lo era «5 años o menos».

## Resolver

Cuatro problemas, de menos a más, y al final una función con un fallo, para romperla. No hacen falta para seguir.

### La misma hora en el reloj

En un reloj de agujas, las 3 y las 15 son la misma hora. También 3 y 27, que es la hora que será dentro de un día. Escribe `misma_hora`, que recibe dos horas y dice si las agujas de las horas apuntan al mismo sitio.

```problema
clase: Usarlo
casos: misma_hora(15, 3) = True; misma_hora(3, 15) = True; misma_hora(3, 27) = True; misma_hora(15, 4) = False; misma_hora(0, 12) = True; misma_hora(-1, 11) = True; misma_hora(6, 6) = True
pista: Este código solo dice que sí cuando la primera es justo 12 más. ¿Es una equivalencia? ¿Va 6 con 6?
pista: Van juntas si se llevan 0, 12, 24, 36… Dicho de otra manera: si a la diferencia, al dividirla entre 12, no le sobra nada.
```

```empieza
def misma_hora(x, y):
    return x == y + 12
```

```resuelto
def misma_hora(x, y):
    return (x - y) % 12 == 0
```

Con ella, `clases(range(24), misma_hora)` da doce grupos de dos: las doce horas de la esfera. A trabajar así, con los restos, se dedica la etapa 10.

### Agrupar por lo que tú digas

Escribe `agrupar_por`, que recibe una lista y una función que da la etiqueta. Devuelve un diccionario: para cada etiqueta, la lista de los que la tienen, en el orden en que llegaron y con sus repetidos.

```problema
clase: Usarlo
casos: agrupar_por(["sol", "mesa", "mar"], lambda palabra: len(palabra)) = {3: ["sol", "mar"], 4: ["mesa"]}; agrupar_por([1, 2, 3, 4], lambda n: n % 2) = {1: [1, 3], 0: [2, 4]}; agrupar_por([5, 5], lambda n: n) = {5: [5, 5]}; agrupar_por([], lambda n: n) = {}
pista: Este código deja solo al último de cada grupo. ¿Qué hace `grupos[suya] = [x]` con lo que ya hubiera?
pista: Lo borra. Crea la lista vacía solo si la etiqueta es nueva, y después añade siempre con `append`.
```

```empieza
def agrupar_por(elementos, etiqueta):
    grupos = {}
    for x in elementos:
        suya = etiqueta(x)
        grupos[suya] = [x]
    return grupos
```

```resuelto
def agrupar_por(elementos, etiqueta):
    grupos = {}
    for x in elementos:
        suya = etiqueta(x)
        if suya not in grupos:
            grupos[suya] = []
        grupos[suya].append(x)
    return grupos
```

Se usa tanto que Python trae un diccionario que crea la lista él solo: `defaultdict(list)`, de `collections`. Está en Consulta.

### Los que cenarían a solas

En la cena, quien tiene 45 se queda sin compañía. Escribe `sueltos`, que recibe lo mismo que `clases` y devuelve la lista de los que no van con nadie más. Ojo: puede haber dos personas de la misma edad.

```problema
clase: Darle la vuelta
casos: sueltos([23, 31, 27, 45, 38, 24], lambda x, y: x // 10 == y // 10) = [45]; sueltos([4, 4, 7], lambda x, y: x == y) = [7]; sueltos([1, 2, 3], lambda x, y: x == y) = [1, 2, 3]; sueltos([], lambda x, y: x == y) = []; sueltos([23, 31, 27, 40], lambda x, y: abs(x - y) <= 5) = [40]
pista: Este código no encuentra a nadie, porque todos van con alguien: consigo mismos.
pista: `x != y` no basta: con dos de 4 años, cada uno creería estar solo. Hay que mirar la posición, con `enumerate`: que `i` y `j` sean distintas.
```

```empieza
def sueltos(elementos, relacion):
    solos = []
    for x in elementos:
        if not any(relacion(x, y) for y in elementos):
            solos.append(x)
    return solos
```

```resuelto
def sueltos(elementos, relacion):
    solos = []
    for i, x in enumerate(elementos):
        if not any(i != j and relacion(x, y) for j, y in enumerate(elementos)):
            solos.append(x)
    return solos
```

`any` para en cuanto encuentra a uno. Quien tiene compañía se descarta enseguida, y solo a los sueltos se los compara con todos.

### ¿Está bien repartido?

Alguien te da unos grupos ya hechos. Escribe `es_reparto`, que recibe la lista de grupos y la de todos los elementos, y dice si es un reparto de verdad: nadie en dos grupos, nadie fuera, ningún invitado de más y ningún grupo vacío.

```problema
clase: Combinarlo
casos: es_reparto([{1, 2}, {3}], [1, 2, 3]) = True; es_reparto([{1, 2}, {2, 3}], [1, 2, 3]) = False; es_reparto([{1}, {2}], [1, 2, 3]) = False; es_reparto([{1, 2, 3}, set()], [1, 2, 3]) = False; es_reparto([{1, 2}, {3}, {4}], [1, 2, 3]) = False; es_reparto([], []) = True
pista: Este código comprueba que no falte ni sobre nadie. Faltan los grupos que se pisan y los vacíos. ¿Cuándo se nota que un grupo pisa a otro?
pista: Al llegar a él: antes de juntarlo, `vistos & grupo` tiene que ser un conjunto vacío.
```

```empieza
def es_reparto(grupos, elementos):
    vistos = set()
    for grupo in grupos:
        vistos = vistos | grupo
    return vistos == set(elementos)
```

```resuelto
def es_reparto(grupos, elementos):
    vistos = set()
    for grupo in grupos:
        if grupo == set() or (vistos & grupo) != set():
            return False
        vistos = vistos | grupo
    return vistos == set(elementos)
```

Con ella puedes probar `clases` sin mirar el resultado: `es_reparto(clases(edades, regla), edades)` tiene que dar `True`. Es una buena prueba, porque no hace falta saber cuál es la respuesta. Pero solo mira que sea un reparto, y no que cumpla la regla: con 27, 23 y 31, y «5 años o menos», también da `True`.

### Comparar solo con el anterior

Quien escribió esta versión se ahorra casi todas las preguntas. Cada uno se compara solo con el que va justo delante: si van juntos, entra en su grupo, y si no, abre otro. En los tres casos de abajo acierta.

```rompe
casos: clases([21, 24, 35, 38], lambda x, y: x // 10 == y // 10) = [{21, 24}, {35, 38}]; clases([7, 7, 2], lambda x, y: x == y) = [{7}, {2}]; clases([4], lambda x, y: x == y) = [{4}]
vale: es_equivalencia(elementos, relacion) | La regla tiene que ser una equivalencia. Si no, tampoco la oficial la reparte bien.
rompe: [21, 35, 24], lambda x, y: x // 10 == y // 10
pista: En los tres casos, los que van juntos ya venían juntos.
pista: Pon a uno de otro grupo en medio de dos que sí van juntos.
```

```rota
def clases(elementos, relacion):
    grupos = []
    for i, x in enumerate(elementos):
        if i > 0 and relacion(elementos[i - 1], x):
            grupos[-1].add(x)
        else:
            grupos.append({x})
    return grupos
```

No es una mala idea si los datos vienen ordenados. Python trae una función que hace justo esto, `itertools.groupby`, y es una de las que más sorpresas da: quien no la conoce espera que junte a todos, y solo junta a los que van seguidos. **Antes de usarla, ordena por esa misma etiqueta.**
