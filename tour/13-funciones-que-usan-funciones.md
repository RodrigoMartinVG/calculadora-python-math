# Funciones que usan funciones

parte: Programas que crecen
pregunta: ¿Y si lo que cambia no es el número, sino la cuenta?
programa: hace la tabla de cualquier función, y la de su derivada
podras: pasar una función a otra, ordenar por lo que quieras y calcular las cosas solo cuando hacen falta

```python
def tabla(f):
    for x in range(4):
        print(x, round(f(x), 3))


def derivada(f):
    def pendiente(x):
        return (f(x + 0.001) - f(x - 0.001)) / 0.002

    return pendiente


tabla(lambda x: x * x)
tabla(derivada(lambda x: x * x))
```

```salida
0 0
1 1
2 4
3 9
0 0.0
1 2.0
2 4.0
3 6.0
```

## Una función también es un dato

id: funcion-dato
idea: Una función se puede pasar a otra, igual que se pasa un número.
mas: ficha/biseccion

`tabla` recibe una función y la llama `f`. Dentro, `f(x)` la pone a trabajar con cada valor. No sabe qué cuenta hace, ni le importa.

Al pasarla se escribe su nombre sin paréntesis: `cuadrado` es la función, y `cuadrado(3)` es el 9 que devuelve.

```python
def tabla(f):
    for x in range(4):
        print(x, f(x))


def cuadrado(x):
    return x * x


tabla(cuadrado)
```

```salida
0 0
1 1
2 4
3 9
```

```cambia
pide: Escribe otra función, `cubo`, y haz que salga su tabla en lugar de la de los cuadrados.
da: 0 0 | 1 1 | 2 8 | 3 27
con: def cubo
pista: `cubo` es como `cuadrado`, con una `x` más. En la última línea va `tabla(cubo)`.
bien: `tabla` no ha cambiado. Lo que se repite está en un sitio, y lo que cambia se le pasa.
```

```solucion
def tabla(f):
    for x in range(4):
        print(x, f(x))


def cubo(x):
    return x * x * x


tabla(cubo)
```

### 2

```ordena
pide: `dos_veces` le da a una función lo que ella misma ha devuelto. Ordena las líneas para que salga 16. Una sobra.
da: 16
pista: Son dos funciones y una llamada. `mas_tres` se pasa sin paréntesis.
bien: Con los paréntesis, `mas_tres(10)` ya es un 13. A `dos_veces` le llegaría un número, y no una función.
```

```lineas
    return f(f(x))
print(dos_veces(mas_tres, 10))
def mas_tres(n):
print(dos_veces(mas_tres(10), 10))
    return n + 3
def dos_veces(f, x):
```

```solucion
def dos_veces(f, x):
    return f(f(x))


def mas_tres(n):
    return n + 3


print(dos_veces(mas_tres, 10))
```

### 3

```python
# Escribe aquí tu función


print(aplicar(abs, [3, -4]))
```

```salida
NameError: name 'aplicar' is not defined
```

```escribe
pide: Escribe `aplicar(f, v)`, que devuelva una lista con lo que da `f` para cada valor de `v`.
pista: En una línea: `[f(x) for x in v]`. O con una lista que empieza vacía y un `append`.
bien: Sirve con cualquier función, también con las que escribas mañana. Python trae una parecida, que se llama `map`.
```

```casos
aplicar(abs, [3, -4]) => [3, 4]
aplicar(len, ["sol", "luna"]) => [3, 4]
aplicar(str, []) => []
```

```solucion
def aplicar(f, v):
    return [f(x) for x in v]


print(aplicar(abs, [3, -4]))
```

## Sin ponerle nombre

id: lambda
idea: Con `lambda` se escribe una función de una línea justo donde hace falta.
mas: python#escribir-una-funcion-en-una-linea-lambda

Detrás de `lambda` van los datos que recibe, sin paréntesis. Después de los dos puntos, lo que devuelve, sin `return`.

Sirve para cuentas cortas que se usan una sola vez. Si es larga, o se usa más veces, es mejor un `def`: el nombre también explica qué hace.

```python
def tabla(f):
    for x in range(4):
        print(x, f(x))


tabla(lambda x: 2 * x + 1)
```

```salida
0 1
1 3
2 5
3 7
```

```cambia
pide: Haz la tabla de x² + x, sin escribir otro `def`.
da: 0 0 | 1 2 | 2 6 | 3 12
con: lambda
pista: Solo cambia lo que va detrás de los dos puntos: `x * x + x`.
bien: Todos los resultados son pares. Una tabla sirve también para eso, para ver cosas que no esperabas.
```

```solucion
def tabla(f):
    for x in range(4):
        print(x, f(x))


tabla(lambda x: x * x + x)
```

