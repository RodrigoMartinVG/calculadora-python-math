# Punto flotante por dentro
funcion: cifras_binarias
entradas: num = 1, den = 10, cuantas = 12
columnas: num, cifras
resumen: Escribe una fracción en binario, cifra a cifra, para ver qué se pierde al guardarla.
aprendes: a saber qué guarda Python cuando escribes 0.1, y a comparar decimales sin llevarte sorpresas.
siguiente: Ya sabes cuánto te puedes fiar de un decimal. Ahora los vas a usar para resolver ecuaciones que no tienen fórmula.

## A mano

Escribe `0.1 + 0.2` en Python y contesta 0.30000000000000004. No es un fallo de Python: hace lo mismo casi cualquier lenguaje. Para ver de dónde sale ese 4 del final, hace falta una balanza.

Las pesas son como el binario de la etapa 2, pero hacia abajo: una de **medio** kilo, una de un **cuarto**, una de un **octavo**, una de un dieciseisavo… Hay una de cada tamaño, y los tamaños no se acaban nunca. Con ellas tienes que pesar una **décima** de kilo, 100 gramos justos.

Se prueban de mayor a menor. Si la pesa cabe, se pone y se apunta un 1. Si se pasa, se apunta un 0.

| Pesa | En gramos | ¿Cabe? | Van |
|---|---|---|---|
| 1/2 | 500 | 0 | 0 |
| 1/4 | 250 | 0 | 0 |
| 1/8 | 125 | 0 | 0 |
| 1/16 | 62,5 | 1 | 62,5 |
| 1/32 | 31,25 | 1 | 93,75 |
| 1/64 | 15,625 | 0 | 93,75 |

Ya van 93,75 gramos. La siguiente también se pasa, y la otra deja la balanza en 97,65625. Cada vez falta menos, pero **siempre falta algo**.

**Un truco, para no partir pesas.** Imagina el kilo partido en 10 trozos iguales: hay que pesar 1, y la pesa de medio kilo son 5. Preguntar si 1 llega a la mitad de 10 es lo mismo que preguntar si **el doble de 1** llega a 10. Así que, en lugar de partir la pesa, se dobla lo que queda, y siempre se compara con 10. Todo son números enteros.

**Ahora tú**, en papel: un tercio de kilo. Son 3 trozos, queda 1 y hay que llegar a 3. Dobla, mira si llega y, si llega, réstale 3. Te tiene que salir 0101, y verás que podrías seguir así toda la tarde.

```respuesta
| Queda | El doble | ¿Llega a 3? | Cifra |
|---|---|---|---|
| 1 | 2 | no | 0 |
| 2 | 4 | sí, y queda 1 | 1 |
| 1 | 2 | no | 0 |
| 2 | 4 | sí, y queda 1 | 1 |

Ha vuelto a quedar 1, como al principio. Así que **01** se repite para siempre.
```

```datos
1000 / 16 + 1000 / 32 = 93.75
1000 / 16 + 1000 / 32 + 1000 / 256 = 97.65625
cifras_binarias(1, 3, 4) = '0101'
```

## Predecir

La fracción se da partida en dos enteros: `num` arriba y `den` abajo. En el código, `num` es lo que queda por pesar.

```partes
2: La lista de cifras, vacía
3: Una vuelta por cada pesa
4: Doblar lo que queda
5: ¿Llega? Se apunta un 1 o un 0
6: Quitar lo que pesa esa pesa
7: Entregar las cifras
```

```predecir
pregunta: En `cifras_binarias(1, 5, 8)` se pesa un quinto de kilo. ¿Cuánto vale `num` después de tres vueltas?
respuesta: 3
comprobar: tras 3 num cifras_binarias(1, 5, 8)
si 8: Es el doble de 4, pero 8 ya llega a 5: falta quitárselos.
si 6: Se suma 2 cada vez en lugar de doblar. Son 1, 2, 4…
pista: Dobla tres veces, y cada vez que llegues a 5 o te pases, quita 5.
explicacion: 1, 2, 4, y el doble de 4 son 8, que llega a 5 y deja 3. Las cifras que van son 001.
```

