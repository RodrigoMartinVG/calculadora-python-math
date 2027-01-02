# Euclides extendido
funcion: euclides_extendido
entradas: a = 7, b = 5
invariante: inicio["a"] * x + inicio["b"] * y
resumen: Encuentra lo más pequeño que se puede medir con dos números, y cuántas veces hay que usar cada uno para llegar.
aprendes: a llevar una cuenta paralela a la que ya haces, y a devolver con la respuesta algo que la demuestre.
siguiente: Con esta cuenta se deshace una multiplicación en una rueda como la del alfabeto. En la próxima sirve para leer un mensaje cifrado.

## A mano

Tienes una fuente y dos jarras, una de 7 litros y otra de 5, sin ninguna marca. **¿Puedes conseguir 1 litro justo?**

Una jarra se llena entera, se vacía entera o se pasa a la otra. Pasar el agua no cambia la que hay. Así que todo lo que se mide es una cuenta de sietes y cincos. Apúntala:

| Litros | Jarras de 7 | Jarras de 5 | De dónde sale |
|---|---|---|---|
| 7 | 1 | 0 | La primera, llena |
| 5 | 0 | 1 | La segunda, llena |
| 2 | 1 | −1 | Llenas la de 7 y con ella llenas la de 5: quedan 2 |
| 1 | | | |

Un −1 quiere decir que se vacía una vez. Para la última fila, mira las dos de encima. Tienes 5, y sabes hacer 2. Si a 5 le quitas 2 dos veces, queda **1**.

**Ahora tú.** Rellena la fila del 1. Lo que haces con los litros, hazlo también con las jarras: a la fila del 5 le quitas dos veces la del 2. Después comprueba la cuenta, y ve a por la segunda pregunta: ¿y con una jarra de 6 y otra de 4?

```respuesta
| Litros | Jarras de 7 | Jarras de 5 |
|---|---|---|
| 1 | −2 | 3 |

0 − 2 × 1 = −2, y 1 − 2 × (−1) = 3. Se comprueba: 3 × 5 − 2 × 7 = **1**. Llenas tres veces la de 5 y vacías dos la de 7.

Con una de 6 y otra de 4 **no se puede**. Sumes y restes lo que quieras, siempre sale un número par. Lo menos que se consigue son 2 litros, que es su máximo común divisor.
```

```datos
5 - 2 * 2 = 1
euclides_extendido(7, 5) == (1, -2, 3) = True
3 * 5 - 2 * 7 == 1 = True
euclides_extendido(6, 4)[0] == 2 = True
```

## Predecir

La columna de los litros es el algoritmo de **Euclides**, de la etapa 1: 7, 5, 2, 1. El resto de cada división es la fila siguiente. Lo nuevo es que lleva también las otras dos columnas. `x` son las jarras de la primera y `y` las de la segunda.

```partes
2-3: Las dos primeras filas: una de cada
5: Cuántas veces cabe la última fila en la anterior
6: La fila nueva, en litros
7-8: La misma cuenta, en jarras
9: Lo más pequeño que se mide, y cómo
```

```predecir
pregunta: Con una jarra de 9 litros y otra de 6, ¿qué es lo más pequeño que se puede medir, sin contar el 0?
respuesta: 3
comprobar: da euclides_extendido(9, 6)[0]
si 1: Prueba a sumar y restar nueves y seises. ¿Por qué número se pueden dividir siempre?
si 6: Con la de 9 llena la de 6. ¿Qué queda?
pista: Es la primera pregunta de todo el recorrido, la de las baldosas.
explicacion: Es su máximo común divisor. 9 y 6 son múltiplos de 3, y si los sumas o los restas sale otro múltiplo de 3. De ahí no se baja.
```

```predecir
pregunta: Con jarras de 12 y de 5, las filas son 12, 5, 2 y 1. La del 2 lleva una de 12 y −2 de 5. ¿Cuántas de 5 lleva la del 1?
respuesta: 5
comprobar: da euclides_extendido(12, 5)[2]
si 4: Restar dos veces −2 es sumar 4. ¿Y la que ya llevaba la fila del 5?
si -4: Restar un número negativo es sumar.
si 3: Al 5 se le quita el 2 dos veces, no una.
pista: La fila del 1 es la del 5 menos dos veces la del 2. La del 5 lleva una de 5.
explicacion: 1 − 2 × (−2) son 5. Y cuadra: 5 × 5 = 25, menos 2 × 12 = 24, es 1.
```

