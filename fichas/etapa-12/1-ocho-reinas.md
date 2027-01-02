# Ocho reinas
con: cabe
funcion: reinas
entradas: n = 4, puestas = []
resumen: Coloca n reinas en un tablero de n por n sin que se ataquen. Las pone de una en una, y cuando la siguiente no cabe, vuelve atrás.
aprendes: a buscar entre millones de posibilidades sin mirarlas, dándote la vuelta en cuanto una no puede acabar bien.
siguiente: Aquí, al volver atrás, no se guarda nada de lo que ya se ha mirado. En un tablero no pasa nada, porque nunca se llega dos veces al mismo. En una ciudad sí: se llega a la misma plaza por muchas calles. Lo primero es saber guardar las calles.

## A mano

En ajedrez, una reina ataca toda su fila, toda su columna y sus dos diagonales. **Coloca cuatro reinas en este tablero sin que ninguna ataque a otra.**

```dibujo
reinas
```

Si no sale, hazlo con orden. Como no puede haber dos en la misma fila, va una en cada una. Así que se decide **de fila en fila**, y solo hay que elegir la columna:

1. En la fila 0, la columna 0. De momento cabe en cualquier sitio.
2. En la fila 1, la 0 y la 1 están atacadas. La 2, no: ahí.
3. En la fila 2 no queda ninguna. No vale de nada seguir.
4. Vuelta atrás: se quita la de la fila 1 y se prueba la que faltaba, la 3.

Lo importante es el paso 3. Todavía no hay cuatro reinas, pero **ya se sabe que así no sale**, y todos los tableros que empiezan igual se descartan de golpe.

**Ahora tú.** Sigue desde ahí: fila 0, columna 0, y fila 1, columna 3. ¿Cuántas más puedes poner? ¿Y qué reina hay que mover entonces?

```respuesta
Solo **una más**: en la fila 2, la columna 1. En la fila 3 no cabe ninguna.

En la fila 1 ya se han probado todas, así que hay que volver hasta **la de la fila 0** y pasarla a la columna 1. Desde ahí sale: columnas 1, 3, 0 y 2.
```

```datos
[c for c in range(4) if cabe([0], c)] == [2, 3] = True
[c for c in range(4) if cabe([0, 2], c)] == [] = True
reinas(4, [0]) is None = True
[c for c in range(4) if cabe([0, 3], c)] == [1] = True
[c for c in range(4) if cabe([0, 3, 1], c)] == [] = True
reinas(4, []) == [1, 3, 0, 2] = True
```

## Predecir

`puestas` dice en qué columna está la reina de cada fila. Con `[0, 3]` hay dos: una en la fila 0, columna 0, y otra en la fila 1, columna 3.

```partes
2: La fila a la que le toca
3-5: Si alguna de las puestas ataca esa casilla, no cabe
6: No la ataca ninguna
9-10: Ya están todas
11-12: Prueba cada columna de la fila, y se queda con las que valen
13: La pone, y de las filas que faltan se ocupa otra llamada
14-15: Si esa lo ha conseguido, ya está
16: Ninguna ha servido. Quien llamó tendrá que cambiar la suya
```

```predecir
pregunta: Con `reinas(4, [])`, la primera reina empieza en la columna 0. ¿En cuál acaba?
respuesta: 1
comprobar: da reinas(4, [])[0]
si 0: Con una en la esquina caben otras dos, como mucho. La cuarta, no.
si 2: También valdría, pero antes se prueba otra.
si 3: Es la otra esquina: le pasa lo mismo que a la primera.
pista: Lo has visto en «A mano»: con la primera en la columna 0 no sale. ¿Cuál se prueba después?
explicacion: Cuando la 0 falla, prueba la 1, y con esa llega hasta el final.
```

```predecir
pregunta: ¿Y cuántas veces pone una reina, contando las que luego quita?
respuesta: 8
comprobar: veces 13 reinas(4, [])
si 4: Esas son las que se quedan.
si 7: Cuenta también la última.
si 5: La de la esquina arrastra a tres más antes de rendirse.
pista: Con la primera en la columna 0: la segunda va a la 2 y se quita; va a la 3, y detrás cabe una tercera, que también se quita. ¿Cuántas van?
explicacion: Cuatro con la primera en la esquina, y las cuatro buenas: 1, 3, 0 y 2. En cuanto cambia la primera, sale a la primera.
```