```repaso
pregunta: Pesas {num}/{den} de kilo con pesas de 1/2, 1/4, 1/8… ¿Cuánto vale `num` después de tres vueltas?
comprobar: tras 3 num cifras_binarias({num}, {den}, {cuantas})
con: 1, 3, 8; 1, 7, 8; 2, 5, 8; 3, 10, 8; 3, 7, 8; 5, 11, 8; 1, 9, 8
pista: Empieza con {num}. Dobla tres veces y, si llegas a {den}, quita {den}.
explicacion: En cada vuelta `num` se dobla, y si llega a {den} se le quita {den}. Lo que queda es menor que {den} siempre.
```

## Ejecutar

Cada columna es una pesa. La barra es lo que queda por pesar, y la raya de puntos, el 10. La barra se dobla: si llega a la raya, sale un 1 y se le quita lo que mide la raya. Debajo queda apuntado lo que sobra.

Mira esos números de abajo: 2, 4, 8, 6… y otra vez 2. Al terminar puedes **poner y quitar pesas**, y ver cuánto falta. ¿Con cuántas llega a 0? Prueba después con 3 y 8.

```frases
2: Todavía no se ha puesto ninguna pesa.
3 si veces[3] <= cuantas and num == 0: Ya no queda nada por pesar: la pesa de 1/{2 ** veces[3]} no hace falta.
3 si veces[3] == 1: Quedan {num}/{den} de kilo. Toca la pesa de 1/2.
3 si veces[3] <= cuantas: Toca la pesa de 1/{2 ** veces[3]}. Sobraban {num}.
3: Ya se han probado las {cuantas} pesas.
4: En lugar de partir la pesa, se dobla lo que queda: {num} pasa a ser {num * 2}.
5 si den == 0: Un 0 no se puede alcanzar doblando: aquí Python se para.
5 si num >= den: {num} llega a {den}: la pesa cabe. Se apunta un {num // den}.
5: {num} no llega a {den}: la pesa se pasaría. Se apunta un 0.
6 si num >= den: Se quita lo que pesa: quedan {num % den}.
6: No se quita nada. Siguen quedando {num}.
7: Todas las cifras están en su sitio.
fin si num == 0 and 0 <= inicio["num"] < den: Devuelve {repr(cifras)}. Las pesas dan {inicio["num"]}/{den} justo: no sobra nada.
fin si 0 < inicio["num"] < den: Devuelve {repr(cifras)}. Con {cuantas} pesas todavía falta un poco para {inicio["num"]}/{den} de kilo.
fin si den > 0: Devuelve {repr(cifras)}. {inicio["num"]}/{den} no está entre 0 y 1, y con estas pesas no se puede.
```

## Entender

**Por qué no se acaba nunca.** Lo que queda es siempre un número menor que 10, así que solo puede haber diez distintos. Si nunca sale 0, antes o después vuelve uno que ya había salido, y desde ahí todo se repite. Con 1/10 es 2, 4, 8, 6 y otra vez 2: las cifras 0011, para siempre.

**No es culpa del binario.** Con las cifras de siempre pasa igual: 1/3 es 0,3333… y no termina. Con diez dedos se pueden hacer mitades y quintos, porque 10 es 2 × 5. Con el binario, solo mitades. Un tercio no lo pesa ninguno de los dos. Y una décima es la mitad de un quinto, así que con mitades solas no sale.

**Lo que hace Python.** Corta, y **redondea** la última cifra. De cada decimal guarda 53, contando desde el primer 1, y aparte dónde va la coma. Como la coma se mueve, se llama **punto flotante**. Con 0.1 toca redondear hacia arriba, y lo que se guarda se pasa un poco: es 0,10000000000000000555… No se ve, porque Python enseña solo las cifras que hacen falta para distinguirlo del siguiente.

**De dónde sale el 4.** El 0.1 está un poco pasado, y el 0.2 también. El 0.3, en cambio, se guarda un poco corto. La suma de los dos primeros cae entre ese decimal y el siguiente, y Python se queda con el siguiente.

**Un error así ha costado vidas.** En 1991, el ordenador de una batería antimisiles Patriot contaba décimas de segundo, y guardaba esa décima con 23 cifras detrás de la coma, cortadas sin redondear. Después de 100 horas encendido, el error acumulado era de 0,34 segundos. Buscó un misil donde no estaba, y murieron 28 soldados. Lo cuenta el informe que pidió el Congreso de Estados Unidos.

