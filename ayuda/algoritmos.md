# Los algoritmos

Lo que Consulta cuenta de cada uno, además de lo que dice `help()`. Las pruebas ejecutan los ejemplos.

## mcd

recibe: dos enteros
da: un entero

Python lo trae en `math`. Los dos dan lo mismo, también con números de cientos de cifras. El de `math` acepta más de dos números y no se equivoca de signo con los negativos.

```python
import math

mcd(48, 18), math.gcd(48, 18), mcd(-48, -18), math.gcd(-48, -18)
```

```salida
(6, 6, -6, 6)
```

## multiplicar

recibe: un entero que no sea negativo y un número
da: su producto

En Python es un signo: `a * b`. El procesador trae una instrucción para eso, y por dentro también suma dobles.

```python
multiplicar(13, 24), 13 * 24
```

```salida
(312, 312)
```

## potencia

recibe: una base y un exponente entero que no sea negativo
da: un número

En Python es `**`. Por dentro usa esta misma idea. `pow` con tres datos da solo el resto, y así llega a exponentes de cientos de cifras.

```python
potencia(3, 13), 3**13, pow(3, 13, 10)
```

```salida
(1594323, 1594323, 3)
```

## es_primo

recibe: un entero
da: `True` o `False`

Python no lo trae. En `sympy` hay uno que no prueba divisores y contesta al momento con números de cien cifras.

```python
es_primo(97), es_primo(91), [n for n in range(20) if es_primo(n)]
```

```salida
(True, False, [2, 3, 5, 7, 11, 13, 17, 19])
```

## raiz

recibe: un entero que no sea negativo
da: un entero

En Python es `math.isqrt`, también exacta. `math.sqrt` da los decimales, y con números de más de quince cifras puede fallar por poco.

```python
import math

raiz(30), math.isqrt(30), math.sqrt(30)
```

```salida
(5, 5, 5.477225575051661)
```

## factorizar

recibe: un entero positivo
da: una lista de primos, de menor a mayor

Python no lo trae. En `sympy` está `factorint`, que da un diccionario: cada primo con las veces que sale.

```python
factorizar(140), factorizar(97), factorizar(1)
```

```salida
([2, 2, 5, 7], [97], [])
```

## divisores

recibe: un entero positivo
da: una lista, de menor a mayor

Python no lo trae. Con números grandes conviene llegar solo a la raíz y apuntar cada divisor con su pareja: está entre las recetas de [Divisores y primos](primos).

```python
divisores(12), len(divisores(360))
```

```salida
([1, 2, 3, 4, 6, 12], 24)
```

## es_perfecto

recibe: un entero positivo
da: `True` o `False`

Python no lo trae. Con [divisores](algoritmo/divisores) sale en una línea: los suma todos, y el último es el propio número.

```python
es_perfecto(496), sum(divisores(496)) == 2 * 496
```

```salida
(True, True)
```

## criba

recibe: el número hasta el que se busca
da: una lista de primos

Python no la trae. En `sympy` está `primerange`, que no necesita guardar una casilla por número.

```python
criba(20), len(criba(1000))
```

```salida
([2, 3, 5, 7, 11, 13, 17, 19], 168)
```

## a_base

recibe: un entero positivo y la base, de 2 a 16
da: un texto

Para las bases 2, 8 y 16, Python tiene `bin`, `oct` y `hex`, que ponen dos letras delante. Para volver, `int` con la base.

```python
a_base(13, 2), bin(13), int("1101", 2)
```

```salida
('1101', '0b1101', 13)
```

## heron

recibe: un número positivo y un primer intento, mayor que 0
da: un número con decimales

En Python es `math.sqrt`, que lo hace el procesador en una sola operación. Tampoco hace falta traer nada: elevar a 0.5 es lo mismo. La raíz entera es `raiz`.

```python
import math

heron(20, 10), math.sqrt(20), 20**0.5
```

```salida
(4.472135954999956, 4.47213595499958, 4.47213595499958)
```

## cifras_binarias

recibe: una fracción entre 0 y 1, en dos enteros, y cuántas cifras
da: un texto

Python no lo trae. Lo que guarda de verdad un decimal se ve con `.hex()`, en base 16, y con `Decimal`, en las cifras de siempre.

```python
from decimal import Decimal

print(cifras_binarias(1, 10, 20))
print((0.1).hex())
print(Decimal(0.1))
```

```salida
00011001100110011001
0x1.999999999999ap-4
0.1000000000000000055511151231257827021181583404541015625
```

## evaluar

recibe: la lista de coeficientes y el valor de x
da: un número

Python no lo trae. En `numpy` es `polyval`, con los coeficientes en el mismo orden.

```python
evaluar([2, 0, 1], 10), 2 * 10**2 + 1
```

```salida
(201, 201)
```

## pascal

recibe: cuántas filas
da: una lista de listas

Si solo quieres una casilla, `math.comb` la calcula sin hacer las demás.

```python
import math

pascal(5)[4], [math.comb(4, k) for k in range(5)]
```

```salida
([1, 4, 6, 4, 1], [1, 4, 6, 4, 1])
```

## producto_escalar

recibe: dos listas igual de largas
da: un número

En Python es `math.sumprod`. En `numpy`, `a @ b`.

```python
import math

producto_escalar([3, 2, 5], [4, 10, 1]), math.sumprod([3, 2, 5], [4, 10, 1])
```

```salida
(37, 37)
```

## transpuesta

recibe: una matriz
da: otra matriz

En Python se consigue con `zip`, que da cada columna como una tupla. En `numpy` es `A.T`.

```python
A = [[1, 2, 3], [4, 5, 6]]
transpuesta(A), list(zip(*A))
```

```salida
([[1, 4], [2, 5], [3, 6]], [(1, 4), (2, 5), (3, 6)])
```

## sumar

recibe: dos matrices del mismo tamaño
da: otra matriz

En `numpy` es `A + B`. Con listas de Python, ese signo hace otra cosa: pone las filas de una detrás de las de la otra.

```python
A = [[1, 2], [3, 4]]
sumar(A, A), A + A
```

```salida
([[2, 4], [6, 8]], [[1, 2], [3, 4], [1, 2], [3, 4]])
```

## traza

recibe: una matriz cuadrada
da: un número

Python no la trae. En `numpy` es `A.trace()`. Si la matriz es la de una red, la traza de su cuadrado cuenta los caminos de ida y vuelta.

```python
A = [[0, 1, 1], [1, 0, 0], [1, 0, 0]]
traza([[2, 1], [1, 3]]), traza(producto(A, A))
```

```salida
(5, 4)
```

## producto

recibe: dos matrices
da: otra matriz

Python no lo trae. En `numpy` es `A @ B`, decenas de veces más rápido con matrices grandes.

```python
A = [[2, 1], [1, 3]]
producto(A, A)
```

```salida
[[5, 5], [5, 10]]
```

## vecinos

recibe: el tablero, la fila y la columna
da: un entero, de 0 a 8

