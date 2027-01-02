# Método de Newton
con: derivada
funcion: newton
entradas: f = lambda t: 100 - 20 * t + 0.8 * t**2, x = 0
columnas: x
entera: f, *ventana(f, visto["x"], x)
ademas: {v: [f(v), derivada(f, v)] for v in visto["x"]}
resumen: Encuentra dónde una función vale 0, siguiendo una y otra vez la cuesta que tiene en cada punto.
aprendes: a poner un tope a un bucle que podría no acabar, y a decir que no se ha llegado.
siguiente: Ya sabes pasar de los metros a la velocidad. Falta el camino de vuelta: de la velocidad a los metros.

## A mano

Un teléfono está al 100 %, y gasta 20 por hora. A ese ritmo se apaga a las 5 horas. Pero según baja la batería va ahorrando, y cada vez gasta más despacio. A las `t` horas le queda 100 − 20 × t + 0,8 × t × t. ¿**A qué hora se apaga**?

La forma torpe es calcularlo minuto a minuto, hasta que dé 0: más de 400 cuentas. La bisección lo hace en 37 vueltas, si se sabe entre qué dos horas buscar.

El teléfono hace otra cosa cuando te dice cuánto le queda. Mira **lo que queda y a qué ritmo baja ahora**, y supone que va a seguir igual. Se equivoca, porque el ritmo cambia. Pero puede volver a mirar cuando llegue esa hora:

| A las | Queda | Baja por hora | A ese ritmo aguanta | Se apagará a las |
|---|---|---|---|---|
| 0 | 100 | 20 | 5 horas | 5 |
| 5 | 20 | 12 | 1,667 horas | 6,667 |
| 6,667 | 2,222 | 9,333 | 0,238 horas | 6,905 |
| 6,905 | 0,045 | 8,952 | 0,005 horas | 6,91 |

Se apaga a las 6 horas y 55 minutos. Con cuatro miradas.

**Lo que queda, entre lo deprisa que baja.** Y lo deprisa que baja ya lo sabes medir: es la derivada.

**Ahora tú**, en papel: ¿qué número multiplicado por sí mismo da 12? Es buscar dónde vale 0 la función `x * x - 12`. Empieza en 4: ahí vale 4 y su cuesta es 8, así que hay que restarle 0,5. En 3,5 la cuesta es 7. Con una vuelta más te tiene que salir 3,464.

```respuesta
4 − 4 / 8 = 3,5. Ahí vale 3,5 × 3,5 − 12 = 0,25, así que 3,5 − 0,25 / 7 = **3,464**. Las cuatro cifras son buenas.
```

```datos
100 / 20 = 5
60 * 6.9098 > 400 = True
vueltas("biseccion(lambda t: 100 - 20 * t + 0.8 * t**2, 0, 8)") = 37
round(100 - 20 * 5 + 0.8 * 5**2, 9) = 20
round(-derivada(lambda t: 100 - 20 * t + 0.8 * t**2, 5), 6) = 12
round(20 / 12, 3) = 1.667
round(100 - 20 * (20 / 3) + 0.8 * (20 / 3) ** 2, 3) = 2.222
round(-derivada(lambda t: 100 - 20 * t + 0.8 * t**2, 20 / 3), 3) = 9.333
round(2.2222 / 9.3333, 3) = 0.238
round(20 / 3 + 2.2222 / 9.3333, 3) = 6.905
round(100 - 20 * 6.904762 + 0.8 * 6.904762**2, 3) = 0.045
round(-derivada(lambda t: 100 - 20 * t + 0.8 * t**2, 6.904762), 3) = 8.952
round(0.04535 / 8.952, 3) = 0.005
round(newton(lambda t: 100 - 20 * t + 0.8 * t**2, 0), 2) = 6.91
round(0.909830056 * 60) = 55
round(derivada(lambda x: x * x - 12, 4), 6) = 8
round(derivada(lambda x: x * x - 12, 3.5), 6) = 7
round(3.5 - (3.5**2 - 12) / 7, 3) = 3.464
round(3.5 - 0.25 / 7, 3) == round(12**0.5, 3) == 3.464 = True
```

## Predecir

`f` es la función y `x`, el punto por el que se empieza. Arriba está `derivada`, la de la ficha anterior: `newton` la usa en cada vuelta.

