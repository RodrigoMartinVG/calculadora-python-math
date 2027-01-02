# Método de Euler
funcion: euler
entradas: f = lambda t, y: -0.1 * (y - 20), y = 90, t0 = 0, t1 = 20, pasos = 5
columnas: i, t, y
ademas: {"curva": runge_kutta(f, y, t0, t1, 80)}
resumen: Dice cómo estará algo más tarde, sabiendo solo a qué ritmo está cambiando ahora.
aprendes: a avanzar en el tiempo a pasos pequeños, y a saber cuánto te equivocas por hacerlo.
siguiente: Euler mira a qué ritmo cambia una vez, y se lo cree durante todo el paso. ¿Y si mirara también a mitad de camino? Con cuatro miradas, el error de este café baja de cuatro grados a seis milésimas.

## A mano

Te sirves un café a 90 grados en una cocina a 20 y te llaman por teléfono. **¿A cuánto estará cuando vuelvas, dentro de 20 minutos?**

No sabes la temperatura de dentro de un rato. Pero sí sabes **cómo cambia ahora**: un café pierde cada minuto más o menos la décima parte de lo que le sobra. Le sobran 70 grados, así que ahora mismo pierde 7 por minuto.

A ese ritmo, en diez minutos estaría como la cocina. Y en veinte, a 50 bajo cero. Está claro que no es así: **según se enfría, pierde menos**. El ritmo solo vale para un rato.

Así que se va a ratos. Cada cuatro minutos se vuelve a mirar:

- Está a 90. Pierde 7 por minuto: en cuatro minutos, 28. Queda a **62**.
- Está a 62. Ahora le sobran 42, y pierde 4,2 por minuto: en cuatro minutos, 16,8. Queda a **45,2**.
- Y así otras tres veces: 35,12, 29,07 y **25,44**.

```dibujo
cafe
```

**Ahora tú.** Otro café está a 60 grados en la misma cocina. Con pasos de cinco minutos, ¿a cuánto estará dentro de diez?

```respuesta
Le sobran 40, y pierde 4 por minuto: en cinco minutos, 20. Queda a 40. Ahora le sobran 20, y pierde 2 por minuto: en otros cinco, 10. A los diez minutos está a **30** grados.
```

```datos
euler(lambda t, y: -0.1 * (y - 20), 90, 0, 20, 1)[-1] == -50 = True
[round(y, 2) for y in euler(lambda t, y: -0.1 * (y - 20), 90, 0, 20, 5)] == [90, 62, 45.2, 35.12, 29.07, 25.44] = True
euler(lambda t, y: -0.1 * (y - 20), 60, 0, 10, 2) == [60, 40, 30] = True
```

## Predecir

La función no sabe nada de cafés. Recibe otra función, `f(t, y)`, que contesta a una sola pregunta: **a esta hora y con este valor, ¿a qué ritmo cambia?** Para el café es `-0.1 * (y - 20)`: la décima parte de lo que sobra, y con menos, porque baja.

```partes
2: Cuánto dura cada paso
3: El camino empieza donde estamos
5: Qué hora es al empezar el paso
6: Lo que había, más lo que cambia en ese rato
8: Todos los sitios por los que ha pasado
```

```predecir
pregunta: El mismo café, con un solo paso de 20 minutos. ¿A cuántos grados dice que está?
respuesta: -50
comprobar: da euler(lambda t, y: -0.1 * (y - 20), 90, 0, 20, 1)[-1]
si 20: Ahí se quedaría un café de verdad. Este programa se cree el ritmo del principio durante los 20 minutos.
si -140: Eso es lo que pierde. ¿Y cuánto había?
si 83: Eso sería con un paso de un minuto. Aquí `h` vale 20.
pista: `h` vale 20, y al empezar pierde 7 grados por minuto.
explicacion: 90 − 20 × 7. Un café a 50 bajo cero en una cocina a 20. El programa no avisa: hace la cuenta que se le ha pedido.
```

