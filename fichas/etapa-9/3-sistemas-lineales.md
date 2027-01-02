# Sistemas lineales
funcion: resolver
entradas: a = [[2, 1], [1, 3]], b = [7, 11]
columnas: fila
resumen: Encuentra los números que cumplen varias condiciones a la vez, o dice que no los hay.
aprendes: a resolver un problema nuevo con una función que ya tienes, y a decir con claridad por qué no se puede.
siguiente: Aquí se da un resultado y se busca de dónde sale. Si hay que hacerlo muchas veces con la misma tabla, sale a cuenta preparar otra que lo deshaga. Es la próxima.

## A mano

Dos tickets del bar, esta vez con lo que se pagó:

- 2 cafés y 1 tostada: 7 €.
- 1 café y 3 tostadas: 11 €.

**¿Cuánto cuesta cada cosa?** Con un solo ticket no se sabe: un café de 1 € y una tostada de 5 € cumplen el primero, y también 3 € y 1 €. Tienen que cumplirse los dos.

Pon el total como una columna más, y limpia la tabla como en la ficha anterior:

| Cafés | Tostadas | Total |
|---|---|---|
| 2 | 1 | 7 |
| 1 | 3 | 11 |

1. Divide la primera entre 2: 1, 1/2, 7/2. Medio total por medio pedido.
2. Quítasela a la segunda: 0, 5/2, 15/2.
3. Divide la segunda entre 5/2: 0, 1, **3**.
4. Quítale a la primera la mitad de esa: 1, 0, **2**.

Lee lo que ha quedado. La primera fila dice: un café y ninguna tostada, 2 €. La segunda: una tostada, 3 €. **La respuesta estaba esperando en la última columna.**

**Ahora tú.** Un café y una tostada son 10 €. Un café cuesta 4 € más que una tostada. Escribe las dos filas. ¿Cómo pones «más que» en una tabla?

```respuesta
| Cafés | Tostadas | Total |
|---|---|---|
| 1 | 1 | 10 |
| 1 | −1 | 4 |

«Más que» se pone con un **−1**: un café menos una tostada son 4. Al quitar la primera a la segunda queda 0, −2, −6, y de ahí sale la tostada, **3 €**. El café, **7 €**.
```

```datos
2 * 2 + 1 * 3 = 7
1 * 2 + 3 * 3 = 11
2 * 1 + 1 * 5 = 7
2 * 3 + 1 * 1 = 7
resolver([[2, 1], [1, 3]], [7, 11]) == [2, 3] = True
resolver([[1, 1], [1, -1]], [10, 4]) == [7, 3] = True
```

## Predecir

La función recibe la tabla y, aparte, la lista de totales. Junta las dos cosas y llama a `escalonar`. Lo demás es leer el resultado.

```partes
2: Los totales, como una columna más
3: Limpiar la tabla
4-6: Si una fila dice «nada cuesta algo», no hay solución
7-8: Si faltan datos, hay infinitas
9: La respuesta, en la última columna
```

```predecir
pregunta: Dos números suman 10 y se llevan 4. `resolver([[1, 1], [1, -1]], [10, 4])` los encuentra. ¿Cuál es el primero?
respuesta: 7
comprobar: da int(resolver([[1, 1], [1, -1]], [10, 4])[0])
si 3: Ese es el segundo. Devuelve la lista en el orden de las columnas.
si 6: 6 y 4 suman 10, pero se llevan 2.
si 5: 5 y 5 suman 10, pero no se llevan nada.
pista: Suma las dos filas. ¿Qué queda?
explicacion: Al sumarlas, el segundo desaparece: dos veces el primero son 14.
```

```predecir
pregunta: 1 café y 1 tostada son 5 €. 2 cafés y 2 tostadas, 12 €. ¿Cuántos precios enteros lo cumplen?
respuesta: 0
comprobar: da sum(1 for c in range(13) for t in range(13) if c + t == 5 and 2 * c + 2 * t == 12)
si 1: El segundo ticket es el doble del primero. ¿Es el doble lo que se pagó?
si 6: Esos cumplen el primero. Prueba cualquiera de ellos en el segundo.
pista: Si uno de cada son 5 €, dos de cada, ¿cuánto son?
explicacion: Tendrían que ser 10 €, y son 12. Al limpiar la tabla queda una fila que dice 0, 0 y 2: nada cuesta 2 €. Eso no puede ser, y no hay solución.
```

