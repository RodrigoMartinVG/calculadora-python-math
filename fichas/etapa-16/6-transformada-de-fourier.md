# Transformada discreta de Fourier
funcion: dft
entradas: senal = [16, 3, 0, -3, -16, -3, 0, 3]
columnas: k, i, suma
resumen: Separa una señal en las ondas que lleva dentro, y dice cuánto hay de cada una.
aprendes: a saber qué ondas hay en algo que ya viene mezclado.
siguiente: Ya sabes separar las notas, pero cada una obliga a recorrer toda la señal. Con un segundo de música son casi dos mil millones de cuentas. En la próxima salen las mismas notas con muchísimas menos.

## A mano

Cada tecla del teléfono toca **dos notas a la vez**: la de su fila y la de su columna. Pulsa unas cuantas, con el sonido puesto, y mira lo que llega al otro lado:

```dibujo
teclado
```

Lo de abajo es lo único que viaja por el cable: la suma. Y quien lo recibe sabe qué tecla has pulsado. ¿Cómo se separan dos cosas que ya están sumadas?

Con algo más pequeño. Mides una señal cuatro veces y sale 6, 1, 0 y 1. Dentro puede haber tres cosas:

| Medida | 1.ª | 2.ª | 3.ª | 4.ª |
|---|---|---|---|---|
| Nada que se mueva | 1 | 1 | 1 | 1 |
| Una onda lenta, de 1 vuelta | 1 | 0 | −1 | 0 |
| Una onda rápida, de 2 vueltas | 1 | −1 | 1 | −1 |

Para saber cuánto hay de cada una, **compárala con la señal**: multiplica los números que están en el mismo sitio y súmalos. Es el producto escalar de la etapa 3, el que decía cuánto se parecen dos flechas.

- La quieta: 6 + 1 + 0 + 1 = 8
- La lenta: 6 + 0 − 0 + 0 = 6
- La rápida: 6 − 1 + 0 − 1 = 4

Hay de las tres. De verdad: esa señal la hice yo con 2 de la quieta, 3 de la lenta y 1 de la rápida. Súmalas y verás. Con cuatro medidas, el 8 y el 4 se dividen entre 4, y el 6, entre 2. Por qué la lenta se divide entre menos sale en «Entender».

**Ahora tú.** La señal es 5, −5, 5, −5. Compárala con las tres. ¿Qué lleva dentro?

```respuesta
Con la quieta, 5 − 5 + 5 − 5 = 0. Con la lenta, 5 + 0 − 5 + 0 = 0. Con la rápida, 5 + 5 + 5 + 5 = **20**, que entre 4 son **5**. Dentro solo hay una onda rápida, de tamaño 5.
```

```datos
producto_escalar([6, 1, 0, 1], [1, 1, 1, 1]) = 8
producto_escalar([6, 1, 0, 1], [1, 0, -1, 0]) = 6
producto_escalar([6, 1, 0, 1], [1, -1, 1, -1]) = 4
[2 + 3 * x + 1 * y for x, y in [(1, 1), (0, -1), (-1, 1), (0, -1)]] == [6, 1, 0, 1] = True
producto_escalar([5, -5, 5, -5], [1, -1, 1, -1]) = 20
producto_escalar([5, -5, 5, -5], [1, 1, 1, 1]) == producto_escalar([5, -5, 5, -5], [1, 0, -1, 0]) == 0 = True
```

## Predecir

A la función se le da la señal, y devuelve una lista igual de larga. En el lugar `k` está cuánto hay de la onda que da `k` vueltas en toda la señal. En el 0, la que no se mueve.

Con una onda hay un problema: no sabes **en qué momento empezó**. Por eso la función no la compara con una onda, sino con un **punto que da vueltas**: visto de lado es una onda, y visto desde arriba es la misma, retrasada. Con las dos a la vez, da igual cuándo empezara. Dos números para cada punto: un número complejo, como en la etapa 15.

```partes
6: Para cada onda, de 0 vueltas en adelante
7: Cuánto gira el punto de una medida a la siguiente
9-10: Cada medida, multiplicada por donde está el punto
11: La suma dice cuánto hay
```