```datos
0.1 + 0.2 = 0.30000000000000004
0.1 .as_integer_ratio()[0] * 10 > 0.1 .as_integer_ratio()[1] = True
0.3 .as_integer_ratio()[0] * 10 < 3 * 0.3 .as_integer_ratio()[1] = True
f"{0.1:.20f}" = '0.10000000000000000555'
round(100 * 3600 * 10 * (0.1 - int(0.1 * 2**23) / 2**23), 2) = 0.34
```

```lineas
1: Define la función `cifras_binarias`. Recibe la fracción en dos enteros, `num` y `den`, y cuántas cifras se quieren.
2: Prepara un texto vacío, donde se irán pegando las cifras.
3: Repite tantas veces como cifras se piden. No hace falta saber por cuál se va.
4: Dobla lo que queda. Es lo mismo que pasar a una pesa la mitad de grande.
5: Divide sin decimales: da 1 si llega a `den` y 0 si no. Lo pega detrás de las demás.
6: Se queda con el resto: lo que sobra después de poner la pesa.
7: Entrega el texto con las cifras.
```

```python-nuevo
`str()`: Convierte un número en texto: `str(7)` es `'7'`. Con textos, `+` pega uno detrás de otro.
`for _ in range(5)`: Repetir 5 veces, sin más. El nombre `_` avisa a quien lee de que ese número no se usa.
```

## Cambiar

¿Se puede saber si una fracción se guarda justa sin mirar ninguna cifra? Escribe `es_exacta`, que recibe `num` y `den` y contesta `True` o `False`.

```cambiar
funcion: es_exacta
pista: Es exacta si llega un momento en el que no queda nada: `num` vale 0. Con `den` vueltas sobra: o ya se ha acabado, o ya se está repitiendo.
casos: es_exacta(1, 10) = False; es_exacta(3, 4) = True; es_exacta(1, 3) = False; es_exacta(5, 8) = True; es_exacta(3, 12) = True; es_exacta(0, 7) = True; es_exacta(1, 2) = True
```

```inicio
def es_exacta(num, den):
    cifras = ""
    for _ in range(den):
        num = num * 2
        cifras += str(num // den)
        num = num % den
    return cifras
```

```solucion
def es_exacta(num, den):
    for _ in range(den):
        num = num * 2 % den
    return num == 0
```

3/12 parece de las que no acaban, porque 12 es 4 × 3. Pero es lo mismo que 1/4. Esa es la regla: una vez simplificada, una fracción se acaba si abajo solo quedan doses multiplicados, como 2, 4 u 8. Por eso 0.25 y 0.5 se guardan justos, y 0.1, 0.2 y 0.3, no.

## Llevar al límite

El método es exacto, porque solo usa enteros. Los fallos vienen de pedirle fracciones para las que no tiene pesas.

```limite
cifras_binarias(1, 4, 8) = '01000000' | Exacta: un cuarto de kilo es una sola pesa. Los demás ceros sobran.
cifras_binarias(1, 1024, 8) = '00000000' | Correcto, pero engaña: parece 0. El primer 1 está en la décima cifra, y se han pedido ocho.
cifras_binarias(5, 4, 4) = '2100' | Falla. Un 2 no es una cifra del binario. 5/4 es más de un kilo, y ninguna pesa llega.
cifras_binarias(-1, 10, 6) = '-111001' | Falla. El signo se ha metido entre las cifras, y las demás tampoco son las de 1/10.
cifras_binarias(1, 0, 5) = ZeroDivisionError | Nada se puede partir en 0 trozos. Python avisa.
```

```arreglo
caso: cifras_binarias(5, 4, 4)
pista: 5/4 es un kilo entero y otro cuarto. ¿Qué parte sabe pesar ya tu función?
idea: Se separan los kilos enteros, que se escriben en binario con `a_base`, de la etapa 2. Lo que sobra es menor que 1, y de eso se encarga la oficial.
prueba: cifras_con_entero(5, 4, 4) = '1.0100'; cifras_con_entero(1, 10, 8) = '0.00011001'; cifras_con_entero(13, 2, 1) = '110.1'
```

```arreglado
cifras_con_entero
```