```repaso
pregunta: En un tablero de {n} por {n} están puestas {puestas}. ¿En cuántas casillas de la fila siguiente cabe otra?
comprobar: da sum(cabe({puestas}, c) for c in range({n}))
con: 4, [0, 2]; 5, [0]; 6, [0]; 8, [0]; 8, [3]; 6, [0, 2]; 7, [3]
pista: Cada reina quita su columna y, a cada lado, la diagonal: tantas columnas más allá como filas más abajo esté.
explicacion: Quita de la fila las columnas de todas las puestas y sus dos diagonales. Algunas coinciden, y otras se salen del tablero.
```

## Ejecutar

Cada llamada recibe un tablero con las reinas que ya están, y se ocupa de una sola fila. Cuando no puede, devuelve `None`, y la de antes quita la suya y prueba otra.

```frases
9 si veces[9] == 1 and len(puestas) == 0: El tablero está vacío. Hay que poner {n}.
9 si len(puestas) == n: Hay {n} puestas.
9: Hay {len(puestas)} {"puesta" if len(puestas) == 1 else "puestas"}. Le toca a la fila {len(puestas)}.
10: Son todas las que hacían falta. Las devuelve.
11 si "columna" in dir() and columna == n - 1: No quedan columnas en la fila {len(puestas)}.
11 si "columna" in dir(): En la fila {len(puestas)} prueba la columna siguiente, la {columna + 1}.
11: En la fila {len(puestas)} empieza por la columna 0.
12 si cabe(puestas, columna): Fila {len(puestas)}, columna {columna}. No la ataca ninguna: cabe.
12: Fila {len(puestas)}, columna {columna}. La ataca la de la fila {next(f for f, c in enumerate(puestas) if c == columna or abs(c - columna) == len(puestas) - f)}.
13: Pone una reina en la columna {columna}, y pasa a la fila siguiente.
14 si tablero is None: Con la fila {len(puestas)} en la columna {columna} no hay manera. La quita.
14: Ha vuelto con un tablero lleno.
15: Lo devuelve tal cual a quien llamó.
16: En la fila {len(puestas)} no sirve ninguna. Hay que volver atrás.
fin si valor is None and len(puestas) == 0: Devuelve None. En un tablero de {n} por {n} no se puede, y no es que no lo haya encontrado: ha probado todo lo que podía valer.
fin si valor is None: Devuelve None. Con las que ya estaban puestas no se puede.
fin: Devuelve {valor}. Es la columna de cada reina, de la fila 0 en adelante.
```

```pregunta
11 si "columna" not in dir() and 0 < len(puestas) and veces[9] < 6: Le toca a la fila {len(puestas)}. Va a probar las columnas de izquierda a derecha. ¿Dónde pondrá la reina?
opciones: {[-1, *range(n)]}
respuesta: {next((c for c in range(n) if cabe(puestas, c)), -1)}
comprobar: {luego(13)["columna"] if luego(13)["puestas"] == puestas else -1}
acierto si dicha == -1: Eso es. No cabe en ninguna, así que se da la vuelta ya, sin mirar las filas que faltan.
acierto: Sí. Es la primera que no ataca nadie.
fallo si dicha == -1: Hay una que no ataca nadie. Mira columna y diagonales, una por una.
fallo si not cabe(puestas, dicha): Esa la ataca una de las puestas. Mira también las diagonales.
fallo: Ahí cabe, pero antes, más a la izquierda, hay otra que también vale.
```

Fija tú la primera en la otra esquina. ¿Y si fijas dos que ya se atacan?

## Entender

**Por qué no se deja ninguna.** Si un tablero con tres reinas ya tiene un ataque, al añadir la cuarta el ataque sigue ahí. Una mala decisión **no se arregla siguiendo**. Por eso se puede descartar todo lo que empieza así sin haberlo visto.

**Por qué ahorra tanto.** En un tablero de 8 hay 8 columnas para cada fila: 8⁸, casi 17 millones de tableros. Comprobando con el tablero lleno, habría que mirar más de un millón antes de dar con el primero bueno. Volviendo atrás se ponen 113 reinas, y ya está. Cuanto **antes** se da uno la vuelta, más se ahorra: quitar una reina de la fila 1 descarta de golpe todos los tableros que empezaban por ahí.

**Nadie quita la reina.** Busca en el código dónde se quita, y no está. `puestas + [columna]` hace una lista **nueva** para la llamada siguiente. La de esta llamada no ha cambiado. Así que, al volver, todo está como estaba.

