# Cosas que verás por ahí

parte: Sueltas
pregunta: ¿Qué es eso que he visto en el código de otra persona?
podras: leer casi cualquier programa corriente de Python, y saber qué buscar cuando algo no te suene

## Números bien colocados

id: formato
idea: Detrás de dos puntos, dentro de las llaves, se dice cómo se escribe un valor.
mas: python#redondear-al-ensenar-un-numero

`{x:.2f}` lo escribe con dos decimales. `{x:8}` le guarda ocho huecos, para que las columnas queden rectas. Con `<` se pega a la izquierda, y con `>`, a la derecha.

Se pueden juntar. Solo cambia cómo se ve: el número sigue teniendo todos sus decimales.

```python
compra = [("pan", 1.5), ("aceite", 12.25)]
for nombre, precio in compra:
    print(f"{nombre:<8}{precio:>6.2f}")
```

```salida
pan       1.50
aceite   12.25
```

```cambia
pide: Haz que los precios salgan con tres decimales, sin cambiar los huecos.
da: pan      1.500 | aceite  12.250
pista: El 6 son los huecos, y el 2, los decimales.
bien: Prueba también con `{precio:,}` y un número grande: separa los miles.
```

```solucion
compra = [("pan", 1.5), ("aceite", 12.25)]
for nombre, precio in compra:
    print(f"{nombre:<8}{precio:>6.3f}")
```

## El if del final

id: si-es-el-principal
idea: `if __name__ == "__main__":` separa usar un archivo de ejecutarlo.
mas: datos#que-un-archivo-no-haga-cosas-al-importarlo

Al importar un archivo, Python lo ejecuta entero, también lo que tenga suelto al final.

`__name__` lo pone Python. En el programa que se ejecuta vale `"__main__"`, y en uno importado, el nombre del archivo. Con ese `if` se distinguen.

```archivo mias.py
def doble(n):
    return n * 2


print("soy", __name__)
if __name__ == "__main__":
    print("probando:", doble(4))
```

```python
print("soy", __name__)
import mias
```

```salida
soy __main__
soy mias
```

```adivina
pide: ¿Qué sale al final?
opciones: probando: 8 | soy mias | soy __main__
bien: Las pruebas no salen al importarlo. Solo al ejecutar `mias.py`.
```

## Preguntas en una línea

id: en-una-pregunta
idea: Hay formas cortas de elegir entre dos valores y de preguntar por muchos a la vez.
mas: python#elegir-o-preguntar-en-una-sola-linea

`A if pregunta else B` da una cosa o la otra, y cabe dentro de una cuenta. `1 <= n <= 10` se escribe como en los libros.

`all` dice si se cumplen todas, y `any`, si se cumple alguna. Las dos se paran en cuanto saben la respuesta.

```python
n = 7
print("par" if n % 2 == 0 else "impar")
print(1 <= n <= 10)
print(all(n % d != 0 for d in range(2, n)))
```

```salida
impar
True
True
```

```cambia
pide: La última línea dice que ninguno lo divide. Dale la vuelta con `any`: que diga si alguno lo divide.
da: impar | True | False
con: any
pista: Cambian dos cosas: `all` por `any`, y `!=` por `==`.
bien: Con `all` era la función `es_primo`, en una línea. ¿Se lee mejor? Depende de quién la lea.
```

```solucion
n = 7
print("par" if n % 2 == 0 else "impar")
print(1 <= n <= 10)
print(any(n % d == 0 for d in range(2, n)))
```

## Todos los datos que quieras

id: asterisco
idea: Con un asterisco, una función recibe cuantos datos le den, y los guarda juntos.
mas: python#recibir-cuantos-datos-quieran-darle-el-asterisco

En la línea del `def`, `*numeros` los recoge todos en uno, que se recorre como una lista. Así funciona `print`, que enseña los que le des.