```python-nuevo
`cmath.exp()`: Con `2j * cmath.pi`, un punto que ha dado una vuelta entera alrededor del 0. Con la mitad, media vuelta. Con el menos delante, gira hacia el otro lado. `cmath` es como `math`, pero para números complejos.
`cmath.pi`: El mismo número pi que `math.pi`.
```

```predecir
pregunta: La señal es `[5, 5, 5, 5]`. No se mueve. ¿Cuánto sale en el lugar 1, el de la onda de una vuelta?
respuesta: 0
comprobar: da round(abs(dft([5, 5, 5, 5])[1]))
si 20: Eso sale en el lugar 0, que es donde se suman tal cual.
si 5: Eso es lo que mide. ¿Se parece en algo a una onda?
pista: El punto está arriba, a un lado, abajo y al otro lado. En cada sitio, un 5.
explicacion: Los cuatro tiran igual de fuerte hacia los cuatro lados, y se anulan. Lo que no gira con el punto, desaparece.
```

```predecir
pregunta: La señal es `[3, -3, 3, -3]`. ¿Cuánto sale en el lugar 2?
respuesta: 12
comprobar: da round(abs(dft([3, -3, 3, -3])[2]))
si 0: Eso sale en el lugar 0, al sumarlas tal cual.
si 3: Eso es lo alta que es. Aquí se suman las cuatro medidas.
pista: La onda de dos vueltas es 1, −1, 1, −1. Multiplica y suma.
explicacion: Menos por menos, más. Las cuatro empujan hacia el mismo lado: 3 + 3 + 3 + 3.
```

```repaso
pregunta: La señal es {senal}. ¿Cuánto sale en el lugar 2, el de la onda 1, −1, 1, −1? Sin signo.
comprobar: da round(abs(dft({senal})[2]))
con: [6, 1, 0, 1]; [4, 4, 4, 4]; [7, 0, 0, 0]; [5, -1, 5, -1]; [9, 2, 3, 1]; [1, 0, 1, 0]; [2, 6, 1, 8]
pista: La primera, menos la segunda, más la tercera, menos la cuarta.
explicacion: Lo que vaya arriba y abajo a ese ritmo se suma. Lo demás se va restando.
```

## Ejecutar

Mira el dibujo como un paseo. Cada medida es un paso, en la dirección en la que está el punto. Si la señal tiene esa onda, los pasos van **todos hacia el mismo lado**, y acabas lejos. Si no, das vueltas y acabas donde empezaste. Con los mandos cambias cuánto hay de cada onda.

```frases
4: ¿Cuántas medidas hay?
5: Aquí se guarda lo que haya de cada onda.
6 si veces[6] == 1: Se empieza por la onda de 0 vueltas, la que no se mueve. ¿Cuánto hay?
6 si len(notas) == n: Ya están las {n}.
6: La siguiente onda: la de {"1 vuelta" if len(notas) == 1 else f"{len(notas)} vueltas"}.
7 si k == 0: Con 0 vueltas el punto no gira.
7: De una medida a la siguiente, el punto gira {round(360 * k / n)} grados.
8: Se sale del principio.
9 si i == n - 1 and luego(9)["i"] == i: No quedan medidas.
9: Otra medida.
10 si senal[i] == 0: La medida es 0: no se mueve.
10: La medida {i} es {senal[i]}. Se dan {abs(senal[i])} pasos hacia donde está el punto{", pero al revés" if senal[i] < 0 else ""}.
11: Se ha acabado a {round(abs(suma), 2)} del principio. Eso es lo que hay de la onda de {"1 vuelta" if k == 1 else f"{k} vueltas"}.
12: Ya se sabe cuánto hay de cada una.
fin: Devuelve {valor}. Sin las direcciones, solo con lo lejos que se acaba: {[round(abs(x), 2) for x in valor]}.
```

```pregunta
8 si k == 1 and senal == [16, 3, 0, -3, -16, -3, 0, 3]: Con la de 0 vueltas se ha vuelto al principio. ¿Y con la de 1?
opciones: {["Acabará lejos", "Volverá al principio"]}
respuesta: {"Acabará lejos"}
comprobar: {"Acabará lejos" if abs(luego(11)["suma"]) > 1 else "Volverá al principio"}
acierto: La señal sube y baja una vez, al mismo paso que el punto.
fallo: Mira la señal: arriba, abajo y arriba otra vez. Eso es una vuelta, como la que da el punto.
```

## Entender

