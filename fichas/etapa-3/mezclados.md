# Problemas mezclados

Seis problemas de toda la etapa, sin decir de qué ficha sale cada uno. Todos tienen una tabla, a la vista o escondida. Al resolver cada uno se dice de dónde venía.

### Los puntos de la liga

Cada equipo ha jugado un partido contra cada uno de los demás. En la tabla `goles`, la fila 0, columna 1, dice cuántos goles le metió el equipo 0 al equipo 1. Ganar da 3 puntos, empatar, 1, y perder, ninguno. La diagonal no se usa: nadie juega contra sí mismo. Escribe `puntos_de_liga`, que recibe la tabla y devuelve una lista con los puntos de cada equipo.

```problema
casos: puntos_de_liga([[0, 2, 1], [1, 0, 0], [1, 3, 0]]) = [4, 0, 4]; puntos_de_liga([[0, 0], [0, 0]]) = [1, 1]; puntos_de_liga([[0, 5], [2, 0]]) = [3, 0]; puntos_de_liga([[0, 1, 1, 1], [0, 0, 2, 2], [0, 2, 0, 0], [3, 1, 0, 0]]) = [6, 4, 2, 4]
pista: Para saber quién ganó un partido hacen falta dos casillas. Si una es la fila 0, columna 1, ¿cuál es la otra?
pista: Compara `goles[i][j]` con `goles[j][i]`. Cuidado cuando `i` y `j` son iguales: contaría como un empate.
```

```empieza
def puntos_de_liga(goles):
    puntos = []
    for i in range(len(goles)):
        total = 0
        for j in range(len(goles)):
            total += goles[i][j]
        puntos.append(total)
    return puntos
```

```resuelto
def puntos_de_liga(goles):
    puntos = []
    for i in range(len(goles)):
        total = 0
        for j in range(len(goles)):
            if goles[i][j] > goles[j][i]:
                total += 3
            if i != j and goles[i][j] == goles[j][i]:
                total += 1
        puntos.append(total)
    return puntos
```

**Venía de la transpuesta.** Lo que un equipo marcó está en (i, j), y lo que recibió, en (j, i). No hace falta darle la vuelta a la tabla entera: basta con saber que el otro número está al otro lado de la diagonal.

### La mejor bajada

En una pista de esquí hay una puerta arriba, dos debajo, tres más abajo… Cada una da unos puntos. Desde una puerta solo se puede ir a la que tiene justo debajo o a la siguiente. Escribe `mejor_bajada`, que recibe la tabla de puntos, una fila por altura, y devuelve cuántos puntos hace la mejor bajada.

```problema
casos: mejor_bajada([[3], [7, 4], [2, 4, 6], [8, 5, 9, 3]]) = 23; mejor_bajada([[5]]) = 5; mejor_bajada([[1], [9, 1], [1, 1, 50]]) = 52; mejor_bajada([[1], [2, 3]]) = 4; mejor_bajada([[2], [3, 3], [1, 8, 1]]) = 13
pista: Ir siempre a la puerta que más da no sirve: mira el tercer caso. Una puerta mala puede llevar a una muy buena.
pista: Empieza por abajo. Si ya sabes lo mejor que se saca desde cada puerta de una fila, la de encima suma lo suyo y elige la mejor de las dos.
```

```empieza
def mejor_bajada(puertas):
    total = 0
    k = 0
    for fila in puertas:
        if k + 1 < len(fila) and fila[k + 1] > fila[k]:
            k = k + 1
        total += fila[k]
    return total
```

```resuelto
def mejor_bajada(puertas):
    mejor = [0] * (len(puertas) + 1)
    for fila in reversed(puertas):
        nueva = []
        for k in range(len(fila)):
            if mejor[k] > mejor[k + 1]:
                nueva.append(fila[k] + mejor[k])
            else:
                nueva.append(fila[k] + mejor[k + 1])
        mejor = nueva
    return mejor[0]
```

**Venía del triángulo de Pascal.** Allí se sumaban los dos de arriba; aquí se elige el mejor de los dos de abajo. Con 20 filas hay 524 288 bajadas, y salen 210 sumas. Empezar por el final para no arrepentirse después es una idea que vuelve muchas veces.

