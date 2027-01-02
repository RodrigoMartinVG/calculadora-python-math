# Punto medio y trapecio
funcion: trapecio
acompañan: punto_medio
entradas: f = lambda t: 0.6 * t**2, a = 0, b = 4, n = 4
columnas: i, total
entera: f, a, b
ademas: {"alturas": [f(a + i * (b - a) / n) for i in range(n + 1)], "salen": [trapecio(f, a, b, 2**k) for k in range(6)], "buena": simpson(f, a, b, 1000), "casi": simpson(f, a, b, 500)}
resumen: Mide el área que queda debajo de una curva, partiéndola en trozos con la tapa recta.
aprendes: a sumar muchos trozos pequeños, y a saber cuánto te equivocas aunque no sepas la respuesta.
siguiente: Las rectas se separan de la curva. ¿Y si las tapas también fuesen curvas?

## A mano

El tren de la ficha de la derivada, visto desde dentro. Ahora no sabes cuántos metros llevas: solo tienes el **velocímetro**. A los `t` segundos marca 0,6 × t × t metros por segundo. ¿**Cuántos metros recorre en los primeros 4 segundos**?

Si la velocidad no cambiase sería fácil. A 6 metros por segundo durante 4 segundos son 24 metros. Dibújalo: 6 de alto por 4 de ancho. Los metros son el área del rectángulo. ¿Y cuando la velocidad cambia? En un trocito muy corto casi no le da tiempo a cambiar, y ese trocito es casi un rectángulo. Todos juntos hacen **el área que queda debajo de la curva**.

La forma torpe es dibujarla en papel cuadriculado y contar cuadraditos. Los del borde, a ojo.

**Pártela en trozos**, y en cada uno haz como si la curva fuese una recta. Queda una figura con dos alturas distintas, un **trapecio**. Su área es la media de las dos alturas, por el ancho:

| Segundos | Empieza a | Acaba a | De media | Recorre |
|---|---|---|---|---|
| de 0 a 1 | 0 | 0,6 | 0,3 | 0,3 |
| de 1 a 2 | 0,6 | 2,4 | 1,5 | 1,5 |
| de 2 a 3 | 2,4 | 5,4 | 3,9 | 3,9 |
| de 3 a 4 | 5,4 | 9,6 | 7,5 | 7,5 |

En total, 13,2 metros. ¿Cuánto se equivoca? Este tren ya lo conoces: a los `t` segundos lleva 0,2 × t × t × t metros, así que a los 4 lleva 12,8. Sobran 0,4.

**Ahora tú**, en papel: hazlo con solo dos trozos, de 0 a 2 y de 2 a 4. Cada uno mide 2 segundos de ancho. Te tiene que salir 14,4.

```respuesta
| Segundos | Empieza a | Acaba a | De media | Recorre |
|---|---|---|---|---|
| de 0 a 2 | 0 | 2,4 | 1,2 | 2,4 |
| de 2 a 4 | 2,4 | 9,6 | 6 | 12 |

En total, **14,4**. Ahora sobran 1,6 metros, y con cuatro trozos sobraban 0,4: con trozos el doble de anchos, el error es cuatro veces mayor.
```

```datos
6 * 4 = 24
round(0.6 * 1**2, 9) = 0.6
round(0.6 * 2**2, 9) = 2.4
round(0.6 * 3**2, 9) = 5.4
round(0.6 * 4**2, 9) = 9.6
round((2.4 + 5.4) / 2, 9) = 3.9
round(trapecio(lambda t: 0.6 * t**2, 0, 4, 4), 9) = 13.2
round(0.2 * 4**3, 9) = 12.8
round(trapecio(lambda t: 0.6 * t**2, 0, 4, 2), 9) = 14.4
round(14.4 - 12.8, 9) == 1.6 == round(4 * (13.2 - 12.8), 9) = True
```

## Predecir

