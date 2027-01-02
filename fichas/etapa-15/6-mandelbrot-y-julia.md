# Mandelbrot y Julia
funcion: se_escapa
acompañan: mandelbrot
entradas: c = 0.4+0.4j, vueltas = 30
columnas: vuelta, z
resumen: Una cuenta de una línea, repetida. Se apunta qué números se escapan y cuáles se quedan, y sale un dibujo que no se acaba nunca.
aprendes: a saber cuándo se puede dejar de esperar, y a hacer cuentas con números de dos partes.

## A mano

Un juego. Eliges un número y empiezas en 0. En cada vuelta, lo que tengas **se multiplica por sí mismo y se le suma el que elegiste**. Nada más.

```dibujo
escapa
```

Con 1 sale 0, 1, 2, 5, 26… Crece sin parar: **se escapa**. Con −1 sale 0, −1, 0, −1… Puedes seguir toda la vida: **se queda**. A cada número se le hace esa pregunta, y solo hay dos respuestas.

En una regla no da mucho juego: se quedan los que están entre −2 y 0,25, y ya está. Pero hay números que no caben en una regla. Un **número complejo** tiene dos partes: cuánto va hacia la derecha y cuánto hacia arriba. Es un punto de una hoja de papel, y también se puede sumar y multiplicar. Así que el juego vale para todos los puntos de la hoja.

Si se pinta cada punto según lo que le pasa, sale una figura que nadie había dibujado. En 1978, Robert Brooks y Peter Matelski la imprimieron con asteriscos. En 1980, Benoît Mandelbrot la miró de cerca con los ordenadores de IBM, y cada vez que ampliaba el borde encontraba más.

**Ahora tú.** Con −2 sale 0, −2, 2… Sigue. ¿Se escapa o se queda? ¿Y con 0,5?

```respuesta
Con −2, 2 × 2 − 2 vuelve a ser 2, y así siempre: **se queda**. Justo en el borde.

Con 0,5 sale 0; 0,5; 0,75; 1,0625; 1,6289; 3,1533… Empieza despacio, pero **se escapa**. En cuanto pasa de 2 ya no hay vuelta atrás.
```

```datos
[se_escapa(c, 100) for c in (1, -1, -2, 0.5)] == [3, 100, 100, 5] = True
[se_escapa(c, 1000) == 1000 for c in (-2.001, -2, 0.25, 0.26)] == [False, True, True, False] = True
round(((((0.5**2 + 0.5) ** 2 + 0.5) ** 2 + 0.5) ** 2 + 0.5), 4) == 3.1533 = True
round((((0.5**2 + 0.5) ** 2 + 0.5) ** 2 + 0.5), 4) == 1.6289 = True
```

## Predecir

Con −1 podrías esperar siempre. Por eso hay dos maneras de parar: un tope de vueltas, y **una señal de que ya no va a volver**.

```partes
2: Se empieza en 0
3: Como mucho, estas vueltas
4-5: La señal: a más de 2 del centro, ya no vuelve
6: La cuenta
7: Ha aguantado todas
```

```python-nuevo
`0.4+0.4j`: Un número complejo: 0,4 a la derecha y 0,4 hacia arriba. La jota va pegada al segundo número y dice que es el de arriba. Se suman y se multiplican con los signos de siempre.
```

`abs`, que a un número le quita el signo, a uno de estos le mide **a qué distancia está del centro**. Es lo mismo: lo lejos que está del 0.

```predecir
pregunta: Con 1, los valores son 0, 1, 2, 5… ¿Qué devuelve `se_escapa(1, 100)`?
respuesta: 3
comprobar: da se_escapa(1, 100)
si 2: En la vuelta 2 hay justo un 2, y la línea 4 pide más de 2.
si 5: Ese es el valor con el que se escapa. Devuelve en qué vuelta.
si 4: Se empieza a contar en la vuelta 0, que es la del 0.
pista: La vuelta 0 mira el 0. La vuelta 1 mira el 1. ¿En cuál se pasa de 2?
explicacion: En la vuelta 3 hay un 5. No devuelve el número, sino cuánto ha tardado.
```

