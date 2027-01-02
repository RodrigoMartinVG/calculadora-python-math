# Encontrar y contar

parte: Trabajar con datos
pregunta: ¿Cómo encuentras algo sin mirarlo todo?
programa: cuenta las palabras de un texto
podras: partir un texto, apuntar cosas por su nombre y encontrarlas al momento, y contar cuántas veces sale cada una

```python
frase = "el gato ve al perro y el gato huye"
veces = {}
for palabra in frase.split():
    veces[palabra] = veces.get(palabra, 0) + 1
for palabra, n in veces.items():
    if n > 1:
        print(f"«{palabra}» sale {n} veces")
```

```salida
«el» sale 2 veces
«gato» sale 2 veces
```

## Partir un texto

id: partir
idea: `split` parte un texto por los espacios y da una lista de palabras.
mas: python#separar-un-texto-en-trozos

Con otra cosa entre los paréntesis, parte por ahí: `"7,9,4".split(",")` da tres trozos. Siguen siendo textos, también los que parecen números.

`join` hace lo contrario, y se escribe al revés de lo que esperas. Delante va lo que se pone en medio, y entre paréntesis, la lista.

```python
frase = "el gato ve al perro y el gato huye"
palabras = frase.split()
print(len(palabras), palabras[1])
print("-".join(palabras[:3]))
```

```salida
9 gato
el-gato-ve
```

```cambia
pide: Haz que la última línea enseñe las tres últimas palabras, separadas por un espacio.
da: 9 gato | el gato huye
con: join
pista: Las tres últimas son `palabras[-3:]`. Y entre las comillas va un espacio.
bien: Partir, hacer algo con los trozos y volver a juntar: así se trabaja casi siempre con un texto.
```

```solucion
frase = "el gato ve al perro y el gato huye"
palabras = frase.split()
print(len(palabras), palabras[1])
print(" ".join(palabras[-3:]))
```

## Un diccionario

id: diccionario
idea: Un diccionario guarda parejas: con una palabra encuentras lo que hay apuntado en ella.
mas: ficha/tabla-hash

Se escribe entre llaves. A la izquierda de los dos puntos va la clave, y a la derecha, su valor. Después se pide como en una lista, pero con la clave en lugar de la posición.

Con `=` se apunta una nueva o se cambia la que había. `in` pregunta si una clave está.

```python
veces = {"el": 2, "gato": 2}
veces["perro"] = 1
print(veces["gato"], "huye" in veces)
```

```salida
2 False
```

```cambia
pide: Apunta también `huye`, que sale una vez.
da: 2 True
sin: True
pista: Antes del `print`, una línea como la de `perro`, con otra palabra y otro número.
bien: Python no repasa la lista de claves: va directo a su sitio. Por eso tarda lo mismo con cuatro palabras que con un millón.
```

```solucion
veces = {"el": 2, "gato": 2}
veces["perro"] = 1
veces["huye"] = 1
print(veces["gato"], "huye" in veces)
```

## Lo que no está

id: no-esta
idea: Pedir una clave que no está es un error. Con `get` se dice qué dar en ese caso.
mas: python#apuntar-cosas-por-su-nombre-un-diccionario

Este programa quiere sumar 1 a las veces que ha salido `perro`. Pero es la primera, y todavía no hay nada apuntado.

`veces.get("perro", 0)` da lo que haya y, si no hay nada, 0. No apunta nada: solo contesta.

Python enseña los textos con comillas simples. Valen lo mismo que las dobles.

```python
veces = {"el": 2, "gato": 2}
veces["perro"] = veces["perro"] + 1
print(veces)
```

```salida
KeyError: 'perro'
```

```cambia
pide: Ejecútalo y lee el error. Después arréglalo para que sirva también la primera vez.
da: {'el': 2, 'gato': 2, 'perro': 1}
con: get
pista: Solo cambia lo que hay a la derecha del `=`: en lugar de `veces["perro"]`, lo del texto.
bien: Cambia `perro` por `gato` y da 3. La misma línea vale para la primera vez y para todas las demás.
```

```solucion
veces = {"el": 2, "gato": 2}
veces["perro"] = veces.get("perro", 0) + 1
print(veces)
```

## Contar

id: contar
idea: Un diccionario vacío, un bucle y una línea bastan para contar cualquier cosa.
mas: textos#contar-las-palabras-de-un-texto

`{}` es un diccionario sin nada. Por cada palabra se busca cuántas veces iba y se apunta una más. Al acabar, cada palabra tiene su cuenta.

Solo se pasa una vez por el texto. Hacerlo con listas obligaría a repasarlo entero por cada palabra distinta.

```python
frase = "el gato ve al perro y el gato huye"
veces = {}
for palabra in frase.split():
    veces[palabra] = veces.get(palabra, 0) + 1
print(veces["gato"], len(veces))
```

```salida
2 7
```

```cambia
pide: Hay 7 palabras distintas. Haz que solo cuente las que tienen más de dos letras.
da: 2 3
pista: `len(palabra)` dice cuántas letras tiene. El `if` va dentro del bucle, encima de la cuenta.
bien: Quedan `gato`, `perro` y `huye`. Así se quitan las palabras que salen en todos los textos y no dicen nada.
```

