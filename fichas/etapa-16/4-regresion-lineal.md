# Regresión lineal
funcion: ajustar_recta
entradas: x = [1, 2, 3, 4, 5], y = [4, 5, 9, 10, 12]
columnas: a, b, juntas, solas
resumen: Encuentra la recta que mejor pasa entre unos puntos.
aprendes: a sacar de unos datos cuánto cambia una cosa cuando cambia otra, y a desconfiar de la recta que sale.
siguiente: Hasta aquí, las tablas eran preguntas: se buscaba lo que había dentro. En la próxima, una tabla es una máquina: entra una lista, sale otra, y se le vuelve a dar. Al cabo de un rato solo se nota una cosa.

## A mano

Un ascensor tarda en abrir y cerrar las puertas, y además tarda en cada piso. Quieres saber cuánto es cada cosa, y solo tienes un reloj. Haces cinco viajes:

| Pisos | 1 | 2 | 3 | 4 | 5 |
|---|---|---|---|---|---|
| Segundos | 4 | 5 | 9 | 10 | 12 |

Si fuera exacto, los puntos estarían en una recta. Casi lo están. Busca la que mejor pasa entre ellos: que los cuadrados sumen lo menos posible.

```dibujo
recta
```

Y ahora, con números:

1. **El centro.** De media, 3 pisos y 8 segundos. La mejor recta siempre pasa por ahí.
2. **Cuánto se aparta cada viaje del centro.** El primero, −2 pisos y −4 segundos. El último, +2 y +4.
3. **Si se apartan a la vez.** Se multiplican: 8, 3, 0, 2 y 8. En total, **21**.
4. **Cuánto se apartan los pisos.** Al cuadrado: 4, 1, 0, 1 y 4. En total, **10**.
5. **La cuesta** es 21 entre 10: **2,1 segundos por piso**. Y como en 3 pisos son 8, en 0 pisos son 8 − 3 × 2,1 = **1,7**: las puertas.

Nadie ha medido las puertas solas. Salen de los viajes.

**Ahora tú.** Con 1, 2 y 3 pisos, otro ascensor tarda 3, 6 y 6 segundos. ¿Cuánto por piso, y cuánto las puertas?

```respuesta
El centro son 2 pisos y 5 segundos. Se apartan −1, 0 y 1 pisos, y −2, 1 y 1 segundos. Multiplicados suman 3, y los cuadrados de los pisos, 2. Son **1,5 segundos por piso**, y las puertas, 5 − 2 × 1,5 = **2**.
```

```datos
-2 * -4 + -1 * -3 + 0 * 1 + 1 * 2 + 2 * 4 = 21
[round(v, 9) for v in ajustar_recta([1, 2, 3, 4, 5], [4, 5, 9, 10, 12])] == [1.7, 2.1] = True
ajustar_recta([1, 2, 3], [3, 6, 6]) == (2, 1.5) = True
-1 * -2 + 0 * 1 + 1 * 1 = 3
```

## Predecir

Son las cuentas de «A mano», en el mismo orden. Devuelve dos números: dónde empieza la recta, con `x` igual a 0, y cuánto sube por cada paso.

```partes
2-3: El centro de todos los puntos
4-7: Cuánto se aparta cada uno, y si lo hace a la vez en los dos sentidos
8-9: La cuesta, y dónde empieza
```

```predecir
pregunta: Los puntos (1, 5), (2, 7) y (3, 9) están justo en una recta. ¿Cuál es el primer número que devuelve?
respuesta: 3
comprobar: da round(ajustar_recta([1, 2, 3], [5, 7, 9])[0])
si 2: Eso es lo que sube en cada paso, el segundo número.
si 5: Eso vale en el 1. ¿Y un paso antes?
pista: Sube de 2 en 2. ¿Cuánto valdría en el 0?
explicacion: 9, 7, 5… y 3. La recta se alarga hacia atrás, aunque ahí no haya ningún dato.
```

```predecir
pregunta: En cinco viajes de 1, 2, 3, 4 y 5 pisos, siempre tarda 8 segundos. ¿Cuánto sube la recta por piso?
respuesta: 0
comprobar: da round(ajustar_recta([1, 2, 3, 4, 5], [8, 8, 8, 8, 8])[1])
si 8: Ahí está la recta. Pero ¿sube?
si 1: Un piso más no cambia nada.
pista: ¿Cuánto se aparta cada viaje de los 8 segundos?
explicacion: Ninguno se aparta, así que todos los productos dan 0. Los pisos no tienen nada que ver con lo que tarda.
```