**Por qué se anula lo que no toca.** Cuando el punto está a la derecha, lo que se mide empuja hacia la derecha. Media vuelta después, hacia la izquierda. Si la señal también se ha dado la vuelta, los dos empujones van al mismo sitio. Si no, uno deshace el otro.

**Qué dice cada número.** En la señal del ejemplo puse 10 de la onda de una vuelta y 6 de la de tres, y redondeé. Salen 40,49 y 23,51. Una onda de altura 10, medida 8 veces, da más o menos 10 × 8 ÷ 2. La mitad, porque la otra mitad está en el lugar 7. La quieta y la más rápida no tienen otra mitad en ningún sitio, así que de esas sale la altura por 8.

**Por qué sale todo dos veces.** El lugar 7 es igual que el 1, y el 5 que el 3. No hay más ondas: con 8 medidas, dar 7 vueltas hacia un lado se ve igual que dar una hacia el otro. Por eso solo se mira la primera mitad.

**Cada cosa en su idioma.** La señal dice qué pasa **en cada momento**. La transformada dice qué hay **de cada ritmo**. Es la misma información, y se puede volver. Lo haces en «Cambiar».

**De dónde sale.** Joseph Fourier estudiaba cómo se reparte el calor por una barra de metal. En 1822 publicó que cualquier forma, por rara que sea, se puede hacer sumando ondas. A muchos matemáticos de su época les costó creerlo. Hoy está en la música que escuchas, en las fotos del móvil y en las máquinas de los hospitales que ven por dentro.

```lineas
1: `cmath` trae las cuentas con números complejos.
3: Recibe las medidas, tomadas cada el mismo tiempo.
4: Cuántas son. También es cuántas ondas se van a mirar.
5: Lo que hay de cada onda.
6: Una por una: la que da `k` vueltas en toda la señal.
7: Lo que gira el punto entre dos medidas: una parte `k / n` de una vuelta.
8: Se sale del 0.
9: Todas las medidas, otra vez desde el principio.
10: `giro**i` es dónde está el punto en la medida `i`. Se va hacia allí lo que diga la medida.
11: A dónde se ha llegado.
12: Devuelve un número complejo por onda. Con `abs` se sabe cuánto hay de ella. Su dirección dice en qué momento empezó.
```

```datos
[round(10 * math.cos(2 * math.pi * i / 8) + 6 * math.cos(2 * math.pi * 3 * i / 8)) for i in range(8)] == [16, 3, 0, -3, -16, -3, 0, 3] = True
round(abs(dft([16, 3, 0, -3, -16, -3, 0, 3])[1]), 2) = 40.49
round(abs(dft([16, 3, 0, -3, -16, -3, 0, 3])[3]), 2) = 23.51
```

## Cambiar

¿Y al revés? Tienes lo que hay de cada onda y quieres la señal. Es casi la misma función: se vuelven a sumar todas las ondas. Cambian dos cosas. El punto gira **hacia el otro lado**. Y al final hay que dividir entre `n`, porque cada onda se contó `n` veces. La señal son números normales, así que de cada suma se guarda solo la parte `.real`: eso ya está puesto.

```cambiar
funcion: volver_a_sonar
pista: Para que gire al revés, quita el signo menos.
pista: Hay `n` ondas. Lo que se guarda es `suma.real / n`.
casos: [round(x, 6) for x in volver_a_sonar([8, 6, 4, 6])] = [6.0, 1.0, 0.0, 1.0]; [round(x, 6) for x in volver_a_sonar([4, 0, 0, 0])] = [1.0, 1.0, 1.0, 1.0]; [round(x, 6) for x in volver_a_sonar(dft([1, 2, 3]))] = [1.0, 2.0, 3.0]; [round(x, 6) for x in volver_a_sonar(dft([5, 0, -2, 7, 1]))] = [5.0, 0.0, -2.0, 7.0, 1.0]
```

```inicio
import cmath

def volver_a_sonar(notas):
    n = len(notas)
    senal = []
    for i in range(n):
        giro = cmath.exp(-2j * cmath.pi * i / n)
        suma = 0
        for k in range(n):
            suma += notas[k] * giro**k
        senal.append(suma.real)
    return senal
```

