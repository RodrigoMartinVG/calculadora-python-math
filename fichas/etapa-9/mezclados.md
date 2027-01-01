# Problemas mezclados

Seis problemas de toda la etapa, sin decir de qué ficha sale cada uno. En casi todos el trabajo está en escribir la tabla: qué va en cada fila y qué en cada columna. Al resolver cada uno se dice de dónde venía.

### Una ración exacta

Estás planeando la comida de una travesía. Cada alimento es una lista: gramos de proteína y de hidratos por ración. Las lentejas son `[9, 20]`, y el arroz, `[3, 28]`. Quieres llegar justo a 30 de proteína y 152 de hidratos.

Escribe `raciones`, que recibe los alimentos y el objetivo, y devuelve cuántas raciones de cada uno.

```problema
casos: raciones([[9, 20], [3, 28]], [30, 152]) = [2, 4]; raciones([[9, 20], [3, 28]], [15, 44]) = [3/2, 1/2]; raciones([[1, 0], [0, 1]], [5, 7]) = [5, 7]; raciones([[2, 1], [1, 3]], [7, 11]) = [2, 3]; raciones([[4, 1, 0], [0, 2, 1], [1, 0, 5]], [11, 4, 16]) = [2, 1, 3]
pista: En un sistema, cada fila es una condición: una para la proteína y otra para los hidratos. Los datos llegan con una fila por alimento.
pista: Hay que darle la vuelta a la tabla antes de resolver: `transpuesta(alimentos)`.
```

```empieza
def raciones(alimentos, objetivo):
    return resolver(alimentos, objetivo)
```

```resuelto
def raciones(alimentos, objetivo):
    return resolver(transpuesta(alimentos), objetivo)
```

**Venía de Sistemas lineales.** El código estaba casi hecho. Lo difícil era ver que los datos venían por alimentos y las condiciones van por nutrientes. Cuando un sistema dé algo raro, mira primero si la tabla está tumbada.

### ¿Están en línea?

Un dron pasa por varios puntos, cada uno con sus coordenadas, en metros enteros. Pueden ser dos, tres o las que sean. Escribe `en_linea`, que dice si todos están en la misma recta.

```problema
casos: en_linea([[1, 1], [2, 3], [3, 5]]) = True; en_linea([[1, 1], [2, 3], [3, 6]]) = False; en_linea([[1, 2, 3], [2, 4, 6], [4, 8, 12]]) = True; en_linea([[1, 0, 0], [0, 1, 0], [0, 0, 1]]) = False; en_linea([[5, 5], [5, 5], [7, 1]]) = True; en_linea([[4, 9], [4, 9]]) = True; en_linea([[0, 1], [1, 1], [2, 1], [3, 2]]) = False
pista: Este código solo entiende puntos de dos coordenadas, y si los dos primeros son el mismo dice que sí a todo. Mira los puntos desde el primero: cuánto hay que moverse para llegar a cada uno. Si están en línea, ¿en qué se parecen esos movimientos?
pista: Todos van en la misma dirección, así que dicen lo mismo: su rango es 1, o 0 si no hay que moverse. Réstale a cada punto el primero, y pásale esa tabla a `escalonar`.
```

```empieza
def en_linea(puntos):
    x, y = puntos[0]
    a, b = puntos[1]
    return all((a - x) * (d - y) == (b - y) * (c - x) for c, d in puntos)
```

```resuelto
def en_linea(puntos):
    primero = puntos[0]
    movimientos = [[x - y for x, y in zip(punto, primero, strict=True)] for punto in puntos]
    reducida, rango = escalonar(movimientos)
    return rango <= 1
```

**Venía de Forma escalonada y rango.** El rango cuenta en cuántas direcciones distintas te puedes mover. Con 1, es una recta. Con 2, un plano: cambiando un número, la misma función dice si una mesa de muchas patas cojea.

### El ticket equivocado

