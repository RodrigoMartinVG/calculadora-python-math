# Python básico

resumen: Las piezas del lenguaje, en el orden en que se aprenden.
algoritmos:
librerias:

Lo que se usa en cualquier programa. Al final está cada palabra que explican las fichas, con el sitio donde sale.

¿No has programado nunca? [El tour de Python](/tour) explica estas piezas de una en una y en orden.

¿Ya programas en JavaScript o Java? Empieza por [lo que ya sabes, escrito en Python](python#lo-que-ya-sabes-escrito-en-python).

# Guardar y enseñar

## Cambiar dos variables entre sí

A la derecha se calcula todo antes de guardar nada. Por eso no se pierde ningún valor.

```python
a, b = 48, 18
a, b = b, a
print(a, b)
```

```salida
18 48
```

## Juntar texto y números

Con una `f` delante de las comillas, lo que va entre llaves se calcula.

```python
a, b = 48, 18
print(f"El mayor divisor común de {a} y {b} es {mcd(a, b)}")
```

```salida
El mayor divisor común de 48 y 18 es 6
```

## Redondear al enseñar un número

`:.2f` quiere decir con dos decimales. El número no cambia, solo cómo se ve.

```python
x = 2 / 3
print(f"{x:.2f}")
print(round(x, 4))
```

```salida
0.67
0.6667
```

## Saber de qué tipo es algo

El tipo dice qué se puede hacer con un valor. `3` es un número, y `"3"`, un texto: por eso `+` suma en un caso y pega en el otro. Se pasa de uno a otro con `int()`, `float()` o `str()`.

```python
for valor in [3, 3.0, "3", True, None, [3], (3,), {3}, {"a": 3}]:
    print(type(valor).__name__, valor)
print(3 + 3, "3" + "3", int("3") + 3)
```

```salida
int 3
float 3.0
str 3
bool True
NoneType None
list [3]
tuple (3,)
set {3}
dict {'a': 3}
6 33 6
```

## Pasar un texto a número

Lo que llega de un archivo o se corta de una frase es texto, aunque se vean cifras. `int` lo convierte en un número entero y `float`, en uno con decimales. Una coma decimal hay que cambiarla antes por un punto.

```python
print(int("42") + 1)
print(float("3.5") * 2)
print(float("3,5".replace(",", ".")))
print(str(42) + " kilos")
```

```salida
43
7.0
3.5
42 kilos
```

## Pedir un dato a quien usa el programa: input

Aquí `input` no funciona: la web no puede parar Python a esperar lo que escriba el usuario. Pon el valor arriba, cámbialo y ejecuta otra vez.

En tu ordenador, `input` hace la pregunta y espera. Siempre da un texto: para hacer cuentas, pásalo por `int` o `float`.

```python
# En tu ordenador: edad = int(input("¿Cuántos años tienes? "))
edad = 34
print("El año que viene,", edad + 1)
```

```salida
El año que viene, 35
```

## Instalar o traer una librería: pip

Aquí no hay que instalar nada. Las corrientes, como `numpy` o `pandas`, se descargan solas al ejecutar su `import`. Para otra, en Consulta está «Traer otra librería».

En tu ordenador se instalan una vez, en la terminal: `pip install numpy`.

```python
import numpy as np

print(np.sqrt(16))
```

```salida
4.0
```

# Cuando algo falla

## Leer un mensaje de error

Dice primero la clase de error, y detrás, qué pasó. El laboratorio añade en qué línea y lo que suele ser.

Fuera de aquí, Python escribe varias líneas, y se empieza por la última, que es esa. Las de arriba dicen dónde: la de más abajo es la línea que falló, y la de encima, quien la llamó.

| Dice | Suele ser |
|---|---|
| `NameError` | Un nombre mal escrito, un bloque que falta por ejecutar, o algo que solo existe [dentro de una función](python#que-se-ve-dentro-y-fuera-de-una-funcion) |
| `UnboundLocalError` | Dentro de una función se usa una variable [que aún no tiene valor ahí](python#cambiar-una-variable-de-fuera-desde-una-funcion) |
| `SyntaxError` | Falta un paréntesis, unas comillas o los dos puntos |
| `IndentationError` | La sangría: hay espacios de más o de menos al comienzo de una línea |
| `TypeError` | Dos cosas que no casan, porque son de [distinto tipo](python#saber-de-que-tipo-es-algo), o un dato de menos |
| `AttributeError` | Detrás de un punto se pide algo que ese dato no tiene. Si habla de `NoneType`, una función no devolvió nada |
| `ValueError` | El tipo está bien y el valor no: `int("hola")` |
| `IndexError` y `KeyError` | Se pide una casilla o un nombre que no está |
| `ZeroDivisionError` | Se divide entre 0 |
| `RecursionError` | Una función se llama a sí misma y nunca llega al [caso que para](python#escribir-una-funcion-recursiva) |
| `ModuleNotFoundError` | El nombre de la librería está mal, o hay que [traerla](python#instalar-o-traer-una-libreria-pip) |
| `FileNotFoundError` | No hay un archivo que se llame así |

```python
notas = [7, 9]
try:
    print(notas[5])
except IndexError as error:
    print(type(error).__name__, "→", error)
```

```salida
IndexError → list index out of range
```

# Decidir y repetir

## Elegir entre varios casos

Se prueban en orden, y solo se ejecuta el primero que se cumple.

```python
n = 0
if n > 0:
    print("positivo")
elif n < 0:
    print("negativo")
else:
    print("cero")
```

```salida
cero
```

## Pedir dos condiciones a la vez

`and` pide que se cumplan las dos, y `or`, que se cumpla alguna. `not` le da la vuelta.

```python
n = 15
print(n > 10 and n % 2 == 1)
print(n < 0 or n > 100)
print(10 < n < 20)
```

```salida
True
False
True
```

## Elegir o preguntar en una sola línea

`A if pregunta else B` da una cosa o la otra, y cabe dentro de una cuenta. `all` dice si se cumplen todas, y `any`, si se cumple alguna. Las dos se paran en cuanto saben la respuesta.

```python
nota = 7
print("aprobado" if nota >= 5 else "suspenso")

notas = [7, 4, 9]
print(all(n >= 5 for n in notas), any(n >= 9 for n in notas))
print(0 <= nota <= 10)
```

```salida
aprobado
False True
True
```

## Elegir según la forma de un dato: match

Cada `case` describe una forma, y de paso le saca las piezas. `_` es cualquier otra cosa. Para comparar un valor con otro basta con `if`.

```python
def area(figura):
    match figura:
        case ["círculo", radio]:
            return 3.14 * radio**2
        case ["rectángulo", ancho, alto] if ancho > 0 and alto > 0:
            return ancho * alto
        case _:
            return None


print(area(["círculo", 2]), area(["rectángulo", 3, 4]), area(["punto"]))
```

```salida
12.56 12 None
```

## Repetir algo un número de veces

`range(5)` da 0, 1, 2, 3 y 4: empieza en 0 y no llega al 5.

```python
for i in range(5):
    print(i * i)
```

```salida
0
1
4
9
16
```

## Repetir mientras se cumpla algo

Dentro tiene que cambiar algo. Si no, no termina nunca.

```python
n = 100
while n > 1:
    n = n // 2
    print(n)
```

```salida
50
25
12
6
3
1
```

## Salir de un bucle antes de tiempo

`break` termina el bucle. `continue` pasa a la vuelta siguiente sin hacer el resto.

```python
for n in range(100, 200):
    if n % 2 == 0:
        continue
    if es_primo(n):
        print("El primer primo después de 100 es", n)
        break
```

```salida
El primer primo después de 100 es 101
```

# Listas

## Crear una lista con una cuenta

Dentro de los corchetes va primero qué se guarda, y después, para qué valores.

```python
cuadrados = [n * n for n in range(1, 6)]
print(cuadrados)
```

```salida
[1, 4, 9, 16, 25]
```

## Quedarse con los que cumplen algo

El `if` del final decide cuáles entran.

```python
primos = [n for n in range(30) if es_primo(n)]
print(primos)
```

```salida
[2, 3, 5, 7, 11, 13, 17, 19, 23, 29]
```

## Añadir y quitar elementos

`append` añade al final. `pop` quita el último y lo da. `insert` pone uno en la posición que digas.

```python
lista = [1, 2, 3]
lista.append(4)
ultimo = lista.pop()
lista.insert(0, 99)
print(lista, ultimo)
```

```salida
[99, 1, 2, 3] 4
```

## Recorrer una lista sabiendo la posición

`enumerate` da cada elemento con su posición, que empieza en 0.

```python
for i, letra in enumerate("sol"):
    print(i, letra)
```

```salida
0 s
1 o
2 l
```

## Recorrer dos listas a la vez

`zip` las empareja, y se para en la más corta.

```python
for nombre, edad in zip(["Ana", "Luis"], [31, 27]):
    print(nombre, edad)
```

```salida
Ana 31
Luis 27
```

## Coger un trozo de una lista

Desde una posición hasta justo antes de otra. Con −1 se cuenta desde el final.

```python
lista = [10, 20, 30, 40, 50]
print(lista[1:3])
print(lista[:2], lista[2:])
print(lista[-1])
```

```salida
[20, 30]
[10, 20] [30, 40, 50]
50
```

## Copiar una lista de verdad

Con `=` no se copia: son dos nombres para la misma lista. Se copia con `list(a)` o con `a[:]`. Para una lista de listas hace falta `deepcopy`.

```python
from copy import deepcopy

a = [1, 2]
igual = a
copia = list(a)
a.append(3)
print(igual, copia)

tabla = [[1, 2], [3, 4]]
otra = deepcopy(tabla)
tabla[0][0] = 99
print(otra)
```

```salida
[1, 2, 3] [1, 2]
[[1, 2], [3, 4]]
```

# Textos

## Separar un texto en trozos

`split` corta y `join` junta. `int` convierte un texto en número.

```python
texto = "3, 14, 15"
numeros = [int(trozo) for trozo in texto.split(",")]
print(numeros)
print("-".join(["a", "b", "c"]))
```

```salida
[3, 14, 15]
a-b-c
```

## Recorrer un texto letra a letra

Un texto se recorre como una lista. Lo que no se puede es cambiarle una letra: se crea otro.

```python
frase = "algoritmo"
print(sum(letra in "aeiou" for letra in frase))
print(frase.upper(), frase[::-1], frase.replace("o", "0"))
```

```salida
4
ALGORITMO omtirogla alg0ritm0
```

# Diccionarios y conjuntos

## Apuntar cosas por su nombre: un diccionario

Guarda parejas de clave y valor. `get` evita el error cuando la clave no está.

```python
precios = {"pan": 2, "leche": 3}
precios["café"] = 5
print(precios["pan"])
print(precios.get("té", 0))
for cosa, precio in precios.items():
    print(cosa, precio)
```

```salida
2
0
pan 2
leche 3
café 5
```

## Guardar cosas sin repetir: un conjunto

Mira muy rápido si algo está dentro. `&` da lo que tienen en común y `-`, lo que solo está en el primero.

```python
pares = {2, 4, 6, 8, 10}
triples = {3, 6, 9}
print(6 in pares)
print(pares & triples, triples - pares)
```

```salida
True
{6} {9, 3}
```

# Funciones

## Escribir una función

Lo que va después del `=` se usa cuando no se da ese dato. Con comas se devuelven varias cosas.

```python
def repartir(total, entre=2):
    return total // entre, total % entre


print(repartir(17))
parte, sobra = repartir(17, 5)
print(parte, sobra)
```

```salida
(8, 1)
3 2
```

## Escribir una función en una línea: lambda

Sirve para una cuenta corta que se usa una sola vez, casi siempre para dársela a otra función. Antes de los dos puntos va lo que recibe, y después, lo que devuelve. Si se va a usar más veces, mejor `def`.

```python
notas = {"Ana": 7, "Leo": 9, "Eva": 4}
print(sorted(notas, key=lambda nombre: notas[nombre]))
print(max([3, -8, 5], key=lambda n: n * n))
```

```salida
['Eva', 'Ana', 'Leo']
-8
```

## Recibir cuantos datos quieran darle: el asterisco

En la línea del `def`, `*numeros` los recoge todos juntos, y `**datos`, los que se dan con su nombre. Al llamar hacen lo contrario: reparten una lista o un diccionario.

```python
def suma(*numeros):
    return sum(numeros)


def ficha(**datos):
    return datos


v = [4, 5]
print(suma(1, 2, 3), suma(*v), ficha(nombre="Ana", nota=7))
print(*v, sep=" y ")
```

```salida
6 9 {'nombre': 'Ana', 'nota': 7}
4 y 5
```

## Explicar qué hace una función

La primera línea, entre tres comillas, sale al pedir ayuda con `help`. Detrás de cada dato puede ir su tipo, y detrás de `->`, el de lo que devuelve. Son notas: Python no las comprueba.

```python
def media(notas: list[float]) -> float:
    """La media de una lista que no esté vacía."""
    return sum(notas) / len(notas)


print(media([7, 8]))
print(media.__doc__)
```

```salida
7.5
La media de una lista que no esté vacía.
```

## Qué se ve dentro y fuera de una función

Lo que se crea dentro de una función solo existe ahí, y desaparece cuando termina. De dentro sale lo que devuelve `return`. Desde dentro sí se puede leer lo de fuera.

Aquí hay dos variables que se llaman `total`, y no se estorban. A la de dentro se la llama local, y a la de fuera, global.

```python
iva = 21
total = 100


def con_iva(precio):
    total = precio + precio * iva / 100
    return total


print(con_iva(50))
print(total)
```

```salida
60.5
100
```

## Cambiar una variable de fuera desde una función

Lo normal es recibir el valor y devolver el nuevo. Si dentro hay un `=` con ese nombre, Python entiende que la variable es de la función, y la de fuera no cuenta. Por eso `vueltas = vueltas + 1` falla.

Una lista o un diccionario de fuera sí se cambian desde dentro: `append` no crea otra lista. También existe `global vueltas`. Se usa poco, porque luego cuesta saber quién cambió qué.

```python
vueltas = 0
apuntes = []


def mal():
    vueltas = vueltas + 1


def una_mas(cuantas):
    apuntes.append("una vuelta")
    return cuantas + 1


try:
    mal()
except UnboundLocalError as error:
    print("No se pudo:", error)

vueltas = una_mas(vueltas)
print(vueltas, apuntes)
```

```salida
No se pudo: cannot access local variable 'vueltas' where it is not associated with a value
1 ['una vuelta']
```

## Escribir una función recursiva

Es una función que se llama a sí misma. Resuelve un caso más pequeño, y hay uno que ya no se llama. Sin ese caso no terminaría.

```python
def factorial(n):
    if n == 0:
        return 1
    return n * factorial(n - 1)


print(factorial(5))
```

```salida
120
```

## Dar valores de uno en uno: yield

Con `return` una función acaba. Con `yield` da un valor y se queda en pausa hasta que le piden otro. Así puede no tener final, y no hace falta guardar nada.

Se recorre una sola vez: después está vacía. Lo mismo pasa con una lista escrita entre paréntesis, `(n * n for n in range(5))`.

```python
from itertools import islice


def multiplos(n):
    actual = n
    while True:
        yield actual
        actual = actual + n


print(list(islice(multiplos(7), 4)))
for m in multiplos(30):
    if m > 100:
        print("El primero que pasa de 100:", m)
        break
```

```salida
[7, 14, 21, 28]
El primero que pasa de 100: 120
```

## Añadirle algo a una función: la arroba

Un decorador recibe una función y da otra, que hace lo mismo y algo más. Con `@contada` encima del `def`, el nombre pasa a ser la nueva. Python trae algunos: `@cache`, de `functools`, recuerda lo que ya se calculó.

```python
from functools import wraps


def contada(f):
    @wraps(f)  # conserva su nombre y su explicación
    def nueva(*datos):
        nueva.veces += 1
        return f(*datos)

    nueva.veces = 0
    return nueva


@contada
def fib(n):
    return n if n < 2 else fib(n - 1) + fib(n - 2)


print(fib(10), "en", fib.veces, "llamadas")
```

```salida
55 en 177 llamadas
```

## Avisar de un dato que no sirve

`raise` detiene la función y dice por qué. Es mejor que devolver un número equivocado. Con `try` se puede seguir adelante.

```python
def inverso(x):
    if x == 0:
        raise ValueError("el 0 no tiene inverso")
    return 1 / x


try:
    print(inverso(4))
    print(inverso(0))
except ValueError as error:
    print("No se pudo:", error)
```

```salida
0.25
No se pudo: el 0 no tiene inverso
```

## Seguir adelante aunque algo falle

Si en `try` salta un error, se pasa a `except` y el programa no se para. Se pone el nombre del error que esperas, y no otro: así los demás se siguen viendo.

```python
def en_numero(texto):
    try:
        return float(texto)
    except ValueError:
        return None


print([en_numero(x) for x in ["3.5", "siete", "12"]])
```

```salida
[3.5, None, 12.0]
```

## Hacer algo siempre, falle o no: finally y with

Lo de `finally` se ejecuta al salir, vaya bien o mal. `with` es la forma corta: lo que hay que cerrar se cierra solo, como un archivo. Para escribir un `with` propio, lo que va antes de `yield` se hace al entrar, y lo de `finally`, al salir.

```python
from contextlib import contextmanager


@contextmanager
def tarea(nombre):
    print("Empieza", nombre)
    try:
        yield
    finally:
        print("Acaba", nombre)


try:
    with tarea("la cuenta"):
        print(1 / 0)
except ZeroDivisionError:
    print("No se pudo")
```

```salida
Empieza la cuenta
Acaba la cuenta
No se pudo
```

# Objetos

## Crear una clase

Una clase dice qué lleva dentro cada objeto, en `__init__`, y qué sabe hacer. `self` es el objeto que está trabajando.

```python
class Cuenta:
    def __init__(self, nombre, dinero=0):
        self.nombre = nombre
        self.dinero = dinero

    def ingresar(self, cuanto):
        self.dinero += cuanto

    def __repr__(self):
        return f"{self.nombre}: {self.dinero} €"


ana = Cuenta("Ana")
ana.ingresar(30)
print(ana, ana.dinero)
```

```salida
Ana: 30 € 30
```

## Crear una clase que solo guarda datos

Para lo que va siempre junto, como el título y las páginas de un libro. Con `@dataclass` encima, Python escribe por ti cómo se crea, cómo se enseña y cuándo dos son iguales.

Solo dices qué datos lleva. Detrás de cada uno va su tipo, que es para quien lo lee: Python no lo comprueba.

| Se escribe | Para qué |
|---|---|
| `@dataclass(order=True)` | Se pueden ordenar. Mira los datos en el orden en que están |
| `@dataclass(frozen=True)` | No se pueden cambiar, y sirven de clave en un diccionario |
| `notas: list = field(default_factory=list)` | Una lista vacía nueva para cada uno. Con `= []` da un error |

```python
from dataclasses import dataclass, field


@dataclass
class Libro:
    titulo: str
    paginas: int
    notas: list = field(default_factory=list)


uno = Libro("Momo", 304)
print(uno == Libro("Momo", 304))
uno.notas.append("releer")
print(uno)
```

```salida
True
Libro(titulo='Momo', paginas=304, notas=['releer'])
```

## Pedir una cuenta como si fuera un dato

Con `@property` encima, una función de la clase se pide sin paréntesis. Se calcula cada vez, así que no se queda atrás cuando cambia lo demás.

```python
class Rectangulo:
    def __init__(self, ancho, alto):
        self.ancho = ancho
        self.alto = alto

    @property
    def area(self):
        return self.ancho * self.alto


r = Rectangulo(3, 4)
r.ancho = 10
print(r.area)
```

```salida
40
```

## Cerrar la lista de opciones: Enum

Dice qué valores puede tener algo, y ninguno más. Con un texto, una errata no da ningún error. Con `Enum`, Python avisa de que ese nombre no existe.

```python
from enum import Enum


class Palo(Enum):
    OROS = 1
    COPAS = 2
    ESPADAS = 3
    BASTOS = 4


carta = Palo.COPAS
print(carta == Palo.COPAS, carta.name, carta.value)
print([palo.name for palo in Palo])
```

```salida
True COPAS 2
['OROS', 'COPAS', 'ESPADAS', 'BASTOS']
```

## Que entienda +, == y los demás signos

Cada signo tiene su método. Estos son los que más se usan.

```python
class Punto:
    def __init__(self, x, y):
        self.x, self.y = x, y

    def __add__(self, otro):  # +
        return Punto(self.x + otro.x, self.y + otro.y)

    def __eq__(self, otro):  # ==
        return (self.x, self.y) == (otro.x, otro.y)

    def __lt__(self, otro):  # <, y también lo que usa sorted
        return (self.x, self.y) < (otro.x, otro.y)

    def __repr__(self):  # cómo se escribe
        return f"Punto({self.x}, {self.y})"


print(Punto(1, 2) + Punto(3, 0), Punto(1, 2) == Punto(1, 2))
print(sorted([Punto(4, 1), Punto(2, 5)]))
```

```salida
Punto(4, 2) True
[Punto(2, 5), Punto(4, 1)]
```

# Comprobar y medir

## Comprobar que una función va bien

`assert` no dice nada si se cumple, y da un error si no.

```python
def doble(n):
    return n + n


assert doble(4) == 8
assert doble(-1) == -2
print("Todo bien")
```

```salida
Todo bien
```

## Medir cuánto tarda algo

Cada bloque ya dice lo que tardó. Para medir solo una parte:

```python
import time

antes = time.perf_counter()
primos = criba(100000)
tardo = time.perf_counter() - antes
print(len(primos), "primos")
print("en menos de 10 segundos:", tardo < 10)
```

```salida
9592 primos
en menos de 10 segundos: True
```

## Comparar dos métodos cuando los datos crecen

Si al doblar los datos el tiempo se dobla, crece igual que ellos. Si se multiplica por cuatro, mucho más. A eso se le llama la complejidad de un algoritmo.

```python
import time


def medir(funcion, dato):
    antes = time.perf_counter()
    funcion(dato)
    return (time.perf_counter() - antes) * 1000


print("datos", "inserción", "sorted")
for n in [200, 400, 800]:
    lista = list(range(n, 0, -1))
    print(n, f"{medir(insercion, lista):.2f} ms", f"{medir(sorted, lista):.2f} ms")
```

# Si vienes de JavaScript o Java

## Lo que ya sabes, escrito en Python

No hay llaves: lo que va dentro de un `if` o de una función lleva cuatro espacios delante. Tampoco hay punto y coma, ni se declara una variable: se le da un valor y ya existe.

| En JavaScript o Java | En Python |
|---|---|
| `let x = 1;` o `int x = 1;` | `x = 1` |
| `if (x > 0) {` y `else if` | `if x > 0:` y `elif` |
| `&&`, `\|\|`, `!` | `and`, `or`, `not` |
| `true`, `false`, `null` | `True`, `False`, `None` |
| `x === null` o `x == null` | `x is None` |
| `for (let i = 0; i < 3; i++)` | `for i in range(3):` |
| `for (const x of v)` o `for (int x : v)` | `for x in v:` |
| `i++` | `i += 1` |
| `c ? a : b` | `a if c else b` |
| `x => x + 1` o `x -> x + 1` | `lambda x: x + 1` |
| `v.length` o `v.size()` | `len(v)` |
| `v.push(4)` o `v.add(4)` | `v.append(4)` |
| `v.filter(x => x > 2)` | `[x for x in v if x > 2]` |
| `` `Hola, ${nombre}` `` | `f"Hola, {nombre}"` |
| `new Map()` | `{}` |
| `this.x` | `self.x`. En cada método, `self` va escrito delante de los demás datos |
| `private` | No existe. Un `_` delante avisa de que es cosa de la clase |
| `try`, `catch`, `throw` | `try`, `except`, `raise` |
| `// una nota` | `# una nota` |

```python
precios = {"pan": 2, "leche": 3, "queso": 9}

caros = [cosa for cosa in precios if precios[cosa] > 2 and cosa != "leche"]
print(caros, len(precios))

for i in range(3):
    print(i, "par" if i % 2 == 0 else "impar")

print(sorted(precios, key=lambda cosa: -precios[cosa]))
```

```salida
['queso'] 3
0 par
1 impar
2 par
['queso', 'leche', 'pan']
```

## Lo que parece igual y no lo es

Se lee bien a la primera, y hace otra cosa. Aquí es donde más se tropieza.

| En JavaScript o Java | En Python |
|---|---|
| `7 / 2` da 3 en Java y 3.5 en JavaScript | Da 3.5. Para que dé 3 se escribe `7 // 2` |
| `-7 % 3` da −1 | Da 2. Si se divide entre un positivo, el resto nunca es negativo |
| `"3" + 4` da `"34"` | Da un error. Se escribe `"3" + str(4)` |
| `a == b` mira si dos listas son la misma | Mira si tienen lo mismo dentro. Para saber si son la misma, `a is b` |
| Una lista vacía en un `if` cuenta como verdadera en JavaScript | Cuenta como falsa |
| Un entero muy grande se sale del límite o pierde cifras | No hay límite |
| Con `let`, o en Java, lo que se crea dentro de un `if` o de un `for` termina con la llave | Sigue ahí después. Solo las funciones lo guardan para sí |
| `function f(x, v = [])` crea en JavaScript una lista nueva cada vez | `def f(x, v=[]):` usa siempre la misma. Se pone `v=None`, y la lista se crea dentro |

```python
print(7 / 2, 7 // 2, -7 % 3, 2**100)

a, b = [1, 2], [1, 2]
print(a == b, a is b)
print("con algo" if [] else "vacía")

for i in range(3):
    ultimo = i * 10
print(i, ultimo)


def apuntar(x, lista=[]):
    lista.append(x)
    return lista


apuntar(1)
print(apuntar(2))
```

```salida
3.5 3 2 1267650600228229401496703205376
True False
vacía
2 20
[1, 2]
```
