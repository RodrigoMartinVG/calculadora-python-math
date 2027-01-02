# Regla de Horner
funcion: evaluar
entradas: coeficientes = [2, -5, 4, -1], x = 3
columnas: c, total
resumen: Calcula un polinomio con muchas menos multiplicaciones, y lee números en cualquier base.
aprendes: a recorrer una lista con `for`, llevando el resultado en una sola variable.

## A mano

Pones 2 plantas en un estanque. Cada mes se multiplican por 3, y después tú sacas o pones algunas: el primer mes sacas 5, el segundo pones 4 y el tercero sacas 1. ¿Cuántas quedan?

La forma torpe es seguir a cada grupo por separado. Las 2 del comienzo se triplican tres veces: 2 × 3 × 3 × 3 = 54. Las 5 que sacaste se habrían triplicado dos veces: son 45 menos. Las 4 que pusiste, una vez: 12 más. Y 1 menos al final. 54 − 45 + 12 − 1 = 20. Está bien, y son 6 multiplicaciones.

**Pero las plantas están todas juntas.** Basta con llevar la cuenta mes a mes:

| Mes | Al triplicarse | Sacas o pones | Quedan |
|---|---|---|---|
| Comienzo | | 2 | 2 |
| 1 | 6 | −5 | 1 |
| 2 | 3 | +4 | 7 |
| 3 | 21 | −1 | 20 |

Tres multiplicaciones, y el mismo **20**.

Lo que acabas de calcular se escribe 2x³ − 5x² + 4x − 1, con x = 3. Es un **polinomio**, y 2, −5, 4 y −1 son sus **coeficientes**. Llevar todo junto se llama regla de Horner.

**Ahora tú**, en papel, con 3, 2 y 1, multiplicando por 10 en lugar de por 3. Cuando te salga, mira los números del comienzo.

```respuesta
Van quedando 3, 32 y **321**: los mismos números, uno al lado del otro. Eso es lo que significa escribir 321: 3 de cien, 2 de diez y 1. Un número escrito es un polinomio con x = 10.
```

```datos
2 * 27 = 54
5 * 9 = 45
sum(range(4)) = 6
evaluar([2, -5, 4, -1], 3) = 20
evaluar([3, 2, 1], 10) = 321
```

## Predecir

Este código recorre una **lista** con `for`: en cada vuelta, `c` es el valor siguiente. Y no guarda ninguna otra lista. Con el total que lleva le basta.

```partes
2: Empezar sin nada
3: Tomar los coeficientes, de uno en uno
4: Multiplicar lo que hay, y sumar el nuevo
5: Entregar el total
```

```predecir
pregunta: ¿Cuánto da `evaluar([1, 1, 0, 1, 0], 2)`?
respuesta: 26
comprobar: ultimo total evaluar([1, 1, 0, 1, 0], 2)
si 3: Esa es la suma de los coeficientes. Falta multiplicar por 2 lo que llevas antes de sumar cada uno.
si 13: Falta la última vuelta. El último coeficiente es 0, pero antes de sumarlo se multiplica por 2.
pista: Apunta lo que llevas en cada vuelta: 1, después 1 × 2 + 1 = 3, después 3 × 2 + 0…
explicacion: Es 11010 leído en base 2, el mismo 26 de las pesas de la ficha anterior. Un número es un polinomio: las cifras son los coeficientes, y la base es la `x`.
```

```repaso
pregunta: ¿Cuánto da `evaluar({coeficientes}, {x})`?
comprobar: ultimo total evaluar({coeficientes}, {x})
con: [2, 0, 3], 4; [1, -2, 1], 5; [3, 1], 10; [1, 0, 1, 1], 2; [2, 5, 0], 3; [4, 0, 0, 7], 10
pista: Empieza en 0. Por cada coeficiente, multiplica lo que llevas por {x} y suma el nuevo.
explicacion: Por cada coeficiente se multiplica lo que se lleva por {x} y se suma el nuevo. No hace falta calcular ninguna potencia.
```

## Ejecutar

El dibujo avanza por columnas: lo que llevas se multiplica por `x`, y se le suma el coeficiente. Debajo se cuentan las multiplicaciones de los dos caminos. Prueba con una lista el doble de larga y mira cuál se dispara.

