# Simplificación de expresiones
funcion: simplificar
entradas: formula = "1 * x + x * 1 + 0 * x + 3 * 1"
llamada: simplificar(leer_formula(formula))
resumen: Recibe una fórmula y devuelve otra que vale lo mismo, sin los ceros ni los unos que no hacen nada.
aprendes: a limpiar algo por dentro antes que por fuera, y a decir qué significa «más simple».

## A mano

Alguien ha copiado una receta tal como la escribió un programa:

- Harina: 1 × 200 gramos.
- Huevos: 0 × 3.
- Azúcar: 2 × 3 cucharadas.
- Leche: 100 + 0 mililitros.

Así no se cocina. La pasas a limpio: 200 gramos de harina, 6 cucharadas de azúcar y 100 mililitros de leche. Los huevos ni los apuntas. Sin darte cuenta has usado cuatro reglas:

1. **Dos números:** se hace la cuenta. De 2 × 3, 6.
2. **Por 0:** queda 0. Da igual lo que haya al otro lado.
3. **Por 1:** queda el otro lado.
4. **Más 0:** queda el otro lado.

Con letras valen las mismas. Mira `( 0 * x + 1 ) * y`. Desde fuera no hay nada que quitar: a un lado hay un paréntesis, y al otro, la y. Pero **por dentro**:

- `0 * x` es 0. Queda `( 0 + 1 ) * y`.
- `0 + 1` es 1. Queda `1 * y`.
- Y ahora sí: por 1, queda `y`.

Cada cosa que se quita deja ver otra. Por eso se empieza por dentro.

**Ahora tú.** ¿Qué queda de `( x + 0 * y ) * ( 3 + -2 )`? ¿Cuántas de las cuatro reglas has usado?

```respuesta
Queda **`x`**, y se usan **las cuatro**:

1. `0 * y` se queda en 0: por 0.
2. `x + 0` se queda en `x`: más 0.
3. `3 + -2` se queda en 1: dos números.
4. `x * 1` se queda en `x`: por 1.
```

```datos
str(simplificar(leer_formula("( 0 * x + 1 ) * y"))) == "y" = True
str(simplificar(leer_formula("( x + 0 * y ) * ( 3 + -2 )"))) == "x" = True
```

## Predecir

Recibe la fórmula ya leída. Primero se llama a sí misma con cada lado, y después mira lo que ha quedado.

```partes
2-3: Una parte suelta: no hay nada que quitar
4: Primero, lo de dentro
5-6: Si quedan dos números, la cuenta
7-8: Por 0: desaparece todo
9-13: Más 0, o por 1: queda el otro lado
14: Si no sobra nada, otra igual, con los lados ya limpios
```

```python-nuevo
`type()`: La clase de un objeto: con una suma, `Suma`.
`type(e)(a, b)`: Crea otro de la misma clase que `e`. Si `e` es una suma, es lo mismo que `Suma(a, b)`.
```

```predecir
pregunta: ¿Cuántas x quedan de `( 0 * x + 1 ) * ( x + 0 )`?
respuesta: 1
comprobar: da str(simplificar(leer_formula("( 0 * x + 1 ) * ( x + 0 )"))).count("x")
si 0: La primera desaparece. ¿Y la segunda? Está sumada con un 0, no multiplicada.
si 2: La primera está multiplicada por 0.
pista: Limpia cada paréntesis por su cuenta. ¿Qué queda a cada lado del `*`?
explicacion: Del primer paréntesis queda 1, y del segundo, x. Y 1 por x es x.
```

```predecir
pregunta: ¿Cuántas veces se ejecuta la línea 14 con `2 * x + 0 * y + 1 * z`?
respuesta: 2
comprobar: veces 14 simplificar(leer_formula("2 * x + 0 * y + 1 * z"))
si 5: Esos son todos los signos. A la línea 14 solo llegan los que no sobran.
si 3: ¿Seguro que el `+` de `0 * y` hace falta?
si 1: Falta uno. El `+` que queda también se vuelve a hacer.
pista: Escribe lo que va a quedar, y cuenta sus signos.
explicacion: Queda `2 * x + z`, que tiene dos signos. Aquí la línea 14 se ejecuta una vez por cada signo que se salva.
```

