# Raíz por el método de Herón
funcion: heron
entradas: x = 20, lado = 10
columnas: lado, otro
resumen: Calcula una raíz cuadrada con sus decimales, a partir de un intento cualquiera.
aprendes: a mejorar una respuesta mala hasta que ya no importe lo que falta, y a decidir cuándo parar.
siguiente: Has usado un margen porque los decimales casi nunca dan justo. Ahora verás por qué, con las cifras delante.

## A mano

Quieres un huerto cuadrado que mida 20 metros cuadrados. ¿Cuánto tiene de lado?

Con 4 metros salen 16, y falta terreno. Con 5 salen 25, y sobra. En la etapa 1 bastaba con decir 4. Ahora también importa lo que hay detrás de la coma.

La forma torpe es ir cifra a cifra. Pruebas 4,1, 4,2, 4,3… hasta pasarte; después 4,41, 4,42… y así con cada una. Para tener diez cifras hacen falta 49 pruebas.

**Hay otra forma, y empieza por equivocarse.** Marca un rectángulo cualquiera que mida 20: por ejemplo, 10 de largo por 2 de ancho. No es un cuadrado, pero ya dice algo: 10 es demasiado y 2 es demasiado poco. El lado que buscas está entre los dos. Pues prueba con el promedio, 6, y repite:

| Un lado | El otro, para que mida 20 | El promedio |
|---|---|---|
| 10 | 2 | 6 |
| 6 | 3,3333 | 4,6667 |
| 4,6667 | 4,2857 | 4,4762 |
| 4,4762 | 4,4681 | 4,4721 |

En cuatro cuentas tienes 4,4721, y las cinco cifras son buenas.

**Ahora tú**, en papel: un huerto de 12 metros cuadrados, empezando con un lado de 6. Haz dos vueltas. Te tiene que salir 3,5.

```respuesta
| Un lado | El otro, para que mida 12 | El promedio |
|---|---|---|
| 6 | 2 | 4 |
| 4 | 3 | 3,5 |

De verdad son 3,4641: con dos vueltas ya falla menos de cuatro centímetros.
```

```datos
sum(int(c) + 1 for c in f"{20 ** 0.5:.15f}"[2:11]) = 49
((6 + 12 / 6) / 2 + 12 / ((6 + 12 / 6) / 2)) / 2 = 3.5
0 < 3.5 - 12**0.5 < 0.04 = True
```

## Predecir

Falta decidir cuándo parar. La raíz de 20 no se acaba nunca, así que `lado * lado` no dará 20 justo. Lo que se hace es dejar un **margen**: se para cuando la diferencia es tan chica que ya no importa. Aquí, una diezmilmillonésima parte de `x`.

```partes
2: ¿Falta todavía para que sea un cuadrado?
3: El otro lado del rectángulo
4: Probar con el promedio
5: Dar la respuesta
```

```predecir
pregunta: En `heron(16, 2)`, el primer rectángulo tiene un lado de 2. ¿Cuánto valdrá `lado` después de la primera vuelta?
respuesta: 5
comprobar: tras 1 lado heron(16, 2)
si 8: Ese es el otro lado del rectángulo: 16 entre 2. Falta hacer el promedio.
si 4: Ahí llegará, porque 4 × 4 son 16. Pero no en una sola vuelta.
pista: Mide 16 y un lado es 2. ¿Cuánto mide el otro? Después, la mitad de lo que sumen.
explicacion: El otro lado mide 8, y el promedio de 2 y 8 es 5. Se empezó por debajo de la raíz, que es 4, y ahora se está por encima.
```

```repaso
pregunta: Buscas la raíz de {x} y empiezas con un lado de {lado}. ¿Cuánto vale `lado` después de una vuelta?
comprobar: tras 1 lado heron({x}, {lado})
con: 24, 4; 60, 6; 40, 4; 36, 2; 21, 3; 100, 2; 27, 3
pista: Un rectángulo que mide {x} y tiene un lado de {lado}. ¿Cuánto mide el otro? Falta el promedio.
explicacion: El otro lado es {x} entre {lado}, y el nuevo `lado` es el promedio de los dos.
```