```repaso
pregunta: `euclides_extendido({a}, {b})` devuelve tres números. ¿Cuál es el último?
comprobar: da euclides_extendido({a}, {b})[2]
con: 8, 3; 13, 8; 20, 9; 31, 9; 9, 7; 12, 4; 14, 3
pista: Escribe las filas en litros, y al lado cuántas veces entra la segunda jarra: 0 en la primera fila y 1 en la segunda.
explicacion: Cada fila es la de dos más arriba, menos unas cuantas veces la de encima. La cuenta de las jarras es la misma que la de los litros.
```

## Ejecutar

Una fila por cada cantidad que se sabe medir. Arriba, las jarras que se llenan; debajo, las que se vacían. Lo que sobresale es lo que mide.

```frases
2: De la jarra de {a} litros hay una en la primera fila, y ninguna en la segunda.
3: De la de {b} litros, al revés: ninguna en la primera y una en la segunda.
4 si b != 0: La última fila mide {b}. Se puede intentar algo más pequeño.
4: La última fila mide 0. Lo más pequeño que se mide es lo de la anterior: {a}.
5: ¿Cuántas veces cabe {b} en {a}? {a // b}.
6: A {a} le quita {cabe} {"vez" if cabe == 1 else "veces"} {b}. La fila nueva mide {a - cabe * b}.
7: Lo mismo con las jarras de {inicio["a"]}: {x} menos {cabe} por {otra_x} son {x - cabe * otra_x}.
8: Y con las de {inicio["b"]}: {y} menos {cabe} por {otra_y} son {y - cabe * otra_y}. La fila está completa.
9: Ya tiene la respuesta y las jarras que hacen falta.
fin si inicio["a"] == 7 and inicio["b"] == 5: Devuelve {valor}. Llena tres veces la de 5 y vacía dos veces la de 7: queda 1 litro justo.
fin: Devuelve {valor}. Primero, {"el litro" if a == 1 else f"los {a} litros"} que se {"mide" if a == 1 else "miden"}. Después, cuántas jarras de cada una: si es negativo, se vacían.
```

```pregunta
7 si veces[7] == 2 and x != otra_x: La fila nueva mide {b}. ¿Cuántas jarras de {inicio["a"]} lleva? Mira las dos filas de encima.
opciones: {sorted({x - cabe * otra_x, x + cabe * otra_x, x - otra_x, otra_x})}
respuesta: {x - cabe * otra_x}
comprobar: {luego(8)["otra_x"]}
acierto: Sí: {x} menos {cabe} por {otra_x}. En jarras se hace lo mismo que en litros.
fallo si dicha == x + cabe * otra_x: Los litros se han quitado. Las jarras también se quitan, no se añaden.
fallo si dicha == otra_x: Esa es la de la fila de encima. ¿Cuántas veces se le ha quitado a la anterior?
fallo: Se ha quitado {cabe} veces, no una.
```

Cambia las jarras. Prueba con 6 y 4, y después busca dos con las que se mida 1 litro en muchos pasos.

## Entender

**Por qué cuadra siempre.** Las dos primeras filas son verdad: 7 es una de 7, y 5 es una de 5. Cada fila nueva es una de ellas menos unas cuantas veces otra. Si restas lo mismo a los dos lados de una cuenta que cuadra, lo que queda cuadra. Así que todas son verdad, hasta la última.

**Por qué no se puede menos.** Con 6 y 4 sale 2, y con ellas nunca medirás 1. Los dos son múltiplos de 2. Los sumes o los restes, sigue siendo un múltiplo de 2. En cambio, si no comparten ningún divisor, siempre se llega al 1, y con un litro se mide cualquier cantidad.

**De quién es.** Euclides no escribió esto: solo la columna de los litros. Hacia el año 500, en la India, Aryabhata resolvía ya cuentas de este tipo para saber cuándo volverían a coincidir dos planetas. Lo llamaban *kuttaka*, «el que hace trocitos».