```frases
2: total empieza en 0: todavía no se leyó ningún coeficiente.
3 si not coeficientes: La lista está vacía: el bucle no empieza.
3 si veces[3] == 1: Se empieza por el primer coeficiente: {coeficientes[0]}.
3 si veces[3] > len(coeficientes): No quedan coeficientes: el bucle termina.
3: Se pasa al coeficiente siguiente: {coeficientes[veces[3] - 1]}.
4 si c < 0: Lo que llevas por x, más el coeficiente: {total} × {x} − {-c} = {total * x + c}.
4: Lo que llevas por x, más el coeficiente: {total} × {x} + {c} = {total * x + c}.
5: El resultado está en total: {total}.
fin si coeficientes: Devuelve {total}. Con {len(coeficientes)} coeficientes han hecho falta {veces[4]} multiplicaciones.
```

```comparar
mide: multiplicaciones
Cada potencia por separado: {sum(range(len(coeficientes)))}
Con Horner: {veces[4]}
```

## Entender

**Por qué funciona.** Un coeficiente que entra al principio se multiplica por `x` en todas las vueltas que quedan. Las 2 plantas del comienzo pasan por tres multiplicaciones más: acaban siendo 2 × 3 × 3 × 3, que es 2x³. El último no pasa por ninguna. Es lo mismo que seguir a cada grupo por separado, hecho una sola vez para todos.

**Leer un número es evaluar un polinomio.** 1984 es 1 × 10³ + 9 × 10² + 8 × 10 + 4. Las cifras son los coeficientes, y `x` vale 10. Con `x` igual a 2 se lee en binario.

**Por qué termina.** El `for` pasa una sola vez por cada valor de la lista.

**Cuánto cuesta.** Una multiplicación por coeficiente. Por separado, x³ pide dos, y una más por su coeficiente. Con 4 coeficientes son 6 contra 4. El código hace una más que tú en papel, porque empieza multiplicando el 0. Con 20 son 190 contra 20. Guardando cada potencia para calcular la siguiente bajarían a 37, que sigue siendo casi el doble.

```datos
sum(range(20)) = 190
18 + 19 = 37
veces(4, "evaluar([1] * 20, 2)") = 20
```

```lineas
1: Define la función `evaluar`, que recibe la lista de coeficientes y el valor de `x`.
2: Lo que se lleva calculado. Empieza en 0.
3: Recorre la lista. En cada vuelta, `c` es el coeficiente siguiente.
4: Multiplica por `x` lo que llevaba y le suma el coeficiente.
5: Devuelve el resultado.
```

```python-nuevo
`for` con una lista: `for c in coeficientes` da a `c` cada valor de la lista, en orden. Es el mismo `for` del arreglo de la criba. Con un texto, da cada letra.
`.index()`: Dice en qué casilla está algo: `"0123456789ABCDEF".index("B")` es `11`. Hace falta en el reto.
```

## Cambiar

Con la misma idea, haz que **lea un texto en cualquier base**. Este código suma las cifras, pero le falta algo.

```cambiar
funcion: leer
pista: Compara la línea del bucle con la línea 4 de `evaluar`. Antes de sumar la cifra nueva hay que hacer algo con lo que llevas.
casos: leer("11010", 2) = 26; leer("FF", 16) = 255; leer("1984", 10) = 1984; leer("", 2) = 0
```

```inicio
def leer(texto, base):
    total = 0
    for letra in texto:
        total = total + "0123456789ABCDEF".index(letra)
    return total
```

```solucion
def leer(texto, base):
    total = 0
    for letra in texto:
        total = total * base + "0123456789ABCDEF".index(letra)
    return total
```

Es la vuelta atrás de la ficha anterior: `leer(a_base(26, 2), 2)` da 26.

## Llevar al límite

En los dos que fallan el algoritmo hace bien su cuenta. El problema está en lo que se le da y en cómo se mira lo que contesta.

```limite
evaluar([], 5) = 0 | Correcto. Sin coeficientes no hay nada que sumar.
evaluar([2, 0, 1], 10) = 201 | Correcto. Es 2x² + 1: un coeficiente que no está también cuenta, y se escribe 0.
evaluar([2, 1], 10) = 21 | Falla si lo que querías era 2x² + 1. Sin el 0 de en medio, es 2x + 1, y nadie avisa.
evaluar([1, 0, -2], 1.4142135623730951) = 4.440892098500626e-16 | Falla por muy poco. Es x² − 2 en la raíz de 2, y debería dar 0. Los decimales arrastran un error minúsculo.
```