## Ejecutar

El rectángulo mide siempre 20 y se va volviendo cuadrado. Debajo, cada intento con todas sus cifras: en azul, las que ya son buenas. Fíjate en cuántas hay más en cada vuelta.

Después vuelve al principio y **arrastra su lado**. Con 10 son 5 vueltas. ¿Con cuál bastan 3?

```frases
2 si abs(lado * lado - x) > 1e-10 * x: {round(lado, 6)} × {round(lado, 6)} = {round(lado * lado, 6)}. Se busca {x}: hay que seguir.
2: {round(lado, 6)} × {round(lado, 6)} da {x}, o se aleja tan poco que no importa. El bucle termina.
3 si lado * lado > x > 0: Un lado de {round(lado, 6)} es demasiado largo. Para que mida {x}, el otro será demasiado corto.
3: Con un lado de {round(lado, 6)}, ¿cuánto tiene que medir el otro para que salgan {x}?
4 si x > 0: La raíz está entre {round(min(otro, lado), 6)} y {round(max(otro, lado), 6)}. Se prueba con el promedio.
4: Se prueba con el promedio de {round(otro, 6)} y {round(lado, 6)}.
5: Los dos lados ya son casi iguales. El resultado está en lado.
fin si x == 0 < lado: Devuelve {lado}. Es casi 0, pero no es 0.
fin si lado < 0: Devuelve {lado}. Multiplicado por sí mismo también da {x}.
fin si lado > 0: Devuelve {lado}. Un huerto cuadrado de {x} metros cuadrados mide {round(lado, 2)} metros de lado.
```

## Entender

**Por qué se acerca.** El rectángulo mide siempre 20. Si los dos lados fueran más largos que el del cuadrado, mediría más; si los dos fueran más cortos, menos. Así que siempre hay uno que se pasa y otro que se queda corto, y la respuesta está atrapada entre los dos. El promedio cae en medio: descarta al menos la mitad del hueco.

**Por qué al final llega de golpe.** Cuando los dos lados ya se parecen, el promedio acierta mucho más que la mitad. En la segunda vuelta el error es de unas 2 décimas; en la tercera, de 4 milésimas, y en la cuarta, de 2 millonésimas. En cada vuelta hay más o menos el **doble de cifras buenas**.

El motivo es que cada vuelta multiplica el error **por sí mismo**, y luego lo divide entre el doble del lado. Con un error de 6 eso no ayuda gran cosa. Pero una centésima por una centésima es una diezmilésima: donde había dos ceros, ahora hay cuatro.

**Por qué hace falta un margen.** Python guarda unas 16 cifras de cada decimal. Con esas, el número que mejor sirve es 4,47213595499958, y multiplicado por sí mismo da 20,000000000000004. Si el bucle esperara a que diera 20 justo, no acabaría nunca.

**Cuánto cuesta.** Empezando en 10, 5 vueltas. Empezando en 1000, 12: al estar lejos, cada vuelta solo parte por la mitad.

Herón de Alejandría lo explicó hace casi dos mil años con la raíz de 720. Como 27 × 27 son 729, empezó por 27, y en una sola vuelta llegó a 26 y cinco sextos: multiplicado por sí mismo se pasa en 1/36. Si se quiere afinar más, dice, se repite la cuenta con el número nuevo. Eso es el bucle.

```datos
round(heron(20, 10) - 20 ** 0.5, 9) = 0.0
vueltas("heron(20, 10)") = 5
vueltas("heron(20, 1000)") = 12
abs((14 / 3 - 20 ** 0.5) ** 2 / (2 * 14 / 3) - (94 / 21 - 20 ** 0.5)) < 1e-12 = True
abs((27 + 720 / 27) / 2 - 26 - 5 / 6) < 1e-12 = True
```

