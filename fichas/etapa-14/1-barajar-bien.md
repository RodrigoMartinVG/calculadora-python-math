# Barajar bien
funcion: barajar
entradas: lista = ["A", "B", "C", "D"], semilla = 7
columnas: i, j, lista
ademas: {"bien": repetir(lambda s: barajar(range(len(lista)), s), 6000), "mal": repetir(lambda s: variantes.barajar_a_lo_loco(range(len(lista)), s), 6000)} if 2 <= len(lista) <= 4 else None
resumen: Pone una lista en otro orden, de manera que todos los órdenes tengan las mismas posibilidades.
aprendes: a usar el azar sin que favorezca a nadie, y a repetirlo cuando hace falta.
siguiente: Elegir al azar también sirve para ir más deprisa. En la próxima se encuentra al tercero de una carrera sin ordenar a nadie.

## A mano

Tienes tres cartas en la mesa, A, B y C, y un dado. Quieres barajarlas bien: que los seis órdenes posibles tengan las mismas posibilidades. **¿Cómo lo haces?**

Lo primero que se ocurre es esto: **cada carta, por turnos, se cambia con una cualquiera de las tres.** El dado dice con cuál. Parece justo. En [el generador de azar](/fichas/generador-pseudoaleatorio) había un problema en el que esto hacía trampa. Aquí se ve por qué:

- Tiras tres veces, y cada vez hay tres posibilidades: 3 × 3 × 3 = **27 caminos**, todos iguales.
- Los órdenes posibles son **6**.

Cada camino termina en un orden. Y 27 entre 6 no es exacto, así que no pueden tocarles los mismos. Si los sigues uno a uno, sale esto:

| Acaba en | ABC | ACB | BAC | BCA | CAB | CBA |
|---|---|---|---|---|---|---|
| Caminos | 4 | 5 | 5 | 5 | 4 | 4 |

Nadie ha hecho trampa, y aun así unos órdenes salen más que otros. Ahora, de otra manera: **se decide quién va la última, entre las tres. Después, quién va la segunda, entre las dos que quedan.** La que sobra va la primera.

- Caminos: 3 × 2 = **6**. Uno para cada orden.

**Ahora tú.** Haz las dos cuentas con cuatro cartas. ¿Cuántos caminos hay de cada manera? ¿Y cuántos órdenes?

```respuesta
Cambiando cada una con una cualquiera, 4 × 4 × 4 × 4 = **256** caminos. Decidiendo de atrás hacia delante, 4 × 3 × 2 = **24**. Y los órdenes son **24**. 256 entre 24 no es exacto, así que la primera manera vuelve a hacer trampa sin querer.
```

```datos
3**3 = 27
len({"".join(barajar("ABC", s)) for s in range(200)}) = 6
27 % 6 > 0 = True
4**4 % (4 * 3 * 2) > 0 = True
4**4 = 256
4 * 3 * 2 = 24
```

## Predecir

El programa hace lo segundo. Empieza por el final de la lista: elige una, la pone en su sitio, y ese sitio ya no se vuelve a tocar.

```partes
1: Trae el azar de Python
4: El dado, con su semilla
5: Una copia, para no tocar la tuya
6: De la última a la segunda
7: Elegir una entre las que quedan
8: Ponerla en su sitio
9: La copia, ya barajada
```

La semilla es la de la etapa 10: con la misma, sale siempre lo mismo. Si no la pones, vale `None`, y cada vez sale algo distinto.

```predecir
pregunta: Con una baraja de 52 cartas, ¿cuántas veces se ejecuta la línea 7?
respuesta: 51
comprobar: veces 7 barajar(list(range(52)), 1)
si 52: La última que queda no tiene con quién cambiarse. El `range` termina antes del 0.
si 50: Mira dónde empieza y dónde acaba el `range` de la línea 6. El 1 sí entra.
pista: Con tres cartas se tira dos veces. ¿Y con cuatro?
explicacion: Una por carta, menos la última que queda, que ya está donde tiene que estar.
```

