# Suma y producto de polinomios
funcion: Polinomio
llamada: Polinomio(p) * Polinomio(q)
entradas: p = [1, 2], q = [1, 3]
resumen: Guarda un polinomio, lo multiplica por otro y lo usa como si fuera una función.
aprendes: a que un objeto se use como una función, y a recorrer una lista sabiendo la posición.
siguiente: Ya sabes multiplicar dos polinomios. En la próxima se hace al revés: te dan el resultado y uno de los dos, y hay que encontrar el otro.

## A mano

Tienes un huerto cuadrado, y no recuerdas cuánto mide el lado. Lo vas a alargar 2 metros por un lado y 3 por el otro. **¿Cuánto medirá entero?** Parece que falta un dato. Llama `x` al lado, y dibuja el huerto nuevo partido en cuatro trozos:

| | x | 3 |
|---|---|---|
| **x** | x² | 3x |
| **2** | 2x | 6 |

El trozo de siempre, dos tiras y una esquina. Las dos tiras se miden con la misma x, así que se juntan: 3x y 2x son 5x. En total, x² + 5x + 6. Vale para cualquier huerto.

Eso es un **polinomio**. Para guardarlo basta con los números que acompañan a cada potencia, de la más alta a la que no lleva x: `[1, 5, 6]`. Se llaman **coeficientes**.

Mira ahora esta multiplicación: 12 × 13 = 156. Si el lado mide 10, el huerto nuevo es de 12 por 13, y las cifras del resultado son 1, 5 y 6.

**Ahora tú.** Multiplica (x + 4) por (x + 1), con su tabla de cuatro trozos. ¿Qué lista queda? Compruébalo con 14 × 11.

```datos
12 * 13 = 156
(Polinomio([1, 4]) * Polinomio([1, 1])).coeficientes == [1, 5, 4] = True
14 * 11 == 154 = True
```

## Predecir

Otra clase, y más corta. Guarda la lista de coeficientes, y sabe dos cosas: multiplicarse por otro polinomio, y dar su valor en un punto. Para lo segundo se usa como una función: `f(10)`.

```partes
2-3: Qué lleva dentro: la lista
5-6: Su valor en un punto, con la regla de Horner
8-14: Multiplicar: cada uno por cada uno
16-17: Cómo se escribe
```

```predecir
pregunta: Multiplicas `[1, 4]` por `[1, 1]`. ¿Cuánto queda en el coeficiente del medio?
respuesta: 5
comprobar: da (Polinomio([1, 4]) * Polinomio([1, 1])).coeficientes[1]
si 4: Ese es uno de los dos trozos que llevan una x. ¿Cuál es el otro?
si 1: Ese es uno de los dos trozos que llevan una x. ¿Cuál es el otro?
si 6: Los dos trozos del medio no llevan un 2. Haz la tabla.
pista: En la tabla hay cuatro trozos. ¿Cuáles se miden con la misma x?
explicacion: Son 1 × 1 y 4 × 1, que van con la x, y se suman. Los de las puntas van solos.
```

```repaso
pregunta: Multiplicas el polinomio `{p}` por `{q}`. ¿Cuánto queda en el coeficiente del medio?
comprobar: da (Polinomio({p}) * Polinomio({q})).coeficientes[1]
con: [1, 5], [1, 2]; [1, 6], [1, 6]; [2, 1], [1, 3]; [1, 3], [1, -3]; [3, 1], [2, 1]; [1, 8], [1, -4]; [2, 5], [3, 0]
pista: Son dos productos: el primero de uno por el segundo del otro, y al revés.
explicacion: A la potencia del medio llegan dos trozos, y se suman. A las de las puntas solo llega uno.
```

## Ejecutar

Es la tabla del huerto, con cada fila corrida un puesto. Así los trozos que se miden con la misma potencia de x, que antes estaban en diagonal, quedan en la **misma columna**. Debajo está `total`, donde se van sumando.