```lineas
1: Define la función `heron`. Recibe `x`, el número del que se busca la raíz, y `lado`, el primer intento.
2: Repite mientras el cuadrado de `lado` se aleje de `x` más de lo permitido. `abs` quita el signo: da igual si se pasa o si no llega.
3: Calcula el otro lado del rectángulo que mide `x`.
4: El nuevo intento es el promedio de los dos lados.
5: El error ya no importa: entrega el lado.
```

```python-nuevo
`1e-10`: Es 0,0000000001: un 1 en el décimo lugar detrás de la coma. `1e-10 * x` es una diezmilmillonésima parte de `x`.
Un margen, `abs(a - b) > 0.001`: Con decimales no se pregunta si dos números son iguales, sino si están bastante cerca.
```

## Cambiar

¿Cuánto se gana empezando cerca? Convierte la función en `vueltas_de_heron`, que hace lo mismo pero devuelve **cuántas vueltas** ha dado.

```cambiar
funcion: vueltas_de_heron
pista: Hace falta un contador que empiece en 0 y suba una vez por vuelta. Lo que se devuelve es el contador, no el lado.
casos: vueltas_de_heron(20, 10) = 5; vueltas_de_heron(20, 4.5) = 3; vueltas_de_heron(20, 1000) = 12; vueltas_de_heron(1000000, 900) = 4; vueltas_de_heron(1000000, 1) = 14; vueltas_de_heron(9, 3) = 0
```

```inicio
def vueltas_de_heron(x, lado):
    while abs(lado * lado - x) > 1e-10 * x:
        otro = x / lado
        lado = (lado + otro) / 2
    return lado
```

```solucion
def vueltas_de_heron(x, lado):
    vueltas = 0
    while abs(lado * lado - x) > 1e-10 * x:
        otro = x / lado
        lado = (lado + otro) / 2
        vueltas = vueltas + 1
    return vueltas
```

Para la raíz de un millón, empezar en 1 cuesta 14 vueltas y empezar en 900, solo 4. Empezar mal no estropea el resultado: solo lo retrasa.

## Llevar al límite

Este algoritmo aguanta números de hasta unas 300 cifras. Lo que no aguanta es que no haya respuesta.

```limite
heron(9, 3) = 3 | Correcto, sin entrar en el bucle: el primer intento ya era un cuadrado.
heron(10 ** 40, 1) = 1e+20 | La raíz de un número de 41 cifras en 71 vueltas. `1e+20` es un 1 seguido de 20 ceros.
heron(9, -9) = -3.0 | Correcto: es la otra raíz. −3 por −3 también da 9.
heron(20, 0) = ZeroDivisionError | Ningún rectángulo con un lado de 0 puede medir 20. Python avisa.
heron(0, 1) = 1.1113793747425387e-162 | Falla. Debería ser 0. El margen es una parte de `x`, y cualquier parte de 0 es 0: no perdona nada. Da 538 vueltas, partiendo por la mitad.
heron(-4, 1) = LIMITE | No termina nunca. Un cuadrado no puede medir −4, así que ningún lado se acerca.
```

```arreglo
caso: heron(0, 1)
pista: No hay que calcular nada. ¿Cuál es la raíz de 0?
idea: El 0 se contesta aparte, antes de empezar. Es el único número en el que un margen en proporción no sirve.
prueba: heron_seguro(0, 1) = 0; heron_seguro(20, 10) = 4.472135954999956
```

```arreglado
heron_seguro
```

```arreglo
caso: heron(-4, 1)
pista: No hay ninguna respuesta buena que dar. ¿Qué se hace cuando pasa eso?
idea: Se niega a contestar, y lo dice antes de gastar ninguna vuelta. Un error enseguida es mejor que un programa que no acaba.
prueba: heron_seguro(-4, 1) = ValueError
```

```arreglado
heron_seguro
```

**Ya sabes** mejorar una respuesta mala una y otra vez, y pararte cuando el error ya no importa. Casi todas las fichas de esta etapa hacen lo mismo: cambia cómo se mejora.

