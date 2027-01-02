# Transformada rápida (FFT)
funcion: fft
entradas: senal = [16, 3, 0, -3, -16, -3, 0, 3]
resumen: Encuentra las mismas ondas que la anterior, con muchísimas menos cuentas.
aprendes: a partir un problema en dos mitades que se ayudan una a otra.

## A mano

Un segundo de música son 44 100 medidas. Con la función de la ficha anterior, cada onda se compara con todas: 44 100 × 44 100, casi dos mil millones de multiplicaciones. Para un segundo. Tu teléfono lo hace muchas veces por segundo, y ni se calienta.

El truco es separar las medidas de los lugares **pares** y las de los **impares**. Con las cuatro de la otra vez, 6, 1, 0 y 1:

- Las pares son 6 y 0. Sus dos notas: 6 + 0 = 6 y 6 − 0 = 6.
- Las impares son 1 y 1. Sus dos notas: 1 + 1 = 2 y 1 − 1 = 0.

Y ahora se juntan, una de cada lado. **Cada pareja da dos notas**: una sumando y otra restando.

| Pareja | Sumando | Restando |
|---|---|---|
| 6 y 2 | 6 + 2 = **8** | 6 − 2 = **4** |
| 6 y 0 | 6 + 0 = **6** | 6 − 0 = **6** |

Son el 8, el 6, el 4 y el 6 de la ficha anterior. Solo falta un detalle: antes de juntar la segunda pareja hay que girar un poco la de los impares, porque empiezan una medida más tarde. Aquí era un 0, y no se nota.

Con cuatro medidas apenas se gana. Mueve el mando:

```dibujo
cuentas
```

**Ahora tú.** Separa 5, −5, 5, −5 en pares e impares, y saca sus notas con sumas y restas.

```respuesta
- Las pares son 5 y 5. Sus dos notas: 10 y 0.
- Las impares son −5 y −5. Sus dos notas: −10 y 0.

Al juntarlas, 10 y −10 dan 0 sumando y **20** restando. El 0 y el 0, dos ceros. Solo suena la onda rápida, como salía comparando una por una.
```

```datos
44100 * 44100 == 1944810000 = True
[round(abs(x)) for x in fft([6, 1, 0, 1])] == [8, 6, 4, 6] = True
[round(abs(x)) for x in fft([5, -5, 5, -5])] == [0, 0, 20, 0] = True
```

## Predecir

La función hace con cada mitad lo mismo que con la señal entera: **se llama a sí misma**, como en Mergesort. Cuando solo queda una medida, no hay nada que hacer. Las medidas tienen que ser 1, 2, 4, 8, 16… para que siempre haya dos mitades iguales.

```partes
5-6: Una sola medida ya es su nota
7-8: Las notas de los pares y las de los impares
11: La de los impares, girada
12-13: Con esa pareja, dos notas: sumando y restando
```

```predecir
pregunta: ¿Cuánto sale en el lugar 1 de `fft([7, 3])`?
respuesta: 4
comprobar: da round(abs(fft([7, 3])[1]))
si 10: Esa es la del lugar 0: sumando.
si 3: Falta juntarla con el 7.
pista: Los pares son [7] y los impares [3]. Cada uno es ya su nota.
explicacion: La pareja es 7 y 3. Sumando, 10. Restando, 4.
```

```predecir
pregunta: Con 8 medidas, la línea 11 se hace 12 veces. ¿Y con 16?
respuesta: 32
comprobar: veces 11 fft([0] * 16)
si 24: Son dos mitades de 8, sí. Pero luego hay que juntarlas.
si 48: Cuatro veces más sería con la función de antes.
pista: Dos mitades de 8 medidas, y después 8 parejas que juntar.
explicacion: 12 + 12 + 8. Con la de antes serían 256. Cada vez que doblas el tamaño, aquí cuesta un poco más del doble. Antes costaba el cuádruple.
```

```repaso
pregunta: La señal es {senal}. En la última vuelta se juntan los pares y los impares. ¿Cuánto sale en el lugar 4, sin signo?
comprobar: da round(abs(fft({senal})[4]))
con: [5, 1, 0, 1, 5, 1, 0, 1]; [2, 2, 2, 2, 2, 2, 2, 2]; [9, 0, 0, 0, 0, 0, 0, 0]; [3, 1, 4, 1, 5, 9, 2, 6]; [1, -1, 1, -1, 1, -1, 1, -1]; [0, 2, 0, 2, 0, 2, 0, 1]; [6, 1, 2, 1, 4, 1, 3, 0]
pista: Suma los de los lugares pares. Suma los de los impares. Resta.
explicacion: El lugar 4 es la mitad: la primera pareja, restando.
```

