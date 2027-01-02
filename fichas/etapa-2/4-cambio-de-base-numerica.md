# Cambio de base numérica
funcion: a_base
entradas: n = 26, base = 2
columnas: n, cifras
observar: n % base
resumen: Escribe un número en binario, en hexadecimal o en la base que quieras.
aprendes: a armar un **texto** pieza a pieza, y a fijarte en qué lado va cada una.
siguiente: El camino contrario: de las cifras al número. Es la misma cuenta que un polinomio.

## A mano

Tienes una balanza y cinco pesas: de 1, 2, 4, 8 y 16 gramos. Quieres juntar 26 g justos. ¿Cuáles usas?

La forma torpe es probar combinaciones, y hay 32. Es mejor hacerse **siempre la misma pregunta**, empezando por la más chica: ¿hace falta la de 1? Solo si el peso es impar. 26 no lo es, así que no.

Las demás pesan 2 o más, siempre pares. Así que puedes contar de 2 en 2: 26 g son 13 grupos de 2. ¿Hace falta la de 2? Es otra vez la misma pregunta, con un número más chico:

| Quedan | Al hacer parejas, sobra | ¿Hace falta esa pesa? |
|---|---|---|
| 26 de 1 g | 0 | No |
| 13 de 2 g | 1 | Sí, la de 2 |
| 6 de 4 g | 0 | No |
| 3 de 8 g | 1 | Sí, la de 8 |
| 1 de 16 g | 1 | Sí, la de 16 |

16 + 8 + 2 = 26. En cinco preguntas, y no en 32 pruebas.

Ahora escribe un 1 por cada pesa que usas y un 0 por cada una que no, de la más grande a la más chica: **11010**. Eso es 26 en **binario**. Cuando escribes 352 haces lo mismo: 3 de cien, 5 de diez y 2 sueltos. Cada sitio vale diez veces más que el de su derecha. En binario vale el doble, y solo hay dos cifras.

**Ahora tú**, en papel, con 13. Te tienen que salir cuatro cifras.

```respuesta
| Quedan | Al hacer parejas, sobra | ¿Hace falta esa pesa? |
|---|---|---|
| 13 de 1 g | 1 | Sí, la de 1 |
| 6 de 2 g | 0 | No |
| 3 de 4 g | 1 | Sí, la de 4 |
| 1 de 8 g | 1 | Sí, la de 8 |

De la más grande a la más chica, **1101**. Y 8 + 4 + 1 = 13.
```

```datos
2 * 2 * 2 * 2 * 2 = 32
len(a_base(13, 2)) = 4
''.join(map(str, a_base(13, 2))) == '1101' = True
```

## Predecir

Lo que sobra en cada vuelta es una cifra. Para guardarlas juntas hace falta un **texto**: letras y cifras entre comillas. Se alarga con `+`, y se puede pedir una de sus letras como si fuera una casilla.

```partes
2: Preparar dónde escribir
3: ¿Queda algo por juntar?
4: La cifra es lo que sobra
5: Escribirla delante de las que ya hay
6: Seguir con los grupos
7: Entregar el texto
```

```predecir
pregunta: ¿Cuántas cifras tendrá 1000 escrito en binario?
respuesta: 10
comprobar: vueltas a_base(1000, 2)
si 4: Esas son las que tiene en base 10. En binario cada cifra vale menos, así que hacen falta más.
si 9: Cuenta también la última vuelta, cuando `n` vale 1.
pista: Sale una cifra por vuelta. ¿Cuántas veces puedes partir 1000 por la mitad, sin contar lo que sobra, hasta llegar a 0?
explicacion: Una por cada mitad: 1000, 500, 250, 125, 62, 31, 15, 7, 3 y 1. Son las mismas mitades de la potencia rápida. Las filas impares, las que se usaban, son los unos del binario.
```

```repaso
pregunta: ¿Cuántas cifras tiene {n} escrito en base {base}?
comprobar: vueltas a_base({n}, {base})
con: 100, 2; 255, 16; 255, 2; 80, 3; 81, 3; 500, 8; 65, 2
pista: Sale una cifra por vuelta. ¿Cuántas veces puedes dividir {n} entre {base}, sin contar lo que sobra, hasta llegar a 0?
explicacion: Una por cada división entre {base} hasta llegar a 0. Cuanto mayor es la base, menos cifras hacen falta.
```

## Ejecutar

Encima de cada casilla está lo que vale. Antes de colocar cada cifra te pregunta cuál es y de qué lado va.

