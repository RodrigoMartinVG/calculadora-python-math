# Árboles de expresiones
funcion: leer_formula
con: Operacion, Suma, Producto
entradas: texto = "2 * ( x + 3 ) + 1"
columnas: trozo, partes, signos
resumen: Lee una fórmula y la guarda entera, como un signo con sus dos lados.
aprendes: a hacer clases que comparten casi todo, y a guardar cosas que llevan dentro otras iguales.
siguiente: Ya tienes la fórmula guardada, con su forma. En la próxima, una función la recorre de arriba abajo y vuelve con otra fórmula: su derivada.

## A mano

En la pared de un torneo de tenis hay un cuadro. Abajo, todos los que juegan. Cada dos, una línea que los junta, y encima, el partido siguiente. Arriba del todo, la final. De un vistazo se sabe **quién juega con quién, y qué partido va antes**.

Una cuenta es un torneo. Cada signo junta a dos, y lo que sale juega el partido siguiente. Con `2 * ( x + 3 ) + 1` no puedes calcular nada, porque no sabes lo que vale la x. Pero el cuadro sí lo puedes hacer.

```dibujo
cuadro
```

El primer partido es `x + 3`: lo dice el paréntesis. Lo que salga se multiplica por 2. Y a eso se le suma 1: esa es **la final**, lo último que se hace.

Mira lo que ha pasado con los paréntesis. En el texto hacían falta para saber quién va con quién. En el cuadro se ve, y no hacen falta.

**Ahora tú.** Dibuja en un papel el cuadro de `2 * x + 3 + 1`. Tiene los mismos números y los mismos signos. ¿Cuál es la final? ¿Con quién juega el 3?

```respuesta
La final es **el último `+`**, el que suma 1. El 3 juega con **lo que salga de `2 * x`**. En el otro cuadro jugaba directamente con la x. Son los mismos números, y otra cuenta.
```

```datos
str(leer_formula("2 * x + 3 + 1")) == "( ( ( 2 * x ) + 3 ) + 1 )" = True
```

## Predecir

Un cuadro así es un **árbol**, como los de la etapa 11. Aquí cada signo es un objeto con dos lados, `.a` y `.b`. En cada lado hay un número, una letra u otro signo con sus dos lados.

El programa es el mismo de la ficha anterior, con un cambio: donde hacía la cuenta, ahora guarda un objeto.

```partes
1-4: Lo que tiene cualquier operación: dos lados
6-7: Cómo se escribe
9-10: Una suma es una operación, con el signo +
12-13: Un producto, con el signo *
16-17: Lo fuerte que es cada signo, y los dos montones
19-20: Un número o una letra, al montón de las partes
21-22: Un paréntesis que se abre, encima de los signos
24-26: Antes de dejar un signo, juntar lo que ya no espera
27-30: Quitar el paréntesis, o dejar el signo esperando
31: Queda una parte, que lleva dentro todas las demás
```

```predecir
pregunta: ¿Qué da `leer_formula("3 * x + 2 * x").signo`?
respuesta: +
comprobar: da leer_formula("3 * x + 2 * x").signo
si *: Las dos multiplicaciones van antes. Arriba está lo último que se hace.
pista: El objeto que devuelve es el de arriba del todo. ¿Qué se hace lo último?
explicacion: La suma, que es la final. Sus dos lados son dos productos: `3 * x` y `2 * x`.
```

```predecir
pregunta: ¿Cuántos objetos crea `leer_formula("( ( 4 ) ) * ( 5 + x ) * 2")`?
respuesta: 3
comprobar: veces 26 leer_formula("( ( 4 ) ) * ( 5 + x ) * 2")
si 6: Los paréntesis no crean nada. Mira la línea 28: se quitan y ya está.
si 7: Los números y las letras se guardan tal cual. Aquí solo se crean objetos para las operaciones.
si 4: Eso son los números y las letras. ¿Cuántos signos los juntan?
pista: ¿En qué línea se crea uno, y cuándo se llega a ella?
explicacion: Uno por cada signo: dos productos y una suma. De los tres pares de paréntesis no queda nada, ni hace falta: lo que decían ya está en la forma del árbol.
```

