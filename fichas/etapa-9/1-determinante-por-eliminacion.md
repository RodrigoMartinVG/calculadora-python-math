# Determinante por eliminación
funcion: determinante_rapido
entradas: a = [[4, 2], [2, 3]]
columnas: i, p, a, total
resumen: Calcula el determinante de una tabla grande sin repetir cuentas: va haciendo ceros, y al final solo multiplica.
aprendes: a cambiar un problema por otro más fácil que da lo mismo, y a escribir pruebas que se ejecutan solas.
siguiente: Aquí has hecho ceros para calcular un número. En la próxima sigues haciendo ceros, hasta que la tabla dice a simple vista qué filas sobran.

## A mano

Un terreno tiene cuatro lados, paralelos dos a dos. Desde una esquina, un lado va 4 metros al este y 2 al norte. El otro, 2 al este y 3 al norte. **¿Cuántos metros cuadrados mide?**

Si un lado fuese recto al norte sería fácil: lo que mide ese lado, por lo que avanza el otro hacia el este. Así que vas a enderezar uno.

Piensa en una baraja. Si empujas las cartas de arriba, se inclina, pero ninguna carta cambia de tamaño: de lado ocupa lo mismo que antes. Con el terreno pasa igual. **Puedes deslizar un lado en la dirección del otro, y mide lo mismo.**

1. El segundo lado avanza 2 al este, y el primero, 4. Quítale la mitad del primero: (2, 3) − (2, 1) = (0, 2). Ya va recto al norte.
2. Ese lado mide 2, y el otro avanza 4 hacia el este. El terreno mide 4 × 2 = **8**.

Haz ahora lo que hacías en la etapa 6 con dos tickets: multiplica en cruz y resta. 4 × 3 − 2 × 2 = 8. Es el mismo número. **El determinante de dos lados es lo que mide el terreno que forman**, y por eso deslizar uno no lo cambia.

**Ahora tú.** Un lado va 3 al este y 1 al norte, y el otro, 6 y 4. ¿Cuántas veces hay que quitarle el primero al segundo? ¿Cuánto mide el terreno?

```respuesta
**Dos veces**: (6, 4) − 2 × (3, 1) = (0, 2). Ya va recto al norte y mide 2, y el otro avanza 3 hacia el este. El terreno mide 3 × 2 = **6**. En cruz sale lo mismo: 3 × 4 − 1 × 6 = 6.
```

```datos
4 * 3 - 2 * 2 = 8
determinante_rapido([[4, 2], [0, 2]]) = 8
determinante_rapido([[3, 1], [6, 4]]) = 6
```

## Predecir

La función recibe una fila por lado. Con tres filas ya no es un terreno, es una caja inclinada, y con más no se puede dibujar. Pero todo funciona igual: quitarle a una fila otra, las veces que sea, no cambia el resultado.

Con los ceros puestos debajo de la diagonal, basta con multiplicar lo que hay en ella.

```partes
4-5: Una copia con fracciones, y un 1 para ir multiplicando
7-9: Buscar una fila que sirva: que en esta columna no tenga un 0
10-11: Si no hay ninguna, da 0
12-14: Ponerla en su sitio
15: Multiplicar por el de la diagonal
16-18: Hacer ceros debajo
```

```predecir
pregunta: ¿Cuánto da `determinante_rapido([[2, 1], [6, 8]])`?
respuesta: 10
comprobar: da int(determinante_rapido([[2, 1], [6, 8]]))
si 16: Esa es la diagonal de ahora, 2 × 8. Antes hay que quitar el 6, y al hacerlo cambia el 8.
si 22: En cruz se resta, no se suma.
si 5: Ese es el segundo de la diagonal, después de hacer el cero. Falta multiplicarlo por el primero.
pista: ¿Cuántas veces hay que quitarle la primera fila a la segunda para que el 6 sea un 0? ¿En qué se queda el 8?
explicacion: Se quita 3 veces. El 8 se queda en 8 − 3 = 5, y la diagonal es 2 × 5.
```

```predecir
pregunta: ¿Y `determinante_rapido([[0, 3], [2, 5]])`?
respuesta: -6
comprobar: da int(determinante_rapido([[0, 3], [2, 5]]))
si 6: Casi. Las dos filas se cambian de sitio. ¿Qué hace la línea 14?
si 0: Hay un 0 en la diagonal, pero no se queda ahí. ¿Qué hace la línea 13?
pista: En la primera columna, la primera fila tiene un 0. No sirve para quitar nada, así que se cambia por la segunda.
explicacion: Al cambiarlas queda 2 y 3 en la diagonal, que son 6. Y cambiar dos filas de sitio da la vuelta al signo.
```

