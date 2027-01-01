# Problemas mezclados

Seis problemas de la etapa, sin decir de qué ficha sale cada uno. Antes de escribir nada, hazte una pregunta: **¿qué hay aquí dentro de qué?** Un paréntesis dentro de otro, una jugada dentro de otra, una repetición dentro de otra. Si algo lleva dentro cosas como él mismo, ya sabes dos maneras de tratarlo: con un montón o con una función que se llama a sí misma. Al resolver cada uno se dice de dónde venía.

### Contar átomos

El agua es `H 2 O`: dos átomos de hidrógeno y uno de oxígeno. El número va detrás de lo que cuenta. Y si va detrás de un paréntesis, cuenta todo lo de dentro: en `Ca ( O H ) 2` hay dos de oxígeno y dos de hidrógeno. Escribe `cuantos_atomos`, que recibe una fórmula química con los trozos separados por espacios, y devuelve un diccionario con cuántos átomos hay de cada clase.

```problema
casos: cuantos_atomos("H 2 O") = {"H": 2, "O": 1}; cuantos_atomos("Ca ( O H ) 2") = {"Ca": 1, "O": 2, "H": 2}; cuantos_atomos("C H 3 C H 2 O H") = {"C": 2, "H": 6, "O": 1}; cuantos_atomos("Fe 4 ( Fe ( C N ) 6 ) 3") = {"Fe": 7, "C": 18, "N": 18}; cuantos_atomos("O") = {"O": 1}
pista: Este código se salta los paréntesis, y el número solo cuenta el último átomo. Al abrir un paréntesis, empieza una cuenta nueva y deja la otra esperando. ¿Dónde se guardan las que esperan?
pista: En un montón de diccionarios. Al cerrar, quita el de arriba, súmalo al que queda debajo, y que sea ese lo último que se ha visto. Así el número que venga detrás vale igual para un átomo que para un grupo.
```

```empieza
def sumar(total, atomos, veces):
    for atomo in atomos:
        total[atomo] = total.get(atomo, 0) + veces * atomos[atomo]


def cuantos_atomos(formula):
    total = {}
    ultimo = {}
    for trozo in formula.split():
        if trozo in ["(", ")"]:
            continue
        if trozo.isalpha():
            ultimo = {trozo: 1}
            sumar(total, ultimo, 1)
        else:
            sumar(total, ultimo, int(trozo) - 1)
    return total
```

```resuelto
def sumar(total, atomos, veces):
    for atomo in atomos:
        total[atomo] = total.get(atomo, 0) + veces * atomos[atomo]


def cuantos_atomos(formula):
    montones = [{}]
    ultimo = {}
    for trozo in formula.split():
        if trozo == "(":
            montones.append({})
        elif trozo == ")":
            ultimo = montones.pop()
            sumar(montones[-1], ultimo, 1)
        elif trozo.isalpha():
            ultimo = {trozo: 1}
            sumar(montones[-1], ultimo, 1)
        else:
            sumar(montones[-1], ultimo, int(trozo) - 1)
    return montones[0]
```

**Venía de Evaluar expresiones.** Un paréntesis que se abre deja esperando lo de fuera, y al cerrarse, su resultado pasa a ser un trozo más. Cada cosa se suma una vez al llegar, y el número añade las que faltan: por eso va el `- 1`.

### Un texto encogido

`abbabbabb` se puede guardar más corto: 3 veces una `a` seguida de 2 veces `b`. En una lista: `[3, "a", [2, "b"]]`. El primer número dice cuántas veces se repite todo lo demás. Escribe `desplegar`, que recibe algo así y devuelve el texto entero. También puede llegarle un texto solo.

```problema
casos: desplegar([3, "a", [2, "b"]]) = "abbabbabb"; desplegar([1, "ja", [3, "ja"]]) = "jajajaja"; desplegar([2, [2, [2, "x"]], "y"]) = "xxxxyxxxxy"; desplegar("hola") = "hola"; desplegar([2, "la", [0, "li"]]) = "lala"; desplegar([4, "ha"]) = "hahahaha"
pista: Este código sirve cuando dentro solo hay textos. Si hay otra lista, ¿qué función sabe qué hacer con ella?
pista: La que estás escribiendo. Un texto se devuelve como está. Con una lista, despliega cada parte, júntalas con `"".join(…)` y repite el resultado.
```

```empieza
def desplegar(parte):
    return parte[0] * "".join(parte[1:])
```

```resuelto
def desplegar(parte):
    if isinstance(parte, str):
        return parte
    return parte[0] * "".join([desplegar(una) for una in parte[1:]])
```