```repaso
pregunta: ¿Cuántos signos quedan de {formula}?
comprobar: da len([t for t in str(simplificar(leer_formula({formula}))).split() if t in ["+", "*"]])
con: "1 * x + 0"; "2 * 3 * x"; "x * 2 * 3"; "x + 0 * y + x"; "( x + 1 ) * ( x + 0 )"; "x * x + 1 * x * y"; "( x + 1 ) * ( y + 1 ) + 1 * x"
pista: Recuerda que se multiplica antes que se suma, y de izquierda a derecha. Limpia primero lo que se hace primero.
explicacion: Desaparece el signo de cada `+ 0`, de cada `* 1` y de cada `* 0`, y el de los dos números que se pueden juntar. Los demás se quedan.
```

## Ejecutar

Es la fórmula que salió al derivar `x * x + 3 * x`. El árbol se encoge desde abajo, según termina cada llamada. Va a quedar `x + x + 3`: juntar las dos x es cosa tuya, en «Cambiar».

```frases
2 si isinstance(e, Operacion): `{e}` tiene un signo. Antes de tocarlo hay que limpiar lo de dentro.
2: `{e}` es una parte suelta.
3: No se puede hacer más simple. La devuelve como está.
4: Limpia el lado izquierdo, y después el derecho.
5 si isinstance(a, int) and isinstance(b, int): De `{e}` quedan dos números: {a} y {b}.
5: De `{e}` quedan `{a}` y `{b}`. No son dos números.
6: Hace la cuenta: {a} {e.signo} {b}.
7 si isinstance(e, Producto) and 0 in (a, b): Se multiplica, y un lado es 0.
7 si isinstance(e, Producto): Se multiplica, pero ningún lado es 0.
7: Se suma. Aquí un 0 no lo borra todo.
8: Cero veces lo que sea es 0. El otro lado desaparece entero.
9 si isinstance(e, Suma): En una suma, lo que no hace nada es el 0.
9: En un producto, lo que no hace nada es el 1.
10 si a == nada: El lado izquierdo es {a}. Sobra.
10: El lado izquierdo no es {nada}. Ese se queda.
11: Queda solo el derecho: `{b}`.
12 si b == nada: El lado derecho es {b}. Sobra.
12: El derecho tampoco es {nada}.
13: Queda solo el izquierdo: `{a}`.
14: No sobra nada. Hace otra igual, con los dos lados limpios.
fin si str(valor) == str(e): Devuelve {valor}. No sobraba nada.
fin si isinstance(valor, Operacion): Devuelve {valor}. Vale lo mismo que `{e}`, y se lee de un vistazo.
fin si isinstance(valor, str): Devuelve '{valor}'. Solo hacía falta una letra.
fin: Devuelve {valor}. Al final solo era un número.
```

```pregunta
5 si (a in (0, 1) or b in (0, 1)) and not (isinstance(a, int) and isinstance(b, int)): Quedan `{a}` y `{b}`, con un `{e.signo}` en medio. ¿En qué se queda esto?
opciones: {["0", str(b if a in (0, 1) else a), str(type(e)(a, b))]}
respuesta: {str(simplificar(type(e)(a, b)))}
comprobar: {simplificar(leer_formula(e))}
acierto si dicha == "0": Sí. Cero veces lo que sea es 0.
acierto si dicha == str(type(e)(a, b)): Sí, ahí no sobra nada.
acierto: Sí. Ese número no cambiaba nada.
fallo si dicha == str(type(e)(a, b)) and isinstance(e, Producto) and 0 in (a, b): Se puede acortar. ¿Cuánto es cero veces algo?
fallo si dicha == str(type(e)(a, b)): Ahí hay un número que no hace nada. ¿Cuál?
fallo: Pon un 5 en lugar de cada letra y haz la cuenta. ¿Da lo mismo?
```

Vuelve al primer paso y toca el `*` de `0 * x`, para que sea un `+`. ¿Desaparece la x, como antes?

## Entender

**De dentro afuera.** La línea 4 va antes que todas las demás. Cuando llega el momento de mirar si sobra algo, los dos lados ya están limpios. Así basta con pasar una vez: si arriba sobra algo, se ve en ese momento.