La usa `vida` en cada casilla. Python no la trae.

```python
vecinos([[1, 1, 0], [0, 0, 0], [0, 0, 0]], 1, 1)
```

```salida
2
```

## vida

recibe: el tablero, con unos y ceros
da: el tablero siguiente

Python no lo trae. No cambia el tablero que le das: devuelve otro.

```python
fila = [[0, 0, 0, 0, 0], [0, 0, 0, 0, 0], [0, 1, 1, 1, 0], [0, 0, 0, 0, 0], [0, 0, 0, 0, 0]]
vida(vida(fila)) == fila
```

```salida
True
```

## buscar_maximo

recibe: una lista
da: una posición, o `None` si está vacía

`max` da el número, y no dónde está. Con `index` se encuentra su posición.

```python
lista = [6, 3, 9]
buscar_maximo(lista), max(lista), lista.index(max(lista))
```

```salida
(2, 9, 2)
```

## buscar

recibe: una lista y lo que se busca
da: una posición, o `None`

En Python es `lista.index(x)`, que da un error si no está. Para saber solo si está, `x in lista`.

```python
lista = [5, 3, 8]
buscar(lista, 8), lista.index(8), buscar(lista, 4), 4 in lista
```

```salida
(2, 2, None, False)
```

## buscar_ordenada

recibe: una lista ordenada y lo que se busca
da: una posición, o `None`

En Python está `bisect`. Dice dónde habría que ponerlo, y hay que comprobar si ya estaba ahí.

```python
import bisect

lista = [10, 20, 30, 40]
buscar_ordenada(lista, 30), bisect.bisect_left(lista, 30), buscar_ordenada(lista, 35)
```

```salida
(2, 2, None)
```

## insercion

recibe: una lista
da: otra lista, ordenada

En Python es `sorted`, mucho más rápida con listas largas. En los trozos cortos usa esta misma idea.

```python
insercion([5, 2, 4]), sorted([5, 2, 4])
```

```salida
([2, 4, 5], [2, 4, 5])
```

## mezclar

recibe: dos listas, cada una ya en orden
da: una sola lista, en orden

En Python es `merge`, de `heapq`, que admite más de dos. No crea la lista: `list` recoge lo que va dando. Si alguna no venía en orden, ninguna de las dos avisa.

```python
from heapq import merge

mezclar([2, 5, 8], [1, 6, 7]), list(merge([2, 5, 8], [1, 6, 7]))
```

```salida
([1, 2, 5, 6, 7, 8], [1, 2, 5, 6, 7, 8])
```

## biseccion

recibe: una función y los dos extremos del tramo, donde tiene signos distintos
da: un número con decimales

En `scipy` es `brentq`, con los mismos tres datos. Llama a la función muchas menos veces, y si los signos no son distintos, avisa.

```python
from scipy.optimize import brentq

def f(x):
    return x**3 - 2 * x - 5

biseccion(f, 2, 3), brentq(f, 2, 3)
```

```salida
(2.0945514815684874, 2.094551481542327)
```

## derivada

recibe: una función y un punto. Si se quiere, `h`, cuánto apartarse de él
da: un número con decimales

Si tienes medidas y no una función, `np.gradient`. Si tienes la fórmula, `diff`, de `sympy`, que da otra fórmula sin ningún error.

```python
from sympy import diff, symbols

x = symbols("x")
derivada(lambda x: x**3, 2), diff(x**3, x), diff(x**3, x).subs(x, 2)
```

```salida
(12.000000000789157, 3*x**2, 12)
```

## newton

recibe: una función y un primer intento
da: un número con decimales, o `None` si no llega

En `scipy` se llama igual. Aquí se trae `optimize` entero para no pisar el tuyo.

```python
from scipy import optimize

def f(x):
    return x**3 - 2 * x - 5

newton(f, 2), float(optimize.newton(f, 2))
```

```salida
(2.0945514815423265, 2.0945514815423265)
```

## trapecio

recibe: una función, los dos extremos y en cuántos trozos partir
da: un número con decimales

Con medidas en lugar de una función, `np.trapezoid`: primero las alturas y después dónde se tomaron.

```python
import numpy as np

x = np.array([0, 1, 2, 3])
trapecio(lambda x: x**2, 0, 3, 3), float(np.trapezoid(x**2, x))
```

```salida
(9.5, 9.5)
```

## punto_medio

recibe: lo mismo que `trapecio`
da: un número con decimales

Python no lo trae. Junto con `trapecio` sirve para saber entre qué dos números está el área.

```python
punto_medio(lambda x: x**2, 0, 3, 3), trapecio(lambda x: x**2, 0, 3, 3)
```

```salida
(8.75, 9.5)
```

## simpson

recibe: una función, los dos extremos y un número **par** de trozos
da: un número con decimales

En `scipy`, `quad` elige sola dónde mirar. Da dos números: el área y cuánto se puede equivocar.

```python
from scipy.integrate import quad

simpson(lambda x: x**4, 0, 1, 10), quad(lambda x: x**4, 0, 1)
```

```salida
(0.20001333333333338, (0.2, 2.220446049250313e-15))
```

## mergesort

recibe: una lista
da: otra lista, ordenada

En Python es `sorted`, que usa la misma idea y tarda decenas de veces menos. Con listas largas, esta tarda mucho menos que `insercion`.

```python
mergesort([6, 2, 7, 9, 3]), sorted([6, 2, 7, 9, 3])
```

```salida
([2, 3, 6, 7, 9], [2, 3, 6, 7, 9])
```

## acumular

recibe: una lista de números
da: otra, con uno más

En Python es `accumulate`, de `itertools`. Para que empiece en 0 se le dice `initial=0`.

```python
from itertools import accumulate

acumular([4, 2, 7]), list(accumulate([4, 2, 7], initial=0))
```

```salida
([0, 4, 6, 13], [0, 4, 6, 13])
```

## mejor_tramo

recibe: una lista de números
da: un número

Python no lo trae. Si también quieres saber dónde empieza y dónde acaba el tramo, hay que apuntarlo al mejorar.

```python
mejor_tramo([2, -5, 4, -1, 3]), sum([4, -1, 3])
```

```salida
(6, 6)
```

## factorial

recibe: un entero desde 0
da: un entero

En Python es `math.factorial`. Las dos cuentas para las que más se usa también vienen hechas: `math.perm`, si importa el orden, y `math.comb`, si no.

```python
import math

factorial(5), math.factorial(5), math.perm(8, 3), math.comb(5, 3)
```

```salida
(120, 120, 336, 10)
```

## hanoi

recibe: cuántos discos, y tres palos: de dónde sale, a dónde llega y cuál queda libre
da: una lista de textos, un movimiento cada uno

Python no trae nada para esto. `len(hanoi(n, …))` siempre es `2**n - 1`: si solo quieres saber cuántos son, no hagas la lista.

```python
hanoi(3, "A", "C", "B"), 2**3 - 1
```

```salida
(['AC', 'AB', 'CB', 'AC', 'BA', 'BC', 'AC'], 7)
```