```repaso
pregunta: ¿Cuánto da `determinante_rapido({a})`?
comprobar: da int(determinante_rapido({a}))
con: [[1, 2], [3, 8]]; [[2, 3], [4, 9]]; [[3, 1], [6, 7]]; [[1, 4], [2, 11]]; [[4, 1], [8, 5]]; [[5, 2], [10, 9]]; [[2, 1], [8, 8]]
pista: Quítale la primera fila a la segunda las veces que haga falta para que empiece por 0. Después, multiplica la diagonal.
explicacion: Restarle a una fila otra no cambia el determinante. Con un 0 debajo de la diagonal, es multiplicar los que quedan en ella.
```

## Ejecutar

Arriba, la tabla: en azul, la fila que se usa para hacer ceros. Abajo, el terreno. La línea de puntos es como estaba al empezar.

```frases
4: Copia la tabla, con cada número hecho fracción. Va a dividir, y no quiere perder nada.
5: Empieza en 1, porque va a ir multiplicando.
6 si veces[6] > len(a): Ya no quedan columnas.
6: Le toca a la columna {veces[6] - 1}.
7: Mira primero la fila {i}, que es la que va en ese lugar.
8 si p == len(a): No quedan filas donde buscar.
8 si i == len(a[0]): Busca la columna {i}, y no la hay: cada fila tiene {len(a[0])} números.
8 si a[p][i] == 0: La fila {p} tiene ahí un 0. Con un 0 no se puede quitar nada: hay que buscar otra.
8: La fila {p} tiene ahí {a[p][i]}. Sirve.
9: Pasa a la fila siguiente.
10 si p == len(a): En esta columna solo hay ceros.
10: Ha encontrado una fila que sirve.
11: Entonces la diagonal tendrá un 0, y el resultado también es 0.
12 si p != i: No está en su sitio: es la {p}, y tiene que ser la {i}.
12: Ya está en su sitio.
13: Cambia las filas {i} y {p}.
14: Al cambiar dos filas, el signo se da la vuelta.
15: Multiplica por el de la diagonal: {total} × {a[i][i]} = {total * a[i][i]}.
16 si i == len(a) - 1: Es la última fila. Debajo no hay nada que quitar.
16 si (veces[16] - veces[15]) == len(a) - 1 - i: Debajo de la diagonal ya hay ceros.
16: En la fila {i + 1 + veces[16] - veces[15]} tiene que poner un 0.
17: ¿Cuántas veces hay que quitarle la fila {i}? {a[k][i]} entre {a[i][i]}: {a[k][i] / a[i][i]}.
18 si factor == 0: Ninguna. Se queda igual.
18 si factor == 1: A la fila {k} le quita la fila {i}, una vez.
18: A la fila {k} le quita {factor} veces la fila {i}.
19: Ya ha multiplicado toda la diagonal.
fin si inicio["a"] == [[4, 2], [2, 3]]: Devuelve {valor}. El terreno mide 8 metros cuadrados, igual que antes de deslizarlo.
fin si veces[11]: Devuelve {valor}. Los lados no encierran ningún terreno.
fin si len(a) != len(a[0]): Devuelve {valor}. Pero la tabla no es cuadrada: ha dejado fuera una columna, sin avisar.
fin si valor < 0: Devuelve {valor}. El tamaño es {-total}, y el signo solo dice en qué orden están los lados.
fin: Devuelve {valor}. Es lo que ha ido multiplicando por la diagonal.
```

```pregunta
17 si veces[17] == 1 and a[k][i] != 0 and abs(a[k][i]) != abs(a[i][i]): La fila {k} empieza por {a[k][i]}, y la {i}, por {a[i][i]}. ¿Cuántas veces hay que quitarle la {i} para que quede un 0?
opciones: {sorted({a[k][i] / a[i][i], a[i][i] / a[k][i], a[k][i] / 1, a[i][i] - a[k][i]})}
respuesta: {a[k][i] / a[i][i]}
comprobar: {factor}
acierto: Sí. {a[i][i]} × {buena} = {a[k][i]}, y al quitarlo no queda nada.
fallo si dicha == a[i][i] / a[k][i]: Eso es al revés: cuántas veces cabe la {k} en la {i}.
fallo: Prueba: {a[i][i]} × {dicha} no es {a[k][i]}, y quedaría algo.
```

## Entender

**Por qué da lo mismo.** Quitarle a un lado un trozo del otro es deslizarlo, y deslizar no cambia lo que mide. Se puede hacer todas las veces que quieras. Así que en lugar de calcular lo que mide un terreno torcido, se busca otro que mida igual y sea fácil. Es una idea que vas a usar en toda la etapa: **cambiar la pregunta por otra que tiene la misma respuesta**.

