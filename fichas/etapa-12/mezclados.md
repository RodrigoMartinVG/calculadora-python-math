# Problemas mezclados

Seis problemas de toda la etapa, sin decir de qué ficha sale cada uno. Antes de escribir nada, hazte una pregunta: **¿qué es aquí un punto, y qué es pasar de uno a otro?** A veces un punto es un lugar. Otras, una persona, una prenda o lo que queda en dos jarras. Al resolver cada uno se dice de dónde venía.

### Colorear un mapa

Dos países con frontera no pueden ir del mismo color. Escribe `colorear`, que recibe con quién limita cada país, los colores que hay y los países que ya están pintados. Devuelve todos con su color, o `None` si no se puede.

Ve por orden: cada país, con el primer color de la lista que valga.

```problema
casos: colorear({"A": ["B"], "B": ["A"]}, ["rojo", "azul"], {}) = {"A": "rojo", "B": "azul"}; colorear({"A": ["B", "C"], "B": ["A", "C"], "C": ["A", "B"]}, ["rojo", "azul"], {}) = None; colorear({"A": ["C"], "B": ["D"], "C": ["A", "D"], "D": ["B", "C"]}, ["rojo", "azul"], {}) = {"A": "rojo", "B": "azul", "C": "azul", "D": "rojo"}; colorear({"A": ["B", "C"], "B": ["A", "C"], "C": ["A", "B"]}, ["rojo", "azul", "gris"], {}) = {"A": "rojo", "B": "azul", "C": "gris"}; colorear({"A": ["B"], "B": ["A"]}, ["rojo", "azul"], {"A": "azul"}) = {"A": "azul", "B": "rojo"}
pista: En el tercero se puede, y este código dice que no. A y B no se tocan, y los pinta a los dos de rojo. Después D no tiene con qué. ¿Quién tendría que cambiar de opinión?
pista: B. Lo que devuelve la llamada puede ser `None`, y eso quiere decir que por ahí no había salida. Devuélvelo solo si no lo es. Si lo es, que el `for` siga con el color siguiente.
```

```empieza
def colorear(fronteras, colores, pintados):
    faltan = [pais for pais in fronteras if pais not in pintados]
    if len(faltan) == 0:
        return pintados
    pais = faltan[0]
    for color in colores:
        if all(pintados.get(vecino) != color for vecino in fronteras[pais]):
            return colorear(fronteras, colores, pintados | {pais: color})
    return None
```

```resuelto
def colorear(fronteras, colores, pintados):
    faltan = [pais for pais in fronteras if pais not in pintados]
    if len(faltan) == 0:
        return pintados
    pais = faltan[0]
    for color in colores:
        if all(pintados.get(vecino) != color for vecino in fronteras[pais]):
            mapa_entero = colorear(fronteras, colores, pintados | {pais: color})
            if mapa_entero is not None:
                return mapa_entero
    return None
```

**Venía de Ocho reinas.** Cambia la reina por un país, la columna por un color y el ataque por la frontera. Lo demás es igual: probar, seguir, y **volver atrás** si no sale. Con cuatro colores se puede pintar cualquier mapa en el que cada país sea de una sola pieza. Se sospechaba desde 1852, y se demostró en 1976, con un ordenador que revisó casi dos mil casos. Sirve también para poner exámenes: cada asignatura es un país, cada hora, un color, y hay frontera si alguien va a las dos.

### Cuatro litros justos

Tienes dos jarras sin marcas, y un grifo. Se puede llenar una hasta arriba, vaciarla entera, o echarla en la otra **hasta que una se acabe o la otra se llene**. Escribe `jarras`, que recibe lo que cabe en cada una y los litros que quieres. Devuelve cuántas de esas cosas hay que hacer, como poco, para tenerlos en una de las dos. Si no se puede, `None`.