```solucion
import cmath

def volver_a_sonar(notas):
    n = len(notas)
    senal = []
    for i in range(n):
        giro = cmath.exp(2j * cmath.pi * i / n)
        suma = 0
        for k in range(n):
            suma += notas[k] * giro**k
        senal.append(suma.real / n)
    return senal
```

Ir y volver sin perder nada sirve para mucho: pasas la señal a notas, cambias alguna, y vuelves. Así se quita un pitido de una grabación, o se suben los graves.

## Llevar al límite

¿Con cuántas medidas basta? Mueve el mando poco a poco, y pásate de 4:

```dibujo
vueltas
```

Con ocho medidas, una onda de 7 vueltas deja **los mismos puntos** que una de 1. No es un fallo de la función: nadie podría distinguirlas, porque lo que había en medio no se midió. Es lo que hace que en las películas las ruedas de los coches parezcan girar hacia atrás. Para ver una onda hacen falta **más de dos medidas por vuelta**.

```limite
dft([]) = [] | Correcto. Sin medidas no hay ondas.
dft([5]) = [(5+0j)] | Correcto. Con una sola medida, solo se sabe lo que no se mueve.
[round(abs(x)) for x in dft([10, 6, -4, -10, -7, 2, 9, 8, 0, -8, -9, -2, 7, 10, 4, -6])][:9] = [10, 15, 47, 54, 22, 15, 12, 10, 10] | Falla. Es una sola onda, de dos vueltas y media, y parece que suenan todas. El corte cae a mitad de una vuelta.
dft([1, 1, 1, 1])[1] == 0 = False | Falla. Ahí no hay nada, y debería ser 0. Sale algo así como 0,0000000000000002: el polvo de los decimales.
```

```arreglo
caso: [round(abs(x)) for x in dft([10, 6, -4, -10, -7, 2, 9, 8, 0, -8, -9, -2, 7, 10, 4, -6])][:9]
pista: La función da por hecho que después de la última medida vuelve la primera. ¿Qué pasa aquí en ese salto, de −6 a 10?
idea: Que no haya salto: se baja el volumen al principio y al final, y se sube en medio. Se llama **ventana**.
prueba: [round(abs(x)) for x in dft_con_ventana([10, 6, -4, -10, -7, 2, 9, 8, 0, -8, -9, -2, 7, 10, 4, -6])][:9] = [0, 12, 67, 66, 12, 2, 1, 0, 0]
cuesta: Cada onda se ensancha un poco. Dos notas muy juntas se ven como una sola.
```

```arreglado
dft_con_ventana
```

```arreglo
caso: dft([1, 1, 1, 1])[1] == 0
pista: ¿Cuánto es «casi nada»? Depende de lo fuerte que suene todo lo demás.
idea: Un margen en proporción a la señal. Si algo es menos de una billonésima de todo lo que se ha sumado, es 0.
prueba: dft_limpia([1, 1, 1, 1]) = [(4+0j), 0, 0, 0]
cuesta: Otra pasada. Y una onda de verdad, pero un billón de veces más floja que el resto, desaparecería.
```

```arreglado
dft_limpia
```

**Ya sabes** separar lo que se había sumado, siempre que cada cosa tenga su ritmo. Y qué es lo que no se puede saber: lo que pasó entre dos medidas.

**Hoy** es una de las cuentas que más veces se hacen en el mundo. Una parecida guarda las fotos y la música en poco espacio: se pasa a ondas, y se tiran las que nadie va a notar.

## Variantes

Una hace lo mismo sin números complejos. La otra solo mira una onda, y es la que usa el teléfono.

### Con senos y cosenos

El punto que da vueltas son dos números: lo que está a la derecha es un coseno, y lo que está de alto, un seno. Aquí van por separado.

```python-nuevo
`math.cos()`: El coseno de un ángulo: lo que está a la derecha un punto que da vueltas. `math.sin()` es lo que está de alto.
```

```variante
funcion: dft_con_senos
tipo: Escrita de otra forma
mide: sumas = 10; sumas = 10 + 11
datos: [6, 1, 0, 1]; [16, 3, 0, -3, -16, -3, 0, 3]; [1, 2, 3]
iguales: len(senal) > 0
compara: all(abs(x - y) < 1e-9 for x, y in zip(una, otra))
```

