# Tus propias funciones

parte: Empezar
pregunta: ¿Cómo se usa otra vez lo que ya has escrito?
programa: encuentra números primos
podras: escribir tus propias funciones, comprobar que van bien y usar unas dentro de otras
puerta: aprender

```python
def es_primo(n):
    for d in range(2, n):
        if n % d == 0:
            return False
    return n > 1


for n in range(10):
    if es_primo(n):
        print(n)
```

```salida
2
3
5
7
```

## Funciones que ya hay

id: ya-hay
idea: Una función es un programa con nombre: le das unos datos y te devuelve un resultado.
mas: libreria/math

Python trae muchas. `abs` quita el signo, `max` da el mayor y `round` redondea, aquí a dos decimales. Los datos van entre paréntesis, separados por comas.

Otras están en módulos, y se traen con `import`. En `math` están las de matemáticas: `math.sqrt` es la raíz cuadrada. Lo que va antes del punto dice de dónde sale.

```python
import math

print(abs(-7), max(3, 8, 5), round(3.14159, 2))
print(math.sqrt(16))
```

```salida
7 8 3.14
4.0
```

```cambia
pide: Un rectángulo mide 3 por 4. Añade una línea que diga cuánto mide su diagonal: la raíz de 3² + 4².
da: 7 8 3.14 | 4.0 | 5.0
pista: Dentro del paréntesis de `math.sqrt` cabe la cuenta entera: `3 ** 2 + 4 ** 2`.
bien: Primero se calcula lo de dentro, y después la raíz. También se puede meter una función dentro de otra.
```

```solucion
import math

print(abs(-7), max(3, 8, 5), round(3.14159, 2))
print(math.sqrt(16))
print(math.sqrt(3 ** 2 + 4 ** 2))
```

## Escribir una función

id: funciones
idea: Con `def` le pones nombre a unas instrucciones, para usarlas las veces que quieras.
mas: python#escribir-una-funcion

Entre paréntesis va un nombre para cada dato que recibe, y `return` dice qué devuelve. Escribirla no la ejecuta: se pone a trabajar al llamarla, como en `divide(3, 12)`.

Esta contesta a una pregunta: ¿cabe `d` en `n` sin que sobre nada? Al llamarla así, `d` vale 3, y `n`, 12.

```python
def divide(d, n):
    return n % d == 0


print(divide(3, 12))
print(divide(5, 12))
```

```salida
True
False
```

```cambia
pide: Escribe otra función, `es_par`, que diga si un número es par. Al final, añade `print(es_par(7))`.
da: True | False | False
con: def es_par
pista: Recibe un solo dato: `def es_par(n):`. Un número es par si el 2 lo divide.
bien: Puedes hacer la cuenta otra vez o llamar a `divide(2, n)`. Lo segundo es mejor: si algún día la cambias, es en un solo sitio.
```

```solucion
def divide(d, n):
    return n % d == 0


def es_par(n):
    return divide(2, n)


print(divide(3, 12))
print(divide(5, 12))
print(es_par(7))
```

## Devolver no es enseñar

id: devolver
idea: `print` enseña un valor en la pantalla. `return` lo entrega para seguir usándolo.
mas: python#escribir-una-funcion

Parecen lo mismo, porque las dos veces ves el número. La diferencia se nota al querer hacer otra cuenta con él.

Una función sin `return` devuelve `None`, que quiere decir «nada». Y a nada no se le puede sumar 1.

```python
def doble(n):
    print(n * 2)


print(doble(4) + 1)
```

```salida
8
TypeError: unsupported operand type(s) for +: 'NoneType' and 'int'
```

```cambia
pide: Ejecútalo: enseña el 8 y después falla. Arregla la función para que solo salga 9.
da: 9
con: return
pista: Dentro de la función, en lugar de `print(n * 2)`, va `return n * 2`.
bien: Ahora `doble(4)` vale 8, y sirve en cualquier cuenta. Lo normal es que una función devuelva, y que enseñe quien la llama.
```

```solucion
def doble(n):
    return n * 2


print(doble(4) + 1)
```

## Una función con un bucle

id: primos
idea: `return` termina la función en el acto, aunque esté dentro de un bucle.
mas: ficha/primalidad-por-tanteo

Un número es primo si solo lo dividen el 1 y él mismo. Esta función prueba a dividir `n` entre todos los menores, desde el 2.

Si alguno no deja resto, ya sabe la respuesta: devuelve `False` y no sigue probando. Si el bucle acaba sin encontrar ninguno, se llega a la última línea.

```python
def es_primo(n):
    for d in range(2, n):
        if n % d == 0:
            return False
    return True


print(es_primo(7), es_primo(9))
```

```salida
True False
```

```adivina
pide: Sin ejecutarlo: ¿qué va a salir?
opciones: True True | True False | False True
bien: A 9 lo divide el 3, y la función acaba ahí: ni prueba el 4. A 7 no lo divide ninguno.
```

## Comprobar una función