**Por qué al final se multiplica.** Con ceros debajo de la diagonal, en la primera columna solo queda el número de arriba. En la etapa 6 se tapaban la fila y la columna de cada número de la primera fila. Si aquí tapas las de cualquier otro, lo que queda tiene una columna de ceros, y no suma nada. Solo cuenta el primero, multiplicado por el determinante de una tabla igual con una fila menos. Y así hasta que no queda ninguna: se han multiplicado todos los de la diagonal.

**Por qué cambia el signo.** El signo dice en qué orden se recorren los lados. Si cambias uno por otro, das la vuelta al terreno en el sentido contrario. Mide lo mismo, pero el número sale con el otro signo.

**Cuánto se ahorra.** En la etapa 6, una tabla de 10 por 10 pedía más de seis millones de llamadas. Aquí, 45 veces se le quita a una fila otra. El primer programa volvía a empezar por cada camino. Este hace un cero y ya no lo toca más.

Los resultados son fracciones. Aquí las ves cortas, 8 y 1/2. En el laboratorio, Python las escribe `Fraction(8, 1)` y `Fraction(1, 2)`: es la misma fracción, escrita para que la puedas copiar.

```lineas
1: Trae las fracciones de Python, que son como las que hiciste en la etapa anterior.
3: Define la función. Recibe una tabla con tantas filas como columnas.
4: Hace una copia, con cada número convertido en fracción. La tuya no se toca.
5: Lo que se lleva multiplicado.
6: Por cada columna. En la diagonal, la columna `i` es también la fila `i`.
7: `p` es la fila que se va a usar para hacer ceros. Su número en esta columna se llama **pivote**.
8: Mientras queden filas y la que mira tenga ahí un 0…
9: …pasa a la siguiente.
10: ¿Se han acabado las filas?
11: La columna entera es de ceros. El determinante es 0.
12: ¿Estaba más abajo?
13: La sube a su sitio, y baja la otra.
14: Cambiar dos filas da la vuelta al signo.
15: Multiplica por el número de la diagonal, que ya no va a cambiar.
16: Por cada fila que queda debajo:
17: Cuántas veces hay que quitarle la fila de arriba para que su número sea 0: el suyo entre el pivote.
18: Se lo quita a la fila entera, número por número.
19: Entrega lo que ha multiplicado.
```

## Cambiar

¿Cuánto trabajo es una tabla de 10 por 10? Haz que lo cuente la propia función. Cada vez que a una fila se le quita otra, se hacen tantas multiplicaciones como números tiene la fila.

Escribe `multiplicaciones`, que recibe la tabla y devuelve cuántas hace en la línea 18. El determinante ya no hace falta.

```cambiar
funcion: multiplicaciones
pista: Pon una cuenta a 0 al principio, y súmale `len(a)` cada vez que cambia una fila. Mira bien cuántas veces aparece `return`: la función puede terminar por dos sitios.
casos: multiplicaciones([[4, 2], [2, 3]]) = 2; multiplicaciones([[2, 1, 1], [1, 3, 2], [1, 0, 4]]) = 9; multiplicaciones([[0, 1], [0, 2]]) = 0; multiplicaciones([[1, 2, 3], [2, 4, 6], [1, 1, 1]]) = 9; multiplicaciones([[7]]) = 0; multiplicaciones([[(i * i + 3 * j + i * j * j) % 5 + (i == j) for j in range(10)] for i in range(10)]) = 450
```

```inicio
from fractions import Fraction

def multiplicaciones(a):
    a = [[Fraction(x) for x in fila] for fila in a]
    total = 1
    for i in range(len(a)):
        p = i
        while p < len(a) and a[p][i] == 0:
            p += 1
        if p == len(a):
            return 0
        if p != i:
            a[i], a[p] = a[p], a[i]
            total = -total
        total *= a[i][i]
        for k in range(i + 1, len(a)):
            factor = a[k][i] / a[i][i]
            a[k] = [x - factor * y for x, y in zip(a[k], a[i], strict=True)]
    return total
```

```solucion
from fractions import Fraction

def multiplicaciones(a):
    a = [[Fraction(x) for x in fila] for fila in a]
    cuantas = 0
    for i in range(len(a)):
        p = i
        while p < len(a) and a[p][i] == 0:
            p += 1
        if p == len(a):
            return cuantas
        if p != i:
            a[i], a[p] = a[p], a[i]
        for k in range(i + 1, len(a)):
            factor = a[k][i] / a[i][i]
            a[k] = [x - factor * y for x, y in zip(a[k], a[i], strict=True)]
            cuantas += len(a)
    return cuantas
```

Una de 10 pide 450. Una de 20, que en la etapa 6 habría tardado más de cien mil años, pide 3800. Al doblar el tamaño, el trabajo se multiplica por ocho, más o menos. Eso se puede esperar.