```python
divisor, x, y = euclides_extendido(48, 18)
print(divisor, x, y)
48 * x + 18 * y
```

```salida
6 -1 3
6
```

```lineas
1: Define la función. Recibe dos números, las dos jarras.
2: Cuántas de la primera lleva cada una de las dos filas con las que trabaja: una y ninguna.
3: Cuántas de la segunda: ninguna y una.
4: Repite mientras la última fila mida algo.
5: Cuántas veces cabe. Se guarda, porque hace falta tres veces.
6: Baja una fila. Lo nuevo es el resto, el mismo que daría `a % b`.
7: Baja una fila también en la columna de la primera jarra, con la misma resta.
8: Y en la de la segunda.
9: Devuelve el divisor, y cuántas veces entra cada número.
```

## Cambiar

La función contesta siempre con lo más pequeño. Pero quizá te piden 3 litros. Si con unas jarras sabes hacer 1, tres veces eso son 3. Y si lo más pequeño es 2, no hay forma de hacer 3.

Escribe `medir`, que recibe las dos jarras y los litros que hacen falta, y devuelve cuántas de cada una. Hay muchas maneras: vale la que sale de `euclides_extendido`. Si no se puede, `None`.

```cambiar
funcion: medir
pista: Hay dos cosas que añadir. ¿Cuándo se puede? ¿Y por cuánto hay que multiplicar lo que ya sabes hacer?
casos: medir(7, 5, 1) = (-2, 3); medir(7, 5, 3) = (-6, 9); medir(6, 4, 3) = None; medir(6, 4, 2) = (1, -1); medir(6, 4, 8) = (4, -4); medir(8, 3, 0) = (0, 0)
```

```inicio
def medir(a, b, litros):
    divisor, x, y = euclides_extendido(a, b)
    return x, y
```

```solucion
def medir(a, b, litros):
    divisor, x, y = euclides_extendido(a, b)
    if litros % divisor != 0:
        return None
    cuantas = litros // divisor
    return x * cuantas, y * cuantas
```

Da una manera, y a menudo no es la más corta. Para 3 litros con las de 7 y 5 dice que llenes nueve veces la de 5. En «Resolver» buscarás la mejor.

## Llevar al límite

```limite
euclides_extendido(5, 7) = (1, 3, -2) | Correcto. Da igual cuál vaya primero. En la primera vuelta cambian de sitio ellas solas.
48 * 2 + 18 * -5 == euclides_extendido(48, 18)[0] = True | Correcto. La función dice (−1, 3), y (2, −5) también vale. Hay infinitas parejas, y devuelve una.
euclides_extendido(0, 0) = (0, 1, 0) | Correcto. Con dos jarras en las que no cabe nada, solo se mide 0.
euclides_extendido(6, -4) = (-2, 1, 2) | Falla. La cuenta cuadra, pero nadie llama a −2 el divisor más grande de los dos.
```

