# Lo mínimo para empezar

podras: leer y escribir un programa pequeño: guardar valores, decidir, repetir y escribir tus propias funciones

## Ejecutar un programa

id: ejecutar
idea: Un programa es una lista de instrucciones, y Python las sigue de arriba abajo.

`print` enseña en la pantalla lo que va entre sus paréntesis. Un texto lleva comillas, y sale tal cual. Una cuenta va sin comillas, y sale lo que da.

Para que pase algo hay que ejecutarlo. Hasta entonces, un programa solo es texto.

```python
print("hola")
print(2 + 3)
```

```salida
hola
5
```

```cambia
pide: Pulsa Ejecutar y mira lo que sale. Después añade una tercera línea que enseñe `fin`.
da: hola | 5 | fin
pista: Es igual que la primera línea, con otra palabra entre las comillas.
bien: Has escrito tu primera instrucción. Sale la última porque está la última.
```

```solucion
print("hola")
print(2 + 3)
print("fin")
```

## Números y cuentas

id: numeros
idea: Python suma, resta, multiplica y divide, y además sabe repartir.
mas: ficha/euclides

Los signos son `+`, `-`, `*` y `/`. Para elevar se usa `**`: `2 ** 3` es 2 · 2 · 2. Los decimales se escriben con punto.

Hay dos signos que se usan mucho al programar. `//` divide y se queda con la parte entera. `%` da el resto, lo que sobra. Si repartes 17 caramelos entre 5 personas, tocan a 3 y sobran 2.

```python
print(17 / 5)
print(17 // 5)
print(17 % 5)
```

```salida
3.4
3
2
```

```cambia
pide: Un vídeo dura 500 segundos. Cambia las dos últimas líneas para que digan cuántos minutos enteros son y cuántos segundos sobran.
da: 3.4 | 8 | 20
pista: Un minuto tiene 60 segundos. Hay que repartir 500 entre 60.
bien: Son 8 minutos y 20 segundos. `%` sirve siempre que algo se reparte y sobra.
```

```solucion
print(17 / 5)
print(500 // 60)
print(500 % 60)
```

## Nombres

id: nombres
idea: Un valor se guarda con un nombre, y después se usa por su nombre.
mas: python#cambiar-dos-variables-entre-si

A ese nombre se le llama variable. El signo `=` no dice que dos cosas sean iguales. Da una orden: calcula lo de la derecha y guárdalo con este nombre.

Por eso `n = n + 1` no es un disparate. Dice que `n` pasa a ser lo que valía, más uno. El valor de antes se pierde.

```python
n = 5
n = n + 1
n = n * 2
print(n)
```

```salida
12
```

```adivina
pide: Sin ejecutarlo: ¿qué va a salir?
opciones: 5 | 11 | 12
bien: `n` empieza en 5, pasa a ser 6 y después 12. Cada línea usa lo que valía justo antes.
```

## Textos

id: textos
idea: Con una `f` delante de las comillas, un texto puede llevar valores dentro.
mas: python#juntar-texto-y-numeros

Un texto va entre comillas. Si delante lleva una `f`, lo que esté entre llaves no se escribe tal cual: se calcula, y se pone el resultado en su sitio.

Dentro de las llaves cabe un nombre, y también una cuenta. Sin la `f`, saldrían las llaves y el nombre, letra por letra.

```python
nombre = "Ana"
edad = 30
print(f"{nombre} tiene {edad} años")
```

```salida
Ana tiene 30 años
```

```cambia
pide: Haz que diga `Ana cumple 31 años` sin escribir el 31: que lo calcule.
da: Ana cumple 31 años
sin: 31
pista: Entre las llaves también cabe `edad + 1`.
bien: Si cambias `edad` en la segunda línea, el texto se pone al día solo.
```

```solucion
nombre = "Ana"
edad = 30
print(f"{nombre} cumple {edad + 1} años")
```

## Tipos

id: tipos
idea: `3` es un número y `"3"` es un texto, aunque en la pantalla se vean igual.
mas: python#saber-de-que-tipo-es-algo

El tipo de un valor decide qué se puede hacer con él. Con dos números, `+` suma. Con dos textos, los pega.

