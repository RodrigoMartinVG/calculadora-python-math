# Producto de matrices
funcion: producto
entradas: a = [[2, 1], [1, 3]], b = [[3, 4], [5, 2]]
columnas: fila, nueva
resumen: Combina dos tablas cruzando las filas de una con las columnas de la otra.
aprendes: a armar un algoritmo con otros que ya funcionan, y a mirar las medidas antes de empezar.
siguiente: Hasta aquí cada tabla se usaba una vez. Ahora saldrá una nueva de la anterior, y otra de esa, sin parar.

## A mano

Ana y Luis van a comprar pan y leche. Hay dos tiendas. ¿Cuánto gastaría cada uno **en cada tienda**?

| | Pan | Leche |
|---|---|---|
| Ana | 2 | 1 |
| Luis | 1 | 3 |

| | Tienda A | Tienda B |
|---|---|---|
| Pan | 3 | 4 |
| Leche | 5 | 2 |

La forma torpe es hacer un tique por persona y tienda, buscando cada precio. Aquí son cuatro. Con 10 personas y 10 tiendas serían 100, y cada uno parece un problema distinto.

**Pero todos son la misma cuenta.** Ana en la tienda A: 2 panes a 3 y 1 leche a 5 son 11. Es el producto escalar de **su fila** por **la columna de esa tienda**. Y los tiques se guardan en otra tabla:

| | Tienda A | Tienda B |
|---|---|---|
| Ana | 11 | 10 |
| Luis | ? | ? |

Eso es **multiplicar matrices**. No ahorra multiplicaciones: convierte muchos problemas en uno solo, que se repite.

**Ahora tú**, en papel, la fila de Luis. ¿En qué tienda le sale mejor?

```respuesta
En la tienda A, 1 × 3 + 3 × 5 = **18**. En la B, 1 × 4 + 3 × 2 = **10**. Le sale mejor la B, porque compra sobre todo leche.
```

```datos
producto([[2, 1], [1, 3]], [[3, 4], [5, 2]])[0][0] = 11
producto([[2, 1], [1, 3]], [[3, 4], [5, 2]])[1] == [18, 10] = True
```

## Predecir

Este algoritmo no empieza de cero. Usa dos que ya conoces: `transpuesta`, para tener a mano las columnas, y `producto_escalar`, para cada casilla.

```partes
2: Tener a mano las columnas de la segunda tabla
3: Empezar con una tabla vacía
4-5: Por cada persona, preparar una fila
6-7: Un tique por tienda
8: Guardar la fila
9: Entregar la tabla
```

```predecir
pregunta: Una matriz de 3 filas y 2 columnas se multiplica por otra de 2 filas y 4 columnas. ¿Cuántas veces se ejecuta la línea 7?
respuesta: 12
comprobar: veces 7 producto([[1, 2], [3, 4], [5, 6]], [[1, 2, 3, 4], [5, 6, 7, 8]])
si 24: Esas son las multiplicaciones. La línea 7 hace dos cada vez, dentro de `producto_escalar`.
si 6: Esas son las casillas de la primera. ¿Cuántas tiene el resultado?
pista: La línea 7 hace una casilla del resultado. Hay una fila por persona, y una columna por tienda.
explicacion: Una por casilla del resultado, que tiene 3 filas y 4 columnas. El 2, que es igual en las dos matrices, desaparece.
```

```repaso
pregunta: ¿Cuántas casillas tiene `producto({a}, {b})`?
comprobar: veces 7 producto({a}, {b})
con: [[1, 2], [3, 4]], [[1, 0, 2], [0, 1, 3]]; [[1, 2, 3]], [[4], [5], [6]]; [[1], [2], [3]], [[4, 5, 6]]; [[1, 2], [3, 4], [5, 6]], [[7], [8]]; [[2, 0], [0, 2]], [[1, 2], [3, 4]]; [[1], [2]], [[3, 4, 5, 6, 7]]
pista: Cuenta las filas de la primera y las columnas de la segunda.
explicacion: Una por cada fila de la primera con cada columna de la segunda. El otro número, que tiene que ser igual en las dos, desaparece.
```

## Ejecutar

