# Que te puedas fiar

parte: Programas que crecen
pregunta: ¿Cómo sabes que está bien, y que lo entenderá otro?
programa: se comprueba solo, y que otra persona puede leer
podras: encontrar los fallos antes que nadie, y escribir programas que se entienden dentro de un año
puerta: etapas

```python
def media(v: list[float]) -> float:
    """La media de una lista. Avisa si está vacía."""
    if not v:
        raise ValueError("no hay datos")
    return sum(v) / len(v)


def test_media():
    assert media([5]) == 5
    assert media([1, 2, 3]) == 2
    print("media: bien")


test_media()
```

```salida
media: bien
```

## Qué casos probar

id: que-probar
idea: Un fallo se esconde donde nadie mira: conviene probar los casos raros.
mas: python#comprobar-que-una-funcion-va-bien

Esta función busca el número mayor. Con los dos primeros ejemplos va bien, y parece terminada. El tercero enseña el fallo.

Antes de dar algo por bueno se prueba con lo vacío, con uno solo, con negativos y con repetidos. También cuando lo que se busca está al principio o al final.

```python
def mayor(v):
    m = 0
    for x in v:
        if x > m:
            m = x
    return m


print(mayor([3, 8, 5]))
print(mayor([7]))
print(mayor([-4, -9]))
```

```salida
8
7
0
```

```cambia
pide: El mayor de -4 y -9 no es 0. Arregla la función.
da: 8 | 7 | -4
pista: Empieza en 0, y ningún negativo lo supera. Tiene que empezar por uno de la lista: `v[0]`.
bien: No daba ningún error, y por eso es de los peores fallos. Solo se ve si alguien prueba ese caso.
```

```solucion
def mayor(v):
    m = v[0]
    for x in v:
        if x > m:
            m = x
    return m


print(mayor([3, 8, 5]))
print(mayor([7]))
print(mayor([-4, -9]))
```

## La prueba que no prueba nada

id: no-prueba-nada
idea: Una prueba que no has visto fallar puede no estar mirando nada.
mas: python#comprobar-que-una-funcion-va-bien

Las pruebas se suelen juntar en una función, para repetirlas cuando se quiera. Aquí hay dos, el programa acaba sin quejarse, y parece que todo va bien.

Pero `media` está mal: divide siempre entre 2. Y nadie se entera, porque a `test_media` no la llama nadie.

```python
def media(v):
    return sum(v) / 2


def test_media():
    assert media([4, 8]) == 6
    assert media([1, 2, 3]) == 2
    print("media: bien")


print("fin")
```

```salida
fin
```

```cambia
pide: Haz que se ejecuten las pruebas antes de `fin`. Después arregla lo que encuentren.
da: media: bien | fin
pista: Encima del último `print`, sin espacios delante, `test_media()`. Saldrá un error: la función divide entre 2, y no entre cuántos hay.
bien: Un truco: antes de fiarte de una prueba, estropea la función a propósito y mira si lo nota.
```

```solucion
def media(v):
    return sum(v) / len(v)


def test_media():
    assert media([4, 8]) == 6
    assert media([1, 2, 3]) == 2
    print("media: bien")


test_media()
print("fin")
```

## Pruebas con nombre

id: con-nombre
idea: Si cada prueba es una función, un programa puede buscarlas y ejecutarlas todas.
mas: python#comprobar-que-una-funcion-va-bien

Así no se olvida ninguna, y el nombre dice qué ha fallado. Por costumbre empiezan por `test_`.

`globals()` es un diccionario con todo lo que hay en el programa. El bucle lo recorre, se queda con lo que empieza así, que es lo que pregunta `startswith`, y lo ejecuta. `list` lo copia antes, porque el propio bucle crea nombres nuevos.

```python
def media(v):
    return sum(v) / len(v)


def test_de_uno():
    assert media([5]) == 5


for nombre, f in list(globals().items()):
    if nombre.startswith("test_"):
        f()
        print("bien:", nombre)
```

```salida
bien: test_de_uno
```

```cambia
pide: Añade otra prueba encima del `for`, `test_negativos`: la media de -2 y 2 es 0.
da: bien: test_de_uno | bien: test_negativos
con: def test_negativos
pista: Es como la otra: `assert media([-2, 2]) == 0`. No hay que llamarla en ningún sitio.
bien: Así funciona pytest, la herramienta que más se usa. En tu ordenador se instala, y busca las pruebas ella sola.
```

```solucion
def media(v):
    return sum(v) / len(v)


def test_de_uno():
    assert media([5]) == 5


def test_negativos():
    assert media([-2, 2]) == 0


for nombre, f in list(globals().items()):
    if nombre.startswith("test_"):
        f()
        print("bien:", nombre)
```

## Un error que viene de lejos

id: viene-de-lejos
idea: El error sale en una línea, pero la culpa puede ser de quien la llamó.
mas: python#leer-un-mensaje-de-error

Aquí falla `media`, al dividir entre 0. Pero `media` está bien: una lista vacía no tiene media. Lo que está mal es darle una.

Se busca hacia atrás. ¿Quién la llamó? `nota_final`. ¿Con qué? Con `aprobadas`. ¿Y por qué está vacía? Porque ninguna nota llega a 5. Por eso un error largo se lee de abajo arriba: abajo está dónde ha fallado, y encima, quién la llamó.

```python
def media(v):
    return sum(v) / len(v)


def nota_final(notas):
    aprobadas = [n for n in notas if n >= 5]
    return media(aprobadas)


print(nota_final([3, 4]))
```