```repaso
pregunta: ¿Cuál es el primer número de `resolver({a}, {b})`?
comprobar: da int(resolver({a}, {b})[0])
con: [[1, 1], [1, -1]], [9, 3]; [[1, 1], [1, 2]], [7, 9]; [[2, 1], [1, 1]], [11, 8]; [[1, 2], [3, 1]], [8, 9]; [[1, 1], [0, 1]], [12, 4]; [[3, 1], [1, 1]], [13, 5]; [[1, 3], [1, 1]], [10, 4]
pista: Quítale a una fila la otra, las veces que haga falta para que en la segunda columna quede un 0.
explicacion: Los dos números tienen que cumplir las dos filas. Pruébalos en la que no has usado.
```

## Ejecutar

Cada ticket es una recta: todos los precios que lo cumplen. Donde se cruzan están los que cumplen los dos. Al lado, la tabla.

Al limpiar la tabla las rectas giran. Fíjate en el punto.

```frases
2: Pega cada total al final de su fila.
3: Se la da a `escalonar`, que la limpia. Las rectas giran, y el punto donde se cruzan no se mueve.
4 si veces[4] > len(reducida): Ninguna fila dice nada imposible.
4: Lee la fila {veces[4] - 1} de la tabla limpia.
5 si any(fila[:-1]): Tiene algo delante. Es una condición normal.
5 si fila[-1] == 0: Dice que nada cuesta 0. Es verdad, y no aporta nada.
5: Dice que nada cuesta {fila[-1]}. Eso no puede ser.
6: Las condiciones se llevan la contraria. Se detiene, y lo dice.
7 si rango < len(a[0]): Hay {len(a[0])} números que buscar, y solo {rango} filas que digan algo.
7: Hay {len(a[0])} números que buscar, y {rango} filas que dicen algo. Bastan.
8: Faltan datos. Se detiene, y lo dice.
9: Coge el último de cada fila que dice algo.
fin si inicio["a"] == [[2, 1], [1, 3]] and inicio["b"] == [7, 11]: Devuelve {valor}. El café cuesta 2 €, y la tostada, 3 €.
fin: Devuelve {valor}. Son los que cumplen todas las filas a la vez.
```

```pregunta
4 si veces[4] == 1 and rango == len(a[0]) == 2 and not any(not any(f[:-1]) and f[-1] != 0 for f in reducida): La tabla limpia ya está. ¿Cuánto vale el segundo número?
opciones: {sorted({reducida[0][-1], reducida[1][-1], b[1]})}
respuesta: {reducida[1][-1]}
comprobar: {luego(9)["reducida"][1][-1]}
acierto: Sí. La segunda fila dice 0 del primero, 1 del segundo, y al final, cuánto es.
fallo si dicha == reducida[0][-1]: Ese es el primero. Busca la fila que tiene el 1 en la segunda columna.
fallo: Ese era el total del ticket, antes de limpiar.
```

Mueve ahora los números. ¿Puedes poner las dos rectas paralelas? ¿Y una encima de la otra?

## Entender

**Por qué el punto no se mueve.** Restar una fila de otra da una condición nueva, que también se cumple en ese punto: si dos cosas son verdad, su diferencia también. Por eso la recta gira, y sigue pasando por él. Limpiar la tabla es girarlas hasta que una quede de pie y la otra tumbada. Entonces el punto se lee solo.

**Los tres finales.** Con dos rectas:

- **Se cruzan.** Hay una solución.
- **Son paralelas.** No hay ninguna. En la tabla aparece una fila de ceros con algo al final.
- **Son la misma.** Hay infinitas. Aparece una fila de ceros entera, y falta un dato.

Con tres números o con treinta no se puede dibujar, pero los finales son los mismos tres.