```arreglo
caso: euclides_extendido(6, -4)
pista: Si 6·1 − 4·2 es −2, ¿cuánto es 6·(−1) − 4·(−2)?
idea: Dar la vuelta a los tres signos. Y ya que se tocan, elegir entre todas las parejas una que se pueda predecir: la que tenga el primer número más pequeño, sin ser negativo. Cada `b // divisor` que se le suma o se le quita a la primera se compensa en la segunda.
prueba: euclides_ordenado(6, -4) = (2, 1, 1); euclides_ordenado(48, 18) = (6, 2, -5); euclides_ordenado(7, 5) = (1, 3, -4); euclides_ordenado(-6, 4) = (2, 1, 2); euclides_ordenado(0, 0) = (0, 0, 0)
cuesta: Son más líneas, y ya no se ve de dónde sale cada número.
```

```arreglado
euclides_ordenado
```

**Ya sabes** añadir a un algoritmo una cuenta que va a su lado, sin tocar lo que ya hacía.

**Hoy** lo hace `ssh-keygen`, el programa con el que se crean las llaves para entrar en otros ordenadores, cada vez que crea una de RSA. Es la última ficha de esta etapa. Y es lo que usan los calibres de los talleres: dos reglas con rayas a distancias que casi coinciden miden décimas de milímetro. Es el primer problema de «Resolver».

## Variantes

Una hace la cuenta de las jarras a la vuelta. La otra ni siquiera usa a Euclides.

### Contestar al volver

Pregunta por las dos jarras siguientes, la de `b` y la del resto. Cuando vuelve la respuesta, la traduce a las suyas. No hacen falta `otra_x` ni `otra_y`.

```variante
funcion: euclides_extendido_recursivo
tipo: Escrita de otra forma
mide: divisiones = 5; divisiones = 4
datos: 7, 5; 48, 18; 1000, 7
iguales: True
```

```predecir
pregunta: Con (7, 5), ¿cuántas llamadas llegan a estar abiertas a la vez?
respuesta: 4
comprobar: abiertas euclides_extendido_recursivo(7, 5)
si 3: Esas son las que dividen. ¿Y la que se encuentra con un 0?
si 1: Ninguna puede terminar hasta que vuelve la siguiente.
pista: Cada llamada pasa a la pareja siguiente: (7, 5), (5, 2)…
explicacion: (7, 5), (5, 2), (2, 1) y (1, 0). La última contesta que 1 es una de 1, y las demás lo van traduciendo.
```

Es más corta, y más difícil de seguir con el dedo. La cuenta de verdad está en la última línea: el resto es `a` menos `a // b` veces `b`. Por cada resto que pida la respuesta se pone una `a`, y se quitan `a // b` de las `b`.

### Probar cuántas veces se llena

Si llenas la primera `x` veces y vas vaciando en la segunda, lo que queda al final es un resto. Prueba con 0, con 1, con 2, hasta que quede lo que buscas.

```variante
funcion: euclides_probando
tipo: Punto de partida
mide: divisiones = 5; pruebas = 4
datos: 7, 5; 48, 18; 1000, 7
iguales: a > 0 and b > 0
compara: una[0] == otra[0]
```

```predecir
pregunta: Con jarras de 1000 y 999 litros mide 1 en dos pruebas. ¿Y con 999 y 1000?
respuesta: 1000
comprobar: veces 4 euclides_probando(999, 1000)
si 2: Eso es al revés. Llena la de 999, y mira cuánto falta cada vez para completar 1000.
si 999: Casi. La primera prueba es con 0.
pista: Una de 999 es quedarse a 1 de llenar la otra. Dos, a 2. ¿Cuántas para quedarse a 999?
explicacion: Tiene que llenarla 999 veces, y ha empezado probando con 0. La oficial lo hace en dos o tres divisiones, según el orden.
```

Muchas veces no da la misma pareja que la oficial, pero la suya también cuadra. Con números de seis cifras puede hacer un millón de pruebas. Con los de cien cifras, que son los que se usan para cifrar, ninguna máquina terminaría.

### Cuál usar

| Si… | Usa |
|---|---|
| Quieres ver la cuenta fila a fila | `euclides_extendido` |
| Prefieres pensarlo de atrás adelante | `euclides_extendido_recursivo` |
| Los números son muy pequeños y lo haces a mano | `euclides_probando` |
| Puede haber negativos, o quieres siempre la misma pareja | `euclides_ordenado`, el arreglo de «Llevar al límite» |
| Te piden una cantidad concreta | `medir`, la de «Cambiar» |
| Quieres todas las parejas | `diophantine`, de SymPy. Es lo que sigue, «En la práctica» |

## En la práctica

Las cuentas en las que solo valen los enteros se llaman **ecuaciones diofánticas**. SymPy las resuelve, y las da todas.

### Lo que se usa

```python
from sympy import gcdex
from sympy import symbols
from sympy.solvers.diophantine import diophantine

x, y = symbols("x y", integer=True)
print(gcdex(7, 5))
diophantine(7 * x + 5 * y - 1)
```

```salida
(-2, 3, 1)
{(5*t_0 - 2, 3 - 7*t_0)}
```

```python-nuevo
`from sympy import gcdex`: Es la tuya, con las respuestas en otro orden: primero las jarras y al final el divisor.
`integer=True`: En `symbols()`, dice que esas letras solo pueden ser enteros.
`from sympy.solvers.diophantine import diophantine`: Todas las soluciones enteras de una cuenta que tiene que dar 0.
```