## permutaciones

recibe: una lista
da: una lista de listas, todos los órdenes posibles

En Python es `permutations`, de `itertools`. Da los mismos y en el mismo orden, pero de uno en uno: conviene desde 8 o 9 elementos.

```python
from itertools import permutations

permutaciones([1, 2, 3]), list(permutations([1, 2, 3], 2))
```

```salida
([[1, 2, 3], [1, 3, 2], [2, 1, 3], [2, 3, 1], [3, 1, 2], [3, 2, 1]], [(1, 2), (1, 3), (2, 1), (2, 3), (3, 1), (3, 2)])
```

## subconjuntos

recibe: una lista
da: una lista de listas, todas las maneras de elegir

En Python se usa `combinations`, de `itertools`, que da las de un tamaño. Para tenerlas todas se pide tamaño a tamaño.

```python
from itertools import combinations

subconjuntos([1, 2, 5]), list(combinations([1, 2, 5], 2))
```

```salida
([[], [5], [2], [2, 5], [1], [1, 5], [1, 2], [1, 2, 5]], [(1, 2), (1, 5), (2, 5)])
```

## determinante

recibe: una matriz cuadrada
da: un número

En Python, `numpy.linalg.det` si la matriz es grande, y `sympy.Matrix(a).det()` si tiene que ser exacto. Esta es exacta con enteros, pero solo sirve hasta 8 o 9 filas. Con más, `determinante_rapido`.

```python
import numpy

determinante([[1, 2, 3], [4, 5, 6], [7, 8, 9]]), abs(numpy.linalg.det([[1, 2, 3], [4, 5, 6], [7, 8, 9]])) < 1e-9
```

```salida
(0, np.True_)
```

## fibonacci

recibe: un entero desde 0, y un diccionario vacío
da: un entero

Python no lo trae, pero sí lo de recordar: `@cache`, de `functools`, encima de la función escrita sin cuaderno. Con números de más de 900, `sympy.fibonacci`.

```python
import sympy

fibonacci(30, {}), sympy.fibonacci(30)
```

```salida
(832040, 832040)
```

## particiones

recibe: cuántas cosas hay, el tamaño del grupo más grande, y un diccionario vacío
da: un entero, de cuántas maneras se parten

En Python es `partition`, de `sympy`. Para verlas una a una, `partitions`, de `sympy.utilities.iterables`.

```python
from sympy import partition

particiones(100, 100, {}), partition(100)
```

```salida
(190569292, 190569292)
```

## monedas

recibe: una cantidad entera, y la lista de lo que vale cada moneda
da: un entero, o infinito si no se puede

En Python se usa `milp`, de `scipy.optimize`. Es más lento con cantidades pequeñas, pero admite más condiciones: cuántas monedas hay de cada una, por ejemplo.

```python
from scipy.optimize import LinearConstraint, milp

justo = LinearConstraint([[1, 3, 4]], 6, 6)
monedas(6, [1, 3, 4]), round(milp([1, 1, 1], constraints=justo, integrality=[1, 1, 1]).fun)
```

```salida
(2, 2)
```

## subsecuencia

recibe: dos textos
da: un texto

En Python está `difflib`, que compara y además escribe los cambios. No busca siempre lo más largo: prefiere los trozos seguidos, que se leen mejor.

```python
from difflib import SequenceMatcher

trozos = SequenceMatcher(None, "ABCBDAB", "BDCABA").get_matching_blocks()
subsecuencia("ABCBDAB", "BDCABA"), "".join("ABCBDAB"[t.a : t.a + t.size] for t in trozos)
```

```salida
('BCBA', 'ABA')
```

## distancia

recibe: dos palabras
da: un entero

En Python no viene contado así. `get_close_matches`, de `difflib`, sirve para lo que más se usa: buscar en una lista la palabra que más se parece.

```python
from difflib import get_close_matches

ciudades = ["Málaga", "Madrid", "Mérida"]
min(ciudades, key=lambda una: distancia("Madird", una)), get_close_matches("Madird", ciudades, 1)
```

```salida
('Madrid', ['Madrid'])
```

## Fraccion

recibe: dos enteros, el de arriba y el de abajo, que no sea 0
da: un objeto que se suma, se multiplica y se compara

En Python es `Fraction`, de `fractions`. Además resta, divide, se mezcla con enteros y se crea desde un texto. Para calcular, usa esa.

```python
from fractions import Fraction

print(Fraccion(1, 3) + Fraccion(1, 6), Fraction(1, 3) + Fraction(1, 6))
```

```salida
1/2 1/2
```

## Polinomio

recibe: la lista de coeficientes, empezando por el de mayor grado
da: un objeto que se multiplica y se evalúa en un punto

En NumPy se multiplican dos listas con `np.polymul`. Para tratarlo como un objeto está `Polynomial`, que guarda los coeficientes al revés, y para verlo con letras, `sympy`.

```python
import numpy as np

print(Polinomio([1, 2]) * Polinomio([1, 3]))
print(np.polymul([1, 2], [1, 3]))
```

```salida
Polinomio([1, 5, 6])
[1 5 6]
```

## dividir

recibe: dos listas de coeficientes, el dividendo y el divisor
da: el cociente y el resto, dos listas

En NumPy es `np.polydiv`. Con números exactos, `div`, de `sympy`.

```python
import numpy as np

cociente, resto = np.polydiv([1, 5, 6], [1, 2])
print(dividir([1, 5, 6], [1, 2]))
print(cociente, resto)
```

```salida
([1.0, 3.0], [0.0])
[1. 3.] [0.]
```

## interseccion

recibe: dos listas
da: un conjunto

En Python es un signo entre dos conjuntos: `a & b`. Con una lista a la derecha, `a.intersection(lista)`.

```python
a, b = [12, 27, 5, 40], [27, 3, 40]
interseccion(a, b), set(a) & set(b)
```

```salida
({40, 27}, {40, 27})
```

## clases

recibe: una lista, y una función que dice si dos van juntos
da: una lista de conjuntos

Python no lo trae, porque casi siempre hay una etiqueta por la que agrupar, y eso es más rápido. Para eso está `groupby`, de `pandas`, o un diccionario.

```python
from collections import defaultdict

edades = [23, 31, 27, 45]
grupos = defaultdict(set)
for edad in edades:
    grupos[edad // 10].add(edad)
clases(edades, lambda x, y: x // 10 == y // 10), list(grupos.values())
```

```salida
([{27, 23}, {31}, {45}], [{27, 23}, {31}, {45}])
```

## es_equivalencia

recibe: una lista, y una función que dice si dos van juntos
da: `True` o `False`

Python no lo trae. Con muchos elementos tarda, porque mira todos los tríos: conviene probarlo con unos pocos.

```python
edades = [23, 31, 27, 45]
print(es_equivalencia(edades, lambda x, y: x // 10 == y // 10))
print(es_equivalencia(edades, lambda x, y: abs(x - y) <= 5))
```