**Hoy** la raíz es una operación más del procesador, como sumar. Pero la idea de Herón sirve para muchas otras ecuaciones, y volverá dentro de unas fichas con el nombre de Newton.

## Variantes

La oficial va cada vez más deprisa. Las dos primeras van siempre al mismo paso, y así se nota cuánto es eso.

### Cifra a cifra

La forma torpe del comienzo. Se avanza de uno en uno hasta pasarse; después, de décima en décima; después, de centésima en centésima…

```variante
funcion: raiz_cifra_a_cifra
tipo: Punto de partida
mide: vueltas = 3; pruebas = 4 + 6
datos: 20, 10; 2, 1; 1000, 30
iguales: x > 0 and lado > 0
```

```predecir
pregunta: En `raiz_cifra_a_cifra(20, 10)`, `paso` vale 1 en la primera vuelta del bucle de fuera. ¿Cuánto vale `lado` cuando se acaba esa vuelta?
respuesta: 4
comprobar: tras 1 lado raiz_cifra_a_cifra(20, 10)
si 5: 5 × 5 son 25, que se pasa de 20.
si 9: Solo ha bajado una vez. El `while` de la línea 4 repite hasta que deja de pasarse.
pista: Baja de uno en uno desde 10 mientras su cuadrado se pase de 20.
explicacion: Baja 9, 8, 7, 6, 5 y 4, y ahí se queda, porque 4 × 4 ya no se pasa. La parte entera es 4. Las otras diez vueltas buscan un decimal cada una.
```

Con 20 y 10, Herón da 5 vueltas y esta hace 77 pruebas. Aquí cada cifra cuesta lo mismo que la anterior. Con Herón, la última vuelta trae más cifras que todas las demás juntas.

```datos
veces(4, "raiz_cifra_a_cifra(20, 10)") + veces(6, "raiz_cifra_a_cifra(20, 10)") = 77
```

### Por mitades

La búsqueda de la etapa 1, ahora con decimales. La raíz está entre 0 y `lado`, así que aquí `lado` tiene que pasarse. Se prueba el del medio y se descarta una mitad.

```variante
funcion: raiz_por_mitades
tipo: Otra idea
datos: 20, 10; 2, 2; 1000, 32
iguales: lado > 0 and lado * lado > x > 0
```

```predecir
pregunta: En `raiz_por_mitades(20, 16)` se busca entre 0 y 16. ¿Cuánto vale `lado` después de tres vueltas?
respuesta: 6
comprobar: tras 3 lado raiz_por_mitades(20, 16)
si 4: 4 × 4 son 16, que no se pasa de 20: ese es el nuevo `bajo`. ¿Cuál es el siguiente medio?
si 8: Eso es después de la primera. Quedan dos.
pista: Los medios son 8, 4 y 6. De cada uno, mira si su cuadrado se pasa de 20: si se pasa, es el nuevo `lado`.
explicacion: 8 se pasa y 6 también, así que `lado` acaba en 6. El 4 no se pasa, y es el nuevo `bajo`. La raíz queda entre 4 y 6.
```

Da unas 35 vueltas, siempre a una cifra cada tres o cuatro. Es más lenta, pero no necesita saber nada de rectángulos: le basta con «me paso» o «no me paso». Por eso sirve para casi cualquier ecuación, y será la tercera ficha de esta etapa.

```datos
vueltas("raiz_por_mitades(20, 10)") = 35
```

### Sin elegir un margen

¿Y por qué una diezmilmillonésima, y no otra cosa? Esta versión no elige. Después del primer promedio, los intentos solo bajan. Cuando el siguiente ya no baja, es que no quedan más decimales.

```variante
funcion: heron_sin_margen
tipo: Para casos difíciles
datos: 20, 10; 2, 1; 0.0001, 1
iguales: x > 0 and lado > 0
```