Al llamar hace lo contrario: reparte una lista en datos sueltos. Con dos asteriscos es igual, pero para los que llevan nombre, y usa un diccionario.

```python
def suma(*numeros):
    total = 0
    for n in numeros:
        total = total + n
    return total


v = [4, 5]
print(suma(1, 2, 3))
print(suma(*v, 1))
```

```salida
6
10
```

```adivina
pide: ¿Qué da la segunda?
opciones: 10 | 9 | un error
bien: Recibe tres números: 4, 5 y 1. Sin el asterisco recibiría una lista y un 1, y no se pueden sumar.
```

## Lo de la arroba

id: arroba
idea: Un decorador es una función que envuelve a otra, para añadirle algo.
mas: python#anadirle-algo-a-una-funcion-la-arroba

Ya has usado `@cache` y `@property`. `@avisar` encima de un `def` hace que `doble` pase a ser lo que devuelve `avisar(doble)`: otra función, que enseña los datos y después llama a la de siempre.

`*datos` recoge lo que le den y lo pasa tal cual. Así vale para cualquier función.

```python
def avisar(f):
    def nueva(*datos):
        print("entra", *datos)
        return f(*datos)

    return nueva


@avisar
def doble(n):
    return n * 2


print(doble(4))
```

```salida
entra 4
8
```

```cambia
pide: Haz que enseñe lo que sale, en lugar de lo que entra: `sale 8`.
da: sale 8 | 8
sin: 8
pista: Guarda lo que da: `r = f(*datos)`. Después `print("sale", r)`, y al final `return r`.
bien: No has tocado `doble`. Por eso se usan: medir cuánto tarda, apuntar quién llama o repetir si falla.
```

```solucion
def avisar(f):
    def nueva(*datos):
        r = f(*datos)
        print("sale", r)
        return r

    return nueva


@avisar
def doble(n):
    return n * 2


print(doble(4))
```

## Tu propio with

id: tu-with
idea: `with` hace algo al entrar y algo al salir, y se puede escribir uno propio.
mas: python#hacer-algo-siempre-falle-o-no-finally-y-with

Con `@contextmanager`, lo que hay antes del `yield` se hace al entrar, y lo de después, al salir. Esta caja solo dice cuándo se cierra.

Pero si algo falla dentro, el programa salta por encima de la última línea, y la caja se queda abierta. Para eso está `finally`: va detrás de un `try`, y se ejecuta siempre.

```python
from contextlib import contextmanager


@contextmanager
def caja():
    yield
    print("cierra")


try:
    with caja():
        print(1 / 0)
except ZeroDivisionError:
    print("no se puede")
```

```salida
no se puede
```

```cambia
pide: Haz que la caja se cierre también cuando algo falla.
da: cierra | no se puede
con: finally
pista: El `yield` va dentro de un `try:`, y el `print` de cerrar, dentro de `finally:`.
bien: Es lo que hace `with open(…)` con los archivos: los cierra pase lo que pase.
```

```solucion
from contextlib import contextmanager


@contextmanager
def caja():
    try:
        yield
    finally:
        print("cierra")


try:
    with caja():
        print(1 / 0)
except ZeroDivisionError:
    print("no se puede")
```

## Buscar por la forma

id: por-la-forma
idea: Una expresión regular describe cómo es lo que buscas, en lugar de decir qué es.
mas: textos#buscar-por-la-forma-expresiones-regulares

Están en `re`. `\d` es una cifra, y el `+` quiere decir una o más, así que `\d+` es un número entero. Lo que no es especial se busca tal cual.

La `r` de delante de las comillas hace que las barras se queden como están. Se pone siempre.

```python
import re

texto = "Sale a las 9:30 y vuelve a las 18:05"
print(re.findall(r"\d+", texto))
```

```salida
['9', '30', '18', '05']
```

