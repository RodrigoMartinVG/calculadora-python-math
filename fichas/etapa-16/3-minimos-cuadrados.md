# Mínimos cuadrados
funcion: minimos_cuadrados
entradas: a = [[1, 0], [0, 1], [1, 1]], b = [2.1, 3.2, 5.0]
resumen: Encuentra la respuesta que mejor encaja con unas medidas que no cuadran entre sí.
aprendes: a sacar un número fiable de muchos que no lo son, y a saber qué quiere decir «lo mejor posible».
siguiente: Aquí la tabla podía ser cualquiera. En la próxima es siempre la misma, la de una recta, y entonces todo esto cabe en seis sumas. Es la cuenta más usada de toda la estadística.

## A mano

Pesas dos paquetes en una báscula de cocina. Uno da 2,1 kilos y el otro, 3,2. Para asegurarte, los pesas juntos: 5,0. Pero 2,1 y 3,2 son 5,3. **No cuadra.**

La báscula se equivoca un poco cada vez, y no sabes en cuál. ¿Cuánto pesa cada paquete?

- **Creerse las dos primeras.** 2,1 y 3,2. Entonces la tercera se ha equivocado en 0,3, ella sola.
- **Repartir la culpa.** Sobran 0,3 y hay tres medidas: 0,1 para cada una. El primero pesa 2,0; el segundo, 3,1; y juntos tendrían que haber dado 5,1, así que a la tercera le faltó 0,1.

La segunda es más creíble: tres fallos pequeños son más normales que uno grande y dos aciertos perfectos. Para decirlo con números, cada fallo se eleva **al cuadrado** y se suman:

| Si pesan | Fallos | Al cuadrado | Suman |
|---|---|---|---|
| 2,1 y 3,2 | 0 · 0 · 0,3 | 0 + 0 + 0,09 | 0,09 |
| 2,0 y 3,1 | 0,1 · 0,1 · 0,1 | 0,01 + 0,01 + 0,01 | **0,03** |

El cuadrado hace eso: un fallo el triple de grande cuenta nueve veces más. Y ninguna otra pareja de pesos baja de 0,03.

**Ahora tú.** Uno da 2, el otro da 3 y los dos juntos, 8. ¿Cuánto pesa cada uno?

```respuesta
Falta 1 por cada medida: **3 y 4** kilos. Juntos tendrían que haber dado 7, así que la tercera pesó 1 de más. Los cuadrados suman 3. Creyéndose las dos primeras sumarían 9.
```

```datos
[round(x, 9) for x in minimos_cuadrados([[1, 0], [0, 1], [1, 1]], [2.1, 3.2, 5.0])] == [2.0, 3.1] = True
round(0.3**2, 9) == 0.09 = True
round(3 * 0.1**2, 9) == 0.03 = True
[round(x, 9) for x in minimos_cuadrados([[1, 0], [0, 1], [1, 1]], [2, 3, 8])] == [3.0, 4.0] = True
1**2 + 1**2 + 1**2 = 3
(8 - 2 - 3) ** 2 = 9
```

## Predecir

Cada medida es una fila: cuántas veces entra en ella cada cosa que se busca. La tercera, con los dos paquetes, es `[1, 1]`. Hay más medidas que incógnitas, así que no se puede resolver como un sistema. La función lo convierte en uno que sí.

```partes
2: La tabla, mirada por columnas: una por incógnita
3-4: Cada columna por las demás, y por las medidas
5: Queda un sistema pequeño, y se resuelve
```

```predecir
pregunta: Pesas un solo paquete dos veces: 4 y 6. ¿Qué peso devuelve?
respuesta: 5
comprobar: da round(minimos_cuadrados([[1], [1]], [4, 6])[0])
si 4: Entonces la segunda se habría equivocado en 2, ella sola.
si 10: Esa es la suma de las dos. Es el mismo paquete.
pista: Repartir la culpa, a partes iguales.
explicacion: Es la media. La media de toda la vida es esto: el número que deja más pequeña la suma de los cuadrados.
```

```predecir
pregunta: Has hecho 100 medidas para saber 3 cosas. ¿Cuántas ecuaciones resuelve `resolver_estable`?
respuesta: 3
comprobar: da len(minimos_cuadrados([[1, i, i * i] for i in range(100)], [0] * 100))
si 100: Esas son las medidas. Mira qué tamaño tiene `juntas`.
si 300: Esos son los números de la tabla.
pista: `juntas` tiene una fila y una columna por cada columna de `a`.
explicacion: Una por incógnita. Da igual que haya cien medidas o un millón: todas se resumen en una tabla de 3 por 3.
```

