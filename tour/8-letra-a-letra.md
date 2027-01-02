# Letra a letra

parte: Trabajar con datos
pregunta: ¿Qué hay dentro de una palabra?
programa: dice si una frase se lee igual al revés
podras: recorrer un texto, sacarle un trozo, limpiarlo, construir otro y hacer cuentas con sus letras

```python
def igual_al_reves(frase):
    limpia = ""
    for letra in frase.lower():
        if letra.isalpha():
            limpia += letra
    return limpia == limpia[::-1]


for frase in ["Ana lava lana.", "Ana lava ropa."]:
    print(frase, igual_al_reves(frase))
```

```salida
Ana lava lana. True
Ana lava ropa. False
```

## Un texto también se recorre

id: recorrer-texto
idea: `for` recorre un texto letra a letra, igual que una lista.
mas: python#recorrer-un-texto-letra-a-letra

En cada vuelta, `letra` es la siguiente. Los espacios y los signos cuentan como una letra más, y `len` dice cuántas hay.

`in` también funciona: `letra in "aeiou"` pregunta si es una de esas cinco. Con un trozo más largo busca el trozo entero, y `"cia" in "murcia"` es `True`.

```python
for letra in "murcia":
    if letra in "aeiou":
        print(letra)
```

```salida
u
i
a
```

```cambia
pide: Haz que salgan las consonantes en lugar de las vocales.
da: m | r | c
con: for
pista: Lo contrario de `in` es `not in`.
bien: Cuidado con las tildes. Para Python, `á` y `a` son dos letras distintas, y aquí la `á` saldría como consonante.
```

```solucion
for letra in "murcia":
    if letra not in "aeiou":
        print(letra)
```

### 2

```python
vocales = 0
for letra in "aire":
    if letra in "aeiou":
        vocales += 1
print(vocales)
```

```salida
3
```

```sigue
pide: Sin ejecutarlo: ¿cuánto vale `vocales` al acabar cada vuelta?
pista: La `r` no es una vocal, así que en esa vuelta la cuenta se queda igual.
bien: Es la cuenta de siempre. Da lo mismo recorrer números, una lista o un texto.
```

```tabla
letra | vocales
'a' | 1
'i' | ¿2?
'r' | ¿2?
'e' | ¿3?
```

### 3

```python
palabra = "ananas"
```

```escribe
pide: Escribe debajo un programa que diga cuántas veces sale en `palabra` su primera letra.
pista: La primera es `palabra[0]`. Recorre la palabra y cuenta las que sean iguales.
bien: También está hecho: `palabra.count(palabra[0])`. Ahora ya sabes lo que hace por dentro.
```

```casos
palabra = "ananas" => 3
palabra = "sol" => 1
palabra = "oso" => 2
```

```solucion
palabra = "ananas"
veces = 0
for letra in palabra:
    if letra == palabra[0]:
        veces += 1
print(veces)
```

## Una letra, un trozo o todo al revés

id: al-reves
idea: Un texto tiene posiciones, como una lista, y `[::-1]` lo da del revés.
mas: textos#dar-la-vuelta-a-un-texto-o-a-una-lista

`palabra[0]` es la primera letra, y `palabra[-1]`, la última. `palabra[2:4]` es un trozo, y no llega a la 4.

Cabe un tercer número, que es el salto, como en `range`. Con `[::2]` sale una letra sí y otra no. Con -1 se va de atrás adelante. Las listas hacen lo mismo.

```python
palabra = "python"
print(palabra[0], palabra[-1], palabra[2:4])
print(palabra[::-1])
```

```salida
p n th
nohtyp
```

```adivina
pide: Sin ejecutarlo: ¿qué sale en la última línea?
opciones: nohtyp | nohty | n
bien: Como no dice dónde empezar ni dónde acabar, lo coge entero. Y como el salto es -1, empieza por el final.
```

### 2