```predecir
pregunta: ¿Cuántas barajas distintas pueden salir con 5 cartas?
respuesta: 120
comprobar: da len({"".join(barajar("ABCDE", s)) for s in range(3000)})
si 3125: Eso es 5 × 5 × 5 × 5 × 5. Aquí cada vez se elige entre una menos.
si 14: Se multiplican, no se suman: por cada elección de la primera hay cuatro de la segunda.
si 24: Esas son con 4. Con una más, hay 5 veces más.
pista: La primera vez se elige entre 5. ¿Y la segunda?
explicacion: 5 × 4 × 3 × 2 = 120. Son todos los órdenes que hay, y a cada uno se llega por un solo camino.
```

```repaso
pregunta: ¿Cuántas barajas distintas pueden salir de `barajar({lista})`?
comprobar: da len({str(barajar({lista}, s)) for s in range(1000)})
con: ["A", "B"], 1; ["A", "B", "C"], 1; ["A", "A", "B"], 1; ["A", "A", "A"], 1; ["A", "A", "B", "B"], 1; ["A", "B", "B", "B"], 1; ["A", "B", "C", "D"], 1
pista: ¿Entre cuántas se elige cada vez? ¿Y qué pasa si dos son iguales?
explicacion: Cada vez se elige entre una menos: con tres cartas, 3 × 2. Y si dos son iguales, cambiarlas entre sí no se nota, así que salen menos barajas distintas.
```

## Ejecutar

Arriba, las cartas. Las que tienen el fondo de color ya están en su sitio. Debajo, lo que pasa al barajar 6000 veces de las dos maneras: una barra por cada orden.

```frases
4: Prepara el dado. Con la misma semilla, las tiradas serán las mismas.
5: Hace una copia. La lista que le has dado se queda como está.
6 si len(lista) < 2: No hay nada que barajar.
6 si veces[6] == 1: Empieza por el final. Falta decidir quién va la última.
6 si veces[6] >= len(lista): Solo queda una sin decidir, y ya está en su sitio.
6: Queda una menos por decidir.
7: Para el sitio {i + 1} se puede elegir entre {i + 1}: las que aún no están fijas.
8 si i == j: Ha salido la {j + 1}.ª, que es ella misma. Se queda donde está.
8: Ha salido la {j + 1}.ª. Se cambia con la que está en el sitio {i + 1}.
9: Todas están en su sitio.
fin: Devuelve {valor}. Hay un solo camino hasta este orden, igual que hasta cualquier otro.
```

```pregunta
7: Falta decidir quién va en el sitio {i + 1}. ¿Entre cuántas se elige?
opciones: {range(2, len(lista) + 1)}
respuesta: {i + 1}
comprobar: {len(lista[: i + 1])}
acierto: Las que aún no están fijas, y ella misma también cuenta.
fallo si dicha > i + 1: Alguna de esas ya está en su sitio, y no se vuelve a tocar.
fallo: Falta alguna. La que está ahora en ese sitio también se puede quedar en él.
```

Pulsa «Otra baraja» varias veces. Las cartas cambian. ¿Cambian las barras?

## Entender

**Por qué así es justo.** A cada orden se llega por un solo camino, y todos los caminos cuestan lo mismo: una elección entre cuatro, otra entre tres y otra entre dos. Ninguno puede salir más que otro.

**Por qué lo otro no lo es.** Con cuatro cartas hay 256 caminos para 24 órdenes. Aunque el dado sea perfecto, unos órdenes se llevan 15 caminos, y otros, 8. **El dado estaba bien. Lo que no cuadra es la cuenta**, porque 256 no se puede repartir en 24 partes iguales. Y no se nota mirando una baraja, ni diez. Por eso es un fallo tan malo: el programa funciona, no da ningún error, y está torcido para siempre.

