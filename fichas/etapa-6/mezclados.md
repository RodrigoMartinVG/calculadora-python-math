# Problemas mezclados

Seis problemas de toda la etapa, sin decir de qué ficha sale cada uno. Todos tienen por dentro otro igual y más chico, o hay que mirar todas las posibilidades. Al resolver cada uno se dice de dónde venía.

### Lo que ocupa una carpeta

Una carpeta se apunta con dos cosas: lo que ocupan los archivos que tiene sueltos, y la lista de las carpetas que lleva dentro. `[10, []]` son 10 megas y ninguna carpeta. `[10, [[5, []], [1, []]]]` son 10 megas y dos carpetas, una de 5 y otra de 1. Cada una de esas puede llevar más dentro. Escribe `ocupa`, que dice cuánto ocupa todo.

```problema
casos: ocupa([10, []]) = 10; ocupa([10, [[5, []], [1, []]]]) = 16; ocupa([10, [[5, [[2, []]]], [1, []]]]) = 18; ocupa([0, [[0, [[0, [[7, []]]]]]]]) = 7
pista: Este código suma los archivos de cada carpeta de dentro, pero no mira si esas llevan otras. ¿Qué función sabe decir lo que ocupa una carpeta entera?
pista: La que estás escribiendo. En lugar de `carpeta[0]`, suma `ocupa(carpeta)`.
```

```empieza
def ocupa(carpeta):
    total = carpeta[0]
    for otra in carpeta[1]:
        total += otra[0]
    return total
```

```resuelto
def ocupa(carpeta):
    total = carpeta[0]
    for otra in carpeta[1]:
        total += ocupa(otra)
    return total
```

**Venía del factorial.** ¿Y dónde está el caso que detiene? En el `for`. Si una carpeta no lleva ninguna dentro, no da ninguna vuelta y no llama a nadie. Es lo que hace tu ordenador cuando le preguntas cuánto ocupa una carpeta, y por eso tarda.

### La tira de papel

Dobla una tira de papel por la mitad, siempre hacia el mismo lado, y ábrela. Queda un pliegue hacia abajo. Dóblala dos veces y ábrela: hay tres, y no todos van hacia el mismo lado. Escribe `pliegues`, que recibe cuántas veces se dobla y devuelve los pliegues de izquierda a derecha: 1 si va hacia abajo y 0 si va hacia arriba.

La primera vez que se dobla queda el pliegue del medio. A partir de ahí se están doblando las dos mitades a la vez, una encima de otra. La de la derecha está dada la vuelta, así que sus pliegues salen **al revés**: el último va el primero, y el que en la otra va hacia abajo, en esta va hacia arriba.

```problema
casos: pliegues(1) = [1]; pliegues(2) = [1, 1, 0]; pliegues(3) = [1, 1, 0, 1, 1, 0, 0]; pliegues(0) = []; len(pliegues(10)) = 1023
pista: Este código pone en la derecha lo mismo que en la izquierda. Falta darle la vuelta, y son dos vueltas distintas.
pista: `reversed(mitad)` la recorre desde el final. Y para cambiar un 1 por un 0 y un 0 por un 1, basta con `1 - p`.
```

```empieza
def pliegues(veces):
    if veces == 0:
        return []
    mitad = pliegues(veces - 1)
    return mitad + [1] + mitad
```

```resuelto
def pliegues(veces):
    if veces == 0:
        return []
    mitad = pliegues(veces - 1)
    return mitad + [1] + [1 - p for p in reversed(mitad)]
```

**Venía de las torres de Hanoi.** Un trozo, algo en medio y otro trozo casi igual. Pruébalo con una tira de verdad. Si la abres dejando cada pliegue en ángulo recto, sale un dibujo que se llama la curva del dragón.

### Vestirse en orden