**De dónde viene.** Es un acertijo de una revista de ajedrez de 1848. Gauss le dedicó unos ratos y encontró 72 soluciones; son 92. A esta manera de buscar se le llama **vuelta atrás**, *backtracking* en inglés, y es la que usan muchos programas para hacer horarios, completar sudokus o encajar piezas.

```datos
16 * 10**6 < 8**8 < 17 * 10**6 = True
sum(c * 8 ** (7 - f) for f, c in enumerate(reinas(8, []))) > 10**6 = True
veces(13, "reinas(8, [])") = 113
```

```lineas
1: Define `cabe`. Recibe las reinas puestas y la columna que se quiere probar.
2: La fila es la primera que no tiene reina.
3: Repasa las que ya están.
4: ¿Está en la misma columna? ¿O se ha alejado tantas columnas como filas? Eso es una diagonal.
5: La ataca: no cabe.
6: Las ha mirado todas, y ninguna la ataca.
8: Define `reinas`. Recibe el tamaño y las que ya están puestas.
9: ¿Hay una en cada fila?
10: Ese es el tablero.
11: Prueba cada columna de la fila que toca.
12: ¿Cabe ahí?
13: Llama a `reinas` con una más. Lo que devuelva es el tablero lleno, o `None`.
14: ¿Ha podido?
15: Entonces no hay que probar más.
16: No ha servido ninguna columna.
```

`abs` da la distancia, sin importar hacia qué lado. Si una reina está dos filas más arriba y dos columnas más allá, a la izquierda o a la derecha, comparten diagonal.

## Cambiar

Aquí se para en la primera solución. Escribe `cuantas_formas`, que las cuenta todas. Recibe lo mismo.

```cambiar
funcion: cuantas_formas
pista: Este código se va con lo que dé la primera columna que vale. ¿Qué hay que hacer con lo que da cada una?
casos: cuantas_formas(4, []) = 2; cuantas_formas(1, []) = 1; cuantas_formas(3, []) = 0; cuantas_formas(5, []) = 10; cuantas_formas(6, []) = 4; cuantas_formas(4, [0]) = 0; cuantas_formas(4, [1]) = 1
```

```inicio
def cuantas_formas(n, puestas):
    if len(puestas) == n:
        return 1
    for columna in range(n):
        if cabe(puestas, columna):
            return cuantas_formas(n, puestas + [columna])
    return 0
```

```solucion
def cuantas_formas(n, puestas):
    if len(puestas) == n:
        return 1
    formas = 0
    for columna in range(n):
        if cabe(puestas, columna):
            formas += cuantas_formas(n, puestas + [columna])
    return formas
```

Con 6 hay menos que con 5. Con 8, las 92. Nadie conoce una fórmula que lo diga: hay que buscarlas, y el récord es un tablero de 27.

## Llevar al límite

```limite
reinas(3, []) = None | Correcto. Con 2 y con 3 no se puede. Y no es que no la haya encontrado: lo ha probado todo.
reinas(4, [1]) = [1, 3, 0, 2] | Correcto. Si le das una puesta, sigue desde ahí.
reinas(6, [0, 1]) = [0, 1, 3, 5, 2, 4] | Falla. La de la fila 0 y la de la fila 1 se atacan, y da un tablero lleno como si valiera.
reinas(30, []) = LIMITE | Falla. Con 30 se pasa de un millón de líneas. Una mala decisión en las primeras filas se paga mucho más abajo.
```

```arreglo
caso: reinas(6, [0, 1])
pista: `cabe` compara la casilla nueva con las puestas. ¿Quién compara las puestas entre sí?
idea: Mirarlas una vez antes de empezar. Cada una se comprueba con las que tiene delante, y para eso ya está `cabe`.
prueba: reinas_revisando(6, [0, 1]) = None; reinas_revisando(4, [1]) = [1, 3, 0, 2]; reinas_revisando(4, []) = [1, 3, 0, 2]
```

```arreglado
reinas_revisando
```