```repaso
pregunta: Los datos son {x} y {y}. ¿Cuánto sube la recta por cada paso?
comprobar: da round(ajustar_recta({x}, {y})[1])
con: [0, 2, 4], [1, 9, 17]; [1, 2, 3], [2, 9, 12]; [10, 20, 30], [5, 75, 85]; [0, 1, 2], [3, 10, 19]; [2, 4, 6], [1, 5, 13]; [1, 2, 3], [4, 7, 10]; [3, 4, 5], [1, 8, 13]
pista: Con tres puntos igual de separados, el del medio no inclina la recta: solo la sube o la baja.
explicacion: Lo que va del primero al último, entre los pasos que hay. El del medio está en el centro, y se multiplica por 0.
```

## Ejecutar

Mira cada viaje desde el centro. Si está a la vez por encima y a la derecha, o a la vez por debajo y a la izquierda, tira de la recta hacia arriba. Al terminar, mueve un viaje: primero el del medio, y luego el último.

```frases
2: La media de las `x`: la mitad del camino.
3: {round(media_x, 4)}. Y la media de las `y`.
4: El centro está en {round(media_x, 4)} y {round(media_y, 4)}. Las dos sumas empiezan en 0.
5 si veces[5] > len(x): Ya están todos.
5 si veces[5] == 1: Se mira cada dato desde el centro. Son {len(x)}.
5: A por el siguiente.
6: El dato ({a}, {b}) está a {round(a - media_x, 4)} de lado y a {round(b - media_y, 4)} de alto. Se multiplican: {round((a - media_x) * (b - media_y), 4)}.
7: Va por {round(juntas, 4)}. Aparte, lo que se aparta de lado, al cuadrado: {round((a - media_x) ** 2, 4)}.
8: {round(juntas, 4)} entre {round(solas, 4)}: cuánto sube por cada paso.
9: Sube {round(sube, 4)}. Desde el centro, se baja por la recta hasta el 0.
fin: Devuelve {valor}. Empieza en {round(valor[0], 2)} y sube {round(valor[1], 2)} por cada paso.
```

```pregunta
6 si veces[6] == (len(x) + 1) // 2 and len(x) > 2: El dato ({a}, {b}) está a {round(a - media_x, 2)} de lado y a {round(b - media_y, 2)} de alto. ¿Qué le hace a la cuesta?
opciones: {["La inclina hacia arriba", "La inclina hacia abajo", "No la inclina"]}
respuesta: {["No la inclina", "La inclina hacia arriba", "La inclina hacia abajo"][((a - media_x) * (b - media_y) > 0) - ((a - media_x) * (b - media_y) < 0)]}
comprobar: {[["No la inclina", "La inclina hacia arriba", "La inclina hacia abajo"][(d > 1e-9) - (d < -1e-9)] for d in [juntas - sum((p - media_x) * (q - media_y) for p, q in zip(inicio["x"][: x.index(a)], inicio["y"]))]][0]}
acierto: {"Está justo en el medio: si se mueve, la recta entera sube o baja, pero sigue igual de inclinada." if a == media_x else "El signo sale de multiplicar lo que se aparta de lado por lo que se aparta de alto."}
fallo: {"Está justo en el medio. Si se mueve, la recta entera sube o baja, pero sigue igual de inclinada." if a == media_x else "Multiplica lo que se aparta de lado por lo que se aparta de alto: el signo lo dice."}
```

## Entender

**Por qué se multiplica.** Si dos cosas suben a la vez, los datos están arriba a la derecha o abajo a la izquierda del centro. En los dos casos el producto es positivo. Si una sube cuando la otra baja, es negativo. Y si no tienen nada que ver, unos quitan lo que ponen los otros, y la suma se queda cerca de 0.

**Por qué los de las puntas mandan tanto.** Un dato lejos del centro se multiplica por más. El del medio no cuenta nada para la cuesta; el de la punta, muchísimo. Es una palanca: con el mismo empujón, cuanto más lejos del apoyo, más se mueve.