**El número que no hace nada depende del signo.** En una suma es el 0, y en un producto, el 1. La línea 9 lo elige, y las cuatro siguientes sirven para los dos signos. Y en el producto hay otro especial, el 0, que lo borra todo. Por eso tiene sus propias líneas.

**No cambia nada, hace otra.** La fórmula que recibe sigue entera. La línea 14 construye una nueva con los lados limpios, y `type(e)` evita tener que preguntar si era una suma o un producto.

**¿Qué es «más simple»?** Mira estas dos:

- `( x + 1 ) * ( x + 1 )`
- `x * x + 2 * x + 1`

Valen siempre lo mismo. Con la primera se ve enseguida cuándo da 0: si la x es -1. Con la segunda es más fácil derivar, o compararla con otra. Ninguna es la simple: **depende de para qué la quieres**. Esta función no elige entre las dos. Solo quita lo que sobra en las dos.

```lineas
1: Recibe una fórmula ya leída.
2: ¿Es un número o una letra?
3: Entonces ya está. Se devuelve igual.
4: Los dos lados, ya limpios. Se guardan con nombre porque se van a mirar varias veces.
5: ¿Han quedado dos números?
6: Se hace la cuenta, con la función de la primera ficha.
7: ¿Es un producto, y alguno de los dos es 0?
8: Entonces es 0, y el otro lado no importa.
9: El número que no cambia nada: 0 si se suma, 1 si se multiplica.
10: ¿Está a la izquierda?
11: Queda el derecho.
12: ¿Está a la derecha?
13: Queda el izquierdo.
14: No sobra nada. Otra del mismo tipo, con los lados limpios.
```

```datos
str(simplificar(leer_formula("( x + 1 ) * ( x + 1 )"))) == "( ( x + 1 ) * ( x + 1 ) )" = True
calcular("( -1 + 1 ) * ( -1 + 1 )") == calcular("-1 * -1 + 2 * -1 + 1") == 0 = True
```

## Cambiar

De la derivada de `x * x` queda `x + x`. Cualquiera diría `2 * x`. Escribe `simplificar_dobles`, que además de lo de antes cambia dos partes iguales que se suman por el doble de una.

```cambiar
funcion: simplificar_dobles
pista: Es una regla más, para cuando los lados ya están limpios. Dos objetos distintos no son iguales con `==`, aunque digan lo mismo. Pero su texto sí: compara `str(a)` con `str(b)`.
casos: simplificar_dobles(leer_formula("x + x")) = ( 2 * x ); simplificar_dobles(leer_formula("1 * x + x * 1 + 0 * x + 3 * 1")) = ( ( 2 * x ) + 3 ); simplificar_dobles(leer_formula("x * y + x * y")) = ( 2 * ( x * y ) ); simplificar_dobles(leer_formula("x * x")) = ( x * x ); simplificar_dobles(leer_formula("x + y")) = ( x + y ); simplificar_dobles(leer_formula("y + x")) = ( y + x ); simplificar_dobles(leer_formula("3 + 3")) = 6
```

```inicio
def simplificar_dobles(e):
    if not isinstance(e, Operacion):
        return e
    a, b = simplificar_dobles(e.a), simplificar_dobles(e.b)
    if isinstance(a, int) and isinstance(b, int):
        return operar(a, e.signo, b)
    if isinstance(e, Producto) and 0 in (a, b):
        return 0
    nada = 0 if isinstance(e, Suma) else 1
    if a == nada:
        return b
    if b == nada:
        return a
    return type(e)(a, b)
```

```solucion
def simplificar_dobles(e):
    if not isinstance(e, Operacion):
        return e
    a, b = simplificar_dobles(e.a), simplificar_dobles(e.b)
    if isinstance(a, int) and isinstance(b, int):
        return operar(a, e.signo, b)
    if isinstance(e, Producto) and 0 in (a, b):
        return 0
    nada = 0 if isinstance(e, Suma) else 1
    if a == nada:
        return b
    if b == nada:
        return a
    if isinstance(e, Suma) and str(a) == str(b):
        return Producto(2, a)
    return type(e)(a, b)
```