**Esto tiene dos mil años.** En China, *Los nueve capítulos* planteaban este problema: tres haces de arroz bueno, dos de mediano y uno de malo dan 39 medidas; con 2, 3 y 1 son 34; con 1, 2 y 3, 26. ¿Cuánto da un haz de cada clase? Ponían los números con varillas sobre una tabla, y restaban unas columnas de otras. En Europa se llama **eliminación de Gauss**, que nació dieciocho siglos después.

```python
a = [[3, 2, 1], [2, 3, 1], [1, 2, 3]]
print(*resolver(a, [39, 34, 26]))
```

```salida
37/4 17/4 11/4
```

Es la misma respuesta del libro: 9 medidas y un cuarto, 4 y un cuarto, 2 y tres cuartos.

```lineas
1: Define la función. Recibe la tabla, con una fila por condición, y la lista de lo que tiene que dar cada una.
2: Hace una tabla con una columna más, la de los totales.
3: La limpia, y se queda con las dos cosas que devuelve `escalonar`.
4: Mira las filas limpias, una por una.
5: ¿Son todo ceros menos el último?
6: Pide lo imposible. No hay solución.
7: ¿Hay menos filas que digan algo que números por encontrar?
8: Faltan datos. Hay infinitas soluciones, y no elige una por su cuenta.
9: Cada fila que dice algo tiene un 1 en su columna, y al final, lo que vale.
```

```python-nuevo
`print(*lista)`: El `*` reparte la lista: es como escribir sus elementos separados por comas. Con `print`, una fracción sale como `37/4`.
```

## Cambiar

La función se detiene si no hay exactamente una solución. A veces lo que se quiere saber es justo eso. Escribe `cuantas_soluciones`, que recibe lo mismo y devuelve 0, 1 o el texto `"infinitas"`.

```cambiar
funcion: cuantas_soluciones
pista: Los tres finales ya están separados. Solo hay que devolver algo en lugar de parar. Ten cuidado con el orden: una fila imposible gana a todo lo demás.
casos: cuantas_soluciones([[2, 1], [1, 3]], [7, 11]) = 1; cuantas_soluciones([[1, 2], [2, 4]], [3, 7]) = 0; cuantas_soluciones([[1, 2], [2, 4]], [4, 7]) = 0; cuantas_soluciones([[1, 2], [2, 4]], [3, 6]) = "infinitas"; cuantas_soluciones([[1, 1, 1]], [6]) = "infinitas"; cuantas_soluciones([[1, 1], [1, -1], [2, 1]], [5, 1, 8]) = 1; cuantas_soluciones([[1, 1, 1], [1, 1, 1]], [6, 7]) = 0
```

```inicio
def cuantas_soluciones(a, b):
    ampliada = [fila + [x] for fila, x in zip(a, b, strict=True)]
    reducida, rango = escalonar(ampliada)
    for fila in reducida:
        if not any(fila[:-1]) and fila[-1] != 0:
            raise ValueError("no hay ninguna solución")
    if rango < len(a[0]):
        raise ValueError("hay infinitas soluciones")
    return [fila[-1] for fila in reducida[:rango]]
```

```solucion
def cuantas_soluciones(a, b):
    ampliada = [fila + [x] for fila, x in zip(a, b, strict=True)]
    reducida, rango = escalonar(ampliada)
    for fila in reducida:
        if not any(fila[:-1]) and fila[-1] != 0:
            return 0
    if rango < len(a[0]):
        return "infinitas"
    return 1
```

Nunca pueden ser 2, ni 7. Si hay dos soluciones distintas, todos los puntos de la recta que las une también lo son.

## Llevar al límite

```limite
resolver([[1, 2], [2, 4]], [3, 7]) = ValueError | Correcto. No hay ninguna solución, y lo dice.
resolver([[1, 2], [2, 4]], [3, 6]) = ValueError | Correcto. Hay infinitas, y no se inventa una.
resolver([[1, 1], [1, -1], [2, 1]], [5, 1, 8]) == [3, 2] = True | Correcto. Son tres condiciones para dos números, pero la tercera no contradice a las otras.
resolver([[1, 1], [1, -1], [2, 1]], [5, 1, 8.1]) = ValueError | Falla, si los datos son medidas. Por una décima dice que no hay solución, y hay una muy buena.
```