## Ordenar por lo que quieras

id: ordenar-por
idea: Con `key` se le dice a `sorted`, `max` o `min` en qué fijarse para comparar.
mas: listas#ordenar-por-un-criterio

`key` recibe una función. Python la llama con cada valor y compara lo que devuelve, pero lo que te da son los valores de siempre.

En la primera línea compara sin el signo. En la segunda, por cuántas letras tiene cada palabra.

```python
print(sorted([3, -4, 1], key=abs))
print(max(["uno", "tres", "dos"], key=len))
```

```salida
[1, 3, -4]
tres
```

```adivina
pide: ¿Qué enseña la última línea?
opciones: uno | tres | 4
bien: Compara por las letras, pero da la palabra, y no el 4. Sin `key` ganaría `uno`, la última por orden alfabético.
```

### 2

```python
notas = {"ana": 9, "ivo": 7, "eva": 8}
print(max(notas))
```

```salida
ivo
```

```cambia
pide: Tenía que salir quien tiene la mejor nota, y sale el último nombre por orden alfabético. Arréglalo.
da: ana
con: key
pista: Para cada nombre hay que fijarse en su nota: `key=notas.get`.
bien: `notas.get` va sin paréntesis: se le pasa a `max` para que la llame con cada nombre.
```

```solucion
notas = {"ana": 9, "ivo": 7, "eva": 8}
print(max(notas, key=notas.get))
```

### 3

```python
# Escribe aquí tu función


print(mas_cerca([1, 5, 9], 6))
```

```salida
NameError: name 'mas_cerca' is not defined
```

```escribe
pide: Escribe `mas_cerca(v, x)`, que devuelva el número de la lista que está más cerca de `x`.
pista: Es un `min`. Lo que se compara es la distancia: `abs(n - x)`.
bien: La `lambda` usa la `x` que recibió la función. Por eso no se puede escribir fuera de ella.
```

```casos
mas_cerca([1, 5, 9], 6) => 5
mas_cerca([10], 3) => 10
mas_cerca([2, 8], 7) => 8
```

```solucion
def mas_cerca(v, x):
    return min(v, key=lambda n: abs(n - x))


print(mas_cerca([1, 5, 9], 6))
```

## Ordenar por dos cosas

id: dos-criterios
idea: Si `key` da una tupla, se compara lo primero y, cuando hay empate, lo segundo.
mas: listas#ordenar-por-un-criterio

Aquí cada nota va con su nombre, y se ordenan de menor a mayor. `eva` y `ana` empatan, y se quedan en el orden en que estaban.

Para que los números vayan de mayor a menor, se les pone un menos delante. `reverse=True` también le da la vuelta al orden, pero entero, y el desempate saldría al revés.

```python
notas = [("eva", 7), ("ivo", 9), ("ana", 7)]
orden = sorted(notas, key=lambda x: x[1])
for nombre, n in orden:
    print(n, nombre)
```

```salida
7 eva
7 ana
9 ivo
```

```cambia
pide: Haz que salga primero la nota más alta y, si hay empate, por orden alfabético.
da: 9 ivo | 7 ana | 7 eva
con: key
pista: Lo que va detrás de los dos puntos es una tupla: `(-x[1], x[0])`.
bien: Así se ordena una clasificación: por puntos, y después por lo que digan las reglas. Caben tres cosas, o las que hagan falta.
```

```solucion
notas = [("eva", 7), ("ivo", 9), ("ana", 7)]
orden = sorted(notas, key=lambda x: (-x[1], x[0]))
for nombre, n in orden:
    print(n, nombre)
```

## Una función que hace otra

id: hacer-funciones
idea: Una función puede crear otra y devolverla, para usarla después.
mas: ficha/derivada-numerica

`derivada` no da un número: da una función nueva, `pendiente`, que se acuerda de la `f` con la que se creó.

La pendiente en un punto dice cuánto sube la función por cada paso a la derecha. Se calcula con dos puntos muy juntos, uno a cada lado: lo que sube entre ellos, dividido entre lo que hay de uno a otro.

```python
def derivada(f):
    def pendiente(x):
        return (f(x + 0.001) - f(x - 0.001)) / 0.002

    return pendiente


g = derivada(lambda x: x * x)
print(round(g(3), 3))
```

```salida
6.0
```

```cambia
pide: Haz que diga la pendiente de x³ cuando `x` vale 2.
da: 12.0
con: derivada
pista: La función es `lambda x: x ** 3`, y al final se pide `g(2)`.
bien: Derivando a mano sale 3x², que en el 2 vale 12. Esta sirve para casi cualquier función, también las que no se saben derivar.
```

