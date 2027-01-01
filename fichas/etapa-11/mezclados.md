# Problemas mezclados

Seis problemas de toda la etapa, sin decir de qué ficha sale cada uno. Antes de escribir nada, hazte una pregunta: **¿qué es lo que hay que preguntar una y otra vez?** La respuesta casi siempre dice qué estructura hace falta. Al resolver cada uno se dice de dónde venía.

### Lo último que has usado

El teléfono tiene abiertas unas pocas aplicaciones. Cuando abres otra y no cabe, cierra **la que llevas más tiempo sin usar**. Escribe `recientes`, que recibe las que vas usando y cuántas caben. Devuelve las que quedan abiertas, y la última es la que acabas de usar.

```problema
casos: recientes(["mapa", "fotos", "mapa", "correo"], 2) = ["mapa", "correo"]; recientes(["a", "b", "c"], 2) = ["b", "c"]; recientes(["a", "b", "a", "c", "b"], 2) = ["c", "b"]; recientes([], 3) = []; recientes(["a", "a"], 1) = ["a"]; recientes(["a", "b", "c", "a", "d"], 3) = ["c", "a", "d"]
pista: Este código cierra la que lleva más tiempo **abierta**. En el primer caso cierra el mapa, y lo acababas de usar. ¿Qué hay que hacer cuando se usa una que ya estaba?
pista: Pasa a ser la última. Quítala de donde esté, con `abiertas.remove(cual)`, y añádela al final como si fuera nueva.
```

```empieza
def recientes(usos, caben):
    abiertas = []
    for cual in usos:
        if cual not in abiertas:
            if len(abiertas) == caben:
                abiertas.pop(0)
            abiertas.append(cual)
    return abiertas
```

```resuelto
def recientes(usos, caben):
    abiertas = []
    for cual in usos:
        if cual in abiertas:
            abiertas.remove(cual)
        elif len(abiertas) == caben:
            abiertas.pop(0)
        abiertas.append(cual)
    return abiertas
```

**Venía de Lista enlazada.** Se quita uno de en medio y se pone al final, y eso en una lista mueve a los demás. Con cuatro aplicaciones da igual. Con un millón de resultados guardados, se hace con una cadena, y un diccionario que dice dónde está cada uno. Es `lru_cache`.

### Sin repetir ninguna

Una radio presume de poner muchas canciones seguidas sin repetir. Cada letra es una canción. Escribe `tramo_sin_repetir`, que recibe las del día y dice cuántas tiene el tramo más largo sin ninguna repetida.

```problema
casos: tramo_sin_repetir("abcabcbb") = 3; tramo_sin_repetir("bbbb") = 1; tramo_sin_repetir("abba") = 2; tramo_sin_repetir("") = 0; tramo_sin_repetir("dvdf") = 3; tramo_sin_repetir("abcdea") = 5
pista: Cuando una se repite, el tramo vuelve a empezar justo detrás de la vez anterior. En `"abba"`, al llegar la segunda `a`, ¿dónde vuelve a empezar este código?
pista: Detrás de la primera `a`, que ya había quedado fuera. El principio nunca puede ir hacia atrás: quédate con el mayor de los dos.
```

```empieza
def tramo_sin_repetir(canciones):
    ultima = {}
    desde = mejor = 0
    for i, cancion in enumerate(canciones):
        if cancion in ultima:
            desde = ultima[cancion] + 1
        ultima[cancion] = i
        mejor = max(mejor, i - desde + 1)
    return mejor
```

```resuelto
def tramo_sin_repetir(canciones):
    ultima = {}
    desde = mejor = 0
    for i, cancion in enumerate(canciones):
        if cancion in ultima:
            desde = max(desde, ultima[cancion] + 1)
        ultima[cancion] = i
        mejor = max(mejor, i - desde + 1)
    return mejor
```

**Venía de Tabla hash.** La pregunta que se repite es «¿cuándo sonó esta por última vez?», y una tabla la contesta al momento. Sin ella habría que mirar hacia atrás con cada canción.

### Desde el tren