```arreglo
caso: reinas(30, [])
pista: Hasta ahora se construye con cuidado, y al fallar se deshace. ¿Y si se empieza con un tablero lleno, aunque esté mal?
idea: Poner las 30 al azar y arreglar. Se coge una que esté atacada y se lleva a la casilla de su fila donde menos la ataquen. Y otra vez, hasta que no haya ninguna. A veces se queda moviendo siempre las mismas: si tras unos cientos de arreglos sigue mal, se tira el tablero y se empieza con otro.
prueba: len(reinas_arreglando(30, 1)) = 30; reinas_arreglando(8, 1) = [6, 1, 5, 2, 0, 3, 7, 4]; reinas_arreglando(1, 5) = [0]
cuesta: Si no hay solución, no acaba nunca: con 3 estaría moviendo reinas toda la vida. La de volver atrás sí puede decir que no.
```

```arreglado
reinas_arreglando, ataques
```

**Ya sabes** buscar entre millones de tableros mirando muy pocos.

**Hoy** los horarios de un hospital o de un colegio se hacen con las dos ideas: se construyen volviendo atrás, y se mejoran moviendo una cosa cada vez.

## Variantes

La primera comprueba al final, y se ve lo que cuesta. La segunda no le pregunta a nadie si la ataca: lo tiene apuntado.

### Mirando solo los tableros llenos

Si en cada fila hay una, y en cada columna también, un tablero es un orden de los números de 0 a n − 1. Son las permutaciones de la etapa 6. Se escriben todas y se busca una sin diagonales.

```variante
funcion: reinas_probando
tipo: Punto de partida
mide: reinas que pone = 13; tableros llenos que mira = 2
llama: reinas_probando(n)
datos: 4, []; 6, []; 7, []
iguales: puestas == [] and 0 <= n < 8
```

```predecir
pregunta: Con 4 hay 24 tableros, en orden: [0, 1, 2, 3], [0, 1, 3, 2]… El bueno es [1, 3, 0, 2]. ¿Cuántos mira, contándolo?
respuesta: 11
comprobar: veces 2 reinas_probando(4)
si 24: Se para al encontrarlo.
si 6: Esos son los que empiezan por 0. Faltan los que empiezan por 1.
si 10: Cuenta también el bueno.
pista: Hay seis que empiezan por 0. Después, [1, 0, 2, 3], [1, 0, 3, 2], [1, 2, 0, 3]…
explicacion: Los seis que empiezan por 0 y cinco de los que empiezan por 1. Y antes de mirar el primero ya había escrito los 24.
```

Con 8 mira 2843 tableros, y antes escribe los 40 320. Con 12 habría que escribir 479 millones. Comprobar al final solo sirve si hay pocos.

```datos
factorial(8) = 40320
factorial(12) // 10**6 = 479
veces(2, "reinas_probando(8)") = 2843
```

### Apuntando lo que está ocupado

En una diagonal que baja hacia la izquierda, `fila + columna` da siempre lo mismo. En una que baja hacia la derecha, `fila - columna`. Así que cada reina ocupa tres cosas que se pueden apuntar en un conjunto: su columna, su suma y su resta.

```variante
funcion: reinas_apuntando
tipo: Otra idea
mide: reinas con las que compara = 4; veces que mira el conjunto = 7
llama: reinas_apuntando(n, puestas, set())
datos: 4, []; 6, []; 8, []
iguales: puestas == [] and n < 11
```

```predecir
pregunta: Cuando ya están puestas las ocho, ¿cuántas cosas hay apuntadas en `ocupadas`?
respuesta: 24
comprobar: da 3 * len(reinas_apuntando(8, [], set()))
si 8: Cada reina ocupa más de una cosa.
si 16: Columna, suma y resta. Son tres por reina.
si 64: No se apuntan casillas, sino columnas y diagonales enteras.
pista: ¿Cuántas cosas apunta cada reina? ¿Puede haber dos reinas que apunten la misma?
explicacion: Tres por reina, y ninguna repetida. Si se repitiera alguna, se estarían atacando.
```

Con 8 no se nota: hacer tres parejas y mirar un conjunto cuesta lo mismo que comparar con cuatro o cinco reinas. Se nota con tableros grandes, porque **da igual cuántas haya puestas**. Es la tabla hash de la etapa anterior.

### Cuál usar

| Si… | Usa |
|---|---|
| Quieres la primera solución, o saber que no hay | `reinas` |
| Te dan algunas ya puestas, y no te fías | `reinas_revisando`, un arreglo de «Llevar al límite» |
| El tablero es grande y te vale cualquiera | `reinas_arreglando`, el otro arreglo |
| Comparas con muchas reinas puestas | `reinas_apuntando` |
| Son cinco o seis cosas, y no quieres pensar | `reinas_probando` |
| Hay más reglas, y van a cambiar | `milp`, de SciPy. Es lo que sigue, «En la práctica» |

