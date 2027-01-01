# Problemas mezclados

Seis problemas de la etapa, sin decir de qué ficha sale cada uno. Antes de escribir nada, hazte dos preguntas: **¿qué es una tirada?** y **¿qué hay que contar?** Una tirada puede ser una gota, una noche en el casino o una partida entera. Y a veces la respuesta es que no hace falta tirar nada: los datos ya están, y solo hay que mirarlos bien. Al resolver cada uno se dice de dónde venía.

### El concurso de las puertas

Hay varias puertas, y detrás de una, un coche. Eliges una. Quien presenta, que sabe dónde está el coche, abre todas las demás **menos una**, y detrás de las que abre no hay nada. Quedan dos cerradas: la tuya y otra. Te deja cambiar. Escribe `cambiar_de_puerta`, que recibe cuántas puertas hay, cuántas veces se juega y la semilla, y devuelve en qué parte de las veces ganas **si siempre cambias**. Tiene que servir también con un billón de puertas, así que no hagas una lista con ellas.

```problema
casos: abs(cambiar_de_puerta(3, 20000, 1) - 2 / 3) < 0.015 = True; abs(cambiar_de_puerta(10, 20000, 2) - 0.9) < 0.01 = True; abs(cambiar_de_puerta(100, 20000, 3) - 0.99) < 0.005 = True; cambiar_de_puerta(10**12, 20, 4) = 1.0
pista: Este código hace lo que se le ocurre a casi todo el mundo: quedan dos puertas, así que es una moneda. Pero quien presenta no abre al azar. Juega con 100 puertas: abre 98 y deja una. ¿Por qué justo esa?
pista: No la deja por gusto: si el coche no está en la tuya, tiene que estar en la que ha dejado. Así que cambiando ganas siempre que **no** habías acertado al principio.
```

```empieza
import random


def cambiar_de_puerta(puertas, veces, semilla=None):
    suerte = random.Random(semilla)
    ganadas = 0
    for _ in range(veces):
        coche = suerte.randrange(2)
        elegida = suerte.randrange(2)
        if elegida == coche:
            ganadas += 1
    return ganadas / veces
```

```resuelto
import random


def cambiar_de_puerta(puertas, veces, semilla=None):
    suerte = random.Random(semilla)
    ganadas = 0
    for _ in range(veces):
        coche = suerte.randrange(puertas)
        elegida = suerte.randrange(puertas)
        if elegida != coche:
            ganadas += 1
    return ganadas / veces
```

**Venía de Monte Carlo.** Con tres puertas se gana dos de cada tres veces. Cuando una revista lo publicó en 1990, le escribieron miles de personas para decir que estaba mal, y muchas firmaban como profesoras de matemáticas. Una simulación de diez líneas acaba con la discusión, y además enseña el motivo: al escribirla, las puertas que se abren no aparecen por ningún lado.

### Lo que tarda para casi todos

Una web apunta cuánto tarda cada página en abrirse. La media no sirve: unas pocas muy lentas la estropean, y a quien le tocan le da igual la media. Escribe `para_casi_todos`, que recibe los tiempos y una parte, en porcentaje, y devuelve **el tiempo más pequeño que cubre a esa parte o más**: con 95, el que no superan al menos 95 de cada 100.

```problema
casos: para_casi_todos([30, 10, 50, 20, 40], 80) = 40; para_casi_todos([30, 10, 50, 20, 40], 81) = 50; para_casi_todos([30, 10, 50, 20, 40], 100) = 50; para_casi_todos([30, 10, 50, 20, 40], 20) = 10; para_casi_todos([7], 95) = 7; para_casi_todos([3, 3, 3, 90], 75) = 3; para_casi_todos(list(range(200, 0, -1)), 99) = 198
pista: Este código da la media. Con cinco tiempos y un 80 %, ¿a cuántas personas hay que cubrir?
pista: A 4 de las 5. La última de esas tiene 3 delante. En general, las personas son el porcentaje de `len(tiempos)`, redondeado hacia arriba, y el puesto, una menos.
```

```empieza
def para_casi_todos(tiempos, parte):
    return sum(tiempos) / len(tiempos)
```

```resuelto
import math


def para_casi_todos(tiempos, parte):
    cubiertas = math.ceil(len(tiempos) * parte / 100)
    return quickselect(tiempos, cubiertas - 1)
```

**Venía de Quicksort y quickselect.** Es como la mediana, pero en otro puesto. Quien mantiene una web grande casi nunca habla de la media: dice «el noventa y cinco», que es este número. Si cada visita abre veinte páginas, a casi dos de cada tres personas les toca alguna de las lentas.