```repaso
pregunta: Las filas son {a}: uno solo, el otro solo y los dos juntos. Las medidas dan {b}. ¿Cuánto pesa el primero?
comprobar: da round(minimos_cuadrados({a}, {b})[0])
con: [[1, 0], [0, 1], [1, 1]], [4, 5, 6]; [[1, 0], [0, 1], [1, 1]], [1, 2, 6]; [[1, 0], [0, 1], [1, 1]], [3, 4, 10]; [[1, 0], [0, 1], [1, 1]], [10, 20, 33]; [[1, 0], [0, 1], [1, 1]], [7, 2, 12]; [[1, 0], [0, 1], [1, 1]], [6, 1, 10]; [[1, 0], [0, 1], [1, 1]], [9, 9, 15]
pista: Suma las dos primeras y compáralas con la tercera. Lo que sobre o falte, entre tres.
explicacion: La diferencia se reparte entre las tres medidas: un tercio cada una.
```

## Ejecutar

Son solo cuatro pasos. Lo interesante está en los dos mandos: mueve los pesos e intenta que los cuadrados sumen menos que con los de la función.

```frases
2: {len(a)} medidas, para saber {len(a[0])} {"cosa" if len(a[0]) == 1 else "cosas"}. Se mira la tabla por columnas: en qué medidas entra cada una.
3: Cada columna se multiplica por todas. Sale una tabla de {len(columnas)} por {len(columnas)}.
4: Lo mismo con las medidas: cuánto suman las que llevan cada cosa.
5: Quedan {len(juntas)} ecuaciones y {len(juntas)} incógnitas. Eso ya se sabe resolver.
fin: Devuelve {valor}. Cualquier otra respuesta se equivoca más, contando los fallos al cuadrado.
```

```pregunta
2 si len(a) > len(a[0]) and abs(max(b)) > 0: Las medidas no cuadran entre sí. ¿Qué se hace con lo que sobra?
opciones: {["Se le quita a la mayor", "Se reparte entre todas", "Se descarta la última"]}
respuesta: {"Se reparte entre todas"}
comprobar: {"Se reparte entre todas" if all(abs(producto_escalar(fila, resolver_estable(fin["juntas"], fin["totales"])) - y) > 0.01 for fila, y in zip(fin["a"], fin["b"])) else "Otra cosa"}
acierto: Nadie sabe cuál se ha equivocado. Lo más justo es que todas cedan un poco.
fallo: Eso sería echarle la culpa a una sola, y no se sabe cuál ha sido. Así todas ceden un poco.
```

## Entender

**La respuesta es una sombra.** Vuelve a las dos pesadas del mismo paquete, 4 y 6. Juntas son un punto en un plano, el (4, 6). Si la báscula no fallara, las dos darían lo mismo: (3, 3), (5, 5)… Todos esos puntos forman una recta, y el tuyo no está en ella. Lo mejor que se puede hacer es ir al más cercano.

```dibujo
cerca
```

Al más cercano se llega **de pie**, a 90 grados. Es la sombra de la ficha anterior, y lo que queda de lado es lo que se equivocan las medidas. Por eso cuadrados, y no otra cosa: la distancia entre dos puntos es una suma de cuadrados.

**Y de ahí salen las ecuaciones.** Estar a 90 grados es tener un producto escalar de 0. Así que los fallos, multiplicados por cada columna, tienen que dar 0. Eso es una ecuación por columna, y es lo que se calcula en `juntas` y `totales`. Con los paquetes, los fallos son 0,1, 0,1 y −0,1. Por la primera columna, que es 1, 0 y 1: 0,1 + 0 − 0,1 = 0.

**De dónde sale.** Lo publicó Adrien-Marie Legendre en 1805, para calcular órbitas de cometas. Cuatro años después lo publicó Gauss, el que encontró Ceres, el asteroide perdido del principio de la etapa. Y dijo que él lo usaba desde mucho antes. A Legendre no le hizo ninguna gracia.

