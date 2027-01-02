# Determinante por filas
funcion: determinante
entradas: a = [[2, 1, 1], [1, 3, 2], [1, 0, 4]]
resumen: Calcula un número que dice si con unos datos se puede saber lo que falta. Tapa una fila y una columna, y repite con lo que queda.
aprendes: a calcular cuánto va a tardar un programa antes de lanzarlo.
siguiente: Esta parte la tabla en trozos y pregunta muchas veces lo mismo. La siguiente también parte, pero por la mitad, y ahí está la diferencia entre no acabar nunca y acabar enseguida.

## A mano

Guardas los tickets de un bar, pero en ellos solo pone cuántas cosas pediste y el total. **¿Se puede saber cuánto vale cada cosa?**

| Ticket | Cafés | Tostadas |
|---|---|---|
| lunes | 2 | 1 |
| martes | 1 | 3 |

Con estos dos, sí. Pero si el martes hubieses pedido 4 cafés y 2 tostadas, no: es el doble del lunes, y pagarías el doble. El segundo ticket no diría nada nuevo.

Hay un número que lo distingue. Se multiplica en cruz y se resta: 2 × 3 − 1 × 1 = 5. Con el otro martes, 2 × 2 − 1 × 4 = 0. **Si da 0, los tickets no bastan. Si da cualquier otra cosa, bastan.** Ese número se llama **determinante**.

Ahora añade el zumo, y un ticket más:

| Ticket | Cafés | Tostadas | Zumos |
|---|---|---|---|
| lunes | 2 | 1 | 1 |
| martes | 1 | 3 | 2 |
| miércoles | 1 | 0 | 4 |

Con tres cosas ya no hay una cruz. Pero se puede ir quitando:

1. Coge el primer número de la primera fila, el 2. **Tapa su fila y su columna.** Queda una tabla de dos por dos, y de esa ya sabes sacar el número.
2. Multiplícalos.
3. Haz lo mismo con el segundo y con el tercero de la primera fila.
4. El primero se suma, el segundo se **resta** y el tercero se suma.

| Se tapa con el… | Queda | Su número | Va a la cuenta |
|---|---|---|---|
| 2 | 3 2 / 0 4 | 3 × 4 − 2 × 0 = 12 | + 2 × 12 |
| 1 | 1 2 / 1 4 | 1 × 4 − 2 × 1 = 2 | − 1 × 2 |
| 1 | 1 3 / 1 0 | 1 × 0 − 3 × 1 = −3 | + 1 × −3 |

Sale 24 − 2 − 3 = 19. No es 0: con esos tres tickets se pueden saber los tres precios.

**Ahora tú**, con estos: 1 2 1, 2 1 3 y 3 3 4. ¿Bastan? Si sale que no, mira los tres tickets otra vez y busca por qué.

```respuesta
| Se tapa con el… | Su número | Va a la cuenta |
|---|---|---|
| 1 | 1 × 4 − 3 × 3 = −5 | + 1 × −5 |
| 2 | 2 × 4 − 3 × 3 = −1 | − 2 × −1 |
| 1 | 2 × 3 − 1 × 3 = 3 | + 1 × 3 |

−5 + 2 + 3 = **0**: no bastan. El tercer ticket son los otros dos juntos, así que no dice nada nuevo.
```

```datos
determinante([[2, 1], [1, 3]]) = 5
determinante([[2, 1], [4, 2]]) = 0
determinante([[2, 1, 1], [1, 3, 2], [1, 0, 4]]) = 19
determinante([[1, 2, 1], [2, 1, 3], [3, 3, 4]]) = 0
[1 + 2, 2 + 1, 1 + 3] == [3, 3, 4] = True
```

## Predecir

Cada llamada recibe una tabla con una fila y una columna menos. La más chica tiene un solo número, y su determinante es él mismo.

```partes
2-3: Con un solo número, es ese
4-5: La suma va por 0, y el primero se suma
6-7: Por cada número de la primera fila, tapar
8: Lo que vale, por el determinante de lo que queda
9: El siguiente, con el signo contrario
10: Entregarlo
```