**Es la ficha anterior.** Cada viaje es una medida con dos incógnitas: las puertas cuentan una vez, y lo de cada piso, tantas como pisos. Las filas serían `[1, 1]`, `[1, 2]`, `[1, 3]`… Como la tabla siempre es así, las dos ecuaciones se resuelven una sola vez, con letras, y queda esto.

**Por qué se llama regresión.** En 1886, Francis Galton comparó la altura de padres e hijos. Los hijos de padres muy altos eran altos, pero no tanto: volvían un poco hacia la media. Lo llamó «regresión hacia la mediocridad». La palabra se quedó, aunque casi nunca se usa ya para eso.

```lineas
1: Recibe las dos listas. El primero de una va con el primero de la otra.
2: La media de lo que se sabe: los pisos.
3: La media de lo que se mide: los segundos.
4: Dos sumas, las dos desde 0.
5: Cada pareja.
6: Lo que se aparta del centro de lado, por lo que se aparta de alto.
7: Lo que se aparta de lado, por sí mismo.
8: De lo que se mueven de lado, cuánto acompañan de alto.
9: La recta pasa por el centro. Desde ahí se vuelve hasta el 0.
```

## Cambiar

A veces se sabe que la recta **empieza en 0**: cero kilos de patatas cuestan cero euros. Entonces solo falta la cuesta, y no hay que pasar por el centro, sino por el cero. Cambia `cuesta_desde_cero` para que la busque así, y devuelva solo ese número.

```cambiar
funcion: cuesta_desde_cero
pista: Ahora todo se mira desde el cero. ¿Cuánto se aparta del cero cada dato?
pista: Se aparta `a` de lado y `b` de alto. Las medias no hacen falta.
casos: cuesta_desde_cero([1, 2, 3], [2, 4, 6]) = 2.0; cuesta_desde_cero([2, 4], [3, 5]) = 1.3; round(cuesta_desde_cero([1, 2, 3, 4, 5], [4, 5, 9, 10, 12]), 3) = 2.564; cuesta_desde_cero([-1, 1], [3, 5]) = 1.0; round(cuesta_desde_cero([1, 2, 3], [4, 5, 6]), 3) = 2.286
```

```inicio
def cuesta_desde_cero(x, y):
    media_x = sum(x) / len(x)
    media_y = sum(y) / len(y)
    juntas = solas = 0
    for a, b in zip(x, y, strict=True):
        juntas += (a - media_x) * (b - media_y)
        solas += (a - media_x) ** 2
    return juntas / solas
```

```solucion
def cuesta_desde_cero(x, y):
    juntas = solas = 0
    for a, b in zip(x, y, strict=True):
        juntas += a * b
        solas += a**2
    return juntas / solas
```

Con el ascensor sale 2,56 por piso, y no 2,1: al no dejarle puertas, las reparte entre los pisos. Obligar a la recta a pasar por el 0 es una decisión. Si no estás seguro, no la obligues.

## Llevar al límite

```limite
ajustar_recta([1, 2], [4, 6]) = (2.0, 2.0) | Correcto. Por dos puntos siempre pasa una recta. No se equivoca en nada, y eso no dice nada bueno de ella: falta un tercero que la contradiga.
ajustar_recta([3, 3, 3], [4, 5, 9]) = ZeroDivisionError | Correcto. Tres viajes del mismo piso. De ahí no se puede saber cuánto tarda cada uno.
ajustar_recta([1, 2, 3, 4, 5, 6, 7, 8], [4, 6, 7, 10, 13, 14, 16, 190]) = (-41.21428571428571, 16.38095238095238) | Falla. En el último viaje alguien escribió 190 en lugar de 19. Ahora cada piso son 16 segundos, y las puertas, menos 41.
ajustar_recta([0, 1, 2, 3, 4], [1, 2, 4, 8, 16]) = (-1.0, 3.6) | Falla. Son bacterias que se doblan cada hora. Dice que al empezar había menos que ninguna.
```