```cambia
pide: Haz que encuentre las dos horas enteras.
da: ['9:30', '18:05']
con: findall
pista: Una hora es un número, dos puntos y otro número.
bien: Para buscar una palabra que ya sabes basta con `in`. Esto es para cuando solo conoces la forma.
```

```solucion
import re

texto = "Sale a las 9:30 y vuelve a las 18:05"
print(re.findall(r"\d+:\d+", texto))
```

## Según la forma del dato

id: match
idea: `match` mira qué forma tiene un dato, y de paso le saca las piezas.
mas: python#elegir-segun-la-forma-de-un-dato-match

Cada `case` describe una forma. `["suma", a, b]` es una lista de tres que empieza por `"suma"`, y los otros dos se guardan en `a` y en `b`. `_` es cualquier otra cosa.

Para comparar un valor con otro basta con `if`. `match` merece la pena cuando también hay que desmontarlo.

```python
def haz(orden):
    match orden.split():
        case ["suma", a, b]:
            return int(a) + int(b)
        case _:
            return "no te entiendo"


print(haz("suma 2 3"))
print(haz("resta 5 1"))
```

```salida
5
no te entiendo
```

```cambia
pide: Enséñale a restar.
da: 5 | 4
con: case
sin: 4
pista: Otro `case` como el primero, con `"resta"` y un signo menos. Va antes del `_`, que se queda con todo.
bien: Así empieza cualquier programa que lee órdenes, también el propio Python.
```

```solucion
def haz(orden):
    match orden.split():
        case ["suma", a, b]:
            return int(a) + int(b)
        case ["resta", a, b]:
            return int(a) - int(b)
        case _:
            return "no te entiendo"


print(haz("suma 2 3"))
print(haz("resta 5 1"))
```

## Una lista cerrada de opciones

id: opciones
idea: Con `Enum` se dice qué valores puede tener algo, y ninguno más.
mas: python#cerrar-la-lista-de-opciones-enum

Una tarea está pendiente o hecha. Guardado como texto, `"pendiente"`, una errata no da ningún error: la comparación sale falsa, y el programa sigue por donde no debe.

Aquí hay una errata, pero el nombre no existe, y Python lo dice al momento.

```python
from enum import Enum


class Estado(Enum):
    PENDIENTE = 1
    HECHA = 2


tarea = Estado.PENDIENTE
if tarea == Estado.PENDINTE:
    print("Queda por hacer")
else:
    print("Ya está")
```

```salida
AttributeError: type object 'Estado' has no attribute 'PENDINTE'
```

```cambia
pide: Ejecútalo, lee el error y corrige la errata.
da: Queda por hacer
con: Estado.PENDIENTE
sin: PENDINTE
pista: El mensaje dice qué nombre no encuentra. Compáralo con los dos de la clase.
bien: Con textos habría dicho «Ya está», y nadie se habría enterado.
```

```solucion
from enum import Enum


class Estado(Enum):
    PENDIENTE = 1
    HECHA = 2


tarea = Estado.PENDIENTE
if tarea == Estado.PENDIENTE:
    print("Queda por hacer")
else:
    print("Ya está")
```

## Letras y bytes

id: bytes
idea: Un ordenador solo guarda números: cada letra se convierte en uno o varios bytes.
mas: ficha/cambio-de-base-numerica

Un byte es un número del 0 al 255. `encode` pasa un texto a bytes, y `decode` hace el camino de vuelta. Se escriben con una `b` delante.

La regla que se usa casi siempre se llama UTF-8. Las letras del inglés ocupan uno. Las demás, más. Cuando ves `aÃ±o` en lugar de `año`, alguien leyó los bytes con otra regla.

```python
texto = "año"
print(len(texto))
print(len(texto.encode()))
```

```salida
3
4
```

```adivina
pide: La palabra tiene tres letras. ¿Cuántos bytes ocupa?
opciones: 3 | 4 | 6
bien: La `ñ` ocupa dos. Un emoji ocupa tres o más, aunque en la pantalla sea un solo dibujo.
```