```frases
9: Uno tiene {len(self.coeficientes)} coeficientes y el otro {len(otro.coeficientes)}. ¿Cuántos tendrá el resultado?
10: {largo}. Prepara esa lista llena de ceros, para ir sumando en ella.
11 si veces[11] > len(self.coeficientes): Ya ha usado todos los coeficientes del primero.
11: Coge del primero el {self.coeficientes[veces[11] - 1]}, que está en la posición {veces[11] - 1}.
12 si (veces[12] - 1) % (len(otro.coeficientes) + 1) == len(otro.coeficientes): Ya ha multiplicado el {a} por todos los del segundo.
12: Y del segundo, el {otro.coeficientes[(veces[12] - 1) % (len(otro.coeficientes) + 1)]}, de la posición {(veces[12] - 1) % (len(otro.coeficientes) + 1)}.
13 si total[i + j] == 0: {a} × {b} = {a * b}. Va a la casilla {i} + {j} = {i + j}, que está a 0.
13: {a} × {b} = {a * b}. Va a la casilla {i} + {j} = {i + j}, donde ya hay {total[i + j]}. Se suma.
14: Con esa lista crea el polinomio del resultado.
fin si self.coeficientes == [1, 2] and otro.coeficientes == [1, 3]: Devuelve {Polinomio(total)}. El huerto medirá x² + 5x + 6, mida lo que mida ahora.
fin: Devuelve {Polinomio(total)}. Es de grado {largo - 1}: su potencia más alta es x elevado a {largo - 1}.
```

```pregunta
13 si i == 1 and j == 0 and len(total) < 9: {a} × {b} = {a * b}. ¿En qué casilla de `total` se suma?
opciones: {list(range(largo))}
respuesta: {i + j}
comprobar: {i + j if linea == 12 else None}
acierto: En la {buena}, donde ya estaba el {total[buena]}. Los dos trozos llevan la misma potencia.
fallo si dicha == 0: Ahí solo va el primero por el primero. Este lleva una x menos.
fallo si dicha > buena: Esa potencia es más pequeña. Van a la misma los dos trozos que llevan una sola x.
fallo: Suma las dos posiciones, la del primero y la del segundo.
```

Cambia ahora los números. ¿Encuentras dos polinomios que dejen un 0 en medio? Prueba también a multiplicar por `[1, 0]`, que es x. ¿Qué le pasa a la lista?

## Entender

**Por qué `i + j`.** Cada paso a la derecha en la lista es una x menos. Si uno se deja `i` por el camino y el otro `j`, el producto se deja las dos. Por eso van a la misma casilla todos los que suman lo mismo. En la tabla del huerto están en diagonal, y en el dibujo, en columna.

**Es multiplicar sin llevar.** Con 12 × 13 haces lo mismo: 1 × 1, los dos del medio y 2 × 3. La única diferencia es que en un número cada casilla solo admite una cifra, y si te pasas, te llevas. En un polinomio cabe cualquier número, y no hay nada que llevar. (x + 7)(x + 8) es `[1, 15, 56]`, y 17 × 18 es 306: 100, 150 y 56.

**Dos maneras de usarlo.** El mismo objeto se multiplica y se llama como si fuera una función, porque tiene `__call__`. Ahora ya puedes decirle cuánto mide el lado:

```python
huerto = Polinomio([1, 2]) * Polinomio([1, 3])
huerto(10), huerto(7.5)
```

```salida
(156, 99.75)
```

Y sigue sirviendo con cualquier función que espere otra función. `biseccion(huerto, -2.5, 0)` busca dónde vale 0, y no se entera de que es un objeto.