**Por qué se elige también a sí misma.** La línea 7 llega hasta `i + 1`. Con `i`, ninguna carta podría quedarse donde estaba, y eso sí que no es azar: en una baraja de verdad, de vez en cuando alguna no se mueve.

**De papel y lápiz.** Lo publicaron así Ronald Fisher y Frank Yates en 1938, para repartir las parcelas de un experimento: escribir los números, tachar uno al azar, apuntarlo y volver a empezar con los que quedan. Cambiarlas de sitio dentro de la misma lista es de 1964.

```lineas
1: Trae la librería del azar.
3: La semilla va la última, y se puede no poner.
4: Un generador propio. Si compartiera el de todo el programa, otra función podría cambiarle las tiradas.
5: Copia la lista. Así la tuya no cambia, y también sirve un texto.
6: `i` es el sitio que se decide: el último, el penúltimo… hasta el segundo.
7: Un número del 0 al `i`. El `i` también puede salir.
8: Las dos cambian de sitio. A partir de aquí, la del sitio `i` no se mueve más.
9: Devuelve la copia.
```

## Cambiar

En una partida de cartas no hace falta barajar las 52 para dar 5. Escribe `repartir_cartas`, que recibe la lista, cuántas cartas quieres y la semilla. Devuelve **las últimas `k` de la baraja**, las mismas que con `barajar`, pero sin seguir barajando cuando ya las tiene.

```cambiar
funcion: repartir_cartas
pista: `barajar` decide las cartas empezando por el final. ¿Cuántas vueltas hacen falta para tener decididas las `k` últimas?
casos: repartir_cartas(["A", "B", "C", "D", "E"], 2, 7) = ["B", "C"]; repartir_cartas(["A", "B", "C"], 3, 1) = ["B", "C", "A"]; repartir_cartas(["A", "B", "C"], 0, 1) = []; repartir_cartas(list(range(52)), 5, 3) == barajar(list(range(52)), 3)[47:] = True
```

```inicio
import random


def repartir_cartas(lista, k, semilla=None):
    suerte = random.Random(semilla)
    lista = list(lista)
    for i in range(len(lista) - 1, 0, -1):
        j = suerte.randrange(i + 1)
        lista[i], lista[j] = lista[j], lista[i]
    return lista
```

```solucion
import random


def repartir_cartas(lista, k, semilla=None):
    suerte = random.Random(semilla)
    lista = list(lista)
    desde = len(lista) - k
    for i in range(len(lista) - 1, desde - 1, -1):
        j = suerte.randrange(i + 1)
        lista[i], lista[j] = lista[j], lista[i]
    return lista[desde:]
```

Solo cambia dónde termina el `range`. Para dar 5 cartas de una baraja son 5 vueltas, y para hacer un sorteo de 3 premios entre un millón de personas, 3. Cuidado con `lista[-k:]`: con `k = 0` no da ninguna carta, sino todas.

## Llevar al límite

```limite
barajar([]) = [] | Correcto. Con una lista vacía o con una sola carta no hay nada que barajar.
barajar(["A", "B", "C", "D"], 7) == barajar(["A", "B", "C", "D"], 7) = True | Correcto. Con la misma semilla sale la misma baraja. Así se repite una partida, o una prueba que ha fallado.
[s for s in range(10000) if barajar("ABCDEFGH", s) == barajar("ABCDEFGH", 4821)] = [4821] | Falla, si hay dinero. Viendo cómo han quedado ocho cartas, se prueban semillas hasta dar con la suya. Y con ella salen todas las demás.
"".join(barajar("aaabbb", 4)) = 'bbbaaa' | Falla, si son canciones. Cada letra es alguien que canta: suenan tres seguidas de la misma persona. Es azar de verdad, pero nadie se lo cree.
```