```predecir
pregunta: Con −1 va y viene entre 0 y −1. ¿Qué devuelve `se_escapa(-1, 50)`?
respuesta: 50
comprobar: da se_escapa(-1, 50)
si 0: La línea 5 solo se ejecuta si se escapa.
si -1: Ese es uno de los valores. Devuelve cuántas vueltas ha aguantado.
pista: ¿Se cumple alguna vez la línea 4? Entonces, ¿por dónde sale?
explicacion: Nunca pasa de 2, así que gasta las 50 y sale por la última línea. Eso quiere decir «en 50 vueltas no se ha escapado», que no es lo mismo que «no se escapa».
```

```repaso
pregunta: ¿Qué devuelve `se_escapa({c}, {vueltas})`?
comprobar: da se_escapa({c}, {vueltas})
con: 3, 40; 2, 30; 0, 25; -2, 60; 1, 2; -1, 12; 1, 50; 2j, 18
pista: Haz las primeras vueltas a mano, empezando en 0. ¿En cuál está a más de 2 del centro?
explicacion: La vuelta en la que se pasa de 2. Si no se pasa, todas las vueltas que se le han dado.
```

## Ejecutar

El mapa entero, pintado con esta función. La mancha son los que se quedan. Fuera, cuanto más azul, más han tardado en escaparse. Encima, el camino de tu punto. El círculo está a distancia 2. **Toca cualquier sitio** para probar con ese número.

```frases
2: Se empieza en el centro, en el 0.
3 si veces[3] == 1: Como mucho, {vueltas} vueltas.
3 si veces[3] > vueltas: Se han acabado las {vueltas} vueltas.
3: Otra vuelta.
4 si veces[4] == 1: Vuelta 0. Está en el centro. ¿A más de 2?
4: Vuelta {vuelta}. Está a {round(abs(z), 3)} del centro. ¿Más de 2?
5: Sí. Ya no puede volver.
6 si veces[6] == 1: No. Lo multiplica por sí mismo, que sigue siendo 0, y le suma {c}.
6: No. Lo multiplica por sí mismo y le suma {c}.
7: Ha aguantado las {vueltas}.
fin si valor == inicio["vueltas"]: Devuelve {valor}. Son todas las vueltas: en ese tiempo, no se ha escapado.
fin: Devuelve {valor}. Se escapó en esa vuelta.
```

```pregunta
4 si veces[4] in (4, 7, 10): Está {round(abs(z.real), 2)} a la {"izquierda" if z.real < 0 else "derecha"} y {round(abs(z.imag), 2)} hacia {"abajo" if z.imag < 0 else "arriba"}. ¿Ya se sabe que se escapa?
opciones: {["Sí", "No"]}
respuesta: {"Sí" if abs(z) > 2 else "No"}
comprobar: {"Sí" if linea == 5 else "No"}
acierto: Eso es. Está a {round(abs(z), 2)} del centro.
fallo: Mide en línea recta, no por partes: está a {round(abs(z), 2)} del centro.
```

Prueba con uno de dentro de la mancha, y con uno pegado al borde. ¿Cuáles tardan más en escaparse?

## Entender

**Por qué basta con pasar de 2.** Supón que ya está a 3 del centro. Al multiplicarse por sí mismo se va a 9. Sumarle `c` puede acercarlo, pero `c` está como mucho a 2: se queda a 7 o más. En la siguiente, a 47 o más. Con cualquier distancia mayor que 2 pasa lo mismo: lo que se aleja siempre es más que lo que `c` puede traerlo de vuelta. Con 2 justo, no: 4 menos 2 son 2, y ahí se puede quedar. Es lo que hace −2.

**Qué es multiplicar un punto por sí mismo.** La distancia al centro se multiplica por sí misma, y **el giro se dobla**. El punto `1j` está justo arriba, a un cuarto de vuelta. Por sí mismo, da media vuelta: cae en −1. De ahí sale eso de que su cuadrado es negativo: no es magia, es un giro. Así que en cada vuelta todo se estira, se dobla y se corre un poco. Estirar y doblar es lo que hacía el estanque.

**De hecho, es el estanque.** Con un cambio de letras, la cuenta de los peces se convierte en esta. A cada `r` le toca un `c` de la raya horizontal del mapa: `r/2 * (1 - r/2)`. Al 3, donde el estanque se partía en dos, le toca el −0,75, que es justo donde el corazón se une al círculo. Y al claro del 3,84 le toca el −1,77. Ahí hay una mancha diminuta **con la misma forma que la grande**.