```lineas
1: Crea la clase.
2: Lo que se hace al crear uno: recibe la lista de coeficientes.
3: La guarda dentro, con el mismo nombre.
5: Lo que se hace al usarlo como una función: `f(10)`.
6: Su valor en `x`, con `evaluar`, la de la regla de Horner.
8: Lo que se hace al encontrar un `*` entre dos polinomios.
9: Cuántos coeficientes tendrá el resultado: los de los dos, menos uno.
10: Una lista de ceros de ese largo, para ir sumando.
11: Recorre los coeficientes del primero. `i` es la posición, y `a`, el número.
12: Y por cada uno, los del segundo. `j` es la posición, y `b`, el número.
13: Suma el producto en la casilla que le toca: la suma de las dos posiciones.
14: Crea un polinomio con el resultado.
16: Lo que se escribe en la pantalla.
17: Tal como se escribiría para crearlo.
```

```python-nuevo
`__call__`: Lo que se ejecuta al usar el objeto como una función: `f(3)`.
`enumerate()`: Recorre una lista dando también la posición. `for i, a in enumerate([5, 7])` da 0 y 5, y después 1 y 7. Hace lo mismo que `range(len(lista))`, sin tener que escribir `lista[i]`.
```

## Cambiar

Falta la suma. Escribe `PolinomioConSuma`, que además entiende `+`. Con dos del mismo largo es fácil: se suma casilla a casilla. Pero x² + 1 y 5x + 3 son `[1, 0, 1]` y `[5, 3]`, y ahí las casillas no coinciden.

```cambiar
funcion: PolinomioConSuma
pista: Las que coinciden son las del final. Si al más corto le pusieras ceros **delante** hasta igualarlos, ya podrías sumar casilla a casilla.
casos: PolinomioConSuma([1, 2]) + PolinomioConSuma([1, 3]) = PolinomioConSuma([2, 5]); PolinomioConSuma([1, 0, 1]) + PolinomioConSuma([5, 3]) = PolinomioConSuma([1, 5, 4]); PolinomioConSuma([7]) + PolinomioConSuma([1, 2, 3]) = PolinomioConSuma([1, 2, 10]); PolinomioConSuma([]) + PolinomioConSuma([4, 5]) = PolinomioConSuma([4, 5])
```

```inicio
class PolinomioConSuma:
    def __init__(self, coeficientes):
        self.coeficientes = coeficientes

    def __add__(self, otro):
        p, q = self.coeficientes, otro.coeficientes
        return PolinomioConSuma([a + b for a, b in zip(p, q)])

    def __repr__(self):
        return f"PolinomioConSuma({self.coeficientes})"
```

```solucion
class PolinomioConSuma:
    def __init__(self, coeficientes):
        self.coeficientes = coeficientes

    def __add__(self, otro):
        largo = max(len(self.coeficientes), len(otro.coeficientes))
        p = [0] * (largo - len(self.coeficientes)) + self.coeficientes
        q = [0] * (largo - len(otro.coeficientes)) + otro.coeficientes
        return PolinomioConSuma([a + b for a, b in zip(p, q)])

    def __repr__(self):
        return f"PolinomioConSuma({self.coeficientes})"
```

Es lo que haces al sumar 101 y 53 en papel: ponerlos alineados por la derecha.

## Llevar al límite

```limite
Polinomio([5]) * Polinomio([1, 2]) = Polinomio([5, 10]) | Correcto. Un número suelto es un polinomio con un solo coeficiente.
Polinomio([1, 2]) * Polinomio([1, -2]) = Polinomio([1, 0, -4]) | Correcto. Los dos trozos del medio se anulan, y queda x² − 4. El 0 hay que dejarlo: guarda el sitio de la x.
Polinomio([0, 1, 2]) * Polinomio([1, 3]) = Polinomio([0, 1, 5, 6]) | Falla. Delante hay un 0 que no guarda ningún sitio. Con cuatro coeficientes parece de grado 3, y es de grado 2.
Polinomio([1] * 1200) * Polinomio([1] * 1200) = LIMITE | Falla. Son 1 440 000 productos, uno por cada pareja.
```