En la segunda respuesta hay una letra más, `t_0`. Con cada entero que pongas en ella sale una pareja. Con 0, la tuya. Con 1, (3, −4), la de `euclides_ordenado`.

### Qué hace distinto

`gcdex` es el mismo algoritmo, línea por línea. `diophantine` empieza por él y añade lo que falta: si sumas 5 de una y quitas 7 de la otra, los litros no cambian.

### Cuánto se gana

```ventaja
pregunta: Con números de 300 cifras, ¿cuánto más rápida será la de SymPy?
una: euclides_extendido(a, b)[0]
otra: igcdex(a, b)[2]
crece: cifras
con: 10, 100, 300
hasta: 1000
importa: import random
importa: from sympy.core.intfunc import igcdex
prepara: a = random.randrange(10 ** (n - 1), 10**n)
prepara: b = random.randrange(10 ** (n - 1), 10**n)
da: 0.3 a 3
explicacion: Van igual. Está escrita en Python, como la tuya, y hace las mismas divisiones. Una librería no siempre es más rápida: a veces solo es código que ya no tienes que escribir ni probar.
```

### Qué límites quita

```destinos
euclides_extendido(6, -4) = (-2, 1, 2) → gcdex(6, -4)[2] = 2 | Desaparece | El divisor sale siempre positivo.
euclides_extendido(48, 18) = (6, -1, 3) → len(diophantine(symbols("x", integer=True) * 48 + symbols("y", integer=True) * 18 - 6)) = 1 | Desaparece | Es una sola respuesta que las lleva todas dentro.
```

### Una costumbre: devolver algo que demuestre la respuesta

Si alguien te dice que el máximo común divisor de 48 y 18 es 6, ¿cómo sabes que no hay otro mayor? Tendrías que calcularlo otra vez. Pero si te dice también el −1 y el 3, basta con mirar:

```python
def es_el_mayor(a, b, divisor, x, y):
    lo_divide = a % divisor == 0 and b % divisor == 0
    return lo_divide and a * x + b * y == divisor


print(es_el_mayor(48, 18, 6, -1, 3))
es_el_mayor(48, 18, 3, 1, -2)
```

```salida
True
False
```

Lo que divida a 48 y a 18 divide también a 48·(−1) + 18·3, que es 6. Así que no puede haber ninguno mayor que 6. **La respuesta trae su propia demostración**, y para comprobarla no hay que fiarse de quien la calculó, ni saber cómo lo hizo.

Se puede hacer en muchos sitios. Si una función dice que una lista no está en orden, que diga dónde falla. Si dice que un número no es primo, que diga quién lo divide.

### Cuándo escribir la tuya

Cuando no quieras traer una librería entera por diez líneas. Y ni eso, si lo que buscas es deshacer una multiplicación con restos: Python lo hace solo, como verás en la ficha siguiente.

## Resolver

Cuatro problemas, de menos a más, y al final una función con un fallo, para romperla. No hacen falta para seguir.

### Dos reglas mal hechas

Tienes dos reglas de un metro. Una tiene una raya cada quinto de metro, y la otra, cada séptimo. Con ellas puedes marcar 1/35 de metro: avanzas unas cuantas rayas con una y vuelves unas cuantas con la otra.

Escribe `con_dos_reglas`, que recibe en cuántas partes está dividida cada una y devuelve cuántas rayas hay que avanzar con cada una. Avanzar −2 es volver 2. Los dos números que recibe no comparten divisores. Hay muchas maneras: vale la que sale de `euclides_extendido`.

```problema
clase: Usarlo
casos: con_dos_reglas(5, 7) = (-2, 3); con_dos_reglas(7, 5) = (3, -2); con_dos_reglas(3, 4) = (1, -1); con_dos_reglas(10, 9) = (-1, 1); con_dos_reglas(2, 9) = (1, -4)
pista: Pásalo todo a treintaicincoavos. Un quinto son 7 de 35. ¿Y un séptimo?
pista: Entonces hay que hacer 1 con sietes y cincos, y las rayas de la **primera** regla son los **sietes**. Mira en qué orden recibe los números `euclides_extendido`.
```