Recibe la función, dónde se empieza, dónde se acaba y en cuántos trozos se parte.

```partes
2: Cuánto mide de ancho cada trozo
3: Todavía no se ha sumado nada
4: Ir trozo a trozo
5: Dónde empieza este
6: La media de las dos alturas, por el ancho
7: Entregar la suma
```

```predecir
pregunta: ¿Qué devuelve `trapecio(lambda x: x * x, 0, 4, 2)`?
respuesta: 24
comprobar: da trapecio(lambda x: x * x, 0, 4, 2)
si 48: Has sumado las dos alturas de cada trozo sin partir por la mitad.
si 40: Has usado solo la altura del final de cada trozo.
si 8: Has usado solo la altura del principio de cada trozo.
si 4: Eso mide el primer trozo. Falta el segundo.
si 20: Eso mide el segundo trozo. Falta el primero.
pista: Son dos trozos de 2 de ancho. Las alturas en 0, en 2 y en 4 son 0, 4 y 16.
explicacion: El primero mide 2 × 2, que son 4. El segundo, 10 × 2, que son 20. El área de verdad es algo menor: 21,33.
```

```repaso
pregunta: ¿Qué devuelve `trapecio({f}, {a}, {b}, {n})`?
comprobar: da trapecio({f}, {a}, {b}, {n})
con: lambda x: x * x, 0, 2, 2; lambda x: x * x, 0, 6, 3; lambda x: x * x, 2, 6, 2; lambda x: x * x, 0, 8, 2; lambda x: 5 * x, 0, 4, 2; lambda x: x * x, 1, 5, 2; lambda x: x * x + 1, 0, 2, 1
pista: Calcula lo que mide cada trozo de ancho y la función en los bordes. Después, trozo a trozo.
explicacion: En cada trozo se suman las dos alturas, se parte por la mitad y se multiplica por el ancho.
```

## Ejecutar

Cada trozo que se suma se pinta de azul. Mira lo que queda entre la recta de arriba y la curva: **eso es lo que sobra**.

Cuando termines, toca las barras de abajo. Cada una tiene el doble de trozos que la anterior. Antes de leer los números, apuesta: con el doble de trozos, ¿el error se queda en la mitad?

```frases
2: Se va a partir de {a} a {b} en {n} trozos iguales.
3: Cada trozo mide {round(ancho, 6)} de ancho. Todavía no se ha sumado nada.
4 si veces[4] == 1: Se empieza por la izquierda.
4 si veces[4] <= n: Van {round(total, 6)}. Se pasa al trozo siguiente.
4: Van {round(total, 6)}, y ya no quedan trozos.
5: Se busca dónde empieza el trozo número {i}.
6: De {round(x, 6)} a {round(x + ancho, 6)} pasa de {round(f(x), 6)} a {round(f(x + ancho), 6)}. Mide {round(ancho * (f(x) + f(x + ancho)) / 2, 6)}.
6: Se busca lo alta que es la función en los dos bordes del trozo.
7: Se entrega el total.
fin si f.__code__.co_varnames[0] == "t": Devuelve {total}. El tren ha recorrido unos {round(total, 1)} metros.
fin: Devuelve {total}. Es el área que queda debajo de las rectas.
```

```pregunta
6 si 2 <= veces[6] <= 3 and f(x) != f(x + ancho): Llevas {round(total, 3)}. Este trozo mide {round(ancho, 3)} de ancho, y va de {round(f(x), 3)} a {round(f(x + ancho), 3)} de alto. ¿Cuánto llevarás después?
opciones: {sorted({round(total + ancho * alto, 3) for alto in (f(x), (f(x) + f(x + ancho)) / 2, f(x + ancho))})}
respuesta: {round(total + ancho * (f(x) + f(x + ancho)) / 2, 3)}
comprobar: {round(total, 3)}
acierto: Sí. La media de las dos alturas es {round((f(x) + f(x + ancho)) / 2, 3)}, y se multiplica por el ancho.
fallo: Así sería un rectángulo, con la altura de uno de los dos lados. La tapa va inclinada: usa la media de las dos.
```