```arreglo
caso: evaluar([2, 1], 10)
pista: La lista solo dice los coeficientes, y su lugar dice el exponente. ¿Y si cada uno llevara el suyo escrito?
idea: Se dan parejas: el coeficiente y su exponente. 2x² + 1 es (2, 2) y (1, 0). Ya no hay huecos que olvidar, y el orden da igual.
prueba: evaluar_con_exponentes([(2, 2), (1, 0)], 10) = 201; evaluar_con_exponentes([(1, 0), (2, 2)], 10) = 201; evaluar_con_exponentes([], 10) = 0
cuesta: Se pierde el ahorro de Horner, porque cada potencia se calcula por su cuenta. Compensa cuando hay pocos términos: x¹⁰⁰⁰ + 1 son dos parejas, y serían 1001 coeficientes.
```

```arreglado
evaluar_con_exponentes
```

```python-nuevo
Una pareja: `(2, 5)` son dos valores que van juntos. Con `for a, b in parejas` se saca cada uno a su variable. Las escribirás en la etapa 7.
```

```arreglo
caso: evaluar([1, 0, -2], 1.4142135623730951)
pista: 4.440892098500626e-16 es un número con quince ceros detrás de la coma. ¿Qué tendrías que preguntar, en lugar de si es 0?
idea: El código no se toca. Los decimales de un ordenador tienen un número fijo de cifras, y la raíz de 2 no cabe entera. Lo que cambia es la pregunta: no si da 0, sino si está muy cerca de 0.
prueba: abs(evaluar([1, 0, -2], 1.4142135623730951)) < 0.000001 = True; abs(evaluar([1, 0, -2], 1.41)) < 0.000001 = False
```

**Ya sabes** recorrer una lista y resumirla en un solo número. Esta cuenta vuelve al construir tus propios polinomios (etapa 8), y el error de los decimales se explica en la 5.

**Hoy** hay polinomios detrás de muchas teclas de una calculadora. musl, una de las bibliotecas básicas de Linux, calcula el arcoseno, que es pasar de un seno a su ángulo, con dos polinomios. Uno tiene seis coeficientes, y los dos se evalúan así: cada paso, metido dentro del siguiente. Y cuando Python lee `int("1984")`, hace esta misma cuenta con x = 10.

Es la última ficha de la etapa 2. Guardar lo que ya sabes ahorra trabajo: la criba lo guarda en una lista, y Horner, en una sola variable.

## Variantes

La oficial recorre los coeficientes una vez y hacia delante. Compárala con la forma torpe, y con recorrerlos al revés.

### Cada potencia por separado

Es seguir a cada grupo de plantas por su cuenta, como al principio.

```variante
funcion: evaluar_por_separado
tipo: Punto de partida
mide: productos = 4; productos = 6
datos: [2, -5, 4, -1], 3; [1, 1, 1, 1, 1, 1, 1, 1, 1, 1], 2
iguales: True
```

```predecir
pregunta: Con 5 coeficientes, la oficial multiplica 5 veces. ¿Y esta?
respuesta: 10
comprobar: veces 6 evaluar_por_separado([1, 1, 1, 1, 1], 2)
si 15: El primero se multiplica 4 veces, no 5: es x⁴.
pista: El primer coeficiente va con x⁴ y se multiplica 4 veces. El segundo, 3. ¿Y los demás?
explicacion: 4 + 3 + 2 + 1. Con el doble de coeficientes la oficial hace el doble, y esta, más o menos cuatro veces más: con 10 son 45.
```

### Empezar por el final

El último coeficiente va suelto, el penúltimo va con `x`, el anterior con `x²`… Si se empieza por ahí, cada potencia sale de la anterior con una sola multiplicación.

```variante
funcion: evaluar_desde_el_final
tipo: Otra idea
mide: productos = 4; productos = 5 + 6
datos: [2, -5, 4, -1], 3; [1, 1, 1, 1, 1, 1, 1, 1, 1, 1], 2
iguales: True
```