La matriz `b` está arriba, y `a`, a la izquierda. Así, cada casilla del resultado queda en el cruce de su fila y su columna. Cuando te pregunte, toca una fila de `a` y una columna de `b`.

```frases
2: Se guardan aparte las columnas de b, para recorrerlas como si fueran filas.
3: Se prepara una lista vacía. Aquí irán las filas del resultado.
4 si veces[4] == 1: Se empieza por la fila 0 de a: {a[0]}.
4 si veces[4] > len(a): No quedan filas en a: el bucle termina.
4: Se pasa a la fila {veces[4] - 1} de a: {a[veces[4] - 1]}.
5: Se prepara la fila {len(resultado)} del resultado, todavía vacía.
6 si len(nueva) == len(columnas): No quedan columnas: la fila está completa.
6 si not nueva: Se empieza por la columna 0 de b: {columnas[0]}.
6: Se pasa a la columna {len(nueva)} de b: {columnas[len(nueva)]}.
7 si len(columna) < len(fila): La fila {fila} es más larga que la columna {columna}: aquí falla.
7: {" + ".join(f"{x} × {y}" for x, y in zip(fila, columna))} = {sum(x * y for x, y in zip(fila, columna))}. Es la casilla ({len(resultado)}, {len(nueva)}).
8: La fila {nueva} se añade al resultado.
9: El resultado está completo.
fin si len(a) == len(a[0]) == len(b) == len(b[0]) == 2 and min(map(min, a + b)) > 0: Devuelve 2 filas de 2. Ana gastaría {resultado[0][0]} o {resultado[0][1]}, y Luis, {resultado[1][0]} o {resultado[1][1]}.
```

```pregunta
7 si veces[7] in (2, 3): ¿Qué fila de a y qué columna de b forman la casilla ({len(resultado)}, {len(nueva)}) del resultado?
opciones: {[f"fila {f}, columna {c}" for f in range(len(a)) for c in range(len(columnas))]}
respuesta: {f"fila {len(resultado)}, columna {len(nueva)}"}
comprobar: {[f"fila {f}, columna {c}" for f in range(len(a)) for c in range(len(b[0])) if fila == a[f] and columna == [r[c] for r in b]][0]}
acierto: La {dicha}: {" + ".join(f"{x} × {y}" for x, y in zip(fila, columna))} = {sum(x * y for x, y in zip(fila, columna))}.
fallo: Con la {dicha} sale otra casilla: la ({dicha[5]}, {dicha[-1]}).
```

## Entender

**Qué dice cada casilla.** La casilla de la fila `i` y la columna `j` combina la fila `i` de `a` con la columna `j` de `b`. Nada más influye en ella. Lo que gasta Ana en la tienda A no depende de Luis ni de la tienda B.

**Por qué las medidas tienen que encajar.** El producto escalar empareja números uno a uno. Las filas de `a` necesitan tantos números como tienen las columnas de `b`. En la compra es evidente: si la lista tiene dos productos, hacen falta dos precios.

**Por qué el orden importa.** `producto(a, b)` cruza las filas de `a` con las columnas de `b`. Si cambias el orden, se cruzan otras filas con otras columnas, y sale otra cosa. A veces ni siquiera se puede. Con los números, 3 × 5 y 5 × 3 dan lo mismo; con las matrices, casi nunca.

**Cuánto cuesta.** Un producto escalar por casilla. Con dos matrices de 100 por 100 son 10 000 casillas, y cada una pide 100 multiplicaciones: un millón en total. Con el doble de filas y de columnas, ocho veces más.

```datos
100 * 100 = 10000
```

```lineas
1: Define la función `producto`, que recibe dos matrices.
2: Transpone `b`, para que cada columna sea una lista y se pueda recorrer.
3: Prepara una lista vacía para las filas del resultado.
4: Recorre las filas de `a`.
5: Cada una va a dar una fila del resultado. Empieza vacía.
6: Recorre las columnas de `b`.
7: Combina esa fila con esa columna, y añade el número a la fila del resultado.
8: Añade la fila completa al resultado.
9: Devuelve la matriz.
```