## Entender

**Con el doble de trozos, la cuarta parte de error.** 1,6, después 0,4 y después 0,1. Lo que sobra es el hueco entre la recta y la curva. Si el trozo mide la mitad de ancho, el hueco también, y además es **cuatro veces más bajo**, 2 × 2, como en la derivada. Compruébalo en medio de cada trozo. De 0 a 4, la recta pasa por 4,8 y la curva por 2,4: hay 2,4 de hueco. De 0 a 2 pasan por 1,2 y por 0,6: queda 0,6. Con la mitad de ancho y la cuarta parte de alto, cada hueco es ocho veces más pequeño. Pero ahora hay el doble. Ocho entre dos, cuatro.

**Por eso se sabe el error sin saber la respuesta.** Con 4 trozos salen 13,2, y con 8, 12,9. Ha bajado 0,3, y eso tienen que ser tres de las cuatro partes del error que había. Así que queda más o menos 0,1. Nadie ha tenido que decirte que la buena era 12,8.

**Por qué sobra.** Esta curva se dobla hacia arriba, y la recta que une dos puntos pasa por encima. Si se doblase hacia abajo, faltaría. Y si es una recta, sale justo con un solo trozo.

**Es la derivada, al revés.** La derivada saca la velocidad de los metros. Esto saca los metros de la velocidad. Haz una detrás de otra y vuelves a donde estabas: es el resultado más importante de toda esta parte de las matemáticas. Al área debajo de una curva se la llama su **integral**.

En unas tablillas de barro de Babilonia, escritas entre el 350 y el 50 antes de nuestra era, está esta misma cuenta. Tienen apuntado lo deprisa que se mueve Júpiter en el cielo, y con el área de un trapecio calculan cuánto avanza en 60 días. Se descubrió en 2016. Hasta entonces se creía que la idea era del siglo XIV.

```datos
round(trapecio(lambda t: 0.6 * t**2, 0, 4, 2) - 12.8, 9) = 1.6
round(trapecio(lambda t: 0.6 * t**2, 0, 4, 4) - 12.8, 9) = 0.4
round(trapecio(lambda t: 0.6 * t**2, 0, 4, 8) - 12.8, 9) = 0.1
round(trapecio(lambda t: 0.6 * t**2, 0, 4, 8), 9) = 12.9
round(13.2 - 12.9, 9) = 0.3
abs(derivada(lambda t: trapecio(lambda s: 0.6 * s**2, 0, t, 1000), 2) - 2.4) < 1e-5 = True
round(trapecio(lambda x: x * x, 0, 4, 1000), 2) = 21.33
round(0.6 * 4**2 / 2, 9) = 4.8
round(0.6 * 2**2, 9) = 2.4
round(0.6 * 2**2 / 2, 9) = 1.2
```

```lineas
1: Define la función `trapecio`. Recibe otra función, los dos extremos y en cuántos trozos partir.
2: Lo que mide de ancho cada trozo.
3: Aquí se va sumando el área.
4: Va trozo a trozo, de 0 a `n - 1`.
5: Dónde empieza el trozo. Se cuenta desde `a`, y no desde el trozo anterior.
6: Suma la media de las dos alturas, multiplicada por el ancho.
7: Entrega el total.
```

## Cambiar

En lugar de unir los bordes con una recta, se puede usar **una sola altura**: la de la curva justo en medio del trozo. Queda un rectángulo, que por un lado se pasa y por el otro se queda corto. Escribe `punto_medio`.