```arreglo
caso: [s for s in range(10000) if barajar("ABCDEFGH", s) == barajar("ABCDEFGH", 4821)]
pista: El problema no es cómo se baraja, sino que haya una semilla. ¿Qué trae Python para lo que nadie debe adivinar?
idea: Sacar los números de `secrets`, que no tiene semilla. Lo demás es igual. En 1999, unos programadores lo hicieron con una web de póker que usaba la hora como semilla: solo había 86 400 000 posibles. Con el reloj en hora con el de la web quedaban unas 200 000, y un ordenador las probaba todas durante la partida.
prueba: sorted(barajar_en_secreto("ABCDEFGH")) == list("ABCDEFGH") = True; barajar_en_secreto([]) = []; barajar_en_secreto(range(52)) == barajar_en_secreto(range(52)) = False
cuesta: Ya no se puede repetir. Si alguien se queja de una partida, hay que haberla guardado.
```

```arreglado
barajar_en_secreto
```

```arreglo
caso: "".join(barajar("aaabbb", 4))
pista: Si una persona tiene tres canciones, ¿cada cuánto debería sonar una?
idea: Repartir las de cada cual por toda la lista, a la misma distancia unas de otras, y que el azar solo decida dónde empieza cada una. Después se ordenan todas por su sitio. Es parecido a lo que hizo Spotify en 2014, cuando mucha gente se quejaba de que su azar no era azar.
prueba: "".join(barajar_repartiendo("aaabbb", 4)) = 'bababa'; "".join(barajar_repartiendo("aaaab", 4)) = 'abaaa'; sorted(barajar_repartiendo("aabbcc", 1)) == list("aabbcc") = True; barajar_repartiendo([]) = []
cuesta: Ya no todos los órdenes son posibles, y es lo que se pedía. Además recibe quién canta cada canción, no su título: para usarla de verdad hay que decirle también de quién es cada una.
```

```arreglado
barajar_repartiendo
```

```python-nuevo
`.random()`: Un número con decimales al azar, entre 0 y 1. Puede salir el 0, pero no el 1.
```

**Ya sabes** usar el azar sin torcerlo, y que «al azar» y «bien repartido» son dos cosas distintas.

**Hoy** lo hacen igual `random.shuffle` en Python y cualquier juego de cartas del móvil. Y cuando se prueba una medicina, así se decide quién toma la de verdad.

## Variantes

La primera es la que se le ocurre a todo el mundo. La segunda es la que se usa cuando no se puede programar.

### Cada una con una cualquiera

La primera manera de «A mano». Solo cambian dos cosas: pasa por todas, y elige siempre entre todas.

```variante
funcion: barajar_a_lo_loco
tipo: Punto de partida
mide: tiradas = 7; tiradas = 7
datos: ["A", "B", "C", "D"], 7; ["A", "B"], 3; ["as", "dos", "tres", "cuatro", "sota", "caballo", "rey"], 1
compara: sorted(una) == sorted(otra)
iguales: True
```

```predecir
pregunta: Con 3 cartas, ¿cuántas veces tira el dado?
respuesta: 3
comprobar: veces 7 barajar_a_lo_loco(["A", "B", "C"], 1)
si 2: Esas son las de la oficial. Aquí la última también tira.
si 27: Esos son los caminos. Se pregunta por las tiradas de una vez.
pista: Mira el `range` de la línea 6. ¿Deja alguna fuera?
explicacion: Tres tiradas, y en cada una tres posibilidades: los 27 caminos de «A mano». Con una tirada más, el resultado es peor.
```

Las dos dan una lista con las mismas cartas. No hay ningún dato con el que esta falle, y por eso ninguna prueba normal lo ve. Solo se nota contando muchas.

### Un número para cada una

A cada carta se le da un número al azar, y se ordenan por su número.

```variante
funcion: barajar_ordenando
tipo: Otra idea
mide: números al azar = 7; números al azar = 7
datos: ["A", "B", "C", "D"], 7; ["A", "B"], 3; ["as", "dos", "tres", "cuatro", "sota", "caballo", "rey"], 1
compara: sorted(una) == sorted(otra)
iguales: True
```