```python-nuevo
Usar una función dentro de otra: Se llama por su nombre, como desde fuera. Así, un problema grande se resuelve con piezas que ya funcionan.
```

## Cambiar

Multiplica una matriz por **un solo vector**: es el caso de una única tienda. El resultado es una lista, con un número por cada fila de `a`. Puedes usar `producto_escalar`.

```cambiar
funcion: aplicar
pista: Lo que se añade no es la fila entera, sino el resultado de combinarla con `v`.
casos: aplicar([[2, 1], [1, 3]], [3, 5]) = [11, 18]; aplicar([[1, 0], [0, 1]], [7, 8]) = [7, 8]; aplicar([[0, -1], [1, 0]], [4, 2]) = [-2, 4]; aplicar([[1, 1, 1]], [2, 3, 4]) = [9]
```

```inicio
def aplicar(a, v):
    resultado = []
    for fila in a:
        resultado.append(fila)
    return resultado
```

```solucion
def aplicar(a, v):
    resultado = []
    for fila in a:
        resultado.append(producto_escalar(fila, v))
    return resultado
```

Mira el tercer caso: la flecha `[4, 2]` se convirtió en `[-2, 4]`. Es la misma, girada un cuarto de vuelta. Una matriz no solo guarda precios: también puede guardar un giro.

## Llevar al límite

Hay dos cosas que mirar antes de multiplicar: si las medidas encajan, y cuánto trabajo va a salir.

```limite
producto([[1, 1], [0, 1]], [[1, 0], [1, 1]]) = [[2, 1], [1, 1]] | Correcto. Guárdalo para compararlo con el siguiente.
producto([[1, 0], [1, 1]], [[1, 1], [0, 1]]) = [[1, 1], [1, 2]] | Correcto. Son las mismas dos matrices al revés, y el resultado es otro.
producto([[1], [2]], [[3, 4], [5, 6]]) = [[3, 4], [6, 8]] | Falla sin avisar. Es de 2 por 1 y de 2 por 2: no encajan, y la segunda fila de `b` se ignora. En otros casos sí hay un error, pero salta dentro de `producto_escalar`, lejos de la causa.
producto(producto([[1]] * 800, [[1] * 800]), [[1]] * 800) = LIMITE | La página se detiene antes. Son tres matrices muy estrechas. Las dos primeras dan una de 800 por 800, y el resultado solo tiene 800 números.
```

```arreglo
caso: producto([[1], [2]], [[3, 4], [5, 6]])
pista: ¿Qué dos números tienen que ser iguales para que se puedan multiplicar? Los sabes antes de empezar.
idea: Se comparan las columnas de `a` con las filas de `b`. Si no coinciden, se niega. Y el mensaje dice las dos medidas, que es lo primero que va a necesitar quien lo lea.
prueba: producto_con_medidas([[1], [2]], [[3, 4], [5, 6]]) = ValueError; producto_con_medidas([[1, 2]], [[3, 4]]) = ValueError; producto_con_medidas([[1, 2]], [[3], [4]]) = [[11]]; producto_con_medidas([[2, 1], [1, 3]], [[3, 4], [5, 2]]) = [[11, 10], [18, 10]]
```

```arreglado
producto_con_medidas
```

```python-nuevo
`f"…"`: Un texto con huecos. Lo que va entre llaves se calcula y se pone en su sitio: `f"hay {2 + 3}"` es `"hay 5"`.
```

```arreglo
caso: producto(producto([[1]] * 800, [[1] * 800]), [[1]] * 800)
pista: Hay tres matrices y dos productos. ¿Qué pasa si haces primero el de la derecha?
idea: El código no se toca: se mueven los paréntesis. La segunda y la tercera dan una sola casilla, y multiplicar por ella es fácil. Al multiplicar matrices no se puede cambiar el orden, pero sí por cuál se empieza: el resultado es el mismo.
prueba: producto([[1]] * 800, producto([[1] * 800], [[1]] * 800))[799] = [800]; len(producto([[1]] * 800, producto([[1] * 800], [[1]] * 800))) = 800
```

Empezando por la izquierda son 1 280 000 multiplicaciones. Por la derecha, 1600.