**Venía de Árboles de expresiones.** Es un árbol escrito con listas. Los textos son las hojas, y cada número, el signo que dice qué hacer con lo de debajo. Los programas que comprimen archivos buscan justo esto: trozos que se repiten, para apuntarlos una sola vez.

### Si el otro también juega bien

Un juego por turnos para dos. Cuando acaba, tú ganas unos puntos, y quien juega contra ti quiere que sean los menos posibles. Un juego es un número, si ya ha acabado, o una lista con lo que pasa en cada jugada posible. En `[[3, 5], [2, 9]]` eliges tú una de las dos listas, y después la otra persona elige uno de los dos números. Escribe `lo_mejor`, que recibe un juego y si te toca a ti, y devuelve los puntos con los que acabas **si nadie se equivoca**.

```problema
casos: lo_mejor([[3, 5], [2, 9]], True) = 3; lo_mejor([[3, 5], [2, 9]], False) = 5; lo_mejor(7, True) = 7; lo_mejor([[[3, 5], [6, 9]], [[1, 2], [0, -1]]], True) = 5; lo_mejor([4, [8, 1], [[2, 7], 6]], True) = 6
pista: Este código va a por el 9. Pero para llegar a él te tienen que dejar. Si eliges la segunda lista, ¿qué número te van a dar?
pista: El 2. En tu turno te quedas con el mayor, y en el otro, con el menor. Y los turnos se alternan: al mirar cada jugada, `not me_toca`.
```

```empieza
def lo_mejor(juego, me_toca):
    if isinstance(juego, int):
        return juego
    return max([lo_mejor(jugada, me_toca) for jugada in juego])
```

```resuelto
def lo_mejor(juego, me_toca):
    if isinstance(juego, int):
        return juego
    salen = [lo_mejor(jugada, not me_toca) for jugada in juego]
    return max(salen) if me_toca else min(salen)
```

**Venía de Árboles de expresiones.** Un juego también es un árbol, y se calcula como una fórmula: desde abajo. Solo que los signos son `max` y `min`, uno en cada piso. Se llama *minimax*, y con él jugaba al ajedrez Deep Blue, el ordenador que le ganó a Kaspárov en 1997. El árbol entero del ajedrez no cabe en ningún sitio. Se baja unos cuantos pisos, y ahí se calcula a ojo cuánto vale la posición.

### ¿Cuánto puede salir?

A `2 * 3 + 4` se le han borrado los paréntesis. Podía ser `( 2 * 3 ) + 4`, que es 10, o `2 * ( 3 + 4 )`, que es 14. Escribe `segun_los_parentesis`, que recibe una cuenta sin paréntesis y devuelve todos los resultados que puede dar, de menor a mayor y sin repetir.

```problema
casos: segun_los_parentesis("2 * 3 + 4") = [10, 14]; segun_los_parentesis("1 + 2 * 3 + 4") = [11, 13, 15, 21]; segun_los_parentesis("2 * 1 + 1 * 3") = [5, 8, 9, 12]; segun_los_parentesis("2 * 3 * 4") = [24]; segun_los_parentesis("5") = [5]
pista: Cualquiera de los signos puede ser el último. Este código los prueba todos, pero calcula cada lado de una sola manera. ¿De cuántas maneras se puede calcular un lado?
pista: De todas las que diga `segun_los_parentesis` de ese lado. Con un número solo hay una. Con más, une cada resultado de la izquierda con cada uno de la derecha.
```

```empieza
def segun_los_parentesis(formula):
    trozos = formula.split()
    if len(trozos) == 1:
        return [int(formula)]
    salen = set()
    for i in range(1, len(trozos), 2):
        a = calcular(" ".join(trozos[:i]))
        b = calcular(" ".join(trozos[i + 1 :]))
        salen.add(operar(a, trozos[i], b))
    return sorted(salen)
```

```resuelto
def segun_los_parentesis(formula):
    trozos = formula.split()
    if len(trozos) == 1:
        return [int(formula)]
    salen = set()
    for i in range(1, len(trozos), 2):
        for a in segun_los_parentesis(" ".join(trozos[:i])):
            for b in segun_los_parentesis(" ".join(trozos[i + 1 :])):
                salen.add(operar(a, trozos[i], b))
    return sorted(salen)
```

**Venía de Árboles de expresiones**, de la variante que parte por el último signo. Cada manera de poner los paréntesis es un árbol distinto con las mismas hojas. Con cuatro números hay 5, con diez, 4862, y con veinte, más de mil millones. Por eso conviene que todo el mundo lea `2 * 3 + 4` igual.

