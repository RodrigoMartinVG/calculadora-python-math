# Problemas mezclados

Seis problemas de toda la etapa, sin decir de qué ficha sale cada uno. En todos hay que recordar algo: una respuesta, una fila o una tabla. Al resolver cada uno se dice de dónde venía.

### La palabra que más sale

Escribe `la_mas_usada`, que recibe una lista de palabras y devuelve la que más veces aparece. Si empatan, la que salió antes. Si la lista está vacía, `None`. No vuelvas a contar la lista entera por cada palabra.

```problema
casos: la_mas_usada(["mar", "sol", "sol"]) = "sol"; la_mas_usada(["pan", "sal", "pan", "sal"]) = "pan"; la_mas_usada(["uno"]) = "uno"; la_mas_usada([]) = None; la_mas_usada(["a", "b", "c", "b", "c", "c"]) = "c"
pista: Este código apunta un 1 cada vez que ve una palabra, y borra lo que había. ¿Qué tendría que hacer si ya estaba?
pista: Si no está en el diccionario, apúntala con un 0. Y después, esté o no, `cuantas[palabra] += 1`.
```

```empieza
def la_mas_usada(palabras):
    cuantas = {}
    for palabra in palabras:
        cuantas[palabra] = 1
    mejor = None
    for palabra in palabras:
        if mejor is None or cuantas[palabra] > cuantas[mejor]:
            mejor = palabra
    return mejor
```

```resuelto
def la_mas_usada(palabras):
    cuantas = {}
    for palabra in palabras:
        if palabra not in cuantas:
            cuantas[palabra] = 0
        cuantas[palabra] += 1
    mejor = None
    for palabra in palabras:
        if mejor is None or cuantas[palabra] > cuantas[mejor]:
            mejor = palabra
    return mejor
```

**Venía de Fibonacci**, del cuaderno. Es lo mismo sin recursión: antes de escribir se mira si ya hay algo apuntado. Python lo trae hecho en `Counter`, y contar así es seguramente lo que más se hace con un diccionario.

### El paso más barato

Una tabla dice lo que cuesta pasar por cada casilla de un mapa. Se empieza arriba a la izquierda y se acaba abajo a la derecha, y solo se puede ir hacia la derecha o hacia abajo. Escribe `paso_mas_barato`, que dice cuánto cuesta el camino más barato, contando la primera y la última.

```problema
casos: paso_mas_barato([[1, 3, 1], [1, 5, 1], [4, 2, 1]]) = 7; paso_mas_barato([[1, 2, 9], [3, 9, 9], [1, 1, 1]]) = 7; paso_mas_barato([[5]]) = 5; paso_mas_barato([[1, 2, 3]]) = 6; paso_mas_barato([[1], [2], [4]]) = 7; paso_mas_barato([[1, 1, 1], [9, 9, 1], [1, 1, 1]]) = 5
pista: Este código va siempre hacia la casilla vecina más barata, y con la segunda tabla se mete en un sitio carísimo. En lugar de decidir por dónde seguir, piensa por dónde se ha podido **llegar** a cada casilla.
pista: Haz otra tabla igual de grande. En cada casilla, lo que cuesta ella más lo mejor entre la de arriba y la de la izquierda. En la primera fila y en la primera columna solo hay una de las dos.
```

```empieza
def paso_mas_barato(cuesta):
    i, j = 0, 0
    total = cuesta[0][0]
    while i < len(cuesta) - 1 or j < len(cuesta[0]) - 1:
        if i == len(cuesta) - 1:
            j += 1
        elif j == len(cuesta[0]) - 1:
            i += 1
        elif cuesta[i][j + 1] <= cuesta[i + 1][j]:
            j += 1
        else:
            i += 1
        total += cuesta[i][j]
    return total
```

```resuelto
def paso_mas_barato(cuesta):
    mejor = [[0] * len(cuesta[0]) for _ in cuesta]
    for i in range(len(cuesta)):
        for j in range(len(cuesta[0])):
            if i == 0 and j == 0:
                antes = 0
            elif i == 0:
                antes = mejor[i][j - 1]
            elif j == 0:
                antes = mejor[i - 1][j]
            else:
                antes = min(mejor[i - 1][j], mejor[i][j - 1])
            mejor[i][j] = cuesta[i][j] + antes
    return mejor[-1][-1]
```