```repaso
pregunta: Al escribir `leer_formula({texto})`, ¿cuántos pares de paréntesis salen?
comprobar: da str(leer_formula({texto})).count("(")
con: "2 + 3"; "( ( x ) ) + 1 + 2"; "x"; "2 * x + 3 * x + 4"; "( 1 + 2 + 3 ) * x"; "( x + 1 ) * ( x + 2 ) * ( x + 3 )"; "( ( ( 7 ) ) )"
pista: Mira la línea 7. ¿Quién escribe los paréntesis, y cuántos objetos hay?
explicacion: Uno por cada signo. Cada operación se escribe a sí misma entre paréntesis, y los que hubiera en el texto no cuentan: no se guardan.
```

## Ejecutar

Arriba, lo que se lee. Debajo, las partes que ya están hechas, cada una con su árbol, y los signos que esperan, con el borde a trazos. Cuando dos partes se juntan, el signo queda encima.

```frases
16: Apunta lo fuerte que es cada signo.
17: Dos montones vacíos: las partes ya hechas y los signos que esperan.
18 si veces[18] > len(texto.split()) + 2: No quedan trozos.
18: Coge el trozo que viene: `{("( " + texto + " )").split()[veces[18] - 1]}`.
19 si trozo not in fuerza: `{trozo}` no está entre los signos que conoce.
19: `{trozo}` es un signo.
20 si trozo.isalpha(): `{trozo}` es una letra. La guarda tal cual, sin preguntar cuánto vale.
20: `{trozo}` no es una letra. Lo guarda como número.
21 si trozo == "(": Se abre un paréntesis.
21: No se abre nada.
22: Lo pone encima de los signos. Lo de debajo espera.
24 si signos[-1] == "(": Arriba hay un paréntesis. De ahí no se pasa.
24 si fuerza[signos[-1]] >= fuerza[trozo]: El `{signos[-1]}` que esperaba ya tiene sus dos lados.
24: El `{signos[-1]}` es más débil que `{trozo}`. Sigue esperando.
25: Coge las dos últimas partes.
26: Las junta con un `{signos[-1]}`. Ahora son una sola.
27 si trozo == ")": Ya no queda nada por juntar dentro.
27: `{trozo}` no cierra nada.
28: Quita el paréntesis, y no lo guarda en ningún sitio.
30: Deja el `{trozo}` esperando. Le falta su segundo lado.
31: Queda una sola parte.
fin si isinstance(valor, str): Devuelve '{valor}'. No había nada que juntar.
fin si isinstance(valor, int): Devuelve {valor}. No había nada que juntar.
fin: Devuelve {valor}. Es una sola parte, con todas las demás dentro. El signo de fuera es la final.
```

```pregunta
24 si signos[-1] != "(" and trozo != ")": Espera un `{signos[-1]}`, y llega un `{trozo}`. ¿Cuál de los dos quedará más abajo en el árbol?
opciones: {["El que espera", "El que llega"]}
respuesta: {"El que espera" if fuerza[signos[-1]] >= fuerza[trozo] else "El que llega"}
comprobar: {"El que espera" if linea == 25 else "El que llega"}
acierto si fuerza[signos[-1]] >= fuerza[trozo]: Sí. Se junta ahora, y el `{trozo}` quedará por encima.
acierto: Sí. El `{trozo}` se hace antes, y el `{signos[-1]}` juntará lo que salga de él.
fallo si dicha == "El que llega": Lo de abajo se hace antes, y `{trozo}` no es más fuerte que `{signos[-1]}`.
fallo: Lo de abajo se hace antes, y aquí va antes el `{trozo}`, que es más fuerte.
```

Cambia el primer `*` por un `+`, y el último `+` por un `*`. ¿Qué signo queda ahora arriba, el primero o el último?

## Entender

**Por qué no hacen falta paréntesis.** En un texto, todo va en fila. Para saber quién va con quién hay que acordarse de las reglas: qué signo es más fuerte y hasta dónde llega cada paréntesis. En el árbol eso ya está resuelto. Cada signo tiene colgados sus dos lados, y no hay nada que averiguar.

**Una fórmula está hecha de fórmulas.** Cada lado de un signo es, a su vez, una fórmula entera. Por eso las funciones que trabajan con ellas se llaman a sí mismas: lo que sepan hacer con una, lo saben hacer con cada lado. Las dos fichas que vienen son eso.

