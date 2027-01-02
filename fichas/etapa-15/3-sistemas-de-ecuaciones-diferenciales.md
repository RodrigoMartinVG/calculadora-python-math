# Sistemas de ecuaciones diferenciales
funcion: simular
entradas: f = lambda t, estado: [estado[1], -9.8 * math.sin(estado[0])], estado = [1.2, 0], t0 = 0, t1 = 2, pasos = 20
columnas: cambios, estado
ademas: variantes.simular_fino(f, estado, t0, t1, pasos)
resumen: El método de Euler con varios números que dependen unos de otros. Vale para un columpio, un planeta o una epidemia.
aprendes: a decidir qué números hacen falta para saber lo que viene después.
siguiente: Aquí todo cambia a pasitos. Hay cosas que cambian de golpe, una vez al año, como los peces de un estanque. En la próxima, una cuenta de una línea que nadie sabe predecir.

## A mano

Alguien hace una foto de un columpio y te pregunta dónde estará dentro de una décima de segundo. **Con la foto no se puede saber**: no dice si va o si viene.

```dibujo
fotos
```

Falta un número: a qué velocidad va. Con los dos, el ángulo y la velocidad, ya se puede seguir. Juntos son el **estado**: todo lo que hay que saber ahora para saber qué viene después. Como una partida guardada.

Y cada uno cambia según el otro:

- El ángulo cambia al ritmo que diga la velocidad.
- La velocidad cambia según el ángulo: el peso tira hacia abajo, y tira más cuanto más apartado está. En números, con una cuerda de un metro, `-9.8 * sin(ángulo)`.

Los ángulos van en radianes: 1 son unos 57 grados. Se suelta desde 1, parado, y se dan pasos de una décima:

1. Estado: [1; 0]. El ángulo no cambia, porque está parado. La velocidad cambia a −8,25 por segundo.
2. En una décima: [1; −0,82]. El ángulo **sigue en 1**, pero ahora ya va hacia abajo.
3. Ahora el ángulo sí cambia, a −0,82 por segundo: [0,92; −1,65].
4. Y otra vez: [0,75; −2,43].

Es Euler, dos veces a la vez. Lo único con lo que hay que tener cuidado es que **los dos ritmos se miran antes de mover nada**.

**Ahora tú.** Lanzas una pelota hacia arriba a 20 metros por segundo. Cada segundo pierde 10 de velocidad. El estado es [altura; velocidad], y empieza en [0; 20]. Con pasos de un segundo, ¿cómo está a los dos segundos?

```respuesta
Al primer segundo, [20; 10]: ha subido con la velocidad de antes, 20. Al segundo, **[30; 0]**: ha subido 10 más y se ha parado arriba del todo.

De verdad estaría a 20 metros. Con pasos de un segundo entero, Euler se pasa: durante todo el segundo se cree la velocidad del principio.
```

```datos
[[round(a, 2), round(v, 2)] for a, v in simular(lambda t, e: [e[1], -9.8 * math.sin(e[0])], [1, 0], 0, 0.3, 3)] == [[1, 0], [1.0, -0.82], [0.92, -1.65], [0.75, -2.43]] = True
simular(lambda t, e: [e[1], -10], [0, 20], 0, 2, 2)[-1] == [30, 0] = True
round(math.degrees(1)) = 57
20 * 2 - 10 * 2**2 / 2 == 20 = True
simular(lambda t, e: [e[1], -10], [0, 20], 0, 2, 2)[1] == [20, 10] = True
```

## Predecir

Es `euler`, casi letra por letra. Donde había un número ahora hay una lista, y `f` contesta con otra: el ritmo de cada uno, en el mismo orden.

```partes
2: Cuánto dura cada paso
3: El camino, que es una lista de estados
5: Mira a qué ritmo cambia cada número
6: Mueve cada uno con su ritmo
7: Apunta el estado nuevo
```

Para decir cuánto tira el peso del columpio hacen falta dos cosas de `math`:

```python-nuevo
`math.sin()`: El seno de un ángulo, en radianes. Aquí dice qué parte del peso tira: 0 si cuelga recto, y 1 si está de lado, a mitad de camino entre abajo y arriba.
`math.pi`: El número π, con todas las cifras que caben. Media vuelta son π radianes.
```

```predecir
pregunta: Algo está en el metro 0 y va a 20 metros por segundo. Cada segundo pierde 10. Con **un solo paso** de 2 segundos, ¿en qué metro acaba?
respuesta: 40
comprobar: da simular(lambda t, e: [e[1], -10], [0, 20], 0, 2, 1)[-1][0]
si 20: Esa es la velocidad. El paso dura 2 segundos.
si 30: Eso sale con dos pasos de un segundo. Aquí solo mira una vez.
si 0: Eso es lo que pasa con la velocidad: 20 menos 20.
pista: ¿A qué velocidad va cuando mira? ¿Y cuánto dura el paso?
explicacion: 2 segundos a 20. La velocidad también cambia, hasta 0, pero el sitio se ha movido con la de antes.
```

