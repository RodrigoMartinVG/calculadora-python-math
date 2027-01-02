# Derivación simbólica
funcion: derivar
entradas: formula = "x * x + 3 * x"
llamada: derivar(leer_formula(formula), "x")
resumen: Recibe una fórmula y devuelve otra, que dice cuánto cambia la primera cuando cambia la x.
aprendes: a convertir unas reglas escritas en un libro en un programa que las aplica, una línea por regla.
siguiente: El resultado es correcto, pero está lleno de unos y de ceros: 1 por x, 0 por x… En la próxima, otra función lo repasa y quita lo que sobra.

## A mano

Tienes un huerto de 10 metros por 6. El vecino te deja correr dos vallas, las dos lo mismo. **¿Cuánta tierra ganas por cada metro?** Podrías calcular las dos áreas y restar. O mirar el dibujo.

```dibujo
huerto
```

Ganas dos tiras. La de la derecha mide lo que se ha corrido, multiplicado por los 6 metros de ancho. La de abajo, lo que se ha corrido, multiplicado por los 10 de largo. Y queda una esquina. Corre las vallas cada vez menos: la esquina desaparece mucho antes que las tiras. Al final se gana 6 + 10 = **16** por cada metro.

Eso es una derivada: cuánto cambia algo por cada poquito que cambia otra cosa. En la etapa 5 la medías en un punto, y salía un número. Aquí va a salir una fórmula, y bastan tres reglas:

1. **Una parte suelta.** La x cambia 1 por cada 1. Un número no cambia nunca: 0.
2. **Una suma.** Lo que cambia un lado, más lo que cambia el otro.
3. **Un producto.** Las dos tiras. Una es lo que cambia un lado, multiplicado por el otro lado entero. La otra, al revés.

Con `x * x + 3 * x`:

- Es una suma. Cada lado, por su cuenta.
- `x * x` da dos tiras: `1 * x` y `x * 1`.
- `3 * x`, otras dos: `0 * x` y `3 * 1`. La primera es 0, porque el 3 no crece.
- Todo junto: `1 * x + x * 1 + 0 * x + 3 * 1`. Quitando lo que sobra, `2 * x + 3`.

**Ahora tú.** Haz lo mismo con `5 * x + 2`. ¿Cuánto cambia por cada 1 que cambia la x? ¿Importa cuánto valga la x?

```respuesta
`0 * x + 5 * 1 + 0`. Quitando lo que sobra, **5**. Cambia 5 por cada 1, y **no importa** cuánto valga la x: en la fórmula que sale ya no está. Su dibujo es una recta, y sube siempre igual.
```

```datos
6 + 10 = 16
calcular(str(derivar(leer_formula("x * x + 3 * x"), "x")).replace("x", "10")) == 2 * 10 + 3 = True
str(simplificar(derivar(leer_formula("5 * x + 2"), "x"))) == "5" = True
```

## Predecir

Las tres reglas son las tres partes del programa. La fórmula llega ya leída, con sus partes en `e.a` y `e.b`.

```partes
2-3: Una suma: cada lado por su cuenta
4-7: Un producto: las dos tiras
8: Una parte suelta: 1 si es la x, y 0 si no
```

```predecir
pregunta: Haz las cuentas de lo que devuelve con `5 * x + 2`. ¿Cuánto es?
respuesta: 5
comprobar: da round(calcular(str(derivar(leer_formula("5 * x + 2"), "x")).replace("x", "1")))
si 7: El 2 no cambia nunca. ¿Qué devuelve la línea 8 con él?
si 6: Del producto salen dos tiras. En una, el 5 cambia 0.
pista: Son tres partes: las dos tiras del producto y lo que cambia el 2.
explicacion: Sale `0 * x + 5 * 1 + 0`, y eso es 5 valga lo que valga la x. Cada vez que la x sube 1, la fórmula sube 5.
```

