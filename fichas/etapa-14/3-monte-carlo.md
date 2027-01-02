# Monte Carlo
funcion: estimar_pi
entradas: puntos = 40, semilla = 1
columnas: x, y, dentro
resumen: Averigua cuánto vale π viendo caer gotas de lluvia, sin medir ningún círculo.
aprendes: a contestar con dados lo que no sabes calcular, y a decir cuánto te puedes equivocar.
siguiente: Simular da muchos números, y muchos números no dicen nada hasta que se resumen. En la próxima entra una estrella de fútbol en un bar, y todo el mundo pasa a ser rico.

## A mano

En un patio cuadrado hay una fuente redonda que llega justo a las cuatro paredes. **¿Qué parte del patio ocupa?** No tienes con qué medirla. Y empieza a llover.

Las gotas caen en cualquier sitio, sin preferencias. Así que **cuantas más gotas caigan en la fuente, más grande es**. Miras el suelo cuando han caído 40:

- 30 han caído en la fuente, y 10 fuera.
- 30 de 40 son tres cuartas partes. La fuente ocupa, más o menos, el 75 % del patio.

Ya has medido un área contando. Y ahí dentro está π. Un círculo de radio 1 mide π, y el cuadrado que lo rodea, de lado 2, mide 4. Así que la fuente ocupa π de cada 4, y **π es cuatro veces la parte que cae dentro**: 4 × 0,75 = **3**.

No es 3,14. Pero con 40 gotas no está mal.

**Ahora tú.** En otra lluvia cayeron 100 gotas, y 80 dieron en la fuente. ¿Cuánto sale π? ¿Te fías más de esta que de la otra?

```respuesta
4 × 80 / 100 = **3,2**. De esta te puedes fiar algo más: cuantas más gotas, menos pesa la casualidad. Pero con cien todavía baila mucho, y las dos se equivocan ya en la segunda cifra.
```

```datos
4 * 30 / 40 = 3
estimar_pi(40, 1) = 3
round(4 * 80 / 100, 9) == 3.2 = True
abs(3.2 - math.pi) < abs(3 - math.pi) = True
```

## Predecir

El programa mira solo **una esquina** del patio: un cuadrado de lado 1, con un cuarto de la fuente. La parte que ocupa es la misma, y así basta con dos números entre 0 y 1 para cada gota: los de `.random()`, donde todos tienen las mismas posibilidades.

```partes
1: Trae el azar de Python
4: El dado, y las que han caído dentro
7: Dónde cae la gota
9: Si cae en la fuente, se cuenta
11: Cuatro veces la parte que ha caído dentro
```

¿Por qué `x * x + y * y <= 1`? La distancia de la gota al centro de la fuente se saca con Pitágoras, como en los vectores de la etapa 3. Está dentro si esa distancia no pasa de 1.

```predecir
pregunta: De 10 gotas, 9 caen dentro. ¿Qué devuelve?
respuesta: 3.6
comprobar: da estimar_pi(10, 1)
si 0.9: Esa es la parte que cae dentro. Falta el 4 de la última línea.
si 3.14: Eso es lo que vale π. El programa no lo sabe: solo cuenta gotas.
si 36: Falta dividir entre las gotas que han caído.
pista: Es la línea 11, con 9 dentro y 10 en total.
explicacion: 4 × 9 / 10. Con diez gotas solo pueden salir once resultados, y ninguno es 3,14.
```

```predecir
pregunta: Con 100 gotas se equivoca en unas 13 centésimas. ¿Cuántas gotas harían falta para equivocarse diez veces menos?
respuesta: 10000
comprobar: veces 7 estimar_pi(100 * 10**2, 1)
si 1000: Con diez veces más gotas, el error solo baja unas tres veces.
si 110: Diez gotas más no se notan.
pista: Para equivocarse la mitad hacen falta cuatro veces más gotas. Para un tercio, nueve veces más.
explicacion: Cien veces más. Cada cifra nueva de π cuesta cien veces más gotas que la anterior.
```

```repaso
pregunta: Con {puntos} gotas, el resultado se equivoca un poco. ¿Cuántas gotas hacen falta para equivocarse, más o menos, la mitad?
comprobar: veces 7 estimar_pi({puntos} * 2**2, {semilla})
con: 15, 1; 50, 2; 100, 3; 250, 4; 1000, 5; 2000, 6
pista: Con el doble de gotas no basta.
explicacion: Cuatro veces más. El error baja con la raíz cuadrada de las gotas: para partirlo por 2 hacen falta 2 × 2 veces más, y para partirlo por 10, 10 × 10.
```

