# Familias de objetos

parte: Programas que crecen
pregunta: ¿Y si dos objetos se parecen casi en todo?
programa: suma lo que ocupa un plano, con figuras distintas
podras: partir de una clase para hacer otra, juntar objetos distintos en el mismo bucle y saber cuándo sobra una clase

```python
class Rectangulo:
    def __init__(self, ancho, alto):
        self.ancho, self.alto = ancho, alto

    def area(self):
        return self.ancho * self.alto


class Cuadrado(Rectangulo):
    def __init__(self, lado):
        super().__init__(lado, lado)


class Circulo:
    def __init__(self, radio):
        self.radio = radio

    def area(self):
        return round(3.14 * self.radio ** 2, 1)


plano = [Rectangulo(2, 3), Cuadrado(4), Circulo(1)]
print(sum(figura.area() for figura in plano))
```

```salida
25.1
```

## Uno que ya lo sabe casi todo

id: heredar
idea: Una clase puede partir de otra, y empezar sabiendo todo lo que sabe ella.

Un cuadrado es un rectángulo con los lados iguales. `class Cuadrado(Rectangulo)` lo dice tal cual: todo lo de la clase que va entre paréntesis ya es suyo.

A esto se le llama heredar. Una es la madre, y la otra, la hija. La hija puede añadir lo que quiera. Si no añade nada, se escribe `pass`, que no hace nada.

```python
class Rectangulo:
    def __init__(self, ancho, alto):
        self.ancho, self.alto = ancho, alto

    def area(self):
        return self.ancho * self.alto


class Cuadrado(Rectangulo):
    pass


print(Cuadrado(3, 3).area())
```

```salida
9
```

```cambia
pide: Enseña a `Rectangulo` a decir cuánto mide su borde, con una función `borde`. Y pídeselo al cuadrado.
da: 12
con: def borde
pista: Son dos anchos y dos altos: `2 * (self.ancho + self.alto)`. En la última línea, `borde` en lugar de `area`.
bien: No has tocado `Cuadrado`, y también lo sabe. Lo que aprende la madre lo saben todas las hijas.
```

```solucion
class Rectangulo:
    def __init__(self, ancho, alto):
        self.ancho, self.alto = ancho, alto

    def area(self):
        return self.ancho * self.alto

    def borde(self):
        return 2 * (self.ancho + self.alto)


class Cuadrado(Rectangulo):
    pass


print(Cuadrado(3, 3).borde())
```

### 2

```ordena
pide: Un cachorro es un perro que además juega. Ordena las líneas para que salga `guau corre`. Una sobra.
da: guau corre
pista: Primero la clase entera de la madre. Después la de la hija, que dice de quién parte.
bien: La que sobra no dice de quién parte. Ese cachorro sabría jugar, pero no hablar.
```

```lineas
    def juega(self):
c = Cachorro()
class Cachorro:
        return "guau"
class Perro:
print(c.habla(), c.juega())
        return "corre"
class Cachorro(Perro):
    def habla(self):
```

```solucion
class Perro:
    def habla(self):
        return "guau"


class Cachorro(Perro):
    def juega(self):
        return "corre"


c = Cachorro()
print(c.habla(), c.juega())
```

### 3

```python
class Duracion:
    def __init__(self, segundos):
        self.segundos = segundos


# Escribe aquí tu clase


print(Viaje(7200).horas())
```

```salida
NameError: name 'Viaje' is not defined
```

```escribe
pide: Escribe `Viaje`, una duración que además sabe decir cuántas horas enteras son.
pista: `class Viaje(Duracion):` y una sola función, `horas`. Una hora son 3600 segundos.
bien: `Viaje` no tiene `__init__`, y aun así guarda los segundos. Ha usado el de `Duracion`.
```

```casos
Viaje(7200).horas() => 2
Viaje(3599).horas() => 0
Viaje(60).segundos => 60
```

```solucion
class Duracion:
    def __init__(self, segundos):
        self.segundos = segundos


class Viaje(Duracion):
    def horas(self):
        return self.segundos // 3600


print(Viaje(7200).horas())
```

## Cambiar solo una cosa

id: cambiar-una-cosa
idea: Si la hija escribe una función con el mismo nombre que la madre, vale la suya.

Python busca primero en la clase del objeto. Si no está ahí, sube a la madre, y después a la madre de la madre. Se queda con la primera que encuentra.

Así una hija cambia solo lo que hace distinto, y lo demás sigue igual. La madre tampoco cambia: `Animal()` contesta lo de siempre.

```python
class Animal:
    def habla(self):
        return "..."


class Gato(Animal):
    def habla(self):
        return "miau"


print(Animal().habla(), Gato().habla())
```