```predecir
pregunta: ¿Cuántas veces se ejecuta la línea 2 con `x * x * x`?
respuesta: 5
comprobar: veces 2 derivar(leer_formula("x * x * x"), "x")
si 3: Esas son las x. También se llama con cada producto.
si 2: Esos son los productos. También se llama con cada x.
pista: Hay una llamada por cada parte del árbol. ¿Cuántas partes tiene?
explicacion: Tres x y dos productos. Pasa por cada parte una sola vez, así que una fórmula el doble de larga cuesta el doble.
```

```repaso
pregunta: ¿Cuánto vale la derivada de {formula} cuando la x es 1?
comprobar: da round(calcular(str(derivar(leer_formula({formula}), "x")).replace("x", "1")))
con: "4 * x + 9"; "x * x"; "7"; "x * x * x + x"; "( x + 1 ) * ( x + 2 )"; "3 * ( x + 5 )"; "2 * x * x + x"
pista: Busca primero el signo de fuera. Si es una suma, cada lado por su cuenta. Si es un producto, dos tiras.
explicacion: En cada producto, un lado cambia y el otro se queda entero, y luego al revés. Los números sueltos no suman nada, porque no cambian.
```

## Ejecutar

El árbol de la fórmula. Con borde azul, el camino hasta donde está ahora; en azul lleno, lo que ya está hecho. Debajo, lo que ya ha salido de cada parte y está esperando a que lo usen.

```frases
2 si isinstance(e, Suma): `{e}` es una suma.
2: `{e}` no es una suma.
3: Deriva cada lado por su cuenta, y suma lo que salga.
4 si isinstance(e, Producto): `{e}` es un producto: van a salir dos tiras.
4: Tampoco es un producto. Es una parte suelta.
5: Primera tira: lo que cambia `{e.a}`, multiplicado por `{e.b}` entero.
6: Ya tiene `{una}`. Segunda tira: `{e.a}` entero, multiplicado por lo que cambia `{e.b}`.
7: Junta las dos: `{una}` y `{otra}`.
8 si e == x: Es la {x}. Cambia 1 por cada 1.
8 si isinstance(e, str): La {e} no es la {x}. Se queda quieta: 0.
8: Un número no cambia nunca: 0.
fin si not isinstance(valor, Operacion): Devuelve {valor}. Era una parte suelta, y no había nada que juntar.
fin: Devuelve {valor}. Es otra fórmula, y nadie ha preguntado cuánto vale la {x}.
```

```pregunta
5 si not isinstance(e.a, Operacion) and not isinstance(e.b, Operacion): ¿Qué sale de derivar `{e}`?
opciones: {[str(Suma(Producto(int(e.a == x), e.b), Producto(e.a, int(e.b == x)))), str(Producto(int(e.a == x), int(e.b == x))), str(Suma(int(e.a == x), int(e.b == x)))][:: 1 if e.a == x else -1]}
respuesta: {str(Suma(Producto(int(e.a == x), e.b), Producto(e.a, int(e.b == x))))}
comprobar: {"( " + luego(7)["una"] + " + " + luego(7)["otra"] + " )"}
acierto: Sí, las dos tiras. En cada una cambia un lado, y el otro se queda entero.
fallo si " * " in dicha: Eso es solo la esquina: lo que cambia un lado, multiplicado por lo que cambia el otro. Faltan las dos tiras.
fallo: Esa es la regla de la suma. Aquí los dos lados se multiplican.
```

Toca el `+` de arriba para que sea un `*`. Ahora hay un producto de productos. ¿Cuántas x tiene el resultado?

## Entender

**Cada regla es una línea.** En un libro pone: «la derivada de una suma es la suma de las derivadas». La línea 3 dice lo mismo, con las mismas palabras. Se puede porque la fórmula está guardada con su forma. Saber qué regla toca es preguntar qué signo hay arriba.

**No calcula nada.** No sabe cuánto vale la x, ni lo pregunta. Cambia unas piezas por otras, y devuelve una fórmula nueva. La de antes sigue como estaba.

**La esquina no aparece.** Es lo que cambia un lado, multiplicado por lo que cambia el otro: un poquito de un poquito. Si las vallas se corren un centímetro, es un cuadrado de un centímetro. Por eso multiplicar las dos derivadas da mal: eso es la esquina, y lo que cuenta son las tiras.