```datos
800 * 1 * 800 + 800 * 800 * 1 = 1280000
1 * 800 * 1 + 800 * 1 * 1 = 1600
```

**Ya sabes** armar un algoritmo con otros. Este lo vas a usar en el problema de cierre de la etapa, y vuelve en la potencia de matrices (etapa 9).

**Hoy** hay una matriz detrás de cada cosa que gira en una pantalla. Si en una página web pides girar algo un cuarto de vuelta, con `rotate(90deg)`, el navegador lo guarda como `matrix(0, 1, -1, 0, 0, 0)`. Los cuatro primeros números son la matriz que giró la flecha en el reto, leída por columnas. En la pantalla gira hacia el otro lado, porque ahí el segundo número se cuenta hacia abajo. Y las tarjetas gráficas están hechas para multiplicar por matrices muchos puntos a la vez.

## Variantes

La oficial está hecha de piezas. Compárala con la misma cuenta sin piezas, y con otra que mira las tablas por filas enteras.

### Los tres bucles a la vista

Así sale en los libros. No llama a nadie: la fila, la columna y la suma están en el mismo sitio.

```variante
funcion: producto_con_tres_bucles
tipo: Escrita de otra forma
mide: productos escalares = 7; multiplicaciones = 8
datos: [[2, 1], [1, 3]], [[3, 4], [5, 2]]; [[1, 2, 3]], [[4], [5], [6]]
iguales: len(a[0]) == len(b)
```

```predecir
pregunta: Con dos matrices de 3 por 3, ¿cuántas veces se ejecuta la línea que multiplica?
respuesta: 27
comprobar: veces 8 producto_con_tres_bucles([[1, 2, 3], [4, 5, 6], [7, 8, 9]], [[1, 2, 3], [4, 5, 6], [7, 8, 9]])
si 9: Esas son las casillas del resultado. Cada una necesita varias multiplicaciones.
pista: Son tres bucles, uno dentro de otro, y cada uno da 3 vueltas.
explicacion: 3 × 3 × 3. Con 6 por 6 serían 216, ocho veces más. La oficial multiplica las mismas veces, pero el tercer bucle está dentro de `producto_escalar`, y no se ve.
```

En la tabla, cada producto escalar de la oficial esconde varias multiplicaciones: el trabajo es el mismo. Gana en que se ve lo que cuesta. Pierde en que hay que leer tres índices a la vez, y es muy fácil cruzarlos. Con piezas, cada una se puede probar por su cuenta.

### Mezclar filas enteras

La fila de Ana se puede sacar de otra manera. Compra 2 panes: son 2 veces la fila de precios del pan, en todas las tiendas a la vez. Más 1 vez la fila de la leche. Y ya está su fila completa.

```variante
funcion: producto_por_filas
tipo: Otra idea
mide: productos escalares = 7; multiplicaciones = 8
datos: [[2, 1], [1, 3]], [[3, 4], [5, 2]]; [[0, 2], [3, 0]], [[1, 1], [1, 1]]
iguales: len(a[0]) == len(b)
```

```predecir
pregunta: Si `a` vale `[[0, 2], [3, 0]]` y `b` tiene 2 filas y 2 columnas, ¿cuántas veces multiplica?
respuesta: 4
comprobar: veces 8 producto_por_filas([[0, 2], [3, 0]], [[1, 1], [1, 1]])
si 8: Esas son las que hace la oficial. Mira qué pregunta la línea 6.
si 2: Son dos filas de `b`, pero cada una tiene dos números.
pista: Con un 0 no se compra nada, y esa fila de precios no hace falta ni mirarla.
explicacion: Los dos ceros se saltan. Quedan dos números, y cada uno multiplica una fila de dos. La oficial multiplica 8 veces, también por 0.
```

La oficial hace 4 productos escalares, y cada uno son 2 multiplicaciones: 8. Con una tabla llena, esta también hace 8, y no ahorra nada. Pero muchas tablas de verdad están casi vacías: en una red de mil personas, cada una conoce a unas pocas, y lo demás son ceros.

### Cuál usar