Para pasar de uno a otro, `int` saca un número entero de un texto, y `str` convierte un número en texto. Hace falta a menudo: lo que se lee de un archivo siempre llega como texto.

```python
a = "3"
b = "4"
print(a + b)
```

```salida
34
```

```cambia
pide: Ejecútalo: sale 34. Cambia la última línea para que dé 7.
da: 7
pista: `int(a)` es el número 3.
bien: `a` y `b` siguen siendo textos. `int` da un número nuevo, y con esos dos sí se suma.
```

```solucion
a = "3"
b = "4"
print(int(a) + int(b))
```

## Leer un error

id: errores
idea: Cuando algo falla, Python se para y dice en qué línea y por qué.
mas: python#leer-un-mensaje-de-error

Le pasa a todo el mundo, todos los días. Un error no estropea nada: se lee, se corrige y se ejecuta otra vez.

Aquí verás dos cosas. Arriba, la línea y una explicación en español, que pone esta web. Debajo, lo que dice Python: la clase de error y, detrás, el motivo. En otros programas solo sale lo segundo, así que conviene acostumbrarse.

```python
edad = 30
print("Ana tiene " + edad + " años")
```

```salida
TypeError: can only concatenate str (not "int") to str
```

```cambia
pide: Ejecútalo y lee el error. Después arréglalo para que diga `Ana tiene 30 años`.
da: Ana tiene 30 años
pista: Se están pegando textos y un número. Conviértelo con `str`, o usa un texto con `f`.
bien: «can only concatenate str» quería decir eso: con un texto solo se puede pegar otro texto.
```

```solucion
edad = 30
print("Ana tiene " + str(edad) + " años")
```

## Verdadero y falso

id: verdadero
idea: Una pregunta también da un valor: `True` si es verdad y `False` si no.
mas: python#pedir-dos-condiciones-a-la-vez

Se compara con `<`, `>`, `<=` (menor o igual) y `>=`. Para saber si dos cosas son iguales se usa `==`, con dos signos, porque uno solo guarda un valor. `!=` pregunta si son distintas.

Las preguntas se juntan. Con `and` tienen que cumplirse las dos. Con `or` basta con una. `not` le da la vuelta a la respuesta.

```python
edad = 15
print(edad > 12)
print(edad > 12 and edad < 15)
```

```salida
True
False
```

```adivina
pide: La primera pregunta da `True`. ¿Y la segunda?
opciones: True | False | 15
bien: 15 no es menor que 15, y con `and` tienen que cumplirse las dos. Con `<=` habría salido `True`.
```

## Decidir con if

id: decidir
idea: Con `if`, una parte del programa solo se ejecuta si algo se cumple.
mas: python#elegir-entre-varios-casos

La línea del `if` termina en dos puntos. Lo que depende de ella va debajo, con cuatro espacios delante: esos espacios dicen qué está dentro.

`else` recoge todos los demás casos. Entre los dos se puede poner `elif`, que hace otra pregunta si la anterior no se cumplió. Se prueban en orden, y solo se ejecuta la primera parte que se cumple.

```python
n = 0
if n % 2 == 0:
    print("par")
else:
    print("impar")
```

```salida
par
```

```cambia
pide: Con 0 sale `par`. Añade un caso más para que con 0 diga `cero`, y usa `elif` para los pares.
da: cero
con: elif
pista: La primera pregunta pasa a ser `if n == 0:`. La de los pares va después, con `elif`.
bien: Prueba ahora a poner 4 y 7 en la primera línea. Cada uno entra por un sitio distinto.
```

```solucion
n = 0
if n == 0:
    print("cero")
elif n % 2 == 0:
    print("par")
else:
    print("impar")
```

## Repetir con for

id: repetir
idea: `for` repite lo que tiene dentro, y en cada vuelta el nombre vale otra cosa.
mas: python#repetir-algo-un-numero-de-veces

`range(3)` va dando 0, 1 y 2. Empieza en 0 y no llega al 3: son tres vueltas. Con dos números se elige dónde empieza: `range(4, 7)` da 4, 5 y 6.