**Una clase que sale de otra.** `Suma` y `Producto` se crean igual y se escriben igual. Solo cambia el signo. Lo que tienen en común está una sola vez, en `Operacion`, y cada una añade lo suyo. Además, se puede preguntar por todas a la vez: `isinstance(e, Operacion)` vale para las dos.

**Por qué se escribe entera.** La línea 7 pone `{self.a}` dentro de un texto. Si ese lado es otra operación, Python tiene que escribirla también, y vuelve a la línea 7 con ella. Así baja hasta los números y las letras. Eso tiene un tope: con mil x sumadas, el árbol tiene mil pisos, y Python se para antes de llegar abajo. En la web, bastante antes. A `calcular` le da igual, porque no guarda la forma.

```lineas
1: Una clase nueva. Es lo que tienen en común las que vienen después.
2: Se crea con sus dos lados.
3: El de la izquierda.
4: El de la derecha.
6: Lo que se ve al escribir una.
7: Un paréntesis, un lado, el signo, el otro lado y otro paréntesis. El signo lo pone la clase que sea: aquí todavía no hay ninguno.
9: `Suma` tiene todo lo de `Operacion`.
10: Y además, esto: un signo, el mismo para todas las sumas.
12: Otra que sale de `Operacion`.
13: Con su propio signo.
15: Define la función. Recibe un texto.
16: Lo fuerte que es cada signo, igual que en la ficha anterior.
17: Las partes ya hechas, y los signos que esperan.
18: Parte el texto por los espacios, con un paréntesis más a cada lado.
19: ¿No es un signo ni un paréntesis?
20: Si es una letra, la guarda como está. Si no, la convierte en un número entero.
21: ¿Se abre un paréntesis?
22: Encima de los signos.
23: Aquí llegan los signos y el paréntesis que se cierra.
24: Mientras el que espera sea igual o más fuerte que el que llega…
25: Saca las dos últimas partes. La primera en salir es la de la derecha.
26: Crea un objeto con las dos, y lo pone en su lugar.
27: ¿Se cierra un paréntesis?
28: Quita su pareja.
29: Si es un signo…
30: Lo deja esperando su segundo lado.
31: La única parte que queda.
```

```python-nuevo
`class Suma(Operacion)`: `Suma` sale de `Operacion`: tiene todos sus métodos, y los que se le añadan. Se llama *herencia*.
`signo = "+"`: Dentro de una clase y fuera de sus métodos, es un dato de la clase: lo comparten todos sus objetos. Se lee igual que los demás, con `.signo`.
`.isalpha()`: `True` si un texto está hecho solo de letras. `"x".isalpha()` es `True`, y `"3".isalpha()` es `False`.
```

## Cambiar

Escribe `cuanto_vale`, que recibe una fórmula y un número, y devuelve lo que vale la fórmula si la x es ese número. Con `2 * x + 3` y 5, devuelve 13.

`operar`, de la ficha anterior, hace una cuenta a partir de su signo.

```cambiar
funcion: cuanto_vale
pista: Con un número y con una letra ya sabe qué hacer. Si es una operación, cada lado es otra fórmula. ¿Quién sabe lo que vale una fórmula?
casos: cuanto_vale(leer_formula("2 * x + 3"), 5) = 13; cuanto_vale(leer_formula("7"), 5) = 7; cuanto_vale(leer_formula("x"), 5) = 5; cuanto_vale(leer_formula("( x + 1 ) * ( x + 2 )"), 3) = 20; cuanto_vale(leer_formula("x * x * x"), -2) = -8
```

```inicio
def cuanto_vale(e, x):
    if isinstance(e, str):
        return x
    return e
```

```solucion
def cuanto_vale(e, x):
    if isinstance(e, Operacion):
        return operar(cuanto_vale(e.a, x), e.signo, cuanto_vale(e.b, x))
    if isinstance(e, str):
        return x
    return e
```

Seis líneas, y sirve para fórmulas de cualquier forma. Además, el texto solo se lee una vez. Para calcularla con mil valores de x, no hay que volver a buscar quién va con quién.

## Llevar al límite

```limite
leer_formula("( ( x ) )") = 'x' | Correcto. Los paréntesis de más no dejan rastro. No hay ninguna operación, así que devuelve la letra.
str(leer_formula("2 * ( x + 3 )")) = '( 2 * ( x + 3 ) )' | Correcto. Y se puede volver a leer: sale el mismo árbol.
str(leer_formula("1 + 2 + 3")) = '( ( 1 + 2 ) + 3 )' | Falla. Es lo mismo, pero nadie lo escribiría así. Los cuatro paréntesis sobran.
leer_formula("x - 3") = ValueError | Falla. Solo conoce la suma y el producto. El `-` no es una letra, así que intenta convertirlo en un número.
```

