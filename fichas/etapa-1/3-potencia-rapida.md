# Potencia rápida
funcion: potencia
entradas: base = 3, exp = 13
invariante: total * base ** exp
resumen: Eleva un número a una potencia con muy pocas multiplicaciones.
aprendes: a aprovechar un programa que ya tienes, cambiando las sumas por multiplicaciones.
siguiente: Hasta aquí las respuestas eran números. Ahora será un sí o un no, y se podrá parar antes de terminar.

## A mano

Cada persona que recibe un mensaje se lo reenvía a otras 3. En la primera ronda lo reciben 3; en la segunda, 9. ¿Cuántas lo reciben en la ronda 13?

Son 3 × 3 × 3…, con 13 treses. Se escribe 3¹³: el 3 es la **base**, el número que se repite, y el 13 es el **exponente**, las veces que se repite.

De uno en uno hacen falta 12 productos. Aquí no importa, pero para descifrar un mensaje se usan exponentes de cientos de cifras, y así no se acabaría nunca.

**Hay un atajo: elevar al cuadrado**, que es multiplicar cada resultado por sí mismo. 3 × 3 son 9, que son dos treses. 9 × 9 son 81, que son cuatro. Y 81 × 81 son 6561, que son ocho. Como 13 es 8 + 4 + 1, basta con multiplicar tres números: el de ocho, el de cuatro y un 3 suelto.

¿Y cómo se sabe cuáles se usan? Haciendo parejas. 13 treses son un 3 suelto y 6 nueves. Esos 6 nueves son 3 de 81. Y esos 3 son un 81 suelto y un 6561:

| Exponente | Base | ¿Queda una suelta? |
|---|---|---|
| 13 | 3 | sí, se usa |
| 6 | 9 | no |
| 3 | 81 | sí, se usa |
| 1 | 6561 | sí, se usa |

3 × 81 × 6561 = **1 594 323**. ¿Te suena la tabla? Es la de la multiplicación campesina. Donde antes doblabas, ahora elevas al cuadrado. Donde antes sumabas, ahora multiplicas.

**Ahora tú**, en papel, con 2¹⁰. Debería darte 1024.

```respuesta
| Exponente | Base | ¿Queda una suelta? |
|---|---|---|
| 10 | 2 | no |
| 5 | 4 | sí, se usa |
| 2 | 16 | no |
| 1 | 256 | sí, se usa |

4 × 256 = **1024**.
```

```datos
potencia(3, 4) = 81
potencia(3, 8) = 6561
potencia(3, 13) = 1594323
potencia(2, 10) = 1024
```

## Predecir

Compara este código con el de la ficha anterior. Tiene la misma forma, línea por línea.

```partes
2: Nada multiplicado todavía
3: ¿Queda exponente?
4-5: Si es impar, se usa
6: La mitad
7: El cuadrado
8: Dar la respuesta
```

```predecir
pregunta: `potencia(2, 10)` da 4 vueltas. ¿Cuántas dará `potencia(2, 1000)`?
respuesta: 10
comprobar: vueltas potencia(2, 1000)
si 400: Eso sería si el trabajo creciera igual que el exponente. Pero cada vuelta quita la mitad de lo que queda, sea mucho o poco.
si 9: Casi. Cuando el exponente vale 1 todavía se da una vuelta más.
si 11: Casi. Cuando el exponente llega a 0 ya no se da ninguna vuelta.
pista: Ve partiendo 1000 por la mitad, sin decimales: 1000, 500, 250… ¿Cuántos números escribes antes de llegar a 0?
explicacion: Cada vuelta parte el exponente por la mitad: 1000, 500, 250, 125, 62, 31, 15, 7, 3 y 1. Son 10 vueltas, frente a los 999 productos del camino largo.
```

```repaso
pregunta: ¿Cuántas vueltas da el bucle de `potencia({base}, {exp})`?
comprobar: vueltas potencia({base}, {exp})
con: 3, 20; 2, 64; 5, 100; 7, 31; 2, 500; 3, 8
pista: Ve partiendo {exp} por la mitad, sin decimales, hasta llegar a 1. ¿Cuántos números has escrito?
explicacion: Una por cada mitad del exponente, contando el propio {exp} y el 1 del final. La base no influye.
```

## Ejecutar