```ordena
pide: Pasa la primera letra al final: de `python` tiene que salir `ythonp`. Ordena las líneas. Una sobra.
da: ythonp
pista: Hacen falta dos trozos: la primera letra, y todo lo demás. Después se juntan con `+`.
bien: `[0:]` es la palabra entera. `[1:]` es todo menos la primera, y se usa a todas horas.
```

```lineas
print(resto + primera)
resto = palabra[0:]
primera = palabra[0]
palabra = "python"
resto = palabra[1:]
```

```solucion
palabra = "python"
primera = palabra[0]
resto = palabra[1:]
print(resto + primera)
```

### 3

```python
n = 472
```

```escribe
pide: Escribe debajo un programa que enseñe el número `n` con las cifras al revés. Con 472 sale 274.
pista: Un número no tiene posiciones. Pásalo a texto con `str(n)`, y a ese texto le das la vuelta.
bien: Con 120 sale `021`. Si tiene que ser un número, `int("021")` da 21.
```

```casos
n = 472 => 274
n = 5 => 5
n = 120 => 021
```

```solucion
n = 472
print(str(n)[::-1])
```

## Un texto no se cambia

id: no-se-cambia
idea: Las letras de un texto no se pueden cambiar. Se hace otro texto con lo que quieras.

En una lista se puede poner algo en `v[0]`. En un texto no, y es lo que dice el error: un texto (`str`) no deja cambiar una posición.

Parece un estorbo, pero tiene su ventaja: si le pasas un texto a una función, sabes que vuelve igual. Para cambiarlo se juntan trozos con `+`, y el resultado se puede guardar con el mismo nombre.

```python
palabra = "casa"
palabra[0] = "m"
print(palabra)
```

```salida
TypeError: 'str' object does not support item assignment
```

```cambia
pide: Tiene que salir `masa`. Hazlo con lo que hay en `palabra`, sin escribir la palabra nueva.
da: masa
con: palabra
sin: masa
pista: Junta la `m` con todo lo de `palabra`, menos la primera letra.
bien: `palabra` es ahora otro texto. El de antes no ha cambiado: se ha quedado sin nombre.
```

```solucion
palabra = "casa"
palabra = "m" + palabra[1:]
print(palabra)
```

## Lo que sabe hacer un texto

id: ordenes-de-texto
idea: Un texto trae sus propias órdenes, que se ponen detrás de un punto y dan otro texto.
mas: textos#quitar-los-espacios-de-los-lados-de-un-texto

`strip` quita los espacios de los lados, `lower` lo pasa a minúsculas y `replace` cambia un trozo por otro. Como cada una da un texto, se ponen en fila, y se hacen de izquierda a derecha.

Otras contestan preguntas. `count` dice cuántas veces sale un trozo. `find`, en qué posición empieza, y -1 si no está.

```python
frase = "  Ana lava lana.  "
limpia = frase.strip().lower()
print(limpia)
print(limpia.replace("lana", "ropa"))
```

```salida
ana lava lana.
ana lava ropa.
```

```cambia
pide: Quita también el punto, en las dos líneas a la vez.
da: ana lava lana | ana lava ropa
con: replace
pista: Cambia el punto por nada, `.replace(".", "")`, al final de la segunda línea.
bien: Casi todo lo que llega escrito por una persona se limpia así antes de compararlo con nada.
```

```solucion
frase = "  Ana lava lana.  "
limpia = frase.strip().lower().replace(".", "")
print(limpia)
print(limpia.replace("lana", "ropa"))
```

### 2

```python
nombre = "  ana  "
nombre.strip()
print(f"[{nombre}]")
```

```salida
[  ana  ]
```

```cambia
pide: Tenía que quitar los espacios, y siguen ahí. Haz que salga `[ana]`.
da: [ana]
con: strip
pista: `strip` no cambia `nombre`. Da otro texto, y aquí nadie lo guarda.
bien: Con las listas es al revés: `v.sort()` cambia la lista y no da nada. Un texto no puede cambiar, así que siempre da otro.
```

