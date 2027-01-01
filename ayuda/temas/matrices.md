# Matrices y ecuaciones

resumen: Tablas de números: crearlas, multiplicarlas y resolver sistemas.
algoritmos: producto_escalar, transpuesta, sumar, traza, producto, determinante, determinante_rapido, escalonar, resolver, resolver_estable, identidad, inversa, potencia_matriz, ortogonalizar, autovalor_dominante
librerias: numpy, sympy, scipy

Una matriz es una lista de filas, y cada fila, una lista de números. `A[i][j]` es la fila i y la columna j, contando desde 0. En **Crear**, dentro del laboratorio, se escriben en una cuadrícula.

## Crear una matriz de ceros

Cada fila tiene que ser una lista nueva. `[[0] * 3] * 2` repite la misma fila, y al cambiar una cambian todas.

```python
A = [[0] * 3 for fila in range(2)]
A[0][1] = 7
print(A)
```

```salida
[[0, 7, 0], [0, 0, 0]]
```

## Recorrer una matriz casilla a casilla

Un bucle dentro de otro: el de fuera va por las filas y el de dentro, por las columnas.

```python
A = [[2, 0, 1], [4, 3, 5]]
for i in range(len(A)):
    for j in range(len(A[0])):
        if A[i][j] > 3:
            print("fila", i, "columna", j, "vale", A[i][j])
```

```salida
fila 1 columna 0 vale 4
fila 1 columna 2 vale 5
```

## Sacar una fila, una columna o la diagonal

La fila ya es una lista. La columna hay que juntarla cogiendo un número de cada fila.

```python
A = [[1, 2, 3], [4, 5, 6], [7, 8, 9]]
print(A[1])
print([fila[1] for fila in A])
print([A[i][i] for i in range(len(A))])
```

```salida
[4, 5, 6]
[2, 5, 8]
[1, 5, 9]
```

## Enseñar una tabla alineada

`:>5` reserva cinco espacios y alinea a la derecha.

```python
for fila in pascal(4):
    print("".join(f"{n:>5}" for n in fila))
```

```salida
    1
    1    1
    1    2    1
    1    3    3    1
```

## Sumar dos matrices

`zip` empareja las filas, y otra vez los números de cada fila.

```python
A = [[1, 2], [3, 4]]
B = [[10, 20], [30, 40]]
print([[a + b for a, b in zip(f, g)] for f, g in zip(A, B)])
```

```salida
[[11, 22], [33, 44]]
```

## Multiplicar una matriz por un vector

Cada fila con el vector: se multiplica casilla a casilla y se suma.

```python
A = [[2, 1], [1, 3]]
v = [5, 10]
print([producto_escalar(fila, v) for fila in A])
```

```salida
[20, 35]
```

## Resolver un sistema de ecuaciones

2x + y = 5 y x + 3y = 10. `numpy` es el más rápido. `resolver`, de la etapa 9, y `sympy` lo dan exacto, con fracciones si hacen falta.

```python
import numpy as np
from sympy import Matrix

A = [[2, 1], [1, 3]]
b = [5, 10]
print(np.linalg.solve(A, b))
print(*resolver(A, b))
print(list(Matrix(A).solve(Matrix(b))))
```

```salida
[1. 3.]
1 3
[1, 3]
```

## Saber si te puedes fiar de un sistema

`cond` dice cuánto se agranda un error pequeño. Con 1, nada. Con un millón, se pierden unas seis cifras de las dieciséis que hay. Estas dos filas dicen casi lo mismo.

```python
import numpy as np

A = [[1000, 999], [999, 998]]
print(f"{np.linalg.cond(A):.0f}")
print(np.linalg.solve(A, [1999, 1997]).round(3))
print(np.linalg.solve(A, [1999, 1997.01]).round(3))
```

```salida
3992006
[1. 1.]
[10.99 -9.  ]
```

## Calcular el determinante y la inversa

El determinante dice cuánto se estira el plano. Si vale 0, no hay inversa.

```python
from sympy import Matrix

A = Matrix([[2, 1], [1, 3]])
print(A.det())
print(A.inv().tolist())
print(A * A.inv() == Matrix.eye(2))
```

```salida
5
[[3/5, -1/5], [-1/5, 2/5]]
True
```

## Calcular los autovalores y los autovectores

Un autovector es una flecha que la matriz solo estira, sin girarla. El autovalor dice cuánto. `sympy` los da exactos, y `numpy`, con decimales.

```python
import numpy as np
from sympy import Matrix

A = [[2, 1], [1, 2]]
for valor, veces, flechas in Matrix(A).eigenvects():
    print(valor, "sale", veces, "vez, con", flechas[0].tolist())
print(np.linalg.eig(A).eigenvalues)
```

```salida
1 sale 1 vez, con [[-1], [1]]
3 sale 1 vez, con [[1], [1]]
[3. 1.]
```

## Resolver con más condiciones que números

Con medidas de verdad casi nunca encajan todas. `lstsq` busca los números que menos fallan. Devuelve varias cosas, y los números son la primera.

```python
import numpy as np

A = [[1, 1], [1, -1], [2, 1]]
b = [5, 1, 8.1]
print(np.linalg.lstsq(A, b)[0].round(2))
```

```salida
[3.03 2.01]
```

## Repetir una matriz muchas veces

Una matriz por sí misma son dos pasos seguidos. Con diez, el reparto de las bicis de una ciudad ya casi no cambia: 60 de cada 100 en el centro.

```python
import numpy as np

A = np.array([[0.8, 0.3], [0.2, 0.7]])
print(np.linalg.matrix_power(A, 10).round(3))
```

```salida
[[0.6   0.599]
 [0.4   0.401]]
```

## Saber dónde acaba algo que se repite

`eig` da por cuánto se multiplica cada dirección, y las direcciones, una por columna. Manda la mayor. En este gallinero cada año hay el doble de todo, y el doble de pollos que de gallinas.

```python
import numpy as np

A = [[0, 4], [0.5, 1]]
valores, direcciones = np.linalg.eig(A)
print(valores.round(6))
v = direcciones[:, abs(valores).argmax()]
print((v / v.sum()).round(3))
```

```salida
[-1.  2.]
[0.667 0.333]
```