## Llevar al límite

```limite
determinante_rapido([[(i * i + 3 * j + i * j * j) % 5 + (i == j) for j in range(12)] for i in range(12)]) = 2514 | Correcto. Es la tabla de 12 por 12 que no terminaba en la etapa 6.
determinante_rapido([[0, 1], [0, 5]]) = 0 | Correcto. Los dos lados van al norte: no encierran ningún terreno.
determinante_rapido([[1, 2], [3, 4], [5, 6]]) = IndexError | Avisa, aunque no explica nada. Son tres filas de dos números, y busca una tercera columna que no existe.
determinante_rapido([[0.1, 0.7], [0.3, 2.1]]) = 3/72057594037927936 | Falla. El segundo lado es tres veces el primero, y tendría que dar 0. Usa fracciones, y aun así se equivoca.
determinante_rapido([[1, 2, 3], [4, 5, 6]]) = -3 | Falla. Sobra una columna. No la mira, y devuelve lo que daría sin ella. Una tabla que no es cuadrada no tiene determinante.
```

```arreglo
caso: determinante_rapido([[0.1, 0.7], [0.3, 2.1]])
pista: Las cuentas son exactas. Entonces el error estaba antes de empezar. ¿Qué guarda Python cuando escribes 0.1?
idea: `Fraction(0.1)` es exacta, pero de un número que ya venía redondeado. Hay que leer lo que está escrito. `str(0.1)` es el texto `0.1`, y `Fraction` de ese texto es una décima justa.
prueba: determinante_de_lo_escrito([[0.1, 0.7], [0.3, 2.1]]) = 0; determinante_de_lo_escrito([[4, 2], [2, 3]]) = 8; determinante_de_lo_escrito([[0.5, 0.25], [1, 2]]) == 0.75 = True
cuesta: Se fía de lo que ve. Si un número salió de una cuenta y pone 0.30000000000000004, para ella es ese.
```

```arreglado
determinante_de_lo_escrito
```

```arreglo
caso: determinante_rapido([[1, 2, 3], [4, 5, 6]])
pista: En la etapa 6 ya hiciste esto con `determinante`. ¿Qué hay que mirar antes de empezar?
idea: Que cada fila mida lo mismo que la tabla entera. Si no, no hay respuesta que dar, y lo honrado es negarse.
prueba: determinante_rapido_comprobando([[1, 2, 3], [4, 5, 6]]) = ValueError; determinante_rapido_comprobando([[1, 2], [3, 4], [5, 6]]) = ValueError; determinante_rapido_comprobando([[4, 2], [2, 3]]) = 8
```

```arreglado
determinante_rapido_comprobando
```

**Ya sabes** convertir un problema difícil en otro fácil con la misma respuesta, y decir cuánto crece el trabajo.

**Hoy** nadie calcula un determinante grande de otra manera. Y esta forma de hacer ceros sirve para mucho más: con ella se calcula si un puente aguanta o cuánta corriente pasa por cada cable de un circuito. En esas cuentas hay tablas de millones de filas, casi todas de ceros.

## Variantes

Las dos hacen ceros. La primera no necesita fracciones, y la segunda no quiere ser exacta.

### Restar como Euclides

Con enteros no hace falta dividir. En la primera ficha de todas, `mcd` quitaba al número grande el pequeño las veces que cabía, los cambiaba de sitio y repetía, hasta que uno era 0. Con dos filas se puede hacer lo mismo.

```variante
funcion: determinante_con_euclides
tipo: Otra idea
mide: restas de filas = 18; restas de filas = 8
datos: [[4, 2], [2, 3]]; [[2, 1, 1], [1, 3, 2], [1, 0, 4]]; [[3, 1, 2], [5, 4, 1], [7, 2, 6]]
iguales: len(a) == len(a[0])
```

```predecir
pregunta: Con `[[48, 1], [18, 2]]`, ¿cuántas veces resta una fila de la otra?
respuesta: 3
comprobar: veces 8 determinante_con_euclides([[48, 1], [18, 2]])
si 1: Una sola vez es lo que hace la oficial, porque puede quitar 18/48 de fila.
si 2: Mira la primera columna: 48 y 18, después 18 y 12, después 12 y 6. ¿Ya hay un 0?
pista: Solo importa la primera columna, 48 y 18. ¿Cuántas vueltas daba `mcd(48, 18)`?
explicacion: Las mismas que `mcd(48, 18)`: 48 y 18, 18 y 12, 12 y 6. Al final queda un 6 arriba, que es su divisor común, y un 0 debajo.
```