```cambiar
funcion: punto_medio
pista: Solo cambia la línea que suma. ¿Dónde está la mitad de un trozo que empieza en `x`?
casos: punto_medio(lambda t: 0.6 * t**2, 0, 4, 4) = 12.6; punto_medio(lambda t: 0.6 * t**2, 0, 4, 1) = 9.6; punto_medio(lambda x: 3 * x + 1, 0, 10, 5) = 160; punto_medio(lambda x: x * x, 0, 3, 3) = 8.75; punto_medio(lambda x: 5, 2, 4, 1) = 10
```

```inicio
def punto_medio(f, a, b, n):
    ancho = (b - a) / n
    total = 0
    for i in range(n):
        x = a + i * ancho
        total += ancho * (f(x) + f(x + ancho)) / 2
    return total
```

```solucion
def punto_medio(f, a, b, n):
    ancho = (b - a) / n
    total = 0
    for i in range(n):
        x = a + i * ancho
        total += ancho * f(x + ancho / 2)
    return total
```

Con 4 trozos salen 12,6. El trapecio se pasaba 0,4, y este se queda corto **0,2**: la mitad, y hacia el otro lado. Y mira una altura por trozo, y no dos.

Los dos juntos valen más que por separado. Si la curva se dobla siempre hacia el mismo lado, la respuesta está entre uno y otro: entre 12,6 y 13,2, seguro. Guarda esa mitad para la ficha siguiente.

```datos
round(12.8 - 12.6, 9) = 0.2
```

## Llevar al límite

Entre borde y borde, la función podría hacer cualquier cosa. Nadie la mira.

```limite
trapecio(lambda x: 1 / (1 + 10000 * (x - 0.3)**2), 0, 1, 4) = 0.010526461603951149 | Falla. Hay un pico muy estrecho en 0,3, y ninguno de los cinco bordes cae en él. El área de verdad es casi el triple.
trapecio(lambda x: 1 / x, 0, 1, 10) = ZeroDivisionError | Correcto. Al acercarse a 0 la curva se dispara tanto que el área es infinita. No hay nada que contestar.
trapecio(lambda t: 0.6 * t**2, 0, 4, 0) = ZeroDivisionError | Correcto. Con 0 trozos no se mira nada.
trapecio(lambda t: 0.6 * t**2, 4, 0, 4) = -13.2 | Correcto. De derecha a izquierda, el ancho es negativo. Es el camino deshecho.
trapecio(lambda x: x, -2, 2, 4) = 0.0 | Correcto, y engaña. Lo que está por debajo del 0 resta. Aquí hay tanto debajo como encima.
```

```arreglo
caso: trapecio(lambda x: 1 / (1 + 10000 * (x - 0.3)**2), 0, 1, 4)
pista: Con el doble de trozos saldría otra cosa muy distinta. ¿Qué te dice eso?
idea: Se parte en el doble una y otra vez, hasta que dos resultados seguidos casi no cambien.
prueba: trapecio_afinando(lambda x: 1 / (1 + 10000 * (x - 0.3)**2), 0, 1, 4) = 0.030939866616449936; trapecio_afinando(lambda t: 0.6 * t**2, 0, 4, 1) = 12.800001525878852
cuesta: Llama a la función unas dos mil veces. Y si fuera del pico valiera 0 justo, los dos primeros darían 0 y se pararía ahí.
```

```arreglado
trapecio_afinando
```

**Ya sabes** sumar lo que cambia sin parar: metros a partir de velocidades, litros a partir de un caudal, energía a partir de una potencia.

**Hoy**, para saber si un medicamento genérico hace lo mismo que el original, se mide cada poco rato cuánto hay en la sangre. El área debajo de esa curva dice cuánto ha llegado al cuerpo, y se calcula con trapecios.

```datos
abs(trapecio(lambda x: 1 / (1 + 10000 * (x - 0.3) ** 2), 0, 1, 100000) / 0.010526461603951149 - 2.94) < 0.01 = True
```

## Variantes

La primera es de donde se viene: rectángulos. La segunda hace lo mismo que la oficial con la mitad de trabajo.

### Con rectángulos