Debajo del dibujo se cuentan los productos de los dos caminos. Antes de cambiar `exp`, haz tu apuesta: ¿cuántos hará cada uno con 100? ¿Y con 1000?

La última columna de la tabla es `total * base ** exp`, lo que ya calculaste por lo que falta. En Python, `**` significa «elevado a». Debería valer lo mismo en todas las vueltas.

```frases
2: Se prepara total, donde se irá multiplicando.
3 si exp > 0: exp vale {exp}. Es mayor que 0, así que se da una vuelta.
3: exp vale {exp}: el bucle termina.
4 si exp % 2 == 1: {exp} es impar, así que la base se usa.
4 si exp % 2 == 0: {exp} es par: esta vez la base no se usa.
4: El resto de {exp} entre 2 no es 1: la base no se usa.
5: Se multiplica total, que vale {total}, por {base}.
6: exp pasa a su mitad: de {exp} a {exp // 2}.
7: La base se eleva al cuadrado: {base} × {base}.
8: El resultado está en total: {total}.
fin si type(inicio["exp"]) is int and veces[5] + veces[7] < inicio["exp"] - 1 < 100: Devuelve {total}. Fueron {veces[5] + veces[7]} productos, en lugar de {inicio["exp"] - 1}.
```

```comparar
mide: productos
De uno en uno: {inicio["exp"] - 1}
Elevando al cuadrado: {veces[5] + veces[7]}
```

## Entender

**Por qué funciona.** Si el exponente es par, elevar la base al cuadrado y partir el exponente por la mitad no cambia nada: 9⁶ es lo mismo que 81³. Si es impar, sobra una base, y se guarda antes en `total`.

**Por qué `total` empieza en 1.** Al sumar se empieza en 0, porque sumar 0 no cambia nada. Al multiplicar se empieza en 1, porque multiplicar por 1 no cambia nada.

**Cuánto cuesta.** Un producto por vuelta, más otro cuando el exponente es impar. Para 3¹³ son 7 en lugar de 12. A mano bastaban 5: el programa gasta dos de más, al multiplicar por el 1 del comienzo y al calcular un último cuadrado que ya no usa. Para 2¹⁰⁰⁰ son 16 en lugar de 999.

```datos
veces(5, "potencia(3, 13)") + veces(7, "potencia(3, 13)") = 7
veces(5, "potencia(2, 1000)") + veces(7, "potencia(2, 1000)") = 16
```

**Qué no se ve en esa cuenta.** Pocas vueltas, pero con números cada vez más largos: 2¹⁰⁰⁰ tiene 302 cifras. En las últimas vueltas, cada multiplicación da mucho más trabajo que en las primeras.

**Lo más importante de esta ficha.** Un algoritmo es una *forma*. Con la misma forma y otra operación resolviste otro problema.

```lineas
1: Define la función `potencia`, que recibe la base y el exponente.
2: Aquí se acumula el resultado. Empieza en 1 porque se va a multiplicar.
3: Repite mientras quede exponente.
4: Pregunta si el exponente es impar.
5: Solo si era impar: multiplica lo acumulado por la base actual.
6: Parte el exponente por la mitad y descarta lo que sobra.
7: Eleva la base al cuadrado.
8: Cuando el exponente llega a 0, entrega lo acumulado.
```

```python-nuevo
`**`: Significa «elevado a»: `3 ** 13`. El algoritmo no lo usa, porque eso es justo lo que está construyendo. Aparece solo en la columna de comprobación.
Nada más: Todo lo demás ya lo viste en las dos fichas anteriores.
```

## Cambiar

Este código todavía **multiplica**: es el de la ficha anterior con otros nombres. Con tres cambios pequeños, haz que calcule potencias. Intenta no mirar el algoritmo. La tuya se llama `mi_potencia`, para no confundirla con él.

```cambiar
funcion: mi_potencia
pista: Cambia dónde empieza `total` y convierte las dos sumas en productos.
casos: mi_potencia(3, 13) = 1594323; mi_potencia(2, 10) = 1024; mi_potencia(7, 0) = 1; mi_potencia(5, 1) = 5; mi_potencia(-2, 3) = -8
tuyo: 2, 5
```

```inicio
def mi_potencia(base, exp):
    total = 0
    while exp > 0:
        if exp % 2 == 1:
            total = total + base
        exp = exp // 2
        base = base + base
    return total
```

