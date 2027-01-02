# Los cuadrados mágicos
respuesta: 8

## Enunciado

En un cuadrado mágico de tres por tres están los números del 1 al 9, cada uno una vez. Las tres filas, las tres columnas y las dos diagonales suman lo mismo.

| | | |
|---|---|---|
| 2 | 7 | 6 |
| 9 | 5 | 1 |
| 4 | 3 | 8 |

Aquí todo suma 15. ¿**Cuántos cuadrados mágicos distintos hay**? Si giras uno, o lo miras en un espejo, cuenta como otro.

```inicio
numeros = [1, 2, 3, 4, 5, 6, 7, 8, 9]
```

## Escalón

### ¿Es mágico?

Un cuadrado se puede apuntar en una sola lista: primero los tres de la primera fila, después los de la segunda y después los de la tercera. El de arriba es `[2, 7, 6, 9, 5, 1, 4, 3, 8]`. Escribe `todo_suma_15`, que dice si sus filas, columnas y diagonales suman 15. Rellena los dos huecos, escritos `___`.

```problema
casos: todo_suma_15([2, 7, 6, 9, 5, 1, 4, 3, 8]) = True; todo_suma_15([1, 2, 3, 4, 5, 6, 7, 8, 9]) = False; todo_suma_15([1, 5, 9, 6, 7, 2, 8, 3, 4]) = False; todo_suma_15([2, 9, 4, 7, 5, 3, 6, 1, 8]) = True; todo_suma_15([5, 1, 9, 7, 6, 2, 3, 8, 4]) = False; todo_suma_15([7, 5, 3, 6, 1, 8, 2, 9, 4]) = False
pista: La primera columna son las posiciones 0, 3 y 6. ¿Y las otras dos? Dibuja el cuadrado y escribe en cada casilla su posición.
pista: Con `j` valiendo 0, 1 y 2, las columnas son `[c[j], c[j + 3], c[j + 6]]`. Las diagonales pasan por el centro, que es la 4: una va de la 0 a la 8, y la otra, de la 2 a la 6.
```

```empieza
def todo_suma_15(c):
    filas = [c[0:3], c[3:6], c[6:9]]
    columnas = [___ for j in range(3)]
    diagonales = [[c[0], c[4], c[8]], ___]
    for linea in filas + columnas + diagonales:
        if sum(linea) != 15:
            return False
    return True
```

```resuelto
def todo_suma_15(c):
    filas = [c[0:3], c[3:6], c[6:9]]
    columnas = [[c[j], c[j + 3], c[j + 6]] for j in range(3)]
    diagonales = [[c[0], c[4], c[8]], [c[2], c[4], c[6]]]
    for linea in filas + columnas + diagonales:
        if sum(linea) != 15:
            return False
    return True
```

Que tengan que sumar 15 no es casualidad. Del 1 al 9 suman 45, y las tres filas se reparten eso a partes iguales.

## Pista

Un cuadrado es una manera de ordenar nueve números. Ya tienes una función que da todas, y en el escalón has escrito la que dice si una vale. Son 362 880: **pruébalas todas** y cuenta. Tardará unos segundos.

## Solución

```solucion
numeros = [1, 2, 3, 4, 5, 6, 7, 8, 9]


def todo_suma_15(c):
    filas = [c[0:3], c[3:6], c[6:9]]
    columnas = [[c[j], c[j + 3], c[j + 6]] for j in range(3)]
    diagonales = [[c[0], c[4], c[8]], [c[2], c[4], c[6]]]
    for linea in filas + columnas + diagonales:
        if sum(linea) != 15:
            return False
    return True


magicos = [c for c in permutaciones(numeros) if todo_suma_15(c)]
respuesta = len(magicos)
```

## Después

Son 8, entre 362 880. Guárdalos en una lista y míralos: todos tienen el 5 en el centro, y los ocho son el mismo, girado o en un espejo. En China se conoce desde hace casi dos mil años, y ahora sabes que **no hay otro**. No porque nadie haya encontrado uno, sino porque los has mirado todos.

Eso es lo que da probar todas las posibilidades. No hace falta ninguna idea, y el resultado es seguro. Lo malo es que con cuatro por cuatro serían más de veinte billones de órdenes, y ya no se puede.

O sí, **recortando**. Si los tres primeros no suman 15, da igual cómo sigan: no abras esa rama. Escribiendo tú la recursión, con esa comprobación al acabar cada fila, el de tres por tres se queda en unas 15 000 llamadas, en lugar de más de 600 000. Los de cuatro por cuatro son 880, y 7040 contando giros y espejos. La lista de los 880 se publicó en 1693, y se había hecho a mano: nadie habría podido sin recortar.

En esta etapa se preguntaba cómo se resuelve un problema usando el mismo problema, pero más chico. Mira lo que has hecho: una función de nueve líneas que no sabe nada de cuadrados, y otra que no sabe nada de órdenes. Ninguna de las dos es difícil.