```predecir
pregunta: ¿Cuántos números hay en la lista que devuelve si da 5 pasos?
respuesta: 6
comprobar: da len(euler(lambda t, y: 1, 0, 0, 10, 5))
si 5: Antes del primer paso ya hay uno en la lista.
pista: Mira lo que hay en `camino` antes de entrar en el bucle.
explicacion: El del comienzo y uno por cada paso. Es lo de los postes y las vallas: entre 6 postes hay 5 vallas.
```

```repaso
pregunta: Algo vale {y} en el momento {t0} y cambia siempre al mismo ritmo, `{f}`. ¿Cuánto vale en el momento {t1}?
comprobar: da euler({f}, {y}, {t0}, {t1}, {pasos})[-1]
con: lambda t, y: 3, 10, 0, 4, 2; lambda t, y: -5, 100, 0, 8, 4; lambda t, y: 2, 7, 1, 11, 5; lambda t, y: -1, 50, 5, 15, 2; lambda t, y: 10, 0, 2, 6, 4; lambda t, y: 4, 30, 0, 5, 1
pista: Lo que había, más el ritmo por el tiempo que pasa.
explicacion: Si el ritmo no cambia, da igual cuántos pasos se den: un solo paso ya es exacto. Los pasos hacen falta cuando el ritmo cambia por el camino.
```

## Ejecutar

La línea fina es el café de verdad. La otra es la del programa: tramos rectos, cada uno con la cuesta que había al empezarlo.

```frases
2: De {t0} a {t1} hay {t1 - t0} minutos. ¿Cuánto dura cada uno de los {pasos} pasos?
3: Cada paso dura {h} minutos. Se empieza en {y}.
4 si veces[4] == 1: Empieza el camino.
4 si veces[4] > pasos: Ya ha llegado al minuto {t1}.
4: Ahora vale {round(y, 2)}. ¿Queda otro paso?
5: Otro paso. ¿Qué hora es?
6: Minuto {round(t, 2)}. Hay {round(y, 2)}, y cambia {round(f(t, y), 2)} por minuto. En {round(h, 2)} minutos, {round(h * f(t, y), 2)}.
7: Ahora vale {round(y, 2)}. Se apunta.
8: Se acabó el tiempo.
fin: Devuelve {valor}. Al final quedan {round(valor[-1], 2)}.
```

```pregunta
6 si h != 1 and round(f(t, y), 2) and veces[6] <= 3: Hay {round(y, 2)}, y cambia {round(f(t, y), 2)} por minuto. ¿Cuánto habrá dentro de {round(h, 2)} minutos?
opciones: {sorted([round(y + h * f(t, y), 2), round(y + f(t, y), 2), round(y - h * f(t, y), 2)])}
respuesta: {round(y + h * f(t, y), 2)}
comprobar: {round(luego(7)["y"], 2)}
acierto: Sí: {round(y, 2)} y {round(h * f(t, y), 2)} más.
fallo si dicha == round(y + f(t, y), 2): Eso será dentro de un minuto, y el paso dura {round(h, 2)}.
fallo: Va al revés. Si el ritmo es {"negativo, baja" if f(t, y) < 0 else "positivo, sube"}.
```

Cambia el número de pasos y mira cómo se pega a la curva. Después mueve la barra del principio. ¿Qué pasa si el café está más frío que la cocina?

## Entender

**Por qué funciona.** Una curva, vista muy de cerca, parece recta. Si el paso es pequeño, el ritmo casi no cambia mientras dura, y creerse que es fijo cuesta poco. Después se vuelve a mirar y se corrige el rumbo.

**Por qué con el doble de pasos se equivoca la mitad.** El café de verdad acaba a 29,47 grados:

| Pasos | 5 | 10 | 20 | 40 | 80 |
|---|---|---|---|---|---|
| Dice | 25,44 | 27,52 | 28,51 | 29,00 | 29,24 |
| Error | 4,03 | 1,96 | 0,96 | 0,48 | 0,24 |

En cada paso se sale un poco de la curva. Si el paso dura la mitad, se sale **cuatro veces menos**: tiene la mitad de tiempo para separarse, y la curva se tuerce la mitad. Pero hay el doble de pasos. Un cuarto, dos veces, es la mitad.

Está bien saberlo, y también que es lento: cada cifra más de precisión cuesta diez veces más pasos.