Tienes tickets de sobra del mismo bar para saber los precios, y uno está mal copiado. Solo uno puede ser el malo. Escribe `ticket_equivocado`, que recibe la tabla y los totales, y dice qué fila es la mala, contando desde 0. Si todas cuadran, `None`.

```problema
casos: ticket_equivocado([[2, 1], [1, 3], [1, 1], [3, 1]], [7, 11, 5, 10]) = 3; ticket_equivocado([[2, 1], [1, 3], [1, 1], [3, 1]], [8, 11, 5, 9]) = 0; ticket_equivocado([[2, 1], [1, 3], [1, 1], [3, 1]], [7, 11, 5, 9]) = None; ticket_equivocado([[1, 0], [0, 1], [1, 1], [1, 2]], [4, 1, 6, 8]) = 1
pista: Si quitas el ticket malo, los demás cuadran. Este código los quita de uno en uno, pero se queda con el primero que no cuadra: hay que quedarse con el primero que sí.
pista: Y antes de quitar ninguno, prueba con todos: si ya cuadran, no sobra nada. Una función pequeña, `cuadran(a, b)`, con `try` y `except`, sirve para las dos cosas.
```

```empieza
def cuadran(a, b):
    try:
        resolver(a, b)
    except ValueError:
        return False
    return True


def ticket_equivocado(a, b):
    for i in range(len(a)):
        if not cuadran(a[:i] + a[i + 1 :], b[:i] + b[i + 1 :]):
            return i
    return None
```

```resuelto
def cuadran(a, b):
    try:
        resolver(a, b)
    except ValueError:
        return False
    return True


def ticket_equivocado(a, b):
    if cuadran(a, b):
        return None
    for i in range(len(a)):
        if cuadran(a[:i] + a[i + 1 :], b[:i] + b[i + 1 :]):
            return i
    return None
```

**Venía de Sistemas lineales.** Con dos precios bastan dos tickets, y el tercero solo sirve para saber que algo va mal. Hace falta un cuarto para saber cuál. Es la idea de los códigos que corrigen errores: se manda algún dato de más, y así una nave puede arreglar un mensaje que le llega roto.

### Conejos jóvenes y adultos

En una isla, cada mes, cada pareja adulta tiene dos parejas jóvenes y sigue viva. Las jóvenes se hacen adultas al mes siguiente. Escribe `parejas`, que recibe cuántas hay jóvenes y cuántas adultas, y cuántos meses pasan, y devuelve las dos cantidades en una lista.

```problema
casos: parejas(1, 0, 1) = [0, 1]; parejas(1, 0, 2) = [2, 1]; parejas(1, 0, 3) = [2, 3]; parejas(3, 5, 0) = [3, 5]; parejas(0, 1, 10) = [682, 683]; parejas(1, 0, 60) = [384307168202282326, 384307168202282325]
pista: Escribe la tabla de un mes. La primera fila son las jóvenes que habrá: ninguna sale de las jóvenes, y dos de cada adulta. ¿Y la segunda?
pista: Las adultas que habrá son las jóvenes de ahora más las adultas de ahora: `[1, 1]`. En este código la segunda fila se olvida de las adultas que ya había.
```

```empieza
def parejas(jovenes, adultas, meses):
    un_mes = [[0, 2], [1, 0]]
    tabla = potencia_matriz(un_mes, meses)
    return [fila[0] * jovenes + fila[1] * adultas for fila in tabla]
```

```resuelto
def parejas(jovenes, adultas, meses):
    un_mes = [[0, 2], [1, 1]]
    tabla = potencia_matriz(un_mes, meses)
    return [fila[0] * jovenes + fila[1] * adultas for fila in tabla]
```

**Venía de Potencia de matrices.** En la primera fila, de dónde salen las jóvenes. En la segunda, de dónde salen las adultas. Con más edades y con cuántas sobreviven, es como se estudia si una especie se recupera o se acaba. A los cinco años de esta isla no cabrían en el planeta: a la tabla le falta decir que se acaba la hierba.