```arreglo
caso: Polinomio([0, 1, 2]) * Polinomio([1, 3])
pista: Es como las fracciones sin simplificar. ¿Dónde lo arreglaste entonces?
idea: Quitar los ceros de delante al crearlo. Así ninguno los lleva, vengan de donde vengan. Si es todo ceros, se deja uno.
prueba: PolinomioLimpio([0, 1, 2]) * PolinomioLimpio([1, 3]) = PolinomioLimpio([1, 5, 6]); PolinomioLimpio([0, 0]) = PolinomioLimpio([0]); PolinomioLimpio([1, 0]) * PolinomioLimpio([2]) = PolinomioLimpio([2, 0])
```

```arreglado
PolinomioLimpio
```

```arreglo
caso: Polinomio([1] * 1200) * Polinomio([1] * 1200)
pista: Python multiplica números de miles de cifras en un momento. Y ya has visto que un polinomio y un número se parecen mucho. ¿Qué los hace distintos?
idea: Escribir cada polinomio como un número, dejando sitio de sobra para que nada se lleve. Con dos cifras por coeficiente, `[1, 2]` y `[1, 3]` son 102 y 103. `102 * 103` es `10506`, que se lee 1, 05, 06.
prueba: multiplicar_de_golpe([1, 2], [1, 3]) = [1, 5, 6]; multiplicar_de_golpe([1, 7], [1, 8]) = [1, 15, 56]; len(multiplicar_de_golpe([1] * 1200, [1] * 1200)) = 2399; max(multiplicar_de_golpe([1] * 1200, [1] * 1200)) = 1200
cuesta: Solo vale con enteros desde 0. Con negativos o con decimales, los sitios se mezclan.
```

```arreglado
multiplicar_de_golpe
```

```datos
1200 * 1200 = 1440000
```

Queda uno más, que no es de los polinomios. Es de cualquier objeto que guarde una lista:

```python
lista = [1, 2]
f = Polinomio(lista)
lista.append(3)
f
```

```salida
Polinomio([1, 2, 3])
```

Nadie ha tocado `f`, y ha cambiado. Dentro no hay una copia: está **la misma lista**, con otro nombre. Si alguien la cambia fuera, cambia dentro. Se arregla guardando una copia, `list(coeficientes)`, que es lo que hace `PolinomioLimpio` en su línea 3.

**Ya sabes** hacer un objeto que se usa como una función, y recorrer una lista sin perder la posición.

**Hoy** esta misma multiplicación se llama **convolución**, y la hace un programa de fotos para difuminar o uno de sonido para poner eco. Cada resultado es una mezcla de los vecinos. En el juego de la vida ya la usaste sin saberlo, para contar vecinas de golpe.

```python
import numpy as np

np.convolve([1, 2], [1, 3])
```

```salida
array([1, 5, 6])
```

```python-nuevo
`np.convolve()`: Multiplica dos listas y suma por columnas, igual que aquí.
```

## Variantes

La primera hace las mismas cuentas en otro orden. La segunda hace menos.

### Una casilla cada vez

La oficial reparte cada producto en su casilla, y ninguna está terminada hasta el final. Esta va casilla por casilla, y busca los que le tocan. Recibe y devuelve listas.

```variante
funcion: multiplicar_por_columnas
tipo: Escrita de otra forma
mide: productos = 13; productos = 7
datos: [1, 2], [1, 3]; [1, 2, 3], [4, 5, 6]; [1, 0, 0, 1], [2, 1]
iguales: len(p) > 0 and len(q) > 0
compara: una.coeficientes == otra
```

```predecir
pregunta: Multiplicas `[1, 2, 3]` por `[4, 5, 6]`. ¿Cuánto queda en la casilla de en medio?
respuesta: 28
comprobar: da multiplicar_por_columnas([1, 2, 3], [4, 5, 6])[2]
si 10: Ese es solo el del centro, 2 × 5. En esa columna hay tres.
si 13: Esa es la casilla de al lado, la 1.
si 27: Esa es la casilla de al lado, la 3.
pista: Las posiciones tienen que sumar 2. ¿Qué parejas hay?
explicacion: 1 × 6, 2 × 5 y 3 × 4: 6, 10 y 12. Uno avanza mientras el otro retrocede.
```