```solucion
def mi_potencia(base, exp):
    total = 1
    while exp > 0:
        if exp % 2 == 1:
            total = total * base
        exp = exp // 2
        base = base * base
    return total
```

## Llevar al límite

Tres de estos cinco casos salen bien. Los otros dos fallan de la misma manera, y es la peor de todas.

```limite
potencia(2, 1000) = 2 ** 1000 | Un número de 302 cifras en 10 vueltas. Python no tiene un tamaño máximo para los enteros.
potencia(10, 0) = 1 | Con exponente 0 no se multiplica nada y queda el 1 inicial. Es la respuesta correcta.
potencia(1.5, 2) = 2.25 | La base sí puede ser decimal, porque solo se multiplica.
potencia(2, -1) = 1 | Falla. Debería ser 0,5. El bucle no empieza y devuelve el 1 inicial como si nada.
potencia(4, 0.5) = 1 | Falla. Debería ser 2, la raíz cuadrada de 4. El exponente tiene que ser entero, y el programa no avisa.
```

```arreglo
caso: potencia(2, -1)
pista: Un exponente con signo menos quiere decir «divide en lugar de multiplicar». 2⁻³ es 1 dividido tres veces entre 2, o sea, ½ × ½ × ½. ¿Con qué base y qué exponente se calcula eso, sin negativos?
idea: La base se cambia por 1 dividido entre ella, así que 2 pasa a ser 0,5. Y al exponente se le quita el signo.
prueba: potencia_con_negativos(2, -1) = 0.5
cuesta: El resultado pasa a tener decimales, con su error minúsculo.
```

```arreglado
potencia_con_negativos
```

```arreglo
caso: potencia(4, 0.5)
pista: Este algoritmo no sabe calcular raíces. Si no puede contestar bien, ¿qué es mejor, un número falso o ninguno?
idea: Se niega a contestar y dice por qué. Al dividir entre 1, lo que sobra es la parte decimal: si no es 0, el exponente no es entero. El arreglo de los negativos se queda, y va después.
prueba: potencia_segura(4, 0.5) = ValueError; potencia_segura(2, -1) = 0.5
```

```arreglado
potencia_segura
```

```python-nuevo
`raise ValueError("…")`: Detiene la función y da un error con el mensaje que va entre comillas. `ValueError` quiere decir «ese dato no vale». Quien usó la función sabe enseguida qué pasó.
```

Los dos fallos tenían algo en común: **no daban error, daban un número equivocado**. Son los más peligrosos, porque nadie se entera. Un error a tiempo es una ayuda.

**Ya sabes** reutilizar la forma de un algoritmo con otra operación, y negarte a contestar cuando un dato no sirve.

Al-Kashi explicó este método en 1427, para calcular a mano. **Hoy** Python usa la misma idea cuando escribes `2 ** 1000`. Con restos (etapa 10), es la pieza que cifra y descifra los mensajes de RSA: al descifrar, el exponente tiene cientos de cifras.

## Variantes

La oficial hace 7 productos para llegar a 3¹³. Una de estas hace casi el doble. La otra hace uno menos, y lo paga en otro sitio.

### De una en una

Es la definición, escrita tal cual: 3¹³ es el 3 multiplicado trece veces.

```variante
funcion: potencia_de_una_en_una
tipo: Punto de partida
mide: productos = 5 + 7; productos = 4
datos: 3, 13; 2, 1000
iguales: exp >= 0
```

```predecir
pregunta: Para 2¹⁰⁰⁰, la oficial hace 16 productos. ¿Cuántos hará esta?
respuesta: 1000
comprobar: veces 4 potencia_de_una_en_una(2, 1000)
si 999: A mano bastarían 999. Pero este programa empieza en 1, y también multiplica ese 1.
pista: Cuenta las vueltas: hay un producto en cada una.
explicacion: Uno por cada unidad del exponente. Y si el exponente se duplica, esta hace el doble de productos, y la oficial, uno más.
```

Es la misma diferencia que en la ficha anterior entre sumar una y otra vez y partir por la mitad. Tiene sentido: es el mismo algoritmo con otra operación.

### Sin el último cuadrado

En la última vuelta, la oficial eleva la base al cuadrado y ya no la usa. Para 3¹³ calcula 43 046 721 y lo tira. Esta se detiene una vuelta antes y hace el último producto al devolver el resultado.