```partes
1-4: La cuesta en un punto, como en la ficha anterior
7: Repetir, pero no más de 50 veces
8-9: Si ahí ya vale casi 0, contestar
10: Moverse hasta donde llega a 0 a este ritmo
11: No ha llegado: decirlo
```

```predecir
pregunta: La función `x * x - 8` vale 8 en el 4, y ahí su cuesta es 8. Se llama a `newton(lambda x: x * x - 8, 4)`. ¿Cuánto vale `x` después de la primera vuelta?
respuesta: 3
comprobar: tras 1 x newton(lambda x: x * x - 8, 4)
si 1: Eso es lo que hay que moverse. ¿Desde dónde, y hacia qué lado?
si 5: La función vale más de 0 y sube hacia la derecha. El 0 está a la izquierda.
si 4: Ahí se empieza. En la primera vuelta ya se mueve.
pista: Vale 8, y cambia 8 en cada paso. ¿Cuántos pasos hay hasta el 0?
explicacion: Un paso: 8 entre 8. Se resta de 4, y queda 3. El 0 está en 2,828, así que ya no anda lejos.
```

```repaso
pregunta: Buscas dónde vale 0 la función `{f}`, y empiezas en `x = {x}`. ¿Cuánto vale `x` después de una vuelta de Newton?
comprobar: tras 1 x newton({f}, {x})
con: lambda x: x * x - 5, 5; lambda x: x * x - 3, 3; lambda x: x * x - 40, 10; lambda x: x * x - 12, 6; lambda x: x * x - 9, 1; lambda x: x * x - 20, 10; lambda x: x * x - 24, 4
pista: Necesitas la cuesta en {x}. Mira cuánto cambia la función entre un paso antes y un paso después, y divide entre 2.
explicacion: Se divide lo que vale la función entre su cuesta, y se resta de `x`. La cuesta de `x * x` menos un número es siempre el doble de `x`.
```

## Ejecutar

La curva es lo que le queda al teléfono. La recta azul sigue el ritmo de ahora, y el círculo de abajo es **la hora a la que se apagaría si no cambiase**. Debajo están todos los intentos, con las cifras que ya son buenas en azul. No sale 5 justo en el primero porque la cuesta se mide con una `h` que no es 0. La bisección necesitaba tres o cuatro vueltas para ganar una. Fíjate en cuántas gana este.

Al terminar, cambia la función por `lambda x: x**3 - 2 * x + 2` y déjala empezar en 0. No llega nunca, y sí hay un sitio donde vale 0: está algo más a la izquierda de lo que se ve. ¿Qué está pasando? Mueve el comienzo hacia la izquierda hasta que lo encuentre.

```frases
7 si veces[7] == 1: Se empieza en {x}. Hay 50 vueltas, como mucho.
7: Otra vuelta, ahora desde {round(x, 6)}.
8 si abs(f(x)) < 1e-10: En {round(x, 6)} vale {f(x)}. Es menos que el margen: ya está.
8 si abs(f(x)) < 0.001: En {round(x, 6)} vale {f(x)}. Es muy poco, pero más que el margen.
8: En {round(x, 6)} vale {round(f(x), 6)}. Todavía no es 0.
9: Se contesta con este punto.
10 si derivada(f, x) == 0: La cuesta es 0. La recta es llana, y no llega a 0 en ningún sitio.
10: La cuesta es {round(derivada(f, x), 4)}. A ese ritmo llega a 0 en {round(x - f(x) / derivada(f, x), 6)}.
11: Ha dado las 50 vueltas y no ha llegado. Se dice, en lugar de dar un número cualquiera.
fin si veces[11]: Devuelve None. Es la manera de decir «no lo he encontrado».
fin si f.__code__.co_varnames[0] == "t": Devuelve {x}. El teléfono se apaga a las {int(x)} horas y {round(x % 1 * 60)} minutos.
fin: Devuelve {x}. Ahí la función ya vale casi 0.
```

