# Paseos aleatorios
funcion: paseo
entradas: pasos = 20, semilla = 9
columnas: lugar, camino
llamada: paseo(pasos, semilla)
ademas: repetir(lambda s: paseo(pasos, s)[-1], 1000) if pasos <= 200 else None
resumen: Una moneda decide cada paso. Averigua cuánto se aleja quien camina sin rumbo.
aprendes: a mirar mil casos a la vez en lugar de uno, y a desconfiar de una media que da cero.
siguiente: Aquí cada paso olvida el anterior. En la próxima, lo que viene depende de dónde estás: es lo que hace el teclado del móvil cuando te propone la palabra siguiente.

## A mano

Estás en la puerta de tu casa, en una calle muy larga. Tiras una moneda: con cara, un paso a la derecha; con cruz, uno a la izquierda. Y otra vez. **Después de cien pasos, ¿dónde estarás?**

Hay dos respuestas que se ocurren enseguida, y las dos son malas:

- «En la puerta, porque las caras y las cruces se compensan». Casi nunca se compensan del todo.
- «No se puede saber». El sitio exacto, no. Pero sí **cuánto de lejos**, y con bastante puntería.

Empieza con cuatro pasos. Cada moneda tiene dos posibilidades, así que hay 2 × 2 × 2 × 2 = 16 paseos distintos, todos igual de probables. Acaban así:

| Acaba en | −4 | −2 | 0 | 2 | 4 |
|---|---|---|---|---|---|
| Paseos | 1 | 4 | 6 | 4 | 1 |

Para acabar lejos hay que sacar siempre lo mismo, y eso solo pasa de una manera. Para acabar cerca hay muchas.

**Ahora tú.** Echa la moneda y da unos cuantos paseos. Mira dónde se van quedando los finales.

```dibujo
moneda
```

```respuesta
Con muchos paseos se van **amontonando cerca de la puerta**, como en la tabla: de cada 16, unos seis acaban en el 0, cuatro en el 2, cuatro en el −2 y uno en cada punta. Con pocos paseos puede salir cualquier cosa.
```

```datos
donde_acaba(4) == {-4: 1, -2: 4, 0: 6, 2: 4, 4: 1} = True
```

## Predecir

El programa apunta todos los sitios por los que pasa. Los de la derecha de la puerta son positivos, y los de la izquierda, negativos.

```partes
1: Trae el azar de Python
4: La moneda
5: Empieza en la puerta, y lo apunta
7: Una vez por paso
8: Un paso, a un lado o al otro
9: Apuntar dónde está
10: El camino entero
```

```predecir
pregunta: ¿Cuántos números tiene la lista que devuelve `paseo(100)`?
respuesta: 101
comprobar: da len(paseo(100))
si 100: Falta uno: la lista no empieza vacía.
si 1: Ese sería el final. Aquí se apunta el camino entero.
pista: Mira lo que hay en `camino` antes de dar el primer paso.
explicacion: La puerta y cien pasos. Por eso el último es `camino[-1]`, y no `camino[99]`.
```

```predecir
pregunta: Después de 100 pasos, lo normal es estar a unos 10 de la puerta. ¿Y después de 400?
respuesta: 20
comprobar: da round(sum(paseo(400, s)[-1] ** 2 for s in range(200)) / 200 / 20) 
si 40: Con cuatro veces más pasos no se llega cuatro veces más lejos: muchos se deshacen.
si 10: Algo más lejos sí que se está. ¿Cuánto crece?
si 0: De media no se va a ningún lado, pero casi nadie se queda en la puerta.
pista: Para alejarse el doble hacen falta cuatro veces más pasos. Ya te ha salido otra vez, con las gotas de lluvia.
explicacion: El doble. La distancia crece con la raíz cuadrada de los pasos: la raíz de 100 es 10, y la de 400, 20.
```