```predecir
pregunta: Una epidemia se sigue con tres números: sanos, enfermos y curados. Con 10 pasos, ¿cuántos números hay en total en lo que devuelve?
respuesta: 33
comprobar: da sum(len(e) for e in simular(lambda t, e: [0, 0, 0], [99, 1, 0], 0, 10, 10))
si 30: Esos son los de después de cada paso. ¿Y los del principio?
si 11: Esas son las listas. Cada una tiene tres números.
pista: ¿Cuántos estados se guardan con 10 pasos? El del principio también cuenta.
explicacion: Once estados de tres números. La función no sabe que son tres: le da igual cuántos haya.
```

```repaso
pregunta: El estado {estado} dice en qué metro está y a qué velocidad va. La velocidad no cambia. ¿En qué metro está en el segundo {t1}?
comprobar: da round(simular({f}, {estado}, {t0}, {t1}, {pasos})[-1][0])
con: lambda t, e: [e[1], 0], [0, 5], 0, 2, 2; lambda t, e: [e[1], 0], [10, 3], 0, 4, 4; lambda t, e: [e[1], 0], [100, 20], 0, 5, 5; lambda t, e: [e[1], 0], [7, 1], 0, 8, 8; lambda t, e: [e[1], 0], [50, 12], 0, 10, 5; lambda t, e: [e[1], 0], [3, 40], 0, 6, 2; lambda t, e: [e[1], 0], [1000, 15], 0, 3, 1
pista: La velocidad no cambia, así que todos los pasos avanzan lo mismo.
explicacion: La velocidad cambia a ritmo 0, y el sitio, a ritmo de la velocidad. Si el ritmo no cambia, da igual cuántos pasos se den.
```

## Ejecutar

A la izquierda, el columpio. A la derecha, un mapa de sus estados: el ángulo de lado a lado y la velocidad de arriba abajo. Cada sitio de ese mapa es una partida guardada distinta.

```frases
2: De {t0} a {t1} hay {round(t1 - t0, 3)} segundos. ¿Cuánto dura cada uno de los {pasos} pasos?
3: Cada paso dura {round(h, 4)} segundos. Se empieza en {estado}.
4 si veces[4] == 1: Empieza el camino, con el estado del principio.
4 si veces[4] > pasos: Ya ha llegado al segundo {t1}.
4: Ya van {len(camino) - 1} pasos. ¿Queda otro?
5: El estado es {[round(y, 2) for y in estado]}. ¿A qué ritmo cambia cada número?
6 si len(estado) == 2: El primero cambia {round(cambios[0], 2)} por segundo. El segundo, {round(cambios[1], 2)}. Cada uno avanza con el suyo.
6: Cambian a {[round(c, 2) for c in cambios]} por segundo. Cada uno avanza con el suyo.
7: Ahora el estado es {[round(y, 2) for y in estado]}. Se apunta.
8: Se acabó el tiempo.
fin: Devuelve {len(valor)} filas de {len(valor[0])}. Cada fila es un estado, y la última es {[round(y, 2) for y in valor[-1]]}.
```

```pregunta
6 si veces[6] in (3, 8) and len(estado) == 2: Mira hacia dónde va y de qué lado está. En este paso, ¿va a ir más deprisa o se va a frenar?
opciones: {["Más deprisa", "Igual", "Se frena"]}
respuesta: {"Igual" if abs(estado[1] + h * cambios[1]) == abs(estado[1]) else "Más deprisa" if abs(estado[1] + h * cambios[1]) > abs(estado[1]) else "Se frena"}
comprobar: {"Igual" if abs(estado[1]) == abs(camino[-1][1]) else "Más deprisa" if abs(estado[1]) > abs(camino[-1][1]) else "Se frena"}
acierto: Sí. Pasa de {round(estado[1], 2)} a {round(estado[1] + h * cambios[1], 2)}.
fallo: No. Pasa de {round(estado[1], 2)} a {round(estado[1] + h * cambios[1], 2)}. El signo solo dice hacia qué lado va.
```

Se soltó desde 1,2. ¿Hasta dónde sube por el otro lado? Prueba con más pasos.

## Entender

**Por qué funciona.** La velocidad no es un detalle: es la mitad del estado. Lo que hace una fuerza es cambiar la velocidad, y lo que hace la velocidad es cambiar el sitio. Con esas dos frases y esta función se mueve casi todo lo que se mueve: una pelota, un muelle, un planeta. Para un planeta son cuatro números, dos para el sitio y dos para la velocidad.

**No solo son cosas que se mueven.** En una epidemia, los sanos se contagian según cuántos enfermos haya, y los enfermos se curan. Tres números, y cada uno cambia según los otros. La función es la misma y no lo sabe: lo que es cada número lo decides tú, en `f`.