**Para qué sirve.** Donde la derivada es positiva, la fórmula sube. Donde es negativa, baja. Y justo arriba del todo, cuando ya no sube y todavía no baja, vale 0. Así se encuentra lo más alto, lo más barato o lo más grande. Es lo que harás en el cierre de esta etapa.

```lineas
1: Recibe una fórmula ya leída, y la letra que cambia.
2: ¿El signo de arriba es una suma?
3: Otra suma, con cada lado ya derivado. Para derivar cada lado se llama a sí misma.
4: ¿Es un producto?
5: Una tira: el lado `a` derivado, y el lado `b` tal como estaba.
6: La otra, al revés.
7: La suma de las dos.
8: Queda una parte suelta. Si es la letra que cambia, 1. Si es un número u otra letra, 0.
```

## Cambiar

En `x * x * x * x` hay que derivar cuatro x. Con una potencia se haría de una vez. Escribe `derivar_con_potencias`, que también conoce `Potencia`: un lado es la base, y el otro, un número entero.

La regla: se pone delante el exponente, se le resta 1, y se multiplica por lo que cambia la base. De `x ^ 3` sale `( ( 3 * ( x ^ 2 ) ) * 1 )`.

```cambiar
funcion: derivar_con_potencias
pista: Es una regla más, así que es un `if` más. Lo que devuelve es un producto, y uno de sus lados es otro producto: el exponente por la nueva potencia.
casos: derivar_con_potencias(Potencia("x", 3), "x") = ( ( 3 * ( x ^ 2 ) ) * 1 ); derivar_con_potencias(Potencia(Suma("x", 1), 4), "x") = ( ( 4 * ( ( x + 1 ) ^ 3 ) ) * ( 1 + 0 ) ); derivar_con_potencias(Producto(5, Potencia("x", 2)), "x") = ( ( 0 * ( x ^ 2 ) ) + ( 5 * ( ( 2 * ( x ^ 1 ) ) * 1 ) ) ); derivar_con_potencias(Potencia("y", 2), "x") = ( ( 2 * ( y ^ 1 ) ) * 0 ); derivar_con_potencias(Suma("x", 7), "x") = ( 1 + 0 )
```

```inicio
class Potencia(Operacion):
    signo = "^"


def derivar_con_potencias(e, x):
    if isinstance(e, Suma):
        return Suma(derivar_con_potencias(e.a, x), derivar_con_potencias(e.b, x))
    if isinstance(e, Producto):
        una = Producto(derivar_con_potencias(e.a, x), e.b)
        otra = Producto(e.a, derivar_con_potencias(e.b, x))
        return Suma(una, otra)
    return 1 if e == x else 0
```

```solucion
class Potencia(Operacion):
    signo = "^"


def derivar_con_potencias(e, x):
    if isinstance(e, Suma):
        return Suma(derivar_con_potencias(e.a, x), derivar_con_potencias(e.b, x))
    if isinstance(e, Producto):
        una = Producto(derivar_con_potencias(e.a, x), e.b)
        otra = Producto(e.a, derivar_con_potencias(e.b, x))
        return Suma(una, otra)
    if isinstance(e, Potencia):
        menor = Potencia(e.a, e.b - 1)
        return Producto(Producto(e.b, menor), derivar_con_potencias(e.a, x))
    return 1 if e == x else 0
```

La clase nueva son dos líneas, porque todo lo demás lo hereda. Y la regla no es nueva: `x ^ 3` son tres x que se multiplican, así que salen tres tiras iguales, cada una de x por x. Por eso el 3 baja delante y queda un 2 arriba.

## Llevar al límite

```limite
derivar(leer_formula("7"), "x") = 0 | Correcto. Un número solo no cambia.
derivar(leer_formula("x * y"), "y") = ( ( 0 * y ) + ( x * 1 ) ) | Correcto. Con dos letras, cambia la que se le dice. La otra se queda quieta, como un número.
len(str(derivar(leer_formula(" * ".join(["x"] * 40)), "x"))) = 6865 | Falla. Son cuarenta x multiplicadas. El resultado es correcto, pero nadie va a leer 6865 letras.
derivar("x * x", "x") = 0 | Falla. Le has dado el texto, sin leerlo antes. Para ella es una parte suelta que no es la x.
```