Lo más sencillo es usar la altura con la que empieza cada trozo, y olvidarse de dónde acaba.

```variante
funcion: area_con_rectangulos
tipo: Punto de partida
mide: miradas = 6 + 6; miradas = 6
datos: lambda t: 0.6 * t**2, 0, 4, 4; lambda t: 0.6 * t**2, 0, 4, 8; lambda t: 0.6 * t**2, 0, 4, 16; lambda x: x * (4 - x), 0, 4, 4
iguales: n > 0 and f(a) == f(b)
margen: 0.4
```

```predecir
pregunta: Con la función `x`, de 0 a 4 en 4 trozos, el trapecio da 8, que es justo. ¿Qué devuelve `area_con_rectangulos(lambda x: x, 0, 4, 4)`?
respuesta: 6
comprobar: da area_con_rectangulos(lambda x: x, 0, 4, 4)
si 8: Eso es lo que da el trapecio. Aquí no se mira dónde acaba cada trozo.
si 10: Has usado la altura del final. Se usa la del principio.
pista: Los trozos empiezan en 0, 1, 2 y 3. Cada uno mide 1 de ancho.
explicacion: 0 + 1 + 2 + 3. A cada trozo le falta el triángulo de encima, y son medio cada uno.
```

Mira los resultados del tren: 8,4 con 4 trozos, 10,5 con 8 y 11,625 con 16. El error baja de 4,4 a 2,3 y a 1,175. Con el doble de trozos **solo se queda en la mitad**. Para tener lo que el trapecio consigue con 8 trozos harían falta casi doscientos.

La última fila es distinta: dan lo mismo. Pasa siempre que la curva acaba a la misma altura a la que empezó. Lo que un rectángulo se deja por un lado, otro lo pone de más.

```datos
round(area_con_rectangulos(lambda t: 0.6 * t**2, 0, 4, 4), 9) = 8.4
round(area_con_rectangulos(lambda t: 0.6 * t**2, 0, 4, 8), 9) = 10.5
round(area_con_rectangulos(lambda t: 0.6 * t**2, 0, 4, 16), 9) = 11.625
round(12.8 - 8.4, 9) = 4.4
round(12.8 - 10.5, 9) = 2.3
round(12.8 - 11.625, 9) = 1.175
0.09 < 12.8 - area_con_rectangulos(lambda t: 0.6 * t**2, 0, 4, 195) < 0.1 = True
trapecio(lambda x: x, 0, 4, 4) = 8
```

### Sin mirar dos veces el mismo borde

Donde acaba un trozo empieza el siguiente, y la oficial mira esa altura dos veces. Cada borde de dentro cuenta media vez por cada lado, así que cuenta entero. Los dos de fuera, solo media.

```variante
funcion: trapecio_sin_repetir
tipo: Escrita de otra forma
mide: miradas = 6 + 6; miradas = 3 + 3 + 5
datos: lambda t: 0.6 * t**2, 0, 4, 4; lambda t: 0.6 * t**2, 0, 4, 100; lambda x: x * x, 1, 5, 10
iguales: n > 0
```

```predecir
pregunta: Con 100 trozos, la oficial llama a la función 200 veces. ¿Cuántas la llama esta?
respuesta: 101
comprobar: veces 3+3+5 trapecio_sin_repetir(lambda t: 0.6 * t**2, 0, 4, 100)
si 100: Son 100 trozos, y un borde más que trozos.
si 99: Esas son las del bucle. Faltan las dos de antes.
pista: ¿Cuántos bordes hay en 100 trozos seguidos?
explicacion: Uno por borde: 101. Los 99 de dentro, en el bucle, y los dos de fuera, antes.
```

La mitad de miradas y el mismo resultado. Así la escriben casi todos los libros. La oficial va trozo a trozo porque así se ve de dónde sale.

### Cuál usar