```arreglo
caso: resolver([[1, 1], [1, -1], [2, 1]], [5, 1, 8.1])
pista: Con medidas de verdad las tres rectas casi se cruzan, y nunca del todo. ¿Qué se le puede pedir entonces al punto?
idea: Que se equivoque lo menos posible: que la suma de los cuadrados de lo que falla cada fila sea la más pequeña. Se consigue juntando las filas en tantas como números hay que buscar. En la tabla nueva, cada casilla es el producto escalar de dos columnas.
prueba: [round(float(x), 2) for x in mejor_solucion([[1, 1], [1, -1], [2, 1]], [5, 1, 8.1])] = [3.03, 2.01]; mejor_solucion([[1, 1], [1, -1], [2, 1]], [5, 1, 8]) == [3, 2] = True; mejor_solucion([[1], [1], [1]], [4, 5, 9]) == [6] = True
cuesta: Da algo aunque las condiciones no tengan nada que ver entre sí. Hay que mirar después cuánto falla cada una. Si faltan datos, se sigue negando.
```

```arreglado
mejor_solucion
```

Se llama **mínimos cuadrados**. El último ejemplo es el caso más sencillo: un número medido tres veces, 4, 5 y 9. El que menos se equivoca con las tres es 6, la media.

**Ya sabes** apoyarte en una función para hacer otra: `resolver` tiene nueve líneas porque el trabajo ya estaba hecho.

**Hoy** los programas que calculan si aguanta un puente plantean varias filas por cada nudo de la estructura, con decenas de miles de números que buscar, y resuelven el sistema. Lo mismo hace SPICE, el programa con el que se prueban los circuitos antes de fabricarlos.

## Variantes

La primera es la que se usa de verdad cuando hay una sola tabla. La segunda no hace ceros: se acerca.

### Solo hacia abajo, y volver subiendo

Con ceros debajo de la diagonal, la última fila ya da el último número. Con él, la penúltima da el penúltimo. Se resuelve de abajo arriba, y no hace falta hacer ceros hacia arriba.

```variante
funcion: resolver_hacia_atras
tipo: Escrita de otra forma
la-oficial-usa: escalonar
mide: restas de filas = 17; restas de filas = 13
datos: [[2, 1], [1, 3]], [7, 11]; [[3, 2, 1], [2, 3, 1], [1, 2, 3]], [39, 34, 26]; [[0, 1], [1, 0]], [3, 4]
iguales: len(b) == len(a) == len(a[0]) == escalonar(a)[1]
```

```predecir
pregunta: Con cuatro condiciones y cuatro números, la oficial resta 12 veces una fila de otra. ¿Y esta?
respuesta: 6
comprobar: veces 13 resolver_hacia_atras([[int(i == j) for j in range(4)] for i in range(4)], [1, 2, 3, 4])
si 4: Esas son las filas. ¿Cuántas quedan debajo de cada una?
si 12: Esas son las de arriba y las de abajo. Esta solo hace las de abajo.
pista: Debajo de la primera hay 3. ¿Y debajo de la segunda?
explicacion: 3 + 2 + 1. Al subir hace otras seis restas, pero cada una de un solo número y no de una fila entera.
```

Pide que haya tantas condiciones como números, y una sola solución. Si no, da un error que no explica nada. O algo peor: si faltan condiciones, puede devolver números sin sentido.

### Acercarse, vuelta a vuelta

Empieza suponiendo que todo vale 0. Con la primera fila corrige el primer número, dando por buenos los demás. Con la segunda, el segundo. Y vuelve a empezar. Es la idea de la etapa 5: no llega de una vez, se acerca.

```variante
funcion: resolver_por_vueltas
tipo: Para casos difíciles
la-oficial-usa: escalonar
mide: restas de filas = 17; restas de un número = 8
datos: [[2, 1], [1, 3]], [7, 11]; [[4, 1], [1, 5]], [6, 11]; [[5, 1, 1], [1, 6, 2], [0, 1, 4]], [7, 9, 5]
iguales: len(b) == len(a) == len(a[0]) and all(2 * abs(f[i]) > sum(abs(x) for x in f) for i, f in enumerate(a))
margen: 0.000001
```