**Por qué no es como dos cafés.** Con dos cafés se podría llamar a `euler` dos veces. Aquí no: para saber cuánto cambia el ángulo hace falta la velocidad **de ese momento**, y al revés. Tienen que avanzar juntos.

**De dónde sale.** Así se calculó en 1758 la vuelta del cometa Halley. Alexis Clairaut, Jérôme Lalande y Nicole-Reine Lepaute pasaron seis meses haciendo cuentas a mano, trozo a trozo, con los tirones de Júpiter y Saturno. Dijeron que llegaría a mediados de abril de 1759. Llegó en marzo, un mes antes, después de un viaje de 76 años.

```lineas
1: Recibe lo mismo que `euler`, pero `estado` es una lista.
2: Lo que dura cada paso.
3: El camino empieza con el estado del principio.
4: Una vuelta por paso.
5: Pregunta **una sola vez**, con el estado entero. `f` contesta con un ritmo por cada número.
6: Hace una lista nueva. Cada número avanza con su ritmo, y ninguno ve lo que les ha pasado a los otros.
7: Se guarda. Como la lista es nueva, las de antes no se tocan.
8: Todos los estados, en orden.
```

## Cambiar

Este columpio no se para nunca. Los de verdad sí: el aire los frena, **tanto más cuanto más deprisa van**. Cambia `pendulo_que_para` para que tenga en cuenta el `roce`. A la velocidad, además de lo que tira el peso, se le quita cada segundo `roce` veces lo que ya lleva.

```cambiar
funcion: pendulo_que_para
pista: Solo cambia el ritmo de la velocidad, que es el segundo de la lista. Hay que restarle algo que depende de `velocidad`.
casos: [[round(a, 3), round(v, 3)] for a, v in pendulo_que_para(1, 0.5, 0.3, 3)] = [[1, 0], [1.0, -0.825], [0.918, -1.608], [0.757, -2.306]]; [[round(a, 3), round(v, 3)] for a, v in pendulo_que_para(1, 2, 0.3, 3)] = [[1, 0], [1.0, -0.825], [0.918, -1.484], [0.769, -1.966]]; [[round(a, 3), round(v, 3)] for a, v in pendulo_que_para(1, 0, 0.3, 3)] = [[1, 0], [1.0, -0.825], [0.918, -1.649], [0.753, -2.428]]; round(max(abs(a) for a, _ in pendulo_que_para(1, 0.5, 20, 2000)[-400:]), 2) = 0.04
```

```inicio
import math


def pendulo_que_para(angulo, roce, segundos, pasos):
    def ritmo(t, estado):
        angulo, velocidad = estado
        return [velocidad, -9.8 * math.sin(angulo)]

    return simular(ritmo, [angulo, 0], 0, segundos, pasos)
```

```solucion
import math


def pendulo_que_para(angulo, roce, segundos, pasos):
    def ritmo(t, estado):
        angulo, velocidad = estado
        return [velocidad, -9.8 * math.sin(angulo) - roce * velocidad]

    return simular(ritmo, [angulo, 0], 0, segundos, pasos)
```

El signo sale solo: si va hacia un lado, el roce empuja hacia el otro. Con 0,5, a los veinte segundos casi no se mueve. Así se cierran despacio las puertas con brazo: llevan un roce puesto a propósito.

## Llevar al límite

```limite
[round(y, 2) for y in simular(lambda t, estado: [-0.1 * (estado[0] - 20)], [90], 0, 20, 5)[-1]] = [25.44] | Correcto. Con un solo número es `euler`, y el café de siempre.
round(max(abs(a) for a, _ in simular(lambda t, e: [e[1], -9.8 * math.sin(e[0])], [1, 0], 0, 10, 100)), 2) = 44.34 | Falla. Se suelta desde 1 y no debería pasar nunca de 1. En diez segundos ha girado siete vueltas enteras: cada paso le regala un poco de velocidad.
round(math.hypot(*simular(lambda t, e: [e[2], e[3], -e[0] / math.hypot(e[0], e[1]) ** 3, -e[1] / math.hypot(e[0], e[1]) ** 3], [1, 0, 0, 1], 0, 2 * math.pi, 100)[-1][:2]), 2) = 1.72 | Falla. Un planeta a distancia 1 de su estrella, que tendría que dar la vuelta y volver al mismo sitio. En una sola vuelta se ha ido a 1,72.
```