```predecir
pregunta: ¿Cuánto da `determinante([[1, 2, 0], [0, 1, 3], [2, 0, 1]])`?
respuesta: 13
comprobar: da determinante([[1, 2, 0], [0, 1, 3], [2, 0, 1]])
si -11: El segundo se resta, y lo que se resta es 2 × −6. Restar −12 es sumar 12.
si 1: Ese es el primero. Falta el 2, que no es 0.
si -5: Tapando con el 2 quedan 0 3 / 2 1. En cruz es 0 × 1 − 3 × 2.
si -13: Está todo bien menos los signos: el primero se suma y el segundo se resta.
pista: Son tres cuentas, y una es 0 porque el tercer número es 0. Hazlas en la misma tabla que arriba.
explicacion: 1 × 1 − 2 × (−6) + 0. Es 1 + 12.
```

```repaso
pregunta: ¿Cuánto da `determinante({a})`?
comprobar: da determinante({a})
con: [[3, 1], [2, 4]]; [[5, 2], [1, 3]]; [[2, 4], [1, 2]]; [[1, 0, 2], [3, 1, 0], [0, 2, 1]]; [[2, 1, 0], [1, 3, 1], [0, 2, 1]]; [[4, 3], [1, 2]]; [[1, 1, 1], [0, 2, 1], [0, 0, 3]]
pista: Con dos filas, en cruz y restando. Con tres, tapa con cada número de la primera fila: suma, resta y suma.
explicacion: Cada número de la primera fila se multiplica por el determinante de lo que queda al tapar su fila y su columna. El segundo se resta.
```

## Ejecutar

A la izquierda, la tabla entera, con lo que se tapa en gris. Cada línea hacia la derecha es una llamada con lo que quedó sin tapar, y encima de la línea se va escribiendo lo que aporta a la cuenta.

```frases
2 si veces[2] == 1 and len(a) == 1: Recibe una tabla con un solo número.
2 si veces[2] == 1: La primera llamada recibe una tabla de {len(a)} por {len(a)}.
2 si len(a) == 1: Otra llamada, con lo que quedó sin tapar: un solo número, el {a[0][0]}.
2: Otra llamada, con lo que quedó sin tapar: {a}.
3: No hay nada que tapar. El determinante de un solo número es él mismo, {a[0][0]}.
4: La suma empieza en 0.
5: El primero se suma.
6 si veces[6] == 1: Va a recorrer la primera fila, {a[0]}.
6 si j == len(a) - 1: Con este ya ha recorrido la fila entera. Lleva {total}.
6: Lleva {total}. Pasa al siguiente de la fila.
7: Toca el {a[0][j]}. Tapa la primera fila y la columna {j + 1}, y apunta lo que queda.
8: Queda {menor}. Pide su determinante, y espera.
9 si signo == 1: Era {determinante(menor)}. Suma {a[0][j]} × {determinante(menor)}, y lleva {total}.
9: Era {determinante(menor)}. Resta {a[0][j]} × {determinante(menor)}, y lleva {total}.
10: Esta tabla ya está. Su determinante es {total}.
fin si len(a) == 1: Devuelve {a[0][0]}. Es el único número que hay.
fin si total == 0: Devuelve 0. Con estos tickets no se pueden saber los precios.
fin: Devuelve {total}. No es 0, así que con estos tickets se pueden saber los precios.
```

```pregunta
8 si len(menor) == 2 and a == inicio["a"] and menor[0][1] * menor[1][0] != 0: Queda {menor}. ¿Cuál es su determinante?
opciones: {sorted({menor[0][0] * menor[1][1] - menor[0][1] * menor[1][0], menor[0][0] * menor[1][1] + menor[0][1] * menor[1][0], menor[0][0] * menor[1][0] - menor[0][1] * menor[1][1]})}
respuesta: {menor[0][0] * menor[1][1] - menor[0][1] * menor[1][0]}
comprobar: {luego(10)["total"]}
acierto: En cruz, y restando. Ahora mira cómo lo saca él.
fallo si dicha == menor[0][0] * menor[1][1] + menor[0][1] * menor[1][0]: Eso es sumar las dos multiplicaciones. Se restan.
fallo: Eso es multiplicar hacia abajo, y es en cruz: {menor[0][0]} × {menor[1][1]} menos {menor[0][1]} × {menor[1][0]}.

9 si j < len(a) - 1 and a == inicio["a"]: Lleva {total}. El siguiente de la fila es el {a[0][j + 1]}. Lo que salga, ¿se suma o se resta?
opciones: {["Se suma", "Se resta"]}
respuesta: {"Se resta" if signo == 1 else "Se suma"}
comprobar: {"Se suma" if luego(6)["signo"] == 1 else "Se resta"}
acierto: Van alternando: se suma, se resta, se suma…
fallo: Van alternando, y el que se acaba de contar era {"de sumar" if signo == 1 else "de restar"}.
```