**De dónde sale.** Leonhard Euler lo publicó en 1768, y así se han seguido durante siglos las cosas que se mueven: con papel, a pasos. En 1962, antes de dar la primera vuelta de Estados Unidos a la Tierra, el astronauta John Glenn no se fiaba del ordenador nuevo. Pidió que Katherine Johnson repitiera las cuentas a mano. Cuando ella dijo que estaban bien, despegó.

```lineas
1: Recibe el ritmo, lo que hay al empezar, a qué hora se empieza, a qué hora se acaba y en cuántos pasos.
2: Lo que dura cada paso. Se suele llamar `h`.
3: El camino, que de momento es solo el comienzo.
4: Una vuelta por paso.
5: La hora a la que empieza este paso. Se cuenta desde el principio, y no sumando `h` cada vez: así no se acumulan errores.
6: Toda la idea está aquí: lo que había, más el tiempo por el ritmo.
7: Se guarda. Sin esto solo se sabría el final.
8: El camino entero.
```

```datos
[round(euler(lambda t, y: -0.1 * (y - 20), 90, 0, 20, n)[-1], 2) for n in (5, 10, 20, 40, 80)] == [25.44, 27.52, 28.51, 29.0, 29.24] = True
round(20 + 70 * math.exp(-2), 2) = 29.47
[round(20 + 70 * math.exp(-2) - euler(lambda t, y: -0.1 * (y - 20), 90, 0, 20, n)[-1], 2) for n in (5, 10, 20, 40, 80)] == [4.03, 1.96, 0.96, 0.48, 0.24] = True
```

## Cambiar

Casi nunca se pregunta «¿a cuánto estará?», sino **«¿cuándo podré beberlo?»**. Escribe `hasta_que_baje`, que recibe el ritmo, lo que hay, cuánto dura cada paso y una meta. Empieza a contar en la hora 0 y devuelve **cuánto tarda** en llegar a la meta o pasarla. Si ya está, 0.

```cambiar
funcion: hasta_que_baje
pista: Ya no se sabe cuántos pasos van a ser. ¿Qué bucle sirve cuando se sabe hasta cuándo, pero no cuántas veces? Y además de `y`, ahora hay que llevar la hora.
casos: hasta_que_baje(lambda t, y: -0.1 * (y - 20), 90, 1, 50) = 9; hasta_que_baje(lambda t, y: -0.1 * (y - 20), 90, 0.5, 50) = 8.5; hasta_que_baje(lambda t, y: -2, 10, 1, 0) = 5; hasta_que_baje(lambda t, y: -2, 10, 1, 50) = 0; hasta_que_baje(lambda t, y: -2 * t, 100, 1, 30) = 9; hasta_que_baje(lambda t, y: -2 * t, 100, 0.5, 30) = 9.0
```

```inicio
def hasta_que_baje(f, y, h, meta):
    t = 0
    for _ in range(10):
        y = y + h * f(t, y)
        t = t + h
    return t
```

```solucion
def hasta_que_baje(f, y, h, meta):
    t = 0
    while y > meta:
        y = y + h * f(t, y)
        t = t + h
    return t
```

Hay metas a las que no llega nunca: 20 grados, los de la cocina, y todo lo que esté por debajo. Cada vez está más cerca y cada vez va más despacio. Con esas, el bucle no acaba.

## Llevar al límite

```limite
euler(lambda t, y: -0.1 * (y - 20), 90, 0, 20, 0) = ZeroDivisionError | Correcto. Sin pasos no se va a ninguna parte, y avisa.
euler(lambda t, y: 2, 10, 5, 0, 5) = [10, 8.0, 6.0, 4.0, 2.0, 0.0] | Correcto. Empieza en el minuto 5 y acaba en el 0. También sabe ir hacia atrás: `h` sale negativo.
euler(lambda t, y: -3 * y, 70, 0, 10, 4) = [70, -455.0, 2957.5, -19223.75, 124954.375] | Falla. Una gota de café que ha caído en la mesa: le sobran 70 grados, y se enfría mucho más deprisa que la taza. A los diez minutos tendría que estar como la mesa, y según esto le sobran 125 000.
round(euler(lambda t, y: -0.1 * (y - 20), 90, 0, 20, 5)[-1], 2) = 25.44 | Falla. Son 29,47. Se equivoca en cuatro grados, y no dice nada.
```

