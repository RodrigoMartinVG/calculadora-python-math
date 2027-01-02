# Pivoteo parcial
funcion: resolver_estable
entradas: a = [[0.0001, 1], [1, 1]], b = [1, 2]
columnas: i, p, factor
ademas: [float(x) for x in resolver(a, b)]
resumen: Resuelve un sistema de ecuaciones con decimales sin que el redondeo se lo coma.
aprendes: a saber cuándo un decimal te va a engañar, y a ordenar las cuentas para que no pase.
siguiente: Aquí había una respuesta exacta, y se trataba de no estropearla. Con medidas de verdad no la hay: lo más que se puede es acercarse. Lo más cerca es siempre una sombra, y en la próxima se aprende a medirlas.

## A mano

Tienes una calculadora barata, que solo guarda **tres cifras**. Si algo da 9998, apunta 10 000. Y hay que encontrar dos números:

- La diezmilésima parte del primero, más el segundo, da 1.
- Los dos juntos suman 2.

Se ve sin calcular nada: el segundo es casi 1, y el primero, también. Ahora hazlo con la calculadora, como en la etapa 9. Una fila por condición, y el total al final:

| x | y | Total |
|---|---|---|
| 0,0001 | 1 | 1 |
| 1 | 1 | 2 |

Para quitar la x de la segunda, se le resta la primera 10 000 veces:

1. La y: 1 − 10 000 = −9999. Se apunta **−10 000**.
2. El total: 2 − 10 000 = −9998. Se apunta **−10 000**.
3. La y vale −10 000 entre −10 000, que es 1. Bien.
4. En la primera fila, 0,0001x = 1 − 1. Así que x vale **0**.

¿Cero? Tenía que ser casi 1. Ahora lo mismo, con las filas **en el otro orden**. A la de abajo se le resta la de arriba 0,0001 veces:

1. La y: 1 − 0,0001 = 0,9999. Se apunta **1**.
2. El total: 1 − 0,0002 = 0,9998. Se apunta **1**.
3. La y vale 1, y la x, 2 − 1 = **1**.

Los mismos números, la misma calculadora y las mismas cuentas. Solo ha cambiado cuál iba primero.

**Ahora tú.** La diezmilésima parte de un número más otro da 3, y los dos juntos suman 5. Hazlo de las dos maneras, con tres cifras. Una dice que el primero es 2. ¿Y la otra?

```respuesta
La otra dice que es **0**. Con la pequeña arriba, al segundo total le restas 30 000, y 5 − 30 000 se apunta como −30 000: el 5 se ha perdido. Sale y = 3, y de ahí, x = 0. Con las filas al revés también sale y = 3, pero x = 5 − 3 = **2**.
```

```datos
float(f"{1 - 10000:.2e}") == float(f"{2 - 10000:.2e}") == -10000 = True
float(f"{1 - 0.0001:.2e}") == float(f"{1 - 0.0002:.2e}") == 1 = True
float(f"{5 - 30000:.2e}") == -30000 = True
[round(x, 3) for x in resolver_estable([[0.0001, 1], [1, 1]], [1, 2])] == [1.0, 1.0] = True
[round(x, 3) for x in resolver_estable([[0.0001, 1], [1, 1]], [3, 5])] == [2.0, 3.0] = True
```

## Predecir

Es la eliminación de la etapa 9, con decimales en lugar de fracciones y una línea más: antes de hacer los ceros de una columna, elige **qué fila va a hacerlos**. Ese número que se queda arriba es el **pivote**, y por eso se llama pivoteo.

```partes
2: Los totales, como una columna más, y todo con decimales
5-6: La fila con el número más grande, arriba
7-9: Ceros por debajo
10: La respuesta, todavía en blanco
11-13: De la última fila hacia arriba, un número cada vez
```

```predecir
pregunta: En la primera columna hay 3, −8 y 5, de arriba abajo. ¿Qué fila se pone la primera? La de arriba es la 0.
respuesta: 1
comprobar: tras 1 p resolver_estable([[3, 1, 1], [-8, 1, 2], [5, 2, 1]], [5, -5, 8])
si 2: El 5 es el mayor con signo. Pero lo que importa es entre cuánto se divide, y 8 es más que 5, con el signo que sea.
si 0: Esa se usaría si no se eligiera. Aquí se busca la que tenga el número más grande.
pista: Mira `abs`, en la línea 5.
explicacion: −8 es el que está más lejos del 0. El signo da igual.
```