Desde el último paso, toca 4×4. ¿Cuántas llamadas más salen? Y prueba a poner ceros en la primera fila: la función pide igual el determinante de lo que queda, y después lo multiplica por 0.

## Entender

**De dónde sale la regla.** Si despejas a mano los precios de dos tickets, con letras en lugar de números, al final siempre hay que dividir entre lo mismo: la multiplicación en cruz. Si es 0, no se puede dividir, y no hay manera de saberlos. Con tres tickets pasa igual, y lo que queda debajo es justo esta suma. Por eso el determinante dice si se puede: es el número entre el que habrá que dividir.

**La recursión, con tablas.** Una tabla de cuatro se convierte en cuatro de tres; cada una, en tres de dos, y cada una, en dos números. Es el árbol de las permutaciones: elegir una columna para la primera fila, otra distinta para la segunda, y así.

**Por qué nadie lo calcula así.** Porque también crece como las permutaciones. Una tabla de 5 son 206 llamadas; una de 10, más de seis millones, y una de 20 tardaría más de cien mil años a un millón de llamadas por segundo. Y casi todas son repetidas: por muchos caminos distintos se llega a tapar las mismas columnas, y cada vez se empieza de cero.

**Una fila que sobra.** Al hacer tú el de arriba salía 0, porque el tercer ticket es la suma de los otros dos. No hace falta darse cuenta mirando: el determinante lo dice, aunque los tickets sean diez y estén mezclados.

```datos
veces(2, "determinante([[1, 2, 3, 4, 5], [2, 1, 3, 5, 4], [3, 1, 2, 4, 5], [5, 4, 1, 2, 3], [1, 1, 2, 3, 1]])") = 206
```

```lineas
1: Define `determinante`, que recibe una tabla con tantas filas como columnas.
2: ¿Tiene un solo número?
3: Entonces el determinante es ese.
4: Lo que se lleva sumado.
5: 1 para sumar y -1 para restar.
6: Por cada columna de la primera fila:
7: Tapa. De todas las filas menos la primera, coge lo que va antes de la columna `j` y lo que va después.
8: Suma, con su signo, el número de la primera fila por el determinante de lo que queda.
9: Le da la vuelta al signo, para el siguiente.
10: Entrega la suma.
```

## Cambiar

Tres personas y tres turnos. En la tabla hay un 1 si esa persona puede hacer ese turno, y un 0 si no puede. ¿De cuántas maneras se pueden repartir los turnos, uno a cada una? Escribe `repartos`.

```cambiar
funcion: repartos
pista: A la primera persona le das un turno que pueda hacer, y tapas su fila y ese turno. Lo que queda es el mismo problema, con una persona menos. ¿Hay algo aquí que se tenga que restar?
casos: repartos([[1, 1], [1, 1]]) = 2; repartos([[1, 1, 1], [1, 1, 1], [1, 1, 1]]) = 6; repartos([[1, 0], [1, 0]]) = 0; repartos([[1, 1, 0], [1, 1, 1], [0, 1, 1]]) = 3; repartos([[1]]) = 1
```

```inicio
def repartos(a):
    if len(a) == 1:
        return a[0][0]
    total = 0
    signo = 1
    for j in range(len(a)):
        menor = [fila[:j] + fila[j + 1 :] for fila in a[1:]]
        total += signo * a[0][j] * repartos(menor)
        signo = -signo
    return total
```

```solucion
def repartos(a):
    if len(a) == 1:
        return a[0][0]
    total = 0
    for j in range(len(a)):
        menor = [fila[:j] + fila[j + 1 :] for fila in a[1:]]
        total += a[0][j] * repartos(menor)
    return total
```