Vas en tren mirando edificios, y por la ventana caben unos cuantos a la vez. Escribe `el_mas_alto`, que recibe las alturas en orden y cuántos caben. Devuelve la altura del más alto que se ve en cada momento.

Hay uno que no hace falta recordar: el que tiene **detrás otro igual o más alto**. Ese otro va a estar en la ventana más tiempo que él.

```problema
casos: el_mas_alto([3, 1, 4, 1, 5], 3) = [4, 4, 5]; el_mas_alto([9, 1, 2, 3], 2) = [9, 2, 3]; el_mas_alto([5, 4, 3, 2, 1], 2) = [5, 4, 3, 2]; el_mas_alto([1, 2, 3], 1) = [1, 2, 3]; el_mas_alto([7], 1) = [7]; el_mas_alto([4, 4, 1, 1], 2) = [4, 4, 1]
pista: En `posibles` están los que aún pueden ser el más alto, y el primero es el mayor. Con `[9, 1, 2, 3]`, este código dice siempre 9. ¿Qué ha pasado con ese edificio?
pista: Que ya no se ve. Si la posición del primero es `i - caben` o menos, ha quedado atrás: `posibles.popleft()`.
```

```empieza
from collections import deque


def el_mas_alto(alturas, caben):
    posibles = deque()
    salida = []
    for i, altura in enumerate(alturas):
        while len(posibles) > 0 and alturas[posibles[-1]] <= altura:
            posibles.pop()
        posibles.append(i)
        if i >= caben - 1:
            salida.append(alturas[posibles[0]])
    return salida
```

```resuelto
from collections import deque


def el_mas_alto(alturas, caben):
    posibles = deque()
    salida = []
    for i, altura in enumerate(alturas):
        while len(posibles) > 0 and alturas[posibles[-1]] <= altura:
            posibles.pop()
        posibles.append(i)
        if posibles[0] <= i - caben:
            posibles.popleft()
        if i >= caben - 1:
            salida.append(alturas[posibles[0]])
    return salida
```

**Venía de Pila y de Cola, a la vez.** Por detrás se quita como en una pila, y por delante, como en una cola. Por eso hacía falta `deque`, que sabe hacer las dos cosas. Cada edificio entra una vez y sale una vez, quepan tres o tres mil.

### El precio más bajo

En una tienda puedes quitar unas cuantas cifras del precio, y las demás se quedan en su orden. Escribe `quitar_cifras`, que recibe el precio y cuántas hay que quitar, y devuelve lo menos que puedes pagar. Si no queda ninguna, 0.

```problema
casos: quitar_cifras(1432219, 3) = 1219; quitar_cifras(12345, 2) = 123; quitar_cifras(10200, 1) = 200; quitar_cifras(10, 2) = 0; quitar_cifras(112, 1) = 11; quitar_cifras(9, 1) = 0; quitar_cifras(531, 2) = 1
pista: Una cifra sobra si la que viene detrás es más pequeña. Este código ya las quita. ¿Y si van de menor a mayor, como en 12345?
pista: Entonces no se quita ninguna por el camino, y sobran las del final. Después del bucle, quita con `pop` las que falten.
```

```empieza
def quitar_cifras(precio, quitar):
    quedan = []
    for cifra in str(precio):
        while quitar > 0 and len(quedan) > 0 and quedan[-1] > cifra:
            quedan.pop()
            quitar -= 1
        quedan.append(cifra)
    return int("0" + "".join(quedan))
```

```resuelto
def quitar_cifras(precio, quitar):
    quedan = []
    for cifra in str(precio):
        while quitar > 0 and len(quedan) > 0 and quedan[-1] > cifra:
            quedan.pop()
            quitar -= 1
        quedan.append(cifra)
    for _ in range(quitar):
        quedan.pop()
    return int("0" + "".join(quedan))
```

**Venía de Pila.** Es la misma idea que «¿Cuánto falta para que haga más calor?»: se guardan las que aún pueden servir, y cuando llega una mejor se van las de arriba. Las cifras de la izquierda pesan más, y por eso se arreglan antes.