Hacen exactamente los mismos productos. La ventaja es que cada casilla se termina y no se vuelve a tocar: si solo te interesa una, calculas esa y ya está.

### Tres en lugar de cuatro

Para multiplicar (a·x + b) por (c·x + d) hacen falta cuatro productos: ac, ad, bc y bd. Pero ad y bc no se quieren por separado, solo su suma. Y esa suma sale de un único producto: (a + b)(c + d), quitándole ac y bd, que ya se tienen. **Tres productos en lugar de cuatro**, a cambio de más sumas.

Con listas largas, se parten por la mitad y se hace lo mismo con cada trozo.

```variante
funcion: karatsuba
tipo: Para casos difíciles
mide: productos = 13; productos = 3
datos: [1, 2], [1, 3]; [1, 2, 3, 4], [1, 1, 1, 1]; [1, 2, 3, 4, 5, 6, 7, 8], [1, 0, 1, 0, 1, 0, 1, 0]
iguales: len(p) == len(q) and len(p) in (1, 2, 4)
compara: una.coeficientes == otra
```

```predecir
pregunta: Con cuatro coeficientes en cada uno, la oficial hace 16 productos. ¿Cuántos hace esta?
respuesta: 9
comprobar: veces 3 karatsuba([1, 2, 3, 4], [1, 1, 1, 1])
si 12: Eso es ahorrar uno de cada cuatro una sola vez. Dentro de cada trozo vuelve a ahorrar.
si 3: Son tres multiplicaciones de listas de dos. ¿Y cuántos productos hace cada una?
pista: Se llama a sí misma tres veces, con listas de la mitad. Cada una de esas se llama otras tres.
explicacion: 3 × 3. Cada vez que las listas se doblan, la oficial hace el cuádruple y esta el triple.
```

Con 64 coeficientes son 729 productos contra 4096, y la diferencia no deja de crecer. En 1960 Andréi Kolmogórov, uno de los grandes matemáticos del siglo, dijo en un seminario que no se podía bajar de esos cuatro. Una semana después, un estudiante de 23 años, Anatoli Karatsuba, le llevó esto. Python lo usa hoy por dentro cuando multiplicas dos números de muchas cifras.

Las dos listas tienen que medir lo mismo, y ser 1, 2, 4, 8… Si no, se rellena la corta con ceros por delante.

```datos
veces(3, "karatsuba([1] * 64, [1] * 64)") = 729
64 * 64 = 4096
```

### Cuál usar

| Si… | Usa |
|---|---|
| Quieres multiplicar, evaluar y leer lo que escribes | `Polinomio` |
| Solo te interesa un coeficiente | `multiplicar_por_columnas` |
| Son muy largos, y quieres ver cómo se ahorra | `karatsuba` |
| Son muy largos y de enteros positivos | `multiplicar_de_golpe`, un arreglo de «Llevar al límite» |
| Los coeficientes vienen de otra cuenta, y puede sobrar algún 0 | `PolinomioLimpio`, el otro arreglo |
| Hay que sumarlos | `PolinomioConSuma`, la de «Cambiar» |
| Es para un programa de verdad | `np.polymul`. Es lo que sigue, «En la práctica» |

## En la práctica

Depende de lo que tengas. Para listas de números, NumPy. Para verlo escrito con letras, SymPy.

### Lo que se usa

```python
import numpy as np
from sympy import expand, symbols

x = symbols("x")
print(np.polymul([1, 2], [1, 3]))
expand((x + 2) * (x + 3))
```

```salida
[1 5 6]
x**2 + 5*x + 6
```

```python-nuevo
`np.polymul()`: Multiplica dos polinomios, dados como listas de coeficientes. El primero es el de mayor grado, como aquí.
`from sympy import expand`: Trae `expand`, que deshace los paréntesis de una expresión.
```

### Qué hace distinto

NumPy hace los mismos productos, y los suma en las mismas casillas. Lo que cambia es quién los hace: un programa escrito en C, que no tiene que mirar en cada vuelta de qué tipo es cada número.