```solucion
nombre = "  ana  "
nombre = nombre.strip()
print(f"[{nombre}]")
```

### 3

```python
hora = "9:45"
```

```escribe
pide: La hora llega como texto, a veces con una cifra delante y a veces con dos. Escribe debajo un programa que enseñe solo los minutos.
pista: `hora.find(":")` dice dónde están los dos puntos. Los minutos empiezan en la posición siguiente.
bien: Si los minutos llevan siempre dos cifras, `hora[-2:]` hace lo mismo. Hay que saber cómo vienen los datos.
```

```casos
hora = "9:45" => 45
hora = "12:05" => 05
hora = "0:30" => 30
```

```solucion
hora = "9:45"
sitio = hora.find(":")
print(hora[sitio + 1:])
```

## Construir un texto

id: construir-texto
idea: Se empieza con un texto vacío, y se le van pegando las letras que interesan.
mas: textos#comparar-sin-mirar-mayusculas-ni-tildes

Es como llevar la cuenta o llenar una lista, pero con letras. `""` es un texto sin nada, y `+=` pega detrás.

`isalpha()` dice si es una letra de verdad, y no un espacio, un punto o una cifra. Para las cifras está `isdigit()`.

```python
limpia = ""
for letra in "Ana lava lana.":
    if letra.isalpha():
        limpia += letra
print(limpia)
```

```salida
Analavalana
```

```cambia
pide: En lugar de quitar lo que no es una letra, cámbialo por un guion. Tiene que salir `Ana-lava-lana-`.
da: Ana-lava-lana-
con: for
pista: Un `else`, a la altura del `if`, que pegue un `"-"`.
bien: Ahora entra algo en todas las vueltas, así que el texto nuevo mide lo mismo que el de antes.
```

```solucion
limpia = ""
for letra in "Ana lava lana.":
    if letra.isalpha():
        limpia += letra
    else:
        limpia += "-"
print(limpia)
```

### 2

```ordena
pide: Dale la vuelta a una palabra sin usar `[::-1]`: de `roma` tiene que salir `amor`. Ordena las líneas. Una sobra.
da: amor
pista: Si cada letra se pone delante de las que ya había, la última en llegar queda la primera.
bien: La que sobra pega detrás, y con ella saldría `roma` otra vez. Al sumar números, el orden da igual. Al pegar letras, no.
```

```lineas
print(reves)
    reves = reves + letra
for letra in "roma":
reves = ""
    reves = letra + reves
```

```solucion
reves = ""
for letra in "roma":
    reves = letra + reves
print(reves)
```

### 3

```python
palabra = "banana"
```

```escribe
pide: Escribe debajo un programa que enseñe `palabra` sin letras repetidas, en el orden en que salen. De `banana` queda `ban`.
pista: Empieza con un texto vacío. Pega cada letra solo si todavía no está: `if letra not in limpia:`.
bien: Es el mismo programa que quitaba los repetidos de una lista. Solo ha cambiado `append` por `+=`.
```

```casos
palabra = "banana" => ban
palabra = "sol" => sol
palabra = "casas" => cas
```

```solucion
palabra = "banana"
limpia = ""
for letra in palabra:
    if letra not in limpia:
        limpia += letra
print(limpia)
```

## El 10 va antes que el 9

id: orden-de-textos
idea: Los textos se ordenan letra a letra, como en un diccionario, también los que parecen números.
mas: listas#ordenar-de-menor-a-mayor-o-de-mayor-a-menor

Para comparar `"10"` y `"9"` se mira la primera letra de cada uno. El 1 va antes que el 9, y no hace falta seguir. Por eso mismo «casa» va antes que «sol», aunque sea más larga.

Pasa cuando los números llegan de un archivo y nadie los ha convertido. Y las mayúsculas van todas delante: `Zoe` saldría antes que `ana`.

```python
notas = ["9", "10", "2"]
print(sorted(notas))
print(max(notas))
```

```salida
['10', '2', '9']
9
```