```arreglo
caso: cifras_binarias(-1, 10, 6)
pista: −1/10 pesa lo mismo que 1/10. Solo cambia de qué lado de la balanza se pone.
idea: Se apunta el signo aparte, se trabaja con el número en positivo y se pega al final. Python lo guarda igual: un sitio para el signo y otro para las cifras.
prueba: cifras_con_entero(-1, 10, 6) = '-0.000110'; cifras_con_entero(-5, 4, 4) = '-1.0100'
```

```arreglado
cifras_con_entero
```

Hay otros dos límites que no son de tu función, sino de **cualquier decimal** de Python:

```python
print(0.1 + 0.2 == 0.3)
print(2.0**53, 2.0**53 + 1)
```

```salida
False
9007199254740992.0 9007199254740992.0
```

El primero ya sabes de dónde sale. El segundo es lo mismo por el otro lado: con 53 cifras se puede contar de uno en uno hasta 9 007 199 254 740 992. A ese número, sumarle 1 no le hace nada: a partir de ahí solo caben los pares. Los dos se resuelven en «En la práctica».

**Ya sabes** qué hay dentro de un decimal: unas pocas cifras binarias y el sitio de la coma. No es un número con error, es un número exacto que está muy cerca del que querías.

**Hoy** lo hacen igual Python, JavaScript y casi todos los procesadores, porque siguen la misma norma, IEEE 754. Por eso en todos ellos `0.1 + 0.2` da lo mismo. Excel también, pero lo disimula: enseña 15 cifras como mucho.

## Variantes

La oficial trabaja con dos enteros, y saca tantas cifras como se le pidan. La primera variante parte del decimal que hay de verdad en la memoria. La segunda, de un solo entero.

### Con el decimal de Python

El mismo método, pero primero se divide. A partir de ahí `x` es un decimal, con sus 53 cifras y ni una más.

```variante
funcion: cifras_de_un_decimal
tipo: Escrita de otra forma
datos: 1, 10, 12; 3, 8, 6; 1, 3, 40
iguales: 0 <= num < den and 0 <= cuantas <= 40
```

```predecir
pregunta: En la oficial, lo que queda de 1/10 no llega nunca a 0. Aquí, después de 60 vueltas, ¿cuánto vale `x`?
respuesta: 0
comprobar: tras 60 x cifras_de_un_decimal(1, 10, 60)
si 1: Cuando `x` llega a 1, en esa misma vuelta se le resta 1.
pista: En cada vuelta se gasta una cifra. ¿Cuántas tiene guardadas `x`?
explicacion: Vale 0. Solo había 53 cifras guardadas, y en 60 vueltas se han gastado todas. Las últimas que salen son ceros.
```

Los ceros de delante no gastan sitio: las 53 se cuentan desde el primer 1, que es la cuarta cifra. Las dos funciones coinciden hasta la 54. En la 55, la oficial tiene un 0 y esta un 1. Ahí se ve el **redondeo**, y por eso el 0.1 de Python se pasa un poco.

Doblar un decimal y restarle 1 no pierde nada, porque es mover la coma. Así que lo que se ve es de verdad lo que hay guardado.

```datos
cifras_binarias(1, 10, 54) == cifras_de_un_decimal(1, 10, 54) = True
cifras_binarias(1, 10, 55)[54] + cifras_de_un_decimal(1, 10, 55)[54] == '01' = True
```

### Todas de una vez

En lugar de sacar las cifras de una en una, se pregunta: ¿cuántas veces cabe la pesa **más pequeña**? Con 12 pesas, la última es 1/4096, y en una décima de kilo cabe 409 veces. Ese 409, en binario, ya son todas las cifras.

```variante
funcion: cifras_de_una_vez
tipo: Otra idea
con: a_base
mide: líneas ejecutadas = todas; líneas ejecutadas = todas
datos: 1, 10, 12; 1, 3, 30; 3, 7, 100
iguales: 0 < num < den and cuantas >= 1 and num * 2**cuantas >= den
```

```predecir
pregunta: Un tercio con 4 pesas. La más pequeña es 1/16. ¿Cuántas veces cabe en un tercio?
respuesta: 5
comprobar: ultimo entero cifras_de_una_vez(1, 3, 4)
si 3: Esa es la parte de abajo de la fracción. ¿Cuántos dieciseisavos hay en un tercio?
si 6: Seis dieciseisavos ya son más que un tercio.
pista: Es 16 entre 3, sin decimales.
explicacion: Cabe 5 veces, y sobra algo. 5 en binario es 101, y con un cero delante para tener cuatro cifras, 0101.
```