**Venía de la subsecuencia común.** Una tabla en la que cada casilla mira a sus vecinas ya resueltas. Así se busca también por dónde recortar una foto para que se note lo menos posible.

### Días de trabajo

Te ofrecen trabajo todos los días de un mes, y cada día pagan una cosa. Pero es tan cansado que no puedes trabajar dos días seguidos. Escribe `mejor_paga`, que recibe lo que pagan cada día y dice lo más que se puede ganar.

```problema
casos: mejor_paga([5, 1, 1, 5]) = 10; mejor_paga([2, 1, 4, 9]) = 11; mejor_paga([3, 2, 5, 10, 7]) = 15; mejor_paga([4]) = 4; mejor_paga([]) = 0; mejor_paga([5, 5, 10, 100, 10, 5]) = 110; mejor_paga([1, 9, 1]) = 9
pista: Este código trabaja un día sí y uno no, y elige por cuál empezar. Con `[5, 1, 1, 5]` conviene descansar dos días. Si ya supieras lo mejor hasta ayer y hasta anteayer, ¿qué harías hoy?
pista: O descansas, y te quedas con lo de ayer, o trabajas, y cobras lo de hoy más lo mejor hasta anteayer. Empieza con `mejor = [0, 0]`, y ve añadiendo.
```

```empieza
def mejor_paga(paga):
    pares = 0
    impares = 0
    for i in range(len(paga)):
        if i % 2 == 0:
            pares += paga[i]
        else:
            impares += paga[i]
    return max(pares, impares)
```

```resuelto
def mejor_paga(paga):
    mejor = [0, 0]
    for hoy in paga:
        mejor.append(max(mejor[-1], mejor[-2] + hoy))
    return mejor[-1]
```

**Venía de Fibonacci**, de la versión que va de abajo arriba. Cada día depende de los dos anteriores, como cada peldaño. Donde allí se sumaba, aquí se elige.

### La furgoneta, con cuarenta cajas

En la etapa anterior cargaste una furgoneta mirando todas las maneras de elegir cajas. Con 40 cajas son más de un billón, y no termina. Este código hace la pregunta caja a caja: con ella o sin ella. Con pocas cajas acierta, y con 40 tampoco termina. Arréglalo.

```problema
casos: mejor_carga_grande([3, 4, 5], [4, 5, 6], 7) = 9; mejor_carga_grande([6, 5, 5], [13, 10, 10], 10) = 20; mejor_carga_grande([], [], 5) = 0; mejor_carga_grande([3, 4, 5], [4, 5, 6], 2) = 0; mejor_carga_grande([3, 4, 5, 6] * 10, [4, 5, 6, 9] * 10, 100) = 142
pista: Hay preguntas que se repiten: se llega a la misma caja con los mismos kilos libres por muchos caminos. ¿Qué dos números cambian de una llamada a otra?
pista: `i` y `cabe`. Son la clave. `vistos` ya viaja en todas las llamadas, y nadie lo usa: mira si está, calcula si no, y apunta.
```

```empieza
def mejor_carga_grande(pesos, ganancias, cabe):
    return gana_desde(0, cabe, pesos, ganancias, {})


def gana_desde(i, cabe, pesos, ganancias, vistos):
    if i == len(pesos):
        return 0
    mejor = gana_desde(i + 1, cabe, pesos, ganancias, vistos)
    if pesos[i] <= cabe:
        con = gana_desde(i + 1, cabe - pesos[i], pesos, ganancias, vistos)
        mejor = max(mejor, ganancias[i] + con)
    return mejor
```

```resuelto
def mejor_carga_grande(pesos, ganancias, cabe):
    return gana_desde(0, cabe, pesos, ganancias, {})


def gana_desde(i, cabe, pesos, ganancias, vistos):
    if i == len(pesos):
        return 0
    if (i, cabe) not in vistos:
        mejor = gana_desde(i + 1, cabe, pesos, ganancias, vistos)
        if pesos[i] <= cabe:
            con = gana_desde(i + 1, cabe - pesos[i], pesos, ganancias, vistos)
            mejor = max(mejor, ganancias[i] + con)
        vistos[i, cabe] = mejor
    return vistos[i, cabe]
```

