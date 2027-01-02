# Muchos datos a la vez

parte: Trabajar con datos
pregunta: ¿Y si no es un número, sino cien?
programa: resume las temperaturas de una semana
podras: guardar muchos datos con un solo nombre, recorrerlos, sacarles una cuenta y quedarte con los que te interesen

```python
temperaturas = [18, 21, 19, 25, 23, 20, 14]
media = sum(temperaturas) / len(temperaturas)
altas = [t for t in temperaturas if t > media]
print(f"La media es {media}")
print(f"La mayor es {max(temperaturas)}")
print(f"{len(altas)} días por encima de la media")
```

```salida
La media es 20.0
La mayor es 25
3 días por encima de la media
```

## Una lista

id: lista
idea: Una lista guarda muchos valores con un solo nombre, en orden.
mas: listas#saber-si-algo-esta-y-donde

Se escribe entre corchetes, con comas, y `len` dice cuántos hay. Aquí están las temperaturas de una semana, desde el lunes.

Cada uno tiene una posición, que se pide con corchetes detrás del nombre. Se cuenta desde 0: `temperaturas[0]` es el lunes. Los negativos empiezan por el final.

```python
temperaturas = [18, 21, 19, 25, 23, 20, 14]
print(len(temperaturas))
print(temperaturas[-1])
print(temperaturas[1])
```

```salida
7
14
21
```

```adivina
pide: Sin ejecutarlo: ¿qué va a enseñar la última línea?
opciones: 18 | 21 | 19
bien: La posición 1 es la segunda: el martes.
```

## Recorrer una lista

id: recorrer
idea: `for` también recorre una lista: en cada vuelta, el nombre vale uno de sus valores.
mas: python#recorrer-una-lista-sabiendo-la-posicion

Con `range` se recorrían números. Con una lista se recorre lo que hay dentro, del primero al último, y no hace falta saber cuántos son.

Aquí `t` vale primero 18, después 21, y así hasta 14. El programa es el mismo con siete días que con mil.

```python
temperaturas = [18, 21, 19, 25, 23, 20, 14]
for t in temperaturas:
    if t > 20:
        print(t)
```

```salida
21
25
23
```

```cambia
pide: Salen los días de más de 20 grados. Haz que salgan los de menos.
da: 18 | 19 | 14
pista: Solo cambia un signo, en la línea del `if`.
bien: El día de 20 justos no sale en ninguna de las dos. Con `<=` sí saldría.
```

```solucion
temperaturas = [18, 21, 19, 25, 23, 20, 14]
for t in temperaturas:
    if t < 20:
        print(t)
```

## Cuentas que ya están hechas

id: resumir
idea: Python trae funciones que miran una lista entera y dan un solo valor.
mas: ficha/busqueda-lineal-y-maximo

`sum` los suma, `max` da el mayor, `min`, el menor, y `len` dice cuántos hay. La media es la suma entre cuántos son.

Por dentro hacen lo que ya sabes: un bucle que lleva la cuenta. La diferencia es que están escritas, son rápidas y se leen de un vistazo.

```python
temperaturas = [18, 21, 19, 25, 23, 20, 14]
print(max(temperaturas))
print(sum(temperaturas) / len(temperaturas))
```

```salida
25
20.0
```

```cambia
pide: Añade una línea que diga cuántos grados hay de la menor a la mayor.
da: 25 | 20.0 | 11
con: min
sin: 11
pista: Es una resta: `max(temperaturas)` menos `min(temperaturas)`.
bien: Cuando una cuenta ya viene hecha, se usa. Escribirla tú sirve para entenderla, y eso se hace en Aprender.
```

```solucion
temperaturas = [18, 21, 19, 25, 23, 20, 14]
print(max(temperaturas))
print(sum(temperaturas) / len(temperaturas))
print(max(temperaturas) - min(temperaturas))
```

## Hacer una lista nueva

id: lista-nueva
idea: Se empieza con una lista vacía, y se le van añadiendo valores con `append`.
mas: python#anadir-y-quitar-elementos

Es como llevar la cuenta, pero guardando en lugar de sumar. `[]` es una lista sin nada dentro, y `altas.append(t)` pone `t` al final.

`append` va detrás de un punto porque es una orden que se le da a esa lista. No devuelve nada: la cambia.

```python
temperaturas = [18, 21, 19, 25, 23, 20, 14]
altas = []
for t in temperaturas:
    if t > 20:
        altas.append(t)
print(altas)
```

```salida
[21, 25, 23]
```

```cambia
pide: El termómetro marcaba 2 grados de más. Haz que la lista nueva tenga los siete días, corregidos.
da: [16, 19, 17, 23, 21, 18, 12]
pista: Sobra el `if`, porque ahora entran todos. Lo que se añade es `t - 2`.
bien: La primera lista sigue igual. Con esta forma se puede escoger valores, cambiarlos o las dos cosas.
```