```lineas
1: Recibe la tabla, con una fila por medida, y lo que dio cada una.
2: La tabla de lado: la primera fila de `columnas` dice en qué medidas entra la primera incógnita.
3: Cada columna por cada columna. Sale una tabla cuadrada y pequeña.
4: Cada columna por las medidas.
5: El sistema se resuelve con la mayor arriba, como en la primera ficha de la etapa.
```

```datos
round(producto_escalar([0.1, 0.1, -0.1], [1, 0, 1]), 9) == 0 = True
round(producto_escalar([0.1, 0.1, -0.1], [0, 1, 1]), 9) == 0 = True
```

## Cambiar

No todas las medidas son igual de buenas: no es lo mismo una báscula de farmacia que una de cocina. Cambia `minimos_con_pesos` para que reciba, además, cuánto se fía uno de cada medida. Si una lleva un 3, cuenta como si la hubieras hecho **tres veces**. Si lleva un 0, como si no estuviera.

```cambiar
funcion: minimos_con_pesos
pista: Hacer tres veces una medida es sumar tres veces lo suyo en `juntas` y en `totales`. Los dos salen de `columnas`.
pista: Multiplica cada número de cada columna por el peso de su medida. Después, las líneas de siempre, con la tabla `a` sin tocar.
casos: [round(x, 3) for x in minimos_con_pesos([[1], [1]], [4, 6], [3, 1])] = [4.5]; [round(x, 3) for x in minimos_con_pesos([[1, 0], [0, 1], [1, 1]], [2.1, 3.2, 5.0], [1, 1, 1])] = [2.0, 3.1]; [round(x, 3) for x in minimos_con_pesos([[1], [1], [1]], [10, 12, 40], [1, 1, 0])] = [11.0]; [round(x, 3) for x in minimos_con_pesos([[1, 0], [0, 1], [1, 1]], [2, 3, 8], [1, 1, 4])] = [3.333, 4.333]
```

```inicio
def minimos_con_pesos(a, b, pesos):
    columnas = transpuesta(a)
    juntas = producto(columnas, a)
    totales = [producto_escalar(columna, b) for columna in columnas]
    return resolver_estable(juntas, totales)
```

```solucion
def minimos_con_pesos(a, b, pesos):
    columnas = [[x * p for x, p in zip(fila, pesos, strict=True)] for fila in transpuesta(a)]
    juntas = producto(columnas, a)
    totales = [producto_escalar(columna, b) for columna in columnas]
    return resolver_estable(juntas, totales)
```

En el último caso, la tercera medida cuenta cuatro veces más que las otras dos. Los dos paquetes suman 7,67, mucho más cerca de 8 que antes.

```datos
round(3.333 + 4.333, 2) == 7.67 = True
```

## Llevar al límite

```limite
minimos_cuadrados([[1, 0], [0, 1]], [3, 4]) = [3.0, 4.0] | Correcto. Tantas medidas como incógnitas: cuadra todo y no hay nada que repartir. Tampoco se entera uno de si alguna está mal.
minimos_cuadrados([[1, 1]], [2]) = ZeroDivisionError | Correcto. Dos paquetes y una sola pesada, los dos juntos. Hay infinitas respuestas, y se niega a dar una.
minimos_cuadrados([[1, 1], [1e-8, 0], [0, 1e-8]], [2, 1e-8, 1e-8]) = ZeroDivisionError | Falla. Aquí sí hay respuesta, y es 1 y 1. Al multiplicar las columnas, lo que las distingue se pierde.
minimos_cuadrados([[1, 1], [1, 1.0001], [1, 0.9999]], [2, 2.1, 1.9]) = [-998.0000061284312, 1000.0000061284311] | Falla. Con 1 y 1 saldría 2 cada vez: falla una décima. Para no fallar nada, da una respuesta absurda.
```

```arreglo
caso: minimos_cuadrados([[1, 1], [1e-8, 0], [0, 1e-8]], [2, 1e-8, 1e-8])
pista: Un 0,00000001 al cuadrado tiene dieciséis ceros. Sumado a un 1, desaparece. ¿Se puede evitar multiplicar la tabla por sí misma?
idea: Sacar antes las direcciones de las columnas, con `ortogonalizar`. Las medidas se miran desde esos ejes, que son los buenos, y queda un sistema igual de pequeño sin haber elevado nada al cuadrado.
prueba: minimos_con_sombras([[1, 1], [1e-8, 0], [0, 1e-8]], [2, 1e-8, 1e-8]) = [1.0, 1.0]; [round(x, 6) for x in minimos_con_sombras([[1, 0], [0, 1], [1, 1]], [2.1, 3.2, 5.0])] = [2.0, 3.1]; minimos_con_sombras([[1, 1]], [2]) = ValueError
cuesta: Más o menos el doble de cuentas. Y si una columna sobra, o es diminuta, avisa y no contesta.
```