```salida
ZeroDivisionError: division by zero
```

```cambia
pide: Si no hay ninguna aprobada, la nota final es 0. Arréglalo sin tocar `media`.
da: 0
con: def nota_final
pista: En `nota_final`, antes de llamar a `media`: `if not aprobadas:` y `return 0`.
bien: Si `media` devolviera 0, escondería el mismo fallo en todos los demás sitios donde se usa.
```

```solucion
def media(v):
    return sum(v) / len(v)


def nota_final(notas):
    aprobadas = [n for n in notas if n >= 5]
    if not aprobadas:
        return 0
    return media(aprobadas)


print(nota_final([3, 4]))
```

## Mirar por dentro

id: mirar-por-dentro
idea: Si no falla pero sale mal, mira cuánto vale cada cosa mientras funciona.
mas: python#comprobar-que-una-funcion-va-bien

Esta función tenía que dar el mayor, que es 9. Python no puede avisar, porque no sabe qué querías.

Hay dos maneras de mirar: un `print` dentro del bucle, que después se quita, o «Ver paso a paso». No hace falta verlo todo. Busca la primera vuelta en que algo no valga lo que esperabas: ahí está el fallo, o justo antes.

```python
def mayor(v):
    for x in v:
        m = v[0]
        if x > m:
            m = x
    return m


print(mayor([3, 9, 5]))
```

```salida
5
```

```cambia
pide: Mira cuánto vale `m` en cada vuelta, encuentra el fallo y arréglalo.
da: 9
con: def mayor
pista: En la vuelta del 5, `m` vuelve a valer 3 y pierde el 9. Hay una línea que tendría que hacerse una sola vez.
bien: Leyendo el código parecía bueno. Mirando los valores, se ve en la tercera vuelta.
```

```solucion
def mayor(v):
    m = v[0]
    for x in v:
        if x > m:
            m = x
    return m


print(mayor([3, 9, 5]))
```

## Decir qué hace

id: decir-que-hace
idea: La primera línea de una función puede ser un texto que explique qué hace.
mas: python#explicar-que-hace-una-funcion

Va entre tres comillas, y sale al pedir ayuda con `help`. Dice qué hace, y no cómo: eso ya está en el código.

En la línea del `def`, `n: int` dice que espera un entero, y `-> int`, que devuelve otro. Son notas para quien lee y para el editor.

```python
def doble(n: int) -> int:
    """El doble de un número entero."""
    return n * 2


print(doble(4))
print(doble("ab"))
```

```salida
8
abab
```

```adivina
pide: La última línea le da un texto. ¿Qué sale?
opciones: un error | abab | None
bien: Python no comprueba esas notas, y un texto por 2 es el texto dos veces. De comprobarlas se encargan otras herramientas.
```

## Que se lea de un vistazo

id: que-se-lea
idea: El código se escribe una vez y se lee muchas: los nombres son lo que más ayuda.
mas: python#quedarse-con-los-que-cumplen-algo

Este programa está bien, pero hay que descifrarlo. `f`, `l` y `a` no dicen nada, y las posiciones sobran, porque solo interesan los valores.

Un buen nombre ahorra un comentario. No hace falta que sea largo: basta con que diga qué es.

```python
def f(l):
    a = 0
    for i in range(len(l)):
        if l[i] % 2 == 0:
            a = a + l[i]
    return a


print(f([1, 2, 3, 4]))
```

```salida
6
```

```cambia
pide: Que siga dando 6. Llámala `suma_pares`, pon nombres que se entiendan y recorre los valores, sin posiciones.
da: 6
con: def suma_pares
sin: range
pista: El bucle queda `for n in numeros:`, y dentro se pregunta por `n`. No olvides cambiar también la última línea.
bien: Cambiar cómo está escrito sin cambiar lo que hace es parte del oficio. Con pruebas, se hace sin miedo.
```

```solucion
def suma_pares(numeros):
    total = 0
    for n in numeros:
        if n % 2 == 0:
            total = total + n
    return total


print(suma_pares([1, 2, 3, 4]))
```

## Desde cero: que pasen estas pruebas

id: mediana
idea: Primero están las pruebas, y después escribes la función que las pasa.
mas: ficha/media-varianza-y-mediana

La mediana es el valor que queda en medio al ordenarlos. Si hay un número par de valores, no hay uno en medio: es la media de los dos centrales.

Escribe una función `mediana` que reciba una lista. Las pruebas de abajo dicen qué tiene que dar en cada caso. Léelas antes de empezar: ya explican lo que se pide.

```python
# Escribe aquí tu función


print(mediana([3, 1, 2]))
```

```salida
NameError: name 'mediana' is not defined
```

```escribe
pide: Escribe la función en lugar de la primera línea.
pista: Ordena con `sorted`. Con `mitad = len(v) // 2`, el del medio es `v[mitad]`. Si hay un número par de valores, hace falta también `v[mitad - 1]`.
bien: Mucha gente trabaja así, con las pruebas primero. Obligan a pensar qué tiene que hacer antes de cómo.
```

```casos
mediana([3, 1, 2]) => 2
mediana([4, 1, 3, 2]) => 2.5
mediana([7]) => 7
```

```solucion
def mediana(v):
    v = sorted(v)
    mitad = len(v) // 2
    if len(v) % 2 == 1:
        return v[mitad]
    return (v[mitad - 1] + v[mitad]) / 2


print(mediana([3, 1, 2]))
```