## En la práctica

Para los problemas con reglas hay programas ya hechos. Se les escribe **qué se tiene que cumplir**, y ellos buscan. Por dentro también vuelven atrás, pero con muchas ideas encima.

### Lo que se usa

`milp`, la de las monedas. Cada casilla es un número, 0 o 1: no hay reina, o la hay. Y cada regla es una suma. En una fila tienen que sumar 1; en una diagonal, 0 o 1.

```python
from scipy.optimize import LinearConstraint, milp

def reinas_con_reglas(n):
    casillas = [(f, c) for f in range(n) for c in range(n)]
    lineas = [[f == k for f, c in casillas] for k in range(n)]
    lineas += [[c == k for f, c in casillas] for k in range(n)]
    diagonales = [[f + c == k for f, c in casillas] for k in range(2 * n)]
    diagonales += [[f - c == k for f, c in casillas] for k in range(-n, n)]
    reglas = [LinearConstraint(lineas, 1, 1), LinearConstraint(diagonales, 0, 1)]
    mejor = milp([0] * n * n, constraints=reglas, integrality=[1] * n * n)
    if mejor.x is None:
        return None
    return [c for (f, c), hay in zip(casillas, mejor.x) if round(hay) == 1]

tablero = reinas_con_reglas(20)
all(cabe(tablero[:fila], tablero[fila]) for fila in range(20))
```

```salida
True
```

Cada renglón de `lineas` tiene un número por casilla: `True`, que aquí cuenta como 1, si la casilla está en esa fila o en esa columna. No hay nada que hacer más pequeño, así que el coste es todo ceros.

### Qué hace distinto

No va de fila en fila. Primero contesta dejando poner **trozos** de reina, media aquí y media allá, que es muchísimo más fácil. Si ni así se puede, ya sabe que no hay solución. Después va obligando a que sean enteras, empezando por donde más duda. Volver atrás es lo último que hace, no lo primero.

Y lo más práctico: para añadir una regla, como que no haya reinas en las esquinas, se escribe otra suma. En la tuya habría que pensar dónde va cada `if`.

### Cuánto se gana

```ventaja
pregunta: Con 18 reinas, ¿cuánto más rápida será `milp`?
una: reinas(n, [])
otra: reinas_con_reglas(n)
crece: reinas
con: 8, 14, 18
hasta: 18
importa: from scipy.optimize import LinearConstraint, milp
importa: def reinas_con_reglas(n):
importa:     casillas = [(f, c) for f in range(n) for c in range(n)]
importa:     lineas = [[f == k for f, c in casillas] for k in range(n)]
importa:     lineas += [[c == k for f, c in casillas] for k in range(n)]
importa:     diagonales = [[f + c == k for f, c in casillas] for k in range(2 * n)]
importa:     diagonales += [[f - c == k for f, c in casillas] for k in range(-n, n)]
importa:     reglas = [LinearConstraint(lineas, 1, 1), LinearConstraint(diagonales, 0, 1)]
importa:     mejor = milp([0] * n * n, constraints=reglas, integrality=[1] * n * n)
importa:     if mejor.x is None:
importa:         return None
importa:     return [c for (f, c), hay in zip(casillas, mejor.x) if round(hay) == 1]
prepara: n = n
compara: all(cabe(una[:f], una[f]) and cabe(otra[:f], otra[f]) for f in range(n))
da: 3 a 200
al crecer: se dispara
explicacion: Unas cuantas veces. Con 8 pierde, y por mucho: solo escribir las reglas ya cuesta más que resolverlo a tu manera. Pero de 8 a 18 la tuya tarda mil veces más, y a ella casi le da igual.
```

### Qué límites quita

```destinos
reinas(6, [0, 1]) = [0, 1, 3, 5, 2, 4] → reinas_revisando(6, [0, 1]) = None | Sigue | Las reglas también hay que escribirlas bien. Si una se olvida, nadie avisa.
reinas(30, []) = LIMITE → len(reinas_con_reglas(30)) = 30 | Desaparece | Y con 30 tarda menos que la tuya con 16.
```

### Una costumbre: preguntar primero lo que más descarta

La tuya va fila por fila, en orden. Pero a veces hay una fila más abajo a la que le queda **una sola casilla libre**. Si no se empieza por ella, se pierde el tiempo con las demás. Aquí se elige siempre la que menos tiene. Como ya no van en orden, `puestas` es un diccionario:

```python
def reinas_por_la_peor(n, puestas):
    if len(puestas) == n:
        return puestas
    libres = {}
    for fila in range(n):
        if fila not in puestas:
            libres[fila] = [
                columna
                for columna in range(n)
                if all(c != columna and abs(c - columna) != abs(f - fila) for f, c in puestas.items())
            ]
    peor = min(libres, key=lambda fila: len(libres[fila]))
    for columna in libres[peor]:
        tablero = reinas_por_la_peor(n, puestas | {peor: columna})
        if tablero is not None:
            return tablero
    return None

tablero = reinas_por_la_peor(30, {})
[tablero[fila] for fila in range(8)]
```

```salida
[0, 2, 4, 23, 25, 3, 22, 6]
```

```python-nuevo
`|`, entre diccionarios: Hace uno nuevo con lo de los dos. Los de antes no cambian.
```

Las 30 que antes no acababan, en 148 llamadas. Es la misma búsqueda; solo ha cambiado **por dónde empieza**. Vale para casi todo: al comprobar varias condiciones, pon delante la que más veces dice que no. Y al planear algo con amigos, pregunta primero a quien tiene menos días libres.

### Cuándo escribir la tuya

Cuando las reglas son pocas y raras, o difíciles de escribir como sumas. Volver atrás son diez líneas y se entienden. Si hay cientos de cosas que colocar, con reglas que cambian cada mes, usa un programa de los que ya existen: se llaman *solvers*.

## Resolver

Cuatro problemas, de menos a más, y al final una función con un fallo, para romperla. No hacen falta para seguir.

### Pagar justo

Quieres pagar sin que te devuelvan nada, con los billetes que llevas. Cada uno se usa una vez. Escribe `pagar_justo`, que recibe los billetes y el total, y devuelve cuáles das, o `None` si no se puede. Prueba siempre antes el que va antes en la lista.

```problema
clase: Usarlo
casos: pagar_justo([50, 20, 20, 20], 60) = [20, 20, 20]; pagar_justo([10, 5], 15) = [10, 5]; pagar_justo([20, 5], 40) = None; pagar_justo([], 0) = []; pagar_justo([20, 10, 5, 5], 10) = [10]; pagar_justo([50, 20, 10], 80) = [50, 20, 10]; pagar_justo([50, 20, 20, 5], 45) = [20, 20, 5]
pista: Este código coge el billete de 50, y a los 10 que faltan no llega. ¿Qué hace entonces? ¿Qué haría `reinas`?
pista: `reinas` mira si la llamada de dentro ha podido. Si ha dado `None`, no devuelve nada todavía: prueba el siguiente.
```

```empieza
def pagar_justo(billetes, total):
    if total == 0:
        return []
    for i in range(len(billetes)):
        if billetes[i] <= total:
            resto = pagar_justo(billetes[i + 1 :], total - billetes[i])
            return None if resto is None else [billetes[i]] + resto
    return None
```

```resuelto
def pagar_justo(billetes, total):
    if total == 0:
        return []
    for i in range(len(billetes)):
        if billetes[i] <= total:
            resto = pagar_justo(billetes[i + 1 :], total - billetes[i])
            if resto is not None:
                return [billetes[i]] + resto
    return None
```

`billetes[i + 1 :]` son los que van detrás. Así no se usa dos veces el mismo, y tampoco se prueban los mismos en otro orden.

### Un sudoku pequeño

Es de 4 por 4, con números del 1 al 4. No se puede repetir ninguno en una fila, en una columna ni en cada cuadro de 2 por 2. Los huecos son ceros. Escribe `sudoku`, que recibe el tablero y lo devuelve lleno, o `None` si no tiene solución.