```solucion
temperaturas = [18, 21, 19, 25, 23, 20, 14]
corregidas = []
for t in temperaturas:
    corregidas.append(t - 2)
print(corregidas)
```

## Lo mismo, en una línea

id: en-una-linea
idea: Crear una lista a partir de otra es tan corriente que Python tiene una forma corta.
mas: python#crear-una-lista-con-una-cuenta

Se lee casi como se dice: «`t`, para cada `t` de las temperaturas, si es mayor que 20». Hace lo mismo que las cuatro líneas de la página anterior.

Lo primero es lo que se guarda, y puede ser una cuenta. El `if` del final es opcional. Si la línea queda larga o cuesta leerla, el bucle de antes es mejor.

```python
temperaturas = [18, 21, 19, 25, 23, 20, 14]
print([t for t in temperaturas if t > 20])
```

```salida
[21, 25, 23]
```

```cambia
pide: Corrige ahora el termómetro en una línea: los siete días, con 2 grados menos.
da: [16, 19, 17, 23, 21, 18, 12]
con: for
sin: append
pista: Delante del `for` va lo que se guarda: `t - 2`. Y el `if` sobra.
bien: Verás mucho esta forma en el código de otras personas.
```

```solucion
temperaturas = [18, 21, 19, 25, 23, 20, 14]
print([t - 2 for t in temperaturas])
```

## Un trozo

id: trozo
idea: Con dos puntos entre los corchetes se pide un trozo de la lista.
mas: python#coger-un-trozo-de-una-lista

`temperaturas[1:3]` va desde la posición 1 y no llega a la 3, igual que `range`. Sin el primer número se empieza por el principio, y sin el segundo se llega hasta el final.

Da una lista nueva, y la de antes no cambia. Con los textos funciona igual: `"lunes"[:3]` es `lun`.

```python
temperaturas = [18, 21, 19, 25, 23, 20, 14]
print(temperaturas[:5])
print(temperaturas[5:])
```

```salida
[18, 21, 19, 25, 23]
[20, 14]
```

```adivina
pide: La primera línea enseña de lunes a viernes. ¿Y la segunda?
opciones: [20, 14] | [23, 20, 14] | [14]
bien: La posición 5 es el sábado. El mismo número cierra un trozo y abre el otro.
```

## Dos nombres, una lista

id: dos-nombres
idea: `b = a` no copia una lista: le pone otro nombre a la misma.
mas: python#copiar-una-lista-de-verdad

Este programa quiere ordenar los días sin perder el orden de la semana. Parece que bien, pero el lunes sale cambiado.

`sort` ordena la lista que se le da, y `ordenadas` y `temperaturas` son la misma. Con los números no pasa, porque un número no se puede cambiar por dentro. Una lista sí.

```python
temperaturas = [18, 21, 19, 25, 23, 20, 14]
ordenadas = temperaturas
ordenadas.sort()
print("El lunes:", temperaturas[0])
print("La menor:", ordenadas[0])
```

```salida
El lunes: 14
La menor: 14
```

```cambia
pide: Ejecútalo: el lunes hizo 18 grados, y no 14. Arréglalo.
da: El lunes: 18 | La menor: 14
pista: `sorted(temperaturas)` da una lista nueva, ya ordenada, y no toca la de antes.
bien: También vale `temperaturas.copy()` y ordenar la copia. Este despiste cuesta verlo, porque no da ningún error.
```

```solucion
temperaturas = [18, 21, 19, 25, 23, 20, 14]
ordenadas = sorted(temperaturas)
print("El lunes:", temperaturas[0])
print("La menor:", ordenadas[0])
```

## Desde cero: cuántos días subió

id: subidas
idea: Recorrer una lista comparando cada valor con el de al lado. Lo escribes tú.

Escribe una función `subidas` que reciba una lista y diga cuántas veces un valor es mayor que el anterior. En la semana de siempre son dos: el martes y el jueves.

Aquí no basta con tener el valor: hace falta también el de antes. Por eso conviene recorrer las posiciones, desde la segunda.

```python
# Escribe aquí tu función


print(subidas([18, 21, 19, 25, 23, 20, 14]))
```

```salida
NameError: name 'subidas' is not defined
```

```escribe
pide: Escribe la función en lugar de la primera línea.
pista: Las posiciones salen de `range(1, len(v))`. Dentro, `v[i]` es un día y `v[i - 1]`, el anterior.
bien: Con una lista vacía tampoco falla: el bucle no da ninguna vuelta. Esos casos pequeños son los que más se olvidan.
```

```casos
subidas([18, 21, 19, 25, 23, 20, 14]) => 2
subidas([1, 2, 3, 4]) => 3
subidas([5, 5]) => 0
subidas([]) => 0
```

```solucion
def subidas(v):
    total = 0
    for i in range(1, len(v)):
        if v[i] > v[i - 1]:
            total = total + 1
    return total


print(subidas([18, 21, 19, 25, 23, 20, 14]))
```
