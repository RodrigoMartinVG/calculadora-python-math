# Datos de verdad

parte: Trabajar con datos
pregunta: ¿Qué pasa cuando los datos vienen mal?
programa: saca la media de unas notas, aunque haya una mal
podras: leer un archivo, sacarle lo que te interesa y seguir adelante cuando una línea viene mal
puerta: laboratorio

```archivo notas.txt
ana 7
luis nueve
eva 9
```

```python
notas = []
with open("notas.txt") as archivo:
    for linea in archivo:
        nombre, nota = linea.split()
        try:
            notas.append(int(nota))
        except ValueError:
            print("No entiendo la nota de", nombre)
print("La media es", sum(notas) / len(notas))
```

```salida
No entiendo la nota de luis
La media es 8.0
```

## Un archivo

id: archivo
idea: `open` abre un archivo, y lo que hay dentro llega como un texto.
mas: datos#guardar-resultados-en-un-archivo

Con esta página viene un archivo, `notas.txt`. `with` lo abre, y lo cierra al salir de lo que lleva dentro, pase lo que pase. `read` da el texto entero, y `splitlines` lo parte por líneas.

Para escribir en él se pone una letra detrás del nombre, con una coma: `"a"` añade al final, y `"w"` borra lo que había. `\n` es un salto de línea.

```archivo notas.txt
ana 7
eva 9
```

```python
with open("notas.txt") as archivo:
    texto = archivo.read()
print(texto.splitlines())
```

```salida
['ana 7', 'eva 9']
```

```cambia
pide: Antes de leerlo, añade al archivo la nota de `luis`, que es un 5.
da: ['ana 7', 'eva 9', 'luis 5']
con: write
pista: Arriba del todo, `with open("notas.txt", "a") as archivo:` y, dentro, `archivo.write("luis 5\n")`.
bien: Aquí el archivo vuelve a estar como al principio cada vez que ejecutas. En tu ordenador se quedaría cambiado.
```

```solucion
with open("notas.txt", "a") as archivo:
    archivo.write("luis 5\n")
with open("notas.txt") as archivo:
    texto = archivo.read()
print(texto.splitlines())
```

## Línea a línea

id: linea-a-linea
idea: Un archivo se recorre con `for`, igual que una lista: cada vuelta es una línea.
mas: datos#leer-un-archivo-de-texto

Así no hace falta tenerlo entero en la memoria, y da igual que tenga diez líneas o un millón.

Cada línea es un texto. `split` la parte, y los dos trozos se guardan en dos nombres. La nota también es un texto: para hacer cuentas con ella hace falta `int`.

```archivo notas.txt
ana 7
eva 9
```

```python
with open("notas.txt") as archivo:
    for linea in archivo:
        nombre, nota = linea.split()
        print(nombre, int(nota))
```

```salida
ana 7
eva 9
```

```cambia
pide: Haz que enseñe solo la media de las notas. Guárdalas antes en una lista.
da: 8.0
con: open
pista: Arriba, `notas = []`. Dentro del bucle, `notas.append(int(nota))`. Y al final, sin espacios delante, la suma entre cuántas hay.
bien: Leer, quedarse con lo que interesa y sacar una cuenta: la mayoría de los programas de datos son esto.
```

```solucion
notas = []
with open("notas.txt") as archivo:
    for linea in archivo:
        nombre, nota = linea.split()
        notas.append(int(nota))
print(sum(notas) / len(notas))
```

## Intentarlo

id: intentarlo
idea: Con `try` se intenta algo que puede fallar, y `except` dice qué hacer si falla.
mas: python#seguir-adelante-aunque-algo-falle

Lo que puede fallar va dentro de `try:`. Debajo, a su altura, va `except ValueError:`, y dentro, lo que se hace en ese caso. `ValueError` es el nombre del fallo, el mismo que sale al principio del mensaje.

Si no falla, lo del `except` no se ejecuta. Si falla, el programa sigue por ahí y no se para.

```python
for texto in ["7", "nueve", "9"]:
    print(int(texto))
```

```salida
7
ValueError: invalid literal for int() with base 10: 'nueve'
```

```cambia
pide: Ejecútalo: el 9 no llega a salir. Haz que diga `Dato malo: nueve` y siga.
da: 7 | Dato malo: nueve | 9
con: except ValueError
pista: El `print` que hay va dentro de `try:`. Dentro de `except ValueError:` va `print("Dato malo:", texto)`.
bien: El dato malo se dice, y no se esconde. Si se callara, faltaría una nota y nadie lo sabría.
```

```solucion
for texto in ["7", "nueve", "9"]:
    try:
        print(int(texto))
    except ValueError:
        print("Dato malo:", texto)
```

## El que se lo traga todo

id: se-lo-traga
idea: Un `except` sin nombre recoge cualquier fallo, también los tuyos.
mas: python#leer-un-mensaje-de-error

Este programa suma dos notas que están bien escritas, pero dice que son datos malos y da 0. El fallo está en otra parte, y el `except` no deja verlo.