### Desde los ojos del robot

Un robot está en un punto del campo y mira en una dirección. Sabes dónde está la pelota en el mapa, pero el robot necesita otra cosa: cuánto hacia delante, y cuánto hacia su izquierda. Lo mide en pasos, y un paso suyo es como la flecha que dice hacia dónde mira: con `[3, 4]`, avanza 3 y 4 de una vez.

Escribe `desde_el_robot`, que recibe dónde está, hacia dónde mira y dónde está la pelota. Si mira hacia `[0, 1]`, su izquierda es `[-1, 0]`.

```problema
casos: desde_el_robot([3, 2], [0, 1], [2, 7]) = [5, 1]; desde_el_robot([0, 0], [1, 0], [4, 3]) = [4, 3]; desde_el_robot([1, 1], [-1, 0], [1, 4]) = [0, -3]; desde_el_robot([5, 5], [0, -1], [5, 5]) = [0, 0]; desde_el_robot([0, 0], [3, 4], [6, 8]) = [2, 0]
pista: Con dos condiciones se dice todo: lo de delante más lo de la izquierda tiene que llevar del robot a la pelota, en x y en y. La tabla de este código está bien. ¿Y lo que tiene que dar?
pista: No es dónde está la pelota, sino cuánto hay del robot a la pelota: réstale a cada número el del robot.
```

```empieza
def desde_el_robot(robot, frente, pelota):
    x, y = frente
    tabla = [[x, -y], [y, x]]
    return resolver(tabla, pelota)
```

```resuelto
def desde_el_robot(robot, frente, pelota):
    x, y = frente
    tabla = [[x, -y], [y, x]]
    lejos = [pelota[0] - robot[0], pelota[1] - robot[1]]
    return resolver(tabla, lejos)
```

**Venía de Inversa por Gauss-Jordan**, aunque se resuelva con un sistema. Esa tabla pasa de lo que ve el robot al mapa, y aquí había que ir al revés. Con una sola pelota basta con un sistema. Un videojuego lo hace con cada punto de la pantalla, sesenta veces por segundo, y ahí se calcula la inversa una vez y se usa para todos.

### Una pieza que llega a todas partes

En un tablero sin bordes, una pieza sabe dos movimientos. Cada uno se puede hacer también al revés, y tantas veces como quieras. Con `[1, 0]` y `[0, 1]` llega a todas las casillas. Con `[2, 0]` y `[0, 1]`, solo a la mitad.

Escribe `llega_a_todas`, que recibe los dos movimientos y dice si puede ir a cualquier casilla.

```problema
casos: llega_a_todas([1, 0], [0, 1]) = True; llega_a_todas([2, 0], [0, 1]) = False; llega_a_todas([2, 1], [1, 1]) = True; llega_a_todas([1, 2], [2, 1]) = False; llega_a_todas([1, 2], [2, 4]) = False; llega_a_todas([1, 1], [2, 1]) = True; llega_a_todas([5, 3], [3, 2]) = True
pista: Este código mira cada dirección por separado, y con `[1, 2]` y `[2, 1]` se equivoca. Los dos movimientos forman un terreno, como el de la primera ficha, y las casillas a las que llega son sus esquinas, repetidas. ¿Cuánto puede medir para que no quede ninguna en medio?
pista: Lo mismo que una casilla: 1. Pero el determinante lleva signo, y según el orden sale 1 o −1. Usa `abs`.
```

```empieza
def llega_a_todas(uno, otro):
    x, y = uno
    a, b = otro
    return mcd(x, a) == 1 and mcd(y, b) == 1
```

```resuelto
def llega_a_todas(uno, otro):
    return abs(determinante_rapido([uno, otro])) == 1
```

**Venía de Determinante por eliminación.** Si el terreno mide 3, la pieza llega a una casilla de cada tres. Con 0, los dos movimientos van en la misma dirección, y no sale de una línea.