```predecir
pregunta: Con `[2, -5, 4, -1]` y x = 3, ¿cuánto vale `peso` al terminar?
respuesta: 81
comprobar: ultimo peso evaluar_desde_el_final([2, -5, 4, -1], 3)
si 27: Ese es el que se usa con el 2. Después todavía se multiplica una vez más.
pista: Empieza en 1, y se multiplica por 3 en cada vuelta. Son cuatro vueltas.
explicacion: 3 × 3 × 3 × 3, que ya no hace falta para nada. Son dos multiplicaciones por vuelta en lugar de una: el doble que la oficial.
```

Se usa cuando los datos llegan en ese orden. Es lo que hacías en `a_decimal`: de un número, la primera cifra que se puede sacar es la última.

```python-nuevo
`reversed()`: Recorre una lista desde el final. No la cambia.
`range` con un solo número: Empieza en 0. `range(3)` da 0, 1 y 2, y sirve para repetir algo 3 veces.
```

### Cuál usar

| Si… | Usa |
|---|---|
| Tienes todos los coeficientes, del mayor exponente al menor | `evaluar` |
| Casi todos son 0 | `evaluar_con_exponentes`, el arreglo de «Llevar al límite» |
| Llegan empezando por el que va suelto | `evaluar_desde_el_final` |
| Quieres comprobar otro método con el más sencillo | `evaluar_por_separado` |
| Hay que calcularlo en miles de puntos | `Polynomial`, de `numpy`. Es lo que sigue, «En la práctica» |

```datos
sum(range(10)) = 45
veces(6, "evaluar_por_separado([1] * 10, 2)") = 45
```

## En la práctica

Muchas veces no basta con un solo punto. Para dibujar una curva hacen falta cientos.

### Lo que se usa

`Polynomial`, de [numpy](libreria/numpy). Se construye una vez y se usa como si fuera una función:

```python
from numpy.polynomial import Polynomial

p = Polynomial([-1, 4, -5, 2])
p(3), p([0, 1, 2, 3])
```

```salida
(np.float64(20.0), array([-1.,  0.,  3., 20.]))
```

`np.float64(20.0)` es 20: `Polynomial` trabaja siempre con decimales, y lo dice.

Los coeficientes van **al revés** que en tu código: primero el que va suelto. Si se te olvida no hay ningún error, sale otro número.

Y si quieres escribirlo como en un libro, [sympy](libreria/sympy):

```python
from sympy import sqrt, symbols

x = symbols("x")
(2 * x**3 - 5 * x**2 + 4 * x - 1).subs(x, 3), (x**2 - 2).subs(x, sqrt(2))
```

```salida
(20, 0)
```

```python-nuevo
`from numpy.polynomial import Polynomial`: Trae solo eso de la librería.
`Polynomial()`: Construye un polinomio con una lista de coeficientes. Después se usa como una función: `p(3)`.
`from sympy import sqrt, symbols`: Trae las dos funciones. `symbols` crea una letra que todavía no vale nada, para escribir fórmulas con ella. `sqrt` es la raíz, sin pasarla a decimales.
`.subs()`: Cambia la letra por un valor.
```

### Qué hace distinto

`numpy` usa esta misma regla. Lo que cambia es qué multiplica: en cada paso no es un número, son **todos los puntos a la vez**, con una sola línea de Python. Es la misma idea que en la criba.

`sympy` no calcula hasta que se lo pides. Guarda la fórmula, y al poner un valor trabaja con números exactos, sin redondear.

### Cuánto se gana

```ventaja
pregunta: Para calcularlo en 10 000 puntos, ¿cuánto más rápido será `Polynomial`?
una: [evaluar([2, -5, 4, -1], x) for x in puntos]
otra: p(puntos)
crece: puntos
con: 1, 10, 100, 1000, 10000
hasta: 100000
importa: from numpy.polynomial import Polynomial
prepara: p = Polynomial([-1, 4, -5, 2])
prepara: puntos = list(range(n))
da: 2 a 40
al crecer: se dispara
explicacion: Con un solo punto gana la tuya, y por mucho: a `numpy` le cuesta más prepararse que hacer la cuenta. Con cien están más o menos igual. Con miles gana `numpy`, porque se prepara una sola vez.
```

`[f(x) for x in puntos]` hace una lista con lo que da `f` en cada punto. Las escribirás en la etapa 6.

### Qué límites quita