```empieza
def con_dos_reglas(m, n):
    divisor, x, y = euclides_extendido(m, n)
    return x, y
```

```resuelto
def con_dos_reglas(m, n):
    divisor, x, y = euclides_extendido(n, m)
    return x, y
```

−2/5 + 3/7 es 1/35. Con una regla de décimos y otra de novenos se mide una nonagésima parte: avanzas una raya en la de novenos y vuelves una en la de décimos. Es lo que hace un calibre: la regla pequeña lleva sus rayas un poco más juntas que la grande.

### Lo que no se paga

Una oficina de correos solo tiene sellos de 5 y de 8 céntimos. Para 13 pones uno de cada, y para 16, dos de 8. Pero 12 no se puede pagar justo, y aquí los sellos no se quitan. Escribe `no_se_paga`, que recibe los dos sellos y devuelve todas las cantidades que no se pueden, en orden. Los dos números no comparten divisores.

A partir de `a * b` se puede con todas.

```problema
clase: Darle la vuelta
casos: no_se_paga(3, 5) = [1, 2, 4, 7]; no_se_paga(5, 8) = [1, 2, 3, 4, 6, 7, 9, 11, 12, 14, 17, 19, 22, 27]; no_se_paga(2, 7) = [1, 3, 5]; no_se_paga(1, 4) = []; no_se_paga(4, 3) = [1, 2, 5]
pista: Este código solo prueba a poner sellos de un tipo o de otro, sin mezclarlos. Para 13 hacen falta los dos. ¿Cuántos de 5 puede haber como mucho?
pista: Prueba con 0, 1, 2… de los primeros, sin pasarte. Lo que falta tiene que ser un múltiplo del otro. Con `all` se dice que ninguna de las pruebas sirve.
```

```empieza
def no_se_paga(a, b):
    imposibles = []
    for total in range(1, a * b):
        if total % a != 0 and total % b != 0:
            imposibles.append(total)
    return imposibles
```

```resuelto
def no_se_paga(a, b):
    imposibles = []
    for total in range(1, a * b):
        if all((total - a * x) % b != 0 for x in range(total // a + 1)):
            imposibles.append(total)
    return imposibles
```

La mayor es siempre `a * b - a - b`: con 5 y 8, 27. Y las imposibles son justo la mitad de las que hay desde el 0 hasta ella. Con jarras se podía todo, porque se podía vaciar. **Que no se pueda restar cambia el problema entero.**

### La manera más corta

Hay infinitas maneras de medir lo mismo. La buena es la que menos trabajo da: la que llena y vacía menos veces en total. Escribe `la_mas_corta`, que recibe las dos jarras y los litros, que siempre se pueden medir, y devuelve la mejor pareja. Si hay dos igual de buenas, la que menos llena de la primera.

```problema
clase: Darle la vuelta
casos: la_mas_corta(9, 4, 6) = (2, -3); la_mas_corta(7, 5, 3) = (-1, 2); la_mas_corta(11, 4, 1) = (-1, 3); la_mas_corta(6, 4, 2) = (1, -1); la_mas_corta(8, 5, 6) = (2, -2); la_mas_corta(3, 5, 6) = (2, 0); la_mas_corta(3, 7, 21) = (0, 3); la_mas_corta(3, 2, 9) = (3, 0)
pista: Si llenas la primera `x` veces, lo de la segunda sale solo: es lo que falta, dividido entre `b`. ¿Qué valores de `x` merece la pena probar?
pista: Entre −b y b, más las que caben en los litros, que son `litros // a`, están todas las buenas. Guarda las parejas que dan exacto y quédate con la que menos suma, sin contar los signos: `key=lambda pareja: abs(pareja[0]) + abs(pareja[1])`.
```

```empieza
def la_mas_corta(a, b, litros):
    divisor, x, y = euclides_extendido(a, b)
    return x * litros // divisor, y * litros // divisor