```arreglado
minimos_con_sombras
```

```arreglo
caso: minimos_cuadrados([[1, 1], [1, 1.0001], [1, 0.9999]], [2, 2.1, 1.9])
pista: La culpa no es del redondeo: −998 y 1000 fallan menos que 1 y 1. Pero nadie se las cree. ¿Cómo se le dice eso?
idea: Ponerle un freno. Se añaden unas medidas de mentira que dicen «cada número, más bien cerca de 0», con poca fuerza. Entre dos respuestas casi igual de buenas, gana la pequeña.
prueba: [round(x, 3) for x in minimos_con_freno([[1, 1], [1, 1.0001], [1, 0.9999]], [2, 2.1, 1.9], 0.1)] = [0.997, 0.999]; [round(x, 3) for x in minimos_con_freno([[1, 0], [0, 1], [1, 1]], [2.1, 3.2, 5.0], 0)] = [2.0, 3.1]
cuesta: Hay que elegir cuánto frenar, y la respuesta siempre sale un pelín más pequeña de lo que debería.
```

```arreglado
minimos_con_freno
```

**Ya sabes** convertir muchas medidas malas en una respuesta buena, y que «la que menos falla» no siempre es «la que te crees».

**Hoy** tu teléfono oye más satélites de los que necesita, y todos se equivocan un poco. Tu posición en el mapa es la que mejor encaja con todos.

## Variantes

Las dos buscan la misma respuesta sin resolver ningún sistema: prueban una, miran cuánto falla y la mejoran. Parece peor idea. Es como aprenden las redes neuronales.

### A tientas

Empieza en 0 y mueve un número cada vez, un paso hacia cada lado. Si mejora, se queda. Cuando nada mejora, hace el paso la mitad de grande.

```variante
funcion: minimos_tanteando
tipo: Punto de partida
mide: respuestas probadas = 5; respuestas probadas = 12
datos: [[1], [1]], [4, 6]; [[1, 0], [0, 1], [1, 1]], [2, 3, 8]; [[1, 0], [0, 1], [1, 1]], [2.1, 3.2, 5.0]
iguales: len(a) == len(b) and escalonar(a)[1] == len(a[0]) <= 2
compara: all(abs(x - y) < 0.001 * (1 + abs(x)) for x, y in zip(una, otra))
```

```predecir
pregunta: El paso empieza en 1 y se para al bajar de una diezmillonésima. Si no encuentra nada mejor en ningún sitio, ¿cuántas veces lo parte por la mitad?
respuesta: 24
comprobar: veces 15 minimos_tanteando([[1]], [0])
si 23: Casi: después de 23 todavía queda un poco por encima.
si 10000000: Eso sería restar siempre lo mismo. Partir por la mitad va mucho más deprisa.
pista: Diez mitades son dividir entre 1024, más o menos mil. ¿Cuántas hacen falta para diez millones?
explicacion: Veinte mitades son un millón, y cuatro más, dieciséis millones. Es la búsqueda binaria de siempre.
```

No hace falta saber nada del problema: solo cuánto falla cada respuesta. Sirve igual si en lugar de paquetes son los mandos de una máquina. Pero prueba cientos de respuestas para dos números, y con más incógnitas se dispara: con cuarenta ya hay que esperar un buen rato.

### Cuesta abajo

En lugar de probar, mira hacia dónde baja. Si las medidas que llevan el primer paquete se quedan cortas, hay que subirlo, y cuanto más cortas, más. Mueve todos los números a la vez, un poco, y repite.

```variante
funcion: minimos_bajando
llama: minimos_bajando(a, b, 2000)
tipo: Otra idea
mide: respuestas probadas = 5; respuestas probadas = 8
datos: [[1], [1]], [4, 6]; [[1, 0], [0, 1], [1, 1]], [2, 3, 8]; [[1, 0], [0, 1], [1, 1]], [2.1, 3.2, 5.0]
iguales: len(a) == len(b) and escalonar(a)[1] == len(a[0]) <= 2
compara: all(abs(x - y) < 0.01 * (1 + abs(x)) for x, y in zip(una, otra))
```