```repaso
pregunta: Una moneda decide cada paso. Después de {pasos}, ¿a cuántos de la puerta se suele estar?
comprobar: da round((len(paseo({pasos}, {semilla})) - 1) ** 0.5)
con: 25, 1; 64, 2; 100, 3; 144, 4; 400, 5; 900, 6; 2500, 7
pista: Si caminara siempre hacia el mismo lado, serían {pasos}. Pero va y viene.
explicacion: La raíz cuadrada de los pasos. Para llegar el doble de lejos hacen falta cuatro veces más.
```

## Ejecutar

El camino baja: cada línea es un paso. Debajo, dónde acaban **mil** paseos con los mismos pasos. El tuyo es uno de ellos.

```frases
4: Prepara la moneda.
5: Sale de la puerta, que es el 0.
6: Apunta la puerta como primer sitio.
7 si veces[7] == 1: Empieza el paseo. Serán {pasos} pasos.
7 si veces[7] > pasos: Ya ha dado los {pasos}.
7: {"Va 1 paso" if veces[7] == 2 else f"Van {veces[7] - 1} pasos"}. Está en el {lugar}.
8: Echa la moneda. Desde el {lugar}, irá al {lugar - 1} o al {lugar + 1}.
9 si lugar > camino[-1]: Cara: a la derecha, al {lugar}. Lo apunta.
9: Cruz: a la izquierda, al {lugar}. Lo apunta.
10: Devuelve el camino entero.
fin: Devuelve {valor}. Ha acabado en el {lugar}. Otro paseo puede acabar en otro sitio.
```

```pregunta
8: Está en el {lugar}. ¿Dónde no puede estar dentro de dos pasos?
opciones: {[lugar - 2, lugar, lugar + 1, lugar + 2]}
respuesta: {lugar + 1}
comprobar: {next(x for x in (camino[-1] - 2, camino[-1], camino[-1] + 1, camino[-1] + 2) if x not in (lugar - 1, lugar + 1) and (x - lugar) % 2 == 0)}
acierto: Con dos pasos no se puede quedar al lado. O los dos van juntos, o se deshacen.
fallo si dicha == lugar: Ahí vuelve si da un paso y lo deshace.
fallo: Ahí llega si los dos pasos van hacia el mismo lado.
```

Pide otros paseos. ¿Cuántas veces acaba en el 0? ¿Y a más de 10?

## Entender

**Por qué la raíz cuadrada.** Supón que estás en el 3. Un paso más, y estarás en el 2 o en el 4. De media, sigues en el 3: por eso la media no se mueve nunca. Pero mira los cuadrados: 4 o 16, de media 10. Estabas en 9. **De media, cada paso suma 1 al cuadrado de la distancia**, estés donde estés. Después de 100 pasos el cuadrado es 100, y la distancia, 10.

**Cuánto fiarse.** Esa distancia es la desviación de la ficha anterior. Unos siete de cada diez paseos acaban más cerca, y casi todos, a menos del doble. Con 400 pasos: siete de cada diez, a 20 o menos; 96 de cada 100, a 40 o menos.

**Es la misma cuenta que la lluvia.** Cada gota que cae dentro es un paso a un lado, y cada una que cae fuera, un paso al otro. Con cien veces más gotas, lo que te desvías crece solo diez veces, y repartido entre cien veces más, es diez veces menos. Por eso una cifra más de π costaba cien veces más gotas.

**De dónde sale.** En julio de 1905, Karl Pearson estudiaba cómo se extienden los mosquitos, y mandó la pregunta a la revista *Nature*. Le contestó lord Rayleigh: la había resuelto años antes, con sonidos. Pearson resumió la respuesta así: donde más fácil es encontrar a alguien que camina borracho es cerca del sitio del que salió.

```lineas
1: Trae la librería del azar.
3: La semilla va la última, y se puede no poner.
4: Una moneda propia.
5: La puerta.
6: La lista empieza con el primer sitio, antes de andar.
7: Una vuelta por paso.
8: `choice` da uno de los dos, −1 o 1, y se suma al sitio en el que está.
9: Se guarda cada sitio, para poder dibujar el camino.
10: Con un sitio más que pasos.
```

