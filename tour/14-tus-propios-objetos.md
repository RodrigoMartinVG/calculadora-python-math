# Tus propios objetos

parte: Programas que crecen
pregunta: ¿Cómo van juntos los datos y lo que se hace con ellos?
programa: suma duraciones como «8 min y 20 s»
podras: crear tus propios tipos de datos, con sus funciones y sus signos, y hacer unos con otros

```python
class Duracion:
    def __init__(self, segundos):
        self.segundos = segundos

    def __repr__(self):
        minutos = self.segundos // 60
        return f"{minutos} min y {self.segundos % 60} s"

    def __add__(self, otra):
        return Duracion(self.segundos + otra.segundos)


print(Duracion(500) + Duracion(70))
```

```salida
9 min y 30 s
```

## Ya usabas objetos

id: ya-objetos
idea: Un objeto es un dato junto con las funciones que trabajan con él.
mas: python#saber-de-que-tipo-es-algo

Un texto sabe ponerse en mayúsculas, y una lista, ordenarse. Esas funciones van detrás de un punto, y se llaman métodos.

Unos cambian el dato, como `sort`. Otros dan uno nuevo y dejan el de antes como estaba, como `upper`.

```python
palabra = "hola"
palabra.upper()
lista = [3, 1]
lista.sort()
print(palabra, lista)
```

```salida
hola [1, 3]
```

```adivina
pide: Sin ejecutarlo: ¿qué va a salir?
opciones: HOLA [1, 3] | hola [1, 3] | hola [3, 1]
bien: `upper` da otro texto, y nadie lo guarda. `sort` sí cambia la lista.
```

## Tu propia clase

id: clase
idea: Con `class` se crea un tipo nuevo: qué guarda y qué sabe hacer.
mas: python#crear-una-clase

`__init__` prepara cada objeto al crearlo. `self` es el propio objeto, y `self.segundos = segundos` le guarda un dato dentro. Al llamarlo no se escribe: lo pone Python.

`Duracion(500)` crea uno. Después, `d.segundos` pide su dato, y una función escrita dentro de la clase se llama igual que `sort`, con un punto.

```python
class Duracion:
    def __init__(self, segundos):
        self.segundos = segundos


d = Duracion(500)
print(d.segundos // 60)
```

```salida
8
```

```cambia
pide: Lleva la cuenta dentro de la clase: una función `minutos` que la devuelva. Y cambia la última línea por `print(d.minutos())`.
da: 8
con: def minutos
sin: d.segundos
pista: A la altura de `__init__` va `def minutos(self):`, y dentro, `return self.segundos // 60`.
bien: Quien use una duración ya no tiene que saber que un minuto son 60 segundos. Lo sabe ella.
```

```solucion
class Duracion:
    def __init__(self, segundos):
        self.segundos = segundos

    def minutos(self):
        return self.segundos // 60


d = Duracion(500)
print(d.minutos())
```

### 2

```ordena
pide: Un cubo de lado 2 ocupa 8. Ordena las líneas. Una sobra.
da: 8
pista: `__init__` guarda el lado, y `volumen` lo usa. Las dos van dentro de la clase.
bien: La que sobra pide `lado` a secas, y ese nombre solo existe dentro de `__init__`. Lo que se guarda en `self` se ve desde todas.
```

```lineas
        return self.lado ** 3
    def volumen(self):
print(Cubo(2).volumen())
        return lado ** 3
        self.lado = lado
class Cubo:
    def __init__(self, lado):
```

```solucion
class Cubo:
    def __init__(self, lado):
        self.lado = lado

    def volumen(self):
        return self.lado ** 3


print(Cubo(2).volumen())
```

### 3

```python
# Escribe aquí tu clase