```predecir
pregunta: Un paquete pesado tres veces: 2, 4 y 12. Empieza en 0. ¿Dónde está después de una sola vuelta?
respuesta: 6
comprobar: da round(minimos_bajando([[1], [1], [1]], [2, 4, 12], 1)[0])
si 18: Eso es lo que falta en total. Después se multiplica por `paso`.
si 0: Ahí empieza. Falta moverlo una vez.
pista: Con 0 faltan 2, 4 y 12. El paso es 1 entre 3.
explicacion: 18 entre 3. Con una sola incógnita llega de un salto: la cuesta apunta justo al fondo. Con dos ya tiene que ir girando.
```

Con los paquetes, en 30 vueltas ya está en 2,0 y 3,1. Cada vuelta solo multiplica la tabla por una lista, así que caben miles de incógnitas. Cuántas vueltas hacen falta es otra cosa: si una columna tiene números de 80 y otra de 1, pueden no bastar cien mil. Por eso antes se ponen todas en la misma escala. Un modelo de lenguaje se ajusta así, cuesta abajo, con miles de millones de números a la vez.

```datos
[round(x, 1) for x in minimos_bajando([[1, 0], [0, 1], [1, 1]], [2.1, 3.2, 5.0], 30)] == [2.0, 3.1] = True
```

### Cuál usar

| Si… | Usa |
|---|---|
| Hay unas pocas incógnitas y son distintas de verdad | `minimos_cuadrados` |
| Dos columnas se parecen, pero los datos son buenos | `minimos_con_sombras`, un arreglo de «Llevar al límite» |
| Salen números enormes que nadie se cree | `minimos_con_freno`, el otro |
| Solo sabes cuánto falla cada respuesta | `minimos_tanteando` |
| Hay miles de incógnitas, y las columnas están en la misma escala | `minimos_bajando` |
| Es para un programa de verdad | `np.linalg.lstsq`. Es lo que sigue, «En la práctica» |

## En la práctica

### Lo que se usa

`np.linalg.lstsq`, que ya salió en la etapa 9:

```python
import numpy as np

print(np.linalg.lstsq([[1, 0], [0, 1], [1, 1]], [2.1, 3.2, 5.0])[0].round(2))
```

```salida
[2.  3.1]
```

Eso vale cuando cada incógnita solo se multiplica y se suma. Si la fórmula es más complicada, `scipy` la ajusta igual, bajando la cuesta. Un café que se enfría, en una cocina en la que **nadie midió la temperatura**:

```python
import numpy as np
from scipy.optimize import curve_fit


def cafe(minuto, cocina, ritmo):
    return cocina + (90 - cocina) * np.exp(-ritmo * minuto)


minutos = [0, 5, 10, 20, 40]
grados = [90, 62, 46, 29, 21]
numeros, _ = curve_fit(cafe, minutos, grados, p0=[15, 0.1])
print(numeros.round(2))
```

```salida
[19.66  0.1 ]
```

```python-nuevo
`np.exp()`: Como `math.exp()`, pero con una lista entera de una vez.
`from scipy.optimize import curve_fit`: Busca los números que mejor encajan en una fórmula tuya. Recibe la función, los datos y por dónde empezar (`p0`). En la función, lo que se sabe va primero, y los números que se buscan, detrás. Devuelve esos números y cuánto fiarse de ellos.
```

La cocina estaba a unos 20 grados. Sale del café.

### Qué hace distinto

`lstsq` no multiplica la tabla por sí misma: la parte en direcciones, como `minimos_con_sombras`, con un método todavía más cuidadoso. Y si hay infinitas respuestas no se para: da la más pequeña.

### Cuánto se gana

```ventaja
pregunta: Con 10 000 medidas y 3 incógnitas, ¿cuánto más rápida será `np.linalg.lstsq`?
una: [round(x, 6) for x in minimos_cuadrados(a, b)]
otra: np.linalg.lstsq(a, b)[0].round(6).tolist()
margen: 0.00001
crece: medidas
con: 10, 100, 1000, 10000
hasta: 20000
importa: import random
importa: import numpy as np
prepara: random.seed(1)
prepara: a = [[1, random.uniform(0, 9), random.uniform(0, 9)] for _ in range(n)]
prepara: b = [3 + 2 * f[1] - f[2] + random.uniform(-1, 1) for f in a]
da: 1 a 50
al crecer: se detiene
explicacion: Muy poco. Las dos miran cada medida unas pocas veces, y casi todo el tiempo de NumPy se va en pasar tu lista a una tabla suya. Si los datos ya están en una tabla de NumPy, gana por decenas.
```