```predecir
pregunta: En `heron_sin_margen(16, 4)`, el primer intento ya es la raíz. ¿Cuántas vueltas da el bucle?
respuesta: 0
comprobar: vueltas heron_sin_margen(16, 4)
si 1: Se calculan dos promedios antes del bucle. ¿Cumplen la condición para entrar?
pista: Calcula `lado` y `mejor` con las líneas 2 y 3. ¿Es `mejor` menor que `lado`?
explicacion: El otro lado también mide 4, y el promedio de 4 y 4 es 4. Como `mejor` no es menor que `lado`, no entra.
```

La primera cuenta va fuera del bucle porque es la única que puede subir: si se empieza en 1, el promedio con 20 es 10,5. A partir de ahí se está siempre por encima de la raíz. Llega hasta la última cifra que Python puede guardar, o hasta la de al lado, sin que nadie diga cuántas quiere.

```datos
heron_sin_margen(20, 10) = 4.47213595499958
```

### Cuál usar

| Si… | Usa |
|---|---|
| Quieres entender el método, o cambiarlo | `heron`. Lo que manda está en dos líneas |
| Puede llegar un 0 o un negativo | `heron_seguro` |
| Quieres todas las cifras que caben | `heron_sin_margen` |
| No hay fórmula, solo sabes si te pasas | `raiz_por_mitades` |
| Lo haces a mano, sin saber dividir decimales | `raiz_cifra_a_cifra` |
| Es para un programa tuyo | `math.sqrt`. Se ve «En la práctica» |

## En la práctica

Ya viste `math.sqrt` en la etapa 1, para no usarla. Ahora sí toca.

### Lo que se usa

```python
import math

math.sqrt(20), 20**0.5, math.hypot(3, 4)
```

```salida
(4.47213595499958, 4.47213595499958, 5.0)
```

```python-nuevo
`x**0.5`: Elevar a un medio es otra forma de pedir la raíz. No hace falta traer nada.
`math.hypot()`: La diagonal de un rectángulo, con sus dos lados: `math.hypot(3, 4)` es la raíz de 3 × 3 + 4 × 4.
```

### Qué hace distinto

No hay que darle ningún primer intento, ni elegir un margen. La hace el procesador en una sola operación, y la norma que siguen todos (IEEE 754) le exige el decimal más cercano que exista. La tuya se para cuando llega al margen, así que las últimas cifras cambian: 4,472135954999956 en lugar de 4,47213595499958.

```datos
heron(20, 10) = 4.472135954999956
```

### Cuánto se gana

```ventaja
pregunta: Con un 1 seguido de 300 ceros, y empezando por el propio número, ¿cuánto más rápida será `math.sqrt`?
una: heron(x, x)
otra: math.sqrt(x)
crece: ceros
con: 1, 10, 100, 300
hasta: 300
importa: import math
prepara: x = 10.0**n
da: 300 a 20000
al crecer: se dispara
explicacion: Unas mil veces. Python tarda lo mismo con todos, y la tuya empieza cada vez más lejos: con 300 ceros da 502 vueltas, y casi todas son para acercarse. Un buen primer intento lo arreglaría.
```

```datos
vueltas("heron(10.0 ** 300, 10.0 ** 300)") = 502
```

### Qué límites quita

```destinos
heron(0, 1) = 1.1113793747425387e-162 → math.sqrt(0) = 0.0 | Desaparece | Da 0 justo.
heron(-4, 1) = LIMITE → math.sqrt(-4) = ValueError | Avisa | Se niega a contestar, igual que con el arreglo.
heron(20, 0) = ZeroDivisionError → math.sqrt(20) = 4.47213595499958 | Desaparece | No hay primer intento que elegir mal.
heron(10 ** 400, 10 ** 200) = OverflowError → math.sqrt(10 ** 400) = OverflowError | Sigue | Un decimal no pasa de unas 300 cifras. Para números así está `math.isqrt`, que no usa decimales.
```

### Una costumbre: el margen, en proporción

El de tu función es `1e-10 * x`: crece con el número. Parece más fácil poner `1e-10` a secas, y casi siempre va bien. Hasta que el número es muy chico:

```python
def heron_con_margen_fijo(x, lado):
    while abs(lado * lado - x) > 1e-10:
        lado = (lado + x / lado) / 2
    return lado


heron_con_margen_fijo(1e-12, 1), heron(1e-12, 1)
```

```salida
(7.673035239652207e-06, 1.0000000000000052e-06)
```

La raíz buena es una millonésima, 0,000001. Con el margen fijo sale casi ocho veces más, sin ningún aviso: el margen era más grande que el propio número. Un milímetro es poco error al medir un campo, y muchísimo al medir una hormiga. Cambia `heron_con_margen_fijo(1e-12, 1), heron(1e-12, 1)` por `heron_con_margen_fijo(20, 10), heron(20, 10)` y las dos dan lo mismo.

Con un número enorme pasa lo contrario: el margen fijo pide más cifras de las que caben en un decimal. `heron_con_margen_fijo(2e10, 1)` no termina nunca.

### Cuándo escribir la tuya

La raíz, nunca. Pero el esquema es tuyo para siempre: un intento, una forma de mejorarlo y un margen para parar. Lo usan los programas que resuelven lo que no tiene fórmula, y es lo que queda de esta etapa.

## Resolver

Cuatro problemas, de menos a más, y al final una función con un fallo, para romperla. No hacen falta para seguir.

### ¿Pasa por la puerta?

Has comprado un tablero cuadrado que no cabe de pie ni de lado por la puerta. Queda probar **en diagonal**. En una puerta de 2 metros de alto por 0,9 de ancho, la diagonal al cuadrado es 2 × 2 + 0,9 × 0,9. Escribe `cabe`, que recibe el alto y el ancho de la puerta y el lado del tablero, y dice si pasa.

```problema
clase: Usarlo
casos: cabe(2, 0.9, 2.1) = True; cabe(2, 0.9, 2.2) = False; cabe(2, 0.9, 1.9) = True; cabe(3, 4, 4.9) = True; cabe(3, 4, 5.1) = False
pista: Conoces la diagonal multiplicada por sí misma. ¿Qué función da el número que hay detrás?
pista: `heron` pide también un primer intento, y vale cualquiera: por ejemplo, el alto. Después se compara con el tablero.
```

```empieza
def cabe(alto, ancho, tablero):
    return tablero < alto
```

```resuelto
def cabe(alto, ancho, tablero):
    diagonal = heron(alto * alto + ancho * ancho, alto)
    return tablero < diagonal
```

Hay una forma más corta, sin ninguna raíz: comparar los cuadrados, `tablero * tablero < alto * alto + ancho * ancho`. Si solo quieres saber cuál es mayor, la raíz sobra.

### Lo que crece cada año

Una web tuvo un año el doble de visitas que el anterior. Al siguiente, se multiplicaron por ocho. ¿Por cuánto se multiplicaron **de media** cada año? No es 5: con dos años multiplicando por 5 tendría 25 veces más, y solo tiene 2 × 8 = 16. Escribe `crecimiento_medio`, que recibe por cuánto se multiplicaron el primer año y el segundo, y devuelve la media.

```problema
clase: Usarlo
casos: crecimiento_medio(2, 8) = 4; crecimiento_medio(1, 9) = 3; crecimiento_medio(3, 0.75) = 1.5; crecimiento_medio(1.5, 1.5) = 1.5
pista: Buscas un número que, multiplicado dos veces, dé lo mismo que los dos crecimientos juntos.
pista: Es un rectángulo de 2 por 8, y quieres el cuadrado que mide lo mismo.
```

```empieza
def crecimiento_medio(primero, segundo):
    return (primero + segundo) / 2
```

```resuelto
def crecimiento_medio(primero, segundo):
    return heron(primero * segundo, primero)
```

Lo que se suma tiene un promedio, y lo que se multiplica, otro. Este se llama **media geométrica**. Es la que hay que usar con intereses, precios y todo lo que crece en porcentaje.

### La arista de un cubo