```problema
casos: jarras(3, 5, 4) = 6; jarras(3, 5, 5) = 1; jarras(4, 6, 3) = None; jarras(3, 5, 2) = 2; jarras(1, 2, 0) = 0; jarras(5, 3, 1) = 4
pista: Un punto es cuánta agua hay en cada una, como `(0, 5)`. De cada punto salen seis caminos, y aquí solo hay cuatro. ¿Cuáles faltan?
pista: Echar la primera en la segunda, y al revés. Lo que pasa es lo que hay o lo que cabe, lo menor de las dos cosas: `pasa = min(a, grande - b)`, y se llega a `(a - pasa, b + pasa)`.
```

```empieza
def jarras(chica, grande, litros):
    red = {}
    for a in range(chica + 1):
        for b in range(grande + 1):
            red[(a, b)] = [(chica, b), (a, grande), (0, b), (a, 0)]
    pasos = distancias(red, (0, 0))
    valen = [pasos[agua] for agua in pasos if litros in agua]
    return min(valen, default=None)
```

```resuelto
def jarras(chica, grande, litros):
    red = {}
    for a in range(chica + 1):
        for b in range(grande + 1):
            red[(a, b)] = [(chica, b), (a, grande), (0, b), (a, 0)]
            pasa = min(a, grande - b)
            red[(a, b)].append((a - pasa, b + pasa))
            vuelve = min(b, chica - a)
            red[(a, b)].append((a + vuelve, b - vuelve))
    pasos = distancias(red, (0, 0))
    valen = [pasos[agua] for agua in pasos if litros in agua]
    return min(valen, default=None)
```

**Venía de Recorrido en anchura.** No hay mapa ni gente, pero hay una red: cada punto es una situación, y cada paso, algo que se puede hacer. Los puzles y los juegos de mesa se resuelven así. ¿Y por qué con jarras de 4 y 6 no salen 3 litros? Porque todo lo que se puede medir es múltiplo de 2, que es `mcd(4, 6)`. Euclides ya lo habría sabido, sin jarras.

### ¿Por quién empiezo?

Hay que avisar a todo el grupo. Cada persona que se entera se lo cuenta, al día siguiente, a toda la gente que conoce. Tú solo puedes llamar a una. Escribe `quien_empieza`, que recibe las parejas de conocidos y devuelve a quién llamar para que **la última en enterarse se entere cuanto antes**. Si hay varias, la primera por orden alfabético. Todas están unidas, aunque sea a través de otras.

```problema
casos: quien_empieza([["Ana", "Leo"], ["Leo", "Eva"]]) = "Leo"; quien_empieza([["Ana", "B1"], ["Ana", "B2"], ["Ana", "Carlos"], ["Carlos", "Dora"], ["Dora", "Eva"], ["Eva", "Fran"]]) = "Carlos"; quien_empieza([["Leo", "Ana"]]) = "Ana"; quien_empieza([["A", "B"], ["B", "C"], ["C", "D"], ["D", "A"], ["D", "E"], ["E", "F"]]) = "D"; quien_empieza([["A", "B"], ["B", "C"], ["C", "D"], ["D", "E"]]) = "C"
pista: Este código llama a quien conoce a más gente. Parece buena idea, y en el segundo caso es Ana. ¿Cuánto tarda en enterarse Fran?
pista: Cuatro días, y empezando por Carlos serían tres. De cada persona importa **el día en que se entera la última**: el mayor de sus `distancias`. Quédate con quien lo tenga menor.
```

```empieza
def quien_empieza(conocidos):
    red = grafo(conocidos)
    return max(sorted(red), key=lambda persona: len(red[persona]))
```

```resuelto
def quien_empieza(conocidos):
    red = grafo(conocidos)
    return min(sorted(red), key=lambda persona: max(distancias(red, persona).values()))
```

**Venía de Recorrido en anchura**, hecho una vez desde cada persona. Conocer a mucha gente y estar **en el centro** son cosas distintas. Es la misma pregunta que dónde poner un parque de bomberos, o una ambulancia, para que el sitio más lejano quede lo más cerca posible.

### Primero los calcetines

Hay prendas que van debajo de otras. Escribe `como_vestirse`, que recibe, de cada prenda, las que hay que llevar puestas antes. Devuelve una lista con todas, en un orden en el que te las puedas poner. Si hay varios, vale cualquiera. Siempre hay uno.