```predecir
pregunta: Con 10 ecuaciones y 10 números, ¿cuántas veces se le resta una fila a otra?
respuesta: 45
comprobar: veces 9 resolver_estable([[1 if i != j else 20 for j in range(10)] for i in range(10)], [1] * 10)
si 90: Eso sería limpiar también las de arriba. Aquí solo se limpian las de debajo.
si 100: Cada fila se limpia con las de encima, y no consigo misma ni con las de debajo.
si 55: Casi: la última fila no tiene ninguna debajo.
pista: La primera fila limpia 9. La segunda, 8. ¿Y la última?
explicacion: 9 + 8 + 7 + … + 1. Es la mitad de lo que hacía falta en la etapa 9.
```

```repaso
pregunta: Las filas son {a} y los totales, {b}. ¿Cuánto vale el primer número?
comprobar: da round(resolver_estable({a}, {b})[0])
con: [[1, 1], [1, -1]], [10, 4]; [[2, 1], [1, 1]], [11, 8]; [[1, 2], [1, 1]], [11, 6]; [[3, 1], [1, 1]], [22, 8]; [[1, 1], [2, 1]], [9, 14]; [[1, 3], [1, 1]], [14, 10]; [[4, 1], [1, 1]], [41, 11]
pista: Resta una fila de la otra: uno de los dos números desaparece.
explicacion: Da igual cuál vaya primero si se hace con números exactos. El orden solo importa cuando se redondea.
```

## Ejecutar

Arriba, la tabla. Debajo, el mismo sistema en una calculadora barata, hecho de las dos maneras. Muévela: ¿con cuántas cifras empieza a salir bien sin cambiar las filas?

```frases
2: Junta cada fila con su total, y lo pasa todo a decimales.
3: Cada fila tiene ya su total al final. ¿Cuántas hay?
4 si veces[4] > n: Ya no quedan columnas.
4 si veces[4] == 1: Hay {n} filas. Se empieza por la primera columna.
4: Columna {i} terminada. A por la siguiente.
5: De la fila {i} hacia abajo, ¿cuál tiene el número más grande en la columna {i}?
6 si p == i: La mayor ya está en su sitio: es la {p}. Se queda donde está.
6: La fila {p} tiene el mayor, {round(a[p][i], 4)}. Cambia de sitio con la {i}.
7 si i == n - 1: Debajo de la última no hay ninguna que limpiar.
7 si veces[7] == 1 or k == n - 1 and a[i + 1][i] != 0: La fila {i} va a hacer ceros por debajo.
7: ¿Queda alguna fila por limpiar debajo de la {i}?
8: La fila {k} empieza por {round(a[k][i], 4)}. ¿Cuántas veces cabe ahí el pivote, {round(a[i][i], 4)}?
9: {round(factor, 6)} veces. Se le quitan a la fila {k}, y donde estaba ese número queda un 0.
10: Debajo de la escalera solo hay ceros. Falta leer la respuesta.
11 si veces[11] == 1: Se empieza por la última fila, que solo tiene un número.
11 si veces[11] > n: Ya están todos.
11: Con ese ya se puede saber el de la fila de arriba.
12: En la fila {i}, al total se le quita lo que ponen los que ya se saben.
13: Quedan {round(falta, 6)}. Entre {round(a[i][i], 6)}, sale el número {i}.
14: La respuesta está completa.
fin: Devuelve {valor}. Son los números que cumplen las {len(valor)} condiciones, con el redondeo en la última cifra.
```

```pregunta
5 si len({abs(a[k][i]) for k in range(i, n)}) == n - i > 1: ¿Qué fila tiene que ir la primera para hacer los ceros de la columna {i}?
opciones: {range(i, n)}
respuesta: {max(range(i, n), key=lambda k: abs(a[k][i]))}
comprobar: {p}
acierto: La {dicha}. Al dividir entre {round(a[int(dicha)][i], 4)}, a las demás se les quita menos de una vez, y nada se dispara.
fallo: Con la {dicha} habría que dividir entre {round(a[int(dicha)][i], 4)}, y a alguna habría que quitársela más de una vez. La {buena} tiene el número más grande.
```

## Entender

**Por qué un número pequeño lo estropea todo.** Dividir entre 0,0001 es multiplicar por 10 000. Al sumar esa fila enorme a otra normal, lo de la otra ya no cabe en las cifras que se guardan. En la segunda fila había un 2, y desapareció: con un 2 o con un 1, se apuntaba lo mismo. Es como pesar una carta encima de un camión.