```predecir
pregunta: Cuando ordena 4 cartas, las compara varias veces. ¿Cuántos números al azar saca?
respuesta: 4
comprobar: veces 7 barajar_ordenando(["A", "B", "C", "D"], 1)
si 1: Uno solo no bastaría para ordenar cuatro cartas.
si 3: La oficial saca 3. Aquí, hasta la última necesita el suyo.
pista: `key` se usa una vez con cada carta, antes de empezar a comparar.
explicacion: Uno por carta, y ya no cambia. Si saliera uno nuevo en cada comparación, el orden quedaría torcido.
```

Es la que se usa en una hoja de cálculo: una columna con `=ALEATORIO()` al lado, y ordenar por ella. Funciona bien. Ordenar es más trabajo que dar una pasada, pero Python lo hace por dentro, y al final las dos tardan parecido.

Lo de la última pregunta pasó de verdad. En 2010, Microsoft tenía que enseñar en Europa varios navegadores en un orden al azar. Los ordenó comparándolos de dos en dos con una moneda, e Internet Explorer acababa el último más que en ningún otro sitio. Nadie lo hizo a propósito: lo encontró una persona que se puso a contar.

### Cuál usar

| Si… | Usa |
|---|---|
| Hay que barajar | `barajar`, o `random.shuffle`, que es la misma: lo que sigue, «En la práctica» |
| Solo quieres unas pocas | `repartir_cartas`, la de «Cambiar», o `random.sample` |
| Estás en una hoja de cálculo o en una base de datos | `barajar_ordenando` |
| Hay dinero, o alguien que quiera adivinarlo | `barajar_en_secreto`, un arreglo de «Llevar al límite» |
| Quieres que lo repetido no salga seguido | `barajar_repartiendo`, el otro arreglo |
| Nunca | `barajar_a_lo_loco` |

## En la práctica

Python trae este mismo algoritmo, y otro para cuando solo se quieren unas pocas.

### Lo que se usa

```python
import random

cartas = ["as", "dos", "tres", "sota", "rey"]
suerte = random.Random(7)
print(suerte.sample(cartas, 2))
suerte.shuffle(cartas)
cartas
```

```salida
['tres', 'dos']
['dos', 'tres', 'rey', 'as', 'sota']
```

```python-nuevo
`.sample()`: Unas cuantas de la lista, al azar y sin repetir. La lista no cambia.
```

`shuffle` no devuelve nada: cambia la lista que le das. Es un fallo muy corriente escribir `cartas = random.shuffle(cartas)`, y quedarse con `None`.

Para juegos con dinero hay otro generador, que hace lo mismo y no tiene semilla:

```python
import secrets

len(secrets.SystemRandom().sample(range(52), 5))
```

```salida
5
```

```python-nuevo
`secrets.SystemRandom()`: Un generador que pide cada número al sistema del ordenador. Se usa igual que `random.Random()`.
```

### Qué hace distinto

Nada. Es la misma función, línea por línea. Tanto, que con la misma semilla sale lo mismo:

```python
import random

from algoritmos import barajar

cartas = list(range(10))
random.Random(2027).shuffle(cartas)
print(cartas)
cartas == barajar(range(10), 2027)
```

```salida
[8, 6, 4, 3, 2, 5, 0, 9, 7, 1]
True
```

### Cuánto se gana

```ventaja
pregunta: Con una lista de 100 000 números, ¿cuánto más rápido será NumPy?
una: len(barajar(range(n)))
otra: len(np.random.default_rng().permutation(n))
crece: números
con: 10, 1000, 100000
hasta: 300000
importa: import numpy as np
da: 2 a 200
explicacion: Unas diez o quince veces. Hace lo mismo, pero dentro de NumPy, sin volver a Python en cada vuelta. Con diez números no vale la pena: preparar el generador cuesta más que barajarlos.
```

### Qué límites quita