```arreglo
caso: str(leer_formula("1 + 2 + 3"))
pista: ¿Cuándo cambiaría la cuenta si quitas un paréntesis? Prueba con `2 * ( x + 3 )` y con `2 + ( x * 3 )`.
idea: Solo hace falta en un caso: una suma que es un lado de un producto. En los demás, la fuerza de los signos ya dice lo mismo que el paréntesis.
prueba: escribir_formula(leer_formula("1 + 2 + 3")) = '1 + 2 + 3'; escribir_formula(leer_formula("2 * ( x + 3 )")) = '2 * ( x + 3 )'; escribir_formula(leer_formula("2 + ( x * 3 )")) = '2 + x * 3'; escribir_formula(leer_formula("x")) = 'x'
cuesta: Al volver a leerlo puede salir otro árbol. `1 + ( 2 + 3 )` se escribe `1 + 2 + 3`, y al leer eso se junta antes 1 + 2. Vale lo mismo, pero no es la misma forma.
```

```arreglado
escribir_formula
```

```arreglo
caso: leer_formula("x - 3")
pista: Quitar 3 es lo mismo que sumar otra cosa. ¿Cuál?
idea: Restar algo es sumar −1 por ese algo. Se cambia en el texto, antes de leerlo, y así el resto del programa no se entera de que existen las restas.
prueba: str(leer_con_restas("x - 3")) = '( x + ( -1 * 3 ) )'; str(leer_con_restas("8 - 3 - 2")) = '( ( 8 + ( -1 * 3 ) ) + ( -1 * 2 ) )'; str(leer_con_restas("5 - ( x + 1 )")) = '( 5 + ( -1 * ( x + 1 ) ) )'; str(leer_con_restas("x + 3")) = '( x + 3 )'
cuesta: Al escribir la fórmula, la resta ya no se reconoce. Y la división sigue sin poder hacerse así, porque aquí los números son enteros.
```

```arreglado
leer_con_restas
```

Tampoco avisa si la fórmula está mal escrita: de `2 x + 3` pierde el 2. Se arregla como en la ficha anterior, comprobando antes que se alternan los números y los signos.

**Ya sabes** guardar algo que lleva dentro otras cosas como él, y de qué sirve que dos clases salgan de una.

**Hoy** lo hace Python con tu programa antes de ejecutarlo: primero construye el árbol entero de tu programa, y si algo no encaja, es cuando da un `SyntaxError`.

## Variantes

La primera construye el mismo árbol empezando por el otro extremo. La segunda guarda lo mismo sin ninguna clase.

### De arriba abajo

Empieza por la final. Busca el signo que se hace lo último, parte el texto por ahí, y lee cada mitad llamándose a sí misma.

```variante
funcion: leer_partiendo
tipo: Otra idea
mide: trozos mirados = 18; trozos mirados = 5
datos: "2 * ( x + 3 ) + 1"; "x + x + x + x + x"; "( x + 1 ) * ( x + 2 )"
compara: str(una) == str(otra)
iguales: True
```

```predecir
pregunta: ¿Cuántas veces se ejecuta la línea 3 con `x * x + 3 * x`?
respuesta: 7
comprobar: veces 3 leer_partiendo("x * x + 3 * x")
si 3: Esas son las que encuentran un signo por el que partir. ¿Y las que reciben un trozo suelto?
si 4: Esas son las que reciben una letra o un número. Faltan las que parten.
pista: Hay una llamada por cada parte del árbol, también para las letras y los números.
explicacion: Una por cada pieza del árbol: tres signos y cuatro hojas. La primera encuentra la suma; las dos siguientes, los productos, y las otras cuatro reciben un trozo suelto.
```

Es como lo harías tú mirando la fórmula entera: primero ves que es una suma, y luego miras cada lado. Por eso se lee mejor. Lo paga volviendo a mirar los mismos trozos en cada piso. Son las dos maneras de leer cualquier lenguaje, y las dos se usan: desde las piezas hacia arriba, o desde el conjunto hacia abajo.