```arreglo
caso: euler(lambda t, y: -3 * y, 70, 0, 10, 4)
pista: Pierde 210 grados por minuto, y el paso dura dos minutos y medio. Se pasa de largo, y desde el otro lado se vuelve a pasar. ¿Y si se usara el ritmo que hay al **final** del paso, y no el del principio?
idea: Al final del paso le sobrará menos, así que el ritmo será más tranquilo. El problema es que no se sabe: para tener el ritmo del final hace falta la `y` del final, que es lo que se busca. Se le pide a `newton`, el de la etapa 5: qué `y` hace que las dos cosas cuadren.
prueba: [round(y, 3) for y in euler_hacia_atras(lambda t, y: -3 * y, 70, 0, 10, 4)] = [70, 8.235, 0.969, 0.114, 0.013]; [round(y, 2) for y in euler_hacia_atras(lambda t, y: -0.1 * (y - 20), 90, 0, 20, 5)] = [90, 70.0, 55.71, 45.51, 38.22, 33.02]
cuesta: En cada paso `newton` da varias vueltas. Y no es más exacto: el café le sale a 33,02, casi igual de lejos pero por arriba. Solo compensa si algo cambia muy deprisa. Con cantidades de millones, `newton` no llega a la precisión que se le pide, y falla.
```

```arreglado
euler_hacia_atras
```

```arreglo
caso: round(euler(lambda t, y: -0.1 * (y - 20), 90, 0, 20, 5)[-1], 2)
pista: Con 5 pasos da 25,44, y con 10, 27,52. Sabes que el segundo se equivoca más o menos la mitad que el primero. Con esas tres cosas, ¿dónde está la respuesta buena?
idea: Si la segunda está a la mitad de distancia, lo que falta por andar es lo mismo que hay entre las dos. Así que se anda otra vez: la segunda, más la diferencia. Dos respuestas malas dan una buena.
prueba: round(euler_afinado(lambda t, y: -0.1 * (y - 20), 90, 0, 20, 5)[-1], 2) = 29.59; round(euler_afinado(lambda t, y: -0.1 * (y - 20), 90, 0, 20, 10)[-1], 2) = 29.5; euler_afinado(lambda t, y: 2, 0, 0, 4, 2) = [0, 4.0, 8.0]
cuesta: El triple de pasos. Pero con 15 se equivoca en 12 centésimas, y a Euler solo le harían falta unos 160 para eso.
```

```arreglado
euler_afinado
```

**Ya sabes** predecir el futuro de algo sin saber su fórmula: basta con saber cómo cambia. Y sabes cuánto te equivocas: la mitad, con el doble de pasos.

**Hoy** muchas de las imágenes que hace un ordenador a partir de una frase salen así. Empieza con puntos de colores al azar, una red le dice hacia dónde cambiar cada uno, y avanza un paso. Veinte o treinta pasos después hay un gato. En los programas que usan Stable Diffusion, uno de los métodos que se pueden elegir se llama «Euler».

```datos
round(20 + 70 * math.exp(-2) - euler(lambda t, y: -0.1 * (y - 20), 90, 0, 20, 160)[-1], 2) == 0.12 = True
```

## Variantes

Las dos hacen lo mismo que la oficial. La primera esconde un fallo muy común. La segunda no tiene bucle.

### Decir cuánto dura el paso

Parece más natural decir «de minuto en minuto» que «en veinte pasos». Así que se recibe `h`, y se avanza mientras no se llegue a la hora.

```variante
funcion: euler_sumando
tipo: Escrita de otra forma
llama: euler_sumando(f, y, t0, t1, (t1 - t0) / pasos)
mide: pasos = 6; pasos = 5
datos: lambda t, y: -0.1 * (y - 20), 90, 0, 20, 5; lambda t, y: 1, 0, 0, 1, 10; lambda t, y: 1, 0, 0, 1, 100
iguales: pasos in (1, 2, 4, 8, 16) and t0 < t1
```