```variante
funcion: potencia_sin_sobras
tipo: Otra idea
mide: productos = 5 + 7; productos = 5 + 7 + 8
datos: 3, 13; 2, 1000
iguales: exp >= 1
```

```predecir
pregunta: Se ahorra un producto. ¿Y qué da `potencia_sin_sobras(7, 0)`, que debería ser 1?
respuesta: 7
comprobar: da potencia_sin_sobras(7, 0)
si 0: No llega a haber ningún 0: `total` empieza en 1. ¿Qué se devuelve?
si 1: Es lo que debería dar. Pero el bucle no empieza, y se va directo a la última línea.
pista: Con exponente 0 el bucle no empieza. Mira qué hace la última línea.
explicacion: El bucle no empieza y devuelve 1 × 7. La última multiplicación se hace siempre, también cuando no toca.
```

Un producto menos parece poco. Pero ese último cuadrado es el número más largo de todos, y con exponentes enormes es de lo que más tarda. Quien la use tiene que tratar aparte el exponente 0, con un `if` al comienzo.

### Cuál usar

| Si… | Usa |
|---|---|
| Quieres entender el método | `potencia` |
| El exponente puede ser negativo | `potencia_con_negativos`, el primer arreglo |
| No sabes qué exponente te van a dar | `potencia_segura`, que se niega si no es entero |
| Cada producto cuenta, y el exponente nunca es 0 | `potencia_sin_sobras` |
| Solo te interesan las últimas cifras | La que escribirás en «Resolver», `ultima_cifra` |
| Quieres comprobar otra con la más sencilla | `potencia_de_una_en_una`, con exponentes chicos |
| Es para un programa tuyo | `3 ** 13`. Se ve «En la práctica» |

```datos
veces(5, "potencia(3, 13)") + veces(7, "potencia(3, 13)") = 7
3 ** 16 = 43046721
```

## En la práctica

Python tiene dos formas de elevar: el signo `**` y la función `pow`, que además sabe hacer otra cosa. Esa otra cosa es la que importa.

### Lo que se usa

```python
3**13, pow(3, 13, 1000)
```

```salida
(1594323, 323)
```

```python-nuevo
`pow()`: Eleva un número y da solo el resto: `pow(3, 13, 1000)` es `323`, lo que sobra al dividir 3¹³ entre 1000. Son sus tres últimas cifras.
```

### Qué hace distinto

`**` es la misma idea, pero lee el exponente desde el otro lado. Así no calcula ese último cuadrado que a la tuya le sobra.

`pow` con tres números cambia algo más importante: después de cada producto se queda con el resto. Para saber las tres últimas cifras no hacen falta las demás, así que nunca maneja un número de más de seis cifras.

### Cuánto se gana

```ventaja
pregunta: Con exponente 10 000, ¿cuánto más rápida será la de Python?
una: potencia(7, n)
otra: 7**n
crece: exponente
con: 10, 100, 1000, 10000
hasta: 100000
da: 1.5 a 10
explicacion: Solo unas pocas veces, y es una buena noticia. Tu programa da 14 vueltas, y casi todo el tiempo se va en multiplicar números de miles de cifras. De eso ya se encargaba `*`, que es de Python. Buena parte de la diferencia es el cuadrado que sobra, el más largo de todos.
```

Ahora quédate solo con las tres últimas cifras. Se puede hacer al final, o después de cada producto.

```ventaja
pregunta: Con exponente 100 000, ¿cuánto más rápida será `pow`?
una: potencia(7, n) % 1000
otra: pow(7, n, 1000)
crece: exponente
con: 100, 1000, 10000, 100000
hasta: 200000
da: 2000 a 1000000
al crecer: se dispara
explicacion: Aquí la ventaja se dispara. `pow` no corre más: multiplica números de seis cifras como mucho, mientras la otra construye uno de 84 510 para tirarlo casi entero. Cambiar de método gana mucho más que ir más deprisa. En «Resolver» lo escribirás tú.
```

### Qué límites quita

```destinos
potencia(2, -1) = 1 → 2**-1 = 0.5 | Desaparece | Divide en lugar de multiplicar, igual que con el arreglo.
potencia(4, 0.5) = 1 → 4**0.5 = 2.0 | Desaparece | Con un exponente decimal usa otro método, que sí sabe de raíces.
2.0**2000 = OverflowError | Aparece | Un decimal no puede pasar de unas 300 cifras. Con enteros, `2**2000` no da ningún problema.
```