## Ejecutar

Cada piso es una llamada a la misma función, con la mitad de las medidas. En gris, medidas. En azul, notas que ya están. Fíjate en la vuelta: de cada pareja de abajo salen dos notas de arriba.

```frases
4 si veces[4] == 1: La primera llamada recibe las {len(senal)} medidas.
4: Otra llamada, con {len(senal)}: {senal}.
5: ¿Queda solo una?
6: Una medida sola es su propia nota. Se devuelve tal cual.
7: Primero, las de los lugares pares. La función se llama a sí misma.
8: Las notas de los pares ya están. Ahora, las medidas de los impares: {senal[1::2]}.
9: Ya están las dos mitades. Sitio para {n} notas.
10 si notas[n // 2 - 1] != 0 or notas[n - 1] != 0: ¿Queda alguna pareja?
10: Se van a juntar por parejas: {n // 2} {"pareja" if n == 2 else "parejas"}.
11: La nota {k} de los impares se gira {round(360 * k / n)} grados{". O sea, nada" if k == 0 else ""}. Es la única multiplicación.
12: Sumando, sale la nota {k}.
13: Restando, con los mismos dos números, la nota {k + n // 2}.
14: Ya están las {n} notas de estas medidas.
fin si len(valor) < 2: Devuelve {valor}. No había nada que partir.
fin: Devuelve {valor}. Lo que hay de cada onda: {[round(abs(x), 2) for x in valor]}.
```

```pregunta
7 si veces[7] == 1 and senal == [16, 3, 0, -3, -16, -3, 0, 3]: ¿Qué medidas le tocan a la primera llamada de dentro?
opciones: {[str(senal[:4]), str(senal[::2]), str(senal[1::2])]}
respuesta: {str(senal[::2])}
comprobar: {str(luego(5)["senal"])}
acierto: Una sí y otra no, empezando por la primera.
fallo: Mira `senal[::2]`: desde el principio, de dos en dos.
```

## Entender

**Por qué vale separarlas.** Con las medidas pares, el punto que da vueltas salta el doble cada vez. Es justo lo que haría si solo existieran esas medidas. Así que las notas de los pares son una transformada más pequeña. Las de los impares también, pero todo llega una medida más tarde, y eso se arregla **girándolas** todas un poco.

**Por qué cada pareja da dos notas.** Media señal más allá, el punto de los impares está justo en el lado contrario. Girado medio círculo, un número es el mismo con el signo cambiado. Por eso la misma multiplicación vale para dos notas: en una se suma y en la otra se resta. Ahí está todo el ahorro.

**Cuánto es.** Con 1024 medidas hay 10 pisos, y en cada uno 512 multiplicaciones: 5120. La de antes hacía más de un millón. Con un millón de medidas, son diez millones en lugar de un billón.

**Ya conocías la idea.** Mergesort partía la lista, ordenaba cada mitad y las juntaba. Allí también eran tantos pisos como veces se puede partir por la mitad.

**De dónde sale.** James Cooley y John Tukey la publicaron en 1965. Uno de los motivos era militar: reconocer explosiones nucleares escuchando cómo temblaba el suelo, sin tener que ir a mirar. Años después se encontró que Gauss la había usado ya en 1805, para la órbita de los asteroides. No le dio importancia. Se publicó en latín cuando ya había muerto, y pasó desapercibido.

```lineas
1: `cmath`, para el punto que da vueltas.
3: Recibe 1, 2, 4, 8, 16… medidas.
4: Cuántas han llegado a esta llamada.
5: Si queda una, o ninguna, no hay nada que partir.
6: Una medida sola es igual que su nota.
7: Las de los lugares 0, 2, 4… Se llama a sí misma, y vuelven ya como notas.
8: Las de los lugares 1, 3, 5…
9: Sitio para todas, que se van a llenar de dos en dos.
10: Una vuelta por pareja: la mitad de las medidas.
11: La nota de los impares, girada, porque iban una medida más tarde.
12: Sumando, la nota `k`.
13: Restando, la de media señal más allá. No hace falta multiplicar otra vez.
14: Las notas, a quien las haya pedido: la llamada de arriba.
```