**No se acaba.** Por mucho que se amplíe el borde, sale más. Y aunque en la pantalla se vean motas sueltas, en 1982 se publicó la prueba de que están todas unidas, por hilos demasiado finos para verlos.

```lineas
1: Recibe el número que se prueba, y cuánta paciencia hay.
2: Todos empiezan en el mismo sitio. Lo que cambia es `c`.
3: `vuelta` va contando, y al final es la respuesta.
4: La distancia al centro, en línea recta. Se mira antes de hacer la cuenta.
5: Ya no hace falta seguir: dice en cuál ha sido.
6: La cuenta entera. Vale igual para números de una parte y de dos.
7: Se ha acabado la paciencia, y seguía cerca.
```

```datos
1j * 1j == -1 = True
[abs(2.9 ** 2) - 2 > 2.9, 2 ** 2 - 2 == 2, 7 ** 2 - 2 == 47] == [True, True, True] = True
[round(r / 2 * (1 - r / 2), 2) for r in (3, 3.84)] == [-0.75, -1.77] = True
```

`mandelbrot` solo reparte puntos por la hoja, fila a fila, y a cada uno le hace la pregunta. Eso es todo el dibujo.

```python-nuevo
`complex()`: Con dos números sueltos hace uno complejo: `complex(-0.75, 0.1)` es lo mismo que `-0.75+0.1j`. Hace falta cuando los números están en variables.
```

## Cambiar

Aquí todos empiezan en 0, y cambia el número que se suma. Dale la vuelta: que se sume **siempre el mismo**, y que cambie el comienzo. Escribe `julia`, que recibe el comienzo, el número que se suma y las vueltas, y dice en cuál se escapa.

```cambiar
funcion: julia
pista: La función ya recibe por dónde empieza. ¿Qué línea lo estropea?
casos: julia(1, -1, 50) = 50; julia(1.1, 0, 50) = 3; julia(0.5, 0.3+0.5j, 50) = 5; julia(2, -2, 50) = 50; julia(3, 0, 50) = 0; julia(0, 1, 50) = 3; julia(0, -1, 50) = 50
```

```inicio
def julia(z, c, vueltas):
    z = 0
    for vuelta in range(vueltas):
        if abs(z) > 2:
            return vuelta
        z = z * z + c
    return vueltas
```

```solucion
def julia(z, c, vueltas):
    for vuelta in range(vueltas):
        if abs(z) > 2:
            return vuelta
        z = z * z + c
    return vueltas
```

Quitas una línea y sale **otro dibujo para cada `c`**. Se llaman conjuntos de Julia, por Gaston Julia, que los estudió en 1918 sin llegar a ver ninguno. El mapa de Mandelbrot es el índice de todos: si un `c` está en la mancha, su dibujo es de una pieza. Si está fuera, es polvo. En «Ejecutar», al terminar, sale el de tu punto.

Aquí la señal del 2 solo vale si `c` está a 2 o menos del centro. Con uno más lejano, pasar de 2 ya no asegura nada: empezando en 3 y sumando −6, sale 3 otra vez, para siempre.

## Llevar al límite

```limite
se_escapa(0, 1000) = 1000 | Correcto. El 0 por sí mismo es 0, y no se mueve. Está en la mancha.
se_escapa(0.2501, 100) = 100 | Falla. Parece que se queda, pero se escapa en la vuelta 312. Está tan cerca del borde que hay que esperarlo mucho, y esperar mucho a todos sale caro.
[se_escapa(x / 100, 100) for x in (41, 42, 43, 44, 45)] = [6, 6, 6, 6, 6] | Falla. Son cinco puntos distintos, y dice lo mismo de todos. Al pintarlo se ven franjas, con un escalón entre una y otra.
```