### Sin clases

Un signo con sus dos lados también cabe en una lista de tres cosas. Y cada lado puede ser otra lista.

```variante
funcion: leer_en_listas
tipo: Escrita de otra forma
mide: partes que crea = 26; partes que crea = 12
datos: "2 * ( x + 3 ) + 1"; "x + x + x + x + x"; "( x + 1 ) * ( x + 2 )"
compara: str(una) == str(otra).replace("[", "( ").replace("]", " )").replace(", ", " ").replace("'", "")
iguales: True
```

```predecir
pregunta: ¿Qué da `leer_en_listas("2 * x + 3")[2]`?
respuesta: 3
comprobar: da leer_en_listas("2 * x + 3")[2]
si *: Ese está dentro del lado izquierdo, en otra lista.
si +: El signo está en medio: es el `[1]`.
pista: La lista de fuera es la suma, y tiene tres cosas: un lado, el signo y el otro lado.
explicacion: El 3. Todo junto es `[[2, '*', 'x'], '+', 3]`: el lado izquierdo es otra lista.
```

Hay un lenguaje, Lisp, en el que los programas se escriben así, como listas dentro de listas. Es más corto, y para mirar una fórmula basta. Pero quien lo lea tiene que acordarse de que `e[1]` es el signo. Y una lista de tres cosas puede ser cualquier cosa: con `isinstance(e, Suma)` se pregunta justo lo que se quiere saber.

### Cuál usar

| Si… | Usa |
|---|---|
| Hay sumas y productos | `leer_formula` |
| También hay restas | `leer_con_restas`, un arreglo de «Llevar al límite» |
| La va a leer una persona | `escribir_formula`, el otro arreglo |
| Quieres que se entienda cómo se lee | `leer_partiendo` |
| Solo quieres mirarla una vez | `leer_en_listas` |
| Es código de Python | `ast.parse`: lo que sigue, «En la práctica» |

## En la práctica

Cada vez que ejecutas algo, Python hace un árbol con tu código. Y te lo deja ver.

### Lo que se usa

```python
import ast

arbol = ast.parse("2 * x + 3", mode="eval").body
print(ast.dump(arbol, indent=4))
print(ast.unparse(arbol))
```

```salida
BinOp(
    left=BinOp(
        left=Constant(value=2),
        op=Mult(),
        right=Name(id='x', ctx=Load())),
    op=Add(),
    right=Constant(value=3))
2 * x + 3
```

```python-nuevo
`import ast`: Viene con Python. Trabaja con el árbol de un programa, sin ejecutarlo.
`ast.parse(texto, mode="eval")`: Lee una sola expresión. La expresión está en `.body`.
`ast.dump()`: El árbol entero, escrito con todos sus nombres.
`ast.unparse()`: Vuelve a escribir el código a partir del árbol.
```

Compara con lo tuyo: `left` es tu `.a`, `right` es tu `.b`, y `op`, tu signo.

### Qué hace distinto

Es el mismo árbol, con más clases. Aquí también los números y las letras son objetos: `Constant` y `Name`. Hay una para cada cosa que se puede escribir en Python, desde una suma hasta un `for`.

Un programa puede mirar el árbol de otro. Este dice qué funciones usa un código, sin ejecutarlo:

```python
import ast

codigo = """
datos = sorted(leer("notas.txt"))
print(max(datos))
"""
for parte in ast.walk(ast.parse(codigo)):
    if isinstance(parte, ast.Call):
        print(parte.func.id)
```

```salida
sorted
print
leer
max
```

```python-nuevo
`ast.walk()`: Recorre todas las partes de un árbol, una a una.
`ast.Call`: La clase de las llamadas a una función.
`.func`: En una llamada, la función. Si es un método, como en `texto.split()`, no tiene `.id`.
`.id`: En un nombre, el texto con el que está escrito.
```

Así funcionan los programas que avisan de errores en tu código mientras lo escribes.

### Cuánto se gana

El árbol es un paso intermedio: de él, Python saca órdenes que se cumplen muy deprisa. Por eso se nota cuando la misma fórmula se calcula muchas veces.