Tienes `n` prendas, de la 0 a la `n - 1`. Algunas van antes que otras: los calcetines, antes que los zapatos. `antes` es una lista de parejas: `[0, 1]` quiere decir que la 0 va antes que la 1. Escribe `maneras_de_vestirse`, que devuelve todos los órdenes en que te las puedes poner.

```problema
casos: maneras_de_vestirse(3, [[0, 1]]) = [[0, 1, 2], [0, 2, 1], [2, 0, 1]]; maneras_de_vestirse(2, []) = [[0, 1], [1, 0]]; maneras_de_vestirse(3, [[0, 1], [1, 2]]) = [[0, 1, 2]]; len(maneras_de_vestirse(4, [[0, 1], [2, 3]])) = 6; maneras_de_vestirse(2, [[0, 1], [1, 0]]) = []
pista: Este código acepta un orden si se cumple alguna de las condiciones. ¿Cuántas se tienen que cumplir?
pista: Todas. Empieza suponiendo que el orden vale, y en cuanto una pareja esté al revés, ya no vale.
```

```empieza
def maneras_de_vestirse(n, antes):
    maneras = []
    for orden in permutaciones(list(range(n))):
        vale = False
        for primera, segunda in antes:
            if orden.index(primera) < orden.index(segunda):
                vale = True
        if vale:
            maneras.append(orden)
    return maneras
```

```resuelto
def maneras_de_vestirse(n, antes):
    maneras = []
    for orden in permutaciones(list(range(n))):
        vale = True
        for primera, segunda in antes:
            if orden.index(primera) > orden.index(segunda):
                vale = False
        if vale:
            maneras.append(orden)
    return maneras
```

**Venía de las permutaciones.** Se generan todos los órdenes y se tiran los que no cumplen. Con las tareas de una obra, o con los programas que instala un ordenador, se hace la misma pregunta. En el último caso cada prenda tiene que ir antes que la otra, y no hay ninguna manera.

### La furgoneta

Llevas cajas al mercado. Cada una pesa unos kilos y deja una ganancia, y la furgoneta no aguanta todas. Escribe `mejor_carga`, que recibe los pesos, las ganancias y los kilos que caben, y devuelve lo más que se puede ganar en un viaje.

```problema
casos: mejor_carga([3, 4, 5], [4, 5, 6], 7) = 9; mejor_carga([3, 4, 5], [4, 5, 6], 2) = 0; mejor_carga([3, 4, 5], [4, 5, 6], 6) = 6; mejor_carga([6, 5, 5], [13, 10, 10], 10) = 20; mejor_carga([1, 1, 1], [5, 1, 5], 2) = 10; mejor_carga([], [], 5) = 0
pista: Este código coge siempre la que más deja de las que caben. Con pesos 6, 5 y 5 se queda con la de 13, y se podían ganar 20. ¿Cuántas maneras hay de elegir cajas?
pista: Recorre `subconjuntos(list(range(len(pesos))))`: cada uno es una lista de posiciones. Suma sus pesos y sus ganancias, y si caben, mira si es la mejor.
```

```empieza
def mejor_carga(pesos, ganancias, cabe):
    gana = 0
    quedan = list(range(len(pesos)))
    while quedan != []:
        mejor = quedan[0]
        for i in quedan:
            if ganancias[i] > ganancias[mejor]:
                mejor = i
        if pesos[mejor] <= cabe:
            gana += ganancias[mejor]
            cabe = cabe - pesos[mejor]
        quedan = [i for i in quedan if i != mejor]
    return gana
```

```resuelto
def mejor_carga(pesos, ganancias, cabe):
    gana = 0
    for elegidos in subconjuntos(list(range(len(pesos)))):
        peso = sum([pesos[i] for i in elegidos])
        gana_con = sum([ganancias[i] for i in elegidos])
        if peso <= cabe:
            gana = max(gana, gana_con)
    return gana
```