```pregunta
10 si veces[10] <= 2 and f.__code__.co_varnames[0] == "t" and 0 <= x < 6: Queda un {round(f(x), 2)} %, y baja {round(-derivada(f, x), 2)} por hora. ¿A qué hora se apaga, a este ritmo?
10 si veces[10] <= 2 and abs(f(x)) > 0.01 and abs(derivada(f, x)) > 0.01: Vale {round(f(x), 2)}, y su cuesta es {round(derivada(f, x), 2)}. ¿Dónde llega a 0 la recta?
opciones: {sorted({round(x - parte * f(x) / derivada(f, x), 2) for parte in (0.5, 1, 2)})}
respuesta: {round(x - f(x) / derivada(f, x), 2)}
comprobar: {round(x, 2)}
acierto: Sí. Está a {round(abs(f(x) / derivada(f, x)), 2)} de {round(x, 2)}: lo que vale, entre lo que cambia en cada paso.
fallo: Divide lo que vale entre lo que cambia en cada paso. Eso es lo que hay que moverse desde {round(x, 2)}.
```

```datos
newton(lambda x: x**3 - 2 * x + 2, 0) is None = True
-1.77 < newton(lambda x: x**3 - 2 * x + 2, -1) < -1.769 = True
```

## Entender

**Por qué va tan deprisa.** Ninguna cifra buena, una, tres, cinco y todas: en cuanto arranca, **se duplican en cada vuelta**, más o menos. De cerca, una curva es casi una recta, y ya viste en la ficha anterior cuánto se separan: diez veces más cerca, cien veces menos. Con `x * x - 12` se ve justo. A una décima de donde estás, la recta y la curva se separan una centésima. A una centésima, una diezmilésima. Y **lo que se separan es lo que se equivoca la vuelta siguiente**. Así que si el error es de una décima, el siguiente es de una centésima, más o menos. Después, de una diezmilésima. Y después, de una cienmillonésima. El error **se multiplica por sí mismo**, y eso duplica las cifras.

**Por qué al principio no.** Lejos de la solución, la recta no se parece a la curva, y lo que diga vale poco. El método no promete nada hasta que está cerca. Con `x**3 - 2 * x + 2` y empezando en 0, la recta lleva a `x = 1`, y desde ahí, otra vez a `x = 0`. Así las 50 veces.

**Ya lo conocías.** Busca una raíz con él, la de 12, con la función `x * x - 12`. La cuesta es siempre el doble de `x`. Desde 4, Newton da 4 − 4 / 8, que son 3,5. Herón hacía el promedio de 4 y 12 / 4, que también son 3,5. Es la misma cuenta, escrita de otra forma. Lo que allí era un truco con rectángulos aquí vale para muchas más funciones.

**Por qué 50 vueltas.** Si se empieza cerca, casi siempre llega en menos de diez. Si después de 50 no ha llegado, o da vueltas sin fin o ha empezado lejísimos, y en los dos casos conviene cambiar el comienzo. Un `while` que esperase al 0 podría no terminar.

En 1669, Isaac Newton resolvió así una sola ecuación, `x**3 - 2 * x - 5 = 0`, escribiendo en cada paso un polinomio nuevo. Joseph Raphson lo simplificó en 1690. Quien lo escribió para cualquier función, y con derivadas, fue Thomas Simpson, en 1740. Él da nombre a la última ficha de esta etapa, por un método que tampoco inventó.

```datos
vueltas("newton(lambda t: 100 - 20 * t + 0.8 * t**2, 0)") = 6
abs((4 - (4**2 - 12) / (2 * 4)) - (4 + 12 / 4) / 2) < 1e-12 = True
abs(newton(lambda x: x**3 - 2 * x - 5, 2) - 2.0945514815) < 1e-9 = True
```

```lineas
1: Define `derivada`, que mide la cuesta de una función en un punto.
2: Lo que vale un poco antes.
3: Lo que vale un poco después.
4: Lo que ha cambiado, dividido entre lo que hay de un punto al otro.
6: Define `newton`. Recibe una función y el punto por el que se empieza.
7: Repite 50 veces como mucho. El número de vuelta no se usa.
8: Mira si la función ya vale casi 0, por arriba o por abajo.
9: Si es así, entrega el punto y termina, aunque queden vueltas.
10: Divide lo que vale entre la cuesta, y lo resta. Con el teléfono la cuesta es negativa, y restar un negativo es sumar: por eso avanza.
11: Aquí solo se llega si las 50 vueltas no han bastado.
```

## Cambiar

El resultado no cuenta cómo se llegó. Escribe `camino`, que devuelve **la lista de todos los puntos** por los que pasa, desde el primero hasta el último. Si no llega, la devuelve igual: ahí es cuando más interesa verla. El código de partida ya devuelve una lista, pero solo con el último.

