# Problemas mezclados

Seis problemas de la etapa, sin decir de qué ficha sale cada uno. Antes de escribir nada, hazte dos preguntas: **¿los datos son exactos o llevan ruido?** y **¿qué quiero que salga: unos números, una dirección o un ritmo?** Después, casi todo el trabajo es poner los datos en la tabla que hace falta. Al resolver cada uno se dice de dónde venía.

### Cada cuánto se doblan

Unas bacterias se cuentan cada cierto tiempo, y el recuento nunca es exacto. Escribe `cada_cuanto_se_dobla`, que recibe las horas y cuántas había en cada una, y devuelve **cada cuántas horas se doblan**, contando con todos los datos. Si van a menos, sale negativo: cada cuánto se quedan en la mitad.

```problema
casos: round(cada_cuanto_se_dobla([0, 1, 2, 3], [100, 200, 400, 800]), 2) = 1.0; round(cada_cuanto_se_dobla([0, 2, 4, 6, 8], [50, 71, 98, 142, 200]), 2) = 4.0; round(cada_cuanto_se_dobla([0, 1, 2, 3, 4, 5], [1000, 1260, 1580, 2010, 2520, 3180]), 2) = 2.99; round(cada_cuanto_se_dobla([3, 5, 9], [7, 28, 448]), 2) = 1.0; round(cada_cuanto_se_dobla([0, 10, 20, 30], [80, 60, 45, 34]), 1) = -24.3
pista: Este código cree que cada hora nacen las mismas. Pero cuantas más hay, más nacen. Dibujado no es una recta. ¿Y si en lugar de cuántas hay miras **cuántas veces se han doblado**?
pista: Eso es `math.log2(cuantas)`. Con eso sí es una recta, y su cuesta dice cuántas veces se doblan por hora. Te piden lo contrario: cuántas horas por vez.
```

```empieza
def cada_cuanto_se_dobla(horas, cuantas):
    empieza, sube = ajustar_recta(horas, cuantas)
    return cuantas[0] / sube
```

```resuelto
import math


def cada_cuanto_se_dobla(horas, cuantas):
    dobladas = [math.log2(x) for x in cuantas]
    _, sube = ajustar_recta(horas, dobladas)
    return 1 / sube
```

**Venía de la regresión lineal.** La recta solo sabe de rectas, pero muchas cosas lo son si se miran bien. El logaritmo convierte «se multiplica por lo mismo» en «se suma lo mismo». Por eso en las epidemias se dibujan los contagios en una escala que va de 10 en 100 y en 1000: si sale una recta, se está doblando cada pocos días.

### Cuántas personas hablan

En una sala hay varios micrófonos. Cada uno graba una **mezcla** de las voces: más fuerte la que tiene cerca, y más floja la que tiene lejos. Nadie sabe cuánta gente hay. Escribe `cuantos_hablan`, que recibe lo que ha grabado cada micrófono y devuelve cuántas voces distintas hacen falta, como mínimo, para explicarlo todo.

```problema
casos: cuantos_hablan([[1, 3, 3, 0], [2, 3, 5, 1], [1, 9, 5, -2]]) = 2; cuantos_hablan([[1, 0, 2, 1], [2, 0, 4, 2]]) = 1; cuantos_hablan([[3, 4, 3, 1], [1, 6, 4, -1], [2, 4, 1, 0], [8, 6, 5, 4], [3, 1, 2, 2]]) = 3; cuantos_hablan([[0, 0, 0, 0], [1, 0, 2, 1]]) = 1; cuantos_hablan([[0, 0], [0, 0]]) = 0
pista: Este código cuenta cuántas grabaciones distintas hay. Pero dos micrófonos con la misma voz, uno más lejos, no graban lo mismo: graban lo mismo **más flojo**.
pista: Cada grabación es una flecha. Si con las que ya tienes puedes formar otra, no hacía falta nadie más. ¿Cuántas direcciones distintas hay?
```

```empieza
def cuantos_hablan(grabaciones):
    return len({tuple(g) for g in grabaciones})
```