```arreglo
caso: round(max(abs(a) for a, _ in simular(lambda t, e: [e[1], -9.8 * math.sin(e[0])], [1, 0], 0, 10, 100)), 2)
pista: En cada paso va un poco recto cuando tendría que ir girando. ¿Qué hicimos en la ficha anterior para no fiarnos de la primera mirada?
idea: Mirar cuatro veces, igual que `runge_kutta`. Solo hay que saber mover una lista entera según otra, y eso se escribe una vez, en una función pequeña.
prueba: round(max(abs(a) for a, _ in simular_fino(lambda t, e: [e[1], -9.8 * math.sin(e[0])], [1, 0], 0, 10, 100)), 2) = 1; [round(y, 3) for y in simular_fino(lambda t, e: [e[1], -9.8 * math.sin(e[0])], [1, 0], 0, 2, 20)[-1]] = [0.919, 1.136]
cuesta: Cuatro miradas en cada paso. Y aunque se equivoca poquísimo, siempre es hacia el mismo lado: después de unos cientos de vueltas, también se nota.
```

```arreglado
simular_fino
```

```arreglo
caso: round(math.hypot(*simular(lambda t, e: [e[2], e[3], -e[0] / math.hypot(e[0], e[1]) ** 3, -e[1] / math.hypot(e[0], e[1]) ** 3], [1, 0, 0, 1], 0, 2 * math.pi, 100)[-1][:2]), 2)
pista: El planeta avanza recto con la velocidad de antes y se sale de la curva. ¿Y si la estrella tirara de él **antes** de moverlo?
idea: Ir por turnos: primero se cambia la velocidad, y después se mueve el sitio con la velocidad **ya cambiada**. Cuesta lo mismo que antes, una mirada por paso. Lo que se equivoca a un lado de la órbita lo deshace al otro.
prueba: round(math.hypot(*simular_por_turnos(lambda t, s: [-s[0] / math.hypot(*s) ** 3, -s[1] / math.hypot(*s) ** 3], [1, 0], [0, 1], 0, 2 * math.pi, 100)[-1]), 2) = 1.0; round(max(math.hypot(*s) for s in simular_por_turnos(lambda t, s: [-s[0] / math.hypot(*s) ** 3, -s[1] / math.hypot(*s) ** 3], [1, 0], [0, 1], 0, 200 * math.pi, 10000)), 2) = 1.03
cuesta: No sirve para todo: hay que poder separar sitios y velocidades. Y el sitio exacto en cada momento tampoco lo clava. Lo que hace bien es no irse, mientras los pasos no sean enormes.
```

```arreglado
simular_por_turnos
```

**Ya sabes** que lo primero es decidir qué números forman el estado, y que un error pequeño que siempre va hacia el mismo lado acaba siendo enorme.

**Hoy** la cuenta por turnos es la que llevan dentro muchos videojuegos. Y para seguir a los planetas durante millones de años se usan otras de su misma familia, más finas. No porque acierte más, sino porque sus errores no se acumulan.

## Variantes

Las dos hacen exactamente las mismas cuentas que la oficial. Cambia cómo se escriben.

### Cada cosa, por su nombre

Solo sirve para un columpio. A cambio, se lee de arriba abajo sin pensar en listas.

```variante
funcion: soltar_pendulo
tipo: Punto de partida
llama: soltar_pendulo(estado[0], estado[1], t1 - t0, pasos)
mide: cuentas de cada paso = 5 + 6; cuentas de cada paso = 7 + 8
datos: lambda t, estado: [estado[1], -9.8 * math.sin(estado[0])], [1.2, 0], 0, 2, 20; lambda t, estado: [estado[1], -9.8 * math.sin(estado[0])], [0.1, 0], 0, 10, 100
iguales: len(estado) == 2 and round(f(0, [1, 0])[1], 3) == -8.246 and pasos > 0
```

```predecir
pregunta: Se suelta parado desde un ángulo de 1. Después de **un** paso, ¿cuánto vale el ángulo?
respuesta: 1
comprobar: da soltar_pendulo(1, 0, 0.1, 1)[-1][0]
si 0: Ese es el ritmo con el que cambia, porque está parado.
pista: El ángulo avanza con la velocidad de antes del paso.
explicacion: Está parado, así que el ángulo no se mueve todavía. La que cambia es la velocidad.
```

Lo importante es la línea que cambia las dos a la vez, `angulo, velocidad = …`. Si se pone en dos, la segunda ya ve el ángulo nuevo y es otro método. Con cuatro números, esa línea ya no cabe en la pantalla, y con otro problema hay que escribirla de nuevo. Por eso la oficial usa una lista.

### Una lista que sabe sumarse

`euler` solo hace dos cosas con `y`: la multiplica por un número y la suma. Le da igual lo que sea, mientras sepa hacer eso. Una lista de Python no sabe: `[1, 2] + [3, 4]` las pega. Pero se puede hacer una que sí.

```variante
funcion: simular_con_euler
con: Numeros
la-oficial-usa: euler
tipo: Otra idea
mide: líneas ejecutadas = todas; líneas ejecutadas = todas
datos: lambda t, estado: [estado[1], -9.8 * math.sin(estado[0])], [1.2, 0], 0, 2, 20; lambda t, estado: [estado[1], -10], [0, 20], 0, 2, 2
iguales: len(estado) == 2 and 0 < pasos <= 20
```