| Si… | Usa |
|---|---|
| Quieres entender qué dice cada casilla | `producto` |
| Quieres ver cuánto trabajo es | `producto_con_tres_bucles` |
| La primera tabla está casi llena de ceros | `producto_por_filas` |
| Las tablas llegan de fuera, y pueden no encajar | `producto_con_medidas`, el arreglo de «Llevar al límite» |
| Es para un programa tuyo | `A @ B`, de `numpy`. Es lo que sigue, «En la práctica» |

## En la práctica

Hay programas dedicados solo a hacer esta cuenta deprisa.

### Lo que se usa

El mismo `@` de los vectores, de [numpy](libreria/numpy), ahora con dos tablas:

```python
import numpy as np

A = np.array([[2, 1], [1, 3]])
B = np.array([[3, 4], [5, 2]])
A @ B
```

```salida
array([[11, 10],
       [18, 10]])
```

Si son varias matrices seguidas, `multi_dot` mira las medidas y pone él los paréntesis donde menos trabajo dan:

```python
import numpy as np

columna = np.ones((800, 1))
fila = np.ones((1, 800))
np.linalg.multi_dot([columna, fila, columna]).shape
```

```salida
(800, 1)
```

```python-nuevo
`np.linalg.multi_dot()`: Multiplica todas las matrices de una lista, en el orden que menos cuesta.
`.shape`: Las medidas de un array: `(800, 1)` son 800 filas y 1 columna. No lleva paréntesis detrás.
```

`np.ones((800, 1))` es una tabla de unos, con esas medidas.

### Qué hace distinto

Hace las mismas multiplicaciones, pero no vuelve a Python hasta que termina. Con dos tablas de 100 por 100 es un millón de cuentas seguidas en un programa ya preparado para eso. La tuya pasa por Python en cada una.

### Cuánto se gana

```ventaja
pregunta: Con dos tablas de 100 por 100, ¿cuánto más rápido será `@`?
una: producto(a, a)
otra: A @ A
crece: filas
con: 2, 10, 30, 100
hasta: 150
importa: import numpy as np
importa: import random
prepara: a = [[random.randrange(100) for _ in range(n)] for _ in range(n)]
prepara: A = np.array(a)
da: 20 a 500
al crecer: se detiene
explicacion: Decenas de veces, y desde muy pronto. Después ya no crece: los dos hacen un millón de multiplicaciones, y en cada una la tuya tarda unas cuantas veces más, siempre las mismas. Con 2 por 2 están casi igual.
```

### Qué límites quita

```destinos
producto([[1], [2]], [[3, 4], [5, 6]]) = [[3, 4], [6, 8]] → np.array([[1], [2]]) @ np.array([[3, 4], [5, 6]]) = ValueError | Avisa | Compara las medidas antes de empezar, como el arreglo, y en el mensaje dice las dos que no coinciden.
producto(producto([[1]] * 800, [[1] * 800]), [[1]] * 800) = LIMITE → np.linalg.multi_dot([np.ones((800, 1)), np.ones((1, 800)), np.ones((800, 1))]).shape = (800, 1) | Desaparece | Elige por cuál empezar. Con `@` a secas se va de izquierda a derecha, y los paréntesis los pones tú.
(np.array([[2, 1], [1, 3]]) * np.array([[3, 4], [5, 2]])).tolist() = [[6, 4], [5, 6]] | Aparece | Con `*` en lugar de `@` multiplica cada casilla por la de su mismo lugar. No es un error: es otra cuenta, y sale del mismo tamaño. Es muy fácil confundirse.
```

### Una costumbre: escribir las medidas al lado

Con una sola matriz se sabe qué es cada fila. Con cuatro, ya no. Quien trabaja con ellas apunta al lado qué hay en cada dirección:

```python
import numpy as np

compras = np.array([[2, 1, 0], [1, 3, 2]])  # 2 personas, 3 productos
precios = np.array([[3, 4], [5, 2], [1, 6]])  # 3 productos, 2 tiendas
gastos = compras @ precios  # 2 personas, 2 tiendas

assert gastos.shape == (2, 2)
gastos
```

```salida
array([[11, 10],
       [20, 22]])
```