```resuelto
def cuantos_hablan(grabaciones):
    return len(ortogonalizar(grabaciones))
```

**Venía de Gram-Schmidt.** Da una flecha por cada dirección nueva, y ninguna por las que se pueden formar con las de antes. En el primer caso hay tres micrófonos y dos personas: el tercero no ha oído nada que no se pudiera hacer mezclando los otros dos. Con grabaciones de verdad, el ruido hace que nada sea exacto, y «casi nada nuevo» se decide con un margen.

### La órbita de una luz

Un astro da vueltas en círculo, y se ha visto unas cuantas noches. Cada vez se apuntó dónde estaba, con un poco de error. Escribe `orbita`, que recibe los puntos, y devuelve el círculo que mejor encaja: `[x, y, radio]`, con el centro y lo que mide de ahí al borde. En un círculo, `x² + y²` es siempre `a · x + b · y + c`, con unos números `a`, `b` y `c` que son los mismos para todos los puntos. Busca los que menos fallan en esa cuenta.

```problema
casos: [round(v, 2) for v in orbita([(4, 1), (1, 4), (-2, 1)])] = [1.0, 1.0, 3.0]; [round(v, 2) for v in orbita([(3.1, 0), (2.2, 2.1), (0, 2.9), (-2.1, 2.2), (-3, 0.1)])] = [0.03, -0.1, 3.07]; [round(v, 2) for v in orbita([(13, 2), (12, 6), (8, 8), (4.1, 7)])] = [7.52, 2.57, 5.55]; [round(v, 2) for v in orbita([(6, 2), (2, 6), (-2, 2), (2, -2)])] = [2.0, 2.0, 4.0]
pista: Este código pone el centro en la media de los puntos. Solo vale si se ha visto la vuelta entera. Lo que buscas primero son `a`, `b` y `c`, y cada punto da una condición. ¿Qué fila de la tabla es?
pista: La fila es `[x, y, 1]`, y su medida, `x² + y²`. Con el centro en (`p`, `q`) y radio `r`, los puntos cumplen (x − p)² + (y − q)² = r². Si multiplicas los cuadrados, ves que `a` es 2p, `b` es 2q y `c` es r² − p² − q².
```

```empieza
def orbita(puntos):
    x = sum(p[0] for p in puntos) / len(puntos)
    y = sum(p[1] for p in puntos) / len(puntos)
    radio = sum(((p[0] - x) ** 2 + (p[1] - y) ** 2) ** 0.5 for p in puntos) / len(puntos)
    return [x, y, radio]
```

```resuelto
def orbita(puntos):
    tabla = [[x, y, 1] for x, y in puntos]
    doble_x, doble_y, resto = minimos_cuadrados(tabla, [x * x + y * y for x, y in puntos])
    x, y = doble_x / 2, doble_y / 2
    return [x, y, (resto + x * x + y * y) ** 0.5]
```

**Venía de los mínimos cuadrados.** Un círculo no es una recta, y aun así vale. Lo que tiene que ir «en línea recta» son los números que buscas, no los que has medido. Así se afinan las órbitas de verdad, con elipses y en tres dimensiones. En el tercer caso se ha visto menos de media vuelta, y basta para saber dónde está el centro. No sale exactamente el círculo que pasa más cerca de todos, pero casi, y sale de una vez.

### La mejor del torneo

Han jugado todas contra todas. La tabla tiene un 1 donde la de la fila ganó a la de la columna. A todas les ha ganado alguien. Varias tienen las mismas victorias, pero **no vale lo mismo ganar a la última que a la primera**. Escribe `la_mejor`, que devuelve el número de la mejor, si la fuerza de cada una va en proporción a la suma de las fuerzas de las que ha ganado.