### Qué límites quita

```destinos
minimos_cuadrados([[1, 1], [1e-8, 0], [0, 1e-8]], [2, 1e-8, 1e-8]) = ZeroDivisionError → np.linalg.lstsq([[1, 1], [1e-8, 0], [0, 1e-8]], [2, 1e-8, 1e-8])[0].round(6).tolist() = [1.0, 1.0] | Desaparece | No eleva nada al cuadrado, y lo pequeño no se pierde.
minimos_cuadrados([[1, 1], [1, 1.0001], [1, 0.9999]], [2, 2.1, 1.9]) = [-998.0000061284312, 1000.0000061284311] → np.linalg.lstsq([[1, 1], [1, 1.0001], [1, 0.9999]], [2, 2.1, 1.9])[0].round(3).tolist() = [-998.0, 1000.0] | Sigue | Es la que menos falla, y eso es lo que se le ha pedido. Creérsela o no es cosa tuya.
```

### Una costumbre: guardar unos datos para el final

Con más números que ajustar, los cuadrados de los fallos nunca suman más. Con tantos como medidas, no falla nada. ¿Es mejor? Hay una manera de saberlo: guardar la mitad de las medidas, ajustar con la otra mitad y ver cuánto falla **en las que no ha visto**.

```python
import random


def peor_fallo(a, b, x):
    return max(abs(producto_escalar(fila, x) - y) for fila, y in zip(a, b, strict=True))


random.seed(1)
tiempos = [random.uniform(0, 2) for _ in range(20)]
medidas = [3 + 2 * t + random.uniform(-1, 1) for t in tiempos]
for cuantos in [1, 2, 4, 8]:
    a = [[t**j for j in range(cuantos)] for t in tiempos]
    x = minimos_cuadrados(a[:10], medidas[:10])
    vistas = peor_fallo(a[:10], medidas[:10], x)
    nuevas = peor_fallo(a[10:], medidas[10:], x)
    print(f"{cuantos} números: {vistas:4.1f} {nuevas:5.1f}")
```

```salida
1 números:  2.4   2.3
2 números:  1.0   1.0
4 números:  1.0   1.1
8 números:  0.6  20.3
```

```python-nuevo
`random.seed()`: Fija la semilla de todo `random`. Con la misma, salen siempre los mismos números.
`random.uniform()`: Un decimal al azar entre dos números, con todos igual de probables.
```

Con dos, una recta, falla lo mismo en unas que en otras: ha aprendido cómo va la cosa. Con ocho falla menos en las que vio y muchísimo más en las nuevas: se ha aprendido de memoria los fallos de la báscula. En aprendizaje automático esto se hace siempre, con todo.

### Cuándo escribir la tuya

Cuando las medidas no caben en la memoria. `juntas` y `totales` son sumas, así que se pueden ir haciendo medida a medida, sin guardar ninguna. Al final queda una tabla pequeña, y se resuelve.

## Resolver

Cuatro problemas, de menos a más, y al final una función con un fallo, para romperla. No hacen falta para seguir.

### Cuánto pedir por un piso

En tu calle se han vendido unos pisos. De cada uno sabes los metros, los baños y por cuántos miles de euros. Escribe `precio_de_un_piso`, que recibe esa lista y los metros y los baños de otro, y devuelve cuánto debería costar. Cuenta con que hay **un precio fijo**, otro por metro y otro por baño.

```problema
clase: Usarlo
casos: round(precio_de_un_piso([(50, 1, 152), (70, 1, 201), (80, 2, 238), (100, 2, 287), (60, 2, 190)], 90, 2), 1) = 262.6; round(precio_de_un_piso([(50, 1, 152), (70, 1, 201), (80, 2, 238), (100, 2, 287), (60, 2, 190)], 50, 1), 1) = 152.2; round(precio_de_un_piso([(40, 1, 110), (60, 1, 150), (60, 2, 160), (90, 3, 230)], 80, 2), 1) = 200.0; round(precio_de_un_piso([(40, 1, 110), (60, 1, 150), (60, 2, 160), (90, 3, 230)], 0, 0), 1) = 20.0
pista: Este código solo cuenta con el precio por metro. ¿Qué tres números se buscan? Cada piso vendido es una medida.
pista: La fila de un piso es `[1, metros, banos]`: el 1 es del precio fijo, que entra una vez en todos. Con los tres números, el piso nuevo es otro producto escalar.
```