```predecir
pregunta: Se empieza en [10; 3], y los dos números cambian a ritmo 2. Con un paso de 4 segundos, ¿cuánto vale el primero?
respuesta: 18
comprobar: da simular_con_euler(lambda t, e: [2, 2], [10, 3], 0, 4, 1)[-1][0]
si 12: El paso dura 4 segundos, no uno.
si 11: Eso es el segundo: 3 más 8.
pista: Hace lo mismo que la oficial.
explicacion: 10 más 4 por 2. `euler` no se ha enterado de que no era un número.
```

```python-nuevo
`__rmul__`: Como `__mul__`, pero cuando el objeto está a la derecha: `2 * y`. Python pregunta primero al 2, que no sabe qué hacer con una lista así, y después al de la derecha.
```

Es la idea de la etapa 8: cada objeto sabe hacer lo suyo. `euler` no cambia ni una letra. Para usar `runge_kutta` habría que enseñarles una cosa más, dividirse. Las líneas que salen de más en la tabla no son cuentas: es lo que cuesta hablar con el objeto. NumPy es esto mismo, hecho muy bien.

### Cuál usar

| Si… | Usa |
|---|---|
| Quieres entenderlo, o ver por encima cómo se comporta algo | `simular` |
| Te importa acertar | `simular_fino`, un arreglo de «Llevar al límite» |
| Algo da vueltas o se balancea durante mucho tiempo | `simular_por_turnos`, el otro |
| Solo es un columpio, y lo va a leer alguien que empieza | `soltar_pendulo` |
| Ya tienes un método para un número y no quieres escribirlo otra vez | `simular_con_euler` |

## En la práctica

### Lo que se usa

Los arreglos de NumPy se suman y se multiplican solos. Así que no hace falta ninguna función nueva: valen `euler` y `runge_kutta`, tal como están.

```python
import numpy as np


def columpio(t, estado):
    angulo, velocidad = estado
    return np.array([velocidad, -9.8 * np.sin(angulo)])


print(euler(columpio, np.array([1, 0]), 0, 2, 20)[-1].round(3))
print(runge_kutta(columpio, np.array([1, 0]), 0, 2, 20)[-1].round(3))
```

```salida
[1.187 4.775]
[0.919 1.136]
```

```python-nuevo
`np.sin()`: El seno de todo un arreglo de una vez. También acepta un número solo.
```

Y `solve_ivp`, de la ficha anterior, ya recibía una lista. Este es el planeta, cien vueltas seguidas:

```python
import math

from scipy.integrate import solve_ivp


def planeta(t, estado):
    x, y, vx, vy = estado
    lejos = math.hypot(x, y)
    return [vx, vy, -x / lejos**3, -y / lejos**3]


r = solve_ivp(planeta, (0, 200 * math.pi), [1, 0, 0, 1], rtol=1e-8)
x, y, vx, vy = r.y
print(round(math.hypot(x[-1], y[-1]), 3))
```

```salida
0.999
```

Tenía que estar a 1. `r.y` tiene una fila por cada número del estado, y por eso se puede repartir en cuatro nombres.

### Qué hace distinto

Con una lista, cada número da una vuelta por Python. Con un arreglo, todos se mueven en una sola instrucción. Con dos números no se nota. Con las gotas de una ola de cine, que son millones, es la diferencia entre poder y no poder.

### Cuánto se gana

```ventaja
pregunta: Diez mil canicas ruedan y se van frenando, cada una a su velocidad. ¿Cuánto más rápido será con arreglos?
una: round(simular(ruedan, [0] * n + rapidez, 0, 1, 20)[-1][n - 1], 6)
otra: round(float(euler(ruedan_todas, np.array([[0] * n, rapidez]), 0, 1, 20)[-1][0][n - 1]), 6)
crece: canicas
con: 10, 100, 1000, 10000
hasta: 50000
importa: import random
importa: import numpy as np
importa: def ruedan(t, estado):
importa:     velocidades = estado[len(estado) // 2 :]
importa:     return velocidades + [-0.5 * v for v in velocidades]
importa: def ruedan_todas(t, estado):
importa:     sitios, velocidades = estado
importa:     return np.array([velocidades, -0.5 * velocidades])
prepara: rapidez = [random.uniform(1, 9) for _ in range(n)]
da: 3 a 300
al crecer: se dispara
explicacion: Con diez canicas no compensa: preparar los arreglos cuesta tanto como mover veinte números. Con cien ya se gana, y con diez mil, unas veinte veces.
```

### Qué límites quita