```arreglo
caso: ajustar_recta([1, 2, 3, 4, 5, 6, 7, 8], [4, 6, 7, 10, 13, 14, 16, 190])
pista: La media se va detrás del dato que grita. ¿Qué número del medio no se mueve por uno que esté lejos?
idea: La mediana. Por cada pareja de viajes pasa una recta, con su cuesta. Se calculan todas y se toma **la del medio**. Un solo dato malo estropea unas pocas parejas, y quedan en las puntas de la lista.
prueba: recta_por_medianas([1, 2, 3, 4, 5, 6, 7, 8], [4, 6, 7, 10, 13, 14, 16, 190]) = (1.5, 2.25); recta_por_medianas([1, 2, 3], [5, 7, 9]) = (3.0, 2.0)
cuesta: Mirar todas las parejas: con mil datos, medio millón. A cambio, aguanta hasta que casi uno de cada tres sea mentira.
```

```arreglado
recta_por_medianas
```

```arreglo
caso: ajustar_recta([0, 1, 2, 3, 4], [1, 2, 4, 8, 16])
pista: No sube siempre lo mismo: se multiplica siempre por lo mismo. ¿Qué convierte multiplicar en sumar?
idea: El logaritmo. Los logaritmos de 1, 2, 4, 8 y 16 suben siempre igual, así que están en una recta. Se busca ahí, y al final se deshace.
prueba: [round(v, 6) for v in ajustar_crecimiento([0, 1, 2, 3, 4], [1, 2, 4, 8, 16])] = [1.0, 2.0]; [round(v, 6) for v in ajustar_crecimiento([0, 1, 2], [5, 15, 45])] = [5.0, 3.0]
cuesta: No vale con ceros ni con negativos, que no tienen logaritmo. Y da la misma importancia a fallar en 1 de 10 que en 100 de 1000.
```

```arreglado
ajustar_crecimiento
```

Empieza con 1 bacteria y se multiplica por 2 cada hora. Ahora sí.

**Ya sabes** sacar una recta de unos datos, y que un solo dato malo, si está en la punta, se la lleva entera.

**Hoy** la «línea de tendencia» de cualquier hoja de cálculo es esta función. Y casi todas las noticias que empiezan por «un estudio dice que cada año de más…» tienen una dentro.

## Variantes

Las dos dan la misma recta. Una la calcula sin volver atrás. La otra, sin saber nada de rectas.

### De una sola pasada

La oficial mira los datos tres veces: dos para las medias y otra para el resto. Si llegan de uno en uno y no se pueden guardar, no sirve. Con cinco sumas que van creciendo, sí.

```variante
funcion: recta_de_una_pasada
tipo: Escrita de otra forma
mide: líneas ejecutadas = todas; líneas ejecutadas = todas
datos: [1, 2, 3], [5, 7, 9]; [1, 2, 3, 4, 5], [4, 5, 9, 10, 12]; [0, 1, 2, 3, 4, 5, 6, 7, 8, 9], [1, 3, 4, 8, 9, 10, 13, 16, 16, 20]
iguales: len(x) == len(y) and len(set(x)) > 1
compara: all(abs(a - b) < 1e-9 for a, b in zip(una, otra))
```

```predecir
pregunta: Ya han pasado los datos (1, 4), (2, 5) y (3, 9). ¿Cuánto vale `sxy`?
respuesta: 41
comprobar: ultimo sxy recta_de_una_pasada([1, 2, 3], [4, 5, 9])
si 18: Esa es la suma de las `y`, `sy`.
si 108: Eso es multiplicar las sumas. Se multiplica cada pareja, y después se suma.
pista: `a * b` de cada pareja, y todo junto.
explicacion: 4 + 10 + 27. Con cinco números así, no hace falta recordar ningún dato.
```

Ejecuta más líneas, pero cada dato se mira una vez y se olvida. Así puede ajustar una recta un reloj de pulsera que no tiene sitio para guardar nada. Tiene un peligro, el de la primera ficha: si las `x` son números enormes y muy parecidos, resta dos números gigantes casi iguales. Pasa con las horas, que un ordenador guarda como los segundos que han pasado desde 1970. Se arregla restándole a todas la primera.

### Con la ficha anterior

Una fila `[1, a]` por dato, y que lo resuelva `minimos_cuadrados`.