## Ejecutar

Arriba, la esquina del patio con su cuarto de fuente. Debajo, lo que va saliendo después de cada gota, y una línea donde está π.

```frases
4: Prepara el dado.
5: Todavía no ha caído ninguna.
6 si veces[6] == 1: Empieza a llover. Van a caer {puntos}.
6 si veces[6] > puntos: Ya han caído las {puntos}.
6: Van {veces[6] - 1} gotas y {dentro} dentro. De momento, π sale {round(4 * dentro / (veces[6] - 1), 2)}.
7: Otra gota. ¿A qué altura de la pared de abajo cae?
8: ¿Y a qué altura de la otra pared?
9: Ha caído en ({round(x, 2)}, {round(y, 2)}). ¿Está a menos de 1 de la esquina?
10: Sí: {round(x * x + y * y, 2)} no pasa de 1. Una más dentro.
11: Cuatro veces la parte que ha caído dentro: 4 × {dentro} / {puntos}.
fin: Devuelve {valor}. Con otras {puntos} gotas podría haber salido otra cosa.
```

```pregunta
9: La gota ha caído en ({round(x, 2)}, {round(y, 2)}). ¿Está en la fuente?
opciones: {["Dentro", "Fuera"]}
respuesta: {"Dentro" if x * x + y * y <= 1 else "Fuera"}
comprobar: {"Dentro" if linea == 10 else "Fuera"}
acierto si x * x + y * y <= 1: Sí. {round(x, 2)}² + {round(y, 2)}² = {round(x * x + y * y, 2)}, que no pasa de 1.
acierto: Sí, fuera. {round(x, 2)}² + {round(y, 2)}² = {round(x * x + y * y, 2)}, más de 1.
fallo si dicha == "Dentro": Juntas se pasan: {round(x, 2)}² + {round(y, 2)}² = {round(x * x + y * y, 2)}.
fallo: No llega al borde: {round(x, 2)}² + {round(y, 2)}² = {round(x * x + y * y, 2)}.
```

Ve hasta el final y pide otra lluvia varias veces. Fíjate en lo que cambia el resultado. Después haz lo mismo con más gotas.

## Entender

**Por qué funciona.** Cada gota es una pregunta con dos respuestas, dentro o fuera. Una sola no dice nada. Pero si la fuente ocupa el 78,5 % del patio, de muchas gotas caerá dentro más o menos el 78,5 %. Nadie ha calculado nada: se ha preguntado muchas veces y se ha contado.

**Cuánto fiarse.** El error baja con la raíz cuadrada de las gotas: cuatro veces más gotas, la mitad de error. Esto es lo que se equivoca, de media:

| Gotas | 10 | 100 | 1000 | 10 000 | 100 000 |
|---|---|---|---|---|---|
| Error | 0,41 | 0,13 | 0,04 | 0,01 | 0,004 |

Por eso nadie calcula π así. Sirve para aprender el método con algo que ya se sabe. El método se usa con lo que **no** tiene fórmula: cuánta gente hará cola, si una avería parará la fábrica, cuánto puede perder un banco.

**De dónde sale.** En 1946, el matemático Stanislaw Ulam se recuperaba de una enfermedad haciendo solitarios. Quiso saber cuántos se ganan, no consiguió calcularlo y pensó: ¿y si juego cien y cuento? Lo habló con John von Neumann, que tenía cerca uno de los primeros ordenadores. El nombre es por el casino.

```lineas
1: Trae la librería del azar.
3: La semilla va la última, y se puede no poner.
4: Un generador propio.
5: Las gotas que han caído dentro.
6: Una vuelta por gota. El `_` dice que el número de la vuelta no se usa.
7: Lo lejos que cae de una pared.
8: Lo lejos que cae de la otra. Es otro número al azar: no puede ser el mismo.
9: La distancia a la esquina, al cuadrado. Comparar con 1 ahorra la raíz, porque la raíz de 1 es 1.
10: Una más.
11: La parte que ha caído dentro, por 4.
```

```datos
math.isclose(math.pi / 4, 0.785, abs_tol=0.001) = True
```

## Cambiar