```salida
... miau
```

```adivina
pide: Sin ejecutarlo: ¿qué sale?
opciones: miau miau | ... miau | ... ...
bien: Cada uno usa la que encuentra primero. Ya lo has visto antes: `__repr__` es eso mismo, cambiar cómo se enseña un objeto.
```

### 2

```python
class Animal:
    def habla(self):
        return "..."

    def saluda(self):
        return f"hola, {self.habla()}"


class Gato(Animal):
    pass


print(Gato().saluda())
```

```salida
hola, ...
```

```cambia
pide: Haz que el gato salude con `hola, miau`, sin tocar nada de `Animal`.
da: hola, miau
con: class Gato(Animal)
pista: Escribe solo `habla` en `Gato`. `saluda` ya está hecha.
bien: `saluda` es de la madre, pero `self` es el gato. Por eso, al pedir `self.habla()`, encuentra la suya.
```

```solucion
class Animal:
    def habla(self):
        return "..."

    def saluda(self):
        return f"hola, {self.habla()}"


class Gato(Animal):
    def habla(self):
        return "miau"


print(Gato().saluda())
```

### 3

```python
class Entrada:
    def precio(self):
        return 10


# Escribe aquí tu clase


print(Infantil().precio())
```

```salida
NameError: name 'Infantil' is not defined
```

```escribe
pide: Escribe `Infantil`, una entrada que cuesta 4. Después comprueba que la normal sigue costando 10.
pista: Parte de `Entrada`, y solo escribe `precio`.
bien: Si mañana la entrada lleva también una fecha, la infantil la tendrá sin hacer nada.
```

```casos
Infantil().precio() => 4
Entrada().precio() => 10
isinstance(Infantil(), Entrada) => True
```

```solucion
class Entrada:
    def precio(self):
        return 10


class Infantil(Entrada):
    def precio(self):
        return 4


print(Infantil().precio())
```

## Contar con lo que hace la madre

id: super
idea: Con `super()` se llama a la función de la madre desde la de la hija.

Un cuadrado se crea con un solo número, así que tiene su propio `__init__`. Pero entonces ya no se ejecuta el de la madre. Nadie ha guardado el ancho ni el alto, y `area` no los encuentra.

`super()` es este mismo objeto, visto como si fuera de la madre. Con `super().__init__(…)` hace lo que haría ella, con los datos que le des.

```python
class Rectangulo:
    def __init__(self, ancho, alto):
        self.ancho, self.alto = ancho, alto

    def area(self):
        return self.ancho * self.alto


class Cuadrado(Rectangulo):
    def __init__(self, lado):
        self.lado = lado


print(Cuadrado(3).area())
```

```salida
AttributeError: 'Cuadrado' object has no attribute 'ancho'
```

```cambia
pide: Arréglalo: que el cuadrado use el `__init__` del rectángulo.
da: 9
con: super()
pista: El ancho y el alto valen lo mismo: `super().__init__(lado, lado)`.
bien: Si un día el rectángulo guarda algo más, el cuadrado también lo tendrá. Copiando sus líneas, habría que cambiarlo en dos sitios.
```

```solucion
class Rectangulo:
    def __init__(self, ancho, alto):
        self.ancho, self.alto = ancho, alto

    def area(self):
        return self.ancho * self.alto


class Cuadrado(Rectangulo):
    def __init__(self, lado):
        super().__init__(lado, lado)


print(Cuadrado(3).area())
```

## Da igual cuál sea

id: da-igual-cual
idea: Un bucle puede llevar objetos de clases distintas, si todos saben hacer lo que se les pide.

El círculo no parte del rectángulo, ni se parecen en nada. Pero los dos tienen una función `area`, y al bucle le basta con eso.

La alternativa sería preguntar qué es cada uno, con un `if` por figura. Habría que volver a ese `if` cada vez que apareciera una nueva.

```python
class Rectangulo:
    def __init__(self, ancho, alto):
        self.ancho, self.alto = ancho, alto

    def area(self):
        return self.ancho * self.alto


class Circulo:
    def __init__(self, radio):
        self.radio = radio

    def area(self):
        return round(3.14 * self.radio ** 2, 1)


figuras = [Rectangulo(2, 3), Circulo(1)]
print([figura.area() for figura in figuras])
```

```salida
[6, 3.1]
```

```cambia
pide: En lugar de la lista, enseña cuánto ocupan entre todas.
da: 9.1
con: sum
sin: 9.1
pista: `sum` en lugar de los corchetes: `sum(figura.area() for figura in figuras)`.
bien: Has sumado figuras de dos clases sin preguntar qué es cada una. Si mañana hay un triángulo, esa línea no se toca.
```