```predecir
pregunta: La señal es `[0, 7, 0, -7]`. Con la onda de una vuelta, ¿cuánto vale `de_lado`, la parte del coseno?
respuesta: 0
comprobar: da round(dft_con_senos([0, 7, 0, -7])[1].real)
si 14: Eso es la otra parte, la del seno, sin el signo.
si 7: Cada 7 se multiplica por lo que está a la derecha el punto en ese momento.
pista: El coseno es 1, 0, −1, 0. ¿Dónde están los 7?
explicacion: Los 7 caen justo donde el coseno vale 0. Comparando solo con cosenos, dirías que ahí no hay nada. Por eso hacen falta los dos.
```

El doble de sumas y el doble de líneas. La gracia es que se ve lo que hay dentro, y que sirve en lenguajes que no tienen números complejos.

### Solo una onda

Un teléfono no quiere saber todas las notas: solo si suenan siete. Esta mira **una**, y sin calcular ningún giro por el camino: le basta con recordar los dos últimos resultados.

```variante
funcion: cuanto_suena
llama: cuanto_suena(senal, 1)
tipo: Otra idea
mide: medidas que mira = 10; medidas que mira = 7
datos: [6, 1, 0, 1]; [16, 3, 0, -3, -16, -3, 0, 3]; [1, 2, 3]
iguales: len(senal) > 1
compara: abs(abs(una[1]) - otra) < 1e-5
```

```predecir
pregunta: La señal tiene 200 medidas, y quieres saber si suenan 7 notas. ¿Cuántas medidas mira en total, llamándola siete veces?
respuesta: 1400
comprobar: da sum(len([0] * 200) for _ in range(7)) + 0 * round(cuanto_suena([0, 0], 1))
si 40000: Eso es lo que hace la oficial: 200 notas, y para cada una, 200 medidas.
si 200: Cada vez que la llamas, las vuelve a mirar todas.
pista: Una pasada por nota.
explicacion: 7 × 200. La oficial miraría 40 000, para tirar casi todas.
```

Es de Gerald Goertzel, de 1958, y se ha usado en las centrales telefónicas para saber qué tecla se pulsa. Cada medida se usa en cuanto llega y se olvida: no hace falta guardar la señal. Por eso cabe en un aparato muy pequeño.

```datos
7 * 200 = 1400
200 * 200 = 40000
```

### Cuál usar

| Si… | Usa |
|---|---|
| Quieres todas las ondas, y son pocas medidas | `dft` |
| La señal es un trozo de algo más largo | `dft_con_ventana`, un arreglo de «Llevar al límite» |
| Vas a preguntar si algo es 0 | `dft_limpia` |
| No hay números complejos, o quieres ver lo que hay dentro | `dft_con_senos` |
| Solo te interesan unas pocas notas | `cuanto_suena` |
| Son más de unos cientos de medidas | `fft`. Es la próxima ficha |
| Es para un programa de verdad | `np.fft.rfft`. Es lo que sigue, «En la práctica» |

## En la práctica

### Lo que se usa

`np.fft.rfft`. Hacemos una tecla de verdad, el 1, como suena en el teléfono: una décima de segundo, medida 8000 veces por segundo. ¿Qué notas encuentra?

```python
import math

import numpy as np

momentos = [i / 8000 for i in range(800)]
senal = [math.sin(2 * math.pi * 697 * t) + math.sin(2 * math.pi * 1209 * t) for t in momentos]

fuerzas = abs(np.fft.rfft(senal))
ritmos = np.fft.rfftfreq(len(senal), 1 / 8000)
for fuerza, ritmo in sorted(zip(fuerzas, ritmos), reverse=True)[:2]:
    print(f"{ritmo:.0f} vueltas por segundo, {fuerza:.0f}")
```

```salida
1210 vueltas por segundo, 395
700 vueltas por segundo, 342
```

```python-nuevo
`np.fft.rfft()`: Cuánto hay de cada onda. Solo da la primera mitad, que la otra es un espejo.
`np.fft.rfftfreq()`: Cuántas vueltas por segundo da cada una. Se le dice cuántas medidas hay y cuánto pasa entre dos.
```

Las dos notas de la tecla 1, con un error de 3. Con una décima de segundo, los lugares van de 10 en 10. Para afinar más, hay que escuchar más rato.

### Qué hace distinto