```destinos
round(max(abs(a) for a, _ in simular(lambda t, e: [e[1], -9.8 * math.sin(e[0])], [1, 0], 0, 10, 100)), 2) = 44.34 → round(float(max(abs(solve_ivp(lambda t, e: [e[1], -9.8 * math.sin(e[0])], (0, 10), [1, 0]).y[0]))), 2) = 1.0 | Desaparece | Diez segundos los hace bien sin pedirle nada.
round(math.hypot(*simular(lambda t, e: [e[2], e[3], -e[0] / math.hypot(e[0], e[1]) ** 3, -e[1] / math.hypot(e[0], e[1]) ** 3], [1, 0, 0, 1], 0, 2 * math.pi, 100)[-1][:2]), 2) = 1.72 → round(math.hypot(*solve_ivp(lambda t, e: [e[2], e[3], -e[0] / math.hypot(e[0], e[1]) ** 3, -e[1] / math.hypot(e[0], e[1]) ** 3], (0, 2 * math.pi), [1, 0, 0, 1]).y[:2, -1]), 2) = 0.96 | Sigue | Mucho mejor, pero no lo cierra. Si no se le pide más, solo cuida tres cifras.
round(math.hypot(*solve_ivp(lambda t, e: [e[2], e[3], -e[0] / math.hypot(e[0], e[1]) ** 3, -e[1] / math.hypot(e[0], e[1]) ** 3], (0, 200 * math.pi), [1, 0, 0, 1]).y[:2, -1]), 2) = 0.0 | Aparece | Tenía que dar cien vueltas. En la trece cae en la estrella, y la cuenta se para. No da un error: lo dice en `.success`, que vale `False`, y hay que acordarse de mirarlo. Con `rtol=1e-8` vuelve a estar bien, como en el ejemplo de arriba.
```

### Una costumbre: calcular por un lado y dibujar por otro

Un videojuego dibuja una imagen, mueve las cosas un paso y dibuja la siguiente. Lo más fácil es que el paso dure lo mismo que la imagen. Pero un ordenador bueno dibuja 240 por segundo, y uno viejo, 30. Mira hasta dónde salta el mismo personaje en cada uno:

```python
def salto(t, estado):
    altura, velocidad = estado
    return [velocidad, -10]


for imagenes in [10, 30, 60, 240]:
    camino = simular(salto, [0, 5], 0, 1, imagenes)
    print(f"{imagenes} imágenes por segundo: salta {max(altura for altura, _ in camino):.2f} m")
```

```salida
10 imágenes por segundo: salta 1.50 m
30 imágenes por segundo: salta 1.33 m
60 imágenes por segundo: salta 1.29 m
240 imágenes por segundo: salta 1.26 m
```

Con el ordenador más lento se llega más alto, y a lo mejor a una ventana a la que no se tenía que llegar. Ha pasado de verdad: en *Quake III*, un juego de 1999, había saltos que salían a 125 imágenes por segundo y no a 60.

Se arregla separando las dos cosas. **El mundo avanza siempre con el mismo paso**, y se dibuja cuando se puede:

```python
def salto(t, estado):
    altura, velocidad = estado
    return [velocidad, -10]


camino = simular(salto, [0, 5], 0, 1, 240)
for imagenes in [10, 30, 60, 240]:
    vistas = camino[:: 240 // imagenes]
    print(f"{imagenes} imágenes: se ve saltar {max(altura for altura, _ in vistas):.2f} m")
```

```salida
10 imágenes: se ve saltar 1.26 m
30 imágenes: se ve saltar 1.26 m
60 imágenes: se ve saltar 1.26 m
240 imágenes: se ve saltar 1.26 m
```

```python-nuevo
`camino[::8]`: Uno de cada ocho, desde el primero. Es el `[::-1]` de darle la vuelta a una lista, con otro salto.
```

Vale para cualquier programa: una parte que calcula y no sabe nada de pantallas, y otra que enseña y no calcula nada. La primera se puede probar sola, que es lo que hace esta web con todas sus funciones.

### Cuándo escribir la tuya

En un juego o en una animación, casi siempre: son ocho líneas, el paso es fijo y lo que importa es que no se vaya. Para un resultado que alguien vaya a usar, `solve_ivp`, y diciéndole cuánto se puede equivocar.

## Resolver

Cuatro problemas, de menos a más, y al final una función con un fallo, para romperla. No hacen falta para seguir.

### Dónde cae la pelota

Sin aire, una pelota llega lejísimos. Con aire, frena todo el rato: cada segundo pierde `aire` veces su velocidad, tanto la de avanzar como la de subir. Escribe `donde_cae`, que recibe la velocidad hacia delante, la velocidad hacia arriba y el `aire`, y devuelve cuánto ha avanzado en el primer paso en el que está **bajo el suelo**. Sale del suelo, y nunca tarda más de diez segundos en caer. Usa mil pasos.