```problema
casos: la_mejor([[0, 0, 0, 0, 1], [1, 0, 0, 0, 1], [1, 1, 0, 0, 1], [1, 1, 1, 0, 0], [0, 0, 0, 1, 0]]) = 3; la_mejor([[0, 1, 0, 1, 1], [0, 0, 1, 0, 1], [1, 0, 0, 1, 1], [0, 1, 0, 0, 0], [0, 0, 0, 1, 0]]) = 2; la_mejor([[0, 0, 0, 0, 1], [1, 0, 0, 0, 0], [1, 1, 0, 1, 0], [1, 1, 0, 0, 0], [0, 1, 1, 1, 0]]) = 4; la_mejor([[0, 1, 1, 0], [0, 0, 1, 1], [0, 0, 0, 1], [1, 0, 0, 0]]) = 0; la_mejor([[0, 0, 0, 1, 0, 0], [1, 0, 0, 1, 0, 0], [1, 1, 0, 0, 0, 1], [0, 0, 1, 0, 1, 1], [1, 1, 1, 0, 0, 1], [1, 1, 0, 0, 0, 0]]) = 4
pista: Este código cuenta victorias y, si hay empate, se queda con la primera. Para saber la fuerza de una hay que saber antes la de las demás. Empieza dándoles la misma a todas, y calcúlalas otra vez. Y otra.
pista: Sumar las fuerzas de las que has ganado es multiplicar la tabla por la lista de fuerzas. Si lo repites muchas veces, deja de cambiar. Ya tienes una función que lo hace.
```

```empieza
def la_mejor(gana):
    victorias = [sum(fila) for fila in gana]
    return victorias.index(max(victorias))
```

```resuelto
def la_mejor(gana):
    _, fuerzas = autovalor_dominante(gana, 200)
    return fuerzas.index(max(fuerzas))
```

**Venía de la potencia iterada.** «Es buena quien gana a las buenas» parece que no se pueda calcular, porque da vueltas sobre sí mismo. Pero da vueltas hasta pararse, y donde se para es la respuesta. Es la misma idea con la que se ordenan las páginas de la web, y con la que se decide qué revistas científicas pesan más.

### A cuántas pulsaciones

Un reloj mide cómo cambia la luz en tu muñeca, y toma `por_segundo` medidas cada segundo. Ahí está tu corazón, pero también la respiración, que es más lenta y se nota más, y el ruido. Escribe `pulsaciones`, que devuelve **cuántas veces por minuto late**. Un corazón late entre 40 y 200, los dos incluidos.

```problema
casos: pulsaciones([0, 5, 8, 5, 2, 1, 3, 10, 12, 13, 8, 4, 4, 7, 9, 11, 8, 3, -2, -3, 1, 2, 3, -3, -9, -12, -11, -6, -4, -5, -9, -13, -13, -10, -5, -2, -2, -6, -8, -5], 8) = 72.0; pulsaciones([0, 6, 6, 2, 9, 13, 8, 3, 4, 7, -1, -8, -5, -3, -9, -14, -8, -2, -5, -7, 1, 6, 6, 3, 8, 12, 8, 4, 5, 7, 0, -7, -5, -4, -9, -14, -8, -3, -6, -7], 8) = 120.0; pulsaciones([0, 2, 3, 0, -2, -3, -2, 2, 2, 2, -2, -4, -2, 1, 2, 2, 0, -2, -3, -1, 3, 2, 2, -2, -4, -2, 1, 4, 1, 0, -2, -3], 8) = 75.0; pulsaciones([4, 4, 1, -2, 3, 10, 12, 7, 4, 7, 13, 12, 6, 2, 5, 11, 10, 3, -2, 0, 4, 3, -4, -8, -6, -3, -3, -9, -14, -11, -5, -6, -10, -12, -8, -3, -1, -6, -7, -2], 8) = 96.0; pulsaciones([2, 4, 4, 5, 7, 4, -2, -4, -4, -5, -7, -4], 8) = 40.0; pulsaciones([0, 5, -1, 4, 8, 2, 6, 9, 3, 6, 9, 1, 4, 6, -2, 0, 2, -6, -4, -1, -9, -6, -3, -9, -6, -2, -8, -4, 1, -5], 10) = 200.0; pulsaciones([6, -1, 5, 4, -5, 3, -11, 5, -3, 6, 4, -2, 3, -11, 4, -6, 7, 3, 1, 4, -10, 3, -8, 7, 1, 3, 4, -8, 3, -10], 10) = 80.0
pista: Este código encuentra lo que más se nota, que casi siempre es la respiración. Hay que dejar fuera los ritmos que no pueden ser un corazón.
pista: La onda que da `k` vueltas en `n` medidas da `60 * k * por_segundo / n` por minuto. Quédate con las que estén entre 40 y 200, y busca ahí la más fuerte.
```