Después prueba con 255 y base 16, que se llama **hexadecimal**. Faltan cifras, y se usan letras: la A vale 10 y la F, 15.

```frases
2: Se prepara un texto vacío. Aquí se irán juntando las cifras.
3 si n > 0: n vale {n}: todavía quedan cifras por sacar.
3: n vale {n}: el bucle termina.
4 si n % base == 1: Al repartir {n} en grupos de {base} sobra 1.
4: Al repartir {n} en grupos de {base} sobran {n % base}.
5 si not cifras: Sale un {cifra}. Es la primera cifra, la de las unidades.
5: Sale un {cifra}. Se pone delante de {cifras}.
6: Se cuentan los grupos: en {n} hay {n // base} de {base}. Se sigue con ese número.
7: Ya están todas las cifras: {cifras}.
fin si inicio["n"] > 0 and inicio["base"] == 2: Devuelve {repr(cifras)}. Las pesas suman {" + ".join(str(2 ** (len(cifras) - 1 - i)) for i, x in enumerate(cifras) if x == "1")} = {inicio["n"]}.
fin si inicio["n"] > 0 and inicio["base"] <= 16: Devuelve {repr(cifras)}. Es {inicio["n"]} escrito en base {inicio["base"]}.
```

```pregunta
4 si veces[4] <= 3 and base <= 16: ¿Qué cifra sale al repartir {n} en grupos de {base}?
opciones: {list("0123456789ABCDEF"[:base])}
respuesta: {"0123456789ABCDEF"[n % base]}
comprobar: {cifra}
acierto si n % base == 0: Son {n // base} grupos justos. No sobra nada.
acierto: {n // base} grupos de {base} son {n // base * base}. Hasta {n} sobran {n % base}.
fallo: La cifra es lo que sobra. {n // base} grupos de {base} son {n // base * base}: cuenta lo que falta hasta {n}.

5 si len(cifras) == 1 and cifra != cifras: Sale un {cifra} y ya está puesto el {cifras}. ¿De qué lado va?
opciones: {["A la izquierda", "A la derecha"]}
respuesta: {"A la izquierda"}
comprobar: {"A la izquierda" if cifras[0] == cifra else "A la derecha"}
acierto: Lo primero que sobró fueron las unidades. Lo que sobra ahora son grupos de {base}, que valen más.
fallo: A la derecha van las que valen menos. Esta cuenta grupos de {base}: vale más que la primera.
```

## Entender

**Por qué funciona.** Lo que sobra al repartir 26 de a dos es la cifra de las unidades. Los 13 grupos que se formaron son un número más chico, y con él se repite la misma pregunta. Ahora lo que sobra ya no son unidades, sino grupos de 2. Después, grupos de 4. Con otra base cambia el tamaño de los grupos, y nada más.

**Por qué salen al revés.** Las unidades son lo primero que se sabe, y se escriben a la derecha del todo. Por eso cada cifra nueva se pone delante: `cifra + cifras`, y no `cifras + cifra`.

**Por qué termina.** Al repartir entre 2 o más, `n` se achica en cada vuelta hasta llegar a 0.

**Cuánto cuesta.** Una vuelta por cifra. Un millón tiene 7 cifras en base 10, y 20 en binario.

```datos
vueltas("a_base(1000000, 10)") = 7
vueltas("a_base(1000000, 2)") = 20
```

```lineas
1: Define la función `a_base`, que recibe el número y la base.
2: Prepara un texto vacío.
3: Repite mientras quede número.
4: Calcula lo que sobra y busca su cifra en el texto: la casilla 0 tiene el 0, y la 10 tiene la A.
5: Pone la cifra nueva delante de las que ya había.
6: Sigue con la cantidad de grupos.
7: Devuelve el texto completo.
```

```python-nuevo
`""`: Es un texto. Lo que va entre comillas se guarda tal cual, y sin nada dentro está vacío.
Unir textos con `+`: Pone uno a continuación del otro: `"11" + "010"` es `"11010"`. No suma aunque parezcan números.
Una casilla de un texto: Funciona como en las listas: `"0123456789ABCDEF"[10]` es `"A"`.
```

## Cambiar

Ahora al revés: recibe un número escrito solo con unos y ceros, como 1101, y devuelve **cuánto vale** en decimal.