```predecir
pregunta: Con `[[2, 1], [1, 3]]` y `[8, 10]`, ¿cuánto vale el segundo número al acabar la primera vuelta?
respuesta: 2
comprobar: da int(resolver_por_vueltas([[2, 1], [1, 3]], [8, 10], 1)[1])
si 4: Ese es el primero: 8 entre 2, con el otro todavía en 0.
si 3: La segunda fila ya sabe que el primero no es 0. ¿Cuánto le quita al 10?
pista: Primero sale el primero, con el segundo en 0. Después usa ese, recién calculado.
explicacion: El primero es 8 entre 2, 4. El segundo, 10 − 4 entre 3, que son 2. En la vuelta siguiente se corrigen los dos.
```

Con dos números es trabajar de más. Pero si hay un millón, y en cada fila casi todo son ceros, una vuelta cuesta muy poco, y con unas cuantas basta. Al hacer ceros, en cambio, los huecos se van llenando.

Tiene una condición: que en cada fila pese más el de la diagonal que todos los demás juntos. Si no, se puede alejar en lugar de acercarse:

```python
from algoritmos.variantes import resolver_por_vueltas

print(resolver_por_vueltas([[2, 1], [1, 3]], [7, 11], 10))
resolver_por_vueltas([[1, 3], [2, 1]], [11, 7], 10)
```

```salida
[2.0000001488435455, 2.999999950385485]
[90699266.0, -181398525.0]
```

Son los mismos dos tickets, en otro orden. No avisa, así que después de usarla hay que probar la respuesta en las filas.

### Cuál usar

| Si… | Usa |
|---|---|
| Quieres la respuesta exacta, o saber por qué no la hay | `resolver` |
| Sabes que hay una y solo una | `resolver_hacia_atras` |
| Es enorme, casi todo son ceros y en cada fila manda la diagonal | `resolver_por_vueltas` |
| Los datos son medidas, y sobran condiciones | `mejor_solucion`, el arreglo de «Llevar al límite» |
| Solo quieres saber cuántas hay | `cuantas_soluciones`, la de «Cambiar» |
| Es para un programa de verdad | `np.linalg.solve`. Es lo que sigue, «En la práctica» |

## En la práctica

NumPy tiene dos: una para cuando hay solución, y otra para cuando hay que buscar la mejor.

### Lo que se usa

```python
import numpy as np

print(np.linalg.solve([[2, 1], [1, 3]], [7, 11]))
mejor = np.linalg.lstsq([[1, 1], [1, -1], [2, 1]], [5, 1, 8.1])
print(mejor[0].round(2))
```

```salida
[2. 3.]
[3.03 2.01]
```

```python-nuevo
`np.linalg.solve()`: Resuelve un sistema con tantas condiciones como números. Recibe la tabla y los totales.
`np.linalg.lstsq()`: La solución que menos falla, cuando sobran condiciones. Devuelve varias cosas, y la solución es la primera.
`.round()`: Redondea todos los números de un array.
```

### Qué hace distinto

`solve` es la primera variante, con decimales, y eligiendo en cada columna el número más grande. Es lo que viste en el determinante. Si tienes varios totales para la misma tabla, dáselos juntos, como columnas: los ceros se hacen una sola vez. Y si van llegando después, `lu_factor`, de `scipy.linalg`, guarda los que ya están hechos.

`lstsq` hace lo mismo que `mejor_solucion`, pero sin multiplicar las columnas entre sí. Al hacerlo, los números grandes se harían mucho más grandes, y se perderían cifras.

### Cuánto se gana