| Si… | Usa |
|---|---|
| Quieres entenderlo, o sumar trozo a trozo | `trapecio` |
| La función tarda en contestar | `trapecio_sin_repetir` |
| Quieres equivocarte la mitad, o saber entre qué dos números está | `punto_medio`, la de «Cambiar» |
| No sabes cuántos trozos hacen falta | `trapecio_afinando` |
| Quieres convencerte de que los rectángulos no bastan | `area_con_rectangulos` |
| Tienes medidas y no una función | `np.trapezoid`. Se ve «En la práctica» |
| Tienes la función y quieres muchas cifras | `simpson`, la de la ficha siguiente |

## En la práctica

### Lo que se usa

`np.trapezoid`, de [numpy](libreria/numpy). No recibe una función, sino **medidas**: primero las alturas y después dónde se tomaron.

```python
import numpy as np

segundos = np.array([0, 1, 2, 3, 4])
velocidad = np.array([0, 0.6, 2.4, 5.4, 9.6])
print(np.trapezoid(velocidad, segundos))
```

```salida
13.2
```

```python-nuevo
`np.trapezoid()`: El área debajo de unas medidas, uniendo cada una con la siguiente.
`np.linspace(0, 1, 5)`: Cinco números a distancias iguales, de 0 a 1. Sale más abajo.
```

### Qué hace distinto

Es tu misma cuenta, pero **los trozos no tienen que medir lo mismo**. Si un aparato apunta cada segundo y de vez en cuando se salta uno, da igual: se une cada medida con la que venga después. Con datos de verdad eso pasa siempre.

En el laboratorio, `plt.fill_between` pinta el área debajo de una curva. Cómo se usa está en Consulta, en [Funciones y gráficas](funciones).

### Cuánto se gana

```ventaja
pregunta: Con un millón de trozos, ¿cuánto más rápido será `np.trapezoid`?
una: trapecio(lambda t: 0.6 * t**2, 0, 4, n)
otra: np.trapezoid(0.6 * t**2, t)
crece: trozos
con: 100, 10000, 100000, 1000000
hasta: 3000000
importa: import numpy as np
prepara: t = np.linspace(0, 4, n + 1)
da: 5 a 300
al crecer: se detiene
explicacion: Decenas de veces. La tuya llama a tu función dos veces por trozo, y cada llamada cuesta mucho más que las cuentas que hace. Con `numpy` no hay ninguna llamada: se calculan todas las alturas de golpe.
```

### Qué límites quita

```destinos
trapecio(lambda x: 1 / (1 + 10000 * (x - 0.3)**2), 0, 1, 4) = 0.010526461603951149 → float(np.trapezoid(1 / (1 + 10000 * (np.linspace(0, 1, 5) - 0.3)**2), np.linspace(0, 1, 5))) = 0.010526461603951149 | Sigue | Suma los mismos cinco puntos. Lo que no está en las medidas no está en el resultado.
float(np.trapezoid([5], [0])) = 0.0 | Aparece | Con una sola medida no hay ningún trozo, y contesta 0 sin avisar.
round(float(np.trapezoid([0, 1, 2, 3, 4], [0, 0.6, 2.4, 5.4, 9.6])), 9) = 25.2 | Aparece | Las alturas van primero. Si las pones al revés, sale otro número y no se queja.
```

### Una costumbre: probar primero lo que ya sabes

Un número mal calculado no se distingue de uno bueno. Antes de fiarte de un programa que calcula algo que no sabes, dale algo que **sí** sepas: un rectángulo, un triángulo.

```python
assert trapecio(lambda x: 3, 0, 5, 10) == 15
assert abs(trapecio(lambda x: x, 0, 4, 10) - 8) < 1e-9

for n in [10, 20, 40]:
    print(n, round(trapecio(lambda t: 0.6 * t**2, 0, 4, n) - 12.8, 6))
```

```salida
10 0.064
20 0.016
40 0.004
```