```cambiar
funcion: a_decimal
pista: La última cifra es `binario % 10`, y para quitarla se usa `binario // 10`. La primera que sacas vale 1; la siguiente, 2; la siguiente, 4. Hace falta un bucle.
casos: a_decimal(1101) = 13; a_decimal(11010) = 26; a_decimal(1) = 1; a_decimal(0) = 0; a_decimal(11111111) = 255
```

```inicio
def a_decimal(binario):
    total = 0
    peso = 1
    total = total + binario % 10 * peso
    return total
```

```solucion
def a_decimal(binario):
    total = 0
    peso = 1
    while binario > 0:
        total = total + binario % 10 * peso
        binario = binario // 10
        peso = peso * 2
    return total
```

Cada pesa se suma si su cifra es 1. En la ficha siguiente verás otra forma, sin necesidad de `peso`.

## Llevar al límite

El primero sale bien. Los otros tres fallan, y cada uno necesita un arreglo distinto.

```limite
a_base(255, 16) = "FF" | Correcto. Quince grupos de 16, y sobran 15.
a_base(0, 2) = "" | Falla. Debería dar 0. El bucle no empieza y el texto queda vacío.
a_base(-5, 2) = "" | Falla por lo mismo: el programa solo sabe tratar números mayores que 0.
a_base(100, 40) = IndexError | Falla, y al menos avisa. Sobran 20, y el texto de las cifras solo llega hasta la casilla 15.
```

```arreglo
caso: a_base(0, 2)
pista: ¿Cuántas vueltas da el bucle con el 0? ¿Y cuántas cifras tiene el 0?
idea: Se contesta antes de empezar. `return` termina la función, así que lo de abajo ni se lee.
prueba: a_base_con_cero(0, 2) = '0'; a_base_con_cero(26, 2) = '11010'
```

```arreglado
a_base_con_cero
```

```arreglo
caso: a_base(-5, 2)
pista: ¿Cómo escribes −5 en base 10? ¿Cambian las cifras por el signo?
idea: Las cifras de −5 son las de 5. El signo se guarda aparte, se trabaja con el número sin él, y al final se pone delante.
prueba: a_base_con_signo(-5, 2) = '-101'; a_base_con_signo(0, 2) = '0'; a_base_con_signo(-255, 16) = '-FF'
```

```arreglado
a_base_con_signo
```

```arreglo
caso: a_base(100, 40)
pista: En base 40 hacen falta 40 cifras distintas. ¿Cuántas hay en el texto de la línea 4?
idea: Hay 16. Se podrían añadir más letras, pero siempre habrá una base que no quepa. Lo que falta es decirlo claro: qué se puede pedir y qué no. Con base 1 es todavía peor, porque el bucle no terminaría nunca.
prueba: a_base_segura(100, 40) = ValueError; a_base_segura(5, 1) = ValueError; a_base_segura(-255, 16) = '-FF'
```

```arreglado
a_base_segura
```

**Ya sabes** armar un texto pieza a pieza, y convertir un problema en el mismo problema más chico. El binario vuelve en el punto flotante (etapa 5), donde verás por qué 0,1 no se puede escribir exacto con unos y ceros.

**Hoy** los colores de las páginas web se escriben así. `#FF8000` es un naranja: FF de rojo, 80 de verde y 00 de azul. En base 16, dos cifras llegan justo hasta 255, que es lo que cabe en un byte.

```datos
a_base(128, 16) = "80"
16 * 16 - 1 = 255
```

## Variantes

La oficial empieza por la pesa más chica. Compárala con la que empieza por la más grande, y con otra que divide la mitad de veces.

### Empezar por la pesa más grande

Es lo que hace casi todo el mundo con una balanza: busca la pesa más grande que no se pase, la pone, y sigue con lo que falta.

```variante
funcion: a_base_desde_la_izquierda
tipo: Otra idea
mide: vueltas = 4; vueltas = 4 + 7
datos: 26, 2; 1000, 2; 1000000, 16
iguales: n > 0 and base > 1 and base < 17
```

```predecir
pregunta: Con 26 en binario, ¿cuántas vueltas da el primer bucle, el que busca la pesa más grande?
respuesta: 4
comprobar: vueltas a_base_desde_la_izquierda(26, 2)
si 5: Con 16, el doble es 32, que ya se pasa de 26: esa vuelta no se da.
pista: Empieza en 1 y va doblando mientras no se pase: 1, 2, 4…
explicacion: De 1 a 2, a 4, a 8 y a 16. Después vienen otras cinco, una por cifra. Casi el doble que la oficial, porque primero hay que subir y después bajar.
```