```destinos
[s for s in range(10000) if barajar("ABCDEFGH", s) == barajar("ABCDEFGH", 4821)] = [4821] → sorted(secrets.SystemRandom().sample("ABCDEFGH", 8)) == list("ABCDEFGH") = True | Desaparece | `secrets.SystemRandom()` sabe hacer lo mismo que `random`, pero sin semilla que buscar.
"".join(barajar("aaabbb", 4)) = 'bbbaaa' → "".join(random.Random(4).sample("aaabbb", 6)) = 'aaabbb' | Sigue | También es azar de verdad. Si quieres que se repartan, hay que decirlo.
```

### Una costumbre: probar el azar contando

¿Cómo se prueba una función que cada vez da algo distinto? Con una sola vez no se ve nada. Se repite muchas, y se cuenta:

```python
from collections import Counter

from algoritmos import barajar
from algoritmos.variantes import barajar_a_lo_loco


def reparto(baraja):
    cuenta = Counter("".join(baraja("ABC", semilla)) for semilla in range(6000))
    return sorted(cuenta.values())


print(reparto(barajar))
reparto(barajar_a_lo_loco)
```

```salida
[973, 978, 980, 997, 1004, 1068]
[876, 882, 909, 1065, 1109, 1159]
```

Con seis órdenes y 6000 veces, a cada uno le tocan unas 1000. No salen justas, ni tienen que salir. Pero alejarse más de 90 es muy raro: en la primera lista no pasa nunca, y en la segunda, casi siempre. Si alguien cambia tu función dentro de un año, esta prueba lo dirá.

### Cuándo escribir la tuya

Nunca, para barajar. Entenderla sirve para desconfiar de las demás: cuando alguien ordena con una moneda, elige «al azar» siempre entre los mismos o usa la hora como semilla, ya sabes qué mirar.

## Resolver

Cuatro problemas, de menos a más, y al final una función con un fallo, para romperla. No hacen falta para seguir.

### El amigo invisible

Cada persona del grupo le hace un regalo a otra, y a nadie le puede tocar regalarse a sí misma. Son dos o más. Escribe `amigo_invisible`, que recibe los nombres y la semilla, y devuelve un diccionario: a quién le regala cada cual. Todos los repartos que valen tienen que salir igual de a menudo.

```problema
clase: Usarlo
casos: amigo_invisible(["Ana", "Leo"], 1) = {"Ana": "Leo", "Leo": "Ana"}; sorted(amigo_invisible(["Ana", "Leo", "Mar", "Iván"], 3).values()) = ["Ana", "Iván", "Leo", "Mar"]; [s for s in range(100) if any(da == recibe for da, recibe in amigo_invisible(["Ana", "Leo", "Mar"], s).items())] = []; len({str(amigo_invisible(["Ana", "Leo", "Mar"], s)) for s in range(50)}) = 2; [amigo_invisible(["A", "B", "C", "D"], s)["B"] for s in range(900)].count("A") < 400 = True; amigo_invisible(list("ABCDEFGH"), 2) == amigo_invisible(list("ABCDEFGH"), 2) = True; len([amigo_invisible(["Ana", "Leo", "Mar"]) for _ in range(20)]) = 20
pista: Este código baraja una vez, y a veces a alguien le toca su propio nombre. ¿Y si cuando pasa eso se vuelve a barajar?
pista: Con la misma semilla volvería a salir lo mismo, y no acabarías nunca. Haz un generador al principio, y que cada baraja lleve como semilla `suerte.random()`, que cada vez es distinta.
```

```empieza
def amigo_invisible(nombres, semilla=None):
    reciben = barajar(nombres, semilla)
    return {da: recibe for da, recibe in zip(nombres, reciben, strict=True)}
```

```resuelto
import random


def amigo_invisible(nombres, semilla=None):
    suerte = random.Random(semilla)
    reciben = nombres
    while any(da == recibe for da, recibe in zip(nombres, reciben, strict=True)):
        reciben = barajar(nombres, suerte.random())
    return {da: recibe for da, recibe in zip(nombres, reciben, strict=True)}
```