```datos
(2**2 + 4**2) / 2 = 10
round(sum(maneras for lugar, maneras in donde_acaba(400).items() if abs(lugar) <= 40) / 2**400 * 100) = 96
round(sum(maneras for lugar, maneras in donde_acaba(400).items() if abs(lugar) <= 20) / 2**400 * 10) == 7 = True
```

## Cambiar

En una plaza se puede ir en cuatro direcciones. Escribe `paseo_en_plano`, que recibe los pasos y la semilla, y devuelve la lista de sitios. Cada sitio es una pareja `(x, y)`, y se empieza en `(0, 0)`. En cada paso se mueve **una sola** de las dos, en 1.

```cambiar
funcion: paseo_en_plano
pista: Haz una lista con los cuatro pasos posibles: `(1, 0)` es hacia la derecha. ¿Cuáles son los otros tres? Después, `choice` elige uno.
casos: paseo_en_plano(0, 1) = [(0, 0)]; len(paseo_en_plano(10, 1)) = 11; sorted({paseo_en_plano(1, s)[-1] for s in range(100)}) = [(-1, 0), (0, -1), (0, 1), (1, 0)]; all(abs(c[i + 1][0] - c[i][0]) + abs(c[i + 1][1] - c[i][1]) == 1 for c in [paseo_en_plano(200, 5)] for i in range(200)) = True
```

```inicio
import random


def paseo_en_plano(pasos, semilla=None):
    suerte = random.Random(semilla)
    x = y = 0
    camino = [(0, 0)]
    for _ in range(pasos):
        x += suerte.choice([-1, 1])
        y += suerte.choice([-1, 1])
        camino.append((x, y))
    return camino
```

```solucion
import random


def paseo_en_plano(pasos, semilla=None):
    suerte = random.Random(semilla)
    x = y = 0
    camino = [(0, 0)]
    for _ in range(pasos):
        a_lo_ancho, a_lo_alto = suerte.choice([(1, 0), (-1, 0), (0, 1), (0, -1)])
        x += a_lo_ancho
        y += a_lo_alto
        camino.append((x, y))
    return camino
```

La distancia sigue creciendo con la raíz de los pasos. Pero hay una diferencia que nadie esperaba, y que demostró George Pólya en 1921: en una calle o en una plaza, tarde o temprano se vuelve a la puerta, seguro. En el aire, con seis direcciones, dos de cada tres no vuelven nunca.

## Llevar al límite

```limite
paseo(0) = [0] | Correcto. Sin pasos no se mueve de la puerta.
sorted({paseo(4, semilla)[-1] for semilla in range(100)}) = [-4, -2, 0, 2, 4] | Correcto. Con un número par de pasos nunca se acaba en un sitio impar.
sum(paseo(400, semilla)[-1] for semilla in range(500)) / 500 = -0.108 | Falla, si querías saber cuánto se aleja. De media está en la puerta, porque unos van a un lado y otros al otro. Pero casi nadie está ahí.
paseo(10**7)[-1] = LIMITE | Falla. Solo se quería saber dónde acaba, y guarda diez millones de sitios, uno a uno.
```

```arreglo
caso: sum(paseo(400, semilla)[-1] for semilla in range(500)) / 500
pista: Ir 20 a la izquierda y 20 a la derecha da 0 de media. ¿Cómo se hace para que no se anulen?
idea: Elevar al cuadrado antes de hacer la media, y sacar la raíz al final. Es la desviación de la ficha anterior. Lo que se pregunta ya no es **dónde** está, sino **a cuánto** de la puerta.
prueba: distancia_tipica(0, 10, 1) = 0.0; distancia_tipica(1, 10, 1) = 1.0; abs(distancia_tipica(100, 500, 1) - 10) < 1 = True
cuesta: Ya no dice hacia qué lado. Si casi todos se fueran a la derecha, daría lo mismo que si se fueran a la izquierda.
```

```arreglado
distancia_tipica
```