```datos
2**10 = 1024
10 * 512 = 5120
1024 * 1024 > 1000000 = True
20 * 2**19 == 10485760 = True
```

## Cambiar

Multiplicar dos polinomios, aquí de números enteros, es multiplicar todo por todo. (1 + 2x)(3 + 4x) es 3 + 10x + 8x². Pero si los pasas a notas, basta con multiplicar **nota con nota**, y volver. Con polinomios largos es muchísimo más rápido.

Este código lo hace, y le falta una cosa. Una señal da la vuelta: después de la última medida viene la primera. Y como el resultado es más largo que los dos, lo que no cabe cae encima del principio. **Hazle sitio**: rellena los dos con ceros hasta que quepa el resultado, `len(p) + len(q) - 1`, y el total sea 1, 2, 4, 8…

```cambiar
funcion: multiplicar_con_fft
pista: Empieza con `n = 1`, y dóblalo mientras sea menor que lo que va a medir el resultado.
pista: Rellena con `p + [0] * (n - len(p))`. Al final, devuelve solo los que forman el resultado, sin los ceros que sobran.
casos: multiplicar_con_fft([1, 2], [3, 4]) = [3, 10, 8]; multiplicar_con_fft([1, 1], [1, -1]) = [1, 0, -1]; multiplicar_con_fft([1, 2, 3, 4], [1, 0, 1]) = [1, 2, 4, 6, 3, 4]; multiplicar_con_fft([5], [7]) = [35]; multiplicar_con_fft([2, 0, 1], [1, 3, 0]) = [2, 6, 1, 3, 0]
```

```inicio
def multiplicar_con_fft(p, q):
    n = len(p)
    notas_p = fft(p)
    notas_q = fft(q)
    vuelta = fft([x * y for x, y in zip(notas_p, notas_q)])
    return [round(vuelta[-i].real / n) for i in range(n)]
```

```solucion
def multiplicar_con_fft(p, q):
    largo = len(p) + len(q) - 1
    n = 1
    while n < largo:
        n *= 2
    notas_p = fft(p + [0] * (n - len(p)))
    notas_q = fft(q + [0] * (n - len(q)))
    vuelta = fft([x * y for x, y in zip(notas_p, notas_q)])
    return [round(vuelta[-i].real / n) for i in range(largo)]
```

Un número también es un polinomio: 345 es 5 + 4 × 10 + 3 × 10². Los récords de cifras de pi se baten multiplicando así números de billones de cifras.

## Llevar al límite

```limite
fft([]) = [] | Correcto. Sin medidas no hay ondas.
fft([5]) = [5] | Correcto. Una medida es su propia nota.
[round(abs(x), 3) for x in fft([1, 0, 0, 0])] = [1.0, 1.0, 1.0, 1.0] | Correcto. Un golpe seco lleva todas las ondas por igual. Por eso una palmada sirve para probar cómo suena una sala.
[round(abs(x), 3) for x in fft([1, 2, 3])] = [6.0, 2.0, 0] | Falla. Son 6; 1,732 y 1,732. Con tres medidas no hay dos mitades iguales: una se pierde, y no avisa.
```

```arreglo
caso: [round(abs(x), 3) for x in fft([1, 2, 3])]
pista: ¿Qué función funciona con cualquier cantidad de medidas, aunque vaya despacio?
idea: Partir mientras se pueda. Cuando lo que quede sea impar, usar la de la ficha anterior.
prueba: [round(abs(x), 3) for x in fft_de_cualquier_largo([1, 2, 3])] = [6.0, 1.732, 1.732]
cuesta: Si el largo es impar, va tan despacio como `dft`. Con 1000 medidas se parte tres veces, y quedan trozos de 125.
```

```arreglado
fft_de_cualquier_largo
```

Mucha gente lo arregla de otra forma: rellena con ceros hasta la siguiente potencia de 2. Va bien para multiplicar polinomios. Para saber qué notas hay, cuidado: es otra señal, más larga, y las notas caen en otros lugares.

**Ya sabes** que la respuesta correcta y la respuesta a tiempo pueden ser dos algoritmos distintos. Y que a veces basta con ordenar el trabajo de otra manera para no hacer dos veces lo mismo.