Detrás de `except` va siempre el fallo que esperas, y ninguno más. Los otros tienen que parar el programa, para que te enteres.

```python
total = 0
for texto in ["7", "9"]:
    try:
        total = totl + int(texto)
    except:
        print("Dato malo:", texto)
print(total)
```

```salida
Dato malo: 7
Dato malo: 9
0
```

```cambia
pide: Ponle al `except` el nombre del fallo que se espera, y ejecútalo. Ahora se ve el de verdad: arréglalo.
da: 16
con: except ValueError
pista: Lo que se espera es un `ValueError`. Con eso, Python dirá que no conoce `totl`.
bien: Había una letra de menos en un nombre. Sin el mensaje de error se pueden perder horas buscándola.
```

```solucion
total = 0
for texto in ["7", "9"]:
    try:
        total = total + int(texto)
    except ValueError:
        print("Dato malo:", texto)
print(total)
```

## Avisar tú

id: avisar
idea: Con `raise`, una función se niega a seguir si los datos no le sirven.
mas: python#avisar-de-un-dato-que-no-sirve

La media de una lista vacía no existe. En lugar de dar un número inventado, la función provoca un error y dice por qué. Quien la llama decide qué hacer.

Con `as error` se guarda el aviso, para poder enseñarlo. Y `not v` quiere decir que la lista está vacía.

```python
def media(v):
    if not v:
        raise ValueError("no hay notas")
    return sum(v) / len(v)


try:
    print(media([]))
except ValueError as error:
    print("No se puede:", error)
```

```salida
No se puede: no hay notas
```

```cambia
pide: Haz que la función avise también si alguna pasa de 10, con `nota imposible`. Y llámala con `[7, 90]`.
da: No se puede: nota imposible
con: raise
pista: Otro `if` debajo del primero, a su altura. Basta con mirar la mayor: `max(v) > 10`.
bien: Un 90 en lugar de un 9 no da ningún error por su cuenta. La media saldría mal, y parecería buena.
```

```solucion
def media(v):
    if not v:
        raise ValueError("no hay notas")
    if max(v) > 10:
        raise ValueError("nota imposible")
    return sum(v) / len(v)


try:
    print(media([7, 90]))
except ValueError as error:
    print("No se puede:", error)
```

## Tu propio archivo de funciones

id: tu-modulo
idea: Un archivo con funciones tuyas se trae con `import`, igual que `math`.
mas: datos#usar-tus-funciones-desde-el-cuaderno

Se escribe el nombre del archivo sin el `.py`. Después, `mias.media` es la función `media` que hay dentro. Así se usa en muchos programas y está escrita en un solo sitio.

Hay otra forma: `from mias import media` trae solo esa, y se usa sin nada delante. La primera deja claro de dónde sale cada cosa. La segunda es más corta.

```archivo mias.py
def media(v):
    return sum(v) / len(v)
```

```python
import mias

print(mias.media([7, 9]))
```

```salida
8.0
```

```cambia
pide: Da lo mismo, pero con la otra forma: trae solo `media` y úsala sin nada delante.
da: 8.0
con: from mias import media
sin: mias.media
pista: Cambian las dos líneas. En la segunda queda `media([7, 9])`.
bien: En el laboratorio, lo que guardas en `mis_funciones.py` se trae así desde cualquier cuaderno.
```

```solucion
from mias import media

print(media([7, 9]))
```

## Desde cero: las notas de la clase

id: notas
idea: Un programa que lee un archivo y no se para si hay algo mal. Lo escribes tú.

Cada línea tiene un nombre y una nota. El programa tiene que enseñar la media. Si una nota no es un número, dice `Mal:` y el nombre, y no cuenta para la media.

Con esta página vienen tres archivos. La primera línea dice cuál se lee, y se va a cambiar para probarlo con todos. Por eso hay que abrir `ruta`, sin comillas.

```archivo notas.txt
ana 7
luis nueve
eva 9
```

```archivo otra.txt
leo 5
ada -
ivo 8
```

```archivo una.txt
mar 10
```

```python
ruta = "notas.txt"
```

```escribe
pide: Escribe el programa debajo de la primera línea.
pista: Una lista vacía, `with open(ruta) as archivo:` y un bucle. Dentro, partir la línea y un `try` con `notas.append(int(nota))`.
bien: Es un programa de los que se usan de verdad. ¿Y si no hubiera ninguna nota buena? Ahí haría falta un aviso tuyo.
```

```casos
ruta = "notas.txt" => Mal: luis | 8.0
ruta = "otra.txt" => Mal: ada | 6.5
ruta = "una.txt" => 10.0
```

```solucion
ruta = "notas.txt"
notas = []
with open(ruta) as archivo:
    for linea in archivo:
        nombre, nota = linea.split()
        try:
            notas.append(int(nota))
        except ValueError:
            print("Mal:", nombre)
print(sum(notas) / len(notas))
```