```cambiar
funcion: camino
pista: Hace falta una lista, que empieza con el primer punto dentro. ¿Cuántos `return` hay que cambiar?
casos: camino(lambda x: x - 3, 3) = [3]; camino(lambda x: x * x - 12, 4) = [4, 3.5, 3.4642857142857144, 3.4641016200294548, 3.4641016151377553]; camino(lambda x: x**3 - 2 * x - 5, 2) = [2, 2.1, 2.094568121104185, 2.0945514816981993, 2.0945514815423265]; len(camino(lambda x: x * x + 1, 0.5)) = 51
```

```inicio
def camino(f, x):
    for _ in range(50):
        if abs(f(x)) < 1e-10:
            return [x]
        x = x - f(x) / derivada(f, x)
    return [x]
```

```solucion
def camino(f, x):
    puntos = [x]
    for _ in range(50):
        if abs(f(x)) < 1e-10:
            return puntos
        x = x - f(x) / derivada(f, x)
        puntos.append(x)
    return puntos
```

Pruébala con `camino(lambda x: x**3 - 2 * x + 2, 0)` y verás el vaivén escrito. Cuando un programa da una respuesta rara, guardar por dónde ha pasado suele explicarlo enseguida.

## Llevar al límite

La bisección es lenta y promete llegar. Newton es rápido y no promete nada.

```limite
newton(lambda x: x * x + 1, 0.5) = None | Correcto. Esa función no vale 0 en ningún sitio. Da saltos de un lado a otro, y a las 50 vueltas lo dice.
newton(lambda t: 100 - 20 * t + 0.8 * t**2, 20) = 18.090169943749945 | Correcto, pero es otro sitio. Esa fórmula también vale 0 a las 18 horas, aunque el teléfono ya esté apagado. A cuál llega depende de dónde empieces.
newton(lambda x: x**3 - 2 * x + 2, 0) = None | Falla. Sí hay solución, en −1,769. Pero desde `x = 0` salta a `x = 1`, y desde `x = 1`, a `x = 0`.
newton(lambda x: x * x - 4, 0) = ZeroDivisionError | Falla. En `x = 0` la curva es llana. La recta también, y no llega nunca a ningún sitio.
newton(lambda x: x * x - 1000003, 1000) = None | Falla. La encuentra en dos vueltas y no se da cuenta: con números tan grandes, la función salta de un lado al otro del 0 sin bajar del margen.
newton(lambda x: x * x, 1) = 7.6293945310160385e-06 | Va despacio, y se queda a medias. La curva toca el 0 sin cruzarlo, y ahí es llana: cada vuelta solo quita la mitad del error.
```

```arreglo
caso: newton(lambda x: x**3 - 2 * x + 2, 0)
pista: Hay un método que nunca se escapa, porque tiene al 0 encerrado entre dos puntos. ¿Se pueden usar los dos a la vez?
idea: Se le da un tramo, como a la bisección, y se estrecha en cada vuelta. Si la recta lleva dentro del tramo, se le hace caso. Si lo saca fuera, se parte por la mitad.
prueba: newton_sin_salirse(lambda x: x**3 - 2 * x + 2, -3, 1) = -1.7692923542386998; newton_sin_salirse(lambda t: 100 - 20 * t + 0.8 * t**2, 0, 8) = 6.9098300562505255
cuesta: Hay que saber dos puntos en los que cambie de signo. A cambio, no se escapa nunca. Con números de más de medio millón le pasa lo que a la bisección: el margen es demasiado fino, y puede no acabar.
```

```arreglado
newton_sin_salirse
```

```arreglo
caso: newton(lambda x: x * x - 4, 0)
pista: El problema es solo ese punto. Un poco más allá ya hay cuesta.
idea: Si la cuesta es 0, se aparta una décima y sigue desde ahí.
prueba: newton_con_empujon(lambda x: x * x - 4, 0) = 2.0; newton_con_empujon(lambda t: 100 - 20 * t + 0.8 * t**2, 0) = 6.909830056250052
cuesta: Llega a uno de los dos sitios donde vale 0, el 2, y no avisa de que hay otro, el −2.
```

```arreglado
newton_con_empujon
```