A cambio, las cifras salen en su orden, y **el 0 le sale bien**: la pesa de 1 siempre está, aunque no se use.

### Una sola división por cifra

La oficial divide dos veces en cada vuelta: una para saber lo que sobra y otra para saber cuántos grupos hay. Es la misma división. `divmod` da las dos cosas a la vez.

```variante
funcion: a_base_corta
tipo: Escrita de otra forma
mide: divisiones = 4 + 6; divisiones = 4
datos: 26, 2; 1000, 2; 1000000, 16
iguales: n >= 0 and base > 1 and base < 17
```

```predecir
pregunta: Con 26 en binario, la oficial divide 10 veces. ¿Y esta?
respuesta: 5
comprobar: veces 4 a_base_corta(26, 2)
pista: Son las mismas cinco vueltas. ¿Cuántas veces se divide en cada una?
explicacion: La mitad. La condición también es más corta: `while n` es lo mismo que `while n != 0`.
```

Pero con un negativo no termina nunca. −1 entre 2 es −0,5, y Python baja siempre al entero de abajo: otra vez −1. La oficial al menos no empezaba. Más corto no quiere decir más seguro.

```python-nuevo
`divmod()`: Da a la vez el resultado de dividir y lo que sobra: `divmod(26, 16)` es `(1, 10)`.
```

### Cuál usar

| Si… | Usa |
|---|---|
| Quieres entender el método | `a_base` |
| Puede llegar un 0 | `a_base_con_cero` |
| Puede llegar cualquier entero | `a_base_con_signo` |
| La va a usar otra persona, con la base que quiera | `a_base_segura` |
| Lees un programa de otra persona | Seguramente encuentres `a_base_corta` |
| Necesitas las cifras de izquierda a derecha | `a_base_desde_la_izquierda` |
| Es para un programa tuyo | `format`, de Python. Es lo que sigue, «En la práctica» |

```datos
a_base_desde_la_izquierda(0, 2) = "0"
-1 // 2 = -1
veces(4, "a_base(26, 2)") + veces(6, "a_base(26, 2)") = 10
```

## En la práctica

Python escribe en binario y en hexadecimal sin traer nada. Y sabe volver.

### Lo que se usa

```python
format(26, "b"), format(255, "X"), int("11010", 2)
```

```salida
('11010', 'FF', 26)
```

`format` escribe y `int` lee. En los programas verás también `bin` y `hex`, que ponen delante un aviso de la base:

```python
bin(26), hex(255)
```

```salida
('0b11010', '0xff')
```

Para otras bases está `base_repr`, de [numpy](libreria/numpy). Llega hasta la 36: las diez cifras y las 26 letras.

```python
import numpy as np

np.base_repr(100, 20), np.base_repr(35, 36)
```

```salida
('50', 'Z')
```

```python-nuevo
`format()`: Escribe un valor de la forma que le digas. `"b"` es binario y `"X"`, hexadecimal.
`int()` con base: Lee un texto como un número escrito en esa base: `int("FF", 16)` es `255`.
`bin()`: El número en binario, con `0b` delante.
`hex()`: El número en hexadecimal, con `0x` delante.
`import numpy as np`: Trae `numpy` y le pone un nombre más corto.
`np.base_repr()`: El número escrito en la base que le digas, hasta la 36.
```

### Qué hace distinto

En binario, `format` **no divide**. El ordenador ya guarda todos los números con unos y ceros, así que las cifras están ahí: solo hay que leerlas. En hexadecimal las lee de cuatro en cuatro, porque 16 es 2 × 2 × 2 × 2, y cada cifra son justo cuatro unos o ceros: la F es 1111. Por eso se usa tanto: es binario, escrito cuatro veces más corto.

Tu algoritmo hace dos divisiones por cifra. Y cuando el número es muy largo, cada división también es larga.

```datos
a_base(15, 2) = "1111"
```

### Cuánto se gana

```ventaja
pregunta: Con un número de 1000 cifras, ¿cuánto más rápida será `format`?
una: a_base(m, 2)
otra: format(m, "b")
crece: cifras
con: 2, 10, 100, 1000
hasta: 3000
importa: import random
prepara: m = random.randrange(10 ** (n - 1), 10**n)
da: 100 a 5000
al crecer: se dispara
explicacion: Cientos de veces, y sigue creciendo. Con el doble de cifras, la tuya hace el doble de divisiones, y cada una cuesta más. `format` solo tiene que leer el doble.
```

### Qué límites quita

