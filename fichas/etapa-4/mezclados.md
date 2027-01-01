# Problemas mezclados

Seis problemas de toda la etapa, sin decir de qué ficha sale cada uno. Todos se pueden resolver con la forma torpe, y también sin repetir trabajo. Al resolver cada uno se dice de dónde venía.

### Comprar barato, vender caro

Tienes el precio de unas entradas cada día. Puedes comprar una un día y venderla otro, **más tarde**. Escribe `mejor_venta`, que recibe los precios en orden y devuelve lo más que se podía ganar. Si no se podía ganar nada, 0.

```problema
casos: mejor_venta([7, 1, 5, 3, 6, 4]) = 5; mejor_venta([7, 6, 4]) = 0; mejor_venta([2, 9, 1, 5]) = 7; mejor_venta([1, 2, 3]) = 2; mejor_venta([3]) = 0; mejor_venta([]) = 0
pista: Restar el más bajo del más alto no sirve, porque el alto puede ir antes. Si vendes hoy, ¿qué día te habría convenido comprar?
pista: El más barato de los que ya han pasado. Recuérdalo por el camino, y a cada precio réstale ese.
```

```empieza
def mejor_venta(precios):
    if len(precios) == 0:
        return 0
    return max(precios) - min(precios)
```

```resuelto
def mejor_venta(precios):
    ganancia = 0
    barato = None
    for precio in precios:
        if barato is None or precio < barato:
            barato = precio
        ganancia = max(ganancia, precio - barato)
    return ganancia
```

**Venía de la búsqueda del máximo.** Se recuerda lo mejor hasta ahora, y aquí son dos cosas: el precio más bajo y la mayor ganancia. También salía con la última ficha. Apunta cuánto sube o baja el precio cada día, y la mejor venta es el mejor tramo de esa lista.

### El sueldo de en medio

En una empresa hay cinco sueldos: 1100, 1200, 1300, 1500 y 20 000. La media es 5020, y no la cobra nadie. El de en medio, 1300, da mejor idea. Escribe `mediana`, que recibe los sueldos en cualquier orden y devuelve el que tiene tantos por debajo como por encima. Siempre habrá un número impar de sueldos. Si hay repetidos, es el que quedaría en el centro al ponerlos en fila.

```problema
casos: mediana([1200, 1500, 20000, 1100, 1300]) = 1300; mediana([3, 1, 2]) = 2; mediana([10, 1, 10]) = 10; mediana([5]) = 5; mediana([9, 8, 7, 6, 5, 4, 3]) = 6
pista: Si vinieran en orden, bastaría con mirar una casilla. ¿Cuál?
pista: La que está en `len(orden) // 2`. Con 5 sueldos es la 2, que tiene dos a cada lado.
```

```empieza
def mediana(sueldos):
    return sum(sueldos) // len(sueldos)