```predecir
pregunta: De 0 a 1, con pasos de una décima, ¿cuántos pasos da?
respuesta: 11
comprobar: veces 5 euler_sumando(lambda t, y: 1, 0, 0, 1, 0.1)
si 10: Diez décimas son 1. Pero ¿cuánto vale en Python `0.1` sumado diez veces?
pista: Acuérdate de la etapa 5: `0.1` no es justo una décima.
explicacion: Sumando diez veces una décima sale 0.9999999999999999, que todavía es menor que 1. Así que da otro paso, y acaba en 1,1.
```

El fallo es traicionero: con medio minuto va bien y con una décima, no. Y no da ningún error, solo un número de más. Por eso la oficial cuenta **pasos**, que son enteros, y de ahí saca la hora.

```datos
euler(lambda t, y: 1, 0, 0, 1, 10)[-1] == 0.9999999999999999 = True
```

### Sin bucle

Euler es «coge lo que llevas y añádele algo», una vez por cada hora. Eso ya tiene nombre: `accumulate`, el de las sumas que se van acumulando. Solo hay que decirle cómo se junta lo que llevas con lo siguiente.

```variante
funcion: euler_de_golpe
tipo: Escrita de otra forma
mide: líneas ejecutadas = todas; líneas ejecutadas = todas
datos: lambda t, y: -0.1 * (y - 20), 90, 0, 20, 5; lambda t, y: 2 * t, 0, 0, 10, 50
iguales: 0 < pasos <= 20
```

```predecir
pregunta: Con 5 pasos, la lista `horas` tiene 5 números. ¿Cuántos devuelve la función?
respuesta: 6
comprobar: da len(euler_de_golpe(lambda t, y: 1, 0, 0, 10, 5))
si 5: `initial=y` también sale en la lista, el primero.
pista: ¿Qué pone `initial`?
explicacion: El del comienzo, que es `initial`, y uno por cada hora.
```

```python-nuevo
`accumulate(horas, junta, initial=y)`: Con una función en medio, ya no suma: le da a esa función lo que lleva y el siguiente, y lo que devuelve es lo que lleva ahora.
```

Hace lo mismo, paso a paso, aunque no se vea. Que salgan muchas menos líneas no quiere decir que trabaje menos: lo que falta está dentro de `accumulate`, y tarda parecido. Es más corta, y también más difícil de leer: hay que saber qué hace `accumulate` con una función de dos datos. Para aprender, la oficial.

### Cuál usar

| Si… | Usa |
|---|---|
| Quieres ver qué pasa, y te da igual un poco de error | `euler` |
| Solo sabes cuánto dura el paso | `euler_sumando`, con cuidado: puede dar uno de más. Mejor calcular cuántos son y usar la oficial |
| Algo cambia muy deprisa y explota | `euler_hacia_atras`, un arreglo de «Llevar al límite» |
| Quieres más cifras sin escribir nada nuevo | `euler_afinado`, el otro |
| Te gusta sin bucles | `euler_de_golpe` |
| Quieres muchas cifras | `runge_kutta`, de la ficha que viene |

## En la práctica

### Lo que se usa

La misma función. Lo que cambia es lo que se le da: en lugar de una taza, un arreglo de NumPy con todas las que haya.

```python
import numpy as np


def cafe(t, y):
    return -0.1 * (y - 20)


tazas = np.array([90, 60, 20, 5])
euler(cafe, tazas, 0, 20, 100)[-1].round(2)
```

```salida
array([29.28, 25.3 , 20.  , 18.01])
```

No hay que cambiar ni una letra de `euler`. Solo suma y multiplica, y un arreglo sabe sumarse y multiplicarse. La taza de 5 grados estaba más fría que la cocina, y se ha ido calentando. La de 20 no se ha movido.

### Qué hace distinto

Nada: es el mismo método y se equivoca lo mismo. Pero el bucle de Python da 100 vueltas, tanto si hay cuatro tazas como si hay un millón. Las tazas las recorre NumPy por dentro.

Es lo que se hace para saber el tiempo que hará: el aire se parte en millones de cajas, y cada paso las mueve todas a la vez.

### Cuánto se gana