Resta más veces, pero todos los números que salen son enteros. Con tablas pequeñas se lee muy bien, y no hay ni una fracción. Con grandes no conviene: sus números crecen todavía más que las fracciones. Con 20 filas llegan a tener miles de cifras.

### Con decimales, y eligiendo

Las fracciones van creciendo: con una tabla de 100 acaban teniendo cientos de cifras. Con decimales, todos los números ocupan lo mismo. A cambio, cada cuenta redondea un poco, y hay que evitar que ese poco crezca.

```variante
funcion: determinante_con_decimales
tipo: Para casos difíciles
mide: restas de filas = 18; restas de filas = 14
datos: [[4, 2], [2, 3]]; [[2, 1, 1], [1, 3, 2], [1, 0, 4]]; [[1, 5, 2], [2, 1, 3], [4, 2, 1]]
iguales: len(a) == len(a[0])
margen: 0.000001
```

```predecir
pregunta: Con `[[1, 5, 2], [2, 1, 3], [4, 2, 1]]`, ¿cuántas veces cambia dos filas de sitio?
respuesta: 2
comprobar: veces 9 determinante_con_decimales([[1, 5, 2], [2, 1, 3], [4, 2, 1]])
si 0: La oficial no cambiaría ninguna, porque no hay ceros. Pero esta no coge la primera que sirve.
si 1: La primera vez sube el 4. Mira después la segunda columna.
pista: En cada columna sube la fila que tenga el número más grande. En la primera, es el 4. Haz los ceros y mira la segunda.
explicacion: Sube el 4, y después, en la segunda columna, el 4,5, que es mayor que el 0 de la otra. La oficial habría cogido el 1.
```

**Por qué el más grande.** Se divide entre él. Si es muy pequeño, sale un factor enorme, y el redondeo de esa fila se multiplica por ese factor. Mira lo que pasa con un 0,0000000000000001 en la esquina:

```python
from algoritmos.variantes import determinante_con_decimales

tabla = [[1e-16, 1, 1], [1, 1, 2], [1, 2, 1]]

def sin_elegir(a):
    a = [list(fila) for fila in a]
    total = 1
    for i in range(3):
        total *= a[i][i]
        for k in range(i + 1, 3):
            factor = a[k][i] / a[i][i]
            a[k] = [x - factor * y for x, y in zip(a[k], a[i])]
    return total

sin_elegir(tabla), determinante_con_decimales(tabla)
```

```salida
(4.0, 1.9999999999999996)
```

El bueno es 2. Los dos programas hacen las mismas cuentas, y solo cambia por qué fila empiezan.

Tiene un límite: con unas doscientas filas, el resultado ya no cabe en un decimal, y sale `inf`.

### Cuál usar

| Si… | Usa |
|---|---|
| Tiene que ser exacto | `determinante_rapido` |
| La tabla es de 2 o de 3, y quieres verlo | `determinante`, la de la etapa 6 |
| Son pocos enteros, y no quieres fracciones | `determinante_con_euclides` |
| Son muchos enteros, y tiene que ser exacto | `determinante_condensando`, de la etapa 6 |
| No sabes si la tabla que llega es cuadrada | `determinante_rapido_comprobando`, el otro arreglo |
| Hay decimales escritos a mano | `determinante_de_lo_escrito`, el arreglo |
| Es grande, y basta con unas doce cifras | `determinante_con_decimales` |
| Es para un programa de verdad | `np.linalg.det`. Es lo que sigue, «En la práctica» |

## En la práctica

NumPy lo calcula con decimales, y SymPy, exacto.

### Lo que se usa

```python
import numpy as np
from sympy import Matrix

a = [[4, 2], [2, 3]]
print(np.linalg.det(a))
Matrix(a).det()
```

```salida
7.999999999999998
8
```

```python-nuevo
`np.linalg.det()`: El determinante de una matriz de NumPy, o de una lista de listas. Siempre con decimales.
`.det()`: El determinante de una matriz de SymPy, exacto.
```

### Qué hace distinto

`np.linalg.det` hace los mismos ceros que `determinante_con_decimales`, eligiendo en cada columna el número más grande. Las cuentas las hace un programa que se llama LAPACK, que lleva más de treinta años mejorándose. Trabaja por bloques, para que el procesador tenga siempre a mano los números que le tocan.

La diferencia está al final. No multiplica los de la diagonal: suma sus logaritmos, que son números mucho más pequeños, y después deshace el cambio. Así, si la tabla es grande, el número no se sale por el camino. Ahí se pierde la última cifra, y por eso da 7,999999999999998 y no 8.

### Cuánto se gana