```variante
funcion: recta_con_minimos
con: minimos_cuadrados
tipo: Otra idea
mide: líneas ejecutadas = todas; líneas ejecutadas = todas
datos: [1, 2, 3], [5, 7, 9]; [1, 2, 3, 4, 5], [4, 5, 9, 10, 12]; [0, 1, 2, 3, 4, 5, 6, 7, 8, 9], [1, 3, 4, 8, 9, 10, 13, 16, 16, 20]
iguales: len(x) == len(y) and len(set(x)) > 1
compara: all(abs(a - b) < 1e-9 for a, b in zip(una, otra))
```

```predecir
pregunta: En el ascensor, las filas son [1, 1], [1, 2], [1, 3], [1, 4] y [1, 5]. ¿Qué número queda arriba a la izquierda de `juntas`, al multiplicar la columna de unos por sí misma?
respuesta: 5
comprobar: da round(producto(transpuesta([[1, 1], [1, 2], [1, 3], [1, 4], [1, 5]]), [[1, 1], [1, 2], [1, 3], [1, 4], [1, 5]])[0][0] + 0 * recta_con_minimos([1, 2], [1, 2])[0])
si 1: Hay un 1 por cada viaje, y se suman.
si 15: Ese es el de los unos por los pisos.
pista: 1 × 1, cinco veces.
explicacion: Es cuántos datos hay: el `n` de la otra variante. Los demás números de la tabla son `sx` y `sxx`. Las tres son la misma cuenta, escrita de tres maneras.
```

Siempre ejecuta las mismas líneas, pero cada una recorre los datos enteros, y más de una vez. Lo bueno es que para una parábola basta con añadir `a * a` a la fila. No hay que volver a hacer ninguna cuenta con letras.

### Cuál usar

| Si… | Usa |
|---|---|
| Son datos normales, en una lista | `ajustar_recta` |
| Alguno puede estar mal apuntado | `recta_por_medianas`, un arreglo de «Llevar al límite» |
| Se multiplica por algo cada vez, en lugar de sumar | `ajustar_crecimiento`, el otro |
| Llegan de uno en uno y no se guardan | `recta_de_una_pasada` |
| No es una recta, o depende de varias cosas | `recta_con_minimos`, con más columnas |
| Es para un programa de verdad | `linregress`. Es lo que sigue, «En la práctica» |

## En la práctica

### Lo que se usa

`np.polyfit` da los números de la recta, y de cualquier polinomio. `linregress`, de `scipy`, solo sabe de rectas, pero dice además **cuánto se puede equivocar la cuesta**:

```python
import numpy as np
from scipy.stats import linregress, theilslopes

pisos = [1, 2, 3, 4, 5]
segundos = [4, 5, 9, 10, 12]
print(np.polyfit(pisos, segundos, 1).round(2))
recta = linregress(pisos, segundos)
print(round(recta.slope, 2), round(recta.stderr, 2))
print(round(theilslopes(segundos, pisos).slope, 2))
```

```salida
[2.1 1.7]
2.1 0.25
2.0
```

```python-nuevo
`np.polyfit()`: Los números del polinomio que mejor pasa entre unos puntos. El último dato es el grado: 1 es una recta, 2 una parábola. Empieza por el que multiplica a la potencia más alta: aquí, la cuesta va primero.
`from scipy.stats import linregress, theilslopes`: Dos maneras de buscar una recta. `linregress` es la de esta ficha. `theilslopes` es la de las medianas, y recibe primero las `y`.
`.slope`: La cuesta de la recta. También está `.intercept`, dónde empieza.
`.stderr`: Lo que suele equivocarse la cuesta. Más o menos dos de cada tres veces se equivoca menos que eso. Con solo cinco datos, para estar casi seguro hay que contar con el triple.
```

La cuesta es 2,1, más o menos 0,25. Con cinco viajes no se puede decir más. Si alguien te da una cuesta sin el «más o menos», pregúntaselo.

### Qué hace distinto

`polyfit` hace lo de la ficha anterior, con el método que no multiplica la tabla por sí misma. `linregress` hace estas mismas sumas, y una más: con lo que se aparta cada punto de la recta calcula cuánto cambiaría la cuesta si repitieras los viajes otro día.

### Cuánto se gana