```problema
clase: Usarlo
casos: round(donde_cae(20, 20, 0), 2) = 82.0; round(donde_cae(10, 10, 0), 2) = 20.6; round(donde_cae(20, 20, 0.2), 2) = 51.94; round(donde_cae(20, 20, 1), 2) = 18.89; round(donde_cae(10, 20, 0.2), 2) = 25.97
pista: Este código solo sirve sin aire. ¿Cuántos números hacen falta para saber cómo está la pelota?
pista: Cuatro: lo avanzado, la altura y las dos velocidades. El aire frena las dos, y el peso, 9.8, solo la de subir. Después, recorre los estados y para en el primero con la altura negativa.
```

```empieza
def donde_cae(adelante, arriba, aire):
    return adelante * 2 * arriba / 9.8
```

```resuelto
def donde_cae(adelante, arriba, aire):
    def vuelo(t, estado):
        x, y, vx, vy = estado
        return [vx, vy, -aire * vx, -9.8 - aire * vy]

    for x, y, vx, vy in simular(vuelo, [0, 0, adelante, arriba], 0, 10, 1000):
        if y < 0:
            return x
```

Con aire la curva no es la misma a la ida que a la vuelta: sube tendida y cae casi en picado. Por eso a un portero le engañan los balones altos. Y por eso con aire ya no hay una fórmula fácil como la del principio, y se simula.

### El peor día

Un instituto de mil alumnos, y uno tiene gripe. Cada día, un enfermo contagia a `contagios` personas, si todas están sanas. Si solo queda sana la mitad, contagia a la mitad. Y cada día se cura la décima parte de los enfermos. Escribe `peor_dia`, que devuelve **qué día hay más enfermos** y cuántos son. Mira 200 días, con un paso por día.

```problema
clase: Usarlo
casos: [round(x, 2) for x in peor_dia(0.4)] = [30, 424.18]; [round(x, 2) for x in peor_dia(0.2)] = [70, 157.66]; [round(x, 2) for x in peor_dia(0.3)] = [41, 312.73]; [round(x, 2) for x in peor_dia(1)] = [13, 732.53]; peor_dia(0.05) = (0, 1)
pista: Este código tiene enfermos que se curan, pero nadie se contagia. ¿Cuántos sanos se contagian cada día? Depende de cuántos enfermos haya y de qué parte siga sana.
pista: Cada día se contagian `contagios * enfermos * sanos / 1000`. Los sanos pierden esos, y los enfermos los ganan y pierden `0.1 * enfermos`.
```

```empieza
def peor_dia(contagios):
    def gripe(t, estado):
        sanos, enfermos = estado
        return [0, -0.1 * enfermos]

    enfermos = [estado[1] for estado in simular(gripe, [999, 1], 0, 200, 200)]
    return enfermos.index(max(enfermos)), max(enfermos)
```

```resuelto
def peor_dia(contagios):
    def gripe(t, estado):
        sanos, enfermos = estado
        nuevos = contagios * enfermos * sanos / 1000
        return [-nuevos, nuevos - 0.1 * enfermos]

    enfermos = [estado[1] for estado in simular(gripe, [999, 1], 0, 200, 200)]
    return enfermos.index(max(enfermos)), max(enfermos)
```

Con 0,4, el día 30 hay 424 enfermos a la vez. Con la mitad de contagios, el pico se retrasa hasta el día 70 y se queda en 158. Es lo que se llamó «aplanar la curva». Y con 0,05, cada enfermo contagia, de media, a menos de uno antes de curarse, y no hay epidemia. Los curados no se han llevado en el estado porque nada depende de ellos.

```datos
[round(max(e for _, e in simular(lambda t, s: [-c * s[0] * s[1] / 1000, c * s[0] * s[1] / 1000 - 0.1 * s[1]], [999, 1], 0, 200, 200))) for c in (0.4, 0.2)] == [424, 158] = True
```

### A cuántos vacunar

El mismo instituto. En la enfermería caben `camas` enfermos a la vez. Un vacunado no se contagia, así que no cuenta como sano. Escribe `a_cuantos_vacunar`, que recibe los `contagios` y las `camas`, y devuelve a cuántos hay que vacunar para que **nunca haya más enfermos que camas**. De diez en diez, y 200 días con un paso por día.

```problema
clase: Darle la vuelta
casos: a_cuantos_vacunar(0.4, 100) = 470; a_cuantos_vacunar(0.4, 180) = 340; a_cuantos_vacunar(0.4, 315) = 140; a_cuantos_vacunar(0.6, 100) = 590; a_cuantos_vacunar(0.2, 500) = 0; a_cuantos_vacunar(0.05, 1) = 0
pista: Este código siempre contesta que a nadie. ¿Sabrías decir cuántos enfermos habría el peor día si ya supieras a cuántos se vacuna?
pista: Una función que reciba los vacunados, empiece con `999 - vacunados` sanos y devuelva el máximo de enfermos. Después, mientras no quepan, diez vacunados más.
```