Es la misma cuenta, hecha de otra manera: partiendo la señal por la mitad una y otra vez. Es la próxima ficha. Y la «r» es de «real»: como la señal son números normales, se ahorra la mitad que se repite.

### Cuánto se gana

```ventaja
pregunta: Con 512 medidas, ¿cuántas veces más rápida será la de NumPy?
una: np.abs(dft(senal)).round(6).tolist()
otra: np.abs(np.fft.fft(senal)).round(6).tolist()
margen: 0.00001
crece: medidas
con: 8, 32, 128, 256
hasta: 512
importa: import random
importa: import numpy as np
prepara: random.seed(1)
prepara: senal = [random.random() for _ in range(n)]
da: 200 a 20000
al crecer: se dispara
explicacion: No es solo que esté en C. Hace muchas menos cuentas, y cuantas más medidas, más se nota.
```

### Qué límites quita

```destinos
[round(abs(x)) for x in dft([10, 6, -4, -10, -7, 2, 9, 8, 0, -8, -9, -2, 7, 10, 4, -6])][:9] = [10, 15, 47, 54, 22, 15, 12, 10, 10] → abs(np.fft.rfft([10, 6, -4, -10, -7, 2, 9, 8, 0, -8, -9, -2, 7, 10, 4, -6])).round().tolist() = [10.0, 15.0, 47.0, 54.0, 22.0, 15.0, 12.0, 10.0, 10.0] | Sigue | Es de la señal, y no de la cuenta. También aquí se multiplica antes por una ventana: NumPy trae varias, como `np.hanning`.
dft([1, 1, 1, 1])[1] == 0 = False → bool(np.fft.rfft([1, 1, 1, 1])[1] == 0) = True | Desaparece | Con cuatro medidas. Con otras cantidades también deja polvo, así que se compara con un margen: `np.isclose`.
```

### Una costumbre: probar con algo que hayas fabricado tú

Te dan una grabación y tu función dice que suenan tres notas. ¿Será verdad? No tienes con qué compararlo. Así que antes de usarla con algo desconocido, **fabrica** una señal de la que lo sepas todo, y mira si lo encuentra:

```python
import math


def fabricar(n, lleva):
    return [
        sum(alto * math.cos(2 * math.pi * k * i / n) for k, alto in lleva.items())
        for i in range(n)
    ]


puse = {2: 10, 5: 4}
salen = [round(abs(nota) * 2 / 16, 6) for nota in dft(fabricar(16, puse))]
encontradas = {k: salen[k] for k in range(1, 8) if salen[k] != 0}
print(encontradas)
assert encontradas == puse
```

```salida
{2: 10.0, 5: 4.0}
```

Vale para todo lo que mire datos: un programa que encuentra caras, que detecta fraudes o que busca un planeta. Primero se le esconde algo, y se mira si lo encuentra. Y después se le da una señal **sin nada**, para ver si se lo inventa.

### Cuándo escribir la tuya

Cuando solo te interesa una nota, y el aparato es pequeño: un afinador de guitarra, un detector de un pitido. Son las seis líneas de `cuanto_suena`.

## Resolver

Cuatro problemas, de menos a más, y al final una función con un fallo, para romperla. No hacen falta para seguir.

### Cada cuántos días se repite

Tienes lo que ha vendido una panadería cada día. Escribe `cada_cuantos_dias`, que devuelve **cada cuántos días se repite** lo que más se nota. Los datos son vueltas enteras de lo que se repite: dos semanas, y no diez días.

