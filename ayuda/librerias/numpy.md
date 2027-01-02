# numpy

resumen: Cuentas con listas y matrices enteras de una vez, sin escribir bucles.
pesa: 3 MB
documentacion: https://numpy.org/doc/stable/
corto: np

Su pieza es el `array`: una lista o una tabla de números, todos de la misma clase. Una cuenta con un array se hace con todos sus números a la vez, sin escribir ningún bucle. Por costumbre se importa como `np`.

## Cuándo usarla

- **Sí**, con matrices y con miles de números: medias, sistemas de ecuaciones, imágenes, simulaciones.
- **Para el resultado exacto**, mejor [sympy](libreria/sympy) o [fractions](libreria/fractions): numpy trabaja con decimales y redondea.
- **Con enteros enormes**, mejor los de Python: los de numpy tienen un tope, y al pasarlo dan un número falso.

## Para empezar

```python
import numpy as np

a = np.array([1, 2, 3, 4])
print(a * 10)
print(a**2)
print(a.sum(), a.mean())
```

```salida
[10 20 30 40]
[ 1  4  9 16]
10 2.5
```

## Lo principal

### np.array(lista)

Convierte una lista, o una lista de filas, en un array. `shape` dice sus medidas: filas y columnas.

```python
import numpy as np

A = np.array([[2, 1, 0], [1, 3, 5]])
A.shape
```

```salida
(2, 3)
```

### np.arange y np.linspace

`arange` va de un número a otro con un paso. `linspace` reparte los que le pidas, y llega hasta el último.

```python
import numpy as np

print(np.arange(0, 10, 2))
print(np.linspace(0, 1, 5))
```

```salida
[0 2 4 6 8]
[0.   0.25 0.5  0.75 1.  ]
```

### np.zeros, np.ones y np.eye

Una tabla de ceros, de unos, y la matriz identidad.

```python
import numpy as np

print(np.zeros((2, 3)))
print(np.eye(3))
```

```salida
[[0. 0. 0.]
 [0. 0. 0.]]
[[1. 0. 0.]
 [0. 1. 0.]
 [0. 0. 1.]]
```

### A[fila, columna]

Se piden las dos cosas en un solo corchete. Con `:` se coge la fila o la columna entera.

```python
import numpy as np

A = np.array([[1, 2, 3], [4, 5, 6]])
print(A[1, 2])
print(A[:, 0])
```

```salida
6
[1 4]
```

### a[a > 5]

Se queda con los que cumplen algo. Lo de dentro es una lista de sí y no.

```python
import numpy as np

a = np.array([3, 8, 1, 9])
print(a > 5)
print(a[a > 5])
```

```salida
[False  True False  True]
[8 9]
```

### A @ B

El producto de matrices. `A.T` es la traspuesta.

```python
import numpy as np

A = np.array([[2, 1], [1, 3]])
print(A @ A)
print(A.T @ np.array([1, 1]))
```

```salida
[[ 5  5]
 [ 5 10]]
[3 4]
```

### a.sum(axis=…)

`axis=0` suma cada columna y `axis=1`, cada fila. Igual con `mean`, `max` o `min`.

```python
import numpy as np

A = np.array([[1, 2, 3], [4, 5, 6]])
print(A.sum(axis=0), A.sum(axis=1))
```

```salida
[5 7 9] [ 6 15]
```

### np.linalg.solve(A, b)

Resuelve un sistema de ecuaciones. En `linalg` están también `det`, `inv` y `eig`. Trabajan con decimales, y por eso el determinante, que es 5, sale con un error minúsculo.

```python
import numpy as np

A = np.array([[2, 1], [1, 3]])
print(np.linalg.solve(A, [5, 10]))
print(np.linalg.det(A))
```

```salida
[1. 3.]
5.000000000000001
```

## Tareas completas

### Resolver un sistema de ecuaciones

2x + y = 5 y x + 3y = 10. Cada fila de `A` son los números que multiplican a las letras. Al final se comprueba.

```python
import numpy as np

A = np.array([[2, 1], [1, 3]])
b = np.array([5, 10])
x = np.linalg.solve(A, b)
print("x =", x[0], " y =", x[1])
print("Comprobación:", A @ x)
```

```salida
x = 1.0  y = 3.0
Comprobación: [ 5. 10.]
```

### Notas de una clase

Tres personas y dos exámenes. Se saca la media de cada una y cuántas aprueban, sin un solo bucle.

```python
import numpy as np

notas = np.array([[6, 8], [4, 5], [9, 7]])
medias = notas.mean(axis=1)
print(medias)
print((medias >= 5).sum(), "aprueban")
print("La mejor nota de cada examen:", notas.max(axis=0))
```

```salida
[7.  4.5 8. ]
2 aprueban
La mejor nota de cada examen: [9 8]
```

### Muchos pasos a la vez

Cada día, el 10 % de la gente se va del barrio A al B, y el 20 %, del B al A. La matriz elevada a 50 dice qué pasa después de 50 días.

```python
import numpy as np

P = np.array([[0.9, 0.2], [0.1, 0.8]])
gente = np.array([100, 200])
print(np.linalg.matrix_power(P, 50) @ gente)
```

```salida
[199.9999982 100.0000018]
```

## Dónde se tropieza

### Con *, las matrices se multiplican casilla a casilla

El producto de matrices es `@`. El asterisco no da error, y por eso cuesta verlo.

```python
import numpy as np

A = np.array([[2, 1], [1, 3]])
print(A * A)
print(A @ A)
```

```salida
[[4 1]
 [1 9]]
[[ 5  5]
 [ 5 10]]
```

### Un trozo no es una copia

Si cambias el trozo, cambia la tabla de la que salió. Para que no pase, `.copy()`.

```python
import numpy as np

a = np.array([1, 2, 3, 4])
trozo = a[:2]
trozo[0] = 99
print(a)
```

```salida
[99  2  3  4]
```

### Un sistema sin solución da `nan`, y no avisa

`nan` quiere decir que no es un número. Si sale al resolver un sistema o al hacer una inversa, mira el determinante: será 0. En un Python que no esté en la web, lo mismo suele dar el error `LinAlgError: Singular matrix`.

```python
import numpy as np

A = np.array([[1, 2], [2, 4]])
print(np.linalg.solve(A, [1, 2]))
print(np.linalg.det(A))
```

```salida
[nan nan]
0.0
```

### Los enteros se desbordan

Cada número ocupa siempre lo mismo. Al pasar el tope vuelve a empezar por el otro lado, sin avisar.

```python
import numpy as np

print(np.array([2**62]) * 4)
print(2**62 * 4)
```

```salida
[0]
18446744073709551616
```

## Por dentro

`A @ B` da lo mismo que tu [producto](algoritmo/producto), y `A.T`, lo mismo que [transpuesta](algoritmo/transpuesta). Va más rápido porque los bucles no los hace Python: están compilados.

```python
import numpy as np

A = [[2, 1], [1, 3]]
B = [[1, 4], [0, 2]]
print(producto(A, B))
print((np.array(A) @ np.array(B)).tolist())
```

```salida
[[2, 10], [1, 10]]
[[2, 10], [1, 10]]
```

## Además

`np.dot`, `np.cross`, `np.where`, `np.sort`, `np.argmax`, `np.unique`, `np.cumsum`, `np.diff`, `np.reshape`, `np.concatenate`, `np.random.default_rng`, `np.polyfit`, `np.linalg.lstsq`, `np.linalg.matrix_rank`, `np.fft`.