```arreglo
caso: len(str(derivar(leer_formula(" * ".join(["x"] * 40)), "x")))
pista: Muchas veces no hace falta la fórmula. Basta con saber cuánto cambia en un punto. ¿Qué necesitas saber de cada lado para calcular las dos tiras?
idea: De cada parte, dos números a la vez: lo que vale y lo que cambia. Con los de los dos lados salen los de la suma y los del producto. No se escribe ninguna fórmula.
prueba: valor_y_cambio(leer_formula("x * x"), "x", {"x": 5}) = (25, 10); valor_y_cambio(leer_formula("x * y"), "x", {"x": 2, "y": 7}) = (14, 7); valor_y_cambio(leer_formula(" * ".join(["x"] * 40)), "x", {"x": 1}) = (1, 40); valor_y_cambio(leer_formula("7"), "x", {"x": 5}) = (7, 0)
cuesta: Da la respuesta en un solo punto. Para otro valor de la x hay que recorrer el árbol otra vez. Y hay que decir cuánto vale cada letra.
```

```arreglado
valor_y_cambio
```

```arreglo
caso: derivar("x * x", "x")
pista: Una letra suelta también es un texto. ¿En qué se diferencia de una fórmula sin leer?
idea: En que una letra está hecha solo de letras. Si llega un texto con espacios o con signos, alguien se ha olvidado de leerlo.
prueba: derivar_con_aviso("x * x", "x") = ValueError; derivar_con_aviso("x", "x") = 1; derivar_con_aviso("y", "x") = 0; derivar_con_aviso(leer_formula("x * x"), "x") = ( ( 1 * x ) + ( x * 1 ) )
cuesta: Solo mira lo que recibe, y no cada parte. A una `Suma("x * x", 3)` hecha a mano le pasaría lo mismo, y no avisaría.
```

```arreglado
derivar_con_aviso
```

**Ya sabes** pasar unas reglas de un libro a un programa, cuando lo que recibe tiene la misma forma que las reglas.

**Hoy** lo que hace `valor_y_cambio` se llama *derivación automática*. Es como aprenden las redes neuronales: la hacen librerías como PyTorch, con millones de letras a la vez y recorriendo el árbol en el otro sentido.

## Variantes

Con el arreglo de antes, son las tres maneras de derivar que se usan: con fórmulas, llevando dos números a la vez y mirando de cerca.

### Un caso por regla

Python tiene una forma de escribir «si es una suma, llama `a` y `b` a sus lados», y ponerlo todo en una línea.

```variante
funcion: derivar_con_match
tipo: Escrita de otra forma
llama: derivar_con_match(leer_formula(formula), "x")
mide: partes miradas = 2; partes miradas = 2
datos: "x * x + 3 * x"; "x * x * x * x"; "5"
compara: str(una) == str(otra)
iguales: True
```

```python-nuevo
`match`: Compara un valor con varias formas, de arriba abajo, y entra en la primera que encaja.
`case Suma(a=a, b=b)`: Encaja si es una `Suma`. De paso, guarda sus dos lados en `a` y en `b`.
`case _`: Encaja con cualquier cosa. Va el último.
```

```predecir
pregunta: ¿Cuántas veces se ejecuta la línea 10 con `x * x + 3 * x`?
respuesta: 4
comprobar: veces 10 derivar_con_match(leer_formula("x * x + 3 * x"), "x")
si 3: Esas son las x. ¿Dónde encaja el 3?
si 7: Esas son todas las partes. Las sumas y los productos encajan en otro caso.
pista: Ahí llega lo que no es ni una suma ni un producto.
explicacion: Las tres x y el 3. Para el `match` son lo mismo, una cosa suelta, y la línea 10 las distingue.
```

Hace lo mismo y en el mismo orden. Se lee mejor cuando las reglas son muchas: cada `case` es una regla, y se ve de un vistazo qué falta. Con dos, da igual.