```ventaja
pregunta: Con una tabla de 60 por 60, ¿cuánto más rápida será `np.linalg.det`?
una: float(determinante_rapido(a))
otra: float(np.linalg.det(a))
margen: 0.000001
crece: filas
con: 5, 20, 60
hasta: 100
importa: import random
importa: import numpy as np
prepara: random.seed(1)
prepara: a = [[random.randint(-9, 9) for _ in range(n)] for _ in range(n)]
da: 1000 a 20000
al crecer: se dispara
explicacion: Miles de veces. Una parte es por estar hecha en otro lenguaje. La otra, porque sus números no crecen: tus fracciones acaban teniendo más de ochenta cifras arriba y otras tantas abajo.
```

### Qué límites quita

```destinos
determinante_rapido([[1, 2], [3, 4], [5, 6]]) = IndexError → np.linalg.det([[1, 2], [3, 4], [5, 6]]) = LinAlgError | Sigue | También falla, pero dice por qué: la última matriz tiene que ser cuadrada.
determinante_rapido([[1, 2, 3], [4, 5, 6]]) = -3 → np.linalg.det([[1, 2, 3], [4, 5, 6]]) = LinAlgError | Avisa | Mira la tabla antes de empezar.
determinante_rapido([[0.1, 0.7], [0.3, 2.1]]) = 3/72057594037927936 → abs(float(np.linalg.det([[0.1, 0.7], [0.3, 2.1]]))) < 1e-15 = True | Sigue | Tampoco da 0. Con decimales no se puede preguntar si es 0: hay que preguntar si es casi 0.
round(float(np.linalg.det([[4, 2], [2, 3]])), 15) == 8 = False | Aparece | Con enteros, el tuyo da 8 justo. Este da 7.999999999999998.
```

### Una costumbre: pruebas que se ejecutan solas

En la primera ficha escribiste una prueba con `assert`. Un programa de verdad tiene cientos. Cada una va en su función, con un nombre que dice lo que comprueba, y otro trozo de código las ejecuta todas:

```python
def test_dos_por_dos():
    assert determinante_rapido([[4, 2], [2, 3]]) == 8

def test_dos_filas_iguales_dan_cero():
    assert determinante_rapido([[1, 2], [1, 2]]) == 0

def test_cambiar_dos_filas_da_la_vuelta_al_signo():
    a, b, c = [2, 1, 1], [1, 3, 2], [1, 0, 4]
    assert determinante_rapido([b, a, c]) == -determinante_rapido([a, b, c])

pruebas = [
    test_dos_por_dos,
    test_dos_filas_iguales_dan_cero,
    test_cambiar_dos_filas_da_la_vuelta_al_signo,
]
for prueba in pruebas:
    try:
        prueba()
        print("bien: ", prueba.__name__)
    except AssertionError:
        print("FALLA:", prueba.__name__)
```

```salida
bien:  test_dos_por_dos
bien:  test_dos_filas_iguales_dan_cero
bien:  test_cambiar_dos_filas_da_la_vuelta_al_signo
```

```python-nuevo
`prueba()`: Una función se puede guardar en una lista. Con los paréntesis detrás, se la llama.
`.__name__`: El nombre de una función, como texto.
```

Mientras trabajas, ejecutas las de lo que estás tocando. Antes de dar el cambio por bueno, todas: así, quien arregla una cosa se entera de si ha roto otra. Fíjate en que solo una dice un resultado. Las otras dos dicen **algo que tiene que pasar siempre**, y para eso no hay que saber cuánto da.

En los proyectos grandes no se escribe la lista a mano. Un programa como `pytest` busca las funciones que empiezan por `test_` y las ejecuta. La web que estás usando se comprueba así.

### Cuándo escribir la tuya

Para calcular uno, nunca: si basta con decimales, NumPy, y si tiene que ser exacto, SymPy. Pero lo que has aprendido no es a calcular un determinante. Es a hacer ceros, y las tres fichas que siguen son esto mismo con otro final.

## Resolver

Cuatro problemas, de menos a más, y al final una función con un fallo, para romperla. No hacen falta para seguir.

### Un terreno con más lados

Tienes las esquinas de un terreno, en orden, dando la vuelta. Cada una es una pareja: cuánto al este y cuánto al norte. Escribe `superficie`, que diga cuánto mide.

Cada lado forma un triángulo con el punto (0, 0), y mide la mitad de un determinante: el de sus dos esquinas. Unos triángulos salen con signo + y otros con −. Al sumarlos todos, lo que sobra se va.

```problema
clase: Usarlo
casos: superficie([[0, 0], [4, 0], [4, 3], [0, 3]]) = 12; superficie([[0, 0], [4, 2], [2, 3]]) = 4; superficie([[0, 0], [4, 0], [4, 2], [2, 2], [2, 5], [0, 5]]) = 14; superficie([[1, 1], [1, 4], [5, 1]]) = 6; superficie([[2, 0], [0, 2], [-2, 0], [0, -2]]) = 8
pista: Este código recorre los lados, y le faltan dos cosas. Un terreno se cierra: ¿está el lado que va de la última esquina a la primera?
pista: En Python, `esquinas[-1]` es la última. Si `i` empieza en 0, `esquinas[i - 1]` ya da la vuelta. Y si las esquinas van en el otro sentido sale negativo: `abs` lo arregla.
```