Como en el `if`, lo que se repite va con cuatro espacios delante. El `fin` no los lleva, y por eso sale una sola vez, al acabar.

```python
for i in range(3):
    print(i)
print("fin")
```

```salida
0
1
2
fin
```

```cambia
pide: Haz que cuente del 1 al 5, y después diga `fin`.
da: 1 | 2 | 3 | 4 | 5 | fin
con: range
pista: Tiene que empezar en 1, y el segundo número de `range` no llega a salir.
bien: El final no entra. Por eso, para llegar al 5 se escribe un 6.
```

```solucion
for i in range(1, 6):
    print(i)
print("fin")
```

## Repetir con while

id: mientras
idea: `while` repite mientras algo se cumpla, cuando no sabes cuántas vueltas harán falta.
mas: python#salir-de-un-bucle-antes-de-tiempo

Mira la condición antes de cada vuelta. Si se cumple, hace lo de dentro y vuelve a mirar. Si no, sigue por debajo. Dentro tiene que cambiar algo para que deje de cumplirse. Si no, no termina nunca, y hay que pulsar Detener.

Este programa ahorra 30 al mes y cuenta los meses que tarda en llegar a 200.

```python
ahorro = 0
meses = 0
while ahorro < 200:
    ahorro = ahorro + 30
    meses = meses + 1
print(meses)
```

```salida
7
```

```adivina
pide: Sin ejecutarlo: ¿cuántos meses van a salir?
opciones: 6 | 7 | 200
bien: A los 6 meses hay 180. Todavía es menos que 200, así que da otra vuelta.
```

## Escribir una función

id: funciones
idea: Una función son instrucciones con nombre, para usarlas las veces que quieras.
mas: python#escribir-una-funcion

`def` la escribe. Entre paréntesis va el dato que recibe, y `return` dice qué devuelve. Escribirla no la ejecuta: se pone a trabajar al llamarla, como en `doble(4)`.

Devolver no es lo mismo que enseñar. Con lo que devuelve se puede hacer otra cuenta. Lo que enseña `print` solo se ve.

```python
def doble(n):
    return n * 2


print(doble(4) + 1)
```

```salida
9
```

```cambia
pide: Escribe otra función, `triple`, y añade al final una línea que enseñe `triple(5)`.
da: 9 | 15
con: def triple
pista: Copia las dos líneas de `doble` y cambia el nombre y el número.
bien: Ahora tienes dos piezas. También se pueden juntar: prueba `doble(triple(5))`.
```

```solucion
def doble(n):
    return n * 2


def triple(n):
    return n * 3


print(doble(4) + 1)
print(triple(5))
```

## Dentro y fuera de una función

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

## Un programa entero

id: programa
idea: Con lo que has visto ya se pueden buscar números primos.
mas: ficha/primalidad-por-tanteo

Un número es primo si solo se puede dividir entre 1 y entre él mismo. La función prueba a dividir `n` entre todos los números menores, desde el 2. Si alguno no deja resto, ya sabe la respuesta: `return` da `False` y termina ahí.

Si llega al final, no ha encontrado ninguno. Entonces es primo, siempre que sea mayor que 1.

```python
def es_primo(n):
    for d in range(2, n):
        if n % d == 0:
            return False
    return n > 1


for n in range(10):
    if es_primo(n):
        print(f"{n} es primo")
```

```salida
2 es primo
3 es primo
5 es primo
7 es primo
```

```cambia
pide: Haz que al final diga cuántos hay: `Son 4`. Que los cuente el programa.
da: 2 es primo | 3 es primo | 5 es primo | 7 es primo | Son 4
sin: 4
pista: Hace falta una variable que valga 0 antes del `for`, y que suba uno cada vez que aparece un primo.
bien: Has usado todo lo del bloque en un solo programa. Con `range(100)` te dirá cuántos hay hasta el 99.
```

```solucion
def es_primo(n):
    for d in range(2, n):
        if n % d == 0:
            return False
    return n > 1


cuantos = 0
for n in range(10):
    if es_primo(n):
        print(f"{n} es primo")
        cuantos = cuantos + 1
print(f"Son {cuantos}")
```