Va al final, cuando los lados ya están limpios: `1 * x` y `x * 1` no se parecen, pero de las dos queda `x`. Cada regla nueva aprovecha lo que han hecho las de antes.

## Llevar al límite

```limite
simplificar(leer_formula("7")) = 7 | Correcto. No hay nada que quitar.
simplificar(leer_formula("0 * ( x * ( y + 0 ) ) + 5")) = 5 | Correcto. Limpia el paréntesis entero, y luego lo tira. Algo de trabajo perdido.
simplificar(leer_formula("2 * x * 3")) = ( ( 2 * x ) * 3 ) | Falla. Es 6 por x. Pero el 2 y el 3 no están juntos en el árbol, así que no los ve a la vez.
str(simplificar(leer_formula("( x + 1 ) * ( x + 1 )"))) == str(simplificar(leer_formula("x * x + 2 * x + 1"))) = False | Falla. Valen siempre lo mismo, y no se da cuenta.
```

```arreglo
caso: simplificar(leer_formula("2 * x * 3"))
pista: En una cadena de productos, el orden da igual. ¿Y si primero los recoges todos, y luego los ordenas tú?
idea: Limpia antes los dos lados, como siempre. Después recoge todos los trozos unidos por el mismo signo. Los números los va juntando en uno solo, y lo demás, en una lista. Al final lo monta de nuevo, con el número delante.
prueba: simplificar_numeros_delante(leer_formula("2 * x * 3")) = ( 6 * x ); simplificar_numeros_delante(leer_formula("x + 2 + x + 3")) = ( ( 5 + x ) + x ); simplificar_numeros_delante(leer_formula("( x + 1 ) * 2")) = ( 2 * ( 1 + x ) ); simplificar_numeros_delante(leer_formula("x + 2 * 3 + 2")) = ( 8 + x ); simplificar_numeros_delante(leer_formula("x * 0 * y")) = 0
cuesta: Cambia el orden en el que estaba escrita. De `x + 5` sale `5 + x`. Para el ordenador es lo mismo. Para quien la escribió, quizá no.
```

```arreglado
simplificar_numeros_delante
```

```arreglo
caso: str(simplificar(leer_formula("( x + 1 ) * ( x + 1 )"))) == str(simplificar(leer_formula("x * x + 2 * x + 1")))
pista: Quitar lo que sobra no basta para saber si dos son iguales. Hace falta una forma de escribirlas en la que solo haya una manera. ¿Te suena de la etapa 9?
idea: La lista de números de un polinomio. Multiplica y suma todo, y se queda con cuántas x al cuadrado hay, cuántas x y cuántos sueltos. Dos fórmulas que valen siempre lo mismo dan la misma lista.
prueba: en_potencias(leer_formula("( x + 1 ) * ( x + 1 )"), "x") = [1, 2, 1]; en_potencias(leer_formula("x * x + 2 * x + 1"), "x") = [1, 2, 1]; en_potencias(leer_formula("x + 3"), "x") = [1, 3]; en_potencias(leer_formula("x + -1 * x"), "x") = [0]
cuesta: Solo sirve con una letra. Y no siempre es más corta: con cien veces `( x + 1 )` multiplicado, salen ciento un números, casi todos enormes.
```

```arreglado
en_potencias
```

**Ya sabes** limpiar cualquier cosa que tenga forma de árbol: primero las ramas, y después el tronco.

**Hoy** lo hace Python con tu código, sin decírtelo. Si escribes `60 * 60 * 24`, lo deja calculado antes de empezar. Y los programas que traducen código a instrucciones de la máquina tienen cientos de reglas como estas.

## Variantes

Dan siempre lo mismo que la oficial. Cambia cuándo se aplican las reglas, y dónde están escritas.

### Una regla cada vez

En lugar de limpiar antes lo de dentro, mira lo que hay arriba. Si puede quitar algo, lo quita. Si no, baja. Y cuando algo ha cambiado, vuelve a empezar.

```variante
funcion: simplificar_por_vueltas
tipo: Otra idea
llama: simplificar_por_vueltas(leer_formula(formula))
mide: partes miradas = 2; partes miradas = 2
datos: "1 * x + x * 1 + 0 * x + 3 * 1"; "( 0 * x + 1 ) * y"; "x * y + 3"
compara: str(una) == str(otra)
iguales: True
```