### ¿Cuándo sale la mía?

Una impresora de oficina tiene una cola, pero mira lo urgente que es cada trabajo: el 1 es lo más urgente. Coge el primero, y si queda **otro más urgente**, lo devuelve al final. Si no, lo imprime. Escribe `cuando_se_imprime`, que recibe las urgencias y en qué posición está tu trabajo, y dice cuántos se habrán impreso cuando salga, contando el tuyo.

```problema
casos: cuando_se_imprime([2, 3, 1, 2], 2) = 1; cuando_se_imprime([9, 9, 1, 9, 9, 9], 0) = 5; cuando_se_imprime([1, 1, 1], 2) = 3; cuando_se_imprime([5], 0) = 1; cuando_se_imprime([3, 2, 1], 0) = 3; cuando_se_imprime([2, 1, 2, 1], 2) = 4
pista: Este código imprime en el orden de la cola, sin mirar la urgencia. ¿Qué dos cosas hay que saber del que se coge?
pista: Cuánto urge y cuál es la mayor urgencia de los que esperan. Si no es la suya, `cola.poner((urge, quien))` y a por el siguiente.
```

```empieza
def cuando_se_imprime(urgencias, mio):
    cola = Cola(len(urgencias))
    for quien, urge in enumerate(urgencias):
        cola.poner((urge, quien))
    faltan = sorted(urgencias)
    impresos = 0
    while impresos < len(urgencias):
        urge, quien = cola.quitar()
        impresos += 1
        if quien == mio:
            return impresos
```

```resuelto
def cuando_se_imprime(urgencias, mio):
    cola = Cola(len(urgencias))
    for quien, urge in enumerate(urgencias):
        cola.poner((urge, quien))
    faltan = sorted(urgencias)
    impresos = 0
    while impresos < len(urgencias):
        urge, quien = cola.quitar()
        if urge > faltan[impresos]:
            cola.poner((urge, quien))
        else:
            impresos += 1
            if quien == mio:
                return impresos
```

**Venía de Cola.** Los trabajos dan vueltas como en el corro. Para saber quién es el más urgente de los que quedan bastaba con ordenarlos una vez, porque aquí no llega nadie más. Si siguieran llegando, haría falta un montículo.

### Demasiado juntas

En una agenda hay varias citas al día, y se repiten **todos los días**. Escribe `lo_mas_cerca`, que recibe las horas como textos y dice cuántos minutos separan a las dos que están más cerca. Siempre hay dos, por lo menos.

```problema
casos: lo_mas_cerca(["23:50", "12:00", "00:10"]) = 20; lo_mas_cerca(["09:00", "17:00", "09:45"]) = 45; lo_mas_cerca(["10:00", "10:00"]) = 0; lo_mas_cerca(["00:00", "12:00"]) = 720; lo_mas_cerca(["08:00", "20:30"]) = 690; lo_mas_cerca(["23:59", "00:00", "11:00"]) = 1
pista: Ordenadas, solo hay que comparar cada una con la siguiente. Este código lo hace. ¿Con quién hay que comparar la última?
pista: Con la primera, que es la de mañana: `minutos[0] + 24 * 60`. Añádela al final de la lista antes de comparar.
```

```empieza
def lo_mas_cerca(horas):
    minutos = sorted(int(hora[:2]) * 60 + int(hora[3:]) for hora in horas)
    return min(minutos[i + 1] - minutos[i] for i in range(len(minutos) - 1))
```

```resuelto
def lo_mas_cerca(horas):
    minutos = sorted(int(hora[:2]) * 60 + int(hora[3:]) for hora in horas)
    minutos.append(minutos[0] + 24 * 60)
    return min(minutos[i + 1] - minutos[i] for i in range(len(minutos) - 1))
```

**Venía de Árbol de búsqueda.** Las más cercanas tienen que ser vecinas, y para encontrar vecinos hay que guardar en orden. Una tabla hash no habría servido: ahí las 9:00 y las 9:01 pueden caer cada una en una punta.