```ventaja
pregunta: Con 60 condiciones y 60 números, ¿cuánto más rápida será `np.linalg.solve`?
una: [float(x) for x in resolver(a, b)]
otra: np.linalg.solve(a, b).tolist()
margen: 0.000001
crece: condiciones
con: 3, 20, 60
hasta: 100
importa: import random
importa: import numpy as np
prepara: random.seed(1)
prepara: a = [[random.randint(-9, 9) for _ in range(n)] for _ in range(n)]
prepara: b = [random.randint(-9, 9) for _ in range(n)]
da: 500 a 20000
al crecer: se dispara
explicacion: Miles de veces. Como en las dos fichas anteriores, casi todo lo que cuesta la tuya son las fracciones.
```

### Qué límites quita

```destinos
resolver([[1, 1], [1, -1], [2, 1]], [5, 1, 8.1]) = ValueError → np.linalg.lstsq([[1, 1], [1, -1], [2, 1]], [5, 1, 8.1])[0].round(2).tolist() = [3.03, 2.01] | Desaparece | Busca el punto que menos falla, y lo encuentra siempre.
np.linalg.solve([[1, 1, 1]], [6]) = LinAlgError | Aparece | Solo admite tablas cuadradas. Tu función dice que hay infinitas soluciones, y esta, que la tabla no vale.
round(float(np.linalg.solve([[1 / (i + j + 1) for j in range(12)] for i in range(12)], [sum(1 / (i + j + 1) for j in range(12)) for i in range(12)])[7]), 1) == 1 = False | Aparece | La respuesta es doce unos, y en su lugar salen números como 0,3 o 1,8. Hay tablas en las que un redondeo mínimo cambia todo, y **no siempre avisa**.
```

La última es la tabla de Hilbert: 1, 1/2, 1/3… en la primera fila, 1/2, 1/3, 1/4… en la segunda. Si la escribes con `Fraction(1, i + j + 1)`, `resolver` da los doce unos. Con estos decimales, tampoco acierta: el redondeo ya venía en los datos.

### Una costumbre: que el error diga qué ha pasado

`resolver` podría devolver `None` cuando no puede. Quien lo use tendría que acordarse de mirarlo, y si se olvida, el fallo saldrá en otra parte, lejos de donde empezó. O podría parar con un error cualquiera. Compara los dos mensajes:

```python
def precio(tabla, cosa):
    if cosa not in tabla:
        raise ValueError(f"no hay precio para {cosa!r}: solo para {', '.join(tabla)}")
    return tabla[cosa]

precios = {"café": 2, "tostada": 3}
try:
    precios["zumo"]
except KeyError as error:
    print("KeyError:", error)
try:
    precio(precios, "zumo")
except ValueError as error:
    print("ValueError:", error)
```

```salida
KeyError: 'zumo'
ValueError: no hay precio para 'zumo': solo para café, tostada
```

```python-nuevo
`except ValueError as error`: Recoge el error y le pone un nombre, para poder enseñarlo.
```

El primero es verdad, pero hay que saber qué se estaba haciendo. El segundo dice qué falló, con qué dato y qué había. Quien lea ese mensaje dentro de un mes serás tú.

### Cuándo escribir la tuya

Cuando la respuesta tenga que ser exacta: repartir dinero, ajustar una reacción, comprobar una demostración. Entonces, la tuya o la de SymPy, `Matrix(a).LUsolve(Matrix(b))`. Para lo demás, NumPy. Y si hay miles de números y casi todo son ceros, `scipy.sparse`, que no guarda los ceros.

## Resolver

Cuatro problemas, de menos a más, y al final una función con un fallo, para romperla. No hacen falta para seguir.

### La mezcla justa

Tienes leche con un 1 % de grasa y otra con un 4 %. Quieres 9 litros con un 2 %. Escribe `mezcla_justa`, que recibe los dos porcentajes, el que quieres y los litros, y devuelve cuántos litros hay que poner de cada una.

```problema
clase: Usarlo
casos: mezcla_justa(1, 4, 2, 9) = [6, 3]; mezcla_justa(0, 10, 5, 8) = [4, 4]; mezcla_justa(20, 60, 30, 12) = [9, 3]; mezcla_justa(3, 5, 3, 7) = [7, 0]
pista: Son dos condiciones. La primera, los litros, está bien: entre las dos suman los que quieres. La segunda es la de la grasa. ¿Cuánta grasa tiene que haber en total?
pista: En 9 litros con un 2 % hay 9 × 2 partes de grasa. Este código pone solo el 2.
```