**Por qué se arregla con la mayor arriba.** Si se divide entre el número más grande de la columna, el resultado nunca pasa de 1. A cada fila se le suma o se le quita, como mucho, otra entera una vez. Los números pueden crecer un poco, pero no diez mil veces, y lo que había no se borra.

**En la etapa 9 no hacía falta.** Allí había fracciones, que no redondean: bastaba con que el pivote no fuera 0. Son exactas y lentísimas. Con decimales se gana velocidad, y hay que tener este cuidado.

**Python también tiene una calculadora así.** Guarda unas 16 cifras en lugar de 3, y le pasa lo mismo un poco más lejos: `1e16 + 1 == 1e16` es `True`.

**De dónde sale.** En 1943, antes de los primeros ordenadores, se publicó que con un sistema grande los redondeos se irían multiplicando y no quedaría ni una cifra buena. Entre 1947 y 1961, John von Neumann, Alan Turing y James Wilkinson estudiaron qué pasaba de verdad. Con la mayor arriba, casi nunca ocurre.

```lineas
1: Recibe las filas y la lista de totales.
2: Una copia de la tabla con cada total detrás de su fila. `float` convierte los enteros en decimales.
3: Cuántas filas hay, que es también cuántos números se buscan.
4: Una vuelta por columna.
5: De la fila `i` hacia abajo, la que tiene en esa columna el número más lejos del 0.
6: La cambia de sitio con la fila `i`. Si ya era ella, no pasa nada.
7: Recorre las filas que están por debajo.
8: Cuántas veces hay que quitarle la fila `i`. Nunca más de una.
9: Se la quita, número a número. El total va con los demás.
10: La respuesta, con ceros donde todavía no se sabe.
11: De la última fila a la primera.
12: Al total se le quita lo que ponen los números que ya se saben. Los que no, todavía valen 0 y no molestan.
13: Lo que falta lo pone un solo número.
14: La lista, en el orden de las columnas.
```

```datos
1e16 + 1 == 1e16 = True
```

## Cambiar

Con decimales no hay que fiarse: hay que comprobar. Cambia `resolver_y_comprobar` para que devuelva dos cosas: la respuesta y **cuánto falla al ponerla en su sitio**. En cada fila se multiplica, se suma y se compara con su total. De todas las diferencias, la mayor, sin signo.

```cambiar
funcion: resolver_y_comprobar
pista: Lo que da una fila con la respuesta es `producto_escalar(fila, solucion)`. Y cada fila va con su total: `zip(a, b)`.
casos: resolver_y_comprobar([[2, 1], [1, 3]], [7, 11]) = ([2.0, 3.0], 0.0); resolver_y_comprobar([[1, 1e20], [1, 1]], [1e20, 2]) = ([0.0, 1.0], 1.0); resolver_y_comprobar([[1, 1e20], [1, 1]], [1e20, -3]) = ([0.0, 1.0], 4.0); resolver_y_comprobar([[1, 1e20, 0], [1, 1, 0], [1, 0, 1]], [1e20, 2, 5]) = ([0.0, 1.0, 0.0], 5.0); resolver_y_comprobar([[1, 1e20], [1, 3]], [1e20, 1]) = ([0.0, 1.0], 2.0); resolver_y_comprobar([[100000001, 99999999], [99999999, 99999997]], [200000000, 199999996]) = ([0.6666666733333333, 1.3333333333333333], 0.0)
```

```inicio
def resolver_y_comprobar(a, b):
    solucion = resolver_estable(a, b)
    return solucion, 0.0
```

```solucion
def resolver_y_comprobar(a, b):
    solucion = resolver_estable(a, b)
    fallos = [abs(producto_escalar(f, solucion) - y) for f, y in zip(a, b, strict=True)]
    return solucion, max(fallos)
```

Mira los dos últimos casos. En el penúltimo, la comprobación caza el error. En el último no falla nada, y la respuesta buena era 1 y 1: 0,67 y 1,33 también cumplen las dos condiciones, hasta la última cifra que Python guarda. **Que cuadre no quiere decir que esté bien.** Ahí abajo se ve por qué.

## Llevar al límite