Una fuente, un lago o **lo que hay debajo de una curva**: todo es un área, y se mide igual. Escribe `area_al_azar`, que recibe una función, dónde empieza y dónde acaba, una altura que la curva no pasa, cuántas gotas caen y la semilla. Las gotas caen en el rectángulo que va de `a` a `b` y de 0 a `alto`.

```cambiar
funcion: area_al_azar
pista: `suerte.random()` va de 0 a 1. ¿Cómo se estira para que vaya de `a` a `b`? Y el resultado ya no es cuatro veces la parte que cae dentro, sino el área de todo el rectángulo por esa parte.
casos: area_al_azar(lambda x: 2, 0, 5, 2, 50, 1) = 10.0; abs(area_al_azar(lambda x: x * x, 0, 3, 9, 20000, 1) - 9) < 0.5 = True; abs(area_al_azar(lambda x: x, 2, 6, 10, 20000, 2) - 16) < 0.8 = True; area_al_azar(lambda x: -1, 0, 5, 2, 50, 3) = 0.0
```

```inicio
import random


def area_al_azar(f, a, b, alto, puntos, semilla=None):
    suerte = random.Random(semilla)
    dentro = 0
    for _ in range(puntos):
        x = suerte.random()
        y = suerte.random()
        if y <= f(x):
            dentro += 1
    return dentro / puntos
```

```solucion
import random


def area_al_azar(f, a, b, alto, puntos, semilla=None):
    suerte = random.Random(semilla)
    dentro = 0
    for _ in range(puntos):
        x = a + (b - a) * suerte.random()
        y = alto * suerte.random()
        if y <= f(x):
            dentro += 1
    return (b - a) * alto * dentro / puntos
```

`simpson`, la de la etapa 5, hace lo mismo mucho mejor si la curva es suave. Pero esta no necesita que lo sea. Le basta con poder preguntar, en cada punto, **¿dentro o fuera?**

## Llevar al límite

```limite
estimar_pi(0) = ZeroDivisionError | Correcto. Si no llueve no se sabe nada, y avisa.
sorted({estimar_pi(1, semilla) for semilla in range(20)}) = [0.0, 4.0] | Correcto. Con una sola gota solo puede salir 0 o 4. Ninguna se parece a π, pero la media de muchas, sí.
estimar_pi(10, 1) = 3.6 | Falla. Está muy lejos, y lo dice igual de tranquila que si hubiera usado un millón. Un resultado al azar sin su margen no vale.
estimar_pi(100000, 1) = 3.13784 | Falla. Cien mil gotas, y ya se equivoca en la segunda cifra detrás de la coma.
```

```arreglo
caso: estimar_pi(10, 1)
pista: Se sabe cuántas gotas han caído y qué parte ha ido dentro. Con eso basta para decir cuánto puede variar.
idea: Devolver dos números: el resultado y su margen. De cada 100 lluvias, en unas 95 π queda dentro de ese margen. La cuenta es la de las encuestas, cuando dicen «con un error de tres puntos arriba o abajo».
prueba: estimar_pi_con_margen(100, 1) = (3.2, 0.32); estimar_pi_con_margen(10, 1) = (3.6, 0.758946638440411); estimar_pi_con_margen(400, 1) = (3.09, 0.1676872088145068)
cuesta: Con muy pocas gotas el margen engaña. Si todas caen dentro, dice que es 0.
```

```arreglado
estimar_pi_con_margen
```

```arreglo
caso: estimar_pi(100000, 1)
pista: El azar deja huecos donde no cae ninguna gota y montones donde caen muchas. ¿Y si cada trozo de suelo recibe la suya?
idea: Dividir el patio en baldosas y que caiga una gota en cada una, en un sitio al azar de la baldosa. Ya no puede haber huecos. Solo queda la duda en las baldosas del borde, que son pocas.
prueba: round(estimar_pi_repartiendo(100000, 1), 4) = 3.1418; estimar_pi_repartiendo(1, 2) in (0.0, 4.0) = True; abs(estimar_pi_repartiendo(10000, 5) - 3.1416) < 0.01 = True
cuesta: Hay que saber cuántas gotas van a caer antes de empezar. Y si no hacen un cuadrado justo, sobran unas pocas.
```

```arreglado
estimar_pi_repartiendo
```

**Ya sabes** contestar repitiendo y contando, cuánto cuesta cada cifra y que un resultado al azar se da siempre con su margen.