Repetir hasta que salga bien parece una chapuza, y es lo justo: entre los repartos que valen, todos tienen las mismas posibilidades. Arreglar a mano el que ha salido mal favorecería a unos. Y no se repite mucho: por grande que sea el grupo, de media se baraja unas tres veces.

### Equipos

Escribe `repartir_equipos`, que recibe los nombres, cuántos equipos se quieren y la semilla. Devuelve una lista de equipos hechos al azar. Nadie se queda fuera, y entre el más grande y el más pequeño hay como mucho una persona de diferencia.

```problema
clase: Usarlo
casos: sorted([len(equipo) for equipo in repartir_equipos(list("ABCDEFG"), 3, 1)]) = [2, 2, 3]; sorted([len(equipo) for equipo in repartir_equipos(list("ABCDEFGHIJK"), 4, 2)]) = [2, 3, 3, 3]; sorted([quien for equipo in repartir_equipos(list("ABCDEFG"), 3, 5) for quien in equipo]) = ["A", "B", "C", "D", "E", "F", "G"]; len({str(repartir_equipos(list("ABCDEF"), 2, s)) for s in range(20)}) > 10 = True; repartir_equipos(list("ABCDEFG"), 3, 1) == repartir_equipos(list("ABCDEFG"), 3, 1) = True; sorted([len(equipo) for equipo in repartir_equipos(list("ABCDEF"), 2, 1)]) = [3, 3]
pista: Este código se deja gente fuera: con 7 personas y 3 equipos, hace grupos de 2 y sobra una. ¿Cómo se reparten las cartas en una mesa?
pista: De una en una, por turnos: la primera al primer equipo, la segunda al segundo… Con una baraja ya hecha, el primer equipo son las cartas 0, 3, 6…, que se cogen con `baraja[0::3]`.
```

```empieza
def repartir_equipos(nombres, cuantos, semilla=None):
    cada = len(nombres) // cuantos
    return [nombres[i * cada : (i + 1) * cada] for i in range(cuantos)]
```

```resuelto
def repartir_equipos(nombres, cuantos, semilla=None):
    baraja = barajar(nombres, semilla)
    return [baraja[i::cuantos] for i in range(cuantos)]
```

Barajar y repartir por orden es lo mismo que sortear a cada persona, pero con los equipos ya igualados. Si se tirara un dado por cada una, podrían salir seis en un equipo y una en otro. Casi cualquier sorteo se hace así: **se baraja una vez, y después ya no hay azar.**

### El truco de la baraja

Alguien baraja delante de ti, se guarda las cartas y te enseña cómo han quedado. Tú las devuelves a su orden de antes. El truco es que sabes la semilla. Escribe `desbarajar`, que recibe la lista barajada y la semilla, y devuelve la de antes.

```problema
clase: Darle la vuelta
casos: desbarajar(["D", "B", "A", "C"], 7) = ["A", "B", "C", "D"]; desbarajar(barajar(["as", "dos", "tres", "sota", "rey"], 3), 3) = ["as", "dos", "tres", "sota", "rey"]; desbarajar(barajar(list(range(20)), 5), 5) == list(range(20)) = True; desbarajar([], 1) = []; desbarajar(["A", "B", "C"], 1) == desbarajar(["A", "B", "C"], 5) = False
pista: Barajar otra vez con la misma semilla no lo deshace. Pero sabes qué cambios se hicieron. ¿En qué orden hay que deshacerlos?
pista: Del último al primero. Otra manera: baraja los números 0, 1, 2… con esa semilla. Cada número dice de dónde venía la carta que ha quedado ahí.
```

```empieza
def desbarajar(lista, semilla):
    return barajar(lista, semilla)
```

```resuelto
def desbarajar(lista, semilla):
    venia_de = barajar(range(len(lista)), semilla)
    antes = list(lista)
    for carta, sitio in zip(lista, venia_de, strict=True):
        antes[sitio] = carta
    return antes
```