SymPy es otra cosa. No guarda una lista, guarda la expresión, y sabe que x es una letra. Tarda más, y a cambio puede deshacer paréntesis, volver a ponerlos o resolver.

### Cuánto se gana

```ventaja
pregunta: Para multiplicar dos polinomios de 1000 coeficientes, ¿cuánto más rápida será `np.polymul`?
una: (Polinomio(p) * Polinomio(q)).coeficientes
otra: np.polymul(p, q).tolist()
crece: coeficientes
con: 10, 100, 1000
hasta: 3000
importa: import random
importa: import numpy as np
prepara: p = [random.randrange(1, 100) for _ in range(n)]
prepara: q = [random.randrange(1, 100) for _ in range(n)]
da: 20 a 2000
al crecer: se dispara
explicacion: Cien veces o más. Y con diez coeficientes pierde: preparar los datos para C cuesta más que hacer cien productos.
```

### Qué límites quita

```destinos
Polinomio([1] * 1200) * Polinomio([1] * 1200) = LIMITE → len(np.polymul([1] * 1200, [1] * 1200)) = 2399 | Desaparece | Hace los mismos productos, y no se notan.
Polinomio([0, 1, 2]) * Polinomio([1, 3]) = Polinomio([0, 1, 5, 6]) → np.polymul([0, 1, 2], [1, 3]).tolist() = [1, 5, 6] | Desaparece | Quita los ceros de delante antes de empezar.
np.polymul([10**10, 1], [10**10, 1]).tolist() = [7766279631452241920, 20000000000, 1] | Aparece | El primero tendría que ser un 1 con veinte ceros. Cada número de NumPy tiene un sitio fijo de 64 bits, no cupo, y **no avisa**. Tu clase da el bueno.
```

### Una costumbre: que lo que se ve se pueda copiar

Al enseñar un objeto se puede escribir cualquier cosa. Lo mejor es escribir justo lo que habría que teclear para volver a crearlo. Cuando algo falle a las tres de la tarde, copias lo que salió en la pantalla, lo pegas y ya tienes el mismo objeto para probar.

```python
class Libro:
    def __init__(self, titulo, precio):
        self.titulo = titulo
        self.precio = precio

    def __repr__(self):
        return f"Libro({self.titulo!r}, {self.precio})"

[Libro("El Quijote", 12), Libro("Rayuela", 15)]
```

```salida
[Libro('El Quijote', 12), Libro('Rayuela', 15)]
```

```python-nuevo
`{titulo!r}`: Dentro de un texto con `f`, escribe el dato como se escribe en Python: un texto, con sus comillas.
```

Quita `!r` y vuelve a ejecutarlo. Sin comillas ya no se puede pegar: Python creería que El Quijote es una variable.

### Cuándo escribir la tuya

Cuando los coeficientes no sean números corrientes. Tu clase no pregunta qué son: le basta con que sepan sumarse y multiplicarse. Con fracciones de Python funciona sin cambiar nada, y el resultado es exacto:

```python
from fractions import Fraction

Polinomio([1, Fraction(1, 2)]) * Polinomio([1, Fraction(1, 3)])
```

```salida
Polinomio([1, Fraction(5, 6), Fraction(1, 6)])
```

## Resolver

Cuatro problemas, de menos a más, y al final una clase con un fallo, para romperla. No hacen falta para seguir.

### Que valga cero donde yo diga

Quieres un polinomio que valga 0 en los puntos que tú elijas. Escribe `desde_raices`, que recibe la lista de esos puntos y devuelve el polinomio, con un 1 delante.

```problema
clase: Usarlo
casos: desde_raices([2, 3]) = Polinomio([1, -5, 6]); desde_raices([4]) = Polinomio([1, -4]); desde_raices([]) = Polinomio([1]); desde_raices([-1, 0, 1]) = Polinomio([1, 0, -1, 0]); desde_raices([5, 5]) = Polinomio([1, -10, 25])
pista: Un producto vale 0 si alguno de los que se multiplican vale 0. ¿Qué polinomio cortito vale 0 justo en el 2?
pista: x − 2, que es `[1, -2]`. Este código usa x + 2, que vale 0 en el −2.
```