```problema
clase: Usarlo
casos: cada_cuantos_dias([12, 14, 13, 18, 25, 30, 20, 13, 13, 15, 17, 26, 31, 19]) = 7.0; cada_cuantos_dias([10, 12, 20, 11, 9, 21, 10, 13, 19, 11, 12, 22]) = 3.0; cada_cuantos_dias([5, 7, 9, 7, 5, 3, 1, 3, 5, 7, 9, 7, 5, 3, 1, 3]) = 8.0; cada_cuantos_dias([20, 24, 26, 25, 21, 16, 12, 9, 8, 10, 14, 18, 20, 24, 26, 25, 21, 16, 12, 9, 8, 10, 14, 18]) = 12.0; cada_cuantos_dias([3, 9, 4, 8, 2, 9, 3, 10]) = 2.0
pista: Este código mira cuántos días hay entre los dos mejores. Basta con que uno de los buenos no sea el mejor para que se equivoque.
pista: Busca la onda más fuerte, sin contar la de 0 vueltas, y solo hasta la mitad: `range(1, n // 2 + 1)`. Si da `k` vueltas en `n` días, cada una dura `n / k`.
```

```empieza
def cada_cuantos_dias(ventas):
    mejores = sorted(range(len(ventas)), key=lambda dia: ventas[dia])
    return abs(mejores[-1] - mejores[-2])
```

```resuelto
def cada_cuantos_dias(ventas):
    n = len(ventas)
    notas = dft(ventas)
    fuerte = max(range(1, n // 2 + 1), key=lambda k: abs(notas[k]))
    return n / fuerte
```

Una panadería con dos días buenos por semana puede dar 3,5: son dos ondas por semana, y a veces esa se nota más que la de siete días. Con una idea parecida se encuentran planetas que nadie ha visto: la luz de una estrella baja un poco cada cierto tiempo, y ese tiempo es lo que tarda el planeta en dar la vuelta.

### Qué tecla se ha pulsado

Un teléfono de juguete tiene nueve teclas. La fila toca una onda de 1, 2 o 3 vueltas; la columna, una de 5, 6 o 7. Las teclas van de izquierda a derecha y de arriba abajo, así que el 1 es 1 y 5, el 2 es 1 y 6, y el 4, 2 y 5. Escribe `que_tecla`, que recibe las 16 medidas y devuelve el número.

```problema
clase: Usarlo
casos: que_tecla([0, 7, 0, 3, 10, 3, 0, 7, 0, -7, 0, -3, -10, -3, 0, -7]) = 1; que_tecla([0, 7, 0, 7, 0, -7, 0, -7, 0, 7, 0, 7, 0, -7, 0, -7]) = 5; que_tecla([0, 5, 1, 8, -5, 1, -9, -2, 0, 2, 9, -1, 5, -8, -1, -5]) = 6; que_tecla([0, 8, -1, 2, -5, -5, 9, 1, 0, -1, -9, 5, 5, -2, 1, -8]) = 8; que_tecla([0, 9, 0, -4, 0, -4, 0, 9, 0, -9, 0, 4, 0, 4, 0, -9]) = 7
pista: Este código solo mira la onda más fuerte de todas. Hay que buscar dos: la más fuerte de las filas y la más fuerte de las columnas.
pista: Cada fila tiene tres teclas: `3 * (fila - 1)`, y luego la columna. La de 5 vueltas es la primera.
```

```empieza
def que_tecla(senal):
    notas = dft(senal)
    return max(range(1, 8), key=lambda k: abs(notas[k]))
```

```resuelto
def que_tecla(senal):
    notas = dft(senal)
    fila = max([1, 2, 3], key=lambda k: abs(notas[k]))
    columna = max([5, 6, 7], key=lambda k: abs(notas[k]))
    return 3 * (fila - 1) + columna - 4
```

En el de verdad, las notas se eligieron para que ninguna sea el doble ni la suma de otras. Así, si la línea las deforma, no aparece una nota falsa que parezca otra tecla.

### Quitar un zumbido

En una grabación se ha colado un zumbido: una sola onda, y sabes cuántas vueltas da. Escribe `quitar_zumbido`, que recibe la señal y las vueltas `k`, y devuelve la señal **sin esa onda**, y todo lo demás igual.

```problema
clase: Darle la vuelta
casos: [round(x, 6) for x in quitar_zumbido([7, 1, 7, 1, 3, -3, 3, -3], 4)] = [4.0, 4.0, 4.0, 4.0, 0.0, 0.0, 0.0, 0.0]; [round(x, 6) for x in quitar_zumbido([5, -1, 5, -1], 2)] = [2.0, 2.0, 2.0, 2.0]; [round(x, 6) for x in quitar_zumbido([6, 1, 0, 1], 1)] = [3.0, 1.0, 3.0, 1.0]; [round(x, 6) for x in quitar_zumbido([1, 2, 3, 4], 0)] = [-1.5, -0.5, 0.5, 1.5]
pista: Este código hace la media de cada medida con la de al lado. Quita el zumbido rápido, y estropea todo lo demás. Pasa la señal a notas, y pon a 0 la que sobra. Cada una está en dos sitios: `k` y `-k`.
pista: Para volver no hace falta escribir otra función. Si haces `dft` de las notas, sale la señal, del revés y multiplicada por `n`. La medida `i` está en el lugar `-i`.
```

```empieza
def quitar_zumbido(senal, k):
    return [(senal[i] + senal[i - 1]) / 2 for i in range(len(senal))]
```

```resuelto
def quitar_zumbido(senal, k):
    n = len(senal)
    notas = dft(senal)
    notas[k] = notas[-k] = 0
    vuelta = dft(notas)
    return [vuelta[-i].real / n for i in range(n)]
```

El zumbido de los enchufes da 50 vueltas por segundo en casi todo el mundo, y 60 en gran parte de América. Se cuela en las grabaciones, y también en los electrocardiogramas. Se quita así.

### Cuánto tarda el eco

Das un grito corto delante de una pared. En la grabación están el grito y, después, el mismo grito más flojo. Escribe `cuanto_tarda_el_eco`, que dice **cuántas medidas después** llega. Nunca llega más allá de la mitad de la grabación.

```problema
clase: Combinarlo
casos: cuanto_tarda_el_eco([8, -2, 0, 0, 0, 4, -1, 0, 0, 0, 0, 0, 0, 0, 0, 0]) = 5; cuanto_tarda_el_eco([-4, -8, 2, 6, 2, -2, -4, 1, 3, 1, 0, 0, 0, 0, 0, 0]) = 5; cuanto_tarda_el_eco([2, 4, -6, 8, -1, 2, -3, 4, -1, 0, 0, 0, 0, 0, 0, 0]) = 4; cuanto_tarda_el_eco([6, -4, 2, 0, 0, 0, 0, 0, 3, -2, 1, 0, 0, 0, 0, 0]) = 8; cuanto_tarda_el_eco([6, 3, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0]) = 1
pista: Este código busca lo más fuerte después del principio, y a veces encuentra el propio grito. Hay que correr la grabación 1, 2, 3… medidas y ver cuándo se parece más a sí misma.
pista: Hay un atajo. Haz la `dft`, quédate con `abs(nota) ** 2` de cada una, y haz la `dft` de eso. En el lugar `d` sale cuánto se parece la grabación a ella misma corrida `d` medidas.
```

```empieza
def cuanto_tarda_el_eco(senal):
    return max(range(1, len(senal)), key=lambda i: senal[i])
```

```resuelto
def cuanto_tarda_el_eco(senal):
    fuerzas = [abs(nota) ** 2 for nota in dft(senal)]
    parecidos = dft(fuerzas)
    return max(range(1, len(senal) // 2 + 1), key=lambda d: parecidos[d].real)
```

Si sabes cuánto tarda, sabes lo lejos que está la pared. Lo hacen los murciélagos, los barcos para ver el fondo y los sensores de aparcar de los coches. Pero no siempre se acierta. Un grito que se parece a sí mismo, como «aaaa», gana a su propio eco, y con gritos muy cortos pasa a menudo. Por eso los murciélagos no gritan siempre la misma nota.

### Una vuelta entera

Quien la escribió sabe que hay que girar. La ha probado con tres señales.

```rompe
casos: dft([5]) = [(5+0j)]; dft([0, 0]) = [0j, 0j]; dft([3, 0, 0, 0]) = [(3+0j), (3+0j), (3+0j), (3+0j)]
rompe: [1, 1]
vale: all(isinstance(x, (int, float)) for x in senal) | La señal es una lista de números.
pista: ¿En cuál de las medidas se nota el giro? ¿Cuánto valen esas en los tres casos?
pista: La primera medida nunca gira, porque el punto está donde empieza. Pon algo en la segunda.
```

```rota
import cmath

def dft(senal):
    n = len(senal)
    notas = []
    for k in range(n):
        giro = cmath.exp(-1j * cmath.pi * k / n)
        suma = 0
        for i in range(n):
            suma += senal[i] * giro**i
        notas.append(suma)
    return notas
```

Una vuelta entera es `2 * pi`, y pone `pi`: el punto de la onda 1 solo da media. Nada se anula con nada, y la señal quieta parece tener de todo. Los tres casos tenían, como mucho, una medida distinta de 0, y era la primera. Una prueba con casi todo ceros apenas prueba.