```arreglo
caso: newton(lambda x: x * x - 1000003, 1000)
pista: Ya te pasó con el método de Herón. ¿Se puede pedir el margen en otra cosa que no sea lo que vale la función?
idea: En lugar de mirar si la función vale casi 0, se mira si el punto ha dejado de moverse, en proporción a lo que mide.
prueba: newton_hasta_pararse(lambda x: x * x - 1000003, 1000) = 1000.0014999988749; newton_hasta_pararse(lambda x: x * x + 1, 0.5) = None; round(newton_hasta_pararse(lambda t: 100 - 20 * t + 0.8 * t**2, 0), 9) = 6.909830056
cuesta: Una vuelta más: la última solo sirve para ver que ya no se mueve.
```

```arreglado
newton_hasta_pararse
```

**Ya sabes** resolver una ecuación de dos maneras: la que llega siempre y la que llega antes. Casi todo lo que se usa de verdad junta las dos, como `newton_sin_salirse`.

**Hoy**, para saber dónde está cada satélite de GPS, hay que resolver una ecuación que no tiene fórmula, la de Kepler. Se hace dando unas pocas vueltas, y esta es una de las maneras.

## Variantes

En cada vuelta, la oficial llama a la función cuatro veces: dos con su nombre y otras dos dentro de `derivada`. Si la función es una simulación que tarda un minuto, eso son cuatro minutos por vuelta. Las dos variantes hacen lo mismo con menos.

### Sin repetir cuentas

`f(x)` está escrito dos veces, en la línea 8 y en la 10, con el mismo `x`. Basta con guardarlo.

```variante
funcion: newton_guardando
con: derivada
tipo: Escrita de otra forma
mide: miradas = 2 + 3 + 8 + 10; miradas = 2 + 3 + 8
datos: lambda t: 100 - 20 * t + 0.8 * t**2, 0; lambda x: x**3 - 2 * x - 5, 2; lambda x: x * x - 12, 4
iguales: x > 0
```

```predecir
pregunta: Con la batería, la oficial llama a la función 21 veces. ¿Cuántas la llama esta, contando las de `derivada`?
respuesta: 16
comprobar: veces 2+3+8 newton_guardando(lambda t: 100 - 20 * t + 0.8 * t**2, 0)
si 21: Ahora se guarda. ¿Cuántas llamadas quedan en cada vuelta?
si 15: Falta la última: entra en la vuelta, mira y ve que ya ha llegado.
pista: Da cinco vueltas enteras, y entra en otra solo para comprobar que ha llegado.
explicacion: Tres en cada una de las cinco vueltas, y una más al final.
```

Es la misma mejora que en la bisección, y otra vez cuesta solo una variable. Hazlo siempre que una cuenta cara aparezca dos veces con los mismos datos.

### Con los dos últimos puntos

La cuesta se puede sacar sin mirar ningún punto nuevo. Ya tienes dos: donde estás y donde estabas. La recta que los une se parece bastante a la que hace falta. Se llama **método de la secante**.

```variante
funcion: secante
tipo: Otra idea
mide: miradas = 2 + 3 + 8 + 10; miradas = 3 + 5
datos: lambda t: 100 - 20 * t + 0.8 * t**2, 0; lambda x: x**3 - 2 * x - 5, 2; lambda x: x * x - 12, 4
iguales: x > 0
```

```predecir
pregunta: Esta llama a la función una vez por vuelta, y otra antes de empezar. Con la batería la llama 9 veces en total. ¿En cuántas vueltas entra?
respuesta: 8
comprobar: vueltas secante(lambda t: 100 - 20 * t + 0.8 * t**2, 0)
si 9: Una de esas llamadas está antes del bucle.
si 6: En esas entra la oficial. Esta apunta algo peor, y necesita más.
pista: Quita la que se hace antes de empezar.
explicacion: 8, y la oficial, 6. Da más vueltas y hace menos de la mitad del trabajo.
```

Más vueltas y menos trabajo: 9 llamadas en lugar de 21. Ya no duplica las cifras en cada vuelta: las multiplica por 1,6, más o menos. Pero cada vuelta cuesta la cuarta parte. Es la que usa `scipy` si no le das la derivada.

### Cuál usar