```empieza
def precio_de_un_piso(vendidos, metros, banos):
    a = [[m] for m, _, _ in vendidos]
    por_metro = minimos_cuadrados(a, [precio for _, _, precio in vendidos])[0]
    return por_metro * metros
```

```resuelto
def precio_de_un_piso(vendidos, metros, banos):
    a = [[1, m, b] for m, b, _ in vendidos]
    numeros = minimos_cuadrados(a, [precio for _, _, precio in vendidos])
    return producto_escalar([1, metros, banos], numeros)
```

La columna de unos es un truco que sale siempre: así se mete algo que no depende de nada. En el último caso, un piso de 0 metros y 0 baños cuesta 20 000 euros. No existe, pero el número dice algo: lo que se paga solo por la dirección.

### La medida que no cuadra

Alguien apuntó mal una de las medidas, o se le movió la regla. Escribe `la_mas_rara`, que recibe la tabla y las medidas, y devuelve la posición de la que más se aparta de lo que tendría que haber salido.

```problema
clase: Darle la vuelta
casos: la_mas_rara([[1], [1], [1], [1]], [7, 8, 30, 9]) = 2; la_mas_rara([[1, 0], [1, 1], [1, 2], [1, 3], [1, 4], [1, 5], [1, 6]], [10, 10, 10, 10, 10, 10, 4]) = 6; la_mas_rara([[1, 0], [1, 1], [1, 2], [1, 3], [1, 4], [1, 5], [1, 6]], [2, 4, 1, 8, 10, 12, 14]) = 2; la_mas_rara([[1, 0], [1, 1], [1, 2], [1, 3], [1, 4], [1, 5], [1, 6]], [20, 18, 16, 14, 12, 10, 0]) = 6; la_mas_rara([[1, 0], [1, 1], [1, 2], [1, 3], [1, 4], [1, 5], [1, 6]], [3, 5, 7, 15, 11, 13, 15]) = 3
pista: Este código busca la mayor. Una medida pequeña también puede ser la rara. ¿Con qué hay que compararla?
pista: Con lo que sale al poner la respuesta en su fila. Haz la lista de los fallos, sin signo, y busca dónde está el mayor.
```

```empieza
def la_mas_rara(a, b):
    return b.index(max(b))
```

```resuelto
def la_mas_rara(a, b):
    x = minimos_cuadrados(a, b)
    fallos = [abs(producto_escalar(fila, x) - y) for fila, y in zip(a, b, strict=True)]
    return fallos.index(max(fallos))
```

Lo normal es quitarla y volver a ajustar. Con cuidado: la medida rara ya ha tirado de la respuesta hacia ella, y a veces hace que parezca rara otra. Y no toda medida rara es un error. Alguna ha sido un descubrimiento.

### A qué hora hizo más calor

Alguien ha mirado el termómetro unas cuantas veces a lo largo del día. Escribe `hora_de_mas_calor`, que recibe una lista de parejas, hora y grados, y devuelve a qué hora hizo más calor, **aunque nadie mirase entonces**. Cuenta con que la temperatura sube y baja como una parábola.

```problema
clase: Darle la vuelta
casos: round(hora_de_mas_calor([(8, 14), (11, 22), (14, 27), (17, 26), (20, 19)]), 2) = 14.82; round(hora_de_mas_calor([(0, 0), (1, 1), (2, 0)]), 2) = 1.0; round(hora_de_mas_calor([(10, 18), (12, 23), (13, 26), (14, 25), (16, 26), (18, 22)]), 2) = 14.71; round(hora_de_mas_calor([(9, 5), (12, 11), (15, 13), (18, 10)]), 2) = 14.63
pista: Este código contesta con la hora de la medida más alta. Ajusta primero la parábola: `c0 + c1 * h + c2 * h**2`. ¿Cuál es la fila de cada medida?
pista: La fila es `[1, h, h * h]`. La parábola está arriba del todo donde deja de subir: cuando `c1 + 2 * c2 * h` es 0.
```