```ventaja
pregunta: Con 10 000 tazas, ¿cuánto más rápido será pasárselas todas juntas?
una: [round(euler(cafe, y, 0, 20, 20)[-1], 6) for y in tazas]
otra: euler(cafe, np.array(tazas), 0, 20, 20)[-1].round(6)
crece: tazas
con: 10, 100, 1000, 10000
hasta: 50000
importa: import random
importa: import numpy as np
importa: def cafe(t, y):
importa:     return -0.1 * (y - 20)
prepara: tazas = [random.uniform(5, 95) for _ in range(n)]
da: 8 a 800
al crecer: se dispara
explicacion: Unas decenas de veces. Con diez tazas no compensa. Cuantas más hay, más se gana, porque las vueltas de Python son siempre las mismas 20. Pero no sin fin: con muchísimas, casi todo el tiempo son ya las cuentas de NumPy, y se queda en unas decenas.
```

### Qué límites quita

Ninguno de los dos: el método es el mismo. Esos los quita la ficha que viene.

```destinos
euler(lambda t, y: -3 * y, 70, 0, 10, 4) = [70, -455.0, 2957.5, -19223.75, 124954.375] → euler(lambda t, y: -3 * y, np.array([70.0]), 0, 10, 4)[-1].tolist() = [124954.375] | Sigue | Explota igual, en todas las gotas a la vez.
round(euler(lambda t, y: -0.1 * (y - 20), 90, 0, 20, 5)[-1], 2) = 25.44 → euler(lambda t, y: -0.1 * (y - 20), np.array([90.0]), 0, 20, 5)[-1].round(2).tolist() = [25.44] | Sigue | Se equivoca en los mismos cuatro grados.
float(euler(lambda t, y: y**2, np.array([1.0]), 0, 20, 20)[-1][0]) = inf | Aparece | Algo que crece sin freno llega a números que no caben. Con un número suelto, `y**2` da un error, `OverflowError`. NumPy pone infinito y sigue.
```

### Una costumbre: que una función no mire fuera

La función del café lleva un 20 dentro. Para otra cocina, lo cómodo es sacarlo a una variable. Y entonces pasa esto:

```python
cocina = 20


def cafe(t, y):
    return -0.1 * (y - cocina)


print(round(euler(cafe, 90, 0, 20, 5)[-1], 2))
cocina = 5
print(round(euler(cafe, 90, 0, 20, 5)[-1], 2))
```

```salida
25.44
11.61
```

Dos llamadas **idénticas** dan cosas distintas. Mirando la línea no hay forma de saber por qué. `cafe` lee una variable de fuera, y cualquiera puede cambiarla, a cien líneas de distancia. En un cuaderno es peor: depende de qué bloque se ejecutó antes.

Lo que una función necesita se le da. Como `euler` solo acepta funciones de dos datos, se escribe una que **fabrica** la del café:

```python
def cafe_en(cocina):
    return lambda t, y: -0.1 * (y - cocina)


print(round(euler(cafe_en(20), 90, 0, 20, 5)[-1], 2))
print(round(euler(cafe_en(5), 90, 0, 20, 5)[-1], 2))
```

```salida
25.44
11.61
```

Ahora la diferencia está a la vista, en la propia llamada.

### Cuándo escribir la tuya

Para aprender, y para jugar: son siete líneas y se entienden. También cuando hay que dar millones de pasos baratos y da igual una cifra más o menos, como en un videojuego. Para todo lo demás está lo que viene en la próxima ficha.

## Resolver

Cuatro problemas, de menos a más, y al final una función con un fallo, para romperla. No hacen falta para seguir.

### La bañera sin tapón

Abres el grifo y te olvidas de poner el tapón. Cada minuto entran `grifo` litros, y por el desagüe se va **la décima parte de los que haya**: cuanto más llena, más deprisa se vacía. Escribe `banera`, que recibe los litros que hay, los que echa el grifo por minuto y cuántos minutos pasan. Va de minuto en minuto, y devuelve los litros que hay al final.