```salida
True
False
```

## determinante_rapido

recibe: una matriz cuadrada
da: una fracción de Python, aunque sea un número entero, o un 0

En NumPy, `np.linalg.det`, que va mucho más rápido y da decimales. Exacto y con fórmulas, `Matrix(a).det()`, de `sympy`.

```python
import numpy as np

a = [[4, 2], [2, 3]]
print(determinante_rapido(a), np.linalg.det(a))
```

```salida
8 7.999999999999998
```

## escalonar

recibe: una matriz
da: la matriz limpia y su rango, un entero

En `sympy`, `rref()` da la matriz limpia y en qué columnas empieza cada fila. Para saber solo el rango, `np.linalg.matrix_rank`, que además admite medidas con error.

```python
import numpy as np
from sympy import Matrix

tickets = [[1, 1, 2], [2, 2, 4], [1, 2, 1]]
limpia, rango = escalonar(tickets)
print([[int(x) for x in fila] for fila in limpia], rango)
print(Matrix(tickets).rref()[0].tolist(), np.linalg.matrix_rank(tickets))
```

```salida
[[1, 0, 3], [0, 1, -1], [0, 0, 0]] 2
[[1, 0, 3], [0, 1, -1], [0, 0, 0]] 2
```

## resolver

recibe: una matriz con una fila por condición, y la lista de lo que da cada una
da: la lista de números que las cumplen

En NumPy, `np.linalg.solve` si hay tantas condiciones como números, y `np.linalg.lstsq` si sobran y no encajan del todo. Esta lo da exacto, y si no hay solución dice por qué.

```python
import numpy as np

a, b = [[2, 1], [1, 3]], [5, 11]
print(*resolver(a, b))
print(np.linalg.solve(a, b))
```

```salida
4/5 17/5
[0.8 3.4]
```

## identidad

recibe: un entero, cuántas filas
da: una matriz

En NumPy, `np.eye(n)`, con decimales.

```python
import numpy as np

print(identidad(3))
print(np.eye(3, dtype=int).tolist())
```

```salida
[[1, 0, 0], [0, 1, 0], [0, 0, 1]]
[[1, 0, 0], [0, 1, 0], [0, 0, 1]]
```

## inversa

recibe: una matriz cuadrada
da: una matriz de fracciones

En NumPy, `np.linalg.inv`. Si lo que quieres es resolver un sistema, no hace falta: `np.linalg.solve` lo hace directamente, y con menos error.

```python
import numpy as np

a = [[2, 1], [1, 3]]
print([[str(x) for x in fila] for fila in inversa(a)])
print(np.linalg.inv(a))
```

```salida
[['3/5', '-1/5'], ['-1/5', '2/5']]
[[ 0.6 -0.2]
 [-0.2  0.4]]
```

## potencia_matriz

recibe: una matriz cuadrada y un entero desde 0
da: una matriz

En NumPy, `np.linalg.matrix_power`. Con enteros muy grandes no caben, y el resultado sale mal sin avisar. Esta no tiene ese límite.

```python
import numpy as np

a = [[1, 1], [1, 0]]
print(potencia_matriz(a, 10))
print(np.linalg.matrix_power(a, 10).tolist())
```

```salida
[[89, 55], [55, 34]]
[[89, 55], [55, 34]]
```

## cesar

recibe: un texto en mayúsculas y un entero, la clave
da: un texto

Python no lo trae, porque no protege nada. Lo más parecido es `str.translate`, que cambia unas letras por otras de golpe.

```python
import string

abecedario = string.ascii_uppercase
tabla = str.maketrans(abecedario, abecedario[3:] + abecedario[:3])
print(cesar("HOLA, MUNDO", 3))
print("HOLA, MUNDO".translate(tabla))
```

```salida
KROD, PXQGR
KROD, PXQGR
```

## euclides_extendido

recibe: dos enteros desde 0
da: tres enteros: el divisor y cuántas veces va cada uno

En SymPy es `gcdex`, y lo da en otro orden: primero las veces y al final el divisor.

```python
from sympy import gcdex

print(euclides_extendido(48, 18))
print(gcdex(48, 18))
```

```salida
(6, -1, 3)
(-1, 3, 6)
```

## inverso

recibe: un entero y las horas del reloj, desde 1
da: un entero, o `None` si no hay

En Python es `pow` con un −1. Si no hay inverso, da `ValueError`.

```python
print(inverso(7, 26), pow(7, -1, 26))
print(inverso(4, 26))
```

```salida
15 15
None
```

## potencia_modular

recibe: tres enteros: base, exponente desde 0 y horas del reloj
da: un entero

En Python es `pow` con tres datos, que hace lo mismo y está escrita en C.

```python
print(potencia_modular(3, 10**50 + 7, 1000))
print(pow(3, 10**50 + 7, 1000))
```

```salida
187
187
```

## desde_restos

recibe: una lista de restos y otra con las horas de cada reloj, sin divisores en común
da: un entero

En SymPy es `crt`. Devuelve también cada cuánto se repite, y admite relojes que comparten divisores.

```python
from sympy.ntheory.modular import crt

print(desde_restos([2, 3, 2], [3, 5, 7]))
print(crt([3, 5, 7], [2, 3, 2]))
```

```salida
23
(23, 105)
```

## azar

recibe: la semilla, cuántos y, si quieres, los tres números de la cuenta
da: una lista de enteros

En Python, `random` para jugar y para probar, y `secrets` para lo que nadie debe adivinar.

```python
import random

suerte = random.Random(7)
print(azar(7, 3))
print([suerte.randrange(2**31) for vez in range(3)])
```

```salida
[1282168116, 642666333, 712265938]
[1390851128, 647892279, 1695753998]
```

## delata

recibe: un testigo y el número del que se duda, impar
da: `True` si demuestra que no es primo

Python no lo trae suelto. Es la pieza que usa `es_primo_probable`: sirve para enseñarle a alguien por qué un número no es primo.

```python
print(delata(2, 561))
print([testigo for testigo in range(2, 64) if not delata(testigo, 65)])
```

```salida
True
[8, 18, 47, 57]
```

## es_primo_probable

recibe: un entero, de las cifras que sea
da: `True` o `False`

En SymPy es `isprime`, y en `gmpy2`, `is_prime`. No se conoce ningún número que engañe a `isprime`.

```python
from sympy import isprime

print(es_primo_probable(2**127 - 1), isprime(2**127 - 1))
print(es_primo_probable(341550071728321), isprime(341550071728321))
```

```salida
True True
True False
```

## crear_claves

recibe: dos primos distintos
da: dos parejas de enteros: la clave pública y la privada

Para un secreto de verdad se instala la librería `cryptography`. SymPy trae RSA solo para estudiarlo.

```python
from sympy.crypto.crypto import rsa_private_key, rsa_public_key

print(crear_claves(61, 53))
print(rsa_public_key(61, 53, 7), rsa_private_key(61, 53, 7))
```

```salida
((3233, 7), (3233, 1783))
(3233, 7) (3233, 1783)
```