```limite
resolver_estable([[1e-20, 1], [1, 1]], [1, 2]) = [1.0, 1.0] | Correcto. Es el sistema de la calculadora, diez mil billones de veces más difícil, y ni se nota.
resolver_estable([[1, 2], [2, 4]], [3, 6]) = ZeroDivisionError | Correcto. La segunda condición es la primera, dos veces. Hay infinitas respuestas, y se niega a dar una.
resolver_estable([[1, 1e20], [1, 1]], [1e20, 2]) = [0.0, 1.0] | Falla. Es el primer caso, con la primera fila multiplicada por 1e20. Ahora los dos números de la columna son 1, y no sabe cuál es el pequeño.
resolver_estable([[100000001, 99999999], [99999999, 99999997]], [200000000, 199999996]) = [0.6666666733333333, 1.3333333333333333] | Falla. Son 1 y 1. Las dos condiciones dicen casi lo mismo, y lo poco que las distingue está en la última cifra.
```

```arreglo
caso: resolver_estable([[1, 1e20], [1, 1]], [1e20, 2])
pista: Un 1 al lado de un 1e20 es poquísimo. Un 1 al lado de otro 1, no. ¿Con qué hay que comparar cada número?
idea: Con los de su propia fila. Antes de empezar, se divide cada fila entre su número más grande: así todas quedan en la misma escala, y entonces sí se puede elegir la mayor.
prueba: resolver_con_escala([[1, 1e20], [1, 1]], [1e20, 2]) = [1.0, 1.0]; resolver_con_escala([[2, 1], [1, 3]], [7, 11]) = [2.0, 3.0]
cuesta: Una pasada más por la tabla. Casi nunca hace falta si todo está en las mismas unidades: milímetros con milímetros.
```

```arreglado
resolver_con_escala
```

```arreglo
caso: resolver_estable([[100000001, 99999999], [99999999, 99999997]], [200000000, 199999996])
pista: La respuesta no es buena, pero está cerca. ¿Y si se mira cuánto falta para llegar a los totales, y se vuelve a resolver solo eso?
idea: Repasar. Lo que falta se calcula **con fracciones**, que no redondean, y es otro sistema con la misma tabla. Su respuesta es la corrección. Cada repaso deja menos error.
prueba: resolver_repasando([[100000001, 99999999], [99999999, 99999997]], [200000000, 199999996]) = [1.0, 1.0]; resolver_repasando([[100000001, 99999999], [99999999, 99999997]], [200000000.0, 199999996.0]) = [1.0, 1.0]; resolver_repasando([[2, 1], [1, 3]], [7, 11]) = [2.0, 3.0]
cuesta: Entre decenas y cientos de veces más tiempo: resuelve veintiuna veces, y cuenta con fracciones. Y arregla el redondeo, nada más. Si un total estaba mal medido, lo resuelve perfectamente mal.
```

```arreglado
resolver_repasando
```

Ese último caso se entiende con un dibujo. Dos condiciones son dos rectas, y la respuesta, el punto donde se cruzan. Júntalas, y mira hasta dónde se va el cruce cuando un total está un pelo mal:

```dibujo
rectas
```

Si son casi la misma recta, se cruzan… más o menos por ahí. Eso no lo arregla ningún algoritmo: la pregunta ya venía así.

**Ya sabes** que el orden de unas cuentas puede decidir si la respuesta vale algo, y que hay sistemas en los que no hay que fiarse ni de una respuesta que cuadra.

**Hoy** elegir la fila mayor es lo que hacen MATLAB, NumPy y R cuando les pides que resuelvan un sistema.

## Variantes

Las dos hacen la misma eliminación. Una se ahorra una línea que no se puede ahorrar, y la otra hace trabajo que no hace falta.

### Sin cambiar las filas

Lo primero que se le ocurre a cualquiera: usar cada fila según viene. Con números como los de un libro de texto, va bien.

```variante
funcion: resolver_sin_cambiar
tipo: Punto de partida
mide: filas restadas = 9; filas restadas = 7
datos: [[2, 1], [1, 3]], [7, 11]; [[5, 1, 1], [1, 4, 1], [1, 1, 3]], [7, 6, 5]
iguales: len(b) == len(a) == len(a[0]) and all(determinante_rapido([f[:k] for f in a[:k]]) != 0 for k in range(1, len(a) + 1))
```