```predecir
pregunta: ¿Cuántas veces vuelve a empezar, en la línea 16, con `( 0 * x + 1 ) * y`?
respuesta: 2
comprobar: veces 16 simplificar_por_vueltas(leer_formula("( 0 * x + 1 ) * y"))
si 1: Una por el `0 * x`, que deja un 0. ¿Y al quitar ese 0, qué pasa arriba?
si 0: Desde arriba no se puede quitar nada. Solo se ve después de bajar.
si 3: La última vez ya se puede quitar algo arriba, y termina en la línea 10.
pista: Vuelve a empezar cuando lo de dentro ha cambiado y lo de arriba aún no.
explicacion: Dentro del paréntesis, al pasar de `0 * x` a 0. Y fuera, al pasar del paréntesis a 1. Cada vez, lo que se quita abajo deja ver algo arriba.
```

Si sobra algo arriba, lo ve enseguida, y no mira lo de dentro. Si sobra abajo, mira las mismas partes más de una vez. A cambio, no hay que pensar en qué orden van las reglas: si una destapa otra, ya le tocará en la vuelta siguiente. Con cientos de reglas que se ayudan unas a otras, es lo más seguro.

### Las reglas, en una tabla

Las reglas del 0 y del 1 dejan de ser código y pasan a ser datos: qué hay a la izquierda, qué signo, qué hay a la derecha y qué queda.

```variante
funcion: simplificar_con_reglas
tipo: Escrita de otra forma
llama: simplificar_con_reglas(leer_formula(formula))
mide: partes miradas = 2; partes miradas = 2
datos: "1 * x + x * 1 + 0 * x + 3 * 1"; "( 0 * x + 1 ) * y"; "x * y + 3"
compara: str(una) == str(otra)
iguales: True
```

```predecir
pregunta: ¿Cuántas reglas mira, en la línea 16, con `x * 1`?
respuesta: 4
comprobar: veces 16 simplificar_con_reglas(leer_formula("x * 1"))
si 6: Esas son todas las que hay. En cuanto una encaja, no mira más.
si 1: La primera es para las sumas. Va de arriba abajo hasta que una encaja.
si 3: La tercera pide un 1 a la izquierda.
pista: Recorre la tabla de arriba abajo. ¿Cuál es la primera con un 1 a la derecha y un `*`?
explicacion: Las dos primeras son de sumas, la tercera pide el 1 a la izquierda, y la cuarta encaja.
```

Es más lenta: mira regla por regla. Pero para añadir una parecida basta con otra fila, y quien no sabe programar puede leer la tabla y decir si falta algo. Es como lo hacen los programas grandes, con las reglas en un archivo aparte.

### Cuál usar

| Si… | Usa |
|---|---|
| Solo hay que quitar lo que sobra | `simplificar` |
| Viene de una derivada | `simplificar_dobles`, la de «Cambiar» |
| Las reglas se ayudan unas a otras | `simplificar_por_vueltas` |
| Las reglas cambian a menudo | `simplificar_con_reglas` |
| Los números están repartidos | `simplificar_numeros_delante`, un arreglo de «Llevar al límite» |
| Quieres saber si dos son iguales, con una letra | `en_potencias`, el otro arreglo |
| Hay varias letras, divisiones o raíces | `sympy.expand` y `sympy.factor`: lo que sigue, «En la práctica» |

## En la práctica

`sympy` no tiene una sola función para simplificar. Tiene muchas, y cada una con su idea de lo que es más simple.

### Lo que se usa

```python
import sympy

x = sympy.Symbol("x")
cuenta = (x + 1) * (x + 1) * 1 + 0
print(cuenta)
print(sympy.expand(cuenta))
print(sympy.factor(x**2 + 2 * x + 1))
```

```salida
(x + 1)**2
x**2 + 2*x + 1
(x + 1)**2
```

```python-nuevo
`sympy.expand()`: Quita los paréntesis: multiplica todo y junta lo que se parece.
`sympy.factor()`: Lo contrario: la escribe como cosas que se multiplican.
```

Los ceros y los unos se han ido sin pedirlo. Esas reglas, las tuyas, las aplica siempre, según escribes.

### Qué hace distinto