## cifrar

recibe: un texto corto y la clave pública
da: un entero

Con números en lugar de letras, es `pow(numero, e, n)`. Los programas de verdad ponen siempre algo al azar delante del mensaje.

```python
publica, privada = crear_claves(1000003, 1000033)
print(cifrar("HOY", publica))
print(pow(int.from_bytes("HOY".encode()), publica[1], publica[0]))
```

```salida
647913377002
647913377002
```

## descifrar

recibe: un entero y la clave privada
da: un texto

Con otra clave no da un texto equivocado: casi siempre da `UnicodeDecodeError`, porque lo que sale no son letras.

```python
publica, privada = crear_claves(1000003, 1000033)
print(descifrar(cifrar("HOY", publica), privada))
```

```salida
HOY
```

## Pila

recibe: nada
da: un objeto con `poner(dato)`, `quitar()` y `len()`

En Python es una lista: `append` pone encima y `pop` quita de encima.

```python
pila, lista = Pila(), []
for plato in ["llano", "hondo", "postre"]:
    pila.poner(plato)
    lista.append(plato)
pila.quitar(), lista.pop()
```

```salida
('postre', 'postre')
```

## equilibrados

recibe: un texto
da: `True` o `False`

Python no lo trae, pero lo hace cada vez que lee un programa. Para saber si un código está bien escrito, `ast.parse` da un `SyntaxError` que dice dónde falla.

```python
equilibrados("(2 + [3 * 4])"), equilibrados("(2 + [3 * 4)]"), equilibrados("((2 + 3)")
```

```salida
(True, False, False)
```

## Cola

recibe: cuántos sitios tiene
da: un objeto con `poner(dato)`, `quitar()` y `len()`

En Python es `deque`, de `collections`. Crece sola y avisa si está vacía.

```python
from collections import deque

cola, otra = Cola(5), deque()
for persona in ["Ana", "Leo", "Eva"]:
    cola.poner(persona)
    otra.append(persona)
cola.quitar(), otra.popleft(), len(cola), len(otra)
```

```salida
('Ana', 'Ana', 2, 2)
```

## quien_queda

recibe: una lista y hasta cuánto se cuenta
da: el que queda al final

Con un `deque`, `rotate` pasa de golpe a varios de delante atrás.

```python
from collections import deque

corro = deque(["Ana", "Leo", "Eva", "Hugo", "Iris"])
while len(corro) > 1:
    corro.rotate(-2)
    corro.popleft()
corro[0], quien_queda(["Ana", "Leo", "Eva", "Hugo", "Iris"], 3)
```

```salida
('Hugo', 'Hugo')
```

## Nodo

recibe: un valor y el nodo siguiente, o `None` si es el último
da: un objeto con `valor` y `siguiente`

Python no trae listas enlazadas para usarlas así. `deque` está hecho por dentro con trozos enlazados.

```python
cadena = Nodo("lunes", Nodo("martes", Nodo("jueves", None)))
martes = cadena.siguiente
martes.siguiente = Nodo("miércoles", martes.siguiente)
desenlazar(cadena)
```

```salida
['lunes', 'martes', 'miércoles', 'jueves']
```

## poner_en_orden

recibe: el primer nodo de una cadena en orden, o `None`, y un valor
da: el primer nodo

En una lista normal lo hace `insort`, de `bisect`. Encuentra el sitio antes, aunque luego tiene que correr a los de detrás.

```python
import bisect

lista = [10, 20, 40]
bisect.insort(lista, 30)
lista, desenlazar(poner_en_orden(Nodo(10, Nodo(20, Nodo(40, None))), 30))
```

```salida
([10, 20, 30, 40], [10, 20, 30, 40])
```

## desenlazar

recibe: el primer nodo de una cadena, o `None`
da: una lista con los valores

Con las listas de Python no hace falta: ya están en una lista.

```python
desenlazar(Nodo(3, Nodo(1, Nodo(2, None)))), desenlazar(None)
```

```salida
([3, 1, 2], [])
```

## ordenar_enlazando

recibe: una lista de números
da: otra lista, en orden

En Python es `sorted`. Aquí cada número recorre la cadena desde el principio, y con muchos se nota.

```python
numeros = [12, 9, 17, 10, 15]
ordenar_enlazando(numeros), sorted(numeros)
```

```salida
([9, 10, 12, 15, 17], [9, 10, 12, 15, 17])
```

## Tabla

recibe: cuántas casillas tiene
da: un objeto con `poner(palabra, valor)` y `buscar(palabra)`

En Python es un diccionario: `{}`. Crece solo, y sirven de clave los textos, los números y las tuplas.

```python
tabla, diccionario = Tabla(10), {}
for nombre, edad in [("Ana", 34), ("Leo", 29), ("Ana", 35)]:
    tabla.poner(nombre, edad)
    diccionario[nombre] = edad
tabla.buscar("Ana"), diccionario["Ana"], tabla.buscar("Eva"), diccionario.get("Eva")
```

```salida
(35, 35, None, None)
```

## contar

recibe: una lista de palabras y cuántas casillas usar
da: una lista de parejas, cada palabra con sus veces

En Python es `Counter`, de `collections`. Además los da ordenados por cuántas veces salen.

```python
from collections import Counter

palabras = ["sol", "mar", "pan", "sol", "luz", "mar", "sol"]
print(sorted(contar(palabras, 5)))
print(Counter(palabras).most_common())
```

```salida
[['luz', 1], ['mar', 2], ['pan', 1], ['sol', 3]]
[('sol', 3), ('mar', 2), ('pan', 1), ('luz', 1)]
```

## ArbolBusqueda

recibe: el primer valor
da: un objeto con `insertar(valor)` y `en_orden()`

Python no trae ninguno. Con una lista en orden y `bisect` se busca igual de rápido. Si además entran y salen muchos, está `sortedcontainers`.

```python
arbol = ArbolBusqueda("melón")
for fruta in ["uva", "pera", "coco", "pera"]:
    arbol.insertar(fruta)
arbol.en_orden(), arbol.menor.valor, arbol.mayor.valor
```

```salida
(['coco', 'melón', 'pera', 'uva'], 'coco', 'uva')
```

## ordenar_con_arbol

recibe: una lista con al menos un número
da: otra lista, en orden y sin repetidos

En Python es `sorted(set(numeros))`.

```python
numeros = [8, 3, 10, 1, 6, 3]
ordenar_con_arbol(numeros), sorted(set(numeros)), sorted(numeros)
```

```salida
([1, 3, 6, 8, 10], [1, 3, 6, 8, 10], [1, 3, 3, 6, 8, 10])
```

## Monticulo

recibe: nada
da: un objeto con `poner(dato)`, `quitar()` y `len()`

En Python es `heapq`, que trabaja sobre una lista normal. Por dentro es esto mismo.

```python
import heapq

monticulo, lista = Monticulo(), []
for urgencia in [5, 2, 8, 1]:
    monticulo.poner(urgencia)
    heapq.heappush(lista, urgencia)
monticulo.quitar(), heapq.heappop(lista), monticulo.datos, lista
```