```arreglo
caso: se_escapa(0.2501, 100)
pista: Los que salen caros son los que se quedan, porque gastan todas las vueltas. ¿Cómo se puede saber que uno se queda sin gastarlas?
idea: Si vuelve a pasar **exactamente** por un sitio, ya no va a hacer nada nuevo. Así que se guarda un valor de vez en cuando y se compara con él. En cuanto coincide, se para, y se le pueden ofrecer mil millones de vueltas: casi nadie las gasta.
prueba: se_escapa_o_se_repite(0.2501, 1000000) = 312; se_escapa_o_se_repite(-1, 1000000000) = 1000000000; se_escapa_o_se_repite(-0.5+0.5j, 1000000000) = 1000000000
cuesta: Una comparación más por vuelta, también para los que se escapan. Y justo en el borde, como en el 0,25, se acerca tan despacio que ni en tres millones de vueltas se repite.
```

```arreglado
se_escapa_o_se_repite
```

El último `if` compara `vuelta` y la siguiente en binario, cifra a cifra, y es cierto si no comparten ningún 1. Le pasa al 7 y al 8, que son `0111` y `1000`. O sea, en las vueltas 0, 1, 3, 7, 15… Cada vez se guarda un valor el doble de tarde, así que tarde o temprano cabe entero cualquier ciclo, por largo que sea.

```arreglo
caso: [se_escapa(x / 100, 100) for x in (41, 42, 43, 44, 45)]
pista: Los cinco se pasan en la misma vuelta, pero no por lo mismo. ¿Qué más se sabe en ese momento?
idea: Mirar **por cuánto** se ha pasado. El que se pasa de largo casi se escapa una vuelta antes, y el que se pasa por poco, casi una después. Esa parte de vuelta se saca con dos logaritmos. Para que salga bien se espera a que esté a más de 1000, donde `c` ya no cuenta.
prueba: [round(se_escapa_suave(x / 100, 100), 2) for x in (41, 42, 43, 44, 45)] = [9.05, 8.83, 8.62, 8.43, 8.26]; se_escapa_suave(-1, 100) = 100
cuesta: Ya no es un número de vueltas, y son unas pocas más, porque espera hasta 1000 en lugar de hasta 2. Solo sirve para pintar.
```

```arreglado
se_escapa_suave
```

```python-nuevo
`math.log2()`: Cuántas veces hay que doblar el 1 para llegar a ese número. El de 8 es 3.
```

**Ya sabes** parar a tiempo un cálculo que podría no acabar nunca: con un tope, con una señal que no falla y notando que se repite.

**Hoy** esta figura no sirve para nada en concreto, y es de las más pintadas del mundo. Lo que sí se usa es la idea: **una regla corta, repetida muchas veces, da formas que parecen de la naturaleza**. Así se hacen las montañas y las nubes de muchas películas y juegos, sin dibujar cada piedra.

## Variantes

La primera hace lo mismo sin números complejos. La segunda se ahorra casi todo el trabajo, porque alguien demostró algo antes.

### Con dos números de los de siempre

No todos los lenguajes traen números complejos. Entonces se llevan las dos partes por separado, y la cuenta se hace con la regla de multiplicar sumas.

```variante
funcion: se_escapa_sin_complejos
tipo: Escrita de otra forma
llama: se_escapa_sin_complejos((c).real, (c).imag, vueltas)
mide: vueltas = 3; vueltas = 3
datos: 0.4+0.4j, 30; -1, 50; 0.3+0.6j, 50
iguales: 1 <= vueltas <= 60
```

```predecir
pregunta: Con `a = 0` y `b = 2`, el punto está justo arriba, a distancia 2. ¿En qué vuelta se escapa?
respuesta: 2
comprobar: da se_escapa_sin_complejos(0, 2, 50)
si 1: En la 1 está a 2 justo: `x * x + y * y` da 4, y hace falta más de 4.
si 50: Haz la vuelta siguiente: `x` pasa a valer −4.
pista: En la vuelta 1, `x` es 0 e `y` es 2. Haz la línea 6.
explicacion: `x` pasa a ser 0 − 4 + 0 = −4. En la vuelta 2 ya está muy lejos.
```

La línea 4 compara con 4, y no con 2, para no hacer la raíz cuadrada: si la distancia pasa de 2, su cuadrado pasa de 4. Y la línea 6 cambia las dos a la vez. Si se hicieran una detrás de otra, la segunda usaría ya la `x` nueva.

### Con un atajo