```problema
casos: como_vestirse({"abrigo": ["jersey"], "camisa": [], "jersey": ["camisa"]}) = ["camisa", "jersey", "abrigo"]; como_vestirse({"zapatos": ["calcetines", "pantalón"], "pantalón": ["calcetines"], "calcetines": []}) = ["calcetines", "pantalón", "zapatos"]; como_vestirse({"gorro": []}) = ["gorro"]; como_vestirse({"masa": ["harina"], "harina": [], "tarta": ["masa", "crema"], "crema": ["masa"]}) = ["harina", "masa", "crema", "tarta"]; como_vestirse({"a": ["b", "c"], "b": ["d"], "c": ["b", "d"], "d": []}) = ["d", "b", "c", "a"]
pista: Es el recorrido de la cueva, tal cual: se pone la prenda y luego mira lo que iba debajo. ¿Qué hay que mirar **antes** de ponérsela?
pista: Las que faltan. Si no falta ninguna, póntela. Si falta alguna, devuelve la prenda a la pila y pon encima las que faltan: cuando vuelva a salir, ya las llevarás.
```

```empieza
def como_vestirse(debajo):
    puestas = []
    pendientes = Pila()
    for prenda in debajo:
        pendientes.poner(prenda)
    while len(pendientes) > 0:
        prenda = pendientes.quitar()
        if prenda not in puestas:
            puestas.append(prenda)
            for otra in debajo[prenda]:
                pendientes.poner(otra)
    return puestas
```

```resuelto
def como_vestirse(debajo):
    puestas = []
    pendientes = Pila()
    for prenda in debajo:
        pendientes.poner(prenda)
    while len(pendientes) > 0:
        prenda = pendientes.quitar()
        if prenda not in puestas:
            faltan = [otra for otra in debajo[prenda] if otra not in puestas]
            if len(faltan) == 0:
                puestas.append(prenda)
            else:
                pendientes.poner(prenda)
                for otra in faltan:
                    pendientes.poner(otra)
    return puestas
```

**Venía de Recorrido en profundidad.** Se va hasta el fondo, y las cosas se apuntan **a la vuelta**, cuando ya no queda nada debajo. Se llama orden topológico. Lo hace una hoja de cálculo para saber qué celda calcular antes, y tu ordenador al instalar un programa que necesita otros. Python lo trae hecho, en `graphlib`. Si el calcetín necesitara el zapato, y el zapato, el calcetín, no habría orden posible, y este código no acabaría nunca.

### Sube el agua

De un terreno se sabe la altura de cada casilla, en metros. El agua sube de metro en metro, y tapa las casillas que están **a su altura o por debajo**. Escribe `cuando_sube_el_agua`, que recibe las filas de alturas y devuelve una lista: cuántas islas hay con el agua a 0, a 1, a 2… hasta que no queda ninguna. Dos casillas secas que se tocan por un lado son de la misma isla.

```problema
casos: cuando_sube_el_agua([[1, 3, 1], [2, 1, 3]]) = [1, 3, 2, 0]; cuando_sube_el_agua([[0, 0], [0, 0]]) = [0]; cuando_sube_el_agua([[2, 1, 2]]) = [1, 2, 0]; cuando_sube_el_agua([[1]]) = [1, 0]; cuando_sube_el_agua([[3, 1, 2, 1, 3]]) = [1, 3, 2, 0]; cuando_sube_el_agua([[1, 0, 1], [1, 1, 1], [0, 1, 0]]) = [1, 0]
pista: Esto cuenta bien las islas, pero solo con el agua a 0. ¿Cuántas veces hay que hacerlo, y qué cambia de una a otra?
pista: Una por cada metro, del 0 a la casilla más alta: `for agua in range(max(max(fila) for fila in alturas) + 1)`. Dentro va todo lo demás, y lo único que cambia es qué casillas están secas.
```