Es como se guarda un decimal en la memoria: **un entero y una potencia de 2**. Tu 0.1 es 3602879701896397 entre 2 elevado a 55. No hay ninguna coma en ningún sitio, solo dos enteros. Y por eso se puede decir con exactitud cuánto vale.

```datos
2**12 // 10 = 409
0.1 == 3602879701896397 / 2**55 = True
```

### Cuál usar

| Si… | Usa |
|---|---|
| Quieres ver por qué una fracción no acaba | `cifras_binarias`. No tiene ningún error |
| Quieres ver qué guarda Python | `cifras_de_un_decimal` |
| La fracción pasa de 1, o es negativa | `cifras_con_entero` |
| Quieres el entero que se guarda | `cifras_de_una_vez` |
| Solo quieres saber si se guarda justa | `es_exacta`, la de «Cambiar» |
| Hay que comparar, o es dinero | Lo que viene ahora: `math.isclose` y `Decimal` |

## En la práctica

Nadie saca las cifras a mano. Lo que hace falta en un programa es que esos errores tan pequeños no estropeen nada.

### Lo que se usa

```python
import math
from decimal import Decimal

print(math.isclose(0.1 + 0.2, 0.3))
print(Decimal("0.1") + Decimal("0.2"))
print(f"{0.1 + 0.2:.2f}")
```

```salida
True
0.3
0.30
```

```python-nuevo
`math.isclose()`: Ya la viste con Horner. Si no se le dice otra cosa, el margen es una milmillonésima parte del número más grande.
`Decimal`: Un número con las cifras de siempre, en base 10. Se escribe entre comillas: `Decimal("0.1")` es una décima justa.
`f"{x:.2f}"`: Un decimal con dos cifras detrás de la coma, para enseñarlo: `f"{2 / 3:.2f}"` es `'0.67'`.
```

### Qué hace distinto

`math.isclose` no arregla el número: solo deja de pedir que sea idéntico. Es el margen en proporción de la ficha anterior.

`Decimal` sí cambia lo que se guarda. Usa pesas de una décima, una centésima, una milésima… y con ellas 0,1 es una sola. Un tercio sigue sin poder, y ahí también corta, a las 28 cifras. Fíjate en las comillas: cambia `Decimal("0.1")` por `Decimal(0.1)` y le das el decimal de Python, con su error ya dentro. Al final del resultado lo verás asomar.

Para el dinero hay dos caminos buenos: `Decimal`, o contar en céntimos, que son enteros, como en la etapa 4.

### Cuánto se gana

```ventaja
pregunta: Sumar cien mil precios con decimales normales, ¿cuántas veces más rápido será que con `Decimal`?
una: sumar_uno_a_uno(exactos)
otra: sumar_uno_a_uno(normales)
crece: precios
con: 100, 1000, 10000, 100000
hasta: 200000
importa: from decimal import Decimal
importa: def sumar_uno_a_uno(precios):
importa:     total = 0
importa:     for precio in precios:
importa:         total += precio
importa:     return total
prepara: normales = [0.25] * n
prepara: exactos = [Decimal("0.25")] * n
da: 1.3 a 20
al crecer: se detiene
explicacion: Unas pocas veces, y siempre las mismas. Los decimales normales los suma el procesador directamente, y los de `Decimal` los suma un programa. Para el dinero de una tienda no se nota nunca. Para simular el tiempo que hará mañana, sí.
```

### Qué límites quita

```destinos
0.1 + 0.2 == 0.3 = False → math.isclose(0.1 + 0.2, 0.3) = True | Desaparece | La pregunta buena no es si son iguales, sino si están cerca.
2.0**53 + 1 = 9007199254740992.0 → Decimal(2) ** 53 + 1 = Decimal('9007199254740993') | Desaparece | `Decimal` guarda 28 cifras. Los enteros de Python, todas.
cifras_binarias(5, 4, 4) = '2100' → (5 / 4).hex() = '0x1.4000000000000p+0' | Desaparece | Las cifras que guarda Python, en base 16. Delante, el 1 entero.
cifras_binarias(-1, 10, 6) = '-111001' → (-0.1).hex() = '-0x1.999999999999ap-4' | Desaparece | El signo va aparte. El 9 es 1001 en binario: ahí está lo que se repite.
math.isclose(0.1 + 0.2 - 0.3, 0) = False | Aparece | Al lado de 0, un margen en proporción no perdona nada. Con `abs_tol=1e-9` da `True`.
Decimal(1) / Decimal(3) * 3 = Decimal('0.9999999999999999999999999999') | Aparece | Con `Decimal`, el tercio es el que no cabe. Con decimales normales da 1.0.
```