Un depósito con forma de cubo tiene que guardar 27 metros cúbicos. ¿Cuánto mide de arista? Empieza con una caja cualquiera que mida eso: la base, un cuadrado de `lado` por `lado`, y el alto, el que haga falta. Escribe `arista(x, lado)`.

```problema
clase: Darle la vuelta
casos: arista(27, 1) = 3; arista(1000, 5) = 10; arista(2, 1) = 1.2599210498948732; arista(0.125, 1) = 0.5; arista(64, 4) = 4
pista: Con una base de `lado` por `lado`, el alto es `x / (lado * lado)`. En la condición también hay tres lados que multiplicar.
pista: El promedio ahora es de tres medidas: el largo, el ancho y el alto. Dos de ellas son iguales.
```

```empieza
def arista(x, lado):
    while abs(lado * lado - x) > 1e-10 * x:
        otro = x / lado
        lado = (lado + otro) / 2
    return lado
```

```resuelto
def arista(x, lado):
    while abs(lado * lado * lado - x) > 1e-10 * x:
        alto = x / (lado * lado)
        lado = (lado + lado + alto) / 3
    return lado
```

La misma idea, con una caja en lugar de un rectángulo. Y sigue doblando las cifras buenas en cada vuelta. Con cuatro lados sale la raíz cuarta, aunque ya no se pueda dibujar.

### Notas parecidas

Dos grupos tienen un 5 de media. En uno, todos sacaron 5; en el otro, la mitad un 1 y la otra mitad un 9. Escribe `dispersion`, que dice **cuánto se separan** las notas de su media. Se calcula así: lo que se aleja cada nota, al cuadrado; el promedio de todos esos cuadrados; y la raíz de ese promedio.

```problema
clase: Combinarlo
casos: dispersion([1, 9]) = 4; dispersion([5, 5, 5]) = 0; dispersion([2, 4, 4, 4, 5, 5, 7, 9]) = 2; dispersion([6, 8, 7, 7]) = 0.7071067811865476
pista: Hacen falta dos recorridos: uno para la media, que puede ser `sum(notas) / len(notas)`, y otro para sumar los cuadrados.
pista: Lo que se aleja una nota es `nota - media`, y al cuadrado, `(nota - media) ** 2`. La raíz se busca al final, una sola vez.
```

```empieza
def dispersion(notas):
    media = sum(notas) / len(notas)
    return media
```

```resuelto
def dispersion(notas):
    media = sum(notas) / len(notas)
    total = 0
    for nota in notas:
        total += (nota - media) ** 2
    return heron(total / len(notas), 1)
```

Se llama **desviación típica**, y Python la trae en `statistics.pstdev`. Se eleva al cuadrado para que los que se quedan cortos no se compensen con los que se pasan. Y se saca la raíz para volver a hablar en puntos, y no en puntos al cuadrado.

Con todas las notas iguales sale casi 0, y no 0. Es el límite que ya conoces, y se quita igual: con `heron_seguro`.

### Se acerca desde arriba

Quien escribió esta versión se fijó en que los intentos siempre bajan: 10, 6, 4,67… Así que lo que sobra nunca es negativo, y quitó el `abs`.

```rompe
casos: heron(20, 10) = 4.472135954999956; heron(9, 9) = 3.0; heron(1000000, 5000) = 1000.0000000107445
vale: x > 0 and lado > 0 | Los dos datos tienen que ser mayores que 0.
rompe: 20, 1
pista: Sin `abs`, ¿qué hace la condición si el cuadrado se queda corto?
pista: En los tres casos se empieza por encima de la raíz. ¿Y si no?
```

```rota
def heron(x, lado):
    while lado * lado - x > 1e-10 * x:
        otro = x / lado
        lado = (lado + otro) / 2
    return lado
```

Con un primer intento más chico que la raíz, lo que sobra es negativo, no entra en el bucle y devuelve el intento tal cual. Es verdad que los intentos bajan siempre, pero **a partir del segundo**.

Con una distancia pasa siempre lo mismo: si no se le quita el signo, un error muy grande por debajo parece mejor que uno pequeño por encima. Conviene probar por los dos lados.
