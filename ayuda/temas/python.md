# Python básico

resumen: Las piezas del lenguaje, en el orden en que se aprenden.
algoritmos:
librerias:

Lo que se usa en cualquier programa. Al final está cada palabra que explican las fichas, con el sitio donde sale.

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

# Cuando algo falla

## Leer un mensaje de error

Se empieza por la última línea: primero, la clase de error, y detrás, qué pasó. Las de arriba dicen dónde. La de más abajo es la línea que falló, y la de encima, quien la llamó.

| Dice | Suele ser |
|---|---|
| `NameError` | Un nombre mal escrito, o un bloque que falta por ejecutar |
| `SyntaxError` | Falta un paréntesis, unas comillas o los dos puntos |
| `IndentationError` | Espacios de más o de menos al comienzo de una línea |
| `TypeError` | Dos cosas que no casan, como un número y un texto, o un dato de menos |
| `ValueError` | El tipo está bien y el valor no: `int("hola")` |
| `IndexError` y `KeyError` | Se pide una casilla o un nombre que no está |
| `ZeroDivisionError` | Se divide entre 0 |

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

Con `=` no se copia: son dos nombres para la misma lista. Para una lista de listas hace falta `deepcopy`.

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

## Una función que se llama a sí misma

Resuelve un caso más pequeño, y hay uno que ya no se llama. Sin ese caso no terminaría.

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

Si al doblar los datos el tiempo se dobla, crece igual que ellos. Si se multiplica por cuatro, mucho más.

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