### Mirando muy de cerca

La de la etapa 5: calcular un poco antes, calcular un poco después, y ver cuánto ha cambiado. No le importa cómo es la fórmula. Solo tiene que poder calcularla.

```variante
funcion: cambio_de_cerca
tipo: Otra idea
llama: cambio_de_cerca(leer_formula(formula), "x", 5)
mide: partes miradas = 2; veces que calcula la fórmula = 3 + 4
datos: "x * x + 3 * x"; "x * x * x * x"; "5"
compara: abs(calcular(str(una).replace("x", "5")) - otra) <= 0.001 * (1 + abs(otra))
iguales: "y" not in formula
```

```predecir
pregunta: Con `x * x * x` y la x en 2, ¿cuánto da `cambio_de_cerca`, redondeando?
respuesta: 12
comprobar: da round(cambio_de_cerca(leer_formula("x * x * x"), "x", 2))
si 8: Eso es lo que vale la fórmula. Se pregunta cuánto cambia.
si 6: Eso es 3 por 2. Las tiras son de x por x.
si 4: Eso es lo que mide una tira. ¿Cuántas salen?
pista: Un cubo que crece por tres caras. ¿Cuánto mide cada cara?
explicacion: Tres caras de 2 por 2. Da casi 12: en realidad, 12,000001. Por muy de cerca que se mire, aquí queda un poco de esquina.
```

Dos cuentas y ya está, sea como sea la fórmula. Y con `derivada`, la de la etapa 5, ni siquiera hace falta tenerla: basta con una función que dé números. A cambio, sale un número, no es exacto, y vale para un solo punto. Aquí, además, no puede haber otras letras, porque no se sabría cuánto valen.

### Cuál usar

| Si… | Usa |
|---|---|
| Quieres la fórmula | `derivar` |
| Tiene potencias | `derivar_con_potencias`, la de «Cambiar» |
| Vas a añadir muchas reglas | `derivar_con_match` |
| Solo necesitas el número, y exacto | `valor_y_cambio`, un arreglo de «Llevar al límite» |
| Te vale aproximado, y solo hay una letra | `cambio_de_cerca` |
| No tienes la fórmula, solo una función | `derivada`, de la etapa 5 |
| La fórmula la escribe otra persona | `derivar_con_aviso`, el otro arreglo |
| Hay raíces, senos o divisiones | `sympy.diff`: lo que sigue, «En la práctica» |

## En la práctica

Para trabajar con fórmulas en Python se usa `sympy`. Las letras se crean una vez, y después se escribe como siempre.

### Lo que se usa

```python
import sympy

x = sympy.Symbol("x")
formula = x**2 + 3 * x
cambio = sympy.diff(formula, x)
print(cambio)

f = sympy.lambdify(x, cambio)
print(f(10))
```

```salida
2*x + 3
23
```

```python-nuevo
`sympy.Symbol()`: Una letra que no vale nada. Al operar con ella sale una fórmula, y no un número.
`sympy.diff()`: La derivada de una fórmula.
`sympy.lambdify()`: Convierte una fórmula en una función de Python, para darle números.
```

### Qué hace distinto

Las reglas son las mismas que las tuyas. Cada clase de `sympy` sabe derivarse, igual que aquí cada clase tiene su `if`. Cambian dos cosas. Conoce muchas más, y según deriva va quitando lo que sobra:

```python
import sympy

x = sympy.Symbol("x")
print(sympy.diff(sympy.sin(x) * sympy.sqrt(x), x))
print(sympy.diff((x + 1) ** 100, x))
```

```salida
sqrt(x)*cos(x) + sin(x)/(2*sqrt(x))
100*(x + 1)**99
```

```python-nuevo
`sympy.sin()`: El seno de una fórmula.
`sympy.sqrt()`: La raíz cuadrada de una fórmula.
```

### Cuánto se gana