### ¿Salgo o no?

`sol o tren y dinero`. ¿Salgo, si hace sol y no tengo nada más? Con las palabras pasa como con los signos: el `no` va primero, después los `y`, y al final los `o`. Escribe `es_cierto`, que recibe una frase así, que puede llevar paréntesis, y un diccionario que dice de cada palabra si es verdad. Devuelve si la frase es verdad. El `no` va siempre delante de una palabra, y nunca de un paréntesis.

```problema
casos: es_cierto("sol o tren y dinero", {"sol": True, "tren": False, "dinero": False}) = True; es_cierto("( sol o tren ) y dinero", {"sol": True, "tren": False, "dinero": False}) = False; es_cierto("sol y no viento", {"sol": True, "viento": False}) = True; es_cierto("no sol y viento", {"sol": False, "viento": False}) = False; es_cierto("no sol o viento y tren", {"sol": True, "viento": True, "tren": True}) = True; es_cierto("no sol", {"sol": True}) = False; es_cierto("sol o tren", {"sol": True, "tren": True}) = True
pista: Este código va de izquierda a derecha, y no entiende ni los paréntesis ni el `no`. Ya tienes una función que sabe de paréntesis y de qué va antes. ¿Y si verdadero es 1 y falso es 0?
pista: Entonces `y` es multiplicar y `o` es sumar. Traduce la frase a una cuenta, trozo a trozo. Si delante de una palabra había un `no`, pon lo contrario. Es verdad si `calcular` da más de 0.
```

```empieza
def es_cierto(frase, hechos):
    trozos = frase.split()
    va = hechos[trozos[0]]
    for i in range(1, len(trozos), 2):
        otro = hechos[trozos[i + 1]]
        if trozos[i] == "y":
            va = va and otro
        else:
            va = va or otro
    return va
```

```resuelto
def es_cierto(frase, hechos):
    signos = {"y": "*", "o": "+", "(": "(", ")": ")"}
    cuenta = []
    niega = False
    for trozo in frase.split():
        if trozo == "no":
            niega = True
        elif trozo in signos:
            cuenta.append(signos[trozo])
        else:
            cuenta.append("1" if hechos[trozo] != niega else "0")
            niega = False
    return calcular(" ".join(cuenta)) > 0
```

**Venía de Evaluar expresiones.** No ha hecho falta escribir otra vez lo de los montones: bastaba con traducir. Que `y` sea multiplicar y `o` sumar no es un truco. La idea es de George Boole, de mediados del siglo XIX, y por eso los valores `True` y `False` son de tipo `bool`. Es también como están hechos los circuitos de un ordenador.

### La recta que roza la curva

Si miras una curva muy de cerca, parece una recta. Escribe `la_que_toca`, que recibe una fórmula con la letra x y un número, y devuelve esa recta con dos números: cuánto sube por cada paso a la derecha, y a qué altura está cuando la x es 0.

```problema
casos: la_que_toca("x * x", 3) = (6.0, -9.0); la_que_toca("x * x", 0) = (0.0, 0.0); la_que_toca("2 * x + 5", 4) = (2.0, 5.0); la_que_toca("x * x * x + -3 * x", 1) = (0.0, -2.0); la_que_toca("7", 2) = (0.0, 7.0)
pista: Este código une dos puntos de la curva, el de `x` y el siguiente. Esa recta la corta, no la roza. ¿Cómo se sabe lo que sube justo ahí, sin ir a otro punto?
pista: Con la derivada, calculada en `x`. Lo segundo está bien pensado: desde la altura de la curva se vuelve hasta la x en 0, bajando lo que sube en cada paso.
```

```empieza
def la_que_toca(formula, x):
    altura = calcular(formula.replace("x", str(x)))
    siguiente = calcular(formula.replace("x", str(x + 1)))
    sube = siguiente - altura
    return sube, altura - sube * x
```

```resuelto
def la_que_toca(formula, x):
    altura = calcular(formula.replace("x", str(x)))
    cambio = str(derivar(leer_formula(formula), "x"))
    sube = calcular(cambio.replace("x", str(x)))
    return sube, altura - sube * x
```

**Venía de Derivación simbólica.** Se llama *tangente*. Es la mejor manera de cambiar una curva por algo fácil, mientras no te alejes mucho. El método de Newton lo hace en cada paso: en lugar de buscar dónde corta el suelo la curva, mira dónde lo corta esta recta.