```problema
clase: Usarlo
casos: banera(0, 12, 1) = 12.0; banera(0, 12, 2) = 22.8; round(banera(0, 12, 30), 1) = 114.9; round(banera(200, 12, 30), 1) = 123.4; round(banera(100, 0, 10), 1) = 34.9; banera(120, 12, 50) = 120.0
pista: Este código se cree el ritmo del principio todo el rato. Con un minuto acierta. ¿Qué cambia en el segundo?
pista: Es el café con otros números. El ritmo es lo que entra menos lo que sale, `grifo - 0.1 * agua`, y hay tantos pasos como minutos.
```

```empieza
def banera(litros, grifo, minutos):
    return litros + minutos * (grifo - 0.1 * litros)
```

```resuelto
def banera(litros, grifo, minutos):
    return euler(lambda t, agua: grifo - 0.1 * agua, litros, 0, minutos, minutos)[-1]
```

Con 12 litros por minuto, empiece como empiece, acaba en 120: ahí se va tanto como entra. Si en la bañera caben 150, no se desborda nunca. Es lo mismo que le pasa al café con los 20 grados, a la pintura de una pared que se seca o a la cantidad de medicina de quien toma una pastilla al día.

```datos
round(euler(lambda t, agua: 12 - 0.1 * agua, 0, 0, 200, 200)[-1], 2) = 120
```

### El cotilleo del instituto

En un instituto hay `personas` alumnos, y `saben` de ellos ya conocen un cotilleo. Cada uno se lo cuenta a `ritmo` personas al día. Pero a veces se lo cuenta a alguien que ya lo sabía, y eso no suma: solo cuenta la parte que no lo sabe, `1 - y / personas`.

Escribe `rumor`, que recibe los tres números y devuelve **en qué día lo sabe ya la mitad**. Usa `euler`, con 1000 pasos para 100 días: diez al día.

```problema
clase: Darle la vuelta
casos: rumor(1000, 1, 1) = 7.2; rumor(1000, 10, 1) = 4.8; rumor(100000, 1, 1) = 12.1; rumor(1000, 1, 0.5) = 14.1; rumor(1000, 500, 1) = 0.0
pista: Este código supone que solo lo cuentan los primeros. ¿Y los que se enteran el lunes, qué hacen el martes?
pista: Haz el camino entero con `euler` y el ritmo `ritmo * y * (1 - y / personas)`. Después busca en qué puesto está el primero que llega a la mitad. Cada puesto es una décima de día.
```

```empieza
def rumor(personas, saben, ritmo):
    return (personas / 2 - saben) / (saben * ritmo)
```

```resuelto
def rumor(personas, saben, ritmo):
    camino = euler(lambda t, y: ritmo * y * (1 - y / personas), saben, 0, 100, 1000)
    for i, y in enumerate(camino):
        if y >= personas / 2:
            return i / 10
```

En un instituto de 1000, siete días. Y en una ciudad de 100 000, cien veces más grande, ¿setecientos? No: **doce**. Al principio parece que no pasa nada, y de repente lo sabe todo el mundo. Con la misma fórmula se sigue el comienzo de una epidemia, y por eso los primeros días valen tanto.

### La taza del escritorio

Encuentras una taza de café en un escritorio vacío. Está a `ahora` grados, y la cafetera lo sirve a `servido`. Escribe `hace_cuanto`, que devuelve cuántos minutos lleva ahí. La oficina está a 20 grados y el café pierde cada minuto la décima parte de lo que le sobra. Que no se equivoque en más de dos o tres décimas.

```problema
clase: Darle la vuelta
casos: abs(hace_cuanto(40, 90) - 12.5) <= 0.2 = True; abs(hace_cuanto(60, 90) - 5.6) <= 0.2 = True; abs(hace_cuanto(21, 90) - 42.5) <= 0.3 = True; abs(hace_cuanto(30, 70) - 16.1) <= 0.2 = True; abs(hace_cuanto(90, 90)) <= 0.1 = True
pista: Este código mira a cuánto estará la taza en los próximos 100 minutos. Nunca llega a los 90 grados: se enfría. ¿Hacia dónde hay que ir?
pista: `t1` puede ser negativo: `euler(cafe, ahora, 0, -100, 1000)` va hacia atrás, y la taza se calienta. Busca el primero que llega a `servido`. También se puede empezar en `servido` y contar hasta que baje.
```