```empieza
def hora_de_mas_calor(medidas):
    return max(medidas, key=lambda medida: medida[1])[0]
```

```resuelto
def hora_de_mas_calor(medidas):
    a = [[1, h, h * h] for h, _ in medidas]
    _, c1, c2 = minimos_cuadrados(a, [grados for _, grados in medidas])
    return -c1 / (2 * c2)
```

Una parábola, y se ha ajustado con la misma función. Lo que tiene que ser simple no es la curva, sino cómo entran en ella los números que buscas: cada uno, multiplicado por algo que ya sabes. Aquí las 14,82 son casi las tres menos diez.

### Un torneo a medias

En un torneo no han jugado todos contra todos, y a unos les han tocado rivales más fáciles. Escribe `fuerza_de_cada_uno`, que recibe cuántos equipos hay y los partidos jugados: quién, contra quién y por cuántos puntos ganó el primero. Devuelve una fuerza para cada uno, de manera que **la diferencia entre dos sea el resultado de su partido**, lo mejor posible. Las fuerzas tienen que sumar 0, y todos están unidos por algún partido, aunque sea a través de otros.

```problema
clase: Combinarlo
casos: [round(x, 2) for x in fuerza_de_cada_uno(2, [(0, 1, 4)])] = [2.0, -2.0]; [round(x, 2) for x in fuerza_de_cada_uno(3, [(0, 1, 2), (1, 2, 3), (0, 2, 8)])] = [3.33, 0.33, -3.67]; [round(x, 2) for x in fuerza_de_cada_uno(3, [(0, 1, 3), (1, 2, 1)])] = [2.33, -0.67, -1.67]; fuerza_de_cada_uno(4, [(0, 1, 5), (1, 2, -3), (2, 3, 4), (0, 3, 2)]) = [1.75, -2.25, 1.75, -1.25]
pista: Este código suma lo que ha ganado y perdido cada uno, sin mirar contra quién. ¿Qué fila es «el 0 le ganó al 2 por 8»?
pista: Un 1 en el que se nombra primero y un −1 en el otro, con 8 de medida. Falta una condición, o habría infinitas respuestas: una fila de unos, con un 0.
```

```empieza
def fuerza_de_cada_uno(equipos, partidos):
    fuerzas = [0] * equipos
    for uno, otro, puntos in partidos:
        fuerzas[uno] += puntos
        fuerzas[otro] -= puntos
    return fuerzas
```

```resuelto
def fuerza_de_cada_uno(equipos, partidos):
    a, b = [[1] * equipos], [0]
    for uno, otro, puntos in partidos:
        fila = [0] * equipos
        fila[uno], fila[otro] = 1, -1
        a.append(fila)
        b.append(puntos)
    return minimos_cuadrados(a, b)
```

Así se hacen muchas clasificaciones deportivas cuando no da tiempo a una liga entera. En el último caso, el equipo 0 y el 2 no han jugado entre sí, y salen con la misma fuerza: si jugaran, lo más probable sería un empate.

### La versión corta

Resuelve los tres casos de quien la escribió. Y además es más corta.

```rompe
casos: minimos_cuadrados([[1, 0], [0, 1], [1, 1]], [2, 3, 5]) = [2.0, 3.0]; minimos_cuadrados([[1], [1], [1]], [7, 7, 7]) = [7.0]; minimos_cuadrados([[1, 1], [1, 2], [1, 3]], [3, 5, 7]) = [1.0, 2.0]
rompe: [[1], [1]], [4, 6]
vale: len(a) == len(b) >= len(a[0]) and all(len(fila) == len(a[0]) for fila in a) | Tiene que haber una medida por fila, y al menos tantas como incógnitas.
pista: En los tres casos, ¿sobra algo?
pista: Las medidas cuadran siempre, todas con todas. Prueba con dos pesadas de lo mismo que no den igual.
```

```rota
def minimos_cuadrados(a, b):
    n = len(a[0])
    return resolver_estable(a[:n], b[:n])
```

Se cree las primeras medidas y tira las demás. Con datos perfectos da igual, y los datos de prueba que uno se inventa suelen ser perfectos. Los de verdad, nunca: si una función va a recibir medidas, pruébala con alguna que no cuadre.