```empieza
def desde_raices(raices):
    p = Polinomio([1])
    for raiz in raices:
        p = p * Polinomio([1, raiz])
    return p
```

```resuelto
def desde_raices(raices):
    p = Polinomio([1])
    for raiz in raices:
        p = p * Polinomio([1, -raiz])
    return p
```

El `[1]` del comienzo es el 1 de siempre: el número por el que se puede multiplicar sin que cambie nada. En la próxima ficha se hace al revés, quitando de un polinomio una solución que ya se conoce.

### De cuántas maneras salen los dados

Con dos dados, el 7 sale de seis maneras y el 2 de una sola. Escribe `dados`, que recibe cuántos dados se tiran y devuelve la lista con las maneras de cada total, desde el más bajo hasta el más alto. Se puede hacer mirando todas las tiradas, pero con diez dados son más de sesenta millones. Aquí hay un atajo.

```problema
clase: Usarlo
casos: dados(2) = [1, 2, 3, 4, 5, 6, 5, 4, 3, 2, 1]; dados(1) = [1, 1, 1, 1, 1, 1]; dados(0) = [1]; dados(3) = [1, 3, 6, 10, 15, 21, 25, 27, 27, 25, 21, 15, 10, 6, 3, 1]
pista: Haz la tabla de dos dados, con 1 a 6 en cada lado. ¿Dónde están las tiradas que suman 7?
pista: En una diagonal, la que va a la misma casilla. Un dado es `Polinomio([1, 1, 1, 1, 1, 1])`: una manera de sacar cada número. Este código siempre tira dos.
```

```empieza
def dados(cuantos):
    dado = Polinomio([1, 1, 1, 1, 1, 1])
    return (dado * dado).coeficientes
```

```resuelto
def dados(cuantos):
    dado = Polinomio([1, 1, 1, 1, 1, 1])
    total = Polinomio([1])
    for _ in range(cuantos):
        total = total * dado
    return total.coeficientes
```

No hay ninguna x por aquí, ni nadie la ha echado en falta. Un polinomio también sirve para **contar**: la posición dice cuánto suma, y el número, de cuántas maneras.

```datos
6**10 > 60000000 = True
```

### Como en un libro

`Polinomio([1, 5, 6])` le va bien a quien programa. Escribe `como_se_escribe`, que recibe la lista y devuelve el texto de los libros: `"x^2 + 5x + 6"`. No hay negativos, y al menos uno no es 0. Los que valen 0 no se escriben, y un 1 delante de la x tampoco.

```problema
clase: Darle la vuelta
casos: como_se_escribe([1, 5, 6]) = "x^2 + 5x + 6"; como_se_escribe([2, 0, 1]) = "2x^2 + 1"; como_se_escribe([1, 0]) = "x"; como_se_escribe([3]) = "3"; como_se_escribe([4, 1, 0, 0]) = "4x^3 + x^2"; como_se_escribe([0, 7, 1]) = "7x + 1"
pista: Este código escribe todo, hasta `0x^1`. La potencia está bien. Falta decidir qué se escribe en cada caso, y son dos cosas: la letra y el número.
pista: Haz primero la letra: nada si `exp` es 0, `"x"` si es 1, y `f"x^{exp}"` si es mayor. Después, si `c` es 1 y hay letra, va la letra sola. Si no, y `c` no es 0, van los dos.
```

```empieza
def como_se_escribe(coeficientes):
    trozos = []
    for i, c in enumerate(coeficientes):
        exp = len(coeficientes) - 1 - i
        trozos.append(f"{c}x^{exp}")
    return " + ".join(trozos)
```