También está `sympy.simplify`, que prueba muchas y se queda con la que le parece mejor. Conoce cosas que no están en ninguna de tus reglas. Y a veces lo correcto no es lo corto:

```python
import sympy

x = sympy.Symbol("x")
print(sympy.simplify(sympy.sin(x) ** 2 + sympy.cos(x) ** 2))
print(sympy.factor(x**10 - 1))
```

```salida
1
(x - 1)*(x + 1)*(x**4 - x**3 + x**2 - x + 1)*(x**4 + x**3 + x**2 + x + 1)
```

```python-nuevo
`sympy.simplify()`: Prueba varias formas de simplificar y se queda con una. Es lenta, y no promete cuál.
`sympy.cos()`: El coseno de una fórmula.
```

En un programa, mejor `expand` o `factor`. Con esas sabes lo que va a salir.

### Cuánto se gana

Aquí no compiten la tuya y la de la librería, sino una fórmula antes y después de pasarla a limpio. Se calculan las dos con la misma x.

```ventaja
pregunta: La larga tiene 31 trozos que se suman. La corta es un paréntesis elevado a 30. ¿Cuántas veces más rápido se calcula la corta?
una: larga(7)
otra: corta(7)
crece: veces que se multiplica el paréntesis
con: 3, 10, 30
hasta: 60
importa: import sympy
prepara: x = sympy.Symbol("x")
prepara: desarrollada = sympy.expand((x + 1) ** n)
prepara: larga = sympy.lambdify(x, desarrollada)
prepara: corta = sympy.lambdify(x, sympy.factor(desarrollada))
da: 1 a 100
al crecer: se dispara
explicacion: Con 3, casi lo mismo. Con 30, unas veinte veces. La larga eleva la x una vez por cada trozo, y la corta, una sola vez. Si una fórmula se va a calcular un millón de veces, pasarla antes a limpio se paga enseguida.
```

### Qué límites quita

```destinos
simplificar(leer_formula("2 * x * 3")) = ( ( 2 * x ) * 3 ) → str(sympy.expand("2 * x * 3")) = '6*x' | Desaparece | Guarda los números aparte, siempre delante.
str(simplificar(leer_formula("( x + 1 ) * ( x + 1 )"))) == str(simplificar(leer_formula("x * x + 2 * x + 1"))) = False → sympy.expand("(x + 1) * (x + 1)") == sympy.expand("x * x + 2 * x + 1") = True | Desaparece | Con varias letras también. Pero con raíces y senos no siempre se puede saber.
```

### Una costumbre: pasar a limpio el código que ya funciona

Con el código pasa como con las fórmulas. Se escribe para que funcione, y al acabar sobran cosas: comparar con `True`, un `else` que no hace falta, guardar algo para devolverlo en la línea siguiente. Limpiarlo es otra tarea, y se hace después. Como aquí, **sin cambiar lo que vale**, y comprobándolo:

```python
def es_par_primero(n):
    resto = n % 2
    if (resto == 0) == True:
        respuesta = True
    else:
        respuesta = False
    return respuesta


def es_par(n):
    return n % 2 == 0


print(all(es_par(n) == es_par_primero(n) for n in range(100)))
```

```salida
True
```

A esto se le llama *refactorizar*. Una cosa cada vez, y las pruebas después de cada una. Si no tienes pruebas, escríbelas antes de empezar a limpiar.

### Cuándo escribir la tuya

Para fórmulas, `sympy`. La tuya es para lo que nadie ha escrito ya: las reglas de un juego, los filtros de un buscador, las condiciones de un descuento. Si se puede guardar como un árbol, se limpia igual.

## Resolver

Cuatro problemas, de menos a más, y al final una función con un fallo, para romperla. No hacen falta para seguir.

### ¿Cuánto trabajo se ahorra?

Cada signo de una fórmula es una cuenta. Escribe `lo_que_sobra`, que recibe una fórmula en texto y devuelve cuántas cuentas se quitan al simplificarla.

