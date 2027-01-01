# Un paseo por el laboratorio

Esto es un cuaderno: bloques de código y notas, como esta. **Ejecuta cada bloque** con el botón que tiene a la izquierda, o con Mayúsculas + Intro, que además pasa al siguiente.

```python
17 * 23
```

Debajo de un bloque sale **el valor de su última línea**. Para enseñar algo más, `print`.

```python
lado = 12
print("El área es", lado ** 2)
lado * 4
```

`lado` se queda en la **memoria**, que tiene su propio panel, y se puede usar en los bloques siguientes. Si cambias el 12 por otro número, el bloque de abajo no se entera hasta que vuelvas a ejecutar los dos.

```python
lado / 2
```

**Los algoritmos de las fichas ya están cargados.** Se usan por su nombre, y `help` explica qué hace cada uno.

```python
mcd(48, 18)
```

```python
help(mcd)
```

Una matriz es una lista de filas. En «+ Crear», debajo de cada bloque, hay una cuadrícula que la escribe por ti. Después de ejecutar este bloque, toca `A` en la memoria para verla dibujada.

```python
A = [[2, 1], [1, 3]]
producto(A, A)
```

También puedes escribir **tus propias funciones**. Cuando una te guste, abre «•••», en la esquina de arriba del bloque, y pásala a un archivo: así la usas en cualquier cuaderno.

```python
def mcm(a, b):
    return a // mcd(a, b) * b

mcm(4, 6)
```

Si algo se lía, **«Ejecutar todo»** vacía la memoria y empieza desde arriba. Este cuaderno es tuyo: cámbialo, o bórralo desde «•••», junto a su nombre.