```destinos
evaluar([2, 1], 10) = 21 → (2 * symbols("x")**2 + 1).subs(symbols("x"), 10) = 201 | Desaparece | Con `sympy` se escribe la fórmula entera, y no hay ningún 0 que olvidar. Con `Polynomial` sí: también recibe una lista.
evaluar([1, 0, -2], 1.4142135623730951) = 4.440892098500626e-16 → (symbols("x")**2 - 2).subs(symbols("x"), sqrt(2)) = 0 | Desaparece | `sqrt(2)` se queda escrita así, sin redondear. Al elevarla al cuadrado da 2 justo.
int(Polynomial([1, 1])(9007199254740992)) = 9007199254740992 | Aparece | Es x + 1, y tendría que acabar en 3. `Polynomial` trabaja con decimales, y a partir de 16 cifras se pierden las últimas. La tuya no pierde ninguna.
```

### Una costumbre: comparar decimales con un margen

Con decimales, `==` casi nunca sirve. Se pregunta si dos números se parecen bastante, y se dice cuánto es bastante:

```python
import math

y = evaluar([1, 0, -2], 1.4142135623730951)
y == 0, math.isclose(y, 0, abs_tol=1e-9)
```

```salida
(False, True)
```

El margen lo eliges tú, y depende de para qué sea. Para un plano en metros, una millonésima sobra. Para dinero no se usa margen: se cuenta en céntimos, que son enteros.

```python-nuevo
`math.isclose()`: Contesta si dos números están muy cerca.
`abs_tol=1e-9`: Cuánto pueden separarse. `1e-9` es 0.000000001, un 1 en el noveno lugar detrás de la coma.
```

### Cuándo escribir la tuya

Siempre que sea un solo punto, o números enteros que tengan que salir exactos. Son cinco líneas, y con enteros no se equivoca nunca. Para dibujar, o con miles de datos, `numpy`.

## Resolver

Cuatro problemas, de menos a más, y al final una función con un fallo, para romperla. No hacen falta para seguir.

### Todo a segundos

2 horas, 15 minutos y 30 segundos son 8130 segundos. Escribe `en_segundos`, que recibe las horas, los minutos y los segundos, y devuelve cuántos segundos son en total.

```problema
clase: Usarlo
casos: en_segundos(2, 15, 30) = 8130; en_segundos(0, 0, 59) = 59; en_segundos(1, 0, 0) = 3600; en_segundos(24, 0, 0) = 86400; en_segundos(0, 1, 5) = 65
pista: Las horas se multiplican por 60 para pasarlas a minutos, y luego otra vez por 60. ¿A qué te suena?
pista: Son tres «cifras» de un número en base 60. Con `evaluar` sale en una línea.
```

```empieza
def en_segundos(horas, minutos, segundos):
    return horas + minutos + segundos
```

```resuelto
def en_segundos(horas, minutos, segundos):
    return evaluar([horas, minutos, segundos], 60)
```

La hora es un número escrito en base 60. La costumbre viene de Babilonia, de hace unos 4000 años, y es cómoda: el 60 se reparte de muchas maneras.

### ¿En qué casilla está?

Un programa guarda palabras en casillas numeradas, y quiere saber en cuál está cada una **sin mirar las demás**. Para eso convierte la palabra en un número. Para el ordenador cada letra ya tiene uno, su código: la h es 104 y la a, 97. Sumarlos no sirve: «hola» y «halo» acabarían en la misma. Con la regla de Horner y x = 31, el orden sí cuenta. Escribe `huella`, que recibe los códigos de las letras y cuántas casillas hay, y devuelve la casilla: lo que sobra al dividir.

```problema
clase: Usarlo
casos: huella([104, 111, 108, 97], 1000) = 380; huella([104, 97, 108, 111], 1000) = 940; huella([115, 111, 108], 1000) = 64; huella([97], 50) = 47; huella([], 1000) = 0
pista: Primero la cuenta de siempre, con `total * 31 + c`. ¿Qué falta para que quepa en las casillas?
pista: Lo que sobra al dividir entre `casillas`. Puedes hacerlo al final, o en cada vuelta: el resultado es el mismo.
```

```empieza
def huella(codigos, casillas):
    total = 0
    for c in codigos:
        total = total + c
    return total % casillas
```

```resuelto
def huella(codigos, casillas):
    total = 0
    for c in codigos:
        total = (total * 31 + c) % casillas
    return total
```