```

```resuelto
def la_mas_corta(a, b, litros):
    parejas = []
    for x in range(-b, b + litros // a + 1):
        if (litros - a * x) % b == 0:
            parejas.append((x, (litros - a * x) // b))
    return min(parejas, key=lambda pareja: abs(pareja[0]) + abs(pareja[1]))
```

Cada `b` jarras de más de una se compensan con `a` jarras de menos de la otra, y por eso basta con mirar un trozo. De las que da `diophantine`, esta es la que tiene la `t` justa.

### La bomba y las dos garrafas

En una película, dos personas tienen que dejar 4 galones justos en una báscula para que no estalle una bomba. Tienen una garrafa de 5 y otra de 3, y una fuente.

Hay una receta que funciona siempre: llena la primera cuando esté vacía, pásala a la segunda hasta donde quepa, y vacía la segunda cuando esté llena. Escribe `pasos_con_jarras`, que recibe las dos jarras y los litros, y cuenta cuántos pasos hacen falta para que en una de las dos haya justo esos litros. Si no se puede, `None`.

```problema
clase: Combinarlo
casos: pasos_con_jarras(5, 3, 4) = 6; pasos_con_jarras(3, 5, 4) = 8; pasos_con_jarras(7, 5, 1) = 12; pasos_con_jarras(6, 4, 3) = None; pasos_con_jarras(7, 5, 7) = 1; pasos_con_jarras(4, 9, 0) = 0; pasos_con_jarras(9, 4, 6) = 8
pista: Este código pasa toda el agua de una a la otra, aunque no quepa. ¿Cuánto cabe en la segunda, si ya tiene algo?
pista: Caben `b - en_b`. Pasa eso o lo que haya en la primera, lo que sea menos: `min(en_a, b - en_b)`. Lo que pasa a una, se quita de la otra.
```

```empieza
def pasos_con_jarras(a, b, litros):
    en_a, en_b = 0, 0
    for pasos in range(2 * (a + b)):
        if litros in (en_a, en_b):
            return pasos
        if en_b == b:
            en_b = 0
        elif en_a == 0:
            en_a = a
        else:
            en_a, en_b = 0, en_b + en_a
    return None
```

```resuelto
def pasos_con_jarras(a, b, litros):
    en_a, en_b = 0, 0
    for pasos in range(2 * (a + b)):
        if litros in (en_a, en_b):
            return pasos
        if en_b == b:
            en_b = 0
        elif en_a == 0:
            en_a = a
        else:
            pasa = min(en_a, b - en_b)
            en_a, en_b = en_a - pasa, en_b + pasa
    return None
```

Con 5 y 3 son seis pasos, y empezando por la de 3, ocho. La receta pasa por todas las cantidades que se pueden medir, una detrás de otra, y por eso no hay que pensar. Euclides te dice antes de empezar si va a servir de algo.

### Una cosa detrás de otra

Quien escribió esta versión prefiere una línea para cada cosa. En los tres casos de abajo acierta.

```rompe
casos: euclides_extendido(12, 4) = (4, 0, 1); euclides_extendido(35, 7) = (7, 0, 1); euclides_extendido(9, 9) = (9, 0, 1)
rompe: 7, 5
vale: a > 0 and b > 0 | Las dos jarras tienen que ser enteros mayores que 0.
pista: En los tres casos la primera es un múltiplo de la segunda. ¿Cuántas vueltas da el bucle?
pista: Hacen falta dos vueltas o más. Cuando calcula `otra_x`, ¿cuánto vale ya `x`?
```

```rota
def euclides_extendido(a, b):
    x = 1
    otra_x = 0
    y = 0
    otra_y = 1
    while b != 0:
        cabe = a // b
        resto = a - cabe * b
        a = b
        b = resto
        x = otra_x
        otra_x = x - cabe * otra_x
        y = otra_y
        otra_y = y - cabe * otra_y
    return a, x, y
```

Con `a` y `b` hizo bien en guardar el resto antes. Con `x` se olvidó: cuando calcula `otra_x`, la `x` de antes ya no está. La respuesta sale mal, pero el primer número es bueno, y eso engaña.

Por eso Python deja escribir `x, otra_x = otra_x, x - cabe * otra_x`. **Calcula primero todo lo de la derecha y después lo reparte.** Cuando dos cosas tengan que cambiar a la vez, escríbelas en la misma línea.