**Hoy** se usa al hablar por teléfono, al ver un vídeo y en cada conexión wifi, miles de veces por segundo. Sin ella, casi nada de eso llegaría a tiempo.

```datos
round(abs(dft([1, 2, 3])[1]), 3) == 1.732 = True
1000 / 2 / 2 / 2 == 125 = True
```

## Variantes

Las dos dan lo mismo, y con las mismas multiplicaciones. Cambian cómo se organiza el trabajo.

### Con los giros apuntados

Los giros se repiten: los de cada piso están también en el de arriba. Aquí se calculan una sola vez, y se apuntan en una tabla.

```variante
funcion: fft_con_tabla
tipo: Escrita de otra forma
mide: giros que calcula = 11; giros que calcula = 7
datos: [6, 1, 0, 1]; [16, 3, 0, -3, -16, -3, 0, 3]; [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16]
iguales: len(senal) in [1, 2, 4, 8, 16]
compara: len(una) == len(otra) and all(abs(x - y) < 1e-9 for x, y in zip(una, otra))
```

```predecir
pregunta: Con 16 medidas, la oficial calcula 32 giros. ¿Cuántos hay en la tabla?
respuesta: 8
comprobar: da len(fft_con_tabla([0] * 16)) // 2
si 16: Es un giro por pareja, y no por medida.
si 4: Ese es el número de pisos.
pista: La tabla solo tiene los de la última vuelta, la de arriba.
explicacion: 8 parejas, 8 giros. En los pisos de abajo se usan uno de cada dos, uno de cada cuatro…
```

Calcular un giro es mucho más caro que multiplicar, así que en C esto se nota. En Python no: lo que se ahorra en giros se va en organizarse. Muchos programas guardan la tabla de una vez para otra, porque casi siempre se pide el mismo tamaño.

### Sin llamarse a sí misma

Empieza por abajo: cada medida es un grupo de una nota. Se juntan los grupos de dos en dos, y los resultados otra vez, hasta que queda uno solo.

```variante
funcion: fft_sin_llamadas
tipo: Otra idea
mide: llamadas a fft = 4; veces que junta = 6
datos: [6, 1, 0, 1]; [16, 3, 0, -3, -16, -3, 0, 3]; [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16]
iguales: len(senal) in [2, 4, 8, 16]
compara: len(una) == len(otra) and all(abs(x - y) < 1e-9 for x, y in zip(una, otra))
```

```predecir
pregunta: Con 32 medidas, ¿cuántas veces hay que juntar grupos hasta que quede uno?
respuesta: 5
comprobar: da len(bin(len(fft_sin_llamadas([0] * 32)))) - 3
si 16: Esas son las parejas de la primera vez.
si 31: Esas son todas las parejas, de todas las veces.
pista: 32 grupos, 16, 8…
explicacion: 32, 16, 8, 4, 2, 1. Cinco veces.
```

El truco está en con quién se junta cada grupo: no con el de al lado, sino con el que está **media lista más allá**. Así quedan emparejados los mismos que al separar pares e impares. Esta forma es la que se usa en las tarjetas gráficas: cada vez, todas las parejas se pueden hacer a la vez.

### Cuál usar

| Si… | Usa |
|---|---|
| Son 1, 2, 4, 8, 16… medidas | `fft` |
| Es cualquier otra cantidad | `fft_de_cualquier_largo`, el arreglo de «Llevar al límite» |
| Lo vas a pasar a un lenguaje como C | `fft_con_tabla` |
| Lo vas a pasar a una tarjeta gráfica | `fft_sin_llamadas` |
| Son unas pocas medidas, o quieres que se entienda | `dft` |
| Es para un programa de verdad | `scipy.fft`, o `np.fft`. Es lo que sigue, «En la práctica» |

## En la práctica

### Lo que se usa

`np.fft`, y `scipy.fft`, que es lo mismo con más cosas. Y una función que lleva la fft por dentro, `fftconvolve`: lo que has hecho en «Cambiar», para cualquier cosa. Por ejemplo, una palmada en una sala dice cómo suena esa sala. Con eso, puedes hacer que cualquier sonido parezca grabado allí:

```python
from scipy.signal import fftconvolve

palmada_en_la_sala = [1, 0, 0, 0.5, 0, 0.25]
voz = [4, 8, 2, -6]
print(fftconvolve(voz, palmada_en_la_sala).round(2).tolist())
```