| Si… | Usa |
|---|---|
| Quieres entenderla, o la función es rápida | `newton` |
| La función tarda mucho en contestar | `secante` |
| Tienes la derivada escrita y no hay que medirla | `newton_guardando`, con tu derivada en lugar de `derivada` |
| Sabes entre qué dos puntos está, y tiene que llegar | `newton_sin_salirse` |
| Puede empezar en un sitio llano | `newton_con_empujon` |
| Los números son muy grandes, o muy pequeños | `newton_hasta_pararse` |
| No llega y quieres saber por qué | `camino`, la de «Cambiar» |
| Es para un programa tuyo | `optimize.newton`, o `brentq` si sabes el tramo. Se ve «En la práctica» |

## En la práctica

### Lo que se usa

`newton`, de [scipy](libreria/scipy). Se trae `optimize` entero, para no pisar tu función con la suya:

```python
from scipy import optimize

print(optimize.newton(lambda t: 100 - 20 * t + 0.8 * t**2, 0))
```

```salida
6.909830056250527
```

```python-nuevo
`from scipy import optimize`: La parte de `scipy` que resuelve ecuaciones y busca lo mejor de algo.
`optimize.newton()`: Busca dónde vale 0 una función, a partir de un primer intento.
```

### Qué hace distinto

Si solo le das la función, usa la secante. Si le das también la derivada, con `fprime=`, usa Newton. Y si no llega en 50 vueltas, el mismo tope que el tuyo, no devuelve `None`: da un error.

Además puede resolver **muchas ecuaciones a la vez**. Si el primer intento es una lista de `numpy`, cada número de la lista es una ecuación distinta.

### Cuánto se gana

Los planetas no van siempre a la misma velocidad: cerca del Sol corren más. Para saber por dónde va uno hay que resolver la **ecuación de Kepler**, que no se puede despejar. Una para cada momento:

```ventaja
pregunta: Con diez mil momentos, ¿cuánto más rápido será resolverlos todos a la vez?
una: [newton(lambda x: x - 0.5 * sin(x) - m, m) for m in momentos]
otra: optimize.newton(lambda x: x - 0.5 * np.sin(x) - todos, todos, tol=1e-12).tolist()
crece: momentos
con: 10, 100, 1000, 10000
hasta: 100000
importa: from math import sin
importa: import numpy as np
importa: from scipy import optimize
prepara: momentos = [3 * k / n for k in range(n)]
prepara: todos = np.array(momentos)
da: 3 a 300
al crecer: se dispara
explicacion: Unas diez veces, y sigue subiendo. Con diez momentos pierde, porque preparar la lista cuesta más que las cuentas. La función se llama una sola vez por vuelta y contesta las diez mil de golpe, así que cuantas más son, menos se nota.
```

### Qué límites quita

```destinos
newton(lambda x: x * x + 1, 0.5) = None → optimize.newton(lambda x: x * x + 1, 0.5) = RuntimeError | Avisa | Lo mismo que tu `None`, pero no se puede pasar por alto.
newton(lambda x: x**3 - 2 * x + 2, 0) = None → round(float(optimize.newton(lambda x: x**3 - 2 * x + 2, 0)), 9) = -1.769292354 | Desaparece | Por suerte: con la secante, los pasos son otros y no cae en el vaivén. Con otra función podría caer.
newton(lambda x: x * x - 4, 0) = ZeroDivisionError → round(float(optimize.newton(lambda x: x * x - 4, 0)), 9) = 2.0 | Desaparece | La secante empieza con dos puntos un poco separados, y entre ellos ya hay algo de cuesta.
newton(lambda x: x * x - 1000003, 1000) = None → round(float(optimize.newton(lambda x: x * x - 1000003, 1000)), 6) = 1000.0015 | Desaparece | Para cuando el punto deja de moverse, y no cuando la función baja de un margen fijo.
newton(lambda x: x * x, 1) = 7.6293945310160385e-06 → round(float(optimize.newton(lambda x: x * x, 1)), 7) = 0.0 | Desaparece | Llama a la función más del doble de veces, pero no se conforma con que la función valga casi 0: sigue hasta que el punto deja de moverse.
```

### Una costumbre: un tope, y decir que no se ha llegado

Un bucle que espera a que pase algo puede esperar para siempre. Si no estás seguro de que vaya a pasar, ponle un tope. Lo importante viene después: **qué se contesta cuando se acaba**.

```python
def cuando_vale_cero(f, x):
    donde = newton(f, x)
    if donde is None:
        return f"desde {x} no ha llegado"
    return f"vale 0 en {round(donde, 4)}"


print(cuando_vale_cero(lambda x: x * x - 12, 4))
print(cuando_vale_cero(lambda x: x * x + 1, 0.5))
```