### Una costumbre: redondear solo al final

Una tienda vende 40 cuadernos de 2,45 € y tiene que sumar el 21 % de impuestos. Aquí hay dos formas de hacerlo:

```python
en_cada_uno = 0
al_final = 0
for precio in [2.45] * 40:
    en_cada_uno += round(precio * 0.21, 2)
    al_final += precio * 0.21

print(f"{en_cada_uno:.2f} y {al_final:.2f}")
```

```salida
20.40 y 20.58
```

```python-nuevo
`round(x, 2)`: Redondear dejando dos cifras detrás de la coma: `round(3.14159, 2)` es `3.14`.
```

Son 18 céntimos de diferencia. Redondear en cada paso tira un poco cada vez. Aquí, siempre hacia el mismo lado, porque el precio se repite. Guarda todas las cifras hasta el final, y redondea solo lo que se va a enseñar. A veces una ley manda redondear en cada línea de la factura: entonces se hace, pero sabiendo que el total será otro.

```datos
round((20.58 - 20.4) * 100) = 18
```

### Cuándo escribir la tuya

Nunca, salvo para mirar dentro. Lo que se queda es la costumbre: no comparar decimales con `==`, `Decimal` o céntimos para el dinero, y redondear al final. Y cuando un resultado acabe en 0000000004, sabrás qué es y que no hay nada roto.

## Resolver

Cuatro problemas, de menos a más, y al final una función con un fallo, para romperla. No hacen falta para seguir.

### Las cifras de siempre

Una calculadora escribe 1/7 como 0,142857142857… ¿De dónde salen esas cifras? Escribe `decimales`, que recibe lo mismo que la oficial y da las cifras **en base 10**.

```problema
clase: Usarlo
casos: decimales(1, 8, 5) = '12500'; decimales(1, 3, 6) = '333333'; decimales(1, 7, 12) = '142857142857'; decimales(2, 11, 6) = '181818'; decimales(3, 4, 1) = '7'
pista: Ahora las pesas son de una décima, una centésima, una milésima… Cada una es diez veces menor que la anterior.
pista: En binario se dobla lo que queda porque la pesa siguiente es la mitad. ¿Por cuánto hay que multiplicar aquí?
```

```empieza
def decimales(num, den, cuantas):
    cifras = ""
    for _ in range(cuantas):
        num = num * 2
        cifras += str(num // den)
        num = num % den
    return cifras
```

```resuelto
def decimales(num, den, cuantas):
    cifras = ""
    for _ in range(cuantas):
        num = num * 10
        cifras += str(num // den)
        num = num % den
    return cifras
```

Es la división que se aprende en la escuela: bajar un cero es multiplicar por 10 lo que sobra. Solo cambia un número.

### El tique cuadra

Una caja compara la suma de los precios con el total del tique, y avisa si no coinciden. Pero avisa también cuando están bien: `1.1 + 2.2` no da 3.3. Escribe `cuadra`, que recibe la lista de precios y el total. Contesta `False` si hay **medio céntimo o más** de diferencia, y `True` si no.

```problema
clase: Darle la vuelta
casos: cuadra([1.1, 2.2], 3.3) = True; cuadra([0.1, 0.1, 0.1], 0.3) = True; cuadra([19.99, 5.01], 25) = True; cuadra([1.1, 2.2], 3.31) = False; cuadra([1.1, 2.2], 3.29) = False; cuadra([], 0) = True
pista: No preguntes si son iguales, sino cuánto se separan.
pista: La diferencia puede salir por arriba o por abajo. En la ficha de Herón, `abs` quitaba el signo.
```

```empieza
def cuadra(precios, total):
    return sum(precios) == total
```

```resuelto
def cuadra(precios, total):
    return abs(sum(precios) - total) < 0.005
```

Aquí el margen no va en proporción, y está bien: lo que importa es medio céntimo, tanto en un tique de 3 € como en uno de 3000. El margen lo decide el problema.