```predecir
pregunta: El primer caso de «Llevar al límite» era `[[1e-20, 1], [1, 1]]`, con totales 1 y 2. Son casi 1 y 1. ¿Cuánto vale el primero con esta?
respuesta: 0
comprobar: da resolver_sin_cambiar([[1e-20, 1], [1, 1]], [1, 2])[0]
si 1: Ese es el de la oficial. Aquí se divide entre 1e-20.
pista: Haz las cuentas de «A mano», con las filas como están. Python guarda 16 cifras, y aquí hay veinte ceros.
explicacion: 2 − 1e20 y 1 − 1e20 se apuntan igual, así que el segundo sale 1. Y entonces para el primero no queda nada.
```

Restan las mismas filas: elegir bien no cuesta casi nada. Y una cosa de los decimales: el número peligroso no es el 0. Con un 0 arriba, esta se para con un error y te enteras. Con un casi 0, contesta.

### Ceros arriba y abajo

La de la etapa 9 dejaba cada fila con un solo número, y la respuesta ya puesta en la última columna. También se puede hacer con decimales.

```variante
funcion: resolver_limpiando_todo
tipo: Escrita de otra forma
mide: filas restadas = 9; filas restadas = 10
datos: [[2, 1], [1, 3]], [7, 11]; [[5, 1, 1], [1, 4, 1], [1, 1, 3]], [7, 6, 5]; [[9, 1, 1, 1, 1], [1, 9, 1, 1, 1], [1, 1, 9, 1, 1], [1, 1, 1, 9, 1], [1, 1, 1, 1, 9]], [13, 13, 13, 13, 13]
iguales: len(b) == len(a) == len(a[0]) == escalonar(a)[1]
```

```predecir
pregunta: La oficial, con 10 ecuaciones, resta filas 45 veces. ¿Cuántas resta esta?
respuesta: 90
comprobar: veces 10 resolver_limpiando_todo([[1 if i != j else 20 for j in range(10)] for i in range(10)], [1] * 10)
si 100: Una fila no se limpia a sí misma.
si 45: Esas son las de debajo. ¿Y las de arriba?
pista: Cada fila limpia a todas las demás, estén donde estén.
explicacion: Diez filas, y cada una limpia las otras nueve. El doble.
```

Se lee mejor y no hay que ir hacia atrás, pero resta el doble. Ir de abajo arriba sale casi gratis porque, en cada fila, solo queda un número por saber.

### Cuál usar

| Si… | Usa |
|---|---|
| Son decimales, y los quieres ya | `resolver_estable` |
| Cada fila está en unas unidades distintas | `resolver_con_escala`, un arreglo de «Llevar al límite» |
| Dos condiciones son casi la misma | `resolver_repasando`, el otro, y mira de dónde salen los datos |
| Quieres fracciones exactas, y es pequeño | `resolver`, de la etapa 9 |
| Quieres leerlo de arriba abajo | `resolver_limpiando_todo` |
| Nunca | `resolver_sin_cambiar` |
| Es para un programa de verdad | `np.linalg.solve`. Es lo que sigue, «En la práctica» |

## En la práctica

### Lo que se usa

`np.linalg.solve`, que ya conoces. Lo nuevo es lo que hay que preguntar antes de fiarse: `np.linalg.cond` dice **por cuánto se puede multiplicar un error** en esa tabla.

```python
import numpy as np

tranquila = [[2, 1], [1, 3]]
nerviosa = [[1000, 999], [999, 998]]
for a in [tranquila, nerviosa]:
    print(f"{np.linalg.cond(a):.1f}", np.linalg.solve(a, [3, 2.99]).round(2))
```

```salida
2.6 [1.2 0.6]
3992006.0 [-6.99  7.  ]
```

```python-nuevo
`np.linalg.cond()`: El número de condición de una tabla. Con 1, los errores se quedan como estaban. Con un millón, se pueden hacer un millón de veces más grandes: seis cifras menos.
```

Y cuando los totales van llegando de uno en uno, con la misma tabla, `scipy` guarda los ceros ya hechos:

```python
from scipy.linalg import lu_factor, lu_solve

guardado = lu_factor([[2, 1], [1, 3]])
for totales in [[7, 11], [4, 7], [3, 4]]:
    print(lu_solve(guardado, totales))
```

```salida
[2. 3.]
[1. 2.]
[1. 1.]
```

```python-nuevo
`from scipy.linalg import lu_factor, lu_solve`: La eliminación, partida en dos. `lu_factor` recibe la tabla y hace los ceros. `lu_solve` recibe lo que dio la otra y unos totales, y contesta.
```

### Qué hace distinto