### Iguales a cuarenta

En el tenis, con empate a cuarenta, gana el juego quien saque **dos puntos de ventaja**. Una persona gana cada punto con la misma probabilidad, por ejemplo 0,6. Escribe `gana_el_juego`, que recibe esa probabilidad, cuántos juegos se simulan y la semilla. Devuelve en qué parte de los juegos gana esa persona.

```problema
casos: gana_el_juego(1, 10, 1) = 1.0; gana_el_juego(0, 10, 1) = 0.0; abs(gana_el_juego(0.5, 10000, 2) - 0.5) < 0.02 = True; abs(gana_el_juego(0.6, 10000, 3) - 0.692) < 0.02 = True; abs(gana_el_juego(0.8, 10000, 4) - 0.941) < 0.015 = True
pista: Este código juega un solo punto. Hay que seguir hasta que alguien tenga dos de ventaja.
pista: Lleva la ventaja en un número: sube 1 si gana el punto y baja 1 si lo pierde. Se acaba en 2 o en −2. `suerte.random() < acierta` es una moneda trucada.
```

```empieza
import random


def gana_el_juego(acierta, veces, semilla=None):
    suerte = random.Random(semilla)
    ganados = 0
    for _ in range(veces):
        if suerte.random() < acierta:
            ganados += 1
    return ganados / veces
```

```resuelto
import random


def gana_el_juego(acierta, veces, semilla=None):
    suerte = random.Random(semilla)
    ganados = 0
    for _ in range(veces):
        ventaja = 0
        while abs(ventaja) < 2:
            if suerte.random() < acierta:
                ventaja += 1
            else:
                ventaja -= 1
        if ventaja == 2:
            ganados += 1
    return ganados / veces
```

**Venía de Paseos aleatorios.** La ventaja es alguien que camina por una calle con una salida a cada lado. De los juegos que llegan ahí, con 6 puntos de cada 10 se gana el 69 %, más que de puntos. Un juego largo hace más grandes las diferencias pequeñas, y por eso en un partido entero casi siempre gana quien es un poco mejor.

### Dos tratamientos

En un estudio de 1986 se compararon dos maneras de quitar piedras del riñón. De cada una se sabe cuántas personas se curaron y a cuántas se trató, separando las piedras pequeñas de las grandes. Escribe `el_mejor`, que recibe un diccionario: de cada tratamiento, sus grupos, y de cada grupo, `(curadas, tratadas)`. Devuelve el que gana **en todos los grupos** a todos los demás. Si no hay ninguno, `None`.

```problema
casos: el_mejor({"abierta": {"pequeñas": (81, 87), "grandes": (192, 263)}, "nueva": {"pequeñas": (234, 270), "grandes": (55, 80)}}) = "abierta"; el_mejor({"A": {"x": (1, 2), "y": (9, 10)}, "B": {"x": (2, 3), "y": (1, 10)}}) = None; el_mejor({"A": {"x": (1, 10)}, "B": {"x": (5, 10)}, "C": {"x": (3, 10)}}) = "B"; el_mejor({"A": {"x": (1, 2), "y": (1, 2)}, "B": {"x": (1, 2), "y": (1, 4)}}) = None
pista: Este código junta a todo el mundo, y le sale la nueva: 83 % contra 78 %. Mira cuántas piedras grandes, que son las difíciles, le tocaron a cada una.
pista: Para cada tratamiento, comprueba que en cada grupo su parte de curadas sea mayor que la de todos los demás. Dos `all`, uno dentro de otro, o una función que lo mire.
```

```empieza
def el_mejor(tratamientos):
    def curan(cual):
        grupos = tratamientos[cual].values()
        return sum(curadas for curadas, _ in grupos) / sum(tratadas for _, tratadas in grupos)

    return max(tratamientos, key=curan)
```

```resuelto
def parte(grupo):
    curadas, tratadas = grupo
    return curadas / tratadas


def el_mejor(tratamientos):
    for cual, suyos in tratamientos.items():
        demas = [tratamientos[otro] for otro in tratamientos if otro != cual]
        if all(parte(suyos[g]) > parte(otros[g]) for otros in demas for g in suyos):
            return cual
    return None
```