```ventaja
pregunta: Con treinta paréntesis multiplicados, ¿cuánto más rápida será `sympy`?
una: derivar(tuya, "x")
otra: sympy.diff(suya, x)
crece: paréntesis
con: 3, 10, 30
hasta: 60
importa: import sympy
prepara: texto = " * ".join(f"( x + {k} )" for k in range(1, n + 1))
prepara: x = sympy.Symbol("x")
prepara: tuya, suya = leer_formula(texto), sympy.sympify(texto)
compara: abs(calcular(str(una).replace("x", "1")) / float(otra.subs(x, 1)) - 1) < 0.001
da: 0.0001 a 0.3
al crecer: pierde siempre
explicacion: Pierde, y por muchísimo. La tuya solo pega piezas. `sympy` comprueba cada una, junta las que son iguales, las ordena y las guarda por si vuelven a salir. No se usa porque sea rápida: se usa por todo lo que sabe. Y una derivada se hace una sola vez.
```

### Qué límites quita

```destinos
len(str(derivar(leer_formula(" * ".join(["x"] * 40)), "x"))) = 6865 → str(sympy.diff(sympy.Symbol("x") ** 40)) = '40*x**39' | Desaparece | Ocho letras.
derivar("x * x", "x") = 0 → str(sympy.diff("x * x", "x")) = '2*x' | Desaparece | Si le das un texto, lo lee antes. Pero por dentro usa `eval`: solo con textos tuyos.
```

### Una costumbre: comprobar con números lo que has hecho con letras

¿Cómo sabes que una derivada está bien? Mirarla no basta. Pero hay otra manera de llegar al mismo sitio, la de la etapa 5, que no usa ninguna regla. Si las dos coinciden en unos cuantos puntos, es muy difícil que estén mal las dos:

```python
from algoritmos import calcular, derivada, derivar, leer_formula

texto = "( x + 1 ) * ( x * x + 2 )"
cambio = str(derivar(leer_formula(texto), "x"))


def f(x):
    return calcular(texto.replace("x", str(x)))


for x in [0, 3, 7.5]:
    con_reglas = calcular(cambio.replace("x", str(x)))
    de_cerca = derivada(f, x)
    print(x, con_reglas, round(de_cerca, 4))
```

```salida
0 2.0 2.0
3 35.0 35.0
7.5 185.75 185.75
```

Vale para cualquier cosa que se pueda hacer por dos caminos. El segundo puede ser lento y aproximado: solo está para vigilar al primero.

### Cuándo escribir la tuya

Para derivar fórmulas, `sympy`. Para derivar un programa con millones de números, PyTorch o JAX. Pero el camino de esta ficha se usa en muchos otros sitios: cada vez que unas reglas dicen «si tiene esta forma, cámbialo por esta otra». Así traducen los compiladores, y así arreglan tu código los programas que le dan formato.

## Resolver

Cuatro problemas, de menos a más, y al final una función con un fallo, para romperla. No hacen falta para seguir.

Para saber lo que vale una fórmula en un punto, cambia la letra en su texto y calcúlalo: `calcular(str(e).replace("x", "3"))`.

### Dónde está y a qué velocidad va

La altura de una pelota, en metros, es `20 * t + -5 * t * t`, y t son los segundos que han pasado. Su velocidad es lo que cambia la altura. Escribe `como_se_mueve`, que recibe una fórmula con la letra t y un momento, y devuelve dos números: dónde está y a qué velocidad va.

```problema
clase: Usarlo
casos: como_se_mueve("20 * t + -5 * t * t", 1) = (15.0, 10.0); como_se_mueve("20 * t + -5 * t * t", 2) = (20.0, 0.0); como_se_mueve("20 * t + -5 * t * t", 3) = (15.0, -10.0); como_se_mueve("4 * t", 5) = (20.0, 4.0); como_se_mueve("t * t + 7", 3) = (16.0, 6.0)
pista: Este código divide lo que ha subido entre el tiempo que ha pasado. Eso es la velocidad media de todo el viaje, y no la que lleva en ese momento.
pista: La velocidad de ese momento es la derivada, con la t cambiada por ese número.
```