```empieza
def superficie(esquinas):
    total = 0
    for i in range(1, len(esquinas)):
        total += determinante_rapido([esquinas[i - 1], esquinas[i]])
    return total / 2
```

```resuelto
def superficie(esquinas):
    total = 0
    for i in range(len(esquinas)):
        total += determinante_rapido([esquinas[i - 1], esquinas[i]])
    return abs(total) / 2
```

Así se mide una finca con un mapa, y lo que hacen los programas de planos cuando marcas un contorno. Da igual que el terreno tenga entrantes, siempre que sus lados no se crucen.

### ¿Has tocado dentro?

La pantalla de un juego está hecha de triángulos. Cuando tocas un punto, hay que saber si está dentro de uno. Escribe `esta_dentro`, que recibe el punto y las tres esquinas, que no están en línea. El borde cuenta como dentro.

Si das la vuelta al triángulo, el punto te queda siempre al mismo lado cuando está dentro. Y de qué lado queda lo dice el signo de un determinante: el del lado que recorres y lo que hay desde la esquina hasta el punto.

```problema
clase: Usarlo
casos: esta_dentro([1, 1], [[0, 0], [6, 0], [0, 6]]) = True; esta_dentro([4, 4], [[0, 0], [6, 0], [0, 6]]) = False; esta_dentro([3, 3], [[0, 0], [6, 0], [0, 6]]) = True; esta_dentro([1, 1], [[0, 6], [6, 0], [0, 0]]) = True; esta_dentro([-1, 2], [[0, 6], [6, 0], [0, 0]]) = False; esta_dentro([7, 0], [[0, 0], [6, 0], [0, 6]]) = False; esta_dentro([3, 3], [[0, 6], [6, 0], [0, 0]]) = True; esta_dentro([1, 1], [[0, 0], [1, 0], [0, 1]]) = False; esta_dentro([1, 1], [[0, 0], [0, 1], [1, 0]]) = False; esta_dentro([1, 6], [[0, 0], [3, 0], [0, 7]]) = False
pista: `signos` tiene tres números. Este código solo acepta que ninguno sea negativo. ¿Qué pasa si las esquinas van en el otro sentido?
pista: Entonces los de dentro salen todos negativos. Vale que no haya ninguno negativo, **o** que no haya ninguno positivo.
```

```empieza
def esta_dentro(punto, triangulo):
    signos = []
    for i in range(3):
        a, b = triangulo[i - 1], triangulo[i]
        lado = [b[0] - a[0], b[1] - a[1]]
        hasta = [punto[0] - a[0], punto[1] - a[1]]
        signos.append(determinante_rapido([lado, hasta]))
    return min(signos) >= 0
```

```resuelto
def esta_dentro(punto, triangulo):
    signos = []
    for i in range(3):
        a, b = triangulo[i - 1], triangulo[i]
        lado = [b[0] - a[0], b[1] - a[1]]
        hasta = [punto[0] - a[0], punto[1] - a[1]]
        signos.append(determinante_rapido([lado, hasta]))
    return min(signos) >= 0 or max(signos) <= 0
```

Un 0 quiere decir que el punto está justo en la línea de ese lado. No hay que dividir nunca, y por eso funciona también con los lados que van rectos hacia arriba.

### El número que lo estropea

En una tabla, el último número no se lee bien. Se sabe que con ese número el determinante era 0, y que con ningún otro lo sería. Escribe `el_que_anula`, que recibe la tabla con cualquier cosa en esa esquina, y devuelve cuál era.

No pruebes números al azar. Cuando sube 1 el de la esquina, el determinante cambia siempre lo mismo. Con dos pruebas ya lo sabes todo.

```problema
clase: Darle la vuelta
casos: el_que_anula([[2, 1], [4, 0]]) = 2; el_que_anula([[1, 2, 3], [4, 5, 6], [7, 8, 0]]) = 9; el_que_anula([[2, 0], [1, 5]]) = 0; el_que_anula([[1, 1, 0], [0, 2, 1], [3, 1, 7]]) = -1; el_que_anula([[4, 1], [2, 3]]) == 0.5 = True
pista: `con_esquina(a, 0)` es lo que da con un 0 en la esquina, y `con_esquina(a, 1)`, con un 1. ¿Cuánto sube al pasar de 0 a 1?
pista: Empieza en lo que da con un 0, y por cada 1 que pones sube la diferencia entre los dos. ¿Cuántas veces tiene que subir eso para llegar a 0?
```