**Venía de las particiones.** Con ella o sin ella, y una pareja como clave. Las listas de pesos y de ganancias también se pasan en cada llamada, y no van en la clave porque no cambian nunca. Con 40 cajas y 100 kilos hay, como mucho, unas 4000 preguntas distintas.

### Sin espacios

Alguien ha escrito un texto sin espacios: «casados». ¿Es una palabra, o son «casa» y «dos»? Escribe `maneras_de_separar`, que recibe el texto y la lista de palabras que existen, y dice de cuántas maneras se puede separar entero.

```problema
casos: maneras_de_separar("casados", ["casa", "dos", "casados"]) = 2; maneras_de_separar("solo", ["sol"]) = 0; maneras_de_separar("aaaa", ["a", "aa"]) = 5; maneras_de_separar("", ["sol"]) = 1; maneras_de_separar("marysol", ["mar", "y", "sol", "mary"]) = 2; maneras_de_separar("a" * 60, ["a", "aa"]) = 2504730781961
pista: Este código se conforma con la primera palabra que encaja al comienzo, y no mira las demás. ¿Qué habría que hacer con lo que da cada una?
pista: Sumarlo. Y con sesenta letras no termina, porque se llega al mismo resto por muchos caminos. Haz otra función que lleve además un cuaderno, con lo que queda de texto como clave.
```

```empieza
def maneras_de_separar(texto, palabras):
    if texto == "":
        return 1
    for palabra in palabras:
        if texto[: len(palabra)] == palabra:
            return maneras_de_separar(texto[len(palabra) :], palabras)
    return 0
```

```resuelto
def maneras_de_separar(texto, palabras):
    return separar(texto, palabras, {})


def separar(texto, palabras, vistos):
    if texto == "":
        return 1
    if texto not in vistos:
        maneras = 0
        for palabra in palabras:
            if texto[: len(palabra)] == palabra:
                maneras += separar(texto[len(palabra) :], palabras, vistos)
        vistos[texto] = maneras
    return vistos[texto]
```

**Venía de la distancia de edición**: se va quitando texto del comienzo, y la pregunta es lo que queda. Con `@cache` no se puede, porque `palabras` es una lista y no sirve como clave. En japonés y en chino se escribe sin espacios, y un buscador tiene que hacer esto con cada frase.

### El billete de tren

Un billete de un día cuesta 2 euros. Uno para siete días seguidos, 7. Y uno para treinta, 20. Escribe `abonos`, que recibe los días en los que vas a viajar, en orden, y dice lo menos que puedes gastar.

```problema
casos: abonos([1, 4, 6, 7, 8, 20]) = 11; abonos([1, 2, 3]) = 6; abonos([1, 2, 3, 4, 5, 6, 7]) = 7; abonos(list(range(1, 32))) = 22; abonos([]) = 0; abonos([3]) = 2; abonos(list(range(1, 31))) = 20; abonos([1, 2, 3, 4, 5, 6, 30, 31]) = 11
pista: Este código compra un billete cada día. Haz una casilla por cada día del calendario, con lo menos que se ha gastado hasta entonces. Si un día no viajas, ¿cuánto pone?
pista: Lo mismo que el día anterior. Y si viajas, el último billete pudo ser de uno, de siete o de treinta días: lo que se llevaba gastado antes de empezar ese billete, más lo que cuesta. Con `max(0, dia - 7)` no te sales por el comienzo.
```

```empieza
def abonos(dias):
    return 2 * len(dias)
```

```resuelto
def abonos(dias):
    if dias == []:
        return 0
    gasto = [0] * (dias[-1] + 1)
    for dia in range(1, dias[-1] + 1):
        if dia not in dias:
            gasto[dia] = gasto[dia - 1]
        else:
            de_uno = gasto[dia - 1] + 2
            de_siete = gasto[max(0, dia - 7)] + 7
            de_treinta = gasto[max(0, dia - 30)] + 20
            gasto[dia] = min(de_uno, de_siete, de_treinta)
    return gasto[-1]
```

**Venía del cambio de monedas.** La pregunta es la misma: ¿cuál fue la última? Allí era la última moneda, y aquí, el último billete.