```empieza
def como_se_mueve(formula, momento):
    donde = leer_formula(formula)
    altura = calcular(str(donde).replace("t", str(momento)))
    return altura, altura / momento
```

```resuelto
def como_se_mueve(formula, momento):
    donde = leer_formula(formula)
    rapidez = derivar(donde, "t")
    altura = calcular(str(donde).replace("t", str(momento)))
    return altura, calcular(str(rapidez).replace("t", str(momento)))
```

A los 2 segundos está a 20 metros y su velocidad es 0: es el punto más alto. A los 3, la velocidad es negativa, porque baja. Una fórmula dice dónde está, y su derivada, hacia dónde va.

### ¿Viene de ahí?

Derivar es fácil. Ir al revés, saber de qué fórmula viene una derivada, es mucho más difícil. Pero si alguien te da una respuesta, comprobarla es fácil. Escribe `es_su_derivada`, que recibe dos fórmulas en texto, con la letra x, y dice si la segunda es la derivada de la primera.

Las dos pueden estar escritas de maneras distintas. Compáralas por lo que valen, con la x desde 0 hasta 9.

```problema
clase: Darle la vuelta
casos: es_su_derivada("x * x * x", "3 * x * x") = True; es_su_derivada("x * x + 7", "2 * x") = True; es_su_derivada("x * x", "x") = False; es_su_derivada("x * x", "3 * x") = False; es_su_derivada("x * x", "18") = False; es_su_derivada("x * x * x * x", "12 * x * x + -8 * x") = False; es_su_derivada("x * x * x", "3 * x") = False; es_su_derivada("5", "0") = True; es_su_derivada("( x + 1 ) * ( x + 1 )", "2 * ( x + 1 )") = True
pista: Este código compara los dos textos. ¿Qué texto sale de derivar `x * x`?
pista: `( ( 1 * x ) + ( x * 1 ) )` y `2 * x` valen lo mismo, y no se escriben igual. Cambia la x por un número en las dos, calcula, y repite con los demás.
```

```empieza
def es_su_derivada(formula, cambio):
    buena = derivar(leer_formula(formula), "x")
    return str(buena) == str(leer_formula(cambio))
```

```resuelto
def es_su_derivada(formula, cambio):
    buena = str(derivar(leer_formula(formula), "x"))
    for x in range(10):
        una = calcular(buena.replace("x", str(x)))
        otra = calcular(cambio.replace("x", str(x)))
        if una != otra:
            return False
    return True
```

Fíjate en el segundo caso. `x * x + 7` y `x * x` tienen la misma derivada, porque el 7 no cambia. Así que al ir hacia atrás nunca se sabe qué número había suelto. Hay muchos problemas así: difíciles de resolver, y fáciles de comprobar.

### ¿Qué número conviene mover?

El precio de una mudanza depende de varias cosas: `cajas * pisos * 2 + km`. Escribe `pendientes`, que recibe la fórmula en texto y un diccionario con lo que vale ahora cada palabra. Devuelve otro diccionario: para cada una, cuánto cambia el total si solo cambia esa.

```problema
clase: Darle la vuelta
casos: pendientes("cajas * pisos * 2 + km", {"cajas": 30, "pisos": 4, "km": 50}) = {"cajas": 8.0, "pisos": 60.0, "km": 1.0}; pendientes("x * x + y", {"x": 4, "y": 1}) = {"x": 8.0, "y": 1.0}; pendientes("2 * a + 7", {"a": 1, "b": 9}) = {"a": 2.0, "b": 0.0}; pendientes("a * ab", {"a": 3, "ab": 5}) = {"a": 5.0, "ab": 3.0}
pista: Este código sube cada número en 1 y mira lo que cambia el total. Con `x * x` da 9, y la respuesta es 8: se ha colado la esquina.
pista: Deriva la fórmula una vez por cada palabra. Para calcular lo que sale, parte el texto con `split()` y cambia cada palabra entera por su valor.
```

```empieza
def vale(texto, datos):
    return calcular(" ".join([str(datos.get(trozo, trozo)) for trozo in texto.split()]))


def pendientes(formula, valores):
    cambios = {}
    for letra in valores:
        movidos = valores | {letra: valores[letra] + 1}
        cambios[letra] = vale(formula, movidos) - vale(formula, valores)
    return cambios
```