La mancha es casi toda un corazón y un círculo. Son tan perfectos que tienen fórmula. Si el punto cae dentro de uno de los dos, **se queda seguro**, y no hay que dar ni una vuelta.

```variante
funcion: se_escapa_con_atajo
con: se_escapa
tipo: Otra idea
mide: líneas ejecutadas = todas; líneas ejecutadas = todas
datos: -1, 200; 0.4+0.4j, 200; -0.5+0.5j, 200
iguales: 1 <= vueltas <= 60
```

```predecir
pregunta: De 0; −1; −1,2; −1,5 y 0,3, ¿de cuántos sabe que se quedan sin dar ni una vuelta? El círculo tiene el centro en −1 y mide 0,25 de radio, y el corazón va de −0,75 a 0,25.
respuesta: 3
comprobar: da sum(se_escapa_con_atajo(c, 10**9) == 10**9 for c in (0, -1, -1.2, 0.3))
si 4: El −1,5 también se queda, pero está más allá del círculo: de ese tiene que dar las vueltas.
si 2: El −1,2 está a 0,2 del centro del círculo.
pista: ¿Cuáles están a menos de 0,25 de −1? ¿Y cuáles entre −0,75 y 0,25?
explicacion: El 0 está en el corazón, y el −1 y el −1,2, en el círculo. El −1,5 también se queda, pero ahí no llega el atajo. Y el 0,3 se escapa.
```

Nueve de cada diez puntos de la mancha están en una de esas dos piezas. Y son justo los que gastaban todas las vueltas. Es el mejor tipo de mejora: **no hacer el trabajo más deprisa, sino no hacerlo**.

```datos
round((math.pi / 16 + 3 * math.pi / 8) / 1.5066, 1) == 0.9 = True
```

### Cuál usar

| Si… | Usa |
|---|---|
| Quieres saber en qué vuelta se escapa uno | `se_escapa` |
| Amplías el borde y necesitas miles de vueltas | `se_escapa_o_se_repite`, un arreglo de «Llevar al límite» |
| Vas a pintarlo y no quieres franjas | `se_escapa_suave`, el otro |
| Lo escribes en un lenguaje sin complejos, o para una tarjeta gráfica | `se_escapa_sin_complejos` |
| Pintas el mapa entero | `se_escapa_con_atajo` |

## En la práctica

### Lo que se usa

NumPy, con toda la hoja a la vez. Los puntos se hacen con dos reglas, una tumbada y otra de pie:

```python
import numpy as np


def vueltas_de(c, vueltas):
    z = np.zeros_like(c)
    cuenta = np.zeros(c.shape, dtype=int)
    for _ in range(vueltas):
        cerca = abs(z) <= 2
        cuenta += cerca
        z[cerca] = z[cerca] * z[cerca] + c[cerca]
    return cuenta


x, y = np.meshgrid(np.linspace(-2, 0.6, 14), np.linspace(1.2, -1.2, 7))
print(vueltas_de(x + 1j * y, 30))
```

```salida
[[ 1  1  2  2  2  3  3  3  3  3  3  2  2  2]
 [ 1  2  3  3  3  3  4  4  6 30 18  5  4  3]
 [ 1  3  3  5  7  7  7 30 30 30 30 30  9  4]
 [30 30 30 30 30 30 30 30 30 30 30 30  7  4]
 [ 1  3  3  5  7  7  7 30 30 30 30 30  9  4]
 [ 1  2  3  3  3  3  4  4  6 30 18  5  4  3]
 [ 1  1  2  2  2  3  3  3  3  3  3  2  2  2]]
```

```python-nuevo
`np.meshgrid()`: Con dos reglas hace una cuadrícula: dos tablas del mismo tamaño, una con la `x` de cada casilla y otra con la `y`.
`np.zeros_like()`: Una tabla de ceros del mismo tamaño y del mismo tipo que otra. Aquí, de ceros complejos.
`z[cerca]`: `cerca` es una tabla de `True` y `False`. Entre los corchetes, elige solo las casillas donde pone `True`, para leerlas o para cambiarlas.
```

Las casillas con 30 son la mancha. Para verla en colores está la receta de [Cosas que cambian](movimiento), en Consulta.

### Qué hace distinto