Lo de en medio, «3 productos» y «3 productos», tiene que ser lo mismo, y desaparece. Si no coincide en las palabras, está mal aunque coincidan los números: multiplicar 3 productos por 3 tiendas no da error, y no significa nada.

```python-nuevo
`#`: Lo que va detrás, hasta el final de la línea, es una nota para quien lee. Python no lo ejecuta.
```

### Cuándo escribir la tuya

Casi nunca. Solo si no puedes usar `numpy`, o si tus números son enteros enormes, que en un array no caben. Haberla escrito sirve para lo que `numpy` no hace por ti: saber qué significa cada casilla y si esa multiplicación tiene sentido.

## Resolver

Cuatro problemas, de menos a más, y al final una función con un fallo, para romperla. No hacen falta para seguir.

### Los ingredientes del pedido

Una mesa pide 3 pizzas y 2 ensaladas. Una pizza lleva 2 tomates y 1 queso; una ensalada, 1 tomate y 4 aceitunas. Las recetas son una tabla: una fila por plato y una columna por ingrediente. Escribe `ingredientes`, que recibe el pedido, que es una lista, y las recetas, y devuelve una lista con cuánto hace falta de cada ingrediente.

```problema
clase: Usarlo
casos: ingredientes([3, 2], [[2, 1, 0], [1, 0, 4]]) = [8, 3, 8]; ingredientes([1], [[5, 6]]) = [5, 6]; ingredientes([0, 1], [[2, 3], [4, 5]]) = [4, 5]; ingredientes([2, 2], [[1], [10]]) = [22]
pista: El pedido va por platos, y las recetas también tienen una fila por plato. ¿Quién va delante para que encajen?
pista: Un pedido es una tabla de una sola fila: `[pedido]`. El resultado también es una tabla de una fila, y hay que sacarla.
```

```empieza
def ingredientes(pedido, recetas):
    return pedido
```

```resuelto
def ingredientes(pedido, recetas):
    return producto([pedido], recetas)[0]
```

Mirar las medidas resuelve el problema casi solo. Es 1 mesa por 2 platos, y 2 platos por 3 ingredientes: queda 1 mesa por 3 ingredientes. Con más mesas, más filas, y el mismo código.

### Girar una figura

Una figura es una tabla de puntos, con un punto por fila: cuánto está a la derecha y cuánto hacia arriba. Escribe `girar_figura`, que recibe los puntos y devuelve la figura girada un cuarto de vuelta hacia la izquierda. El punto `[4, 2]` pasa a `[-2, 4]`.

```problema
clase: Usarlo
casos: girar_figura([[4, 2], [1, 0]]) = [[-2, 4], [0, 1]]; girar_figura([[0, 0]]) = [[0, 0]]; girar_figura([[1, 2], [3, 4], [5, 6]]) = [[-2, 1], [-4, 3], [-6, 5]]; girar_figura([[0, -3]]) = [[3, 0]]
pista: Lo que estaba a la derecha pasa a estar arriba. Lo que estaba arriba pasa a la izquierda, con el signo cambiado.
pista: Aquí los puntos van delante, uno por fila. La primera columna de la matriz dice qué hay ahora a la derecha: 0 veces lo de antes, y −1 vez lo de arriba.
```

```empieza
def girar_figura(puntos):
    return producto(puntos, [[1, 0], [0, 1]])
```

```resuelto
def girar_figura(puntos):
    return producto(puntos, [[0, 1], [-1, 0]])
```

Una sola multiplicación mueve todos los puntos, sean tres o tres millones. Y dos giros seguidos se pueden juntar en una matriz antes de tocar la figura. Por eso los juegos en 3D trabajan así.

### La que no cambia nada

Multiplicar un número por 1 lo deja igual. ¿Hay una matriz que haga lo mismo? Escribe `identidad`, que recibe un número `n` y devuelve la matriz de `n` por `n` que, al multiplicarla por cualquier otra, no la cambia.

```problema
clase: Darle la vuelta
casos: identidad(2) = [[1, 0], [0, 1]]; identidad(1) = [[1]]; identidad(4) = [[1, 0, 0, 0], [0, 1, 0, 0], [0, 0, 1, 0], [0, 0, 0, 1]]; identidad(3) = [[1, 0, 0], [0, 1, 0], [0, 0, 1]]
pista: En la compra, ¿qué tendría que pedir cada persona para que su fila fuera igual que una fila de precios?
pista: Uno de un solo producto y nada de los demás. La persona 0 pide solo el producto 0. La persona 1, solo el producto 1. Son ceros, con un 1 en la diagonal.
```

```empieza
def identidad(n):
    nueva = []
    for i in range(n):
        fila = [0] * n
        nueva.append(fila)
    return nueva