```cambia
pide: Haz que los ordene como números, y que el mayor sea el 10.
da: [2, 9, 10] | 10
con: int
pista: Conviértelos antes de nada: `notas = [int(n) for n in notas]`.
bien: No falló, y el resultado parecía bueno. Por eso conviene convertir los números en cuanto llegan.
```

```solucion
notas = ["9", "10", "2"]
notas = [int(n) for n in notas]
print(sorted(notas))
print(max(notas))
```

## Cada letra tiene un número

id: numero-de-letra
idea: Por dentro, cada letra es un número. `ord` dice cuál, y `chr` hace el camino de vuelta.
mas: ficha/cifrado-cesar-y-vigenere

Las minúsculas van seguidas: la `a` es el 97, la `b`, el 98, y así hasta la `z`. Por eso se pueden hacer cuentas con ellas. `ord("c") - ord("a")` es 2: cuántas hay desde la `a` hasta la `c`.

La `ñ` y las letras con tilde tienen su número en otro sitio, detrás de la `z`.

```python
print(ord("a"), ord("c"))
print(chr(ord("a") + 3))
```

```salida
97 99
d
```

```adivina
pide: Sin ejecutarlo: ¿qué sale en la última línea?
opciones: d | c | 100
bien: Tres más allá de la `a` están la `b`, la `c` y la `d`. Mover así todas las letras de un mensaje es un cifrado muy antiguo.
```

### 2

```ordena
pide: Cambia cada letra de `hola` por la siguiente del abecedario: tiene que salir `ipmb`. Ordena las líneas. Una sobra.
da: ipmb
pista: De cada letra se saca su número, se le suma 1 y se vuelve a letra.
bien: La que sobra quiere pegar un número a un texto, y eso falla. Para volver a letra hace falta `chr`.
```

```lineas
    secreto += ord(letra) + 1
print(secreto)
    secreto += chr(ord(letra) + 1)
secreto = ""
for letra in "hola":
```

```solucion
secreto = ""
for letra in "hola":
    secreto += chr(ord(letra) + 1)
print(secreto)
```

### 3

```python
letra = "d"
```

```escribe
pide: Escribe debajo qué lugar tiene `letra` en el abecedario, contando desde 1. La `a` es la 1, y la `d`, la 4.
pista: Resta el número de la `a` al de tu letra. Como se cuenta desde 1, suma uno más.
bien: La `z` es la 26, y no la 27, porque la `ñ` no está con las demás.
```

```casos
letra = "d" => 4
letra = "a" => 1
letra = "z" => 26
```

```solucion
letra = "d"
print(ord(letra) - ord("a") + 1)
```

## Desde cero: igual al revés

id: igual-al-reves
idea: Limpiar un texto y compararlo con su revés. Lo escribes tú.

«Ana lava lana.» se lee igual al revés, si no se miran los espacios, el punto ni las mayúsculas. Escribe `igual_al_reves`, que reciba una frase y diga si le pasa eso:

1. Pásala a minúsculas.
2. Construye otro texto solo con sus letras.
3. Compáralo con él mismo dado la vuelta.

```python
# Escribe aquí tu función


print(igual_al_reves("Ana lava lana."))
```

```salida
NameError: name 'igual_al_reves' is not defined
```

```escribe
pide: Escribe la función en lugar de la primera línea. Tiene que devolver `True` o `False`.
pista: Al final basta con `return limpia == limpia[::-1]`: la pregunta ya da `True` o `False`.
bien: «Dábale arroz a la zorra el abad» no le vale: la `á` y la `a` son distintas. Con un `replace` antes de empezar, sí.
```

```casos
igual_al_reves("Ana lava lana.") => True
igual_al_reves("Ana lava ropa.") => False
igual_al_reves("Yo hago yoga hoy") => True
```

```solucion
def igual_al_reves(frase):
    limpia = ""
    for letra in frase.lower():
        if letra.isalpha():
            limpia += letra
    return limpia == limpia[::-1]


print(igual_al_reves("Ana lava lana."))
```