```ventaja
pregunta: Con 10 000 puntos, ¿cuánto más rápida será `np.polyfit`?
una: [round(v, 6) for v in reversed(ajustar_recta(x, y))]
otra: np.polyfit(x, y, 1).round(6).tolist()
margen: 0.00001
crece: puntos
con: 10, 100, 1000, 10000
hasta: 20000
importa: import random
importa: import numpy as np
prepara: random.seed(1)
prepara: x = [random.uniform(0, 9) for _ in range(n)]
prepara: y = [3 + 2 * v + random.uniform(-1, 1) for v in x]
da: 1 a 50
al crecer: se detiene
explicacion: La tuya solo pasa tres veces por los datos. No hay mucho que ganar.
```

### Qué límites quita

```destinos
ajustar_recta([1, 2, 3, 4, 5, 6, 7, 8], [4, 6, 7, 10, 13, 14, 16, 190]) = (-41.21428571428571, 16.38095238095238) → float(theilslopes([4, 6, 7, 10, 13, 14, 16, 190], [1, 2, 3, 4, 5, 6, 7, 8]).slope) = 2.125 | Desaparece | Con las medianas. Hay 28 parejas, así que en medio quedan dos: SciPy hace la media, y la tuya se queda con una, 2,25. `polyfit` y `linregress` se dejan engañar igual que la tuya.
ajustar_recta([0, 1, 2, 3, 4], [1, 2, 4, 8, 16]) = (-1.0, 3.6) → np.polyfit([0, 1, 2, 3, 4], [1, 2, 4, 8, 16], 1).round(6).tolist() = [3.6, -1.0] | Sigue | Le pides una recta y te da una recta. Que eso tenga sentido es cosa tuya.
```

### Una costumbre: mirar lo que sobra

Una recta se puede ajustar a cualquier cosa. Para saber si tiene sentido, se mira lo que **queda** al quitarla. En 1973, Francis Anscombe se inventó unos datos para demostrarlo. Estos son dos de sus grupos:

```python
x = [10, 8, 13, 9, 11, 14, 6, 4, 12, 7, 5]
unos = [8.04, 6.95, 7.58, 8.81, 8.33, 9.96, 7.24, 4.26, 10.84, 4.82, 5.68]
otros = [9.14, 8.14, 8.74, 8.77, 9.26, 8.10, 6.13, 3.10, 9.13, 7.26, 4.74]
for y in [unos, otros]:
    empieza, sube = ajustar_recta(x, y)
    print(f"Empieza en {empieza:.1f} y sube {sube:.1f}")
    for a, b in sorted(zip(x, y)):
        sobra = b - (empieza + sube * a)
        print(f"{a:3} {sobra:5.1f} " + " " * round(8 + 4 * sobra) + "o")
```

```salida
Empieza en 3.0 y sube 0.5
  4  -0.7      o
  5   0.2          o
  6   1.2              o
  7  -1.7  o
  8  -0.1         o
  9   1.3              o
 10   0.0         o
 11  -0.2        o
 12   1.8                o
 13  -1.9 o
 14  -0.0         o
Empieza en 3.0 y sube 0.5
  4  -1.9 o
  5  -0.8      o
  6   0.1          o
  7   0.8            o
  8   1.1              o
  9   1.3              o
 10   1.1              o
 11   0.8            o
 12   0.1          o
 13  -0.8      o
 14  -1.9 o
```

La misma recta. Gira la cabeza y mira los dibujos: en el primero, lo que sobra va de un lado a otro sin orden. En el segundo hace una curva perfecta. Ahí la recta estaba mal elegida, y sus dos números no avisan. Si lo que sobra tiene forma, es que queda algo por explicar.

### Cuándo escribir la tuya

Son nueve líneas. Dentro de un programa que no usa NumPy, no compensa traerlo solo para esto.

## Resolver

Cuatro problemas, de menos a más, y al final una función con un fallo, para romperla. No hacen falta para seguir.

### De un piso a otro

Ya tienes unos viajes medidos. Escribe `cuanto_tarda_entre`, que recibe los pisos y los segundos de esos viajes, y de qué piso a qué piso quieres ir. Devuelve cuántos segundos tardará. Si ya estás en ese piso, 0.