```

```resuelto
def mediana(sueldos):
    orden = insercion(sueldos)
    return orden[len(orden) // 2]
```

**Venía del orden por inserción.** Ordenar convierte «tantos por debajo como por encima» en una posición. A eso se le llama **mediana**. Cuando alguien te hable de un sueldo medio, pregunta cuál de los dos es.

```datos
(1100 + 1200 + 1300 + 1500 + 20000) // 5 = 5020
```

### ¿Cuántos tienen esa edad?

Tienes las edades de los habitantes de una ciudad en una lista, ya en orden. Escribe `cuantas_veces`, que recibe la lista y una edad, y devuelve cuántas personas la tienen. Con un millón de habitantes, no los cuentes de uno en uno.

```problema
casos: cuantas_veces([1, 4, 4, 4, 7, 9, 9], 4) = 3; cuantas_veces([1, 4, 4, 4, 7, 9, 9], 9) = 2; cuantas_veces([1, 4, 4, 4, 7, 9, 9], 1) = 1; cuantas_veces([1, 4, 4, 4, 7, 9, 9], 5) = 0; cuantas_veces([6, 6, 6, 6], 6) = 4; cuantas_veces([2, 3, 3, 4], 3) = 2; cuantas_veces([], 3) = 0
pista: Los que tienen 4 años están todos juntos. Si sabes dónde empieza ese grupo y dónde empieza el siguiente, no hace falta contarlos.
pista: Escribe otra función, `lugar`, que diga en qué posición empiezan los que tienen esa edad o más. Lo que buscas es `lugar(ordenada, x + 1) - lugar(ordenada, x)`.
```

```empieza
def cuantas_veces(ordenada, x):
    if buscar_ordenada(ordenada, x) is None:
        return 0
    return 1
```

```resuelto
def cuantas_veces(ordenada, x):
    return lugar(ordenada, x + 1) - lugar(ordenada, x)


def lugar(ordenada, x):
    desde = 0
    hasta = len(ordenada)
    while desde < hasta:
        medio = (desde + hasta) // 2
        if ordenada[medio] < x:
            desde = medio + 1
        else:
            hasta = medio
    return desde
```

**Venía de la búsqueda binaria.** Dos búsquedas de unas 20 vueltas, aunque haya cien mil personas con esa edad. Y la resta es la de las sumas acumuladas: los que hay hasta aquí, menos los que había hasta allí.

### ¿Cuánta gente a la vez?

Una sala apunta a qué hora entra y a qué hora sale cada persona. En `entradas` y `salidas`, la posición 0 es la primera persona, la 1, la segunda, y así. Escribe `a_la_vez`, que devuelve cuánta gente hubo dentro, como mucho, en el mismo momento. Si una sale a las 11 y otra entra a las 11, no coinciden.

```problema
casos: a_la_vez([9, 10, 11], [12, 11, 13]) = 2; a_la_vez([1, 2, 3], [4, 5, 6]) = 3; a_la_vez([1, 3, 5], [2, 4, 6]) = 1; a_la_vez([5, 1], [6, 9]) = 2; a_la_vez([8, 6, 7], [9, 7, 8]) = 1; a_la_vez([1, 2, 4, 5], [3, 9, 9, 9]) = 3; a_la_vez([], []) = 0
pista: Este código supone que las personas entran y salen en el orden en que están apuntadas. Para saber cuántas hay dentro, ¿importa quién sale?
pista: Solo importa a qué hora. Pon las entradas en orden y las salidas en orden, cada lista por su lado, y olvida a quién pertenecen.
```

```empieza
def a_la_vez(entradas, salidas):
    mejor = 0
    dentro = 0
    s = 0
    for hora in entradas:
        dentro += 1
        while salidas[s] <= hora:
            dentro = dentro - 1
            s += 1
        mejor = max(mejor, dentro)
    return mejor
```

```resuelto
def a_la_vez(entradas, salidas):
    entran = insercion(entradas)
    salen = insercion(salidas)
    mejor = 0
    dentro = 0
    s = 0
    for hora in entran:
        dentro += 1
        while salen[s] <= hora:
            dentro = dentro - 1
            s += 1
        mejor = max(mejor, dentro)
    return mejor
```

**Venía del orden por inserción.** Lo difícil no es ordenar, sino ver que se puede: al ordenar cada lista por su lado se pierde quién es quién, y para contar no hacía falta. Después se recorren las dos a la vez, con un dedo en cada una.

### Repartir la fila

Hay unos paquetes en fila, y dos personas se los van a repartir con un solo corte: una se lleva los de la izquierda y la otra, los de la derecha. Tienen que llevar los mismos kilos. Escribe `por_la_mitad`, que recibe los pesos y devuelve cuántos paquetes quedan a la izquierda del corte. Si no se puede, `None`. Todos pesan más de 0.

```problema
casos: por_la_mitad([3, 1, 2, 6]) = 3; por_la_mitad([1, 1]) = 1; por_la_mitad([1, 2, 3]) = 2; por_la_mitad([9, 2, 3, 4]) = 1; por_la_mitad([2, 3, 4]) = None; por_la_mitad([5]) = None
pista: Probar cada corte sumando los dos lados repite casi todas las sumas. ¿Qué lista tiene ya lo que pesa la parte izquierda, para cada corte?
pista: `acumular(pesos)`. El último total es lo que pesan todos: hay que encontrar la mitad de ese número en la lista.
```

```empieza
def por_la_mitad(pesos):
    return len(pesos) // 2
```

```resuelto
def por_la_mitad(pesos):
    return buscar_ordenada(acumular(pesos), sum(pesos) / 2)
```

**Venía de las sumas acumuladas.** La posición de cada total es el número de paquetes que van delante, así que encontrar la mitad es dar la respuesta. Y como todos pesan más de 0, los totales salen en orden: se puede buscar por mitades.

### Más de la mitad

En una votación, alguien ha sacado **más de la mitad** de los votos. Escribe `con_mayoria`, que recibe la lista de votos y devuelve quién ha sido. Inténtalo en una sola pasada, sin contar los de cada uno.

```problema
casos: con_mayoria(["Ana", "Luis", "Ana"]) = "Ana"; con_mayoria(["Luis", "Ana", "Ana"]) = "Ana"; con_mayoria([2, 3, 2, 4, 2]) = 2; con_mayoria([1, 1, 2, 2, 2]) = 2; con_mayoria([7]) = 7; con_mayoria([5, 5, 5, 1, 1]) = 5
pista: Junta cada voto con otro de alguien distinto, y tacha los dos. Si alguien tiene más de la mitad, ¿quién queda al final?
pista: Lleva a una persona apuntada y la ventaja que tiene. Un voto suyo suma 1, y el de otra resta 1. Si la ventaja está en 0, se apunta a la siguiente.
```

```empieza
def con_mayoria(votos):
    return votos[0]
```

```resuelto
def con_mayoria(votos):
    quien = None
    ventaja = 0
    for voto in votos:
        if ventaja == 0:
            quien = voto
        if voto == quien:
            ventaja += 1
        else:
            ventaja = ventaja - 1
    return quien
```

**Venía del subarreglo máximo.** Cuando lo acumulado ya no sirve, se suelta y se empieza de nuevo. Lo inventaron Robert Boyer y J Moore, y solo guarda dos cosas, aunque haya un millón de votos. Un aviso: si nadie pasa de la mitad, también contesta un nombre, así que hay que comprobarlo con otra pasada.