```solucion
def derivada(f):
    def pendiente(x):
        return (f(x + 0.001) - f(x - 0.001)) / 0.002

    return pendiente


g = derivada(lambda x: x ** 3)
print(round(g(2), 3))
```

## Recordar lo ya calculado

id: recordar
idea: `@cache` hace que una función apunte sus resultados, y no los calcule dos veces.
mas: ficha/fibonacci

Cada número de Fibonacci es la suma de los dos anteriores. Aquí `fib` se llama a sí misma para pedirlos, y se para en 0 y en 1, que ya se saben.

El programa está bien escrito, pero no acaba nunca: repite las mismas cuentas una y otra vez.

`cache` está en `functools`. Se pone en la línea de encima del `def`, con una `@` delante.

```python
def fib(n):
    if n < 2:
        return n
    return fib(n - 1) + fib(n - 2)


print(fib(80))
```

```cambia
pide: Ejecútalo y detenlo. Después añade `@cache` y prueba otra vez.
da: 23416728348467685
con: @cache
pista: La primera línea es `from functools import cache`. Y justo encima de `def fib(n):` va `@cache`.
bien: Ahora hace 81 cuentas, y no miles de billones. Solo vale si con los mismos datos da siempre lo mismo.
```

```solucion
from functools import cache


@cache
def fib(n):
    if n < 2:
        return n
    return fib(n - 1) + fib(n - 2)


print(fib(80))
```

## De uno en uno

id: de-uno-en-uno
idea: Con `yield`, una función va dando valores de uno en uno, cuando se los piden.
mas: python#dar-valores-de-uno-en-uno-yield

Con `return` una función acaba. Con `yield` da un valor y se queda en pausa. Al pedirle otro, sigue por donde iba.

Por eso su bucle puede no terminar: aquí da números pares sin fin, y solo se calculan los que se usan. `break` sale del `for` cuando ya basta.

```python
def pares():
    n = 0
    while True:
        yield n
        n = n + 2


for n in pares():
    if n > 6:
        break
    print(n)
```

```salida
0
2
4
6
```

```cambia
pide: Haz que dé las potencias de 2, desde el 1, y que pare al pasar de 20.
da: 1 | 2 | 4 | 8 | 16
con: yield
pista: Empieza en 1, y en cada vuelta se multiplica: `n = n * 2`.
bien: Una función dice qué números hay, y quien la usa, cuántos quiere. Separarlo permite aprovechar las dos cosas por su lado.
```

```solucion
def potencias():
    n = 1
    while True:
        yield n
        n = n * 2


for n in potencias():
    if n > 20:
        break
    print(n)
```

## Lo que se gasta al usarlo

id: se-gasta
idea: Lo que se hace entre paréntesis o con `yield` solo se puede recorrer una vez.
mas: libreria/itertools

Con corchetes, esta línea haría una lista. Con paréntesis no guarda nada: calcula cada cuadrado cuando se lo piden. Así se puede sumar un millón de números sin tenerlos todos en la memoria.

Tiene un precio. Cuando se acaba, está gastado, y no avisa.

```python
cuadrados = (n * n for n in range(5))
print(sum(cuadrados))
print(sum(cuadrados))
```

```salida
30
0
```

```adivina
pide: La primera suma da 30. ¿Y la segunda?
opciones: 30 | 0 | 60
bien: No queda ninguno, y la suma de nada es 0. Si se va a usar más de una vez, mejor una lista.
```

## Desde cero: el signo Σ

id: sumatorio
idea: Ese signo de los libros es un bucle que suma. Lo escribes tú.

Σ es una S griega, de «suma». Debajo dice por dónde se empieza, encima, hasta dónde se llega, y al lado, qué se suma en cada vuelta.

Escribe una función `suma` que reciba esas tres cosas: la función, el primer número y el último, que también cuenta. Con `k * k` del 1 al 3 tiene que dar 1 + 4 + 9.

```python
# Escribe aquí tu función


print(suma(lambda k: k, 1, 100))
```

```salida
NameError: name 'suma' is not defined
```

```escribe
pide: Escribe la función en lugar de la primera línea.
pista: Empieza con `def suma(f, desde, hasta):`. En cada vuelta se suma `f(k)`, y `range` no llega al último.
bien: La próxima vez que veas ese signo en un libro, léelo así: un `for` con una suma dentro.
```

```casos
suma(lambda k: k, 1, 100) => 5050
suma(lambda k: k * k, 1, 3) => 14
suma(abs, -2, 2) => 6
```

```solucion
def suma(f, desde, hasta):
    total = 0
    for k in range(desde, hasta + 1):
        total = total + f(k)
    return total


print(suma(lambda k: k, 1, 100))
```