```ventaja
pregunta: Una fórmula se calcula para 3000 valores de x. ¿Cuánto más rápido será leerla una sola vez, con `ast`?
una: [calcular(texto.replace("x", str(x))) for x in range(n)]
otra: con_arbol(texto, range(n))
crece: valores de x
con: 10, 100, 1000, 3000
hasta: 20000
importa: import ast
importa: def con_arbol(texto, valores):
importa:     ordenes = compile(ast.parse(texto, mode="eval"), "", "eval")
importa:     return [eval(ordenes, {"x": x}) for x in valores]
prepara: texto = "3 * x * x + 2 * ( x + 5 ) * ( x + 1 ) + 7"
da: 5 a 100
al crecer: se dispara
explicacion: Unas diez veces. `calcular` lee el texto cada vez, y cada vez vuelve a averiguar qué va antes. Con el árbol, eso se hace una sola vez, al principio. Con diez valores no se gana nada, porque preparar las órdenes también cuesta.
```

```python-nuevo
`compile()`: Convierte un texto o un árbol en órdenes listas para ejecutar.
```

### Qué límites quita

```destinos
str(leer_formula("1 + 2 + 3")) = '( ( 1 + 2 ) + 3 )' → ast.unparse(ast.parse("1 + 2 + 3")) = '1 + 2 + 3' | Desaparece | Solo escribe los paréntesis que hacen falta.
leer_formula("x - 3") = ValueError → ast.unparse(ast.parse("x - 3")) = 'x - 3' | Desaparece | Conoce la resta, y todo lo demás que se puede escribir en Python.
leer_formula("2x + 3") = ValueError → ast.parse("2x + 3") = SyntaxError | Sigue | En un papel, `2x` es 2 por x. En Python hay que poner el signo.
```

### Una costumbre: que Python escriba lo de siempre

Una clase que solo guarda datos siempre empieza igual: un `__init__` que apunta cada cosa en su sitio. Y casi siempre se quiere poder escribirla y compararla. Con `@dataclass`, eso lo pone Python:

```python
from dataclasses import dataclass


@dataclass
class Resta:
    a: object
    b: object


print(Resta("x", 3))
print(Resta("x", 3) == Resta("x", 3))
```

```salida
Resta(a='x', b=3)
True
```

```python-nuevo
`@dataclass`: Encima de una clase, le añade lo que falta para crearla, escribirla y compararla.
El tipo de un dato: Va detrás de su nombre y de dos puntos, como en `a: object`. Aquí `object` quiere decir «cualquier cosa». Python no lo comprueba.
```

Las nuestras no saben compararse. `Suma("x", 3) == Suma("x", 3)` da `False`: son dos objetos distintos, aunque digan lo mismo. Aquí se han escrito a mano para que se vea lo que hay dentro. En un programa de verdad, serían `@dataclass`.

### Cuándo escribir la tuya

Para leer Python, nunca. Para un lenguaje tuyo, sí: las reglas de un juego, unas condiciones para filtrar correos o unas fórmulas con sus propias palabras. El camino es siempre el mismo. Primero, del texto al árbol. Después, funciones cortas que recorren el árbol.

## Resolver

Cuatro problemas, de menos a más, y al final una función con un fallo, para romperla. No hacen falta para seguir. Las funciones reciben la fórmula ya leída.

### Cuántos minutos hacen falta

Cada operación tarda un minuto. Y tienes toda la gente que quieras: si dos operaciones no dependen una de otra, se hacen a la vez. Escribe `cuantos_minutos`, que recibe una fórmula y dice en cuántos minutos está calculada.

```problema
clase: Usarlo
casos: cuantos_minutos(leer_formula("1 + 2 + 3 + 4")) = 3; cuantos_minutos(leer_formula("( 1 + 2 ) + ( 3 + 4 )")) = 2; cuantos_minutos(leer_formula("x")) = 0; cuantos_minutos(leer_formula("2 * x")) = 1; cuantos_minutos(leer_formula("1 * 2 + 3 * 4 * 5")) = 3
pista: Este código cuenta todas las operaciones, como si las hiciera una sola persona. Los dos lados de un signo se pueden hacer a la vez. ¿Cuándo están los dos?
pista: Cuando termina el más lento de los dos. Y después hace falta un minuto más, para el signo que los junta.
```

```empieza
def cuantos_minutos(e):
    if not isinstance(e, Operacion):
        return 0
    return cuantos_minutos(e.a) + cuantos_minutos(e.b) + 1
```