```salida
(1, 1, [2, 5, 8], [2, 5, 8])
```

## los_menores

recibe: una lista de números y cuántos se quieren
da: los más pequeños, en orden

En Python es `nsmallest`, de `heapq`. Para los mayores, `nlargest`.

```python
import heapq

precios = [7, 4, 9, 2, 6, 3]
los_menores(precios, 2), heapq.nsmallest(2, precios), heapq.nlargest(2, precios)
```

```salida
([2, 3], [2, 3], [9, 7])
```

## cabe

recibe: una lista con la columna de cada reina puesta, y la columna que se quiere probar en la fila siguiente
da: `True` o `False`

```python
puestas = [0, 2]
cabe([0], 2), [columna for columna in range(4) if cabe(puestas, columna)]
```

```salida
(True, [])
```

## reinas

recibe: el tamaño del tablero y una lista con las reinas que ya están puestas, vacía si no hay ninguna
da: una lista con la columna de cada reina, o `None` si no se puede

Python no la trae. Los problemas con reglas se escriben para `milp`, de SciPy, que busca la solución.

```python
tablero = reinas(6, [])
for columna in tablero:
    print("." * columna + "R" + "." * (5 - columna))
print(reinas(3, []), reinas(4, [1]))
```

```salida
.R....
...R..
.....R
R.....
..R...
....R.
None [1, 3, 0, 2]
```

## grafo

recibe: una lista de parejas
da: un diccionario con los vecinos de cada uno

En `networkx` es `nx.Graph(conexiones)`.

```python
import networkx as nx

conexiones = [["Ana", "Leo"], ["Leo", "Eva"]]
grafo(conexiones), nx.to_dict_of_lists(nx.Graph(conexiones))
```

```salida
({'Ana': ['Leo'], 'Leo': ['Ana', 'Eva'], 'Eva': ['Leo']}, {'Ana': ['Leo'], 'Leo': ['Ana', 'Eva'], 'Eva': ['Leo']})
```

## distancias

recibe: un diccionario con los vecinos de cada uno, y desde dónde se empieza
da: un diccionario con los pasos que hay hasta cada uno al que se llega

En `networkx` es `nx.single_source_shortest_path_length(red, inicio)`.

```python
import networkx as nx

conexiones = [["Ana", "Leo"], ["Leo", "Eva"], ["Eva", "Hugo"], ["Ana", "Hugo"]]
suyas = nx.single_source_shortest_path_length(nx.Graph(conexiones), "Ana")
distancias(grafo(conexiones), "Ana"), dict(suyas) == distancias(grafo(conexiones), "Ana")
```

```salida
({'Ana': 0, 'Leo': 1, 'Hugo': 1, 'Eva': 2}, True)
```

## recorrer

recibe: un diccionario con los vecinos de cada uno, y desde dónde se empieza
da: los puntos, de uno en uno y sin repetir, yendo hasta el fondo antes de volver

Entrega de uno en uno y se gasta. Para tenerlos todos, `list(recorrer(red, inicio))`. En `networkx` es `nx.dfs_preorder_nodes(red, inicio)`, que puede elegir otra salida en cada cruce.

```python
import networkx as nx

red = grafo([["A", "B"], ["A", "C"], ["B", "D"], ["C", "E"]])
list(recorrer(red, "A")), list(nx.dfs_preorder_nodes(nx.Graph(red), "A"))
```

```salida
(['A', 'C', 'E', 'B', 'D'], ['A', 'B', 'D', 'C', 'E'])
```

## componentes

recibe: un diccionario con los vecinos de cada uno
da: una lista con un conjunto por grupo

En `networkx` es `nx.connected_components(red)`.

```python
import networkx as nx

red = grafo([["Ana", "Leo"], ["Hugo", "Luz"], ["Leo", "Eva"]])
suyas = list(nx.connected_components(nx.Graph(red)))
[sorted(grupo) for grupo in componentes(red)], componentes(red) == suyas
```

```salida
([['Ana', 'Eva', 'Leo'], ['Hugo', 'Luz']], True)
```

## mapa

recibe: una lista con dos sitios y lo que cuesta ir de uno a otro, por cada tramo
da: un diccionario con los vecinos de cada uno y lo que cuesta llegar a ellos

En `networkx` se añaden con `.add_weighted_edges_from(carreteras)`.

```python
red = mapa([["casa", "plaza", 4], ["casa", "parque", 1]])
red, red["casa"]["parque"]
```

```salida
({'casa': {'plaza': 4, 'parque': 1}, 'plaza': {'casa': 4}, 'parque': {'casa': 1}}, 1)
```

## dijkstra

recibe: un diccionario con los vecinos de cada uno y lo que cuesta llegar a ellos, y desde dónde se empieza
da: un diccionario con lo que cuesta llegar a cada sitio, del más cercano al más lejano

En `networkx` es `nx.single_source_dijkstra_path_length(red, inicio)`. Con miles de sitios, `dijkstra`, de `scipy.sparse.csgraph`.

```python
import networkx as nx

carreteras = [["casa", "plaza", 4], ["casa", "parque", 1], ["parque", "plaza", 2]]
suya = nx.Graph()
suya.add_weighted_edges_from(carreteras)
dijkstra(mapa(carreteras), "casa"), nx.single_source_dijkstra_path_length(suya, "casa")
```

```salida
({'casa': 0, 'parque': 1, 'plaza': 3}, {'casa': 0, 'parque': 1, 'plaza': 3})
```

## operar

recibe: un número, un signo entre comillas y otro número
da: un número

Viene en Python, en el módulo `operator`, con una función para cada signo.

```python
import operator

operar(7, "-", 4), operator.sub(7, 4)
```

```salida
(3, 3)
```

## calcular

recibe: un texto, con espacios entre cada cosa
da: un número con decimales

En Python es `eval`, pero solo con textos que hayas escrito tú: ejecuta cualquier código, y no solo cuentas.

```python
calcular("2 + 3 * ( 7 - 4 )"), eval("2 + 3 * (7 - 4)")
```

```salida
(11.0, 11)
```

## Operacion

recibe: sus dos lados
da: nada útil por sí sola: se usan `Suma` y `Producto`

Sirve para preguntar si algo es una cuenta, sin que importe cuál. En `sympy` se pregunta al revés: `.is_Atom` dice si es un número o una letra suelta.

```python
formula = leer_formula("2 * x + 3")
isinstance(formula, Operacion), isinstance(formula.b, Operacion)
```

```salida
(True, False)
```

## Suma

recibe: dos lados. Cada uno es un entero, una letra u otra cuenta
da: una fórmula, con `.a`, `.b` y `.signo`

En `sympy` se suma con el signo de siempre.

```python
import sympy

x = sympy.Symbol("x")
Suma("x", 3), x + 3
```

```salida
(( x + 3 ), x + 3)
```

## Producto