Barajar con una semilla no desordena nada: lo esconde. Quien tenga la semilla lo recupera entero. Es la misma idea que un cifrado, y por eso con dinero por medio la semilla es lo que hay que proteger.

### Cada cual con su abrigo

En una fiesta, diez personas dejan su abrigo en la misma cama. Al irse, a oscuras, cada una coge uno al azar. ¿Cuántas se llevan el suyo, de media? Escribe `con_su_abrigo`, que recibe cuánta gente hay, cuántas fiestas se simulan y la semilla, y devuelve la media.

Como hay azar, no se pide un número justo, sino que se acerque.

```problema
clase: Combinarlo
casos: con_su_abrigo(1, 10, 1) = 1.0; abs(con_su_abrigo(10, 2000, 1) - 1) < 0.1 = True; abs(con_su_abrigo(2, 2000, 3) - 1) < 0.1 = True; abs(con_su_abrigo(60, 1000, 2) - 1) < 0.15 = True; con_su_abrigo(10, 1000, 4) == con_su_abrigo(10, 1000, 4) = True
pista: Este código cuenta en cuántas fiestas alguien se lleva el suyo. ¿Y si en una fiesta aciertan tres?
pista: En cada fiesta, baraja los números de las personas. Cuenta cuántos han quedado en su sitio, suma lo de todas y divide entre las fiestas.
```

```empieza
import random


def con_su_abrigo(gente, fiestas, semilla=None):
    suerte = random.Random(semilla)
    total = 0
    for _ in range(fiestas):
        abrigos = barajar(range(gente), suerte.random())
        if any(quien == abrigo for quien, abrigo in enumerate(abrigos)):
            total += 1
    return total / fiestas
```

```resuelto
import random


def con_su_abrigo(gente, fiestas, semilla=None):
    suerte = random.Random(semilla)
    total = 0
    for _ in range(fiestas):
        abrigos = barajar(range(gente), suerte.random())
        for quien, abrigo in enumerate(abrigos):
            if quien == abrigo:
                total += 1
    return total / fiestas
```

Sale 1. Con dos personas, con diez y con mil: siempre una, de media. Se puede razonar. Con diez personas, cada una acierta una de cada diez veces, y son diez. Con mil, una de cada mil, y son mil. La simulación no te da el motivo, pero te dice que hay uno, y que vale la pena buscarlo. Y hay algo que la media no ve: si dos personas pudieran llevarse el mismo abrigo, también saldría 1.

### Hasta que queden dos

Quien la escribió pensó que, cuando solo quedan dos por decidir, ya están bastante barajadas. En los cuatro casos de abajo acierta.

```rompe
casos: barajar(["A", "B", "C", "D", "E"], 3) = ['A', 'C', 'D', 'E', 'B']; barajar(["A", "B", "C", "D"], 5) = ['A', 'B', 'D', 'C']; barajar(["A", "B", "C"], 4) = ['C', 'B', 'A']; barajar([], 1) = []
rompe: ["A", "B"], 1
vale: isinstance(lista, list) | La lista va entre corchetes.
pista: ¿Qué sitio se queda sin decidir?
pista: El segundo. ¿Con qué lista sería el único que hay que decidir?
```

```rota
import random


def barajar(lista, semilla=None):
    suerte = random.Random(semilla)
    lista = list(lista)
    for i in range(len(lista) - 1, 1, -1):
        j = suerte.randrange(i + 1)
        lista[i], lista[j] = lista[j], lista[i]
    return lista
```

El `range` termina una vuelta antes. Con dos cartas no baraja nunca. Con cinco, la mitad de las barajas no pueden salir, y nadie lo nota: las que salen parecen bien barajadas. La web de póker de 1999 tenía además un fallo de un solo número, en el dado: la última carta nunca podía quedarse la última. Y cambiaba cada carta con una cualquiera, como `barajar_a_lo_loco`. **En un bucle con azar, el tamaño que lo descubre es el más pequeño que no es trivial: el dos.**