```arreglo
caso: paseo(10**7)[-1]
pista: Para saber dónde acaba no hace falta el orden de las monedas. ¿Qué hay que saber de ellas?
idea: Solo cuántas caras han salido. Se piden los diez millones de monedas de una vez, como un número escrito con ceros y unos, y se cuentan los unos. Las caras menos las cruces es el sitio final.
prueba: final_de_paseo(10**7, 1) = 1352; final_de_paseo(0, 1) = 0; sorted({final_de_paseo(4, semilla) for semilla in range(100)}) = [-4, -2, 0, 2, 4]
cuesta: El camino se pierde. No se sabe si pasó por el 5000 ni cuándo.
```

```arreglado
final_de_paseo
```

```python-nuevo
`.getrandbits()`: Un número al azar escrito con tantos ceros y unos como se pidan.
`.bit_count()`: Cuántos unos tiene un número cuando se escribe con ceros y unos.
```

**Ya sabes** cuánto se aleja lo que va a ciegas, y que una media de cero puede esconder un viaje muy largo.

**Hoy** se usa para el precio de una acción, para cómo se extiende un olor o una tinta en el agua y para lo que pierde quien juega sin parar.

## Variantes

La primera es la misma en dos líneas. La segunda no tira ninguna moneda, y sabe más que todas.

### De golpe

Un paseo es una suma que se va acumulando, y para eso hay una función, `accumulate`.

```variante
funcion: paseo_de_golpe
tipo: Escrita de otra forma
mide: líneas ejecutadas = todas; líneas ejecutadas = todas
datos: 20, 9; 4, 1; 100, 3
iguales: True
```

```predecir
pregunta: Las monedas han salido 1, 1, −1. ¿Cuántos números tiene el camino?
respuesta: 4
comprobar: da len(paseo_de_golpe(3, 1))
si 3: Así sería sin `initial=0`, que pone la puerta delante.
si 1: Ese es el final. `accumulate` da todas las sumas de en medio.
pista: Sin más, `accumulate` da una suma por moneda. ¿Qué añade `initial=0`?
explicacion: 0, 1, 2, 1. La puerta y tres pasos, igual que en la oficial.
```

```python-nuevo
`accumulate(…, initial=0)`: Las sumas que se van acumulando, pero empezando por el número que se le da.
```

Primero salen todas las monedas y después se camina. Como la moneda no sabe por dónde vas, da lo mismo. Si una moneda dependiera del sitio, como en la próxima ficha, no se podría.

### Sin ninguna moneda

¿De cuántas maneras se llega a cada sitio? Al principio solo hay una, estar en la puerta. En cada paso, las maneras de estar en un sitio pasan enteras a los dos lados.

```variante
funcion: donde_acaba
tipo: Otra idea
mide: líneas ejecutadas = todas; líneas ejecutadas = todas
datos: 20, 9; 4, 1; 7, 2
compara: una[-1] in otra
iguales: True
```

```predecir
pregunta: Con 4 pasos hay 16 paseos. ¿Cuántos acaban en la puerta?
respuesta: 6
comprobar: da donde_acaba(4)[0]
si 1: Ese es el de los extremos: cuatro caras seguidas.
si 4: Esos acaban en el 2, y otros tantos en el −2.
si 8: No son la mitad. Hay otros cuatro sitios donde acabar.
pista: Tienen que salir dos caras y dos cruces. ¿En qué órdenes?
explicacion: Son las maneras de colocar dos caras en cuatro tiradas. Está en la tabla de «A mano».
```

1, 4, 6, 4, 1: es una fila del triángulo de Pascal, el de la etapa 3. Con esto se contesta sin azar y sin error: después de 100 pasos, el 73 % de los paseos están a 10 o menos de la puerta. La simulación se usa cuando no hay una cuenta así, que es casi siempre.

```datos
round(sum(maneras for lugar, maneras in donde_acaba(100).items() if abs(lugar) <= 10) / 2**100 * 100) = 73
```

### Cuál usar