recibe: dos lados. Cada uno es un entero, una letra u otra cuenta
da: una fórmula, con `.a`, `.b` y `.signo`

En `sympy` se multiplica con el signo de siempre. Un número delante lo reparte él solo.

```python
import sympy

x = sympy.Symbol("x")
Producto(2, Suma("x", 3)), 2 * (x + 3)
```

```salida
(( 2 * ( x + 3 ) ), 2*x + 6)
```

## leer_formula

recibe: un texto con sumas, productos y números enteros, con espacios entre cada cosa
da: una fórmula, o un entero o una letra si no hay nada que operar

En `sympy` es `sympy.sympify`. Como `eval`, solo con textos que hayas escrito tú.

```python
import sympy

leer_formula("2 * x + 3"), sympy.sympify("2 * x + 3")
```

```salida
(( ( 2 * x ) + 3 ), 2*x + 3)
```

## derivar

recibe: una fórmula y una letra entre comillas
da: otra fórmula, sin acortar

En `sympy` es `sympy.diff`, que además la acorta un poco.

```python
import sympy

x = sympy.Symbol("x")
derivar(leer_formula("x * x"), "x"), sympy.diff(x * x, x)
```

```salida
(( ( 1 * x ) + ( x * 1 ) ), 2*x)
```

## simplificar

recibe: una fórmula
da: otra que vale lo mismo, sin lo que sobra

En `sympy` es `sympy.simplify`, que prueba muchas reglas y se queda con una forma. No promete cuál.

```python
import sympy

x = sympy.Symbol("x")
simplificar(leer_formula("1 * x + 0 * 5")), sympy.simplify(1 * x + 0 * 5)
```

```salida
('x', x)
```

## barajar

recibe: una lista y, si quieres que salga siempre igual, una semilla
da: una lista nueva con lo mismo en otro orden

En Python es `random.shuffle`, que cambia la misma lista, o `random.sample` con todas, que da una nueva.

```python
import random

cartas = ["as", "dos", "tres", "cuatro"]
barajar(cartas, 7), random.Random(7).sample(cartas, k=4)
```

```salida
(['cuatro', 'dos', 'as', 'tres'], ['tres', 'as', 'dos', 'cuatro'])
```

## quickselect

recibe: una lista sin ordenar y un puesto, empezando en 0
da: lo que habría en ese puesto si la lista estuviera ordenada

En `numpy` es `np.partition`. Con listas cortas, `sorted(lista)[k]` es más cómodo.

```python
import numpy as np

lista = [52, 47, 61, 39, 58]
quickselect(lista, 2), int(np.partition(lista, 2)[2])
```

```salida
(52, 52)
```

## quicksort

recibe: una lista
da: una lista nueva, ordenada de menor a mayor

En Python es `sorted`.

```python
lista = [52, 47, 61, 39, 58]
quicksort(lista), sorted(lista)
```

```salida
([39, 47, 52, 58, 61], [39, 47, 52, 58, 61])
```

## estimar_pi

recibe: cuántos puntos se tiran y, si quieres, una semilla
da: un número cerca de π: con cien veces más puntos, una cifra más

El valor de verdad está en `math.pi`. Sirve de modelo para estimar cosas que no tienen fórmula.

```python
import math

estimar_pi(10000, 6), math.pi
```

```salida
(3.128, 3.141592653589793)
```

## resumir

recibe: una lista de números
da: la media, la desviación típica y la mediana

En Python son `mean`, `pstdev` y `median`, de `statistics`. Con una lista par, esta da como mediana el segundo de los dos del centro, y `median`, la media de los dos.

```python
import statistics

datos = [12, 13, 15, 16, 29]
resumir(datos), (statistics.mean(datos), statistics.pstdev(datos), statistics.median(datos))
```

```salida
((17.0, 6.164414002968976, 15), (17, 6.164414002968976, 15))
```

## paseo

recibe: cuántos pasos y, si quieres, una semilla
da: la lista de sitios por los que pasa, empezando en 0

En `numpy`, `np.cumsum` suma todos los pasos de golpe.

```python
import numpy as np

pasos = np.random.default_rng(1).choice([-1, 1], size=8)
paseo(8, 9), np.cumsum(pasos).tolist()
```

```salida
([0, 1, 2, 3, 2, 1, 0, 1, 2], [-1, 0, 1, 2, 1, 0, 1, 2])
```

## encadenar

recibe: un diccionario con lo que puede venir detrás de cada cosa, por dónde se empieza, cuántos pasos y, si quieres, una semilla
da: la lista de por dónde pasa

En `networkx`, `pagerank` dice qué parte del tiempo se pasa en cada sitio, con un salto de vez en cuando a uno cualquiera.

```python
import networkx as nx
import scipy

tiempo = {"sol": ["sol", "sol", "nube"], "nube": ["sol"]}
print(encadenar(tiempo, "sol", 6, 2))
{dia: round(parte, 2) for dia, parte in nx.pagerank(nx.MultiDiGraph(tiempo)).items()}
```

```salida
['sol', 'sol', 'sol', 'sol', 'sol', 'sol', 'nube']
{'sol': 0.72, 'nube': 0.28}
```

## euler

recibe: una función que dice a qué ritmo cambia, cuánto hay al empezar, a qué hora se empieza, a qué hora se acaba y en cuántos pasos
da: la lista de lo que hay después de cada paso, con el comienzo delante

En `scipy`, `solve_ivp` elige los pasos y se equivoca mucho menos.

```python
from scipy.integrate import solve_ivp


def cafe(t, y):
    return -0.1 * (y - 20)


a_pasos = euler(cafe, 90, 0, 20, 20)[-1]
bueno = solve_ivp(cafe, (0, 20), [90], rtol=1e-8).y[0][-1]
round(a_pasos, 2), round(float(bueno), 2)
```

```salida
(28.51, 29.47)
```

## runge_kutta

recibe: lo mismo que `euler`
da: la lista de lo que hay después de cada paso, con el comienzo delante

`solve_ivp` usa por dentro uno de la misma familia, y además vigila cuánto se equivoca.

```python
from scipy.integrate import solve_ivp


def cafe(t, y):
    return -0.1 * (y - 20)


bueno = solve_ivp(cafe, (0, 20), [90], rtol=1e-8).y[0][-1]
round(runge_kutta(cafe, 90, 0, 20, 20)[-1], 4), round(float(bueno), 4)
```

```salida
(29.4735, 29.4735)
```

## simular

recibe: una función que da el ritmo de cada número, la lista con lo que hay al empezar, a qué hora se empieza, a qué hora se acaba y en cuántos pasos
da: la lista de estados, uno por paso, con el comienzo delante

`solve_ivp` hace lo mismo. En `.y` hay una fila por cada número del estado, y no una por momento.

```python
from scipy.integrate import solve_ivp


def caida(t, estado):
    return [estado[1], -9.8]


a_pasos = simular(caida, [20, 0], 0, 2, 1000)[-1]
bueno = solve_ivp(caida, (0, 2), [20, 0]).y[:, -1]
[round(x, 2) for x in a_pasos], bueno.round(2).tolist()
```