h = Hucha(5)
h.mete(3)
print(h.dinero)
```

```salida
NameError: name 'Hucha' is not defined
```

```escribe
pide: Escribe `Hucha`. Se crea con lo que hay dentro, que se guarda en `dinero`, y `mete(n)` le suma `n`.
pista: `mete` no devuelve nada: solo cambia el dato, con `self.dinero += n`.
bien: Cada hucha lleva su cuenta. Con una función sola habría que guardar el dinero en otra parte.
```

```casos
h = Hucha(5) => 8
h = Hucha(0) => 3
h = Hucha(97) => 100
```

```solucion
class Hucha:
    def __init__(self, dinero):
        self.dinero = dinero

    def mete(self, n):
        self.dinero += n


h = Hucha(5)
h.mete(3)
print(h.dinero)
```

## Que sepa enseñarse

id: ensenarse
idea: `__repr__` dice cómo se escribe un objeto cuando se enseña.
mas: python#crear-una-clase

Los nombres con dos rayas a cada lado son los que Python busca por su cuenta. `print` enseña lo que devuelva `__repr__`, que tiene que ser un texto.

Sin ella saldría algo como `<__main__.Duracion object at 0x104…>`: qué es y en qué lugar de la memoria está. No ayuda a nadie.

También verás `__str__`, que es solo para `print`. Si no está, se usa esta.

```python
class Duracion:
    def __init__(self, segundos):
        self.segundos = segundos

    def __repr__(self):
        return f"{self.segundos} s"


print(Duracion(500))
```

```salida
500 s
```

```cambia
pide: Haz que se enseñe como en el primer bloque, `8 min y 20 s`.
da: 8 min y 20 s
con: __repr__
sin: 20
pista: Los minutos son `self.segundos // 60`, y lo que sobra, `self.segundos % 60`. Puedes guardarlos antes con un nombre.
bien: Aquella cuenta ya no se escribe cada vez. Está en la clase, y sale sola al enseñarla.
```

```solucion
class Duracion:
    def __init__(self, segundos):
        self.segundos = segundos

    def __repr__(self):
        minutos = self.segundos // 60
        return f"{minutos} min y {self.segundos % 60} s"


print(Duracion(500))
```

## Que se pueda sumar

id: sumar-objetos
idea: Con `__add__` decides qué significa el signo `+` entre dos objetos tuyos.
mas: python#que-entienda-y-los-demas-signos

Python no sabe sumar dos duraciones, y lo dice. Cuando ve `a + b`, busca `__add__` en `a` y le pasa `b`.

Lo que devuelve tiene que ser otra duración, y no un número. Así el resultado también sabe enseñarse, y se le puede sumar otra más.

```python
class Duracion:
    def __init__(self, segundos):
        self.segundos = segundos

    def __repr__(self):
        return f"{self.segundos} s"


print(Duracion(500) + Duracion(70))
```

```salida
TypeError: unsupported operand type(s) for +: 'Duracion' and 'Duracion'
```

```cambia
pide: Ejecútalo y lee el error. Después enséñale a sumar.
da: 570 s
con: __add__
pista: Debajo de `__repr__`, `def __add__(self, otra):`. Devuelve `Duracion(self.segundos + otra.segundos)`.
bien: `-`, `*` o `<` también tienen su nombre. Así están hechas las matrices y las fracciones de las librerías.
```

```solucion
class Duracion:
    def __init__(self, segundos):
        self.segundos = segundos

    def __repr__(self):
        return f"{self.segundos} s"

    def __add__(self, otra):
        return Duracion(self.segundos + otra.segundos)


print(Duracion(500) + Duracion(70))
```

## Iguales, pero no para Python

id: iguales
idea: Dos objetos tuyos con los mismos datos son distintos, si no dices lo contrario.
mas: python#que-entienda-y-los-demas-signos

Las dos primeras duran un minuto, pero Python solo sabe que son dos objetos diferentes. Con las listas no pasa porque alguien ya escribió cómo se comparan.

`__eq__` es lo que busca al ver `==`. Recibe el otro objeto y devuelve `True` o `False`. Este fallo no da ningún error, y por eso cuesta encontrarlo.

```python
class Duracion:
    def __init__(self, segundos):
        self.segundos = segundos