| Si… | Usa |
|---|---|
| Quieres ver el camino | `paseo` |
| Lo quieres en dos líneas, y la moneda no depende del sitio | `paseo_de_golpe` |
| Se mueve por un plano | `paseo_en_plano`, la de «Cambiar» |
| Quieres saber cuánto se aleja | `distancia_tipica`, un arreglo de «Llevar al límite» |
| Solo importa dónde acaba, y son muchos pasos | `final_de_paseo`, el otro |
| Quieres saber lo probable que es cada final, sin error | `donde_acaba` |

## En la práctica

Uno solo no dice nada, así que se hacen miles a la vez. En una tabla de NumPy, cada fila es un paseo.

### Lo que se usa

```python
import numpy as np

suerte = np.random.default_rng(1)
monedas = suerte.choice([-1, 1], size=(1000, 400))
finales = monedas.sum(axis=1)
print(finales[:5])
print(round(float(finales.std()), 1))
```

```salida
[ 10 -34   2  18  32]
20.5
```

```python-nuevo
`.choice([-1, 1], size=(1000, 400))`: En NumPy, una tabla de elecciones al azar: mil filas de cuatrocientas.
`.sum()`: La suma de una tabla de NumPy. Con `axis=1`, la de cada fila, y con `axis=0`, la de cada columna.
`.std()`: La desviación de una tabla de NumPy.
```

Mil personas, cuatrocientos pasos cada una, y se alejan unos 20.

### Qué hace distinto

Para el camino entero está `np.cumsum`, que acumula como `accumulate`. Y si solo importa el final, NumPy no echa las monedas: `.binomial(pasos, 0.5)` dice directamente **cuántas caras** han salido, como si las hubiera echado.

### Cuánto se gana

```ventaja
pregunta: Con 100 000 pasos, ¿cuánto más rápido será NumPy?
una: len(paseo(n))
otra: len(np.cumsum(np.random.default_rng().choice([-1, 1], n))) + 1
crece: pasos
con: 100, 10000, 100000
hasta: 1000000
importa: import numpy as np
da: 3 a 500
explicacion: Unas decenas de veces. Con cien pasos la diferencia es mucho menor, porque preparar el generador cuesta lo mismo para cien que para un millón.
```

### Qué límites quita

```destinos
sum(paseo(400, semilla)[-1] for semilla in range(500)) / 500 = -0.108 → round(float(np.random.default_rng(1).choice([-1, 1], size=(500, 400)).sum(axis=1).std()), 1) = 21.2 | Desaparece | `.std()` es la desviación: mide lo que se alejan, y no dónde están de media.
paseo(10**7)[-1] = LIMITE → 2 * int(np.random.default_rng(1).binomial(10**7, 0.5)) - 10**7 = -1894 | Desaparece | `.binomial` da las caras de diez millones de monedas sin echar ninguna.
```

### Una costumbre: probar con varias semillas antes de creerse algo

Alguien simula cien pasos, sale 20 a la izquierda, y dice que la moneda está trucada. Antes de creerlo, se repite con otras:

```python
from algoritmos import paseo

[paseo(100, semilla)[-1] for semilla in range(10)]
```

```salida
[0, 8, 0, 10, 8, -2, 12, -2, 0, -20]
```

La última es la suya. Las demás, no. Con una sola semilla se puede demostrar cualquier cosa, y es muy fácil quedarse con la que da la razón. Cuando leas que un programa funciona mejor que otro, y los dos usan azar, pregunta **con cuántas semillas** lo han probado.

### Cuándo escribir la tuya

Cuando en el camino pasa algo: una pared, un premio, un sitio donde se para. En cuanto cada paso depende de dónde estás, ya no se puede echar todo de golpe, y se vuelve al bucle.

## Resolver

Cuatro problemas, de menos a más, y al final una función con un fallo, para romperla. No hacen falta para seguir.

### Siempre hacia el mismo lado

Escribe `misma_direccion`, que recibe un camino, como los que da `paseo`, y dice cuántos pasos **seguidos en la misma dirección** tiene la racha más larga.

