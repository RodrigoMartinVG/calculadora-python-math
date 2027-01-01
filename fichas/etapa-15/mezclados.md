# Problemas mezclados

Seis problemas de la etapa, sin decir de qué ficha sale cada uno. Antes de escribir nada, hazte dos preguntas: **¿qué números dicen cómo está ahora?** y **¿cómo son un momento después?** Con eso hay programa: un bucle que pasa de un momento al siguiente. Lo demás es saber cuándo parar y qué apuntar por el camino. Al resolver cada uno se dice de dónde venía.

### Un perro que te alcanza

Caminas en línea recta a `camina` metros por segundo. Un perro está a `lejos` metros, justo a tu izquierda, y corre a `corre` metros por segundo. No piensa adónde vas: **en cada momento mira dónde estás y corre hacia ahí**. Escribe `lo_alcanza`, que devuelve cuántos segundos tarda en estar a medio metro de ti o menos. Si en 10 minutos no lo ha conseguido, `None`. Avanza de centésima en centésima de segundo.

```problema
casos: abs(lo_alcanza(50, 0, 5) - 9.9) < 0.1 = True; abs(lo_alcanza(50, 1, 5) - 10.3) < 0.1 = True; abs(lo_alcanza(50, 1.5, 3) - 21.9) < 0.15 = True; lo_alcanza(50, 2, 2) = None; abs(lo_alcanza(10, 1, 1.2) - 24.8) < 0.15 = True
pista: Este código hace como si no te movieras. Necesitas tres números: dónde estás tú, y los dos del perro, hacia los lados y hacia delante.
pista: En cada centésima, mide la distancia con `math.hypot`. El perro avanza `corre * 0.01` en esa dirección: la parte de cada lado es lo que falta en ese lado, dividido entre la distancia. Luego avanzas tú.
```

```empieza
def lo_alcanza(lejos, camina, corre):
    return (lejos - 0.5) / corre
```

```resuelto
import math


def lo_alcanza(lejos, camina, corre):
    x, y = 0, lejos
    yo = 0
    for centesimas in range(60000):
        distancia = math.hypot(yo - x, y)
        if distancia <= 0.5:
            return centesimas / 100
        x = x + corre * 0.01 * (yo - x) / distancia
        y = y - corre * 0.01 * y / distancia
        yo = yo + camina * 0.01
    return None
```

**Venía del método de Euler.** Mirar hacia dónde hay que ir ahora, dar un paso recto y volver a mirar: el perro no sabe matemáticas, y hace eso. El camino que deja es una curva, y se estudia desde 1732, cuando Pierre Bouguer pensó en un barco que perseguía a otro. Si el perro supiera adónde vas, correría recto hacia un punto de más adelante y llegaría antes.

### Una pastilla cada ocho horas

El cuerpo se va quitando una medicina como el café pierde calor: **a cada momento**, y no de golpe una vez por hora. Cuanta más hay, más deprisa: cambia a ritmo `-ritmo * y`. Cada `horas` horas se toma otra pastilla de `dosis` miligramos, que se suma de golpe a lo que quede. Escribe `medicina`, que devuelve **cuánta hay justo después de tomar la última** de `cuantas` pastillas, redondeada a un decimal. La primera se toma sin nada en el cuerpo. Con 100 pasos entre pastilla y pastilla basta.

```problema
casos: medicina(500, 8, 0.1, 1) = 500.0; medicina(500, 8, 0.1, 2) = 724.7; medicina(500, 8, 0.1, 10) = 907.7; medicina(200, 6, 0, 5) = 1000.0; medicina(500, 24, 0.1, 10) = 549.9
pista: Este código lo suma todo, como si no se perdiera nada entre una y otra.
pista: Un `runge_kutta` de 0 a `horas` dice cuánta queda, y ahí se suma la dosis. Repítelo una vez menos que pastillas.
```

```empieza
def medicina(dosis, horas, ritmo, cuantas):
    return round(float(dosis * cuantas), 1)
```

```resuelto
def medicina(dosis, horas, ritmo, cuantas):
    hay = dosis
    for _ in range(cuantas - 1):
        queda = runge_kutta(lambda t, y: -ritmo * y, hay, 0, horas, 100)[-1]
        hay = queda + dosis
    return round(float(hay), 1)
```

**Venía de Runge-Kutta 4.** La pastilla es un salto de golpe, y un salto no puede caer en mitad de un paso: se calcula hasta justo antes, se salta y se empieza otra vez. Con una cada ocho horas, la cantidad sube y sube, pero no sin fin: se queda en 908. Cuanta más hay, más se pierde, y llega un momento en que entre dos pastillas se pierde justo una.

### Con cuánta fuerza