```salida
[4.0, 8.0, 2.0, -4.0, 4.0, 2.0, -1.0, 0.5, -1.5]
```

```python-nuevo
`fftconvolve`: Lo mismo que `np.convolve`, pasando por las notas. Con listas largas es muchísimo más rápida.
```

La voz, su primer eco a la mitad de fuerza y el segundo a la cuarta parte, todo sumado. Las reverberaciones de los programas de música funcionan así.

### Qué hace distinto

- Vale para **cualquier cantidad**. Además de por la mitad, sabe partir en tres, en cinco y en siete. Y si el largo es un número primo, tiene otro truco.
- Calcula los giros una sola vez, antes de empezar, como `fft_con_tabla`.
- No se llama a sí misma: va de abajo arriba, como `fft_sin_llamadas`.

### Cuánto se gana

```ventaja
pregunta: Las dos parten por la mitad. Con 8192 medidas, ¿cuántas veces más rápida será la de NumPy?
una: np.abs(fft(senal)).round(6).tolist()
otra: np.abs(np.fft.fft(senal)).round(6).tolist()
margen: 0.00001
crece: medidas
con: 16, 128, 1024
hasta: 8192
importa: import random
importa: import numpy as np
prepara: random.seed(1)
prepara: senal = [random.random() for _ in range(n)]
da: 3 a 200
al crecer: se dispara
explicacion: La idea es la misma: esto es solo la diferencia entre Python y C. Al principio crece, porque con pocas medidas cuesta más llamar a NumPy que hacer la cuenta. Pero se queda en decenas. En la ficha anterior crecía sin parar, porque allí cambiaba la idea.
```

### Qué límites quita

```destinos
[round(abs(x), 3) for x in fft([1, 2, 3])] = [6.0, 2.0, 0] → abs(np.fft.fft([1, 2, 3])).round(3).tolist() = [6.0, 1.732, 1.732] | Desaparece | Parte en tres. Cualquier cantidad le vale.
```

### Una costumbre: probar todos los tamaños, y no solo los cómodos

Si pruebas `fft` con 4, con 8 y con 16 medidas, todo va bien. Son los números que se le ocurren a quien la acaba de escribir. Cuesta lo mismo probarlos **todos**:

```python
import random

random.seed(1)
fallan = []
for n in range(20):
    senal = [random.randint(-9, 9) for _ in range(n)]
    if any(abs(x - y) > 0.000001 for x, y in zip(fft(senal), dft(senal))):
        fallan.append(n)
print("Falla con", fallan)
```

```salida
Falla con [3, 5, 6, 7, 9, 10, 11, 12, 13, 14, 15, 17, 18, 19]
```

Ni el 0, ni el 1, ni las potencias de 2: todos los demás. Tres líneas, y ya sabes exactamente qué puedes pedirle. Los fallos casi nunca están en los tamaños que pruebas: están en el que va justo antes o justo después.

### Cuándo escribir la tuya

Para aprenderla, que ya lo has hecho. Es uno de los algoritmos en los que más gente lleva más años trabajando.

## Resolver

Cuatro problemas, de menos a más, y al final una función con un fallo, para romperla. No hacen falta para seguir.

### Qué nota suena en cada momento

Una transformada de toda una canción dice qué notas hay, y no **cuándo**. Se arregla partiéndola en trozos. Escribe `melodia`, que recibe la señal y lo que mide cada trozo, y devuelve cuántas vueltas da la onda más fuerte de cada uno. Los trozos miden 2, 4, 8, 16… y caben justos.