```problema
clase: Usarlo
casos: misma_direccion([0, 1, 2, 3, 2]) = 3; misma_direccion([0]) = 0; misma_direccion([0, -1, -2, -1, 0, 1, 2, 1]) = 4; misma_direccion([0, 1, 0, 1, 0]) = 1; misma_direccion([0, 1, 2, 1, 0, -1]) = 3; misma_direccion([0, 1, 0, -1]) = 2
pista: Este código solo mira las rachas hacia la derecha. Para cada paso, ¿va en la misma dirección que el anterior?
pista: Recuerda tres cosas: el paso anterior, cuánto dura la racha de ahora y la más larga. Si el paso es igual al anterior, la de ahora crece. Si no, vuelve a 1.
```

```empieza
def misma_direccion(camino):
    mejor = ahora = 0
    for i in range(1, len(camino)):
        if camino[i] > camino[i - 1]:
            ahora += 1
        else:
            ahora = 0
        mejor = max(mejor, ahora)
    return mejor
```

```resuelto
def misma_direccion(camino):
    mejor = ahora = ultimo = 0
    for i in range(1, len(camino)):
        paso = camino[i] - camino[i - 1]
        if paso == ultimo:
            ahora += 1
        else:
            ahora = 1
        ultimo = paso
        mejor = max(mejor, ahora)
    return mejor
```

Pide a alguien que se invente cien tiradas de una moneda, y casi nunca pondrá más de tres o cuatro iguales seguidas. En cien de verdad, en 97 de cada 100 casos hay una racha de cinco o más. Así se descubre a quien se inventa los datos.

### Quién va ganando

Dos personas echan una moneda cien veces. Con cada cara gana un punto una, y con cada cruz, la otra. Escribe `en_cabeza`, que recibe el camino y devuelve **en qué parte de los pasos va por delante la de las caras**, es decir, está por encima de 0. La salida no cuenta. Si no hay pasos, 0.

```problema
clase: Usarlo
casos: en_cabeza([0, 1, 2, 1, 0]) = 0.75; en_cabeza([0, -1, -2]) = 0.0; en_cabeza([0, 1, 2, 3, 4]) = 1.0; en_cabeza([0, 1, 0, -1, 0]) = 0.25; en_cabeza([0]) = 0
pista: Este código divide entre todos los sitios, y la salida no es un paso. Con `[0, 1]` tendría que dar 1.
pista: Los pasos son uno menos que los sitios. Y si no hay ninguno, no se puede dividir: se contesta antes.
```

```empieza
def en_cabeza(camino):
    delante = [lugar for lugar in camino if lugar > 0]
    return len(delante) / len(camino)
```

```resuelto
def en_cabeza(camino):
    pasos = len(camino) - 1
    if pasos == 0:
        return 0
    return len([lugar for lugar in camino if lugar > 0]) / pasos
```

Pruébala con muchos paseos, y verás algo raro. Lo normal parece que se vayan turnando y que cada cual gane la mitad del tiempo. Es justo lo que **menos** pasa. En 4 de cada 10 partidas, una de las dos va por delante casi todo el rato, y solo en unas 6 de cada 100 está de verdad repartido. Quien va ganando no juega mejor: tuvo suerte al principio, y la moneda no se la quita.

### Cuántas caras

Solo sabes cuántos pasos dio y dónde acabó. Escribe `cuantas_caras`, que recibe los pasos y el final, y devuelve cuántas veces salió cara. Si es imposible acabar ahí, `None`.

```problema
clase: Darle la vuelta
casos: cuantas_caras(10, 4) = 7; cuantas_caras(4, -2) = 1; cuantas_caras(5, 2) = None; cuantas_caras(3, 5) = None; cuantas_caras(0, 0) = 0; cuantas_caras(6, -6) = 0; cuantas_caras(3, -5) = None; cuantas_caras(4, 0) = 2
pista: Este código da la mitad de los pasos, que solo vale si acaba en la puerta. Si hubiera salido una cara más, habría una cruz menos. ¿Cuánto cambia el final?
pista: Caras más cruces son los pasos, y caras menos cruces, el final. Súmalas: queda el doble de las caras. ¿Cuándo no se puede partir por la mitad? ¿Y cuándo está demasiado lejos?
```