La tuya termina con un punto y pasa al siguiente. Esta da la primera vuelta a todos, luego la segunda, y así. Como no puede sacar a nadie a mitad, **lleva una lista de quién sigue cerca**, y solo hace la cuenta con ellos. Al sumar `cerca`, cada `True` vale 1: por eso cuenta vueltas.

### Cuánto se gana

```ventaja
pregunta: Un mapa de 100 por 100 puntos. ¿Cuánto más rápido será NumPy?
una: mandelbrot(n, n, 50)
otra: vueltas_de(hoja, 50).tolist()
crece: puntos de ancho
con: 10, 30, 100
hasta: 200
importa: import numpy as np
importa: def vueltas_de(c, vueltas):
importa:     z = np.zeros_like(c)
importa:     cuenta = np.zeros(c.shape, dtype=int)
importa:     for _ in range(vueltas):
importa:         cerca = abs(z) <= 2
importa:         cuenta += cerca
importa:         z[cerca] = z[cerca] * z[cerca] + c[cerca]
importa:     return cuenta
prepara: x, y = np.meshgrid(np.linspace(-2, 0.6, n), np.linspace(1.2, -1.2, n))
prepara: hoja = x + 1j * y
da: 1.5 a 40
al crecer: se dispara
explicacion: Unas pocas veces. Con cien puntos gana la tuya. Y con muchos NumPy no llega tan lejos como otras veces, porque elegir en cada vuelta quién sigue también cuesta. Donde esto vuela es en una tarjeta gráfica: cada punto va por su cuenta, y tiene miles de núcleos para repartirlos.
```

### Qué límites quita

```destinos
se_escapa(0.2501, 100) = 100 → vueltas_de(np.array([0.2501 + 0j]), 100).tolist() = [100] | Sigue | Va más deprisa, pero tampoco sabe cuántas vueltas hacen falta.
[se_escapa(x / 100, 100) for x in (41, 42, 43, 44, 45)] = [6, 6, 6, 6, 6] → vueltas_de(np.array([0.41, 0.42, 0.43, 0.44, 0.45]) + 0j, 100).tolist() = [6, 6, 6, 6, 6] | Sigue | Cuenta vueltas enteras, igual que la tuya.
```

### Una costumbre: elegir colores que no engañen

Un mapa así se puede pintar con cualquier escala de colores. La del arcoíris es la más vistosa, y la peor. Mira cuánta luz tiene cada una, del valor más pequeño al más grande:

```python
import matplotlib.pyplot as plt

for nombre in ["jet", "magma"]:
    escala = plt.get_cmap(nombre)
    colores = escala([0, 0.25, 0.5, 0.75, 1.0])
    print(nombre, [round(float(0.3 * r + 0.59 * v + 0.11 * a), 2) for r, v, a, _ in colores])
```

```salida
jet [0.06, 0.41, 0.79, 0.64, 0.15]
magma [0.0, 0.19, 0.39, 0.65, 0.96]
```

```python-nuevo
`plt.get_cmap()`: Una escala de colores, por su nombre. Se le dan números de 0 a 1 y devuelve cuánto rojo, verde y azul lleva cada uno. El cuarto número es si se transparenta.
```

`jet`, la del arcoíris, se aclara hasta la mitad y luego se oscurece. El valor más alto y el más bajo se parecen, y en medio hay rayas brillantes que no son nada de los datos. `magma` siempre va a más: lo que se ve más claro es mayor, también en blanco y negro y para quien confunde el rojo con el verde.

No es una manía. En Harvard lo probaron con arterias de pacientes de verdad. Con el dibujo de siempre, en tres dimensiones y con el arcoíris, quienes miraban encontraban el 39 % de las zonas peligrosas. Con uno plano y unos colores pensados para eso, el 91 %.

### Cuándo escribir la tuya

Aquí, siempre: no hay nada que instalar, y es una tarde bien pasada. Cambia la cuenta de la línea 6 por otra, como `z * z * z + c`, y a ver qué sale.

## Resolver

Cuatro problemas, de menos a más, y al final una función con un fallo, para romperla. No hacen falta para seguir.

### π escondido