**Venía de los subconjuntos.** Se llama **el problema de la mochila**, y es de los más estudiados que hay. También es el de quien elige en qué gastar un presupuesto. Coger siempre lo que mejor pinta es rápido y a veces falla. Mirarlo todo no falla nunca, y a veces no termina.

### Quién hace qué

Tres personas y tres trabajos. En la tabla está lo que cobra cada una por cada trabajo: en la fila 0, lo que cobra la primera. Cada una hace uno. Escribe `mas_barato_posible`, que devuelve lo menos que se puede pagar en total.

```problema
casos: mas_barato_posible([[9, 2, 7], [6, 4, 3], [5, 8, 1]]) = 9; mas_barato_posible([[1, 2], [3, 10]]) = 5; mas_barato_posible([[4]]) = 4; mas_barato_posible([[1, 1, 1], [1, 1, 1], [1, 1, 1]]) = 3; mas_barato_posible([[5, 9, 1, 4], [2, 6, 3, 8], [7, 1, 8, 5], [3, 4, 9, 2]]) = 6
pista: Este código le da a cada persona su trabajo más barato, y con el segundo caso le da el mismo a las dos. Si la primera hace el trabajo `j`, ¿qué tabla queda para las demás?
pista: La que sale al tapar la primera fila y la columna `j`. Lo que cuesta es `a[0][j]` más lo menos que se puede pagar en lo que queda. Quédate con el menor de todos los `j`.
```

```empieza
def mas_barato_posible(a):
    total = 0
    for fila in a:
        total += min(fila)
    return total
```

```resuelto
def mas_barato_posible(a):
    if len(a) == 1:
        return a[0][0]
    mejor = None
    for j in range(len(a)):
        queda = [fila[:j] + fila[j + 1 :] for fila in a[1:]]
        cuesta = a[0][j] + mas_barato_posible(queda)
        if mejor is None or cuesta < mejor:
            mejor = cuesta
    return mejor
```

**Venía del determinante.** Se tapa la fila y la columna, igual. En lugar de multiplicar se suma, y en lugar de sumar se elige el menor. Con 20 personas esto no termina. Pero para este problema, al contrario que para contar repartos, sí se conoce un camino rápido.

### En las dos listas

Dos tiendas tienen la lista de sus clientes por número, en orden y sin repetir. Escribe `en_las_dos`, que devuelve los que están en las dos listas. Con cien mil clientes en cada una, no compares todos con todos.

```problema
casos: en_las_dos([1, 3, 5, 7], [3, 4, 5, 8]) = [3, 5]; en_las_dos([1, 2], [3, 4]) = []; en_las_dos([], [1]) = []; en_las_dos([1, 2, 3], [1, 2, 3]) = [1, 2, 3]; en_las_dos([5, 9], [1, 2, 3, 9]) = [9]; en_las_dos([2, 8], [1, 2, 3]) = [2]
pista: Este código mira solo si coinciden los de la misma posición. Si el de delante en la primera es 1 y en la segunda es 3, ¿puede estar el 1 más adelante en la segunda?
pista: No, porque todos los que quedan son mayores. Avanza en la lista del menor. Y si son iguales, apúntalo y avanza en las dos.
```

```empieza
def en_las_dos(una, otra):
    comunes = []
    i = 0
    while i < len(una) and i < len(otra):
        if una[i] == otra[i]:
            comunes.append(una[i])
        i += 1
    return comunes
```

```resuelto
def en_las_dos(una, otra):
    comunes = []
    i = 0
    j = 0
    while i < len(una) and j < len(otra):
        if una[i] == otra[j]:
            comunes.append(una[i])
            i += 1
            j += 1
        elif una[i] < otra[j]:
            i += 1
        else:
            j += 1
    return comunes
```

**Venía de Mergesort**, de la mitad que junta. Como las dos están en orden, basta con mirar el de delante de cada una. Con cien mil clientes son como mucho doscientos mil pasos, y comparando todos con todos serían diez mil millones.