```empieza
def cuantas_caras(pasos, final):
    return pasos // 2
```

```resuelto
def cuantas_caras(pasos, final):
    if abs(final) > pasos or (pasos + final) % 2 == 1:
        return None
    return (pasos + final) // 2
```

Es la cuenta de `final_de_paseo`, al revés. Lo que no se puede saber es **en qué orden** salieron. De 7 caras en 10 pasos hay 120 caminos posibles, y todos acaban en el 4.

```datos
donde_acaba(10)[4] = 120
```

### Llegar a la meta

Entras a jugar con unas monedas. En cada partida ganas o pierdes una, a cara o cruz. Te vas cuando llegas a la meta o cuando no te queda nada. Escribe `llega_a_la_meta`, que recibe con cuántas entras, cuál es la meta, cuántas noches se simulan y la semilla. Devuelve en qué parte de las noches **te vas con la meta**.

```problema
clase: Combinarlo
casos: llega_a_la_meta(10, 10, 10, 1) = 1.0; llega_a_la_meta(0, 10, 10, 1) = 0.0; abs(llega_a_la_meta(5, 10, 2000, 1) - 0.5) < 0.05 = True; abs(llega_a_la_meta(1, 10, 3000, 2) - 0.1) < 0.03 = True; abs(llega_a_la_meta(8, 10, 2000, 3) - 0.8) < 0.05 = True
pista: Este código juega un número fijo de partidas, y mira si en algún momento llegó a la meta. Pero quien se queda a cero ya no puede seguir jugando.
pista: Aquí no se sabe cuántas partidas serán, así que no sirve `paseo`. Mientras lo que tienes esté entre 0 y la meta, echa otra moneda. Al salir, mira cómo has salido.
```

```empieza
import random


def llega_a_la_meta(tengo, meta, noches, semilla=None):
    suerte = random.Random(semilla)
    llegan = 0
    for _ in range(noches):
        partidas = paseo(100, suerte.random())
        if any(tengo + lugar >= meta for lugar in partidas):
            llegan += 1
    return llegan / noches
```

```resuelto
import random


def llega_a_la_meta(tengo, meta, noches, semilla=None):
    suerte = random.Random(semilla)
    llegan = 0
    for _ in range(noches):
        hay = tengo
        while 0 < hay < meta:
            hay += suerte.choice([-1, 1])
        if hay == meta:
            llegan += 1
    return llegan / noches
```

Sale lo que tienes entre la meta: con 5 de 10, la mitad; con 1 de 10, una de cada diez. Y eso con una moneda justa. Quien juega contra un casino tiene poco, y el casino, muchísimo: aunque el juego fuera limpio, acabaría perdiendo casi siempre la misma persona.

### Rebota en la puerta

Quien la escribió no quería números negativos, y pensó que no se iba a notar. En los cuatro casos de abajo acierta.

```rompe
casos: paseo(5, 0) = [0, 1, 2, 1, 2, 3]; paseo(6, 11) = [0, 1, 2, 3, 2, 1, 2]; paseo(4, 7) = [0, 1, 0, 1, 0]; paseo(0, 1) = [0]
rompe: 3, 1
vale: isinstance(pasos, int) and 0 <= pasos <= 10000 | Los pasos son un número entero, de 0 a 10 000.
pista: ¿Qué tienen en común los sitios de los casos que acierta?
pista: Ninguno está a la izquierda de la puerta. Prueba otra semilla, con pocos pasos.
```

```rota
import random


def paseo(pasos, semilla=None):
    suerte = random.Random(semilla)
    lugar = 0
    camino = [0]
    for _ in range(pasos):
        lugar = abs(lugar + suerte.choice([-1, 1]))
        camino.append(lugar)
    return camino
```

Con `abs`, quien va a salir por la izquierda rebota y vuelve por la derecha. Cada camino, mirado solo, parece bueno. Y lo peor: la distancia típica también sale bien, porque al cuadrado el signo no importa. El fallo solo se ve en la media, que ya no es 0. Una prueba que mira un solo número deja pasar todo lo que ese número no ve.