Sobra una cosa y no falta ninguna. El mismo árbol, sumando y restando, dice si unos tickets bastan. Sumando siempre, cuenta repartos. Si todas pueden hacer todos los turnos, salen las permutaciones: 6 con tres.

Se parecen mucho, pero hay una diferencia enorme. Para el determinante se conoce un camino rápido, que es el arreglo de aquí abajo. Para contar repartos, nadie ha encontrado ninguno, y se sospecha que no existe.

## Llevar al límite

```limite
determinante([[5]]) = 5 | Correcto. Un ticket con una sola cosa: basta, siempre que no hayas pedido 0.
determinante([[1, 2, 3], [4, 5, 6]]) = -3 | Falla. Son dos tickets y tres cosas: no pueden bastar. Da un número porque nunca mira la última columna.
determinante([[0.1, 0.7], [0.3, 2.1]]) = 2.7755575615628914e-17 | Falla. El segundo es tres veces el primero, y tenía que dar 0. Los decimales se guardan redondeados.
determinante([[(i * i + 3 * j + i * j * j) % 5 + (i == j) for j in range(12)] for i in range(12)]) = LIMITE | Es una tabla de 12 por 12, hecha con una fórmula para no escribirla entera. Pide más de 800 millones de llamadas.
```

```arreglo
caso: determinante([[1, 2, 3], [4, 5, 6]])
pista: ¿Qué tiene que cumplir cada fila para que la tabla sea cuadrada?
idea: Mirarlo antes de empezar: cada fila tiene que medir lo mismo que el número de filas. Si alguna no, se avisa.
prueba: determinante_comprobando([[1, 2, 3], [4, 5, 6]]) = ValueError; determinante_comprobando([[1, 2], [3, 4], [5, 6]]) = ValueError; determinante_comprobando([[2, 1], [1, 3]]) = 5
cuesta: Nada que se note. La comprobación va fuera de la parte que se llama a sí misma, así que se hace una sola vez.
```

```arreglado
determinante_comprobando
```

```arreglo
caso: determinante([[0.1, 0.7], [0.3, 2.1]])
pista: Con números enteros no se redondea nada. Si compras 0,7 kilos de fruta, ¿en qué unidad lo apuntarías para no usar comas?
idea: Multiplicarlo todo por 10, o por 100, y trabajar con enteros. El resultado sale multiplicado una vez por cada fila, y se divide al final.
prueba: determinante_exacto([[0.1, 0.7], [0.3, 2.1]], 1) = 0.0; determinante_exacto([[0.5, 0.25], [1, 2]], 2) = 0.75; determinante_exacto([[2, 1], [1, 3]], 0) = 5.0
cuesta: Hay que saber cuántos decimales llevan los datos. Con una báscula que da gramos son tres. Con algo medido a ojo, no se sabe.
```

```arreglado
determinante_exacto
```

```arreglo
caso: determinante([[(i * i + 3 * j + i * j * j) % 5 + (i == j) for j in range(12)] for i in range(12)])
pista: Si la primera columna fuese toda 0 menos el de arriba, solo habría que hacer una llamada. ¿Se puede conseguir?
idea: A cada fila se le quita la primera, multiplicada por lo que haga falta para que su primer número quede en 0. Eso no cambia si los tickets bastan. Queda una tabla con una fila y una columna menos, y **una sola llamada**, no doce. Si el número de arriba es 0, no sirve para quitar nada: antes se le suma otra fila.
prueba: determinante_condensando([[(i * i + 3 * j + i * j * j) % 5 + (i == j) for j in range(12)] for i in range(12)]) = 2514; determinante_condensando([[2, 1, 1], [1, 3, 2], [1, 0, 4]]) = 19; determinante_condensando([[0, 1], [1, 0]]) = -1; determinante_condensando([[1, 2, 1], [2, 1, 3], [3, 3, 4]]) = 0
cuesta: Es más difícil de creer. Para no usar fracciones multiplica las dos filas, y los números crecen. Por eso en cada paso se divide entre el número de arriba del paso anterior, que con enteros siempre sale exacto.
```

```arreglado
determinante_condensando
```

**Ya sabes** decir si unos datos bastan para averiguar lo que falta, y por qué un programa correcto puede no servir.

**Hoy** los videojuegos calculan determinantes chicos millones de veces por segundo. Todo lo que se ve está hecho de triángulos, y el signo de un determinante dice si un triángulo se mira de frente o por detrás. Los que se ven por detrás no se dibujan.