```salida
([0.42, -19.6], [0.4, -19.6])
```

## logistico

recibe: cuánto crían, qué parte del sitio está ocupada al empezar, de 0 a 1, y cuántos años
da: la lista con la parte ocupada cada año, empezando por la primera

No hay librería para esto: es un bucle de una línea. Con `numpy` se siguen muchos estanques a la vez.

```python
import numpy as np

logistico(3.2, np.array([0.1, 0.5, 0.9]), 200)[-1].round(3)
```

```salida
array([0.513, 0.513, 0.513])
```

## bifurcacion

recibe: la primera `r`, la última y cuántas se miran
da: una lista de parejas: cada `r`, y los valores entre los que acaba moviéndose, de menor a mayor

Con `numpy`, todas las `r` a la vez. Hacen falta muchas vueltas para que se calmen.

```python
import numpy as np

r = np.linspace(2.8, 3.5, 3)
x = np.full(3, 0.5)
for _ in range(1000):
    x = r * x * (1 - x)
print(bifurcacion(2.8, 3.5, 3))
x.round(4)
```

```salida
[(2.8, [0.6429]), (3.15, [0.5335, 0.784]), (3.5, [0.3828, 0.5009, 0.8269, 0.875])]
array([0.6429, 0.5335, 0.5009])
```

## se_escapa

recibe: un número, que puede ser complejo, y cuántas vueltas se dan como mucho
da: en qué vuelta pasa de 2, o todas las vueltas si no pasa

Un número complejo se escribe con una jota pegada: `0.3 + 0.5j`.

```python
for c in [-1, 0.25, 0.3, 1, 0.3 + 0.5j]:
    print(c, se_escapa(c, 100))
```

```salida
-1 100
0.25 100
0.3 12
1 3
(0.3+0.5j) 100
```

## mandelbrot

recibe: cuántos puntos a lo ancho, cuántos a lo alto y cuántas vueltas como mucho
da: una lista de filas. Cada número es lo que da `se_escapa` en ese punto

Va de −2 a 0,6 a lo ancho y de 1,2 a −1,2 de arriba abajo. Con letras se ve sin dibujar nada.

```python
for fila in mandelbrot(52, 17, 30):
    print("".join("#" if vueltas == 30 else "." for vueltas in fila))
```

```salida
....................................................
....................................................
.....................................#..............
..................................#####.............
.............................##############.........
..........................####################......
................#...#.....#####################.....
................########.######################.....
#############################################.......
................########.######################.....
................#...#.....#####################.....
..........................####################......
.............................##############.........
..................................#####.............
.....................................#..............
....................................................
....................................................
```

## resolver_estable

recibe: una lista de filas, tantas como números se buscan, y la lista de totales
da: la lista con los números que las cumplen, con decimales

`np.linalg.solve` hace lo mismo, mucho más deprisa. Antes de fiarte, mira `np.linalg.cond`: si sale 10000, se pueden perder cuatro cifras.

```python
import numpy as np

a, b = [[2, 1], [1, 3]], [7, 11]
print(resolver_estable(a, b))
print(np.linalg.solve(a, b), round(float(np.linalg.cond(a)), 1))
```

```salida
[2.0, 3.0]
[2. 3.] 2.6
```

## ortogonalizar

recibe: una lista de flechas, cada una con la lista de sus números
da: una lista de flechas de largo 1 y perpendiculares entre sí. Puede haber menos que las que entraron

En NumPy, `np.linalg.qr`. Trabaja con columnas, y alguna flecha puede salir con el signo cambiado.

```python
import numpy as np

flechas = [[4, 3], [1, 7]]
print(ortogonalizar(flechas))
q, r = np.linalg.qr(np.array(flechas).T)
print(q.T.round(3))
```

```salida
[[0.8, 0.6], [-0.6, 0.8]]
[[-0.8 -0.6]
 [-0.6  0.8]]
```

## minimos_cuadrados

recibe: una lista de filas, una por medida, y la lista de lo que salió en cada una
da: la lista de números que menos se equivocan con todas

`np.linalg.lstsq` devuelve varias cosas, y la primera es esta. Aguanta mejor las columnas casi iguales.

```python
import numpy as np

a, b = [[1, 0], [0, 1], [1, 1]], [2.1, 3.2, 5.0]
print([round(x, 3) for x in minimos_cuadrados(a, b)])
print(np.linalg.lstsq(a, b)[0].round(3))
```

```salida
[2.0, 3.1]
[2.  3.1]
```

## ajustar_recta

recibe: la lista de las `x` y la de las `y`, igual de largas
da: dos números: cuánto vale la recta en 0, y cuánto sube por cada 1 de `x`

`np.polyfit` los da al revés: primero lo que sube. `linregress`, de SciPy, dice además cuánto se puede equivocar.

```python
import numpy as np

pisos, segundos = [1, 2, 3, 4, 5], [4, 5, 9, 10, 12]
print([round(x, 3) for x in ajustar_recta(pisos, segundos)])
print(np.polyfit(pisos, segundos, 1).round(3))
```

```salida
[1.7, 2.1]
[2.1 1.7]
```

## autovalor_dominante

recibe: una tabla cuadrada y cuántas veces se repite
da: dos cosas: por cuánto crece en cada vuelta, y la dirección, que es una lista de largo 1

`np.linalg.eig` da todos los autovalores, y también los negativos y los complejos.

```python
import numpy as np

gallinero = [[0, 4], [0.5, 1]]
cuanto, hacia = autovalor_dominante(gallinero, 60)
print(round(cuanto, 6), [round(x, 3) for x in hacia])
print(np.linalg.eig(gallinero).eigenvalues.round(6))
```

```salida
2.0 [0.894, 0.447]
[-1.  2.]
```

## dft

recibe: la lista de medidas de una señal, tomadas cada el mismo tiempo
da: una lista igual de larga de números complejos. El `k` es la onda que da `k` vueltas en toda la señal

`np.fft.rfft` hace lo mismo muchísimo más deprisa, y solo da la primera mitad. La otra es un espejo.

```python
import numpy as np

senal = [6, 1, 0, 1, 6, 1, 0, 1]
print([round(abs(nota), 3) for nota in dft(senal)])
print(abs(np.fft.rfft(senal)).round(3))
```

```salida
[16.0, 0.0, 12.0, 0.0, 8.0, 0.0, 12.0, 0.0]
[16.  0. 12.  0.  8.]
```

## fft

recibe: la lista de medidas de una señal. Tienen que ser 1, 2, 4, 8, 16…
da: lo mismo que `dft`

En NumPy, `np.fft.fft`, que vale para cualquier largo.

```python
import numpy as np

senal = [6, 1, 0, 1, 6, 1, 0, 1]
print(np.allclose(fft(senal), np.fft.fft(senal)))
print(np.allclose(fft(senal), dft(senal)))
```

```salida
True
True
```