```solucion
class Rectangulo:
    def __init__(self, ancho, alto):
        self.ancho, self.alto = ancho, alto

    def area(self):
        return self.ancho * self.alto


class Circulo:
    def __init__(self, radio):
        self.radio = radio

    def area(self):
        return round(3.14 * self.radio ** 2, 1)


figuras = [Rectangulo(2, 3), Circulo(1)]
print(sum(figura.area() for figura in figuras))
```

### 2

```python
class Foto:
    def ocupa(self):
        return 8


class Cancion:
    def mide(self):
        return 3


total = 0
for cosa in [Foto(), Cancion()]:
    total += cosa.ocupa()
print(total)
```

```salida
AttributeError: 'Cancion' object has no attribute 'ocupa'
```

```cambia
pide: Son 11 en total. Arréglalo sin tocar el bucle.
da: 11
con: cosa.ocupa()
pista: Las dos tienen que llamar igual a lo mismo.
bien: El acuerdo es el nombre. Quien quiera entrar en ese bucle tiene que saber `ocupa`.
```

```solucion
class Foto:
    def ocupa(self):
        return 8


class Cancion:
    def ocupa(self):
        return 3


total = 0
for cosa in [Foto(), Cancion()]:
    total += cosa.ocupa()
print(total)
```

### 3

```python
class Foto:
    def ocupa(self):
        return 8


# Escribe aquí tu clase


v = [Foto(), Voz(180)]
print(sum(cosa.ocupa() for cosa in v))
```

```salida
NameError: name 'Voz' is not defined
```

```escribe
pide: Escribe `Voz`, un mensaje de voz. Se crea con los segundos que dura, y ocupa uno por cada minuto entero.
pista: Tiene que saber `ocupa`, con ese mismo nombre, y ahí dentro `self.segundos // 60`.
bien: La última línea se escribió para fotos, y no sabía nada de mensajes. Le basta con que sepan `ocupa`.
```

```casos
v = [Foto(), Voz(180)] => 11
v = [Voz(60), Voz(130)] => 3
v = [Foto(), Voz(59)] => 8
```

```solucion
class Foto:
    def ocupa(self):
        return 8


class Voz:
    def __init__(self, segundos):
        self.segundos = segundos

    def ocupa(self):
        return self.segundos // 60


v = [Foto(), Voz(180)]
print(sum(cosa.ocupa() for cosa in v))
```

## La lista que comparten todos

id: la-comparten
idea: Lo que se crea en la clase, fuera de `__init__`, es de la clase entera, y no de cada objeto.

Son dos planos distintos. El salón se ha puesto en el de la casa, y aparece también en el del patio. Hay una sola lista, creada una sola vez, y los dos la miran.

Sirve para lo que de verdad es común, como un número que no cambia. Lo que es de cada uno se crea en `__init__`, que se ejecuta con cada objeto nuevo.

```python
class Plano:
    figuras = []

    def pon(self, figura):
        self.figuras.append(figura)


casa, patio = Plano(), Plano()
casa.pon("salón")
print(patio.figuras)
```

```salida
['salón']
```

```cambia
pide: En el patio no hay ningún salón. Haz que cada plano tenga su propia lista.
da: []
con: __init__
pista: Quita `figuras = []` de donde está, y créala en `def __init__(self):`, con `self.figuras = []`.
bien: Son dos nombres para la misma lista, como en «Dos nombres, una lista». Aquí cuesta más verlo.
```

```solucion
class Plano:
    def __init__(self):
        self.figuras = []

    def pon(self, figura):
        self.figuras.append(figura)


casa, patio = Plano(), Plano()
casa.pon("salón")
print(patio.figuras)
```

## Un error con tu nombre

id: error-propio
idea: Con dos líneas tienes un error tuyo, y quien llama a tu función sabe cuál ha sido.

`raise` para el programa con el error que le des. Los errores también son objetos, y forman una familia: `class NoCabe(Exception)` parte del error de siempre y solo le cambia el nombre.

Con `except ValueError` se recogen también los fallos de otros: un `int("hola")` da ese mismo error. Con `except NoCabe` solo se recoge el tuyo, y los demás se siguen viendo.

```python
class NoCabe(Exception):
    pass


def cortar(lado, tela):
    if lado > tela:
        raise NoCabe(f"faltan {lado - tela}")
    return tela - lado


print(cortar(5, 3))
```

```salida
NoCabe: faltan 2
```

```cambia
pide: Recógelo al llamarla: si no cabe, que salga `Hay que comprar tela` en lugar del error.
da: Hay que comprar tela
con: except NoCabe
pista: El `print` del final va dentro de un `try:`. Debajo, `except NoCabe:` y otro `print`.
bien: Con `except NoCabe as error:`, `print(error)` enseña lo que dijo la función: `faltan 2`.
```

```solucion
class NoCabe(Exception):
    pass