En 1991, el estudiante Dave Boll quería saber si en −0,75, donde el corazón se une al círculo, el paso mide algo o es un solo punto. Probó justo encima, cada vez más cerca, y apuntó las vueltas que tardaba en escaparse. Haz lo mismo: escribe `pi_escondido`, que recibe a qué altura se prueba, y devuelve **las vueltas multiplicadas por la altura**. Dale como mucho 100 000 vueltas.

```problema
clase: Usarlo
casos: round(pi_escondido(0.1), 3) = 3.3; round(pi_escondido(0.01), 3) = 3.15; round(pi_escondido(0.001), 3) = 3.143; round(pi_escondido(0.0001), 4) = 3.1417
pista: Este código da solo 1000 vueltas. Cuanto más cerca, más tarda.
pista: El punto es `complex(-0.75, altura)`: el primer número es hacia la derecha, y el segundo, hacia arriba.
```

```empieza
def pi_escondido(altura):
    return se_escapa(complex(-0.75, altura), 1000) * altura
```

```resuelto
def pi_escondido(altura):
    return se_escapa(complex(-0.75, altura), 100000) * altura
```

Salen las cifras de π, una más cada vez que se acerca diez veces. Lo encontró sin buscarlo, y tardaron diez años en demostrar por qué. Como manera de calcular π es malísima: para tres cifras más hacen falta mil veces más vueltas.

### Hasta dónde llega por la derecha

Por la derecha, la mancha se acaba en algún sitio entre 0 y 1. Escribe `borde_derecho`, que recibe cuántas vueltas se dan, y busca **el último número que las aguanta todas**. Parte el trozo por la mitad treinta veces.

```problema
clase: Darle la vuelta
casos: round(borde_derecho(10), 3) = 0.33; round(borde_derecho(100), 3) = 0.251; round(borde_derecho(1000), 4) = 0.25; round(borde_derecho(1), 3) = 1.0
pista: Este código prueba una sola vez, en medio. Si aguanta, ¿el borde está a la derecha o a la izquierda?
pista: Es la bisección otra vez. Aguanta si `se_escapa(medio, vueltas) == vueltas`. Entonces `desde` pasa a ser el medio; si no, lo es `hasta`.
```

```empieza
def borde_derecho(vueltas):
    desde, hasta = 0, 1
    medio = (desde + hasta) / 2
    return medio
```

```resuelto
def borde_derecho(vueltas):
    desde, hasta = 0, 1
    for _ in range(30):
        medio = (desde + hasta) / 2
        if se_escapa(medio, vueltas) == vueltas:
            desde = medio
        else:
            hasta = medio
    return desde
```

Con más paciencia, el borde retrocede: 0,33; 0,251; 0,25. Siempre se ve la mancha **más grande de lo que es**, porque a algunos no les ha dado tiempo a escaparse.

### Cuánto mide

De la mancha no se sabe el área exacta. Hay una suma infinita que la da, pero va tan despacio que no sirve. Lo que sí se puede es medirla tirando gotas. Escribe `area_del_mapa`, que recibe cuántas gotas, cuántas vueltas y la semilla. Cada gota cae al azar, primero entre −2 y 0,5 a lo ancho, y después entre −1,2 y 1,2 a lo alto. Devuelve **la parte de gotas que se queda, multiplicada por lo que mide el rectángulo**.

```python-nuevo
`.uniform()`: Un número al azar entre los dos que se le dan, con decimales.
```

```problema
clase: Combinarlo
casos: round(area_del_mapa(2000, 100, 1), 3) = 1.512; round(area_del_mapa(2000, 100, 2), 3) = 1.605; round(area_del_mapa(1000, 50, 3), 3) = 1.638; round(area_del_mapa(4, 1, 1), 3) = 6.0
pista: Este código cuenta las gotas que se quedan. ¿Qué parte son del total? ¿Y cuánto mide la hoja donde caen?
pista: El rectángulo mide 2,5 de ancho y 2,4 de alto. El área es `dentro / gotas * 2.5 * 2.4`.
```

```empieza
import random


def area_del_mapa(gotas, vueltas, semilla):
    azar = random.Random(semilla)
    dentro = 0
    for _ in range(gotas):
        c = complex(azar.uniform(-2, 0.5), azar.uniform(-1.2, 1.2))
        if se_escapa(c, vueltas) == vueltas:
            dentro = dentro + 1
    return dentro
```