Quedándose solo con lo que sobra en cada vuelta, el número nunca llega a ser grande. Es el truco de las últimas cifras de una potencia. Java usa justo este 31 con todos sus textos, y así funcionan por dentro los diccionarios de Python, que usarás en la etapa 7 y construirás en la 11.

### El mes con más plantas

En el estanque quedan 20 al final, pero no siempre se acaba en lo más alto. Escribe `record`, que recibe lo mismo que `evaluar` y devuelve cuántas plantas hubo **como máximo**, contando también las del comienzo.

```problema
clase: Darle la vuelta
casos: record([2, -5, 4, -1], 3) = 20; record([5, -10, 3], 2) = 5; record([3, -6, 6, -5], 2) = 7; record([6, -9, -5], 2) = 6; record([], 2) = 0
pista: Los totales de cada mes ya pasan por `total`. ¿Qué harías para no olvidar el más grande?
pista: Otra variable, `mayor`. En cada vuelta, si el total la supera, se cambia.
```

```empieza
def record(cambios, x):
    total = 0
    mayor = 0
    for c in cambios:
        total = total * x + c
        mayor = total
    return mayor
```

```resuelto
def record(cambios, x):
    total = 0
    mayor = 0
    for c in cambios:
        total = total * x + c
        if total > mayor:
            mayor = total
    return mayor
```

Es la ventaja de llevar todo junto: por el camino ves todos los meses. Siguiendo a cada grupo por separado solo sabrías el final.

### ¿Dónde da cero?

El polinomio x² − 5x + 6 da 0 cuando x es 2, y también cuando es 3. Escribe `donde_da_cero`, que recibe los coeficientes y hasta dónde buscar, y devuelve una lista con los enteros, desde `-hasta` a `hasta`, en los que da 0.

```problema
clase: Combinarlo
casos: donde_da_cero([1, -5, 6], 10) = [2, 3]; donde_da_cero([1, 0, -4], 2) = [-2, 2]; donde_da_cero([1, 0, 1], 10) = []; donde_da_cero([2, -5, 4, -1], 3) = [1]; donde_da_cero([1, -3], 2) = []
pista: Es un recorrido, como el de `divisores`, con otra pregunta dentro.
pista: `range` puede empezar en un negativo: `range(-hasta, hasta + 1)`. Y para la pregunta, `evaluar(coeficientes, x) == 0`.
```

```empieza
def donde_da_cero(coeficientes, hasta):
    ceros = []
    for x in range(1, hasta + 1):
        if evaluar(coeficientes, x) == 0:
            ceros.append(x)
    return ceros
```

```resuelto
def donde_da_cero(coeficientes, hasta):
    ceros = []
    for x in range(-hasta, hasta + 1):
        if evaluar(coeficientes, x) == 0:
            ceros.append(x)
    return ceros
```

Fíjate en que 2 y 3 dividen al 6. No es casualidad: con coeficientes enteros, y si el último no es 0, todo entero que hace que dé 0 divide a ese último. Así que en lugar de probarlos todos, basta con los `divisores` de ese número sin su signo, y los mismos con signo menos.

### Los ceros no suman nada

Sumar 0 no cambia nada. Con esa idea, esta función se salta los coeficientes que valen 0 y se ahorra vueltas.

```rompe
casos: evaluar([2, 1, 3], 5) = 58; evaluar([1, 1], 10) = 11; evaluar([7], 4) = 7
rompe: [1, 0, 2], 10
pista: Prueba con un 0 al comienzo de la lista, y después con otro en medio. ¿Pasa lo mismo?
pista: En cada vuelta se hacen dos cosas: multiplicar y sumar. Al saltarse la vuelta, ¿cuál de las dos hacía falta?
```

```rota
def evaluar(coeficientes, x):
    total = 0
    for c in coeficientes:
        if c != 0:
            total = total * x + c
    return total
```

Sumar 0 no cambia nada, pero en esa vuelta también se multiplica por `x`. Al saltársela, `[1, 0, 2]` se convierte en `[1, 2]`: con 10 da 12, en lugar de 102. Es lo mismo que quitarle el 0 al número 102.

El 0 al comienzo sí se puede quitar. Un caso con un 0 delante no habría encontrado el fallo.