Nada: es el mismo algoritmo, con la mayor arriba. Lo que cambia es que trabaja por bloques de números que están juntos en la memoria, y usa a la vez varias partes del procesador. El algoritmo está en las librerías desde los años 70, con LINPACK. Lo de los bloques llegó en los 90 con LAPACK, que es lo que NumPy lleva dentro.

### Cuánto se gana

```ventaja
pregunta: Con 100 ecuaciones y 100 números, ¿cuánto más rápida será `np.linalg.solve`?
una: [round(x, 6) for x in resolver_estable(a, b)]
otra: [round(x, 6) for x in np.linalg.solve(a, b).tolist()]
margen: 0.00001
crece: ecuaciones
con: 3, 10, 30, 100
hasta: 200
importa: import random
importa: import numpy as np
prepara: random.seed(1)
prepara: a = [[random.uniform(-1, 1) + (n if i == j else 0) for j in range(n)] for i in range(n)]
prepara: b = [random.uniform(-9, 9) for _ in range(n)]
da: 10 a 2000
al crecer: se dispara
explicacion: Con tres ecuaciones no compensa. Con el doble de ecuaciones hay ocho veces más cuentas, y cada una le sale a NumPy mucho más barata.
```

### Qué límites quita

```destinos
resolver_estable([[1, 1e20], [1, 1]], [1e20, 2]) = [0.0, 1.0] → np.linalg.solve([[1, 1e20], [1, 1]], [1e20, 2]).tolist() = [0.0, 1.0] | Sigue | Tampoco mira la escala. Las unidades las cuidas tú.
resolver_estable([[100000001, 99999999], [99999999, 99999997]], [200000000, 199999996]) = [0.6666666733333333, 1.3333333333333333] → float(np.linalg.cond([[100000001, 99999999], [99999999, 99999997]])) > 1e15 = True | Sigue | `solve` también se equivoca, y no dice nada. Pero ahora se puede preguntar antes: más de 1e15 quiere decir que se pueden perder 15 de las 16 cifras.
```

### Una costumbre: mover un poco los datos y ver cuánto se mueve la respuesta

Un total medido nunca es exacto. Si cambiarlo una centésima cambia la respuesta otra centésima, no pasa nada. Si la cambia en diez, la respuesta no vale, aunque esté perfectamente calculada. Se ve probando:

```python
for a in [[[2, 1], [1, 3]], [[1000, 999], [999, 998]]]:
    for movido in [-0.01, 0, 0.01]:
        x, y = resolver_estable(a, [3, 3 + movido])
        print(f"{movido:5}  {x:8.2f} {y:8.2f}")
```

```salida
-0.01      1.20     0.60
    0      1.20     0.60
 0.01      1.20     0.60
-0.01     -6.99     7.00
    0      3.00    -3.00
 0.01     12.99   -13.00
```

Las tres primeras respuestas son la misma. Las otras tres, no. Y no hace falta saber nada de matrices para hacerlo: vale para cualquier programa que reciba medidas. Se ejecuta tres veces, con los datos un poco movidos, y se mira.

### Cuándo escribir la tuya

Nunca, salvo para entenderla. Lo que sí te toca a ti es todo lo de alrededor: que las unidades sean parecidas, que dos condiciones no digan lo mismo y mirar `cond` antes de creerte el resultado.

## Resolver

Cuatro problemas, de menos a más, y al final una función con un fallo, para romperla. No hacen falta para seguir.

### Qué hay de comer

Quieres que una comida tenga unas cantidades justas de proteínas, grasa e hidratos. De cada alimento sabes cuánto lleva **en 100 gramos**. Escribe `gramos_de_cada`, que recibe una lista con una fila por alimento y la lista de lo que quieres, y devuelve cuántos gramos poner de cada uno.

```problema
clase: Usarlo
casos: [round(g, 1) for g in gramos_de_cada([[23, 2, 0], [7, 1, 79], [0, 100, 0]], [40, 20, 60])] = [150.8, 75.9, 16.2]; [round(g, 1) for g in gramos_de_cada([[10, 0], [0, 20]], [20, 10])] = [200.0, 50.0]; [round(g, 1) for g in gramos_de_cada([[0, 20], [10, 5]], [10, 20])] = [75.0, 100.0]; [round(g, 1) for g in gramos_de_cada([[20, 5], [10, 25]], [50, 35])] = [200.0, 100.0]
pista: Este código hace como si cada fila fuera una condición. ¿Qué es aquí una condición? «Las proteínas de todos suman 40».
pista: Cada condición junta un número de cada alimento: es una columna. `transpuesta` las pone en filas. Y lo que sale son raciones de 100 gramos.
```