```empieza
def mezcla_justa(una, otra, quiero, litros):
    a = [[1, 1], [una, otra]]
    b = [litros, quiero]
    return resolver(a, b)
```

```resuelto
def mezcla_justa(una, otra, quiero, litros):
    a = [[1, 1], [una, otra]]
    b = [litros, quiero * litros]
    return resolver(a, b)
```

Si pides más grasa de la que tiene la mejor de las dos, sale un número negativo. La cuenta está bien. Es la pregunta la que no tiene sentido, y eso no lo sabe el sistema.

### Dónde se cruzan

Una compañía de móvil cobra 10 € fijos y 2 € por giga. Otra, 4 € fijos y 3 € por giga. ¿Con cuántos gigas cuestan lo mismo? Cada tarifa es una recta: lo que sube y lo que cuesta al empezar.

Escribe `donde_se_cruzan`, que recibe dos rectas así, `[2, 10]` y `[3, 4]`, y devuelve los gigas y el precio. Si no se cruzan en un único punto, devuelve `None`. Aquí no es un fallo que esconder: «nunca cuestan lo mismo» también es una respuesta.

```problema
clase: Usarlo
casos: donde_se_cruzan([2, 10], [3, 4]) = [6, 22]; donde_se_cruzan([1, 0], [-1, 4]) = [2, 2]; donde_se_cruzan([0, 3], [1, 1]) = [2, 3]; donde_se_cruzan([1, 0], [1, 5]) = None; donde_se_cruzan([1, 1], [1, 1]) = None
pista: Precio = 2 × gigas + 10. Pásalo a una fila: 2 × gigas − precio = −10. En este código falta un signo.
pista: Y cuando las rectas son paralelas `resolver` da un `ValueError`. Recógelo con `try` y `except`, y devuelve `None`.
```

```empieza
def donde_se_cruzan(una, otra):
    a = [[una[0], -1], [otra[0], -1]]
    b = [una[1], otra[1]]
    return resolver(a, b)
```

```resuelto
def donde_se_cruzan(una, otra):
    a = [[una[0], -1], [otra[0], -1]]
    b = [-una[1], -otra[1]]
    try:
        return resolver(a, b)
    except ValueError:
        return None
```

Hasta 6 gigas conviene la segunda, y a partir de ahí, la primera.

### Si supieras uno

Con los dos tickets que sirven de la ficha anterior faltaba un dato. Alguien se acuerda: el zumo costaba 4 €. Escribe `sabiendo`, que recibe la tabla, los totales, qué columna se conoce y cuánto vale, y devuelve todos.

```problema
clase: Darle la vuelta
casos: sabiendo([[1, 1, 2], [1, 2, 1]], [13, 12], 2, 4) = [2, 3, 4]; sabiendo([[1, 1]], [10], 0, 3) = [3, 7]; sabiendo([[1, 1]], [10], 1, 3) = [7, 3]; sabiendo([[1, 1, 2], [1, 2, 1]], [13, 12], 0, 2) = [2, 3, 4]; sabiendo([[1, -1, 0], [0, 1, -1]], [0, 0], 1, 5) = [5, 5, 5]
pista: No hace falta cambiar la tabla. «El zumo vale 4» también es un ticket: uno con un solo zumo. Este código lo añade, pero siempre pide lo mismo.
pista: La fila nueva es toda ceros, menos un 1 en la columna que se conoce, `cual`.
```

```empieza
def sabiendo(a, b, cual, vale):
    fila = [0] * len(a[0])
    fila[0] = 1
    return resolver(a + [fila], b + [vale])
```

```resuelto
def sabiendo(a, b, cual, vale):
    fila = [0] * len(a[0])
    fila[cual] = 1
    return resolver(a + [fila], b + [vale])
```

Lo que sabes y lo que buscas se escriben igual, y por eso da lo mismo por dónde se empiece. Si añades algo que no aporta nada nuevo, `resolver` lo dirá: siguen faltando datos.