```destinos
a_base(0, 2) = '' → format(0, "b") = '0' | Desaparece | Con el 0 también escribe su cifra.
a_base(-5, 2) = '' → format(-5, "b") = '-101' | Desaparece | El signo delante, igual que tu arreglo.
a_base(100, 40) = IndexError → np.base_repr(100, 40) = ValueError | Sigue | A `numpy` se le acaban las letras en la base 36. La diferencia es que su error lo dice claro.
str(10 ** 5000) = ValueError | Aparece | Pasar un número a base 10 no es solo leerlo, y con millones de cifras puede bloquear un ordenador. Desde 2022, Python se niega a partir de 4300 cifras, para que nadie lo aproveche en un ataque. En binario no hay tope.
```

### Una costumbre: ir y volver

Si una función escribe y otra lee, juntas tienen que dejar las cosas como estaban. Eso se puede comprobar con miles de números sin saber ninguna respuesta:

```python
for n in range(1000):
    assert int(a_base(n, 2), 2) == n, n
```

```salida
ValueError: invalid literal for int() with base 2: ''
```

`range` con un solo número empieza en 0. Y ahí mismo se detiene: `int` no sabe leer un texto vacío. El fallo que viste en «Llevar al límite» aparece solo, sin que a nadie se le ocurra probarlo. Con el arreglo, los mil vuelven igual:

```python
from algoritmos.variantes import a_base_con_cero

for n in range(1000):
    assert int(a_base_con_cero(n, 2), 2) == n, n

"Los mil vuelven igual"
```

```salida
'Los mil vuelven igual'
```

Se usa con todo lo que tiene vuelta: comprimir y descomprimir, guardar y abrir, cifrar y descifrar.

### Cuándo escribir la tuya

Para bases de verdad, casi nunca. Pero la misma idea sirve cuando las «cifras» son otra cosa: las columnas de una hoja de cálculo, que son letras, o el tiempo, que va de 60 en 60. Para eso `format` no sirve. Las columnas las harás ahora, y el tiempo vuelve en la ficha siguiente.

## Resolver

Cuatro problemas, de menos a más, y al final una función con un fallo, para romperla. No hacen falta para seguir.

### ¿Cuántas pesas?

Con pesas de 1, 2, 4, 8, 16… y una sola de cada, 26 g necesitan tres: 16, 8 y 2. Escribe `pesas`, que recibe un peso en gramos y devuelve cuántas hacen falta.

```problema
clase: Usarlo
casos: pesas(26) = 3; pesas(255) = 8; pesas(1024) = 1; pesas(0) = 0; pesas(13) = 3
pista: Son los unos que tiene en binario. ¿Cuándo sale un 1 en `a_base`?
pista: No hace falta el texto. En cada vuelta, lo que sobra al dividir entre 2 es 0 o 1: súmalo.
```

```empieza
def pesas(n):
    cuantas = 0
    while n > 0:
        cuantas = cuantas + 1
        n = n // 2
    return cuantas
```

```resuelto
def pesas(n):
    cuantas = 0
    while n > 0:
        cuantas = cuantas + n % 2
        n = n // 2
    return cuantas
```

También es cuántas filas se guardaban en la multiplicación campesina. Python lo trae hecho, `(26).bit_count()`, porque los ordenadores lo necesitan a menudo: por ejemplo, para saber en cuántos unos y ceros se diferencian dos datos.

### Un color de la web

Un color son tres números de 0 a 255: rojo, verde y azul. En una página se escriben juntos, con dos cifras hexadecimales cada uno y `#` delante: 255, 128 y 0 es `"#FF8000"`. Escribe `color`, que recibe los tres números y devuelve ese texto.

```problema
clase: Usarlo
casos: color(255, 128, 0) = "#FF8000"; color(0, 0, 0) = "#000000"; color(9, 16, 171) = "#0910AB"; color(255, 255, 255) = "#FFFFFF"
pista: Prueba el código como está con el negro, que es 0, 0, 0. ¿Cuántas cifras salen, y cuántas tendrían que salir?
pista: Siempre son dos: `n // 16` es la primera y `n % 16`, la segunda. Cada una se busca en `"0123456789ABCDEF"`.
```

```empieza
def color(rojo, verde, azul):
    return "#" + dos_cifras(rojo) + dos_cifras(verde) + dos_cifras(azul)


def dos_cifras(n):
    return a_base(n, 16)
```

```resuelto
def color(rojo, verde, azul):
    return "#" + dos_cifras(rojo) + dos_cifras(verde) + dos_cifras(azul)