print(Duracion(60) == Duracion(60))
print(Duracion(60) == Duracion(90))
```

```salida
False
False
```

```cambia
pide: Haz que dos duraciones sean iguales si tienen los mismos segundos.
da: True | False
con: __eq__
pista: `def __eq__(self, otra):`, y dentro se devuelve una pregunta: `self.segundos == otra.segundos`.
bien: Ahora también funciona `in` con una lista de duraciones, porque compara con `==`.
```

```solucion
class Duracion:
    def __init__(self, segundos):
        self.segundos = segundos

    def __eq__(self, otra):
        return self.segundos == otra.segundos


print(Duracion(60) == Duracion(60))
print(Duracion(60) == Duracion(90))
```

### 2

```python
class Duracion:
    def __init__(self, segundos):
        self.segundos = segundos

    def __repr__(self):
        return f"{self.segundos} s"


print(sorted([Duracion(90), Duracion(60)]))
```

```salida
TypeError: '<' not supported between instances of 'Duracion' and 'Duracion'
```

```cambia
pide: Para ordenarlas hay que saber cuál es menor. Enséñaselo: el nombre de ese signo es `__lt__`.
da: [60 s, 90 s]
con: __lt__
pista: Es igual que `__eq__`, con un `<` en lugar del `==`.
bien: Con ese signo les basta también a `min` y a `max`.
```

```solucion
class Duracion:
    def __init__(self, segundos):
        self.segundos = segundos

    def __repr__(self):
        return f"{self.segundos} s"

    def __lt__(self, otra):
        return self.segundos < otra.segundos


print(sorted([Duracion(90), Duracion(60)]))
```

### 3

```python
# Escribe aquí tu clase


print(Carta(3, "oros") == Carta(3, "oros"))
```

```salida
NameError: name 'Carta' is not defined
```

```escribe
pide: Escribe `Carta`, con un número y un palo. Dos cartas son iguales si coinciden las dos cosas.
pista: En `__eq__` se devuelve una pregunta doble, con `and`.
bien: Qué quiere decir «iguales» lo decides tú. En otro juego bastaría con que coincidiera el número.
```

```casos
Carta(3, "oros") == Carta(3, "oros") => True
Carta(3, "oros") == Carta(3, "copas") => False
Carta(3, "oros") == Carta(4, "oros") => False
```

```solucion
class Carta:
    def __init__(self, numero, palo):
        self.numero = numero
        self.palo = palo

    def __eq__(self, otra):
        igual_numero = self.numero == otra.numero
        return igual_numero and self.palo == otra.palo


print(Carta(3, "oros") == Carta(3, "oros"))
```

## Lo mismo, con menos

id: con-menos
idea: `@dataclass` escribe por ti `__init__`, `__repr__` y `__eq__`.
mas: python#crear-una-clase-que-solo-guarda-datos

Son casi siempre iguales: guardar cada dato, enseñarlos y compararlos uno a uno. Basta con decir qué datos hay y de qué tipo son.

El tipo va detrás de dos puntos, y es una nota para quien lo lea. Un dato puede llevar un valor por defecto, como en una función: `estilo: str = "rock"`.

```python
from dataclasses import dataclass


@dataclass
class Cancion:
    titulo: str
    segundos: int


print(Cancion("Uno", 200))
print(Cancion("Uno", 200) == Cancion("Uno", 200))
```

```salida
Cancion(titulo='Uno', segundos=200)
True
```

```cambia
pide: Añade un tercer dato, `estilo`, que valga `"rock"` si no se dice otra cosa.
da: Cancion(titulo='Uno', segundos=200, estilo='rock') | True
pista: Va debajo de `segundos: int`, a su altura, y es justo la línea del ejemplo.
bien: Los que llevan un valor por defecto van al final, igual que en una función.
```

```solucion
from dataclasses import dataclass


@dataclass
class Cancion:
    titulo: str
    segundos: int
    estilo: str = "rock"