```empieza
def hace_cuanto(ahora, servido):
    camino = euler(lambda t, y: -0.1 * (y - 20), ahora, 0, 100, 1000)
    for i, y in enumerate(camino):
        if y >= servido:
            return i / 10
    return 100
```

```resuelto
def hace_cuanto(ahora, servido):
    camino = euler(lambda t, y: -0.1 * (y - 20), ahora, 0, -100, 1000)
    for i, y in enumerate(camino):
        if y >= servido:
            return i / 10
```

Quien investiga un crimen hace esta cuenta con la temperatura del cuerpo para saber a qué hora fue. Y quien estudia los planetas la hace para saber cuándo hubo un eclipse hace dos mil años. Si se sabe cómo cambia algo, **el pasado se calcula igual que el futuro**.

### A cuánto hay que servirlo

Te gusta el café a una temperatura, y tardas unos minutos en llegar a tu mesa. Escribe `a_cuanto_servirlo`, que recibe cuántos minutos tardas y a cuántos grados lo quieres, y devuelve a cuántos tiene que salir. La oficina sigue a 20 grados. Usa 1000 pasos.

```problema
clase: Combinarlo
casos: abs(a_cuanto_servirlo(10, 60) - 128.7) < 0.5 = True; abs(a_cuanto_servirlo(5, 50) - 69.5) < 0.5 = True; abs(a_cuanto_servirlo(20, 29.47) - 90) < 0.5 = True; abs(a_cuanto_servirlo(2, 70) - 81.1) < 0.5 = True; abs(a_cuanto_servirlo(5, 20) - 20) < 0.5 = True
pista: Este código supone que pierde siempre 7 grados por minuto. Pero eso es solo a 90 grados.
pista: Si pruebas con una temperatura, `euler` te dice a cuánto llega. Sobra o falta. Buscar el número con el que no sobra ni falta es lo que hace `biseccion`, de la etapa 5, entre 20 y 1000 grados. Hay otro camino más corto: hacia atrás, como en el problema anterior.
```

```empieza
def a_cuanto_servirlo(minutos, quiero):
    return quiero + 7 * minutos
```

```resuelto
def a_cuanto_servirlo(minutos, quiero):
    def sobra(servido):
        return euler(lambda t, y: -0.1 * (y - 20), servido, 0, minutos, 1000)[-1] - quiero

    return biseccion(sobra, 19, 1000)
```

Para beberlo a 60 grados diez minutos después tendría que salir a 129, y el agua hierve a 100. No se puede: hace falta una taza con tapa. A probar un comienzo, ver dónde acaba y corregir se le llama **método del disparo**, porque es lo que hace quien apunta con un cañón.

### La hora, contando pasos

Quien la escribió vio que la hora es «cuántos pasos llevo, por lo que dura cada uno». En los tres casos de abajo acierta.

```rompe
casos: euler(lambda t, y: 2, 5, 0, 10, 2) = [5, 15.0, 25.0]; euler(lambda t, y: 2 * t, 0, 0, 3, 3) = [0, 0.0, 2.0, 6.0]; euler(lambda t, y: -0.5 * y, 8, 3, 5, 2) = [8, 4.0, 2.0]
rompe: lambda t, y: 2 * t, 0, 1, 3, 2
vale: isinstance(pasos, int) and 0 < pasos <= 1000 | Los pasos son un número entero, de 1 a 1000.
pista: En el primer caso la hora da igual, porque el ritmo es siempre 2. ¿Y en el tercero?
pista: En el único donde la hora importa, ¿a qué hora se empieza?
```

```rota
def euler(f, y, t0, t1, pasos):
    h = (t1 - t0) / pasos
    camino = [y]
    for i in range(pasos):
        t = i * h
        y = y + h * f(t, y)
        camino.append(y)
    return camino
```

Falta el `t0`. Solo se nota si se dan **las dos cosas a la vez**: que el ritmo dependa de la hora y que no se empiece en la hora 0. Los casos probaban como mucho una, y ninguno las dos. Pasa a menudo: los fallos que sobreviven a las pruebas suelen vivir donde se cruzan dos cosas que se probaron por separado.