```resuelto
import random


def area_del_mapa(gotas, vueltas, semilla):
    azar = random.Random(semilla)
    dentro = 0
    for _ in range(gotas):
        c = complex(azar.uniform(-2, 0.5), azar.uniform(-1.2, 1.2))
        if se_escapa(c, vueltas) == vueltas:
            dentro = dentro + 1
    return dentro / gotas * 2.5 * 2.4
```

El valor bueno es 1,5066, y se sabe así, contando puntos. Es el mismo método de las gotas de lluvia de la etapa 14, pero con una figura de la que no se sabe la respuesta.

### De una pieza o polvo

Con un `c` del corazón se quedan muchos comienzos. Con uno que esté bien fuera de la mancha, ninguno de los que se prueben. Escribe `cuantos_se_quedan`, que recibe `c`, el lado de una cuadrícula y las vueltas. La cuadrícula va de −2 a 2 a lo ancho y a lo alto, con `lado` puntos en cada dirección. Cada punto es **un comienzo**, y a todos se les suma el mismo `c`. Devuelve cuántos aguantan todas las vueltas.

```problema
clase: Combinarlo
casos: cuantos_se_quedan(0, 21, 50) = 81; cuantos_se_quedan(-1, 21, 50) = 39; cuantos_se_quedan(0.3+0.5j, 21, 50) = 31; cuantos_se_quedan(0.5, 21, 50) = 0; cuantos_se_quedan(-2, 21, 50) = 21; cuantos_se_quedan(0, 21, 1) = 317
pista: Este código prueba cada punto como número que se suma, y empezando en 0. Aquí es al revés.
pista: No puedes usar `se_escapa`, porque empieza siempre en 0. Haz tú las vueltas, con `z` empezando en el punto. Lo más claro es una función aparte que diga si uno aguanta, y otra que los cuente.
```

```empieza
def cuantos_se_quedan(c, lado, vueltas):
    cuantos = 0
    for fila in range(lado):
        for columna in range(lado):
            z = complex(-2 + 4 * columna / (lado - 1), -2 + 4 * fila / (lado - 1))
            if se_escapa(z, vueltas) == vueltas:
                cuantos = cuantos + 1
    return cuantos
```

```resuelto
def aguanta(z, c, vueltas):
    for _ in range(vueltas):
        if abs(z) > 2:
            return False
        z = z * z + c
    return True


def cuantos_se_quedan(c, lado, vueltas):
    cuantos = 0
    for fila in range(lado):
        for columna in range(lado):
            z = complex(-2 + 4 * columna / (lado - 1), -2 + 4 * fila / (lado - 1))
            if aguanta(z, c, vueltas):
                cuantos = cuantos + 1
    return cuantos
```

Con 0 es un círculo: se quedan los que están a 1 o menos. Con −2 se quedan 21, que son justo los de la raya del medio. Y con 0,5, que está fuera de la mancha, ninguno: es polvo, y entre los puntos de la cuadrícula no cae ni una mota.

### Mirar solo hacia los lados

A quien la escribió le pareció más fácil mirar solo cuánto va hacia la derecha o la izquierda. Si se escapa, tarde o temprano pasará también por ahí, ¿no? En los cuatro casos de abajo acierta.

```rompe
casos: se_escapa(1, 50) = 3; se_escapa(-1, 50) = 50; se_escapa(0.3+0.6j, 50) = 15; se_escapa(0.5, 50) = 5
rompe: 3j, 50
vale: abs(c) <= 4 and isinstance(vueltas, int) and 1 <= vueltas <= 200 | El número, a 4 o menos del centro, y entre 1 y 200 vueltas.
pista: Los casos se escapan hacia un lado. ¿Y si uno se escapa hacia otra parte?
pista: Prueba con uno que esté muy arriba y nada a la derecha.
```

```rota
def se_escapa(c, vueltas):
    z = 0
    for vuelta in range(vueltas):
        if abs(z.real) > 2:
            return vuelta
        z = z * z + c
    return vueltas
```

La mitad de las veces dice lo mismo, y casi todas las demás, una o dos vueltas más. Pintado, el mapa se reconoce, pero las franjas salen con picos donde tendrían que ser redondas. Es de esos fallos que no se ven en los números y saltan a la vista en el dibujo.