```datos
2**19 = 524288
sum(range(1, 21)) = 210
```

### En blanco y negro

En una foto en color, cada punto son tres números: cuánto rojo, cuánto verde y cuánto azul. Para pasarla a gris no se hace la media, porque el verde se ve mucho más que el azul. Se toman 299 partes de rojo, 587 de verde y 114 de azul, de cada 1000. Escribe `a_grises`, que recibe la foto, una tabla de puntos, y devuelve la tabla de grises. Los decimales se quitan, sin redondear.

```problema
casos: a_grises([[[255, 255, 255], [0, 0, 0]]]) = [[255, 0]]; a_grises([[[255, 0, 0], [0, 255, 0], [0, 0, 255]]]) = [[76, 149, 29]]; a_grises([[[100, 50, 20]], [[10, 20, 30]]]) = [[61], [18]]; a_grises([[[158, 63, 42], [43, 20, 249]]]) = [[89, 52]]
pista: Cada punto es una lista de tres números, y las partes, otra. ¿Qué cuenta junta dos listas en un número?
pista: `producto_escalar(punto, [299, 587, 114])`, y después dividir entre 1000 con `//`.
```

```empieza
def a_grises(foto):
    grises = []
    for fila in foto:
        nueva = []
        for punto in fila:
            nueva.append(sum(punto) // 3)
        grises.append(nueva)
    return grises
```

```resuelto
def a_grises(foto):
    grises = []
    for fila in foto:
        nueva = []
        for punto in fila:
            nueva.append(producto_escalar(punto, [299, 587, 114]) // 1000)
        grises.append(nueva)
    return grises
```

**Venía de los vectores.** Una media es un producto escalar en el que todos pesan lo mismo. Aquí cada color pesa lo suyo. Son los pesos que usa Pillow, la librería que tiene el filtro de difuminar. Pillow, además, redondea.

### Un mes en la pared

Un calendario pone los días en filas de siete, de lunes a domingo. Escribe `calendario`, que recibe en qué día de la semana empieza el mes, con el 0 para el lunes, y cuántos días tiene. Devuelve la tabla, una fila por semana, con un 0 en los huecos.

```problema
casos: calendario(2, 31) = [[0, 0, 1, 2, 3, 4, 5], [6, 7, 8, 9, 10, 11, 12], [13, 14, 15, 16, 17, 18, 19], [20, 21, 22, 23, 24, 25, 26], [27, 28, 29, 30, 31, 0, 0]]; calendario(6, 1) = [[0, 0, 0, 0, 0, 0, 1]]; calendario(0, 7) = [[1, 2, 3, 4, 5, 6, 7]]; calendario(6, 9) = [[0, 0, 0, 0, 0, 0, 1], [2, 3, 4, 5, 6, 7, 8], [9, 0, 0, 0, 0, 0, 0]]; calendario(0, 8) = [[1, 2, 3, 4, 5, 6, 7], [8, 0, 0, 0, 0, 0, 0]]
pista: Imagina las casillas numeradas de corrido: la 0, la 1, la 2… El día 1 va en la casilla `primero`. ¿En qué fila y en qué columna está la casilla 9?
pista: La 9 está en la fila 9 // 7 y la columna 9 % 7. Prepara primero la tabla llena de ceros, y después deja cada día en su sitio.
```

```empieza
def calendario(primero, dias):
    semanas = []
    for semana in range((primero + dias + 6) // 7):
        semanas.append([0] * 7)
    return semanas
```

```resuelto
def calendario(primero, dias):
    semanas = []
    for semana in range((primero + dias + 6) // 7):
        semanas.append([0] * 7)
    for dia in range(1, dias + 1):
        casilla = primero + dia - 1
        semanas[casilla // 7][casilla % 7] = dia
    return semanas
```

**Venía de una variante de la transpuesta**, la que preparaba la tabla y dejaba cada número en su sitio. Los dos índices salen de una sola división: el resultado es la fila, y lo que sobra, la columna. El `+ 6` del principio redondea hacia arriba: una semana a medias también necesita su fila. Así guarda `numpy` sus tablas, con todos los números seguidos.

### El robot obediente

Un robot está en el punto `[0, 0]`, mirando hacia arriba. Obedece tres letras: A es avanzar una casilla, D es girar a la derecha e I es girar a la izquierda. Escribe `robot`, que recibe un texto con las órdenes y devuelve dónde acaba: cuánto a la derecha y cuánto hacia arriba.

```problema
casos: robot("AAA") = [0, 3]; robot("ADAA") = [2, 1]; robot("AIA") = [-1, 1]; robot("ADADADA") = [0, 0]; robot("DDA") = [0, -1]; robot("") = [0, 0]; robot("IIIA") = [1, 0]
pista: Se podría escribir un caso para cada dirección en la que mira. Pero hacia dónde mira también es una flecha: `[0, 1]` es hacia arriba.
pista: Girar a la derecha convierte `[x, y]` en `[y, -x]`. Hacia la izquierda, en `[-y, x]`. Avanzar es sumar la flecha al lugar.
```

```empieza
def robot(ordenes):
    lugar = [0, 0]
    mira = [0, 1]
    for orden in ordenes:
        if orden == "A":
            lugar = [lugar[0] + mira[0], lugar[1] + mira[1]]
    return lugar
```

```resuelto
def robot(ordenes):
    lugar = [0, 0]
    mira = [0, 1]
    for orden in ordenes:
        if orden == "A":
            lugar = [lugar[0] + mira[0], lugar[1] + mira[1]]
        if orden == "D":
            mira = [mira[1], -mira[0]]
        if orden == "I":
            mira = [-mira[1], mira[0]]
    return lugar
```

**Venía del producto de matrices**, de la figura que se giraba un cuarto de vuelta. Al guardar la dirección como una flecha, y no como una palabra, girar es una cuenta y no hacen falta cuatro casos.

### Las cumbres del mapa

Un mapa de alturas es una tabla de números mayores que 0. Una cumbre es una casilla **más alta que todas** las que la rodean, también en diagonal. Fuera del mapa no hay nada que la tape. Escribe `cumbres`, que recibe el mapa y devuelve cuántas hay.

```problema
casos: cumbres([[1, 2, 1], [2, 5, 2], [1, 2, 1]]) = 1; cumbres([[5, 1, 5], [1, 1, 1], [5, 1, 5]]) = 4; cumbres([[3, 3], [3, 3]]) = 0; cumbres([[1]]) = 1; cumbres([[1, 2, 3, 2, 1, 4]]) = 2; cumbres([[1, 1, 1], [1, 4, 1], [1, 1, 5]]) = 1
pista: Hay que mirar el cuadro de 3 por 3 de cada casilla. ¿Qué se hacía para que los bordes no fueran un caso aparte?
pista: Cuenta cuántas del cuadro son iguales o más altas que la del centro. La del centro es igual a sí misma: si solo sale 1, es una cumbre.
```

```empieza
def cumbres(mapa):
    ancho = len(mapa[0])
    rodeado = [[0] * (ancho + 2)]
    for fila in mapa:
        rodeado.append([0] + fila + [0])
    rodeado.append([0] * (ancho + 2))
    cuantas = 0
    for i in range(1, len(mapa) + 1):
        for j in range(1, ancho + 1):
            if rodeado[i][j] > rodeado[i][j - 1] and rodeado[i][j] > rodeado[i][j + 1]:
                cuantas += 1
    return cuantas
```

```resuelto
def cumbres(mapa):
    ancho = len(mapa[0])
    rodeado = [[0] * (ancho + 2)]
    for fila in mapa:
        rodeado.append([0] + fila + [0])
    rodeado.append([0] * (ancho + 2))
    cuantas = 0
    for i in range(1, len(mapa) + 1):
        for j in range(1, ancho + 1):
            la_tapan = 0
            for f in range(i - 1, i + 2):
                for c in range(j - 1, j + 2):
                    if rodeado[f][c] >= rodeado[i][j]:
                        la_tapan += 1
            if la_tapan == 1:
                cuantas += 1
    return cuantas
```

**Venía del juego de la vida.** El mismo cuadro y el mismo borde de ceros, con otra pregunta: allí se contaban vivas, y aquí, las que tapan. Son cuatro bucles, uno dentro de otro, y se leen bien porque cada pareja hace una sola cosa.