```problema
clase: Usarlo
casos: round(cuanto_tarda_entre([1, 2, 3, 4, 5], [4, 5, 9, 10, 12], 0, 3), 1) = 8.0; round(cuanto_tarda_entre([1, 2, 3, 4, 5], [4, 5, 9, 10, 12], 7, 2), 1) = 12.2; cuanto_tarda_entre([1, 2, 3, 4, 5], [4, 5, 9, 10, 12], 4, 4) = 0; round(cuanto_tarda_entre([1, 2, 3, 4, 5], [4, 5, 9, 10, 12], 2, 12), 1) = 22.7; round(cuanto_tarda_entre([1, 2, 3], [5, 7, 9], 6, 5), 1) = 5.0
pista: Este código solo sabe salir de la planta baja. ¿Cuántos pisos hay del 7 al 2?
pista: Los pisos del viaje son `abs(hasta - desde)`. Y si son 0, las puertas ni se abren.
```

```empieza
def cuanto_tarda_entre(pisos, segundos, desde, hasta):
    puertas, por_piso = ajustar_recta(pisos, segundos)
    return puertas + por_piso * hasta
```

```resuelto
def cuanto_tarda_entre(pisos, segundos, desde, hasta):
    if desde == hasta:
        return 0
    puertas, por_piso = ajustar_recta(pisos, segundos)
    return puertas + por_piso * abs(hasta - desde)
```

El cuarto caso es un viaje de 10 pisos, y solo se midieron hasta 5. Alargar la recta fuera de los datos es lo más útil que tiene y lo más peligroso. Un ascensor, en un viaje largo, coge más velocidad.

### A qué hora se apaga

Apuntas la hora y la batería que le queda al teléfono. Escribe `se_acaba_a_las`, que devuelve a qué hora llegará a 0, si sigue gastando igual.

```problema
clase: Darle la vuelta
casos: round(se_acaba_a_las([8, 10, 12, 14], [100, 83, 68, 49]), 2) = 19.93; se_acaba_a_las([0, 1, 2], [90, 80, 70]) = 9.0; round(se_acaba_a_las([9, 12, 15, 18, 21], [96, 80, 71, 50, 38]), 2) = 28.77; round(se_acaba_a_las([10, 11, 13], [60, 52, 34]), 2) = 16.92
pista: Este código usa solo las dos últimas medidas, y si una está un poco mal se nota mucho. Con la recta, ¿qué hora hace que la batería sea 0?
pista: `empieza + sube * hora` tiene que ser 0. Despeja la hora.
```

```empieza
def se_acaba_a_las(horas, bateria):
    gasta = (bateria[-2] - bateria[-1]) / (horas[-1] - horas[-2])
    return horas[-1] + bateria[-1] / gasta
```

```resuelto
def se_acaba_a_las(horas, bateria):
    empieza, sube = ajustar_recta(horas, bateria)
    return -empieza / sube
```

En el tercer caso da 28,77: las cinco menos cuarto de la madrugada del día siguiente. En el segundo, la primera versión también acierta, porque los datos son perfectos. Por eso no basta con probarla ahí.

### Cuánto explica la recta

Una recta pasa cerca de los puntos, y otra, lejísimos. Escribe `cuanto_explica`, que devuelve 1 si la recta acierta en todos y 0 si no ayuda nada. Compara dos sumas de cuadrados: la de lo que falla **la recta** y la de lo que fallaría decir siempre **la media**. Si la recta falla una cuarta parte, explica las otras tres. Las `y` no son todas iguales.

```problema
clase: Combinarlo
casos: round(cuanto_explica([1, 2, 3, 4, 5], [4, 5, 9, 10, 12]), 3) = 0.959; round(cuanto_explica([1, 2, 3], [5, 7, 9]), 3) = 1.0; round(cuanto_explica([1, 2, 3], [1, 3, 1]), 3) = 0.0; round(cuanto_explica([1, 2, 3, 4, 5, 6, 7, 8], [4, 6, 7, 10, 13, 14, 16, 190]), 3) = 0.396; round(cuanto_explica([1, 2, 3, 4], [2, 1, 4, 3]), 3) = 0.36
pista: Este código solo mira si la recta sube o baja. Calcula primero la lista de lo que falla la recta en cada punto.
pista: `fallan` es la suma de esos fallos al cuadrado, y `hay`, la de lo que se aparta cada `y` de la media, también al cuadrado. Lo que explica es `1 - fallan / hay`.
```

```empieza
def cuanto_explica(x, y):
    _, sube = ajustar_recta(x, y)
    return 1 if sube else 0
```