## Variantes

Las dos dan siempre lo mismo que la oficial. La primera se ahorra ramas. La segunda dice lo mismo sin llamarse a sí misma, y enseña qué se está sumando de verdad.

### Saltarse los ceros

Si el número de la primera fila es 0, da igual cuánto valga lo que queda.

```variante
funcion: determinante_saltando_ceros
tipo: Para casos difíciles
mide: llamadas = 2; llamadas = 2
datos: [[2, 1, 1], [1, 3, 2], [1, 0, 4]]; [[2, 0, 0], [1, 3, 0], [4, 5, 6]]; [[0, 3, 0, 0], [1, 0, 0, 2], [0, 0, 5, 1], [2, 1, 0, 0]]
iguales: len(a) == len(a[0])
```

```predecir
pregunta: Con `[[2, 0, 0], [1, 3, 0], [4, 5, 6]]`, ¿cuántas llamadas hace esta, contando la primera?
respuesta: 3
comprobar: veces 2 determinante_saltando_ceros([[2, 0, 0], [1, 3, 0], [4, 5, 6]])
si 10: Esas son las de la oficial, que baja por todas las ramas aunque vaya a multiplicar por 0.
si 4: En la segunda tabla, 3 0 / 5 6, también hay un 0 en la primera fila.
si 2: Falta la última, la que recibe un solo número.
pista: En la primera fila solo el 2 no es 0. Tapa, y mira la primera fila de lo que queda.
explicacion: Una por cada tamaño: 3, 2 y 1. Y sale 2 × 3 × 6, lo que hay en la diagonal.
```

Fíjate en dónde está `signo = -signo`: **fuera** del `if`. Un cero se salta la cuenta, pero no el turno.

Con una tabla sin ceros no gana nada. Pero muchas tablas de verdad son casi todo ceros: en la de qué páginas enlazan con cuáles, cada una enlaza con unas pocas.

### Todas las permutaciones

Al final de cada rama hay una multiplicación con un número de cada fila, y nunca dos de la misma columna. Eso es una permutación: qué columna le toca a cada fila. Se pueden pedir todas de golpe.

```variante
funcion: determinante_con_permutaciones
tipo: Otra idea
mide: llamadas = 2; sumandos = 10
datos: [[2, 1], [1, 3]]; [[2, 1, 1], [1, 3, 2], [1, 0, 4]]; [[1, 2, 0], [0, 1, 3], [2, 0, 1]]
iguales: len(a) == len(a[0])
```

```predecir
pregunta: Con una tabla de 4 por 4, ¿cuántas multiplicaciones suma o resta?
respuesta: 24
comprobar: veces 10 determinante_con_permutaciones([[1, 0, 2, 1], [2, 1, 1, 3], [0, 1, 1, 2], [1, 2, 1, 0]])
si 4: Esas son las que ve la oficial en la primera llamada. Pero cada una se abre en tres, y cada una de esas, en dos.
si 16: Esos son los números de la tabla. Aquí se cuentan maneras de coger uno de cada fila sin repetir columna.
si 41: Esas son las llamadas de la oficial. Las que llegan al final son menos.
pista: ¿De cuántas maneras se pueden ordenar cuatro columnas?
explicacion: 4 × 3 × 2 × 1. Una por cada orden de las columnas.
```

El signo también sale del orden: se le da la vuelta una vez por cada pareja de columnas que está al revés, la grande antes que la chica. Es lo que hace `signo` en la oficial sin decirlo.

### Cuál usar

| Si… | Usa |
|---|---|
| La tabla es de 2, 3 o 4, o quieres entenderlo | `determinante` |
| No sabes si la tabla es cuadrada | `determinante_comprobando`, un arreglo de «Llevar al límite» |
| Hay decimales, y sabes cuántos | `determinante_exacto`, otro |
| Es grande y de números enteros | `determinante_condensando`, el tercero |
| Está casi llena de ceros | `determinante_saltando_ceros` |
| Quieres ver qué se está sumando | `determinante_con_permutaciones` |
| Quieres contar repartos | `repartos`, la de «Cambiar» |
| Es para un programa tuyo | `det`, de NumPy o de SymPy. Es lo que sigue, «En la práctica» |