La segunda parte es más fina. No solo tiene que salir bien: el error tiene que bajar **como debe**, a la cuarta parte cada vez. Si al doblar los trozos solo bajase a la mitad, habría un fallo escondido, aunque el resultado pareciera bueno.

### Cuándo escribir la tuya

Cuando los trozos se suman mientras pasan. Un contador de la luz no guarda todas las medidas del mes para sumarlas al final: tiene un total, y cada poco le añade un trozo. Son dos líneas dentro de otro programa.

## Resolver

Cuatro problemas, de menos a más, y al final una función con un fallo, para romperla. No hacen falta para seguir.

### Los litros del grifo

Llenas una piscina, y de vez en cuando apuntas qué minuto es y a cuántos litros por minuto sale el agua. No siempre cada el mismo rato. Escribe `litros`, que recibe la lista de los minutos y la de los litros por minuto, y dice cuánta agua ha salido.

```problema
clase: Usarlo
casos: litros([0, 1, 3, 6], [10, 12, 8, 0]) = 43; litros([0, 10], [5, 5]) = 50; litros([2, 4, 5], [0, 6, 0]) = 9; litros([3], [7]) = 0; litros([], []) = 0
pista: Entre cada medida y la siguiente hay un trapecio. ¿Cuánto mide de ancho?
pista: El ancho es `minutos[i + 1] - minutos[i]`. Con 4 medidas hay 3 trozos.
```

```empieza
def litros(minutos, caudal):
    total = 0
    for i in range(len(minutos) - 1):
        total += caudal[i]
    return total
```

```resuelto
def litros(minutos, caudal):
    total = 0
    for i in range(len(minutos) - 1):
        ancho = minutos[i + 1] - minutos[i]
        total += ancho * (caudal[i] + caudal[i + 1]) / 2
    return total
```

Es `np.trapezoid`, escrito por ti. Con esto se cuentan los kilómetros de un reloj que mide velocidades, y los kilovatios hora de tu casa.

### Entre el río y la carretera

Un terreno queda entre un río y una carretera. En un plano, los dos son curvas: a `x` metros de la valla, el río pasa a la altura `f(x)` del plano, y la carretera, a la altura `g(x)`. Escribe `area_entre(f, g, a, b, n)`, que mide lo que hay **entre las dos** con `n` trozos. Si se cruzan, sigue contando, sea cual sea la que va por encima.

```problema
clase: Usarlo
casos: area_entre(lambda x: 4, lambda x: x, 0, 4, 4) = 8; area_entre(lambda x: x, lambda x: 4 - x, 0, 4, 4) = 8; area_entre(lambda x: 2, lambda x: 5, 0, 10, 1) = 30; area_entre(lambda x: x * x, lambda x: x * x, 0, 3, 5) = 0; area_entre(lambda x: x * x, lambda x: x, 0, 1, 2) = 0.125
pista: `trapecio` mide lo que hay entre una curva y el 0. ¿Qué curva mide lo que hay de una a otra?
pista: La que resta las dos. Y para que nunca sea negativa, `abs`.
```

```empieza
def area_entre(f, g, a, b, n):
    return trapecio(f, a, b, n) - trapecio(g, a, b, n)
```

```resuelto
def area_entre(f, g, a, b, n):
    return trapecio(lambda x: abs(f(x) - g(x)), a, b, n)
```

Restar las dos áreas parece lo mismo, y no lo es: si se cruzan, los trozos de un lado se comen a los del otro. Hay que quitar el signo **antes** de sumar.

### Cuándo se llega

Hasta aquí te daban el tiempo y salían los metros. Ahora al revés: el velocímetro es `velocidad(t)`, y hay que recorrer unos metros. ¿Cuántos segundos hacen falta? Escribe `cuando_llega(velocidad, metros, ancho)`, que va sumando trapecios de `ancho` segundos hasta tener por lo menos esos metros, y devuelve el tiempo.