```solucion
frase = "el gato ve al perro y el gato huye"
veces = {}
for palabra in frase.split():
    if len(palabra) > 2:
        veces[palabra] = veces.get(palabra, 0) + 1
print(veces["gato"], len(veces))
```

## Parejas

id: parejas
idea: Dos valores separados por una coma van juntos, y se pueden repartir en dos nombres.
mas: python#cambiar-dos-variables-entre-si

`items` da las parejas de un diccionario. En cada vuelta, la clave se guarda en el primer nombre y el valor, en el segundo.

Lo mismo sirve fuera de un bucle: `a, b = 1, 2`. Primero se calcula todo lo que hay a la derecha, y después se reparte.

```python
veces = {"el": 2, "huye": 1}
for palabra, n in veces.items():
    print(n, palabra)
a, b = 1, 2
a, b = b, a
print(a, b)
```

```salida
2 el
1 huye
2 1
```

```adivina
pide: ¿Qué enseña la última línea?
opciones: 1 2 | 2 1 | 2 2
bien: Se cambian entre sí. En dos líneas, `a = b` y `b = a`, saldría `2 2`: el 1 ya se habría perdido.
```

## Con su número, o dos a la vez

id: a-la-vez
idea: `enumerate` da cada valor con su número, y `zip` recorre dos listas a la vez.
mas: python#recorrer-dos-listas-a-la-vez

Las dos dan parejas, y por eso detrás del `for` van dos nombres. Ahorran llevar la posición a mano, que es donde uno se equivoca.

`enumerate` cuenta desde 0, como las posiciones. `zip` empareja el primero con el primero y el segundo con el segundo, y se para cuando se acaba la lista más corta.

```python
palabras = ["el", "gato", "huye"]
veces = [2, 2, 1]
for i, palabra in enumerate(palabras):
    print(i, palabra)
for palabra, n in zip(palabras, veces):
    print(palabra, n)
```

```salida
0 el
1 gato
2 huye
el 2
gato 2
huye 1
```

```cambia
pide: Haz que la primera lista salga numerada desde el 1.
da: 1 el | 2 gato | 3 huye | el 2 | gato 2 | huye 1
con: enumerate
pista: Se puede enseñar `i + 1`, o decirle a `enumerate` por dónde empezar: `enumerate(palabras, 1)`.
bien: Las personas contamos desde 1 y las posiciones van desde 0. Lo normal es sumar el 1 solo al enseñarlo.
```

```solucion
palabras = ["el", "gato", "huye"]
veces = [2, 2, 1]
for i, palabra in enumerate(palabras, 1):
    print(i, palabra)
for palabra, n in zip(palabras, veces):
    print(palabra, n)
```

## Conjuntos

id: conjuntos
idea: Un conjunto guarda cada cosa una sola vez, y dice al momento si algo está.
mas: ficha/operaciones-con-conjuntos

`set` hace un conjunto con lo que haya en una lista, y los repetidos desaparecen. No guarda el orden: para enseñarlo se usa `sorted`.

Dos conjuntos se comparan con un signo. `&` da lo que está en los dos, `|`, lo que está en alguno, y `-`, lo que está en el primero y no en el segundo.

```python
uno = set("el gato ve al otro gato".split())
otro = set("el perro ve al gato".split())
print(sorted(uno - otro))
print(len(uno))
```

```salida
['otro']
5
```

```adivina
pide: La primera frase tiene 6 palabras. ¿Cuánto da `len(uno)`?
opciones: 6 | 5 | 4
bien: `gato` sale dos veces y se guarda una. Para eso se usa más un conjunto.
```

## Desde cero: la que más se repite

id: mas-repetida
idea: Contar, y después buscar el mayor. Lo escribes tú.

Escribe una función `mas_repetida` que reciba un texto y devuelva la palabra que más sale. Son dos pasos, uno detrás de otro:

1. Contar cuántas veces sale cada palabra.
2. Recorrer las parejas y quedarse con la que tenga el número mayor.

Si dos empatan, vale cualquiera.

```python
# Escribe aquí tu función


print(mas_repetida("no es no"))
```

```salida
NameError: name 'mas_repetida' is not defined
```

```escribe
pide: Escribe la función en lugar de la primera línea.
pista: Para el segundo paso, empieza con `mejor = ""` y `mayor = 0`. Si una palabra tiene más veces que `mayor`, se cambian los dos.
bien: Lo de buscar el mayor también cabe en una línea: `max(veces, key=veces.get)`. Por qué va así se ve en otro bloque.
```

```casos
mas_repetida("no es no") => no
mas_repetida("a b b c c c") => c
mas_repetida("si") => si
```

```solucion
def mas_repetida(texto):
    veces = {}
    for palabra in texto.split():
        veces[palabra] = veces.get(palabra, 0) + 1
    mejor = ""
    mayor = 0
    for palabra, n in veces.items():
        if n > mayor:
            mejor, mayor = palabra, n
    return mejor


print(mas_repetida("no es no"))
```