```resuelto
def vale(texto, datos):
    return calcular(" ".join([str(datos.get(trozo, trozo)) for trozo in texto.split()]))


def pendientes(formula, valores):
    e = leer_formula(formula)
    return {letra: vale(str(derivar(e, letra)), valores) for letra in valores}
```

Un piso menos ahorra 60, y una caja menos, 8. Ya sabes por dónde empezar. Así aprende una red neuronal: tiene una fórmula que dice cuánto se equivoca, calcula las pendientes de todos sus números, y mueve cada uno un poco hacia donde el error baja.

### Bajar hasta el cero

En la etapa 5 viste el método de Newton: desde un punto de la curva se baja en línea recta hasta el suelo, y se repite desde ahí. Le hacía falta la pendiente, y la medías de cerca. Ahora la tienes exacta. Escribe `donde_vale_cero`, que recibe una fórmula en texto y por dónde empezar, y da 20 pasos.

Cada paso lleva de `x` a `x - altura / pendiente`.

```problema
clase: Combinarlo
casos: donde_vale_cero("x * x + -2", 1) = 1.4142135623730951; donde_vale_cero("x * x * x + -27", 2) = 3.0; donde_vale_cero("2 * x + -8", 1) = 4.0; donde_vale_cero("x * x + -2", -1) = -1.4142135623730951
pista: Este código calcula la pendiente una sola vez, al principio. Pero la x se mueve, y en otro punto la pendiente es otra.
pista: La fórmula de la pendiente sí se hace una sola vez, fuera del bucle. Lo que va dentro es calcular cuánto vale en la x de ahora.
```

```empieza
def donde_vale_cero(formula, x):
    cambio = str(derivar(leer_formula(formula), "x"))
    pendiente = calcular(cambio.replace("x", str(x)))
    for _ in range(20):
        altura = calcular(formula.replace("x", str(x)))
        x = x - altura / pendiente
    return x
```

```resuelto
def donde_vale_cero(formula, x):
    cambio = str(derivar(leer_formula(formula), "x"))
    for _ in range(20):
        altura = calcular(formula.replace("x", str(x)))
        pendiente = calcular(cambio.replace("x", str(x)))
        x = x - altura / pendiente
    return x
```

Has juntado tres fichas: leer una fórmula, derivarla y usar las dos para encontrar un número. Derivar se hace una vez, y calcular, muchas. Por eso merece la pena tener la fórmula, en lugar de medir de cerca en cada paso.

### Las letras cambian

Quien la escribió tenía esta regla en la cabeza: «un número no cambia, y una letra, sí». En los cuatro casos de abajo acierta.

```rompe
casos: derivar(leer_formula("x * x"), "x") = ( ( 1 * x ) + ( x * 1 ) ); derivar(leer_formula("5 * x + 2"), "x") = ( ( ( 0 * x ) + ( 5 * 1 ) ) + 0 ); derivar(leer_formula("x"), "x") = 1; derivar(leer_formula("7"), "x") = 0
rompe: leer_formula("x * y"), "x"
vale: not isinstance(e, str) or e.isalpha() | Una fórmula hay que leerla antes, con `leer_formula`.
pista: ¿Para qué sirve la `x` que recibe la función? Búscala en el código.
pista: La última línea no la usa. ¿Qué fórmulas no has probado todavía?
```

```rota
def derivar(e, x):
    if isinstance(e, Suma):
        return Suma(derivar(e.a, x), derivar(e.b, x))
    if isinstance(e, Producto):
        una = Producto(derivar(e.a, x), e.b)
        otra = Producto(e.a, derivar(e.b, x))
        return Suma(una, otra)
    return 1 if isinstance(e, str) else 0
```

Con una sola letra, «es una letra» y «es la que cambia» son lo mismo. Con dos, ya no. **Si una función recibe un dato y no lo usa, algo falla:** o sobra el dato, o falta un caso en el que importe.