```resuelto
def cuantos_minutos(e):
    if not isinstance(e, Operacion):
        return 0
    return max(cuantos_minutos(e.a), cuantos_minutos(e.b)) + 1
```

Es lo alto que es el cuadro: las rondas del torneo. Las dos primeras fórmulas valen 10 y tienen tres sumas, pero una se termina antes. Solo cambian los paréntesis. Por eso los programas que preparan el código para un procesador reordenan las cuentas: un procesador también hace varias a la vez.

### El signo, al final

En la etapa 11 hubo una calculadora en la que el signo se escribe después de los números: `3 4 +`. Nunca le hacen falta paréntesis. Escribe `al_final`, que recibe una fórmula y la escribe de esa manera.

```problema
clase: Darle la vuelta
casos: al_final(leer_formula("2 * x + 3")) = "2 x * 3 +"; al_final(leer_formula("2 * ( x + 3 )")) = "2 x 3 + *"; al_final(leer_formula("7")) = "7"; al_final(leer_formula("1 + ( 2 + 3 )")) = "1 2 3 + +"; al_final(leer_formula("( a + b ) * ( c + d )")) = "a b + c d + *"
pista: Este código escribe el signo entre los dos lados, y sin paréntesis ya no se sabe quién va con quién. ¿En qué momento habría que escribirlo?
pista: Cuando ya están escritos los dos lados. Solo hay que cambiar el orden de una línea.
```

```empieza
def al_final(e):
    if not isinstance(e, Operacion):
        return str(e)
    return f"{al_final(e.a)} {e.signo} {al_final(e.b)}"
```

```resuelto
def al_final(e):
    if not isinstance(e, Operacion):
        return str(e)
    return f"{al_final(e.a)} {al_final(e.b)} {e.signo}"
```

El mismo árbol se puede escribir de tres maneras: el signo delante, en medio o detrás. Solo la de en medio necesita paréntesis, y es la que usamos las personas. La de detrás es la que usa Python por dentro: las órdenes que viste en la ficha anterior, con los números primero y el signo después.

### Una fórmula dentro de otra

El precio de un marco es `4 * lado * precio`. Y el lado, a su vez, es `foto + 10`. Escribe `poner_en_lugar`, que recibe una fórmula, una letra o palabra y otra fórmula, y devuelve la primera con la otra puesta en su lugar.

```problema
clase: Darle la vuelta
casos: poner_en_lugar(leer_formula("4 * lado * precio"), "lado", leer_formula("foto + 10")) = ( ( 4 * ( foto + 10 ) ) * precio ); poner_en_lugar(leer_formula("x * x"), "x", leer_formula("y + 1")) = ( ( y + 1 ) * ( y + 1 ) ); poner_en_lugar(leer_formula("x"), "x", 5) = 5; poner_en_lugar(leer_formula("2 * y"), "x", 5) = ( 2 * y ); poner_en_lugar(leer_formula("x + x + x"), "x", 1) = ( ( 1 + 1 ) + 1 )
pista: Este código mira los dos lados, pero no lo que hay más adentro. En el último caso hay tres x, y solo encuentra una.
pista: Son tres casos. Una suma: otra suma, con cada lado ya cambiado. Un producto: lo mismo, con un producto. Y si no es una operación, puede ser justo la letra que se busca.
```

```empieza
def poner_en_lugar(e, x, otra):
    if e == x:
        return otra
    if isinstance(e, Suma):
        return Suma(otra if e.a == x else e.a, otra if e.b == x else e.b)
    if isinstance(e, Producto):
        return Producto(otra if e.a == x else e.a, otra if e.b == x else e.b)
    return e
```

```resuelto
def poner_en_lugar(e, x, otra):
    if isinstance(e, Suma):
        return Suma(poner_en_lugar(e.a, x, otra), poner_en_lugar(e.b, x, otra))
    if isinstance(e, Producto):
        return Producto(poner_en_lugar(e.a, x, otra), poner_en_lugar(e.b, x, otra))
    return otra if e == x else e
```

En un texto habría que poner paréntesis alrededor de lo nuevo, y acordarse de por qué. En el árbol se cuelga en su sitio, y ya está bien. La fórmula de antes no se ha tocado: se ha hecho otra.

### ¿Son la misma?

`( x + 1 ) * ( x + 1 )` y `x * x + 2 * x + 1` valen siempre lo mismo, aunque no lo parezca. Escribe `valen_lo_mismo`, que recibe dos fórmulas con la letra x y dice si valen lo mismo para cualquier número.