```empieza
def gramos_de_cada(alimentos, quiero):
    return resolver_estable(alimentos, quiero)
```

```resuelto
def gramos_de_cada(alimentos, quiero):
    raciones = resolver_estable(transpuesta(alimentos), quiero)
    return [100 * racion for racion in raciones]
```

El primer caso es pollo, arroz y aceite. Con más alimentos que condiciones habría muchas maneras, y se podría pedir la más barata. Con menos, normalmente ninguna. Y a veces sale un número negativo: no existe esa comida.

### La curva que pasa por todos

`evaluar` recibe los números de un polinomio y dice por dónde pasa. Ahora al revés. Escribe `curva_por`, que recibe una lista de puntos y devuelve los números del polinomio que pasa por todos, **empezando por el que va suelto**: al revés que en `evaluar`. Con dos puntos es una recta; con tres, una parábola.

```problema
clase: Darle la vuelta
casos: [round(c, 6) for c in curva_por([(0, 1), (1, 3), (2, 7)])] = [1, 1, 1]; [round(c, 6) for c in curva_por([(1, 2), (3, 4)])] = [1, 1]; [round(c, 6) for c in curva_por([(-1, 0), (0, -1), (1, 0), (2, 9)])] = [-1, -1, 1, 1]; [round(c, 6) for c in curva_por([(5, 8)])] = [8]; [round(c, 6) for c in curva_por([(2, 11), (3, 21), (4, 35)])] = [3, 0, 2]
pista: Este código solo acierta con un punto. Pasar por (2, 7) quiere decir que `c0 + c1 * 2 + c2 * 4` es 7. ¿Eso qué es?
pista: Una condición por punto. Su fila son las potencias de la `x`: `x**0`, `x**1`, `x**2`… Tantas como puntos.
```

```empieza
def curva_por(puntos):
    x, y = puntos[0]
    return [y] + [0] * (len(puntos) - 1)
```

```resuelto
def curva_por(puntos):
    filas = [[x**j for j in range(len(puntos))] for x, _ in puntos]
    return resolver_estable(filas, [y for _, y in puntos])
```

Lo que se busca no son las `x`, sino los números que las multiplican. Por eso una parábola sale de un sistema de rectas. Con muchos puntos la tabla se vuelve muy nerviosa: hay un 1 al lado de un 10 elevado a 15. Y la curva, para pasar por todos, da unos bandazos enormes entre uno y otro. En la próxima ficha y en la siguiente se aprende a no querer pasar por todos.

### Cuánto tiembla la respuesta

Los totales son medidas, y cada uno puede estar mal en `mueve`. Escribe `cuanto_tiembla`, que mueve **un total cada vez**, hacia arriba, y devuelve lo máximo que se ha movido alguno de los números de la respuesta.

```problema
clase: Darle la vuelta
casos: round(cuanto_tiembla([[2, 1], [1, 3]], [7, 11], 0.01), 6) = 0.006; round(cuanto_tiembla([[1, 1], [1, 1.01]], [2, 2.01], 0.01), 6) = 1.01; round(cuanto_tiembla([[1, 0], [0, 1]], [3, 4], 0.25), 6) = 0.25; round(cuanto_tiembla([[1000, 999], [999, 998]], [1999, 1997], 0.01), 4) = 10.0; round(cuanto_tiembla([[2, 0], [0, -4]], [1, 1], 1), 6) = 0.5
pista: Este código cree que la respuesta se mueve lo mismo que los datos. Resuelve una vez con los totales buenos y otra por cada total movido.
pista: Para mover solo el total `i`: `b[:i] + [b[i] + mueve] + b[i + 1:]`. Compara cada número con el de la respuesta buena, sin signo, y guarda la mayor diferencia.
```

```empieza
def cuanto_tiembla(a, b, mueve):
    return mueve
```

```resuelto
def cuanto_tiembla(a, b, mueve):
    buena = resolver_estable(a, b)
    peor = 0
    for i in range(len(b)):
        otra = resolver_estable(a, b[:i] + [b[i] + mueve] + b[i + 1 :])
        for x, y in zip(buena, otra, strict=True):
            peor = max(peor, abs(x - y))
    return peor
```