id: comprobar
idea: `assert` dice algo que tiene que ser verdad. Si no lo es, el programa se para.
mas: python#comprobar-que-una-funcion-va-bien

Sirve para probar una función con casos que ya sabes. Cuando se cumple no enseña nada. Detrás de la coma va lo que dirá si falla.

Conviene probar un caso corriente, otro que dé lo contrario y los más pequeños. Ahí es donde se esconden los fallos.

```python
def es_primo(n):
    for d in range(2, n):
        if n % d == 0:
            return False
    return True


assert es_primo(7)
assert not es_primo(9)
assert not es_primo(1), "el 1 no es primo"
print("todo bien")
```

```salida
AssertionError: el 1 no es primo
```

```cambia
pide: Ejecútalo: la función tiene un fallo. Arréglalo sin tocar los `assert`.
da: todo bien
con: assert not es_primo(1)
pista: Con el 1 no hay nada que probar, y se llega a la última línea. Ahí tiene que devolver `n > 1`.
bien: En la página de antes ya estaba mal, y no se veía. Lo ha encontrado el caso más pequeño.
```

```solucion
def es_primo(n):
    for d in range(2, n):
        if n % d == 0:
            return False
    return n > 1


assert es_primo(7)
assert not es_primo(9)
assert not es_primo(1), "el 1 no es primo"
print("todo bien")
```

## Dentro y fuera

id: dentro
idea: Lo que se crea dentro de una función solo existe ahí, y desaparece al terminar.
mas: python#que-se-ve-dentro-y-fuera-de-una-funcion

Dentro y fuera puede haber dos variables con el mismo nombre. Son distintas, y cambiar una no toca la otra. Así, quien escribe una función no tiene que saber qué nombres usan los demás.

De dentro solo sale lo que devuelve `return`. Si nadie lo guarda ni lo enseña, se pierde.

```python
total = 100


def doble(n):
    total = n * 2
    return total


doble(5)
print(total)
```

```salida
100
```

```adivina
pide: Sin ejecutarlo: ¿qué va a salir?
opciones: 10 | 100 | 200
bien: El `total` de dentro es otro. La función devuelve 10, pero nadie lo guarda. Para eso haría falta `total = doble(5)`.
```

## Datos que se pueden callar

id: por-defecto
idea: Si un dato lleva un valor en la línea del `def`, se puede llamar a la función sin darlo.
mas: python#escribir-una-funcion

`cuantos()` usa el 10, y `cuantos(100)`, el 100. También se puede dar por su nombre: `cuantos(hasta=100)`.

`cuantos` no repite la cuenta de los primos: llama a `es_primo`. Un programa grande es eso, funciones pequeñas que se usan unas a otras.

```python
def es_primo(n):
    for d in range(2, n):
        if n % d == 0:
            return False
    return n > 1


def cuantos(hasta=10):
    total = 0
    for n in range(hasta):
        if es_primo(n):
            total = total + 1
    return total


print(cuantos())
```

```salida
4
```

```cambia
pide: Añade otro dato, `desde`, con 0 por defecto. Y que el final sea `print(cuantos(), cuantos(100, desde=50))`.
da: 4 10
con: desde
pista: La línea es `def cuantos(hasta=10, desde=0):`, y el bucle va por `range(desde, hasta)`.
bien: `cuantos()` sigue dando 4: quien ya la usaba no tiene que cambiar nada.
```

```solucion
def es_primo(n):
    for d in range(2, n):
        if n % d == 0:
            return False
    return n > 1


def cuantos(hasta=10, desde=0):
    total = 0
    for n in range(desde, hasta):
        if es_primo(n):
            total = total + 1
    return total


print(cuantos(), cuantos(100, desde=50))
```

## Desde cero: cuántos divisores tiene

id: divisores
idea: Una función entera, con su bucle y su cuenta. La escribes tú.

Los divisores de 12 son 1, 2, 3, 4, 6 y 12: tiene seis. Escribe una función `divisores` que reciba un número y devuelva cuántos tiene.

Hay que probar con todos, desde el 1 hasta él mismo, y contar los que no dejan resto. Se va a llamar con varios números, así que tiene que devolver el resultado, y no enseñarlo.

Lo que va detrás de `#` es una nota para quien lee. Python no la ejecuta.

```python
# Escribe aquí tu función


print(divisores(12))
```

```salida
NameError: name 'divisores' is not defined
```

```escribe
pide: Escribe la función en lugar de la primera línea.
pista: Empieza con `def divisores(n):` y `total = 0`. Para llegar hasta `n`, el bucle va por `range(1, n + 1)`.
bien: Los que tienen justo dos divisores son los primos. Acabas de encontrar otra forma de buscarlos.
```

```casos
divisores(12) => 6
divisores(1) => 1
divisores(7) => 2
divisores(36) => 9
```

```solucion
def divisores(n):
    total = 0
    for d in range(1, n + 1):
        if n % d == 0:
            total = total + 1
    return total


print(divisores(12))
```