No se pueden probar todos. Pero no hace falta: si dos fórmulas distintas tienen entre las dos n equis, pueden coincidir como mucho en n números. Con uno más, se sabe seguro.

Para calcular una, cambia la x en su texto: `calcular(str(e).replace("x", "3"))`.

```problema
clase: Combinarlo
casos: valen_lo_mismo(leer_formula("( x + 1 ) * ( x + 1 )"), leer_formula("x * x + 2 * x + 1")) = True; valen_lo_mismo(leer_formula("x * x"), leer_formula("x + x")) = False; valen_lo_mismo(leer_formula("2 * x"), leer_formula("x + x")) = True; valen_lo_mismo(leer_formula("x * x * x + 2 * x"), leer_formula("3 * x * x")) = False; valen_lo_mismo(leer_formula("x * x * x * x + 11 * x * x"), leer_formula("6 * x * x * x + 6 * x")) = False; valen_lo_mismo(leer_formula("x"), leer_formula("0")) = False; valen_lo_mismo(leer_formula("4"), leer_formula("4")) = True; valen_lo_mismo(leer_formula("4"), leer_formula("5")) = False
pista: Este código prueba con el 0, el 1 y el 2. Mira el cuarto caso: coinciden en los tres. ¿Cuántos hay que probar ahí?
pista: Cuenta las equis de las dos con `str(e).count("x")`, y prueba desde el 0 tantos números como equis haya, y uno más.
```

```empieza
def valen_lo_mismo(una, otra):
    for x in range(3):
        izquierda = calcular(str(una).replace("x", str(x)))
        derecha = calcular(str(otra).replace("x", str(x)))
        if izquierda != derecha:
            return False
    return True
```

```resuelto
def valen_lo_mismo(una, otra):
    equis = str(una).count("x") + str(otra).count("x")
    for x in range(equis + 1):
        izquierda = calcular(str(una).replace("x", str(x)))
        derecha = calcular(str(otra).replace("x", str(x)))
        if izquierda != derecha:
            return False
    return True
```

Es una demostración hecha a base de pruebas, y es correcta. Funciona porque las fórmulas con sumas y productos son polinomios, y dos polinomios distintos se cruzan pocas veces. Solo puede fallar si los números son enormes: `calcular` usa decimales, y los redondea. En la última ficha de la etapa hay otro camino: escribir las dos de la misma manera, y comparar.

### Uno que llega, uno que se junta

Quien la escribió pensó que, al llegar un signo nuevo, como mucho habrá uno esperando. En los cuatro casos de abajo acierta.

```rompe
casos: leer_formula("2 * x") = ( 2 * x ); leer_formula("1 + 2 + 3") = ( ( 1 + 2 ) + 3 ); leer_formula("2 * 3 + x") = ( ( 2 * 3 ) + x ); leer_formula("2 * ( x + 3 )") = ( 2 * ( x + 3 ) )
rompe: "2 + 3 * x"
vale: isinstance(texto, str) | Tiene que ser una fórmula, entre comillas.
pista: ¿Cuándo puede haber dos signos esperando a la vez?
pista: Cuando el segundo es más fuerte que el primero. ¿Cuántos hay que juntar entonces al llegar al final?
```

```rota
def leer_formula(texto):
    fuerza = {"(": 0, ")": 1, "+": 2, "*": 3}
    partes, signos = [], []
    for trozo in f"( {texto} )".split():
        if trozo not in fuerza:
            partes.append(trozo if trozo.isalpha() else int(trozo))
        elif trozo == "(":
            signos.append(trozo)
        else:
            if fuerza[signos[-1]] >= fuerza[trozo]:
                b, a = partes.pop(), partes.pop()
                partes.append(Suma(a, b) if signos.pop() == "+" else Producto(a, b))
            if trozo == ")":
                signos.pop()
            else:
                signos.append(trozo)
    return partes.pop()
```

Un `if` donde iba un `while`. Con `2 + 3 * x` junta el producto, y del 2 se olvida: devuelve `( 3 * x )`, que parece una respuesta normal. **Un `if` hace algo una vez; un `while`, mientras haga falta.** Cuando dudes entre los dos, busca un caso en el que haya que hacerlo dos veces seguidas.