```problema
clase: Darle la vuelta
casos: cuando_llega(lambda t: 10, 100, 1) = 10; cuando_llega(lambda t: 2 * t, 100, 0.5) = 10; cuando_llega(lambda t: 0.6 * t**2, 12.8, 0.25) = 4; cuando_llega(lambda t: 3, 10, 1) = 4; cuando_llega(lambda t: 5, 0, 1) = 0
pista: No se sabe cuántos trozos harán falta. ¿`for` o `while`?
pista: Lleva dos cuentas a la vez: los metros que van y el segundo por el que vas.
```

```empieza
def cuando_llega(velocidad, metros, ancho):
    t = 0
    total = 0
    while total < metros:
        total += velocidad(t)
        t += ancho
    return t
```

```resuelto
def cuando_llega(velocidad, metros, ancho):
    t = 0
    total = 0
    while total < metros:
        total += ancho * (velocidad(t) + velocidad(t + ancho)) / 2
        t += ancho
    return t
```

Así funciona cualquier juego con cosas que se mueven: muchas veces por segundo suma un trocito y mira si ya ha llegado. En la etapa 15 harás simulaciones enteras con esto.

### Lo que mide un camino

En el mapa, el camino va de 0 a 4 kilómetros. Pero sube y baja, así que andando son más. La altura es `f(x)`, también en kilómetros. Escribe `largo(f, a, b, n)`, que parte el camino en trozos rectos y los suma.

```problema
clase: Combinarlo
casos: largo(lambda x: 0, 0, 5, 5) = 5; largo(lambda x: 0.75 * x, 0, 4, 2) = 5; largo(lambda x: abs(x - 2), 0, 4, 8) = 5.656854249492381; largo(lambda x: x * x, 0, 2, 4) = 4.6267234873447; largo(lambda x: 7, 3, 3, 2) = 0
pista: Cada trozo es el lado inclinado de un triángulo: por un lado avanza `ancho`, y por el otro sube o baja.
pista: Teorema de Pitágoras. `math.hypot(ancho, sube)`, de la ficha de Herón, lo hace.
```

```empieza
import math


def largo(f, a, b, n):
    ancho = (b - a) / n
    total = 0
    for i in range(n):
        x = a + i * ancho
        total += ancho
    return total
```

```resuelto
import math


def largo(f, a, b, n):
    ancho = (b - a) / n
    total = 0
    for i in range(n):
        x = a + i * ancho
        total += math.hypot(ancho, f(x + ancho) - f(x))
    return total
```

La forma del programa no ha cambiado: partir, medir cada trozo como si fuese recto y sumar. Cambia solo lo que se mide. Con esa forma se calculan áreas, longitudes, volúmenes y pesos.

### Hasta el final

Quien escribió esta versión no quiso calcular dónde empieza cada trozo. Va avanzando, y para al llegar al final.

```rompe
casos: trapecio(lambda x: x, 0, 4, 4) = 8.0; trapecio(lambda x: x * x, 0, 2, 2) = 3.0; trapecio(lambda x: x, 0, 1, 8) = 0.5
vale: n > 0 | Tiene que haber al menos un trozo.
rompe: lambda x: x, 0, 1, 10
pista: En los tres casos, lo que mide el trozo se guarda sin ningún error.
pista: ¿Qué trozos no puede guardar Python justos? Es lo de la balanza, en la ficha del punto flotante.
```

```rota
def trapecio(f, a, b, n):
    ancho = (b - a) / n
    total = 0
    x = a
    while x < b:
        total += ancho * (f(x) + f(x + ancho)) / 2
        x += ancho
    return total
```

Diez veces una décima dan 0,9999999999999999. Es menos que 1, así que hace un trozo de más, el número once.

Con decimales, no cuentes hasta llegar a un sitio: cuenta **cuántos pasos** das, con un entero. `range(n)` da siempre `n` vueltas. Y calcular `x` desde el principio, con `a + i * ancho`, evita además que el error se vaya acumulando.