## En la práctica

### Lo que se usa

`det`, de NumPy. Está en `linalg`, el cajón de lo que se hace con tablas de números:

```python
import numpy as np

round(np.linalg.det([[2, 1, 1], [1, 3, 2], [1, 0, 4]]), 6)
```

```salida
np.float64(19.0)
```

```python-nuevo
`np.linalg.det()`: El determinante, con decimales. Es rápido, y casi nunca es exacto.
`from sympy import Matrix`: Una matriz de `sympy`, que trabaja con enteros y fracciones. `Matrix(a).det()` da el determinante exacto, y es más lento.
```

### Qué hace distinto

Hace ceros, como el tercer arreglo. Resta filas hasta que debajo de la diagonal no queda nada, y entonces el determinante es multiplicar la diagonal. Pero divide en cada paso, con decimales, y por eso redondea. Esa idea es la primera ficha de la etapa 9.

### Cuánto se gana

```ventaja
pregunta: Con una tabla de 7 por 7, ¿cuánto más rápida será NumPy?
una: round(determinante(a))
otra: round(np.linalg.det(a))
crece: filas
con: 3, 5, 7
hasta: 9
importa: import numpy as np
prepara: a = [[(i * i + 3 * j + i * j * j) % 5 + (i == j) for j in range(n)] for i in range(n)]
da: 100 a 5000
al crecer: se dispara
explicacion: Cientos de veces, y con cada fila más, la ventaja se multiplica. Con 3 filas pierde: pasarle los datos a NumPy cuesta más que hacer la cuenta. Aquí lo que cambia no es quién calcula, sino cuántas cuentas hay: con 7 filas, la tuya hace 8660 llamadas, y NumPy, menos de cien restas.
```

### Qué límites quita

```destinos
determinante([[(i * i + 3 * j + i * j * j) % 5 + (i == j) for j in range(12)] for i in range(12)]) = LIMITE → round(np.linalg.det([[(i * i + 3 * j + i * j * j) % 5 + (i == j) for j in range(12)] for i in range(12)])) = 2514 | Desaparece | Con mil filas tarda menos de un segundo.
determinante([[1, 2, 3], [4, 5, 6]]) = -3 → np.linalg.det([[1, 2, 3], [4, 5, 6]]) = LinAlgError | Avisa | Avisa de que tiene que ser cuadrada.
determinante([[0.1, 0.7], [0.3, 2.1]]) = 2.7755575615628914e-17 → np.linalg.det([[0.1, 0.7], [0.3, 2.1]]).tolist() == 0 = False | Sigue | Tampoco da 0. Hay que preguntar si es casi 0, y no si es 0.
np.linalg.det([[1, 2, 3], [4, 5, 6], [7, 8, 9]]).tolist() == 0 = False | Aparece | Son enteros, y la tuya da 0. NumPy divide por el camino, y se queda cerca.
```

Cuando hace falta que sea exacto, `Matrix(a).det()`, de `sympy`, da 0 con esa tabla.

### Una costumbre: calcular cuánto va a tardar

Antes de lanzar algo que puede ser largo, cuenta cuántas veces va a hacer lo más repetido. Aquí, las llamadas: una tabla de `n` hace la suya, y `n` de una menos.

```python
def llamadas(n):
    if n == 1:
        return 1
    return 1 + n * llamadas(n - 1)

llamadas(12), llamadas(13)
```

```salida
(823059745, 10699776686)
```

Si en tu ordenador salen un millón por segundo, la de 12 son catorce minutos. La de 13 son tres horas. Eso se sabe sin lanzarlo, y decide si vale la pena esperar o hay que buscar otra idea.

Lo que asusta no es el número, es el salto: con una fila más se tarda trece veces más. Si al añadir un poco de trabajo el tiempo se multiplica, comprar un ordenador mejor no lo arregla.

### Cuándo escribir la tuya

Con tablas de 2 o de 3, escrita entera: `a * d - b * c`. Es lo que hacen los programas de dibujo, porque llamar a una librería para cuatro números cuesta más que hacer la cuenta.

Con tablas más grandes, la de la librería. Haberla escrito sirve para entender lo que contesta: qué quiere decir un 0, y por qué un número como 0,00000000000000005 también lo es.