**Hoy** se usa para el tiempo que hará, para las escenas de las películas de dibujos, donde cada punto de luz rebota al azar, y para saber cuánta radiación llega a un tumor.

## Variantes

La primera no usa el azar. La segunda usa la mitad, y se equivoca menos.

### Sin azar, baldosa a baldosa

Si lo que se quiere es repartir bien las gotas, ¿para qué tirar dados? Se mira el centro de cada baldosa, y ya está.

```variante
funcion: estimar_pi_en_rejilla
tipo: Otra idea
mide: gotas miradas = 7; puntos mirados = 8
datos: 100, 1; 1000, 1; 10000, 1
compara: abs(una - otra) < 1.5
iguales: puntos >= 30
```

```predecir
pregunta: Con `puntos = 30`, ¿cuántos puntos mira?
respuesta: 25
comprobar: veces 8 estimar_pi_en_rejilla(30)
si 30: Hay tantas filas como columnas. ¿Se puede hacer un cuadrado con 30?
si 36: Serían 6 por 6, y se pasa de los 30 que se han pedido.
si 900: `lado` no es 30, sino su raíz.
pista: `raiz(30)` da 5.
explicacion: 5 filas de 5. Se usa el cuadrado más grande que cabe en 30.
```

Con mil puntos se equivoca en cinco milésimas, y la lluvia, en unas cuatro centésimas. Aquí gana, y además sale siempre lo mismo. ¿Entonces para qué el azar? Porque cada gota son solo dos números. Si cada tirada fuera **una tarde en un bar con diez clientes**, para mirar diez posibilidades de cada uno harían falta 10 000 000 000 casillas. Al azar le da igual: con mil tardes, el error es el que es.

```datos
10**10 = 10000000000
round(abs(estimar_pi_en_rejilla(1000) - math.pi), 3) == 0.005 = True
```

### Medir en lugar de contar

La oficial tira dos dados, y al final solo apunta un sí o un no. Esta tira uno, el de la `x`, y mide la altura de la fuente en ese sitio. La media de las alturas es el área.

```variante
funcion: estimar_pi_por_alturas
tipo: Otra idea
mide: líneas ejecutadas = todas; líneas ejecutadas = todas
datos: 100, 1; 1000, 1; 10000, 1
compara: abs(una - otra) < 1.5
iguales: puntos >= 30
```

```predecir
pregunta: Con 100 puntos, la oficial saca 200 números al azar. ¿Cuántos saca esta?
respuesta: 100
comprobar: veces 7 estimar_pi_por_alturas(100, 1)
si 200: Aquí la `y` no se tira: se calcula a partir de la `x`.
si 101: La última vez que se llega al `for` ya no hay otra vuelta.
pista: ¿Cuántas veces se llama a `suerte.random()` en cada vuelta?
explicacion: Uno por punto. Y aun así se equivoca casi la mitad que la oficial, porque una altura dice más que un sí o un no.
```

Es una regla que vale para cualquier simulación: **lo que se pueda calcular, se calcula. Los dados, solo para lo demás.**

### Cuál usar

| Si… | Usa |
|---|---|
| Solo puedes preguntar «¿dentro o fuera?» | `estimar_pi`, y `area_al_azar` para otras formas |
| Se lo vas a contar a alguien | `estimar_pi_con_margen`, un arreglo de «Llevar al límite» |
| Quieres más cifras con las mismas gotas | `estimar_pi_repartiendo`, el otro |
| Cada tirada son uno, dos o tres números | `estimar_pi_en_rejilla`, sin azar |
| Una parte se puede calcular | `estimar_pi_por_alturas` |
| Quieres saber cuánto vale π | `math.pi` |

## En la práctica

Las simulaciones se escriben a mano, porque cada una cuenta una historia distinta. Lo que se coge hecho son los dados, y que caigan todos a la vez.

### Lo que se usa

NumPy. Hace un millón de gotas de un golpe y las mira todas en una línea:

```python
import numpy as np

suerte = np.random.default_rng(1)
x, y = suerte.random((2, 1_000_000))
float(4 * np.mean(x * x + y * y <= 1))
```

```salida
3.142592
```

```python-nuevo
`np.random.default_rng()`: El generador de azar de NumPy. Entre paréntesis, la semilla.
`.random((2, 1000))`: En NumPy, una tabla de números al azar entre 0 y 1, con las filas y las columnas que se pidan.
`np.mean()`: La media de todos. Si son síes y noes, la parte de síes, porque cada sí cuenta como 1.
```