```problema
clase: Usarlo
casos: sudoku([[2, 0, 3, 0], [0, 0, 0, 4], [4, 0, 0, 2], [0, 2, 4, 0]]) = [[2, 4, 3, 1], [3, 1, 2, 4], [4, 3, 1, 2], [1, 2, 4, 3]]; sudoku([[0, 2, 3, 4], [3, 4, 1, 2], [2, 1, 4, 3], [4, 3, 2, 1]]) = [[1, 2, 3, 4], [3, 4, 1, 2], [2, 1, 4, 3], [4, 3, 2, 1]]; sudoku([[0, 0, 0, 0], [1, 0, 3, 0], [0, 4, 2, 0], [0, 0, 0, 0]]) = [[4, 3, 1, 2], [1, 2, 3, 4], [3, 4, 2, 1], [2, 1, 4, 3]]; sudoku([[1, 2, 3, 0], [0, 0, 0, 4], [0, 0, 0, 0], [0, 0, 0, 0]]) = None; sudoku([[1, 0, 3, 0], [0, 3, 0, 0], [0, 4, 1, 2], [0, 0, 0, 0]]) = [[1, 2, 3, 4], [4, 3, 2, 1], [3, 4, 1, 2], [2, 1, 4, 3]]
pista: Este código busca el primer hueco y prueba los números en orden, igual que `reinas`. Pero aquí el tablero es siempre **el mismo**: se escribe encima. ¿Qué se queda escrito cuando un número no sirve?
pista: Cuando la llamada de dentro dice que no, hay que dejar el hueco como estaba: otra vez un 0.
```

```empieza
def se_puede(tablero, f, c, numero):
    for i in range(4):
        if numero in (tablero[f][i], tablero[i][c]):
            return False
        if tablero[f // 2 * 2 + i // 2][c // 2 * 2 + i % 2] == numero:
            return False
    return True

def sudoku(tablero):
    for f in range(4):
        for c in range(4):
            if tablero[f][c] == 0:
                for numero in range(1, 5):
                    if se_puede(tablero, f, c, numero):
                        tablero[f][c] = numero
                        if sudoku(tablero) is not None:
                            return tablero
                return None
    return tablero
```

```resuelto
def se_puede(tablero, f, c, numero):
    for i in range(4):
        if numero in (tablero[f][i], tablero[i][c]):
            return False
        if tablero[f // 2 * 2 + i // 2][c // 2 * 2 + i % 2] == numero:
            return False
    return True

def sudoku(tablero):
    for f in range(4):
        for c in range(4):
            if tablero[f][c] == 0:
                for numero in range(1, 5):
                    if se_puede(tablero, f, c, numero):
                        tablero[f][c] = numero
                        if sudoku(tablero) is not None:
                            return tablero
                        tablero[f][c] = 0
                return None
    return tablero
```

Hay dos maneras de volver atrás: trabajar con copias, como en `reinas`, o escribir siempre encima y **deshacer**. La segunda no gasta memoria, pero si se te olvida deshacer, falla sin decir nada.

### Todas las formas de abrir y cerrar

En la etapa anterior decías si unos paréntesis estaban bien. Ahora, al revés: **escríbelos todos**. `abrir_y_cerrar` recibe cuántas parejas hay y devuelve todas las formas correctas. Van antes las que siguen abriendo.