```salida
vale 0 en 3.4641
desde 0.5 no ha llegado
```

Lo peor que se puede hacer es devolver el último `x` como si nada. Es un número con buena pinta, y quien lo reciba lo va a usar. Un `None` se nota enseguida: en cuanto intentes sumarle algo, Python se queja.

### Cuándo escribir la tuya

Cuando el método cabe dentro de tu problema. A menudo, la línea 10 se simplifica hasta quedar en casi nada, como le pasa a Herón, y el programa entero son tres líneas sin ninguna derivada. Lo vas a ver en el segundo problema.

## Resolver

Cuatro problemas, de menos a más, y al final una función con un fallo, para romperla. No hacen falta para seguir.

### Una raíz cualquiera

Unas bacterias se han multiplicado por 1024 en 5 horas, siempre al mismo ritmo. ¿Por cuánto se multiplican en una? Por 4, porque 4 × 4 × 4 × 4 × 4 es 1024. Es la raíz **quinta**. Escribe `raiz_n(x, n)`, que encuentra el número que multiplicado por sí mismo `n` veces da `x`.

```problema
clase: Usarlo
casos: raiz_n(1024, 5) = 4; raiz_n(2, 2) = 1.4142135623730951; raiz_n(81, 4) = 3; raiz_n(10, 3) = 2.154434690031884; raiz_n(1, 7) = 1; raiz_n(343, 3) = 7
pista: Newton busca dónde algo vale 0. ¿Qué función vale 0 justo en la raíz?
pista: `lambda r: r**n - x`. Y como primer intento, el propio `x`.
```

```empieza
def raiz_n(x, n):
    return newton(lambda r: r * r - x, x)
```

```resuelto
def raiz_n(x, n):
    return newton(lambda r: r**n - x, x)
```

Prueba también `raiz_n(1024, 10)`, que debería dar 2. Da `None`. Empieza en 1024, y desde tan lejos cada vuelta solo quita una décima parte: se acaban las 50 antes de llegar. Con un primer intento mejor sale enseguida.

### Dividir sin dividir

Un ordenador multiplica mucho más deprisa de lo que divide. ¿Se puede calcular **1 entre `a`** sin ninguna división? Sí: es donde vale 0 la función `1 / x - a`. Y al simplificar la línea 10 con esa función desaparecen la derivada y todas las divisiones. Queda solo esto: `x = x * (2 - a * x)`. Escribe `inverso(a, x)`, que empieza en `x` y para cuando `a * x` es casi 1.

```problema
clase: Darle la vuelta
casos: inverso(7, 0.1) = 0.14285714285714285; inverso(3, 0.5) = 0.3333333333333333; inverso(0.5, 1) = 2; inverso(1, 1) = 1; inverso(4, 0.25) = 0.25
pista: No hace falta llamar a `newton`: solo repetir esa cuenta. ¿Hasta cuándo?
pista: Mientras `abs(1 - a * x)` sea mayor que un margen, como `1e-12`.
```

```empieza
def inverso(a, x):
    while abs(1 - a * x) > 1e-12:
        x = x / 2
    return x
```

```resuelto
def inverso(a, x):
    while abs(1 - a * x) > 1e-12:
        x = x * (2 - a * x)
    return x
```

Para 1 entre 7, desde 0,1, bastan cinco vueltas. Así se dividen los números larguísimos: el programa con el que se han calculado billones de cifras de π no divide, hace esto. Hay que empezar con un número positivo y menor que 2 entre `a`. Si no, se escapa y no vuelve.

### A dónde se llega

Una función puede valer 0 en varios sitios, y desde cada comienzo se llega a uno. Escribe `destinos(f, comienzos)`, que prueba todos los comienzos de la lista y devuelve los sitios **distintos** a los que llega, en el orden en que aparecen y redondeados a 6 decimales. Los comienzos que no llegan no cuentan.