Para el margen está SciPy. Se le dice cuántas han caído dentro y cuántas han caído, y da los dos extremos de la parte:

```python
from scipy import stats

[round(4 * float(extremo), 2) for extremo in stats.binomtest(9, 10).proportion_ci()]
```

```salida
[2.22, 3.99]
```

```python-nuevo
`stats.binomtest()`: Una cuenta de síes: cuántos han salido y de cuántos.
`.proportion_ci()`: Entre qué dos números estará, 95 de cada 100 veces, la parte de verdad.
```

Con 9 de 10 gotas, π está entre 2,22 y 3,99. Es mucho, y es lo que se sabe con diez gotas.

### Qué hace distinto

No hay bucle a la vista: cada operación se hace con el millón entero. A cambio, el millón entero tiene que caber en la memoria. Para mil millones se hace por tandas, y de cada una se guarda solo cuántas han caído dentro.

### Cuánto se gana

```ventaja
pregunta: Con 100 000 gotas, ¿cuánto más rápido será NumPy?
una: round(estimar_pi(n))
otra: round(lluvia(n))
crece: gotas
con: 1000, 10000, 100000
hasta: 1000000
importa: import numpy as np
importa: def lluvia(n):
importa:     x, y = np.random.default_rng().random((2, n))
importa:     return float(4 * np.mean(x * x + y * y <= 1))
da: 2.5 a 200
al crecer: se detiene
explicacion: Unas diez veces. Parece mucho, pero una cifra más de π cuesta cien veces más gotas: en el mismo tiempo, NumPy solo te da media cifra más.
```

### Qué límites quita

```destinos
estimar_pi(10, 1) = 3.6 → [round(4 * float(parte), 2) for parte in stats.binomtest(9, 10).proportion_ci()] = [2.22, 3.99] | Desaparece | SciPy da los dos extremos del margen, y también sirve con pocas gotas.
estimar_pi(100000, 1) = 3.13784 → float(4 * np.mean((stats.qmc.Halton(2, scramble=False).random(100000) ** 2).sum(axis=1) <= 1)) = 3.14208 | Desaparece | `stats.qmc` da puntos que parecen al azar y que nunca dejan huecos. El error baja de cuatro milésimas a media.
```

### Una costumbre: decidir antes cuántas tiradas vas a hacer

Con el azar hay una trampa muy fácil, y casi nunca se hace a propósito: mirar cómo va, y parar **cuando sale lo que esperabas**.

```python
import random


def hasta_que_cuadre(semilla):
    suerte = random.Random(semilla)
    gotas = dentro = 0
    while gotas < 10 or abs(4 * dentro / gotas - 3.1416) > 0.0005:
        gotas += 1
        if suerte.random() ** 2 + suerte.random() ** 2 <= 1:
            dentro += 1
    return gotas, 4 * dentro / gotas


print(hasta_que_cuadre(0))
print(hasta_que_cuadre(1))
print(hasta_que_cuadre(2))
```

```salida
(396, 3.1414141414141414)
(177, 3.1412429378531073)
(3824, 3.1412133891213387)
```

Las dos primeras dan tres decimales buenos con menos de cuatrocientas gotas. Parece magia, y es mentira: con esas gotas, lo normal es equivocarse en varias centésimas. Solo se ha esperado el momento. La tercera tarda más, pero también llega: **esperando, siempre acaba cuadrando**.

Pasó de verdad. En 1901, Mario Lazzarini publicó que había tirado una aguja 3408 veces al suelo y que le salía π con **seis** decimales. Para eso harían falta millones de millones de tiradas. Casi seguro que iba mirando, y paró a tiempo.

El número de tiradas se decide antes de empezar, y se dice. Y lo que salga, sale.

### Cuándo escribir la tuya

Casi siempre. Nadie ha escrito la función que simula tu panadería un sábado, y suele ocupar quince líneas. Lo que no hay que escribir son los dados.

## Resolver

Cuatro problemas, de menos a más, y al final una función con un fallo, para romperla. No hacen falta para seguir. Como hay azar, los casos piden que el resultado se acerque, y no que sea uno exacto.

### La apuesta del caballero