### De las cifras al número

Al revés: tienes las cifras, `'101'`, y quieres saber cuánto pesan. La primera vale 1/2, la segunda 1/4, la tercera 1/8. Escribe `valor_de`.

```problema
clase: Darle la vuelta
casos: valor_de('101') = 0.625; valor_de('0001') = 0.0625; valor_de('11') = 0.75; valor_de('') = 0; valor_de('000110011001') = 0.099853515625; valor_de('0') = 0
pista: Recorre las cifras, y lleva apuntado cuánto vale la pesa que toca.
pista: La pesa empieza en `1 / 2`, y después de cada cifra pasa a ser la mitad. Solo se suma si la cifra es `"1"`.
```

```empieza
def valor_de(cifras):
    total = 0
    pesa = 1 / 2
    return total
```

```resuelto
def valor_de(cifras):
    total = 0
    pesa = 1 / 2
    for cifra in cifras:
        if cifra == "1":
            total += pesa
        pesa = pesa / 2
    return total
```

Prueba en el laboratorio `valor_de(cifras_binarias(1, 10, 60))`. Da 0.1, y no porque las 60 cifras sean justas: la suma ya no cabe en 53 y Python la redondea al decimal más cercano, que es el mismo que el de 0.1.

### Cuántas se repiten

1/10 repite 0011: cuatro cifras. 1/3 repite dos, 01. Escribe `cuantas_se_repiten(num, den)`, que dice **cuántas cifras** tiene lo que se repite, y 0 si la fracción se acaba.

```problema
clase: Combinarlo
casos: cuantas_se_repiten(1, 10) = 4; cuantas_se_repiten(1, 3) = 2; cuantas_se_repiten(1, 8) = 0; cuantas_se_repiten(1, 7) = 3; cuantas_se_repiten(1, 100) = 20; cuantas_se_repiten(3, 28) = 3; cuantas_se_repiten(0, 5) = 0
pista: Las cifras empiezan a repetirse cuando vuelve a quedar lo mismo que ya quedó antes. Guarda en una lista todo lo que va quedando.
pista: `buscar(vistos, num)`, de la etapa 4, da el puesto en el que está, o `None` si no está. Desde ese puesto hasta el final es lo que se repite.
```

```empieza
def cuantas_se_repiten(num, den):
    vistos = []
    while buscar(vistos, num) is None:
        vistos.append(num)
        num = num * 2 % den
    return len(vistos)
```

```resuelto
def cuantas_se_repiten(num, den):
    vistos = []
    while buscar(vistos, num) is None:
        vistos.append(num)
        num = num * 2 % den
    if num == 0:
        return 0
    return len(vistos) - buscar(vistos, num)
```

El bucle termina seguro: lo que queda es siempre menor que `den`, así que no puede haber más de `den` valores distintos. Contar cuántas posibilidades hay es una forma muy buena de demostrar que algo se tiene que repetir.

### Llegar o pasarse

Quien escribió esta versión puso un `if`, para que se entendiera mejor: si lo que queda **pasa** de `den`, un 1; si no, un 0. La probó con tres fracciones.

```rompe
casos: cifras_binarias(1, 10, 12) = '000110011001'; cifras_binarias(1, 3, 6) = '010101'; cifras_binarias(2, 7, 9) = '010010010'
vale: 0 <= num < den and cuantas >= 0 | La fracción tiene que estar entre 0 y 1, y las cifras no pueden ser menos de 0.
rompe: 1, 2, 4
pista: ¿Puede quedar justo `den`, ni más ni menos?
pista: Los tres casos son fracciones que no se acaban nunca. Falta la otra clase.
```

```rota
def cifras_binarias(num, den, cuantas):
    cifras = ""
    for _ in range(cuantas):
        num = num * 2
        if num > den:
            cifras += "1"
            num = num - den
        else:
            cifras += "0"
    return cifras
```

Con 1/2, el doble de 1 es 2, que es justo lo que hace falta. Pero no se pasa, así que apunta un 0, y después va siempre por detrás: 0111. Le falta la última pesa, y le faltará siempre, por muchas que se añadan.

El empate es el caso que más se olvida. Si hay un `>` o un `<`, conviene probar con dos números iguales, y aquí solo los hay en las fracciones que se acaban.