En el cuarto caso, una centésima de más en un total mueve la respuesta **diez** unidades: mil veces más. Es lo que dice `np.linalg.cond` sin probar nada, aunque él cuenta en proporción. Ese mil no viene del redondeo. Viene de la tabla, y lo tendría también quien calculara con todas las cifras del mundo.

### Doblar o nada

En la ruleta, el rojo sale con probabilidad `p`, un poco menos de la mitad. Alguien entra con `tiene` monedas, al menos una y menos que `meta`, apuesta una cada vez y no se va hasta llegar a `meta` o quedarse sin nada. Escribe `llegar_a_la_meta`, que devuelve con qué probabilidad lo consigue. Sin dados: hay una condición por cada cantidad de monedas.

```problema
clase: Combinarlo
casos: round(llegar_a_la_meta(0.5, 3, 10), 4) = 0.3; round(llegar_a_la_meta(0.6, 1, 4), 4) = 0.4154; round(llegar_a_la_meta(18 / 37, 10, 20), 4) = 0.368; round(llegar_a_la_meta(0.49, 50, 100), 4) = 0.1192; round(llegar_a_la_meta(0.25, 1, 2), 4) = 0.25
pista: Este código solo vale si el juego es justo. Con 3 monedas, después de una apuesta tienes 4 o 2. ¿Qué tiene que ver tu probabilidad con las de tener 4 y 2?
pista: La de 3 es `p` veces la de 4 más `1 - p` veces la de 2. Son `meta - 1` condiciones, de 1 a `meta - 1` monedas. La de 0 es 0 y la de la meta es 1, así que en la última fila hay un total: `p`.
```

```empieza
def llegar_a_la_meta(p, tiene, meta):
    return tiene / meta
```

```resuelto
def llegar_a_la_meta(p, tiene, meta):
    filas = []
    for monedas in range(1, meta):
        fila = [0] * (meta + 1)
        fila[monedas] = 1
        fila[monedas + 1] = -p
        fila[monedas - 1] = p - 1
        filas.append(fila[1:-1])
    return resolver_estable(filas, [0] * (meta - 2) + [p])[tiene - 1]
```

Con 10 monedas y queriendo 20, en una ruleta de las de verdad se consigue 37 de cada 100 veces. Con un juego que casi parece justo, 49 contra 51, y queriendo pasar de 50 a 100, solo 12. Cuanto más rato se juega, más se nota esa diferencia tan pequeña. De eso vive un casino. En la etapa 14 lo contestaste jugando miles de noches, con una moneda justa. Aquí son 99 ecuaciones, y sale exacto.

```datos
round(18 / 37, 3) == 0.486 = True
```

### La mayor de la columna

Quien la escribió leyó «la fila con el número más grande», y lo puso tal cual. Ha probado con tres sistemas y acierta en todos.

```rompe
casos: resolver_estable([[2, 1], [1, 3]], [7, 11]) = [2.0, 3.0]; resolver_estable([[0, 1], [1, 1]], [3, 5]) = [2.0, 3.0]; resolver_estable([[1, 2], [4, 4]], [5, 12]) = [1.0, 2.0]
rompe: [[0, 1], [-1, 1]], [3, 1]
vale: len(a) == len(b) and all(len(fila) == len(a) for fila in a) | Tiene que haber tantas filas como columnas, y un total por fila.
pista: En los tres casos, los números de la tabla tienen algo en común.
pista: Son todos positivos. ¿Cuál es el mayor entre 0 y −1? ¿Y cuál conviene?
```

```rota
def resolver_estable(a, b):
    a = [[float(x) for x in fila] + [y] for fila, y in zip(a, b, strict=True)]
    n = len(a)
    for i in range(n):
        p = max(range(i, n), key=lambda k: a[k][i])
        a[i], a[p] = a[p], a[i]
        for k in range(i + 1, n):
            factor = a[k][i] / a[i][i]
            a[k] = [x - factor * y for x, y in zip(a[k], a[i], strict=True)]
    solucion = [0.0] * n
    for i in range(n - 1, -1, -1):
        falta = a[i][n] - producto_escalar(a[i][:n], solucion)
        solucion[i] = falta / a[i][i]
    return solucion
```

Le falta `abs`. Entre 0 y −1 elige el 0, y divide entre él. Eso se nota. Entre 0,0000001 y −5 elige el primero, y lo que sale parece una respuesta. «Grande» casi nunca quiere decir «mayor»: cuando importe el tamaño, prueba siempre con un negativo.