En el siglo XVII, el caballero de Méré apostaba a que, **tirando un dado cuatro veces, sale al menos un seis**. Escribe `gana_la_apuesta`, que recibe cuántas tiradas tiene cada apuesta, cuántas veces se juega y la semilla. Devuelve en qué parte de las veces gana: 0,5 si es la mitad.

```problema
clase: Usarlo
casos: abs(gana_la_apuesta(4, 20000, 1) - 0.518) < 0.015 = True; abs(gana_la_apuesta(1, 20000, 2) - 1 / 6) < 0.015 = True; gana_la_apuesta(0, 10, 1) = 0.0; gana_la_apuesta(200, 50, 3) = 1.0; abs(gana_la_apuesta(10, 20000, 4) - 0.838) < 0.015 = True
pista: Este código hace la cuenta que hacía el caballero: un sexto por cada tirada. ¿Qué daría con seis tiradas? ¿Y con siete?
pista: No hace falta ninguna cuenta. Repite `veces` veces: tira el dado `tiradas` veces y, si alguna es un 6, apunta una ganada. `suerte.randrange(1, 7)` es un dado.
```

```empieza
def gana_la_apuesta(tiradas, veces, semilla=None):
    return tiradas / 6
```

```resuelto
import random


def gana_la_apuesta(tiradas, veces, semilla=None):
    suerte = random.Random(semilla)
    ganadas = 0
    for _ in range(veces):
        if any(suerte.randrange(1, 7) == 6 for _ in range(tiradas)):
            ganadas += 1
    return ganadas / veces
```

Gana el 51,8 % de las veces: poco, pero suficiente. Después cambió la apuesta a un doble seis con dos dados en 24 tiradas. Le parecía lo mismo, y se cuenta que empezó a perder: ahí se gana el 49,1 %. Le preguntó a Pascal, Pascal escribió a Fermat, y de esas cartas, de 1654, salió el cálculo de probabilidades.

```datos
round(100 * (1 - (5 / 6) ** 4), 1) = 51.8
round(100 * (1 - (35 / 36) ** 24), 1) = 49.1
```

### Cuánta tierra hay en la isla

Tienes el mapa de una isla, un cuadrado de `lado` kilómetros, y una función `es_tierra(x, y)` que dice si en ese punto hay tierra o mar. Escribe `isla`, que recibe la función, el lado, cuántos puntos se miran y la semilla. Devuelve cuántos kilómetros cuadrados de tierra hay.

```problema
clase: Usarlo
casos: isla(lambda x, y: True, 10, 50, 1) = 100.0; isla(lambda x, y: False, 10, 50, 1) = 0.0; abs(isla(lambda x, y: x < 5, 20, 20000, 1) - 100) < 8 = True; abs(isla(lambda x, y: (x - 5) ** 2 + (y - 5) ** 2 < 9, 10, 20000, 2) - 28.27) < 2 = True; abs(isla(lambda x, y: y > x, 4, 20000, 3) - 8) < 0.3 = True
pista: Este código solo mira una esquina del mapa, de un kilómetro por un kilómetro. ¿Cómo se llega a todo el cuadrado?
pista: Cada coordenada es `lado * suerte.random()`. Y el resultado es la parte que cae en tierra por lo que mide el mapa entero.
```

```empieza
import random


def isla(es_tierra, lado, puntos, semilla=None):
    suerte = random.Random(semilla)
    en_tierra = 0
    for _ in range(puntos):
        if es_tierra(suerte.random(), suerte.random()):
            en_tierra += 1
    return en_tierra / puntos
```

```resuelto
import random


def isla(es_tierra, lado, puntos, semilla=None):
    suerte = random.Random(semilla)
    en_tierra = 0
    for _ in range(puntos):
        if es_tierra(lado * suerte.random(), lado * suerte.random()):
            en_tierra += 1
    return lado * lado * en_tierra / puntos
```

Aquí no hay fórmula posible: la costa tiene la forma que tiene. Y la función no sabe nada de islas. Cámbiala por «¿es un sitio con cobertura?» o «¿se inunda si el río sube dos metros?», y sirve igual.

### A cuánta gente hay que preguntar

En una encuesta de sí o no, cada persona es una gota. Preguntando a 100, el margen es de **10 puntos** arriba o abajo. Escribe `a_cuantos_preguntar`, que recibe el margen que se quiere, en puntos, y devuelve cuántas personas hacen falta. Si no sale un número entero, el siguiente.