```problema
clase: Usarlo
casos: lo_que_sobra("1 * x + x * 1 + 0 * x + 3 * 1") = 5; lo_que_sobra("x + y") = 0; lo_que_sobra("0 * ( x + y + z )") = 3; lo_que_sobra("2 * 3 + 4") = 2; lo_que_sobra("x * ( y + 0 )") = 1
pista: Este código cuenta letras, y no signos. ¿Cómo se cuentan los `+` y los `*` de un texto?
pista: Con `split()` se parte el texto en trozos. Cuenta los que son un signo, antes y después.
```

```empieza
def lo_que_sobra(formula):
    antes = len(formula)
    despues = len(str(simplificar(leer_formula(formula))))
    return antes - despues
```

```resuelto
def signos(texto):
    return len([trozo for trozo in texto.split() if trozo in ["+", "*"]])


def lo_que_sobra(formula):
    return signos(formula) - signos(str(simplificar(leer_formula(formula))))
```

De 7 cuentas a 2. Y las 5 que se van no cambian nada. Por eso, si una derivada se va a usar muchas veces, conviene simplificarla antes.

### Solo sabes algunas cosas

El precio de un envío es `cajas * peso * tarifa + seguro`. Hoy el seguro es gratis y la tarifa es 1. Lo demás aún no se sabe. Escribe `con_lo_que_se_sabe`, que recibe la fórmula en texto y un diccionario con lo que ya se conoce. Devuelve la fórmula que queda, limpia con `simplificar`.

```problema
clase: Usarlo
casos: con_lo_que_se_sabe("cajas * peso * tarifa + seguro", {"tarifa": 1, "seguro": 0}) = ( cajas * peso ); con_lo_que_se_sabe("cajas * peso * tarifa + seguro", {"cajas": 3, "tarifa": 2, "seguro": 5}) = ( ( ( 3 * peso ) * 2 ) + 5 ); con_lo_que_se_sabe("a * ab + b", {"a": 1, "b": 0}) = "ab"; con_lo_que_se_sabe("x * y", {}) = ( x * y ); con_lo_que_se_sabe("x * y + 2", {"x": 3, "y": 4}) = 14
pista: Con `replace` se cambia un trozo de texto esté donde esté. ¿Qué pasa con la `a` de `ab`?
pista: Parte el texto con `split()`, cambia cada palabra entera si la conoces, y júntalo otra vez. `datos.get(trozo, trozo)` da su valor, o la misma palabra si no está.
```

```empieza
def con_lo_que_se_sabe(formula, datos):
    for letra in datos:
        formula = formula.replace(letra, str(datos[letra]))
    return simplificar(leer_formula(formula))
```

```resuelto
def con_lo_que_se_sabe(formula, datos):
    trozos = [str(datos.get(trozo, trozo)) for trozo in formula.split()]
    return simplificar(leer_formula(" ".join(trozos)))
```

Ya no hay que multiplicar por la tarifa ni sumar el seguro. Así se acelera un programa cuando una parte de los datos no cambia: se hace una vez lo que se puede hacer ya, y queda uno más corto para todo lo demás.

### Complicarla a propósito

Ahora al revés. Escribe `disfrazar`, que recibe una fórmula ya leída y la complica sin cambiar lo que vale. Cada letra se multiplica por 1, con el 1 delante. Y a cada número se le suma un 0 detrás.

```problema
clase: Darle la vuelta
casos: disfrazar(leer_formula("x")) = ( 1 * x ); disfrazar(leer_formula("7")) = ( 7 + 0 ); disfrazar(leer_formula("x + 3")) = ( ( 1 * x ) + ( 3 + 0 ) ); disfrazar(leer_formula("x * x + y")) = ( ( ( 1 * x ) * ( 1 * x ) ) + ( 1 * y ) ); simplificar(disfrazar(leer_formula("2 * x + y"))) = ( ( 2 * x ) + y )
pista: Este código disfraza la fórmula entera, por fuera. Hay que llegar hasta cada letra. ¿Cómo llegaba `simplificar`?
pista: Si es un signo, otra del mismo tipo, con cada lado disfrazado. Si es una letra o un número, lo que dice el enunciado.
```

```empieza
def disfrazar(e):
    if isinstance(e, int):
        return Suma(e, 0)
    return Producto(1, e)
```

```resuelto
def disfrazar(e):
    if isinstance(e, Operacion):
        return type(e)(disfrazar(e.a), disfrazar(e.b))
    if isinstance(e, int):
        return Suma(e, 0)
    return Producto(1, e)
```