```empieza
def con_esquina(a, x):
    ultima = a[-1][:-1] + [x]
    return determinante_rapido(a[:-1] + [ultima])


def el_que_anula(a):
    return con_esquina(a, 0) + con_esquina(a, 1)
```

```resuelto
def con_esquina(a, x):
    ultima = a[-1][:-1] + [x]
    return determinante_rapido(a[:-1] + [ultima])


def el_que_anula(a):
    empieza = con_esquina(a, 0)
    sube = con_esquina(a, 1) - empieza
    return -empieza / sube
```

Es la recta que usaba Newton en la etapa 5, y aquí no hay que repetir nada: la función ya es una recta, así que acierta a la primera.

### El juego que no tiene solución

Hay un juego con quince fichas numeradas en una caja de dieciséis huecos. Se mueven sin sacarlas, hasta que quedan en orden y con el hueco al final. En 1880 medio mundo estaba enganchado a él. Había premios para quien ordenase uno que solo tenía cambiadas la 14 y la 15. Nadie los cobró, porque **no se puede**.

Cada movimiento cambia dos cosas de sitio, y si el hueco acaba donde empezó, el número de cambios es par. Un determinante sabe eso: cambia de signo con cada cambio.

Escribe `se_puede_ordenar`, que recibe las fichas en el orden en que están, con el hueco al final, y dice si tiene solución.

```problema
clase: Combinarlo
casos: se_puede_ordenar([1, 2, 3]) = True; se_puede_ordenar([2, 3, 1]) = True; se_puede_ordenar([2, 1, 3]) = False; se_puede_ordenar([1, 2, 3, 4, 5, 6, 8, 7]) = False; se_puede_ordenar([8, 7, 6, 5, 4, 3, 2, 1]) = True; se_puede_ordenar([1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 15, 14]) = False
pista: Haz una tabla con una fila por ficha, llena de ceros menos un 1 en la columna de su número. Con las fichas en orden, los unos quedan en la diagonal. ¿Cuánto vale su determinante?
pista: Vale 1. Cada vez que cambias dos fichas, cambias dos filas, y el signo se da la vuelta. Se puede si el determinante es 1, y no se puede si es −1.
```

```empieza
def se_puede_ordenar(fichas):
    tabla = []
    for ficha in fichas:
        fila = [0] * len(fichas)
        tabla.append(fila)
    return determinante_rapido(tabla) == 1
```

```resuelto
def se_puede_ordenar(fichas):
    tabla = []
    for ficha in fichas:
        fila = [0] * len(fichas)
        fila[ficha - 1] = 1
        tabla.append(fila)
    return determinante_rapido(tabla) == 1
```

De todas las maneras de desordenar las fichas, la mitad tiene solución y la otra mitad no. Si alguien las saca de la caja y las vuelve a meter sin mirar, hay las mismas posibilidades de que ya no se pueda acabar.

### Tres terrenos bien medidos

Quien escribió esta versión la probó con terrenos que había medido antes a mano, y los tres le salían bien. Son los casos de abajo.

```rompe
casos: determinante_rapido([[4, 2], [2, 3]]) = 8; determinante_rapido([[2, 1, 1], [1, 3, 2], [1, 0, 4]]) = 19; determinante_rapido([[0, 1], [0, 5]]) = 0
rompe: [[0, 3], [2, 5]]
vale: len(a) == len(a[0]) | La tabla tiene que tener tantas filas como columnas.
pista: Compárala con la buena, línea por línea. Falta una, y esa línea no se ejecuta en ninguno de los tres casos.
pista: Solo importa cuando hay que cambiar dos filas de sitio. ¿Qué tiene que haber en la primera fila para que eso pase?
```

```rota
from fractions import Fraction

def determinante_rapido(a):
    a = [[Fraction(x) for x in fila] for fila in a]
    total = 1
    for i in range(len(a)):
        p = i
        while p < len(a) and a[p][i] == 0:
            p += 1
        if p == len(a):
            return 0
        if p != i:
            a[i], a[p] = a[p], a[i]
        total *= a[i][i]
        for k in range(i + 1, len(a)):
            factor = a[k][i] / a[i][i]
            a[k] = [x - factor * y for x, y in zip(a[k], a[i], strict=True)]
    return total
```

Olvida dar la vuelta al signo. El tamaño sale bien, así que con un terreno nadie lo notaría. En el juego de las quince fichas, diría que todos tienen solución.

Una línea que solo se ejecuta a veces es donde mejor se esconde un fallo. Cuando pruebes un programa, busca un caso que pase por cada `if`.