```problema
clase: Usarlo
casos: melodia([5, 0, -5, 0, 5, -5, 5, -5], 4) = [1, 2]; melodia([9, 0, -9, 0, 9, 0, -9, 0, 9, 6, 0, -6, -9, -6, 0, 6, 9, 0, -9, 0, 9, 0, -9, 0], 8) = [2, 1, 2]; melodia([9, -9, 9, -9, 9, -9, 9, -9, 7, 2, 1, 2, 7, 2, 1, 2], 8) = [4, 2]; melodia([3, 1, -3, -1], 4) = [1]
pista: Este código mira la canción entera de una vez, y solo da una nota. Hay que recorrerla a saltos de `largo`.
pista: Cada trozo es `senal[i : i + largo]`, con la `i` avanzando de `largo` en `largo`. En cada uno, busca la más fuerte en `range(1, largo // 2 + 1)`: la 0 no es una nota, y el resto es el espejo.
```

```empieza
def melodia(senal, largo):
    notas = fft(senal)
    fuerte = max(range(1, len(senal) // 2 + 1), key=lambda k: abs(notas[k]))
    return [fuerte]
```

```resuelto
def melodia(senal, largo):
    suenan = []
    for i in range(0, len(senal), largo):
        notas = fft(senal[i : i + largo])
        fuerte = max(range(1, largo // 2 + 1), key=lambda k: abs(notas[k]))
        suenan.append(fuerte)
    return suenan
```

Así reconoce una canción el móvil: apunta las notas más fuertes de cada momento, y busca esa lista entre millones. El ruido del bar casi nunca es lo más fuerte.

### Las barras de la música

Los programas de música dibujan unas barras que saltan: a la izquierda los graves, a la derecha los agudos. Para el oído, el salto de una nota a la misma más aguda es siempre **el doble** de vueltas. Por eso la primera barra es la onda de 1 vuelta; la segunda, las de 2 y 3; la tercera, las de 4 a 7; y así, hasta quedarse justo antes de la mitad de las medidas. Escribe `barras`, que recibe 8, 16, 32… medidas y devuelve cuánto sube cada una: la altura de su onda más fuerte, redondeada.

```problema
clase: Usarlo
casos: barras([13, -4, 0, 4, -13, 4, 0, -4]) = [4, 9]; barras([12, -7, 3, -9, -8, 6, 2, 7, -3, 4, -17, -7, -1, -2, 12, 9]) = [3, 8, 6]; barras([16, 11, 8, -12, 7, -3, 3, 5, -11, 8, -4, 0, -8, -29, -13, -25, -6, -6, -15, 4, -7, 10, 4, -8, 0, -13, 13, 9, 9, 20, 7, 29]) = [12, 7, 5, 9]; barras([25, 11, 28, 18, 15, 29, 12, 22, 25, 11, 28, 18, 15, 29, 12, 22]) = [0, 0, 9]
pista: Este código hace todas las barras igual de anchas, y con 8 medidas da lo mismo. Cada una tiene que abarcar el doble de ondas que la anterior.
pista: Si una barra empieza en la onda `k`, llega hasta `2 * k - 1`, y la siguiente empieza en `2 * k`. Es un `while`, con `k` doblándose hasta llegar a `n // 2`. La altura de una onda es `abs(nota)` dividido entre `n / 2`.
```

```empieza
def barras(senal):
    n = len(senal)
    notas = fft(senal)
    alturas = []
    for k in range(1, n // 2, 2):
        fuerte = max(abs(nota) for nota in notas[k : k + 2])
        alturas.append(round(fuerte / (n / 2)))
    return alturas
```

```resuelto
def barras(senal):
    n = len(senal)
    notas = fft(senal)
    alturas = []
    k = 1
    while k < n // 2:
        fuerte = max(abs(nota) for nota in notas[k : 2 * k])
        alturas.append(round(fuerte / (n / 2)))
        k = 2 * k
    return alturas
```

En el último caso la señal no baja de 11, y aun así las dos primeras barras están en 0. Lo que no se mueve es la onda de 0 vueltas, y esa no suena. Un programa de música hace esto unas cuantas veces por segundo, cada vez con el trozo que está sonando. Para eso hacía falta que fuera rápida.

### Volver atrás deprisa

En la ficha anterior, `volver_a_sonar` sacaba la señal de sus notas, despacio. Escribe `recuperar_deprisa`, que hace lo mismo usando `fft`. Son 1, 2, 4, 8… notas.

```problema
clase: Darle la vuelta
casos: [round(x, 6) for x in recuperar_deprisa([8, 6, 4, 6])] = [6.0, 1.0, 0.0, 1.0]; [round(x, 6) for x in recuperar_deprisa(fft([1, 2, 3, 4]))] = [1.0, 2.0, 3.0, 4.0]; [round(x, 6) for x in recuperar_deprisa(fft([5, 0, -2, 7, 1, 1, 0, 3]))] = [5.0, 0.0, -2.0, 7.0, 1.0, 1.0, 0.0, 3.0]; [round(x, 6) for x in recuperar_deprisa([4, 0, 0, 0])] = [1.0, 1.0, 1.0, 1.0]
pista: Con el primer caso este código parece que va. Mira el segundo: están todas, pero no en su sitio.
pista: Salen del revés: la primera en su lugar, y después la última, la penúltima… La medida `i` está en el lugar `-i`.
```

```empieza
def recuperar_deprisa(notas):
    n = len(notas)
    vuelta = fft(notas)
    return [x.real / n for x in vuelta]
```

```resuelto
def recuperar_deprisa(notas):
    n = len(notas)
    vuelta = fft(notas)
    return [vuelta[-i].real / n for i in range(n)]
```

Ir y volver es casi lo mismo. Girar hacia un lado o hacia el otro solo cambia el orden. Por eso basta con una función bien hecha para las dos cosas.

### Cuánto hay que correrla

Dos personas han grabado el mismo concierto, y una empezó antes. Escribe `cuanto_correr`, que recibe las dos grabaciones y dice **cuántas medidas** hay que retrasar la primera para que encaje con la segunda. Lo que se sale por el final vuelve a entrar por el principio. En la segunda puede haber ruido. Las dos miden lo mismo: 1, 2, 4, 8…

```problema
clase: Combinarlo
casos: cuanto_correr([0, 3, 9, 4, 1, 0, 0, 2], [0, 0, 2, 0, 3, 9, 4, 1]) = 3; cuanto_correr([5, 1, 7, 2, 7, 0, 3, 1], [3, 1, 5, 1, 7, 2, 7, 0]) = 2; cuanto_correr([1, 8, 3, 0, 2, 0, 7, 1], [9, 1, 1, 8, 3, 0, 2, 0]) = 2; cuanto_correr([2, 9, 1, 0], [0, 2, 9, 1]) = 1; cuanto_correr([4, 0, 0, 1], [4, 0, 0, 1]) = 0
pista: Este código solo compara dónde está lo más fuerte de cada una. Un ruido fuerte lo engaña. Hay que comparar las grabaciones enteras, para cada retraso posible.
pista: Hay un atajo, como con el eco. Multiplica la nota `k` de la primera por la nota `-k` de la segunda, para todas, y haz la `fft` de eso. En el lugar `d` está cuánto se parecen con un retraso de `d`.
```

```empieza
def cuanto_correr(una, otra):
    return (otra.index(max(otra)) - una.index(max(una))) % len(una)
```

```resuelto
def cuanto_correr(una, otra):
    n = len(una)
    notas_una, notas_otra = fft(una), fft(otra)
    parecidos = fft([notas_una[k] * notas_otra[-k] for k in range(n)])
    return max(range(n), key=lambda d: parecidos[d].real)
```

Tu teléfono sabe dónde está así. Cada satélite del GPS repite una señal que el teléfono ya conoce. La corre hasta que encaja, y lo que ha tenido que correrla es lo que ha tardado en llegar. Con cuatro satélites y los mínimos cuadrados de la tercera ficha, sale dónde estás.

### Sumando y restando

Quien la escribió tenía prisa por volver a casa. La ha probado con tres señales. (El `-0j` es un cero, aunque lleve signo.)

```rompe
casos: fft([]) = []; fft([5]) = [5]; fft([4, 0]) = [(4-0j), (4-0j)]
rompe: [1, 1]
vale: len(senal) in [0, 1, 2, 4, 8, 16] and all(isinstance(x, (int, float)) for x in senal) | Tienen que ser 1, 2, 4, 8 o 16 números.
pista: ¿Cuánto vale lo de los lugares impares en los tres casos?
pista: Si los impares son 0, da igual sumarlos que restarlos. Pon algo ahí.
```

```rota
import cmath

def fft(senal):
    n = len(senal)
    if n < 2:
        return senal
    pares = fft(senal[::2])
    impares = fft(senal[1::2])
    notas = [0] * n
    for k in range(n // 2):
        girada = cmath.exp(-2j * cmath.pi * k / n) * impares[k]
        notas[k] = pares[k] + girada
        notas[k + n // 2] = pares[k] + girada
    return notas
```

Las dos líneas del final son iguales. Es el fallo de copiar una línea, pegarla y cambiar solo la mitad: lo ha tenido todo el mundo. Cuando dos líneas seguidas se parecen mucho, léelas despacio, letra a letra.