```problema
clase: Darle la vuelta
casos: abrir_y_cerrar(2) = ["(())", "()()"]; abrir_y_cerrar(1) = ["()"]; abrir_y_cerrar(3) = ["((()))", "(()())", "(())()", "()(())", "()()()"]; abrir_y_cerrar(0) = [""]; len(abrir_y_cerrar(5)) = 42
pista: Este código escribe también `())(`. ¿Cuándo se puede cerrar?
pista: Cuando hay alguno abierto: si se han cerrado menos de los que se han abierto. Basta con cambiar la condición del segundo `if`.
```

```empieza
def abrir_y_cerrar(parejas, escrito=""):
    if len(escrito) == 2 * parejas:
        return [escrito]
    abiertos, cerrados = escrito.count("("), escrito.count(")")
    formas = []
    if abiertos < parejas:
        formas += abrir_y_cerrar(parejas, escrito + "(")
    if cerrados < parejas:
        formas += abrir_y_cerrar(parejas, escrito + ")")
    return formas
```

```resuelto
def abrir_y_cerrar(parejas, escrito=""):
    if len(escrito) == 2 * parejas:
        return [escrito]
    abiertos, cerrados = escrito.count("("), escrito.count(")")
    formas = []
    if abiertos < parejas:
        formas += abrir_y_cerrar(parejas, escrito + "(")
    if cerrados < abiertos:
        formas += abrir_y_cerrar(parejas, escrito + ")")
    return formas
```

Aquí nunca hace falta volver atrás por un fallo: con esas dos condiciones, todo lo que se empieza acaba bien. Es lo mejor que le puede pasar a una búsqueda. Salen 1, 2, 5, 14, 42… Son los **números de Catalan**, y aparecen también al contar de cuántas formas puede quedar un árbol de búsqueda.

### La sopa de letras

Escribe `esta_en_la_sopa`, que recibe las filas de letras y una palabra, y dice si se puede leer pasando de una letra a la de al lado: arriba, abajo, a la izquierda o a la derecha. Se puede torcer las veces que haga falta, pero **no pisar dos veces la misma casilla**.

```problema
clase: Combinarlo
casos: esta_en_la_sopa(["gat", "rlo", "iso"], "gato") = True; esta_en_la_sopa(["gat", "rlo", "iso"], "gris") = True; esta_en_la_sopa(["gat", "rlo", "iso"], "gas") = False; esta_en_la_sopa(["ana"], "anana") = False; esta_en_la_sopa(["ana", "nan"], "anana") = True; esta_en_la_sopa(["sol"], "los") = True; esta_en_la_sopa(["ab", "ba"], "abab") = True; esta_en_la_sopa(["ab", "ba"], "ababa") = False; esta_en_la_sopa(["s", "o", "l"], "sol") = True; esta_en_la_sopa(["s", "o", "l"], "los") = True; esta_en_la_sopa(["sol"], "sol") = True
pista: Este código encuentra «anana» donde solo pone «ana»: va y vuelve por las mismas letras. ¿Qué lleva apuntado que pueda servir?
pista: `pisadas` tiene las casillas por las que ha pasado. Si `(f, c)` ya está ahí, por ese camino no se puede.
```

```empieza
def se_lee_desde(sopa, palabra, f, c, pisadas):
    if not (0 <= f < len(sopa) and 0 <= c < len(sopa[0])):
        return False
    if sopa[f][c] != palabra[len(pisadas)]:
        return False
    pisadas = pisadas + [(f, c)]
    if len(pisadas) == len(palabra):
        return True
    for otra_f, otra_c in [(f - 1, c), (f + 1, c), (f, c - 1), (f, c + 1)]:
        if se_lee_desde(sopa, palabra, otra_f, otra_c, pisadas):
            return True
    return False

def esta_en_la_sopa(sopa, palabra):
    for f in range(len(sopa)):
        for c in range(len(sopa[0])):
            if se_lee_desde(sopa, palabra, f, c, []):
                return True
    return False
```

```resuelto
def se_lee_desde(sopa, palabra, f, c, pisadas):
    if not (0 <= f < len(sopa) and 0 <= c < len(sopa[0])):
        return False
    if sopa[f][c] != palabra[len(pisadas)] or (f, c) in pisadas:
        return False
    pisadas = pisadas + [(f, c)]
    if len(pisadas) == len(palabra):
        return True
    for otra_f, otra_c in [(f - 1, c), (f + 1, c), (f, c - 1), (f, c + 1)]:
        if se_lee_desde(sopa, palabra, otra_f, otra_c, pisadas):
            return True
    return False

def esta_en_la_sopa(sopa, palabra):
    for f in range(len(sopa)):
        for c in range(len(sopa[0])):
            if se_lee_desde(sopa, palabra, f, c, []):
                return True
    return False
```

Una sopa de letras ya es una red: cada casilla es un cruce, y desde cada uno se puede ir a cuatro. En las fichas que siguen no hará falta un dibujo cuadrado.

### Sin mirar atrás

Quien la escribió la probó con 5, vio que cada reina cabía a la primera, y quitó la vuelta atrás: se queda siempre con la primera columna que vale. En los tres casos de abajo acierta.

```rompe
casos: reinas(5, []) = [0, 2, 4, 1, 3]; reinas(1, []) = [0]; reinas(3, []) = None
rompe: 4, []
vale: 1 <= n <= 8 and puestas == [] | Un tablero de 1 a 8, y ninguna puesta.
pista: ¿Con qué tamaño se vio en «A mano» que la primera casilla que vale no sirve?
pista: No hace falta probarlos todos. Falla en la mitad de los tamaños de 1 a 8, y uno de ellos es el tablero en el que empezó la ficha.
```

```rota
def reinas(n, puestas):
    while len(puestas) < n:
        libres = [columna for columna in range(n) if cabe(puestas, columna)]
        if len(libres) == 0:
            return None
        puestas = puestas + [libres[0]]
    return puestas
```

Con 3 también contesta `None`, y acierta, pero **por casualidad**: se ha rendido al primer tropiezo, sin haber mirado lo demás. Con 4 hace lo mismo, y entonces miente. Un programa que busca puede decir «no lo encuentro» o «no lo hay», y son dos cosas distintas.