```problema
clase: Combinarlo
casos: destinos(lambda x: x**3 - 6 * x + 2, [-4, 0, 4]) = [-2.601679, 0.339877, 2.261802]; destinos(lambda x: x * x - 4, [1, 5, 9]) = [2.0]; destinos(lambda x: x * x + 1, [0.5]) = []; destinos(lambda x: x**3 - 2 * x + 2, [0, -1, -3]) = [-1.769292]; destinos(lambda x: x * x - 4, [-3, 3, -7]) = [-2.0, 2.0]
pista: Para cada comienzo hay tres posibilidades: que no llegue, que llegue a un sitio que ya está en la lista o que llegue a uno nuevo.
pista: Para saber si ya está, `buscar(lista, x)`, de la etapa 4: da `None` si no lo encuentra. Redondea **antes**: desde dos comienzos distintos, la última cifra casi nunca coincide.
```

```empieza
def destinos(f, comienzos):
    lista = []
    for x in comienzos:
        lista.append(newton(f, x))
    return lista
```

```resuelto
def destinos(f, comienzos):
    lista = []
    for x in comienzos:
        donde = newton(f, x)
        if donde is not None:
            donde = round(donde, 6)
            if buscar(lista, donde) is None:
                lista.append(donde)
    return lista
```

Si a cada comienzo le pones un color según a dónde llega, y pruebas miles muy juntos, sale un dibujo con unos bordes llenos de detalles que no se acaban nunca. Es un **fractal**. En la etapa 15 dibujarás uno.

### Sin medir la cuesta

La función es un polinomio, dado por sus coeficientes: `[1, 0, -2, -5]` es x³ − 2x − 5. Aquí no hay que medir la cuesta, porque hay una regla exacta: **cada coeficiente se multiplica por su exponente, y el último se quita**. La cuesta es `[3, 0, -2]`, o sea 3x² − 2. Escribe `cero_exacto(coeficientes, x)`, que hace Newton así. `evaluar(coeficientes, x)`, la regla de Horner, ya la tienes.

```problema
clase: Combinarlo
casos: cero_exacto([1, 0, -2, -5], 2) = 2.0945514815423265; cero_exacto([2, -3], 10) = 1.5; cero_exacto([1, 0, 1], 0.5) = None; cero_exacto([1, 0, -12], 4) = 3.4641016151377544; cero_exacto([1, -6, 11, -6], 5) = 3; round(cero_exacto([1, 0, -4], 1000000000000), 9) = 2
pista: Primero la lista de la cuesta. Con `n` coeficientes, el exponente del primero es `n - 1`, y va bajando.
pista: Después, `newton` tal cual, cambiando `f(x)` por `evaluar(coeficientes, x)` y `derivada(f, x)` por `evaluar(cuesta, x)`.
```

```empieza
def cero_exacto(coeficientes, x):
    return newton(lambda x: evaluar(coeficientes, x), x)
```

```resuelto
def cero_exacto(coeficientes, x):
    grado = len(coeficientes) - 1
    cuesta = []
    for i in range(grado):
        cuesta.append(coeficientes[i] * (grado - i))
    for _ in range(50):
        valor = evaluar(coeficientes, x)
        if abs(valor) < 1e-10:
            return x
        x = x - valor / evaluar(cuesta, x)
    return None
```

Es la ecuación con la que Newton explicó su método. Aquí ya no hay ninguna `h` que elegir, y las cifras se duplican de verdad en cada vuelta.

### Hasta que valga 0

Quien escribió esta versión no entendía el margen. Si se busca dónde la función vale 0, se pregunta si vale 0.

```rompe
casos: newton(lambda x: x - 3, 0) = 3.0; newton(lambda x: 2 * x - 8, 1) = 4.0; newton(lambda x: x * x - 16, 4) = 4
vale: True | Sirve cualquier función.
rompe: lambda x: x * x - 20, 10
pista: En los tres casos la solución es un número entero, y Python lo guarda justo.
pista: Prueba con una solución que tenga infinitas cifras. ¿Puede dar 0 exacto?
```

```rota
def derivada(f, x, h=1e-6):
    antes = f(x - h)
    despues = f(x + h)
    return (despues - antes) / (2 * h)


def newton(f, x):
    for _ in range(50):
        if f(x) == 0:
            return x
        x = x - f(x) / derivada(f, x)
    return None
```

Llega a la mejor respuesta posible en seis vueltas, y se pasa las otras 44 mirando el mismo número, que no da 0 justo. Al final contesta que no la ha encontrado.

Lo que se calcula con decimales no se compara con `==`. Se pregunta si está lo bastante cerca. Y lo peor de este fallo es que **a veces funciona**: con las pruebas más fáciles, siempre.