Y hay uno que no quita nadie: el resultado ocupa lo que ocupa. `7 ** 10 ** 100` no cabe en ningún ordenador, lo calcule quien lo calcule. Sus tres últimas cifras, en cambio, salen al momento: `pow(7, 10 ** 100, 1000)` es `1`, así que termina en 001.

### Una costumbre: decir qué recibe y qué da

Los dos fallos de `potencia` no avisaban. Quien la use no tiene por qué leer su código, así que hay que decírselo. Se escribe debajo del `def`, y `help` lo enseña.

```python
def ultimas(base, exp, cuantas):
    """Las últimas cifras de una potencia, sin calcularla entera.

    Los tres son enteros, y exp no puede ser negativo.
    Por ejemplo, ultimas(3, 13, 2) da 23.
    """
    return pow(base, exp, 10**cuantas)


help(ultimas)
```

```salida
Help on function ultimas in module __main__:

ultimas(base, exp, cuantas)
    Las últimas cifras de una potencia, sin calcularla entera.

    Los tres son enteros, y exp no puede ser negativo.
    Por ejemplo, ultimas(3, 13, 2) da 23.

```

```python-nuevo
`"""`: Un texto de varias líneas va entre tres comillas. Si es lo primero que hay en una función, es su explicación.
`help()`: Enseña la explicación de una función.
```

Con tres cosas basta: qué da, qué admite y un ejemplo. Los algoritmos de la web también lo llevan. Pulsa «Probarlo aquí», cambia `help(ultimas)` por `help(potencia)` y ejecútalo: avisa de los dos fallos.

### Cuándo escribir la tuya

Para números, nunca. Sí cuando lo que se multiplica es otra cosa. En la etapa 9 elevarás una tabla entera con estas mismas líneas, y servirá para saber dónde acaban cien bicis después de muchas noches.

```datos
vueltas("potencia(7, 10000)") = 14
int(100000 * __import__("math").log10(7)) + 1 = 84510
```

## Resolver

Cuatro problemas, de menos a más, y al final una función con un fallo, para romperla. No hacen falta para seguir.

### Un papel hasta la Luna

Un papel mide 0,1 mm de grueso. Si lo doblas, mide el doble. Si pudieras doblarlo todas las veces que quisieras, ¿cuántas harían falta para llegar a la Luna, que está a 384 400 km?

Para no usar decimales, mide en décimas de milímetro: el papel mide 1 y la Luna está a 3844000000000. Escribe `dobleces`, que recibe la altura y dice cuántas veces hay que doblar para alcanzarla.

```problema
clase: Usarlo
casos: dobleces(8) = 3; dobleces(9) = 4; dobleces(1) = 0; dobleces(3844000000000) = 42
tuyo: 20
pista: Hacen falta dos variables: el grosor, que empieza en 1, y las veces, que empiezan en 0.
pista: Mientras el grosor sea menor que la altura, dóblalo y suma 1 a las veces.
```

```empieza
def dobleces(altura):
    grosor = 1
    veces = 0
    return veces
```

```resuelto
def dobleces(altura):
    grosor = 1
    veces = 0
    while grosor < altura:
        grosor = grosor * 2
        veces = veces + 1
    return veces
```

42. Doblar es elevar 2 a una potencia, y las potencias crecen muchísimo más deprisa de lo que se imagina. La otra cara de lo mismo: partiendo por la mitad, desde la Luna se vuelve al papel en 42 pasos. Por eso estos algoritmos dan tan pocas vueltas.

### Los granos del ajedrez

Cuenta la leyenda que el inventor del ajedrez pidió un grano de trigo por la primera casilla, 2 por la segunda, 4 por la tercera, y así, siempre el doble, hasta la última. ¿Cuántos granos son en total? Escribe `granos`, que recibe cuántas casillas hay.

```problema
clase: Usarlo
casos: granos(1) = 1; granos(3) = 7; granos(8) = 255; granos(0) = 0; granos(64) = 18446744073709551615
tuyo: 4
pista: Lleva dos cuentas a la vez: los granos de la casilla que toca y los que hay en total.
pista: En cada vuelta suma los de esta casilla, dóblalos para la siguiente y resta una casilla.
```

```empieza
def granos(casillas):
    total = 0
    en_esta = 1
    return total
```

```resuelto
def granos(casillas):
    total = 0
    en_esta = 1
    while casillas > 0:
        total = total + en_esta
        en_esta = en_esta * 2
        casillas = casillas - 1
    return total
```

1, 3, 7, 15… Cada total es uno menos que la casilla siguiente. Así que hay un camino sin bucle: `potencia(2, casillas) - 1`. Encontrar un patrón en los resultados pequeños ahorra a veces todo el programa.

### ¿Cuántos productos hace?

En «Ejecutar» se contaban los productos: con exponente 13 son 7. Escribe `productos`, que recibe el exponente y lo dice sin calcular la potencia.

```problema
clase: Darle la vuelta
casos: productos(13) = 7; productos(1000) = 16; productos(1) = 2; productos(8) = 5; productos(0) = 0
tuyo: 5
pista: En cada vuelta siempre hay un producto, el de elevar al cuadrado. ¿Cuándo hay otro?
pista: Cuando el exponente es impar. La base no hace falta para nada: basta con las líneas del exponente y un contador.
```

```empieza
def productos(exp):
    total = 0
    while exp > 0:
        total = total + 1
        exp = exp // 2
    return total
```

```resuelto
def productos(exp):
    total = 0
    while exp > 0:
        if exp % 2 == 1:
            total = total + 1
        total = total + 1
        exp = exp // 2
    return total
```

Son pocos, pero no siempre los mínimos. Con exponente 15 hace 8, y a mano se puede con 5: 2 para calcular el cubo, y 3 más para elevar ese resultado a la quinta. Nadie conoce una forma rápida de encontrar siempre el mejor camino.

```datos
veces(5, "potencia(3, 15)") + veces(7, "potencia(3, 15)") = 8
```

### La última cifra

7²⁰²⁴ tiene 1711 cifras. ¿En cuál termina? Escribe `ultima_cifra`, que tiene que funcionar también con exponentes de cien cifras.

```problema
clase: Combinarlo
casos: ultima_cifra(7, 2024) = 1; ultima_cifra(3, 13) = 3; ultima_cifra(5, 0) = 1; ultima_cifra(12, 2) = 4; ultima_cifra(2, 10 ** 100) = 6
tuyo: 2, 5
pista: La última cifra de un número es su resto al dividir entre 10. Con el último caso, calcular primero la potencia entera es imposible: no cabría en ningún ordenador.
pista: La última cifra de 17 × 23 es la misma que la de 7 × 3. Así que, después de cada producto, puedes quedarte solo con la última.
```

```empieza
def ultima_cifra(base, exp):
    return potencia(base, exp) % 10
```

```resuelto
def ultima_cifra(base, exp):
    total = 1
    while exp > 0:
        if exp % 2 == 1:
            total = total * base % 10
        base = base * base % 10
        exp = exp // 2
    return total
```

Después de la primera vuelta solo se multiplican números de una cifra, por muy grande que sea el exponente. Con otro número en lugar del 10, esta es la cuenta que se hace al cifrar un mensaje. Python la trae hecha: `pow(7, 2024, 10)`.

```datos
len(str(7 ** 2024)) = 1711
```

### Elevar al cuadrado y listo

Esta es más corta que la de la ficha: solo parte el exponente por la mitad y eleva la base al cuadrado. En los tres casos de abajo acierta.

```rompe
casos: potencia(3, 2) = 9; potencia(2, 8) = 256; potencia(5, 1) = 5
candidatos: 2, 6; 2, 16; 1, 7; 10, 4
vale: exp >= 0 | El exponente tiene que ser 0 o más.
rompe: 2, 6
pista: ¿Qué tienen en común los exponentes de los tres casos, 1, 2 y 8?
pista: Parte por la mitad el exponente de cada uno de los cuatro. ¿En cuáles sale un impar antes de llegar al 1? Fíjate también en la base.
```

```rota
def potencia(base, exp):
    while exp > 1:
        base = base * base
        exp = exp // 2
    return base
```

La mitad de 6 es 3, que es impar: al partirlo sobra uno, y esta función lo tira. Calcula 2⁴ en lugar de 2⁶. Con 1 y 7 también se pierde algo, pero 1 por 1 siempre es 1, y no se nota.

Los exponentes 1, 2 y 8 se parten por la mitad sin que sobre nada. Los tres casos eran en realidad el mismo. Acertar en muchos casos parecidos dice poco: hay que buscarlos distintos.