def cortar(lado, tela):
    if lado > tela:
        raise NoCabe(f"faltan {lado - tela}")
    return tela - lado


try:
    print(cortar(5, 3))
except NoCabe:
    print("Hay que comprar tela")
```

## Que se pueda recorrer

id: se-recorre
idea: Con `__len__` y `__iter__`, un objeto tuyo sirve para `len` y para un `for`.
mas: python#que-entienda-y-los-demas-signos

Python no sabe qué hay que recorrer en un plano. ¿Las figuras? ¿Los metros? Al ver un `for` busca `__iter__`, que tiene que devolver algo que se pueda ir dando de uno en uno.

Lo más fácil es prestarle lo que ya sabe hacer la lista de dentro: `iter(self.figuras)`.

```python
class Plano:
    def __init__(self, figuras):
        self.figuras = figuras

    def __len__(self):
        return len(self.figuras)


casa = Plano(["salón", "baño"])
print(len(casa))
for sitio in casa:
    print(sitio)
```

```salida
2
TypeError: 'Plano' object is not iterable
```

```cambia
pide: Haz que el `for` funcione, sin tocarlo.
da: 2 | salón | baño
con: __iter__
pista: Debajo de `__len__`, `def __iter__(self):` y `return iter(self.figuras)`.
bien: Ahora también funcionan `in`, `list` y `sorted`. Todos preguntan por `__iter__`.
```

```solucion
class Plano:
    def __init__(self, figuras):
        self.figuras = figuras

    def __len__(self):
        return len(self.figuras)

    def __iter__(self):
        return iter(self.figuras)


casa = Plano(["salón", "baño"])
print(len(casa))
for sitio in casa:
    print(sitio)
```

## ¿Hace falta una clase?

id: hace-falta
idea: Una clase que solo tiene `__init__` y una función más suele ser una función.

Cuando se aprende a hacer clases, dan ganas de usarlas para todo. Esta guarda un nombre, lo usa una vez y ya no sirve para nada más.

Merece la pena si hay datos que van siempre juntos, si se hacen varias cosas con ellos, o si cambian con el tiempo. Si no, una función se escribe antes y se lee mejor.

```python
class Saludo:
    def __init__(self, nombre):
        self.nombre = nombre

    def saluda(self):
        return f"hola, {self.nombre}"


print(Saludo("ana").saluda())
```

```salida
hola, ana
```

```cambia
pide: Haz que salga lo mismo con una función, sin ninguna clase.
da: hola, ana
con: def saluda
sin: class
pista: `def saluda(nombre):` y una sola línea dentro. Sin `self`, el dato se usa por su nombre.
bien: De seis líneas a tres. Quitar lo que sobra también es programar.
```

```solucion
def saluda(nombre):
    return f"hola, {nombre}"


print(saluda("ana"))
```

## Desde cero: el plano entero

id: plano
idea: Un plano guarda figuras de cualquier clase y dice cuánto ocupan todas. Lo escribes tú.

Una puerta ocupa siempre lo mismo, y ya está hecha. Escribe las otras dos clases:

1. `Cuadrado` se crea con su lado. Su función `area` es el lado por el lado.
2. `Plano` se crea con una lista de figuras. Su `area` suma lo que ocupa cada una.

No hace falta preguntar qué es cada figura. Y fíjate en la última prueba: hay un plano dentro de otro.

```python
class Puerta:
    def area(self):
        return 2


# Escribe aquí tus clases


print(Plano([Cuadrado(3), Puerta()]).area())
```

```salida
NameError: name 'Plano' is not defined
```

```escribe
pide: Escribe las dos clases donde dice el comentario.
pista: `Plano` es como `Disco` con sus canciones: `sum(f.area() for f in self.figuras)`.
bien: Un plano también sabe decir su área, así que cabe dentro de otro. No has tenido que escribir nada para eso.
```

```casos
Plano([Cuadrado(3), Puerta()]).area() => 11
Plano([]).area() => 0
Plano([Plano([Cuadrado(1)]), Puerta()]).area() => 3
```

```solucion
class Puerta:
    def area(self):
        return 2


class Cuadrado:
    def __init__(self, lado):
        self.lado = lado

    def area(self):
        return self.lado * self.lado


class Plano:
    def __init__(self, figuras):
        self.figuras = figuras

    def area(self):
        return sum(f.area() for f in self.figuras)


print(Plano([Cuadrado(3), Puerta()]).area())
```