```empieza
def cuando_sube_el_agua(alturas):
    seco = {(f, c) for f, fila in enumerate(alturas) for c, alto in enumerate(fila) if alto > 0}
    red = {}
    for f, c in seco:
        lados = [(f - 1, c), (f + 1, c), (f, c - 1), (f, c + 1)]
        red[(f, c)] = [lado for lado in lados if lado in seco]
    return [len(componentes(red))]
```

```resuelto
def cuando_sube_el_agua(alturas):
    cuantas = []
    for agua in range(max(max(fila) for fila in alturas) + 1):
        seco = {(f, c) for f, fila in enumerate(alturas) for c, alto in enumerate(fila) if alto > agua}
        red = {}
        for f, c in seco:
            lados = [(f - 1, c), (f + 1, c), (f, c - 1), (f, c + 1)]
            red[(f, c)] = [lado for lado in lados if lado in seco]
        cuantas.append(len(componentes(red)))
    return cuantas
```

**Venía de Componentes conexas**, una vez por cada altura del agua. El número sube y baja: primero una isla se parte en varias, y después van desapareciendo. Con fotos se hace lo mismo. Se trata el brillo como si fuera altura, se inunda, y así se separan dos células que salen pegadas.

### La ruta más segura

Mandas un paquete por una red de caminos, y en cada uno se sabe la parte de los que llegan: con 0,9, llegan nueve de cada diez. Escribe `la_mas_segura`, que recibe los tramos y dos sitios. Devuelve la mayor parte que puede llegar, eligiendo bien la ruta. Se puede ir de uno a otro. Redondea a cuatro decimales.

Si pasa por dos tramos de 0,9, llegan nueve de cada diez **de los que pasaron el primero**: 0,9 × 0,9 = 0,81.

```problema
casos: la_mas_segura([["A", "B", 0.9], ["B", "C", 0.9], ["A", "C", 0.5]], "A", "C") = 0.81; la_mas_segura([["A", "B", 0.5], ["B", "C", 0.5], ["A", "C", 0.3]], "A", "C") = 0.3; la_mas_segura([["A", "B", 0.7]], "A", "B") = 0.7; la_mas_segura([["A", "B", 0.7]], "B", "B") = 1; la_mas_segura([["A", "B", 0.5], ["B", "D", 1], ["A", "C", 0.8], ["C", "D", 0.8]], "A", "D") = 0.64; la_mas_segura([["A", "B", 0.95], ["B", "C", 0.95], ["C", "D", 0.95]], "A", "D") = 0.8574
pista: Las cuentas están bien: multiplica, como hay que hacer. Pero el montículo saca **el menor**, y por eso este código encuentra la peor ruta.
pista: Con el signo, como en el cierre de la etapa anterior. Empieza en `-1` y multiplica igual: así los negativos salen antes cuanto más lejos del cero están. Al final, quítale el signo.
```

```empieza
def la_mas_segura(tramos, inicio, fin):
    red = mapa(tramos)
    llegan = {}
    pendientes = Monticulo()
    pendientes.poner((1, inicio))
    while len(pendientes) > 0:
        parte, actual = pendientes.quitar()
        if actual not in llegan:
            llegan[actual] = parte
            for vecino, pasan in red[actual].items():
                pendientes.poner((parte * pasan, vecino))
    return round(llegan[fin], 4)
```

```resuelto
def la_mas_segura(tramos, inicio, fin):
    red = mapa(tramos)
    llegan = {}
    pendientes = Monticulo()
    pendientes.poner((-1, inicio))
    while len(pendientes) > 0:
        parte, actual = pendientes.quitar()
        if actual not in llegan:
            llegan[actual] = parte
            for vecino, pasan in red[actual].items():
                pendientes.poner((parte * pasan, vecino))
    return -round(llegan[fin], 4)
```

**Venía de Dijkstra.** Sumar minutos nunca los baja, y multiplicar por algo que no pasa de 1 nunca lo sube. Es la misma condición, del revés: **seguir adelante no puede mejorar lo que llevas**. Por eso el primero que sale del montículo ya es definitivo. Hay quien lo hace sin tocar el algoritmo: con logaritmos, multiplicar se convierte en sumar.