## Resolver

Cuatro problemas, de menos a más, y al final una función con un fallo, para romperla. No hacen falta para seguir.

### ¿Bastan estos tickets?

Escribe `hay_precios`, que recibe la tabla de lo que se pidió y dice si con eso se pueden saber todos los precios. Puede haber menos tickets que cosas, y entonces no bastan. Nunca hay más tickets que cosas.

```problema
clase: Usarlo
casos: hay_precios([[2, 1], [1, 3]]) = True; hay_precios([[2, 1], [4, 2]]) = False; hay_precios([[1, 3], [2, 1]]) = True; hay_precios([[1, 2, 3], [4, 5, 6]]) = False; hay_precios([[2, 1, 1], [1, 3, 2], [1, 0, 4]]) = True; hay_precios([[1, 2, 1], [2, 1, 3], [3, 3, 4]]) = False; hay_precios([[0]]) = False
pista: Este código solo cuenta los tickets. ¿Qué número dice si alguno sobra?
pista: Hacen falta las dos cosas: que haya tantos como columnas **y** que el determinante no sea 0. En ese orden, porque con una tabla que no es cuadrada el determinante no significa nada.
```

```empieza
def hay_precios(a):
    return len(a) == len(a[0])
```

```resuelto
def hay_precios(a):
    return len(a) == len(a[0]) and determinante(a) != 0
```

Si lo primero no se cumple, `and` ni mira lo segundo. Por eso el orden importa.

### Lo que ocupa un triángulo

Un terreno tiene tres esquinas, y de cada una sabes su posición en el mapa: `[x, y]`. Si pones las tres en una tabla, con un 1 delante de cada una, el determinante sale el doble de lo que ocupa, salvo por un detalle. Escribe `area_del_triangulo`.

```problema
clase: Usarlo
casos: area_del_triangulo([0, 0], [4, 0], [0, 3]) = 6.0; area_del_triangulo([0, 3], [4, 0], [0, 0]) = 6.0; area_del_triangulo([0, 0], [1, 1], [3, 3]) = 0.0; area_del_triangulo([-2, 1], [4, 3], [1, 6]) = 12.0
pista: Prueba los dos primeros casos. Es el mismo triángulo, con las esquinas dichas en otro orden. ¿Qué cambia en el resultado?
pista: Cambia el signo, según se recorra en un sentido o en el otro. Un terreno no puede ocupar −6: usa `abs`.
```

```empieza
def area_del_triangulo(p, q, r):
    return determinante([[1] + p, [1] + q, [1] + r]) / 2
```

```resuelto
def area_del_triangulo(p, q, r):
    return abs(determinante([[1] + p, [1] + q, [1] + r])) / 2
```

El tercero da 0 porque las tres esquinas están en línea, y no hay triángulo. Y el signo que has quitado es el que usan los videojuegos: dice si las esquinas se recorren en el sentido del reloj o al revés, y así se sabe por qué lado se mira.

### El número que lo estropea

En una tabla hay un número que todavía no se sabe. ¿Con cuál dejarían de bastar los tickets? Escribe `valor_que_estropea`, que recibe la tabla, la fila y la columna del que falta, y devuelve el número con el que el determinante sería 0. Si no hay ninguno, o si da igual cuál se ponga, `None`.

Para no estropear la tabla que le dan, el código trabaja con una copia: `fila[:]` es la fila entera, de principio a fin, en una lista nueva.

```problema
clase: Darle la vuelta
casos: valor_que_estropea([[2, 0], [4, 6]], 0, 1) = 3.0; valor_que_estropea([[2, 1], [4, 0]], 1, 1) = 2.0; valor_que_estropea([[0, 1], [1, 0]], 0, 0) = None; valor_que_estropea([[2, 1, 1], [1, 3, 2], [1, 0, 0]], 2, 2) = 0.2; valor_que_estropea([[7]], 0, 0) = 0.0
pista: El código ya calcula el determinante con un 0 en ese sitio, y con un 1. Cada vez que ese número sube 1, el determinante cambia siempre lo mismo. ¿Cuánto?
pista: Cambia `con_uno - con_cero`. Empieza en `con_cero` y tiene que llegar a 0, así que hay que subir `-con_cero / cambio`. Si el cambio es 0, da igual qué número se ponga.
```