def dos_cifras(n):
    cifras = "0123456789ABCDEF"
    return cifras[n // 16] + cifras[n % 16]
```

Sin el 0 de delante, 9, 16 y 171 darían `"#910AB"`, y nadie sabría dónde acaba cada color. Por eso, cuando los números van pegados, todos ocupan lo mismo.

### Las columnas de una hoja de cálculo

Las columnas se llaman A, B, C… hasta la Z. Después vienen AA, AB, AC… hasta ZZ, y luego AAA. ¿Cómo se llama la columna 703? Escribe `columna`, que recibe el número y devuelve el nombre.

```problema
clase: Darle la vuelta
casos: columna(1) = "A"; columna(26) = "Z"; columna(27) = "AA"; columna(703) = "AAA"; columna(52) = "AZ"; columna(16384) = "XFD"
pista: Parece base 26, pero no hay ninguna letra que valga 0. Prueba el código como está con 26: ¿qué saca, y qué debería sacar?
pista: Quita 1 antes de dividir. Así la A pasa a ser la casilla 0 y la Z, la 25. Y hay que hacerlo en cada vuelta, no solo al principio.
```

```empieza
def columna(n):
    letras = ""
    while n > 0:
        letras = "ABCDEFGHIJKLMNOPQRSTUVWXYZ"[n % 26] + letras
        n = n // 26
    return letras
```

```resuelto
def columna(n):
    letras = ""
    while n > 0:
        n = n - 1
        letras = "ABCDEFGHIJKLMNOPQRSTUVWXYZ"[n % 26] + letras
        n = n // 26
    return letras
```

XFD es la última columna de Excel, la 16 384. Es un número muy redondo, pero solo en binario: un 1 y 14 ceros.

### Capicúa en dos idiomas

585 se lee igual en los dos sentidos. Y en binario es 1001001001, que también. Escribe `doble_capicua`, que contesta `True` si un número es capicúa en base 10 y en base 2.

```problema
clase: Combinarlo
casos: doble_capicua(585) = True; doble_capicua(9) = True; doble_capicua(33) = True; doble_capicua(121) = False; doble_capicua(10) = False; doble_capicua(27) = False
pista: `a_base` ya te da el número como texto en las dos bases. Falta saber si un texto es igual al revés.
pista: En `a_base` cada cifra nueva se pone delante. Si recorres un texto con `for letra in texto` y pones cada letra delante, sale al revés.
```

```empieza
def doble_capicua(n):
    if es_capicua(a_base(n, 10)):
        return es_capicua(a_base(n, 2))
    else:
        return False


def es_capicua(texto):
    al_reves = ""
    return al_reves == texto
```

```resuelto
def doble_capicua(n):
    if es_capicua(a_base(n, 10)):
        return es_capicua(a_base(n, 2))
    else:
        return False


def es_capicua(texto):
    al_reves = ""
    for letra in texto:
        al_reves = letra + al_reves
    return al_reves == texto
```

Lo que en `a_base` había que cuidar, que las cifras salen al revés, aquí es justo lo que se busca. 121 es capicúa en base 10 y no en binario. Y 27, que en binario es 11011, al revés. Que un número sea capicúa depende de cómo lo escribas.

```datos
a_base(16384, 2).count("0") = 14
a_base(27, 2) = "11011"
(26).bit_count() = 3
```

### Diez cifras son suficientes

Esta función saca las cifras igual que la de la ficha. Solo cambia el texto del que las toma, que es más corto.

```rompe
casos: a_base(10, 2) = '1010'; a_base(100, 8) = '144'; a_base(255, 10) = '255'
vale: n >= 0 and 2 <= base <= 16 | La base va de 2 a 16, y el número no puede ser negativo.
rompe: 255, 16
pista: ¿Cuántas cifras distintas hacen falta en base 2? ¿Y en base 16?
pista: No basta con que la base sea grande: alguna cifra tiene que pasarse del 9.
```

```rota
def a_base(n, base):
    cifras = ""
    while n > 0:
        cifra = "0123456789"[n % base]
        cifras = cifra + cifras
        n = n // base
    return cifras
```

255 en base 16 es `FF`, y cada F vale 15. Se pide la casilla 15 de un texto que acaba en la 9, y Python se queja. La base sola no lo decide: con 100 y 16 acierta, porque las cifras son un 6 y un 4.

Cada dato que recibe la función tiene sus extremos, y también hay que probarlos juntos.