Lanzas una pelota desde el suelo, con el brazo a 45 grados. El aire la frena: a cada una de sus dos velocidades le quita `aire` por la rapidez por esa velocidad, y la de subir pierde además 9,8 por segundo. Escribe `con_que_fuerza`, que recibe a cuántos metros tiene que caer y cuánto frena el aire, y devuelve **a cuántos metros por segundo hay que lanzarla**. Se sabe que la respuesta está entre 0 y 60. Simula 10 segundos, en 1000 pasos.

```problema
casos: abs(con_que_fuerza(40, 0) - 19.8) < 0.15 = True; abs(con_que_fuerza(40, 0.01) - 23.5) < 0.15 = True; abs(con_que_fuerza(40, 0.02) - 28.9) < 0.2 = True; abs(con_que_fuerza(10, 0.02) - 10.7) < 0.15 = True
pista: Este código usa la fórmula de siempre, que es para cuando no hay aire. Con aire no hay fórmula. ¿Y si primero escribes otra función, que diga dónde cae si se lanza con una fuerza?
pista: El estado son cuatro números: `[x, y, vx, vy]`. Con `simular` tienes el camino, y cae en el primer momento en que `y` baja de 0. Cuanta más fuerza, más lejos: así que se puede buscar partiendo por la mitad. Probar de décima en décima son cientos de simulaciones, y es demasiado.
```

```empieza
def con_que_fuerza(metros, aire):
    return (9.8 * metros) ** 0.5
```

```resuelto
import math


def donde_toca(fuerza, aire):
    def cambio(t, estado):
        x, y, vx, vy = estado
        rapidez = math.hypot(vx, vy)
        return [vx, vy, -aire * rapidez * vx, -9.8 - aire * rapidez * vy]

    lado = fuerza / 2**0.5
    for x, y, vx, vy in simular(cambio, [0, 0, lado, lado], 0, 10, 1000):
        if y < 0:
            return x
    return x


def con_que_fuerza(metros, aire):
    poca, mucha = 0, 60
    for _ in range(20):
        media = (poca + mucha) / 2
        if donde_toca(media, aire) < metros:
            poca = media
        else:
            mucha = media
    return media
```

**Venía de Sistemas de ecuaciones diferenciales.** Y dentro lleva una bisección. Es muy habitual: una simulación contesta «¿qué pasa si…?», y para saber «¿qué tengo que hacer para que…?» se pone dentro de una búsqueda. Para eso se construyeron algunos de los primeros ordenadores: calculaban tablas de tiro para los cañones.

### La baraja que vuelve

Quien hace magia sabe mezclar perfecto: parte la baraja **justo por la mitad** y mete las cartas de una en una, primero una del montón de arriba, luego una del de abajo, y así. La primera carta se queda siempre la primera. Parece un desorden total, pero no lo es. Escribe `vuelve_a_empezar`, que recibe cuántas cartas hay, siempre un número par, y devuelve **cuántas mezclas perfectas hacen falta para que la baraja esté como al principio**.

```problema
casos: vuelve_a_empezar(52) = 8; vuelve_a_empezar(10) = 6; vuelve_a_empezar(2) = 1; vuelve_a_empezar(50) = 21; vuelve_a_empezar(8) = 3; vuelve_a_empezar(54) = 52
pista: Este código mezcla una sola vez. ¿Qué hay que repetir, y hasta cuándo?
pista: Guarda cómo estaba la baraja al principio. Mezcla y cuenta, mientras no esté igual. Cuidado: antes de la primera mezcla ya está igual.
```

```empieza
def mezclar(baraja):
    mitad = len(baraja) // 2
    nueva = []
    for i in range(mitad):
        nueva.append(baraja[i])
        nueva.append(baraja[mitad + i])
    return nueva


def vuelve_a_empezar(cartas):
    baraja = mezclar(list(range(cartas)))
    return 1
```

```resuelto
def mezclar(baraja):
    mitad = len(baraja) // 2
    nueva = []
    for i in range(mitad):
        nueva.append(baraja[i])
        nueva.append(baraja[mitad + i])
    return nueva


def vuelve_a_empezar(cartas):
    principio = list(range(cartas))
    baraja = mezclar(principio)
    mezclas = 1
    while baraja != principio:
        baraja = mezclar(baraja)
        mezclas = mezclas + 1
    return mezclas
```

**Venía de Mapa logístico.** Una regla fija, repetida, y la pregunta de cada cuánto vuelve. Con una baraja normal bastan ocho mezclas. Con dos cartas más, hacen falta 52. Parece caprichoso, y se entiende con la etapa 10: la carta del sitio `i` pasa al `2 * i`, en un reloj con una hora menos que cartas. Vuelve a su sitio cuando multiplicar por 2 una y otra vez da resto 1. Con 51 es a las ocho, porque 256 es 5 × 51 + 1. Con 53 hay que esperar a la 52. No tiene nada de azar, así que para barajar de verdad hace falta que te salga un poco mal.

### El ritmo del grifo