```empieza
def pulsaciones(senal, por_segundo):
    notas = dft(senal)
    fuerte = max(range(1, len(senal) // 2), key=lambda k: abs(notas[k]))
    return 60 * fuerte * por_segundo / len(senal)
```

```resuelto
def pulsaciones(senal, por_segundo):
    notas = dft(senal)
    por_minuto = {k: 60 * k * por_segundo / len(senal) for k in range(1, len(senal) // 2)}
    posibles = [k for k in por_minuto if 40 <= por_minuto[k] <= 200]
    return por_minuto[max(posibles, key=lambda k: abs(notas[k]))]
```

**Venía de la transformada de Fourier.** Lo que se sabe de antes también es un dato: un corazón no late 12 veces por minuto, así que eso se aparta sin mirarlo. Con 5 segundos de medidas, los ritmos van de 12 en 12. Por eso el reloj tarda un rato en darte el número, y por eso se equivoca cuando corres: tu brazo también va a un ritmo, y a veces es el mismo.

### Cuánto abrir cada radiador

Cada radiador calienta mucho su habitación, y un poco las de al lado. La tabla tiene una fila por habitación y una columna por radiador: cuántos grados sube esa habitación por cada punto que se abre. Escribe `cuanto_abrir`, que recibe la tabla, los grados que hace fuera y los que quieres en cada habitación, y devuelve cuánto hay que abrir cada uno, con un decimal. Si alguno tuviera que enfriar, `None`.

```problema
casos: cuanto_abrir([[4, 1], [1, 4]], 10, [20, 20]) = [2.0, 2.0]; cuanto_abrir([[0, 2], [3, 1]], 5, [21, 20]) = [2.3, 8.0]; cuanto_abrir([[4, 1], [1, 4]], 10, [30, 12]) = None; cuanto_abrir([[4, 1, 0], [1, 3, 1], [0, 1, 5]], 0, [20, 21, 20]) = [3.8, 4.7, 3.1]; cuanto_abrir([[2, 1], [1, 2]], 8, [20, 14]) = [6.0, 0.0]; cuanto_abrir([[3, 1], [1, 3]], 5, [10, 20]) = [0.0, 5.0]
pista: Este código solo piensa en el radiador de cada habitación, como si los demás no calentaran nada. Aquí todo depende de todo: es un sistema de ecuaciones. ¿Cuántos grados tienen que poner entre todos en cada habitación?
pista: Los que quieres, menos los que ya hace fuera. En el segundo caso hay un 0 el primero, así que no vale cualquier forma de resolverlo. Y cuando tengas los números, míralos: ¿qué significaría abrir un radiador −1? ¿Y si sale −0,0000000000000003?
```

```empieza
def cuanto_abrir(tabla, fuera, quiero):
    return [round((quiero[i] - fuera) / tabla[i][i], 1) for i in range(len(quiero))]
```

```resuelto
def cuanto_abrir(tabla, fuera, quiero):
    faltan = [grados - fuera for grados in quiero]
    abrir = resolver_estable(tabla, faltan)
    if min(abrir) < -1e-9:
        return None
    return [max(0.0, round(x, 1)) for x in abrir]
```

**Venía del pivoteo parcial.** En el último caso, el primer radiador tiene que quedarse cerrado. Por el redondeo sale un poquito menos que 0, y mirar solo si es negativo contestaría que no se puede. Lo nuevo es la última pregunta. El sistema siempre contesta: en el tercer caso dice que el segundo radiador tiene que **enfriar**. La cuenta está bien, y la respuesta no sirve. Un sistema de ecuaciones no sabe que habla de radiadores, y eso lo tienes que mirar tú.