**Venía de Media, varianza y mediana.** La cirugía abierta cura más piedras pequeñas y también más piedras grandes. Y aun así, en el total sale peor. ¿Por qué? Porque le mandaban los casos difíciles. Una media que junta grupos distintos puede decir lo contrario que cada uno de ellos. Se llama **paradoja de Simpson**. Antes de comparar dos medias, pregunta de qué está hecha cada una.

```datos
round(100 * (81 + 192) / (87 + 263)) = 78
round(100 * (234 + 55) / (270 + 80)) = 83
```

### Una moneda trucada

Tienes una moneda que no es de fiar: una cara sale más que la otra, y no sabes cuánto. Con ella se pueden conseguir tiradas **perfectamente justas**. Se lanza de dos en dos. Si las dos son iguales, no valen. Si son distintas, vale la primera. Escribe `moneda_justa`, que recibe la lista de tiradas, con unos y ceros, y devuelve las justas. Si al final queda una suelta, no cuenta.

```problema
casos: moneda_justa([1, 0, 1, 1, 0, 1]) = [1, 0]; moneda_justa([1, 1, 0, 0]) = []; moneda_justa([0, 1, 1, 0, 1]) = [0, 1]; moneda_justa([]) = []; moneda_justa([1, 1, 1, 0, 1, 1, 0, 1, 1, 0]) = [1, 0, 1]; moneda_justa([1]) = []
pista: Este código se queda con la primera de cada pareja, y si la moneda está trucada, sale igual de trucado. ¿Qué parejas hay que tirar?
pista: Ve de dos en dos con `range(0, len(tiradas) - 1, 2)`, y apunta la primera solo si es distinta de la segunda.
```

```empieza
def moneda_justa(tiradas):
    return [tiradas[i] for i in range(0, len(tiradas), 2)]
```

```resuelto
def moneda_justa(tiradas):
    return [
        tiradas[i]
        for i in range(0, len(tiradas) - 1, 2)
        if tiradas[i] != tiradas[i + 1]
    ]
```

**Venía de Barajar bien.** Lo que se busca es que los caminos sean iguales. Si la cara sale 7 de cada 10 veces, «cara y cruz» pasa 7 × 3 veces de cada 100, y «cruz y cara», 3 × 7. Son las mismas, esté como esté trucada. Lo publicó John von Neumann en 1951, y todavía se usa dentro de los chips que fabrican azar a partir del ruido, que nunca sale parejo.

### El juego de la oca

Un tablero tiene unas casillas, y se empieza fuera, en la 0. Se tira un dado y se avanza. Algunas casillas mandan a otra, hacia delante o hacia atrás. Se acaba al llegar a la última **o pasarse**. Escribe `tiradas_hasta`, que recibe cuántas casillas hay, un diccionario con los saltos, cuántas partidas se simulan y la semilla. Devuelve cuántas tiradas dura **de media** una partida.

```problema
casos: tiradas_hasta(1, {}, 10, 1) = 1.0; abs(tiradas_hasta(6, {}, 10000, 1) - 2.16) < 0.05 = True; tiradas_hasta(10, {1: 10, 2: 10, 3: 10, 4: 10, 5: 10, 6: 10}, 50, 2) = 1.0; abs(tiradas_hasta(2, {1: 0}, 10000, 3) - 1.2) < 0.03 = True; abs(tiradas_hasta(20, {5: 12, 18: 1}, 5000, 4) - 7.47) < 0.3 = True
pista: Este código divide las casillas entre lo que avanza de media un dado. No sirve si hay saltos, ni cuando el tablero es corto.
pista: Para cada partida: mientras no llegues al final, tira el dado, avanza y, si la casilla está en los saltos, ve a donde mande. `saltos.get(casilla, casilla)` da el salto o, si no hay, la misma casilla.
```

```empieza
def tiradas_hasta(casillas, saltos, partidas, semilla=None):
    return casillas / 3.5
```

```resuelto
import random


def tiradas_hasta(casillas, saltos, partidas, semilla=None):
    suerte = random.Random(semilla)
    tiradas = 0
    for _ in range(partidas):
        casilla = 0
        while casilla < casillas:
            casilla += suerte.randrange(1, 7)
            casilla = saltos.get(casilla, casilla)
            tiradas += 1
    return tiradas / partidas
```

**Venía de Cadenas de Markov.** Para saber a dónde vas solo importa en qué casilla estás, y no cómo has llegado. La tabla de papeles es el tablero: desde cada casilla, seis papeles, con los saltos ya puestos. Quien diseña un juego simula miles de partidas así antes de imprimir el primer tablero, para que no duren ni cinco minutos ni tres horas.