Tiene la misma forma que `simplificar`: qué hacer con una parte suelta, y qué hacer con un signo cuando sus lados ya están. Y sirve para probarla. Disfrazas una fórmula que ya esté limpia, la simplificas, y tiene que volver la de antes.

### Como en un libro

En un libro nadie escribe `( ( 2 * x ) * ( x + 1 ) )`. Escribe `como_en_un_libro`, que recibe una fórmula en texto y devuelve el texto de la fórmula limpia, con un punto en los productos y los paréntesis justos: `2·x·(x + 1)`. El punto, `·`, lo puedes copiar de aquí.

Un paréntesis hace falta en un solo caso: cuando dentro de un producto hay una suma.

```problema
clase: Combinarlo
casos: como_en_un_libro("2 * x * ( x + 1 )") = "2·x·(x + 1)"; como_en_un_libro("1 * x + 0") = "x"; como_en_un_libro("( x + 1 ) * ( x + 2 ) + 3 * x") = "(x + 1)·(x + 2) + 3·x"; como_en_un_libro("( x + 0 ) * 5") = "x·5"; como_en_un_libro("2 * 3") = "6"; como_en_un_libro("x + ( y + z )") = "x + y + z"
pista: Este código quita todos los paréntesis. Con `( x + 1 ) * ( x + 2 )` queda otra cuenta. Hay que saber si un lado es una suma, y eso en el texto ya no se ve.
pista: Haz aparte una función que escriba un árbol. Escribe primero los dos lados. Si es una suma, únelos con ` + `. Si es un producto, pon paréntesis al lado que sea una `Suma`, y únelos con el punto.
```

```empieza
def como_en_un_libro(formula):
    limpia = str(simplificar(leer_formula(formula)))
    return limpia.replace("( ", "").replace(" )", "").replace(" * ", "·")
```

```resuelto
def escribir(e):
    if not isinstance(e, Operacion):
        return str(e)
    a, b = escribir(e.a), escribir(e.b)
    if isinstance(e, Suma):
        return a + " + " + b
    if isinstance(e.a, Suma):
        a = "(" + a + ")"
    if isinstance(e.b, Suma):
        b = "(" + b + ")"
    return a + "·" + b


def como_en_un_libro(formula):
    return escribir(simplificar(leer_formula(formula)))
```

Has hecho el camino entero: de texto a árbol, limpiar el árbol, y de árbol a texto. Los programas que le dan formato a tu código hacen justo esto.

### Lo de dentro, para luego

Quien la escribió mira primero si sobra algo, y limpia los lados después. Hace menos llamadas. En los cuatro casos de abajo acierta.

```rompe
casos: simplificar(leer_formula("x + 0")) = 'x'; simplificar(leer_formula("1 * x + 3")) = ( x + 3 ); simplificar(leer_formula("0 * ( x + y )")) = 0; simplificar(leer_formula("2 * 3")) = 6
rompe: leer_formula("0 * x + 3")
vale: not isinstance(e, str) or e.isalpha() | Una fórmula hay que leerla antes, con `leer_formula`.
pista: ¿Qué pasa si lo que sobra no se ve al principio, y aparece al limpiar un lado?
pista: Haz que un lado sea una cuenta que da 0, y súmale algo.
```

```rota
def simplificar(e):
    if not isinstance(e, Operacion):
        return e
    if isinstance(e.a, int) and isinstance(e.b, int):
        return operar(e.a, e.signo, e.b)
    if isinstance(e, Producto) and 0 in (e.a, e.b):
        return 0
    nada = 0 if isinstance(e, Suma) else 1
    if e.a == nada:
        return simplificar(e.b)
    if e.b == nada:
        return simplificar(e.a)
    return type(e)(simplificar(e.a), simplificar(e.b))
```

Deja `0 + 3`. El 0 no estaba cuando miró: salió después, al limpiar `0 * x`. Se arregla de dos maneras, y las dos están en esta ficha: limpiar antes lo de dentro, o volver a mirar cada vez que algo cambia. **Si un paso puede crear trabajo para otro que ya ha pasado, el orden está mal.**