### Una barra que se calienta

Una barra de metal tiene las dos puntas a una temperatura fija. En cada punto de en medio, la temperatura es la media de sus dos vecinos, más la mitad de lo que le den con un mechero. Escribe `barra_caliente`, que recibe las temperaturas de las puntas y la lista con el calor de cada punto, que tiene uno por lo menos, y devuelve la temperatura de cada uno.

Puesto en una fila: dos veces el punto, menos el de la izquierda, menos el de la derecha, es su calor.

```problema
clase: Combinarlo
casos: barra_caliente(0, 100, [0, 0, 0]) = [25, 50, 75]; barra_caliente(0, 0, [0, 8, 0]) = [4, 8, 4]; barra_caliente(20, 80, [0]) = [50]; barra_caliente(0, 0, [2, 2, 2]) = [3, 4, 3]; barra_caliente(10, 10, [0, 0, 0, 0]) = [10, 10, 10, 10]
pista: Las filas están bien. Pero este código no usa `izquierda` ni `derecha`: es como si las puntas estuvieran a 0. ¿A qué puntos les afectan?
pista: Al primero y al último. Su vecino es la punta, que ya se sabe cuánto vale, y va con los totales: súmala a `b[0]` y a `b[-1]`.
```

```empieza
def barra_caliente(izquierda, derecha, calor):
    n = len(calor)
    a = [[0] * n for _ in range(n)]
    for i in range(n):
        a[i][i] = 2
        if i > 0:
            a[i][i - 1] = -1
        if i < n - 1:
            a[i][i + 1] = -1
    b = list(calor)
    return resolver(a, b)
```

```resuelto
def barra_caliente(izquierda, derecha, calor):
    n = len(calor)
    a = [[0] * n for _ in range(n)]
    for i in range(n):
        a[i][i] = 2
        if i > 0:
            a[i][i - 1] = -1
        if i < n - 1:
            a[i][i + 1] = -1
    b = list(calor)
    b[0] += izquierda
    b[-1] += derecha
    return resolver(a, b)
```

Sin mechero, la temperatura va de una punta a otra en línea recta. Una pieza de un motor se calcula así, con cientos de miles de puntos y sus vecinos. En cada fila hay menos de diez números, y todo lo demás son ceros. Y no vale `resolver_por_vueltas` tal como está: aquí la diagonal pesa igual que los demás juntos, no más, y se acercaría muy despacio.

### Una comprobación de menos

Quien escribió esta versión pensó que bastaba con contar: si hay tantas filas que dicen algo como números que buscar, hay solución. En los tres casos de abajo acierta.

```rompe
casos: resolver([[2, 1], [1, 3]], [7, 11]) = [2, 3]; resolver([[1, 1], [1, -1], [2, 1]], [5, 1, 8]) = [3, 2]; resolver([[1, 1, 1], [0, 1, 2], [0, 0, 1]], [6, 8, 3]) = [1, 2, 3]
rompe: [[1, 2], [2, 4]], [3, 7]
vale: len(a) == len(b) and len(a) > 0 and all(len(f) == len(a[0]) for f in a) | Tiene que haber un total por cada fila, y todas las filas tienen que medir lo mismo.
pista: ¿Qué comprobación le falta? Busca unos datos en los que esa sea la única que se queja.
pista: Es la que busca tickets que se llevan la contraria. ¿Cómo tienen que ser dos tickets para que uno de los dos mienta?
```

```rota
def resolver(a, b):
    ampliada = [fila + [x] for fila, x in zip(a, b, strict=True)]
    reducida, rango = escalonar(ampliada)
    if rango < len(a[0]):
        raise ValueError("hay infinitas soluciones")
    return [fila[-1] for fila in reducida[:rango]]
```

Cuenta también la fila imposible, porque algo tiene: un número al final. Devuelve `[0, 1]`, que no cumple ninguna de las dos condiciones.

Es fácil de descubrir: basta con probar la respuesta en los tickets. Resolver un sistema cuesta. **Comprobar la solución, casi nada**, y por eso no hay excusa para no hacerlo.