```resuelto
def como_se_escribe(coeficientes):
    trozos = []
    for i, c in enumerate(coeficientes):
        exp = len(coeficientes) - 1 - i
        if exp == 0:
            letra = ""
        elif exp == 1:
            letra = "x"
        else:
            letra = f"x^{exp}"
        if c == 1 and letra != "":
            trozos.append(letra)
        elif c != 0:
            trozos.append(f"{c}{letra}")
    return " + ".join(trozos)
```

Más líneas que multiplicar. Escribir las cosas para que las lea una persona suele costar más que calcularlas, y casi todo son casos especiales.

### Ahora sí, llevando

Escribe `multiplicar_llevando`, que recibe dos números como listas de cifras y devuelve las cifras del producto. Con `[9, 9]` y `[9, 9]` tiene que salir `[9, 8, 0, 1]`, porque 99 × 99 son 9801. No conviertas las listas en números: hazlo como en papel.

```problema
clase: Combinarlo
casos: multiplicar_llevando([1, 2], [1, 3]) = [1, 5, 6]; multiplicar_llevando([9, 9], [9, 9]) = [9, 8, 0, 1]; multiplicar_llevando([7], [8]) = [5, 6]; multiplicar_llevando([2, 5], [4]) = [1, 0, 0]; multiplicar_llevando([0], [5]) = [0]; multiplicar_llevando([1, 7], [1, 8]) = [3, 0, 6]
pista: Este código multiplica sin llevar, y `[1, 7]` por `[1, 8]` da `[1, 15, 56]`. En cada casilla solo cabe una cifra. ¿Por dónde se empieza a llevar?
pista: Por el final. En cada casilla se queda `c % 10`, y a la de la izquierda se le suma `c // 10`. Pon antes un 0 delante, por si la primera también se pasa, y quítalo al final si no ha hecho falta.
```

```empieza
def multiplicar_llevando(a, b):
    cifras = (Polinomio(a) * Polinomio(b)).coeficientes
    return cifras
```

```resuelto
def multiplicar_llevando(a, b):
    cifras = [0] + (Polinomio(a) * Polinomio(b)).coeficientes
    for i in range(len(cifras) - 1, 0, -1):
        cifras[i - 1] += cifras[i] // 10
        cifras[i] = cifras[i] % 10
    if cifras[0] == 0:
        cifras.pop(0)
    return cifras
```

Es la multiplicación del colegio, separada en dos partes: primero los productos, y después las llevadas. Así la hace también tu ordenador con los números que no caben en una sola pieza.

### Guardar cada producto en su sitio

Quien escribió esta versión calculó bien la casilla de cada producto, y puso el producto en ella. En los tres casos de abajo acierta.

```rompe
casos: Polinomio([5]) * Polinomio([1, 2]) = Polinomio([5, 10]); Polinomio([1, 4]) * Polinomio([1, 0]) = Polinomio([1, 4, 0]); Polinomio([2, 3]) * Polinomio([4]) = Polinomio([8, 12])
rompe: Polinomio([1, 2]) * Polinomio([1, 3])
pista: En los tres casos, a cada casilla llega como mucho un producto que no sea 0. ¿Y si llegan dos?
pista: Prueba con dos polinomios de dos coeficientes, sin ningún 0.
```

```rota
class Polinomio:
    def __init__(self, coeficientes):
        self.coeficientes = coeficientes

    def __call__(self, x):
        return evaluar(self.coeficientes, x)

    def __mul__(self, otro):
        largo = len(self.coeficientes) + len(otro.coeficientes) - 1
        total = [0] * largo
        for i, a in enumerate(self.coeficientes):
            for j, b in enumerate(otro.coeficientes):
                total[i + j] = a * b
        return Polinomio(total)

    def __repr__(self):
        return f"Polinomio({self.coeficientes})"
```

Falta un `+`. El segundo producto que llega a una casilla borra el primero, y de las dos tiras del huerto queda una.

Los tres casos tenían un número suelto o un 0. Son los más cómodos de calcular a mano, y por eso son los primeros que se le ocurren a cualquiera. Cuando algo **se junta** en el mismo sitio, prueba con dos que choquen.