Has apuntado en qué momento cae cada gota de un grifo. Al principio el ritmo cambia, hasta que se asienta. Escribe `ritmo_del_grifo`, que recibe la lista de momentos y dice **de cuántas en cuántas gotas se repite**. Mira solo los 24 últimos ratos entre gota y gota, y da por iguales dos que se parezcan en menos de una centésima. Si con 8 o menos no se repite, `None`.

```problema
casos: ritmo_del_grifo(acumular(logistico(2.8, 0.5, 200))) = 1; ritmo_del_grifo(acumular(logistico(3.2, 0.5, 200))) = 2; ritmo_del_grifo(acumular(logistico(3.5, 0.5, 200))) = 4; ritmo_del_grifo(acumular(logistico(3.84, 0.5, 200))) = 3; ritmo_del_grifo(acumular(logistico(3.9, 0.5, 200))) = None; ritmo_del_grifo(acumular(logistico(3.55, 0.5, 200))) = 8; ritmo_del_grifo(acumular([1, 2, 3, 4, 5, 6, 7, 8, 9] * 6)) = None; ritmo_del_grifo(acumular([1] * 30)) = 1; ritmo_del_grifo(acumular([3, 1, 4, 1, 5] + [1, 2] * 15)) = 2; ritmo_del_grifo(acumular([1, 1, 2] * 12)) = 3; ritmo_del_grifo(acumular([1] * 20 + [2] + [1] * 7)) = None
pista: Este código mira si los dos últimos ratos son iguales. Así no distingue un ritmo de dos de uno de cuatro, ni del caos.
pista: Primero, los ratos: cada momento menos el anterior. Después prueba con 1, 2, 3… hasta 8: se repite de `n` en `n` si cada rato se parece al que está `n` más allá. El primero que lo cumpla para todos es la respuesta.
```

```empieza
def ritmo_del_grifo(momentos):
    ultimo = momentos[-1] - momentos[-2]
    anterior = momentos[-2] - momentos[-3]
    return 1 if abs(ultimo - anterior) < 0.01 else 2
```

```resuelto
def ritmo_del_grifo(momentos):
    ratos = [momentos[i] - momentos[i - 1] for i in range(1, len(momentos))][-24:]
    for n in range(1, 9):
        if all(abs(ratos[i] - ratos[i + n]) < 0.01 for i in range(len(ratos) - n)):
            return n
    return None
```

**Venía de Diagrama de bifurcación.** Cada columna de aquel dibujo es esto: dejar pasar el principio y contar en cuántos valores acaba. Aquí los datos vienen de fuera, así que hace falta un margen, porque ningún cronómetro repite el mismo número. Es lo que hizo Robert Shaw con su grifo.

### A qué solución lleva

Con números de una parte, `x * x * x = 1` solo tiene una solución: 1. Con los de dos hay tres, repartidas en un círculo: `1`, `-0.5+0.866j` y `-0.5-0.866j`. Newton las encuentra, pero ¿cuál? Escribe `a_que_raiz`, que recibe el comienzo, repite 100 veces `z = z - (z**3 - 1) / (3 * z**2)` y dice a cuál ha llegado: **0, 1 o 2**, en ese orden. Si se empieza en 0, no se puede dividir: `None`.

```problema
casos: a_que_raiz(2) = 0; a_que_raiz(1j) = 1; a_que_raiz(-1j) = 2; a_que_raiz(-1) = 0; a_que_raiz(0.1+0.4j) = 2; a_que_raiz(0.3+0.5j) = 2; a_que_raiz(0.4j) = 2; a_que_raiz(0.01j) = 0; a_que_raiz(0) = None
pista: Este código dice cuál está más cerca del comienzo. Con los tres primeros acierta. ¿Y con −1?
pista: Haz las 100 vueltas de Newton, y mira cuál está más cerca **al final**. Antes de dividir, comprueba que `z` no sea 0.
```

```empieza
def a_que_raiz(z):
    raices = [1, complex(-0.5, 3**0.5 / 2), complex(-0.5, -(3**0.5) / 2)]
    return min(range(3), key=lambda i: abs(z - raices[i]))
```

```resuelto
def a_que_raiz(z):
    raices = [1, complex(-0.5, 3**0.5 / 2), complex(-0.5, -(3**0.5) / 2)]
    for _ in range(100):
        if z == 0:
            return None
        z = z - (z**3 - 1) / (3 * z**2)
    return min(range(3), key=lambda i: abs(z - raices[i]))
```

**Venía de Mandelbrot y Julia.** Pinta cada punto de la hoja con el color de la solución a la que llega, y salen tres regiones con un borde que no se acaba nunca. En 1879, Arthur Cayley se hizo esta pregunta. Con dos soluciones la resolvió, y con tres dijo que era mucho más difícil. No podía saber cuánto: le faltaba un ordenador para verlo.