```empieza
def a_cuantos_vacunar(contagios, camas):
    vacunados = 0
    return vacunados
```

```resuelto
def a_cuantos_vacunar(contagios, camas):
    def gripe(t, estado):
        sanos, enfermos = estado
        nuevos = contagios * enfermos * sanos / 1000
        return [-nuevos, nuevos - 0.1 * enfermos]

    def mas_enfermos(vacunados):
        camino = simular(gripe, [999 - vacunados, 1], 0, 200, 200)
        return max(enfermos for _, enfermos in camino)

    vacunados = 0
    while mas_enfermos(vacunados) > camas:
        vacunados = vacunados + 10
    return vacunados
```

No hace falta vacunar a todos. Cada vacunado protege también a los que no lo están, porque corta un camino. Y cuanto más contagiosa es, más falta hacen. Con una tan contagiosa como el sarampión, casi todos.

### El péndulo del relojero

Un reloj de pared va a compás de su péndulo: el que tarda dos segundos en ir y volver hace tic, tac, cada segundo. Con uno más largo, tarda más. Escribe `largo_del_pendulo`, que recibe los segundos que tiene que tardar **en ir y volver** y dos medidas en metros, una corta de más y otra larga de más, y encuentra la buena. En un péndulo de ese largo, el ángulo tira a ritmo `-9.8 / largo * math.sin(angulo)`.

```problema
clase: Combinarlo
casos: round(largo_del_pendulo(2, 0.5, 2), 2) = 0.99; round(largo_del_pendulo(1, 0.2, 0.5), 2) = 0.25; round(largo_del_pendulo(4, 3, 5), 2) = 3.97; round(largo_del_pendulo(3, 1, 4), 2) = 2.23
pista: Este código devuelve la medida de en medio y no mira cuánto tarda. ¿Dónde está un péndulo cuando ha pasado la cuarta parte de una ida y vuelta?
pista: Abajo del todo: el ángulo vale 0. Suéltalo desde 0.1 y simula `segundos / 4`, con 500 pasos. Si el ángulo todavía es positivo, es demasiado largo. `biseccion` busca el largo en el que da 0.
```

```empieza
import math


def largo_del_pendulo(segundos, corto, largo):
    return (corto + largo) / 2
```

```resuelto
import math


def largo_del_pendulo(segundos, corto, largo):
    def angulo_a_la_cuarta_parte(medida):
        def pendulo(t, estado):
            angulo, velocidad = estado
            return [velocidad, -9.8 / medida * math.sin(angulo)]

        return simular(pendulo, [0.1, 0], 0, segundos / 4, 500)[-1][0]

    return biseccion(angulo_a_la_cuarta_parte, corto, largo)
```

Un metro, casi exacto. Por eso son altos los relojes de pie. Y para que tarde el doble hace falta que sea **cuatro veces** más largo, no dos.

### Cada número, en cuanto se pueda

A quien la escribió le sobraba la lista nueva. Cambia cada número en su sitio, uno detrás de otro. En los tres casos de abajo acierta.

```rompe
casos: simular(lambda t, e: [-0.5 * e[0]], [8], 0, 2, 2) = [[8], [4.0], [2.0]]; simular(lambda t, e: [e[1], -10], [0, 20], 0, 2, 2) = [[0, 20], [20.0, 10.0], [30.0, 0.0]]; simular(lambda t, e: [2, 3], [0, 1], 0, 4, 2) = [[0, 1], [4.0, 7.0], [8.0, 13.0]]
rompe: lambda t, e: [e[1], -e[0]], [1, 0], 0, 2, 2
vale: isinstance(pasos, int) and 0 < pasos <= 100 | Los pasos son un número entero, de 1 a 100.
pista: Cuando le toca al segundo número, el primero ya es el nuevo. ¿En cuál de los tres casos el segundo depende del primero?
pista: En ninguno. Prueba con uno que sí: un muelle, donde la velocidad cambia según dónde está, `lambda t, e: [e[1], -e[0]]`. Y da más de un paso.
```

```rota
def simular(f, estado, t0, t1, pasos):
    h = (t1 - t0) / pasos
    estado = list(estado)
    camino = [list(estado)]
    for i in range(pasos):
        for j in range(len(estado)):
            estado[j] = estado[j] + h * f(t0 + i * h, estado)[j]
        camino.append(list(estado))
    return camino
```

Mezcla dos momentos: el primer número ya está en el futuro, y el segundo todavía no. Es un fallo muy común, y difícil de ver, porque el resultado tiene buena pinta. Y lo curioso es que con un planeta **este fallo acierta más que la buena**: después de una vuelta acaba a 1,00, y la buena, a 1,72. Mover una cosa y después la otra, con la primera ya cambiada, es justo lo que hace `simular_por_turnos`. La diferencia entre un fallo y un método está en saber que lo estás haciendo.