print(Cancion("Uno", 200))
print(Cancion("Uno", 200) == Cancion("Uno", 200))
```

## Una cuenta que parece un dato

id: parece-dato
idea: Con `@property`, una función de la clase se pide sin paréntesis, como un dato.
mas: python#pedir-una-cuenta-como-si-fuera-un-dato

Los minutos de una duración salen de sus segundos. Guardarlos también sería tener lo mismo en dos sitios, y un día dejarían de coincidir.

`@property` se escribe encima de la función. Quien usa el objeto pide `d.minutos` y no ve la diferencia.

```python
class Duracion:
    def __init__(self, segundos):
        self.segundos = segundos

    @property
    def minutos(self):
        return self.segundos // 60


d = Duracion(500)
d.segundos = 90
print(d.minutos)
```

```salida
1
```

```adivina
pide: Con 500 segundos eran 8 minutos. ¿Qué va a salir ahora?
opciones: 8 | 1 | 1.5
bien: Se calcula al pedirlo, con los segundos que haya. Guardado en `__init__`, seguiría diciendo 8.
```

## Un objeto hecho de otros

id: hecho-de-otros
idea: Un objeto puede guardar otros dentro, y pedirle a cada uno lo que sabe.
mas: python#crear-una-clase-que-solo-guarda-datos

Un disco es una lista de canciones con algo que hacer: decir cuánto dura. Para eso suma los segundos de cada una.

Así crecen los programas: piezas pequeñas, cada una con lo suyo, y otras que las juntan.

```python
class Cancion:
    def __init__(self, segundos):
        self.segundos = segundos


class Disco:
    def __init__(self, temas):
        self.temas = temas

    def dura(self):
        return sum(c.segundos for c in self.temas)


print(Disco([Cancion(185), Cancion(200)]).dura())
```

```salida
385
```

```cambia
pide: Añade a `Disco` una función `mas_larga`, que diga cuánto dura la más larga. En la última línea, llama a esa en lugar de a `dura`.
da: 200
con: def mas_larga
pista: Es como `dura`, con `max` en lugar de `sum`. En la última línea, `mas_larga` en lugar de `dura`.
bien: `Disco` no sabe cómo es una canción por dentro. Le basta con que tenga `segundos`.
```

```solucion
class Cancion:
    def __init__(self, segundos):
        self.segundos = segundos


class Disco:
    def __init__(self, temas):
        self.temas = temas

    def dura(self):
        return sum(c.segundos for c in self.temas)

    def mas_larga(self):
        return max(c.segundos for c in self.temas)


print(Disco([Cancion(185), Cancion(200)]).mas_larga())
```

## Desde cero: un vector

id: vector
idea: Un vector son dos números que van juntos. Lo escribes tú.

Escribe una clase `Vector` que guarde `x` e `y`. Tiene que saber dos cosas:

1. Enseñarse como en los libros: `(1, 2)`.
2. Sumarse con otro. Se suman las dos `x`, las dos `y`, y sale otro vector.

Es lo mismo que has hecho con las duraciones, con dos datos en lugar de uno.

```python
# Escribe aquí tu clase


print(Vector(1, 2) + Vector(3, 4))
```

```salida
NameError: name 'Vector' is not defined
```

```escribe
pide: Escribe la clase en lugar de la primera línea.
pista: Lleva `__init__`, `__repr__` y `__add__`. El texto es `f"({self.x}, {self.y})"`.
bien: En la etapa 3 de Aprender están los vectores de cualquier tamaño, y qué se hace con ellos.
```

```casos
Vector(1, 2) + Vector(3, 4) => (4, 6)
Vector(5, 0) => (5, 0)
Vector(1, 1) + Vector(1, 1) + Vector(1, 1) => (3, 3)
```

```solucion
class Vector:
    def __init__(self, x, y):
        self.x = x
        self.y = y

    def __repr__(self):
        return f"({self.x}, {self.y})"

    def __add__(self, otro):
        return Vector(self.x + otro.x, self.y + otro.y)


print(Vector(1, 2) + Vector(3, 4))
```