```empieza
def valor_que_estropea(a, i, j):
    tabla = [fila[:] for fila in a]
    tabla[i][j] = 0
    con_cero = determinante(tabla)
    tabla[i][j] = 1
    con_uno = determinante(tabla)
    return con_uno - con_cero
```

```resuelto
def valor_que_estropea(a, i, j):
    tabla = [fila[:] for fila in a]
    tabla[i][j] = 0
    con_cero = determinante(tabla)
    tabla[i][j] = 1
    con_uno = determinante(tabla)
    cambio = con_uno - con_cero
    if cambio == 0:
        return None
    return -con_cero / cambio
```

No has probado números hasta dar con el bueno. Con dos mediciones has sabido cómo cambia, y has ido directamente. Es lo que hacía Newton, pero aquí acierta a la primera, porque el cambio es siempre el mismo.

### Los precios

Ahora sí: averígualos. Escribe `precios`, que recibe la tabla de lo que se pidió y la lista de lo que se pagó en cada ticket. Devuelve lo que vale cada cosa, o `None` si no se puede saber.

El precio de la primera cosa es una división. Abajo va el determinante de la tabla. Arriba, el de la misma tabla con la primera columna **cambiada por los totales**. Con la segunda cosa se cambia la segunda columna, y así.

```problema
clase: Combinarlo
casos: precios([[2, 1], [1, 3]], [7, 11]) = [2.0, 3.0]; precios([[2, 1, 1], [1, 3, 2], [1, 0, 4]], [11, 19, 18]) = [2.0, 3.0, 4.0]; precios([[2, 1], [4, 2]], [7, 14]) = None; precios([[1, 3], [2, 1]], [11, 7]) = [2.0, 3.0]; precios([[3]], [12]) = [4.0]
pista: Este código saca bien el primer precio. ¿Qué hay que repetir para los demás, y qué cambia cada vez?
pista: Un bucle con `j`. En cada fila, lo que va antes de la columna `j`, el total y lo que va después: `a[i][:j] + [totales[i]] + a[i][j + 1 :]`. Y antes de dividir, mira si se puede.
```

```empieza
def precios(a, totales):
    abajo = determinante(a)
    cambiada = [[totales[i]] + a[i][1:] for i in range(len(a))]
    return [determinante(cambiada) / abajo]
```

```resuelto
def precios(a, totales):
    abajo = determinante(a)
    if abajo == 0:
        return None
    todos = []
    for j in range(len(a)):
        cambiada = [a[i][:j] + [totales[i]] + a[i][j + 1 :] for i in range(len(a))]
        todos.append(determinante(cambiada) / abajo)
    return todos
```

Se llama **regla de Cramer**. Es corta y bonita, y con tres cosas va muy bien. Con veinte hay que calcular veintiún determinantes, así que se usa otra manera: la de la etapa 9, que hace todos los precios de una vez.

### Tres tablas que salen bien

Esta versión se salta los ceros, como la variante. En los tres casos de abajo acierta.

```rompe
casos: determinante([[2, 1], [1, 3]]) = 5; determinante([[2, 0], [4, 5]]) = 10; determinante([[1, 2, 1], [2, 1, 3], [3, 3, 4]]) = 0
rompe: [[0, 1], [1, 0]]
pista: En el segundo caso hay un 0 en la primera fila, y sale bien. ¿Qué hay después de él?
pista: ¿Cuándo se le da la vuelta al signo? Compáralo con la de siempre.
```

```rota
def determinante(a):
    if len(a) == 1:
        return a[0][0]
    total = 0
    signo = 1
    for j in range(len(a)):
        if a[0][j] != 0:
            menor = [fila[:j] + fila[j + 1 :] for fila in a[1:]]
            total += signo * a[0][j] * determinante(menor)
            signo = -signo
    return total
```

El cambio de signo ha quedado dentro del `if`. Un 0 al final no hace daño, porque detrás ya no hay nadie. Con un 0 delante, el que sigue ocupa su turno y se suma en lugar de restarse.

Es un fallo muy corriente: se mejora algo que funcionaba, y una línea que valía para todos los casos pasa a valer solo para algunos. Por eso, después de mejorar, se vuelve a probar todo.