```

```resuelto
def identidad(n):
    nueva = []
    for i in range(n):
        fila = [0] * n
        fila[i] = 1
        nueva.append(fila)
    return nueva
```

Se llama matriz **identidad**, y es el 1 de las matrices. Hace falta para empezar una cuenta que va multiplicando, igual que la potencia rápida empezaba con `total = 1`.

### Por dónde empezar

Con tres matrices, los paréntesis no cambian el resultado y sí el trabajo. Escribe `menos_productos`, que recibe las medidas de las tres, cada una como `[filas, columnas]`, y devuelve cuántas multiplicaciones hacen falta empezando por donde más conviene.

```problema
clase: Combinarlo
casos: menos_productos([800, 1], [1, 800], [800, 1]) = 1600; menos_productos([2, 3], [3, 4], [4, 5]) = 64; menos_productos([5, 2], [2, 10], [10, 2]) = 60; menos_productos([10, 20], [20, 5], [5, 30]) = 2500; menos_productos([1, 1], [1, 1], [1, 1]) = 2
pista: Para multiplicar una de 2 por 3 con otra de 3 por 4 hacen falta 2 × 3 × 4 multiplicaciones. ¿Y qué medidas tiene lo que sale?
pista: Haz las dos cuentas enteras, empezando por la izquierda y empezando por la derecha, y devuelve la menor.
```

```empieza
def menos_productos(a, b, c):
    izquierda = a[0] * b[0] * b[1] + a[0] * c[0] * c[1]
    return izquierda
```

```resuelto
def menos_productos(a, b, c):
    izquierda = a[0] * b[0] * b[1] + a[0] * c[0] * c[1]
    derecha = b[0] * c[0] * c[1] + a[0] * b[0] * c[1]
    if derecha < izquierda:
        return derecha
    return izquierda
```

No has multiplicado ninguna matriz: con las medidas basta para saber el trabajo. Es lo que hace `multi_dot` antes de empezar. Pensar un momento qué orden conviene cuesta dos cuentas, y aquí ahorra más de un millón.

### El orden de los factores

Con números, 3 × 5 y 5 × 3 dan lo mismo. Quien escribió esta función cambió el orden de las dos matrices sin darse cuenta, y en los tres casos de abajo acierta.

```rompe
casos: producto([[1, 0], [0, 1]], [[5, 6], [7, 8]]) = [[5, 6], [7, 8]]; producto([[2, 0], [0, 3]], [[4, 0], [0, 5]]) = [[8, 0], [0, 15]]; producto([[1, 1], [1, 0]], [[1, 1], [1, 0]]) = [[2, 1], [1, 1]]
vale: len(a[0]) == len(b) | La primera tiene que tener tantas columnas como filas tiene la segunda.
rompe: [[1, 2], [3, 4]], [[0, 1], [1, 0]]
pista: En el primer caso, una de las dos no cambia nada. En el segundo, fuera de la diagonal todo son ceros. En el tercero son iguales.
pista: Prueba con dos matrices distintas, de 2 por 2, y sin tantos ceros.
```

```rota
def producto(a, b):
    columnas = transpuesta(a)
    resultado = []
    for fila in b:
        nueva = []
        for columna in columnas:
            nueva.append(producto_escalar(fila, columna))
        resultado.append(nueva)
    return resultado
```

Casi cualquier par de matrices la rompe. Lo raro era acertar: los tres casos son de los pocos en los que el orden da igual.

Los números cómodos, como el 0, el 1 o dos datos iguales, facilitan la cuenta a mano. Pero también tapan los fallos. Al menos un caso tiene que llevar números cualesquiera.