```problema
clase: Darle la vuelta
casos: a_cuantos_preguntar(10) = 100; a_cuantos_preguntar(5) = 400; a_cuantos_preguntar(1) = 10000; a_cuantos_preguntar(3) = 1112; a_cuantos_preguntar(20) = 25
pista: Este código da 200 para un margen de 5. ¿Basta con el doble de gente para equivocarse la mitad?
pista: Hacen falta 2 × 2 veces más. En general, para un margen `10 / margen` veces menor, ese número por sí mismo, por 100. Y después se redondea hacia arriba.
```

```python-nuevo
`math.ceil()`: El entero siguiente. `math.ceil(2.1)` es 3, y `math.ceil(3)`, también.
```

```empieza
def a_cuantos_preguntar(margen):
    return 1000 // margen
```

```resuelto
import math


def a_cuantos_preguntar(margen):
    return math.ceil((100 / margen) ** 2)
```

Por eso casi todas las encuestas preguntan a unas mil personas: dan tres puntos de margen. Bajar a uno costaría nueve veces más. Y fíjate en lo que **no** aparece en la cuenta: cuánta gente vive en el país. Mil personas sirven igual para una ciudad que para un continente, si se eligen de verdad al azar. Esa es la parte difícil.

### El álbum de cromos

En cada sobre viene un cromo, y todos salen igual de a menudo. Al principio todos te sirven, y al final casi ninguno. Escribe `sobres`, que recibe cuántos cromos tiene el álbum, cuántos álbumes se simulan y la semilla. Devuelve cuántos sobres hay que abrir **de media** para llenarlo.

```problema
clase: Combinarlo
casos: sobres(1, 10, 1) = 1.0; abs(sobres(2, 5000, 1) - 3) < 0.15 = True; abs(sobres(10, 2000, 2) - 29.3) < 1.5 = True; abs(sobres(50, 500, 3) - 225) < 12 = True
pista: Este código abre tantos sobres como cromos hay. ¿Seguro que con eso se llena?
pista: Para un álbum: abre sobres hasta que en un conjunto haya tantos cromos distintos como tiene el álbum, y cuéntalos. Después repítelo y haz la media.
```

```empieza
import random


def sobres(cromos, albumes, semilla=None):
    suerte = random.Random(semilla)
    abiertos = 0
    for _ in range(albumes):
        tengo = set()
        for _ in range(cromos):
            tengo.add(suerte.randrange(cromos))
            abiertos += 1
    return abiertos / albumes
```

```resuelto
import random


def sobres(cromos, albumes, semilla=None):
    suerte = random.Random(semilla)
    abiertos = 0
    for _ in range(albumes):
        tengo = set()
        while len(tengo) < cromos:
            tengo.add(suerte.randrange(cromos))
            abiertos += 1
    return abiertos / albumes
```

Con 50 cromos son unos 225 sobres, y los últimos 50 son para un solo cromo, el que falta. Por eso se inventó cambiar los repetidos. La misma cuenta dice cuántas pruebas al azar hay que hacer para pasar por todos los casos.

### En porcentaje

Quien la escribió quiso trabajar con porcentajes, que se entienden mejor: 75 %, 80 %… En los cuatro casos de abajo acierta.

```rompe
casos: estimar_pi(10, 1) = 3.6; estimar_pi(100, 1) = 3.2; estimar_pi(50, 2) = 2.72; estimar_pi(20, 1) = 3.4
rompe: 30, 1
vale: isinstance(puntos, int) and 0 < puntos <= 100000 | Las gotas son un número entero, de 1 a 100 000.
pista: ¿Qué tienen en común 10, 20, 50 y 100?
pista: Con esas, el porcentaje sale redondo. ¿Con cuántas gotas no?
```

```rota
import random


def estimar_pi(puntos, semilla=None):
    suerte = random.Random(semilla)
    dentro = 0
    for _ in range(puntos):
        x = suerte.random()
        y = suerte.random()
        if x * x + y * y <= 1:
            dentro += 1
    porcentaje = 100 * dentro // puntos
    return 4 * porcentaje / 100
```

`//` tira los decimales a medio camino, y lo que se pierde se multiplica después por 4. Con un millón de gotas seguiría dando como mucho dos decimales, por muchas que cayeran. Es la misma regla que en la etapa 5: **se redondea solo al final**, al enseñar el resultado.