```resuelto
def cuanto_explica(x, y):
    empieza, sube = ajustar_recta(x, y)
    media = sum(y) / len(y)
    fallan = sum((b - (empieza + sube * a)) ** 2 for a, b in zip(x, y, strict=True))
    hay = sum((b - media) ** 2 for b in y)
    return 1 - fallan / hay
```

Se escribe R², y sale en casi todos los artículos. En el ascensor, los pisos explican 96 de cada 100 partes de lo que cambia el tiempo. Con el 190 mal escrito, 40. Pero cuidado: los dos grupos de Anscombe dan el mismo, 0,67. Y que una cosa explique otra no quiere decir que la cause.

### El dato que más la tuerce

Antes de creerte una recta, conviene saber si depende de un solo dato. Escribe `el_que_mas_tuerce`, que devuelve la posición de aquel que, al quitarlo, **más cambia la cuesta**. Quites el que quites, quedan datos en dos sitios por lo menos.

```problema
clase: Combinarlo
casos: el_que_mas_tuerce([1, 2, 3, 4, 5, 6, 7, 8], [4, 6, 7, 10, 13, 14, 16, 190]) = 7; el_que_mas_tuerce([1, 2, 3, 4, 20], [3, 5, 7, 9, 10]) = 4; el_que_mas_tuerce([0, 5, 6, 7, 8], [4, 5, 6, 7, 8]) = 0; el_que_mas_tuerce([1, 2, 3, 4, 5], [9, 2, 3, 4, 5]) = 0; el_que_mas_tuerce([1, 2, 3, 4, 5, 6], [1, 2, 3, 9, 5, 8]) = 4
pista: Este código busca el que está más lejos de la recta. Pero si ya se la ha llevado con él, estará cerca. Hay que quitarlo y ver qué pasa.
pista: Sin el dato `i`, quedan `x[:i] + x[i + 1:]`, y lo mismo con `y`. Haz la recta con cada uno fuera, y compara su cuesta con la de todos.
```

```empieza
def el_que_mas_tuerce(x, y):
    empieza, sube = ajustar_recta(x, y)
    lejos = [abs(b - (empieza + sube * a)) for a, b in zip(x, y, strict=True)]
    return lejos.index(max(lejos))
```

```resuelto
def el_que_mas_tuerce(x, y):
    _, sube = ajustar_recta(x, y)
    cambios = []
    for i in range(len(x)):
        _, otra = ajustar_recta(x[:i] + x[i + 1 :], y[:i] + y[i + 1 :])
        cambios.append(abs(otra - sube))
    return cambios.index(max(cambios))
```

En el segundo caso, el dato de 20 está casi encima de la recta, y es el que la tiene torcida: sin él, los otros cuatro suben de 2 en 2, perfectos. Un dato lejos de todos los demás siempre parece que encaja.

### Tres rectas perfectas

Ha probado con una que sube, con una que baja y con una que no empieza en 0. Las tres, bien.

```rompe
casos: ajustar_recta([1, 2, 3], [1, 2, 3]) = (0.0, 1.0); ajustar_recta([1, 2, 3], [3, 2, 1]) = (4.0, -1.0); ajustar_recta([0, 5, 10], [7, 12, 17]) = (7.0, 1.0)
rompe: [1, 2, 3], [2, 4, 6]
vale: len(x) == len(y) and len(set(x)) > 1 and len(set(y)) > 1 | Tienen que ser igual de largas, y no estar todas en el mismo sitio.
pista: ¿Cuánto suben las tres en cada paso?
pista: Suben o bajan 1. Entonces las `x` y las `y` se apartan lo mismo del centro, y da igual cuál se use.
```

```rota
def ajustar_recta(x, y):
    media_x = sum(x) / len(x)
    media_y = sum(y) / len(y)
    juntas = solas = 0
    for a, b in zip(x, y, strict=True):
        juntas += (a - media_x) * (b - media_y)
        solas += (b - media_y) ** 2
    sube = juntas / solas
    return media_y - sube * media_x, sube
```

Divide entre lo que se apartan las `y`. Es una letra. Y las tres pruebas, que parecían distintas, eran la misma: una cuesta de 1, o de −1. Al elegir datos para probar, que no se parezcan en nada que importe.
