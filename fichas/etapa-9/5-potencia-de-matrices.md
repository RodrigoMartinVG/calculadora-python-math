# Potencia de matrices
con: identidad
funcion: potencia_matriz
entradas: a = [[8, 3], [2, 7]], n = 6
resumen: Dada una tabla que dice qué pasa en un paso, da la que dice qué pasa después de muchos.
aprendes: a usar un algoritmo que ya tienes con otra clase de datos, cambiando solo la operación.

## A mano

Una ciudad tiene bicis de alquiler en dos sitios, el centro y la playa. Cada noche:

- De cada 10 que había en el centro, 8 se quedan y 2 acaban en la playa.
- De cada 10 que había en la playa, 7 se quedan y 3 acaban en el centro.

| | Del centro | De la playa |
|---|---|---|
| **Al centro** | 8 | 3 |
| **A la playa** | 2 | 7 |

Hoy están las 100 en el centro. Mañana habrá 80, y 20 en la playa. **¿Y pasado mañana?**

1. De las 80 del centro se quedan 64.
2. De las 20 de la playa vuelven 6.
3. Son **70** en el centro, y 30 en la playa.

Con esa cuenta se llega a la noche que quieras, de una en una. Pero también se puede hacer una tabla **de dos noches**: de cada 100 del centro, a los dos días hay 70 en el centro y 30 en la playa; de cada 100 de la playa, 45 y 55. Esa tabla es la primera multiplicada por sí misma. Y si multiplicas la de dos noches por sí misma, sale la de cuatro.

**Ahora tú.** Tienes la tabla de una noche, la de dos y la de cuatro. ¿Cuáles usas para saber qué pasa en seis noches?

```respuesta
**La de dos y la de cuatro**, multiplicadas, porque 2 + 4 son 6. Es el atajo de la potencia rápida, con tablas en lugar de números. De las 100 bicis quedan unas 61 en el centro.
```

```datos
100 * 8 // 10 = 80
80 * 8 // 10 = 64
20 * 3 // 10 = 6
potencia_matriz([[8, 3], [2, 7]], 2) == [[70, 45], [30, 55]] = True
round(100 * potencia_matriz([[0.8, 0.3], [0.2, 0.7]], 6)[0][0]) = 61
```

## Predecir

Ya conoces este código. Es la **potencia rápida** de la etapa 1: elevar al cuadrado, y multiplicar solo cuando toca. Lo que cambia es qué se multiplica. Donde había un 1 está la identidad, y donde había un `*`, `producto`.

```partes
1-2: La tabla que no cambia nada
5: Cero noches: todo sigue igual
6: Mientras queden noches
7-8: Si toca, se suman las de esta tabla
9-10: La mitad de noches, y una tabla que vale por el doble
11: La tabla de todas las noches
```

```predecir
pregunta: Con 50 bicis en cada sitio, ¿cuántas habrá en el centro después de la primera noche?
respuesta: 55
comprobar: da (8 * 50 + 3 * 50) // 10
si 40: Esas son las que se quedan. ¿Y las que vuelven de la playa?
si 50: El centro pierde 2 de cada 10, y la playa, 3 de cada 10. No se compensan.
si 45: Esas son las de la playa.
pista: Las que se quedan, y las que llegan.
explicacion: Se quedan 40 y llegan 15.
```

```predecir
pregunta: Las 100 empiezan en la playa, y pasan muchísimas noches. ¿Cuántas acaba habiendo en el centro?
respuesta: 60
comprobar: da round(100 * potencia_matriz([[8, 3], [2, 7]], 60)[0][1] / 10**60)
si 30: Esas son las de la primera noche. Después siguen llegando.
si 50: Entonces se irían 10 del centro y llegarían 15. Todavía no está en equilibrio.
si 100: Cada noche el centro pierde 2 de cada 10. No se pueden quedar todas.
pista: Se para cuando se van tantas como llegan. ¿Cuándo son iguales 2 de cada 10 del centro y 3 de cada 10 de la playa?
explicacion: Con 60 en el centro se van 12, y de las 40 de la playa llegan otras 12. Y da igual dónde empezaran.
```

```repaso
pregunta: ¿Cuál es el segundo número de la primera fila de `potencia_matriz({a}, {n})`?
comprobar: da potencia_matriz({a}, {n})[0][1]
con: [[1, 1], [0, 1]], 5; [[1, 1], [1, 0]], 4; [[0, 1], [1, 0]], 3; [[1, 2], [0, 1]], 3; [[1, 1], [1, 1]], 4; [[2, 1], [0, 2]], 2; [[1, 3], [0, 1]], 3
pista: Multiplica la tabla por sí misma, y mira si hay que volver a hacerlo.
explicacion: Fíjate en lo que cambia de una vez a la siguiente: casi siempre hay una regla más corta.
```

## Ejecutar

Dos barras: las bicis que hoy están en el centro y las que están en la playa. Lo azul es la parte que acaba en el centro. Debajo, las noches que llevas.

Al principio las dos barras no se parecen en nada. Mira qué les pasa.

```frases
2: Hace la identidad. Son cero noches: las del centro, en el centro, y las de la playa, en la playa.
5: Todavía no ha pasado ninguna noche.
6 si n > 0: Queda un {n}. Sigue.
6: No queda nada. Ha terminado.
7 si n % 2 == 1: {n} es impar: las noches de `a` hacen falta.
7: {n} es par: las noches de `a` no hacen falta ahora.
8 si veces[7] == 1: A las noches que llevaba les añade las de `a`, que es una.
8: A las noches que llevaba les añade las de `a`, que son {2 ** (veces[7] - 1)}.
9: Pasa a la mitad, sin contar lo que sobra.
10: Multiplica `a` por sí misma. Valía por {2 ** (veces[10] - 1)}, y ahora vale por {2 ** veces[10]}.
11: Aquí están todas las noches.
fin si inicio["a"] == [[8, 3], [2, 7]] and inicio["n"] == 6: Devuelve 2 filas. De cada millón de bicis del centro, 606 250 están en el centro a la sexta noche. De cada millón de la playa, 590 625.
fin: Devuelve {len(valor)} {"fila" if len(valor) == 1 else "filas"}. Es la tabla de {inicio["n"]} pasos.
```

```pregunta
8 si veces[8] == 2 and len(a) == 2: `total` lleva {inicio["n"] % 2 ** (veces[7] - 1)} noches, y `a` vale por {2 ** (veces[7] - 1)}. ¿Cuántas llevará ahora?
opciones: {sorted({inicio["n"] % 2 ** veces[7], (inicio["n"] % 2 ** (veces[7] - 1)) * 2 ** (veces[7] - 1), 2 ** veces[7]})}
respuesta: {inicio["n"] % 2 ** veces[7]}
comprobar: {next(k for k in range(200) if potencia_matriz(inicio["a"], k) == luego(9)["total"])}
acierto: Sí. Las tablas se multiplican, y las noches se suman: unas van detrás de otras.
fallo si dicha == 2 ** veces[7]: Esas serían las de `a` por sí misma. Aquí va detrás de `total`.
fallo: Las tablas se multiplican, pero las noches no. Pasan unas, y después las otras.
```

Prueba con `[[0, 1], [1, 0]]`, que cada noche las cambia todas de sitio. ¿Se igualan alguna vez?

## Entender

**Por qué se puede.** En la etapa 1, 3¹³ se hacía con tres trozos, 3¹, 3⁴ y 3⁸, y daba lo mismo cómo se agruparan. Para eso solo hace falta que la operación deje agrupar: que (a × b) × c sea lo mismo que a × (b × c). Las tablas dejan. Lo que no dejan es cambiar el orden, y aquí no importa, porque todas son la misma.

**Por qué se igualan.** La diferencia entre las dos barras empieza siendo de 100, y cada noche se queda en la mitad: 50, 25, 12 y media… A la décima ya no llega a una bici entre mil. Lo que hubiera al principio se olvida, y solo queda la tabla.

```python
una_noche = [[8, 3], [2, 7]]
for n in [1, 2, 4, 8, 16]:
    del_centro, de_la_playa = potencia_matriz(una_noche, n)[0]
    print(n, 100 * del_centro / 10**n, 100 * de_la_playa / 10**n)
```

```salida
1 80.0 30.0
2 70.0 45.0
4 62.5 56.25
8 60.15625 59.765625
16 60.0006103515625 59.99908447265625
```

Esto se llama **cadena de Márkov**. Andréi Márkov la probó en 1913 con un libro de Pushkin: contó a mano veinte mil letras, y con qué frecuencia venía una vocal detrás de otra, o detrás de una consonante. En la etapa 14 harás una echando a suertes cada paso.

```lineas
1: Una función pequeña, para hacer la identidad del tamaño que haga falta.
2: Un 1 donde la fila y la columna coinciden, y un 0 en lo demás.
4: Define la función. Recibe la tabla de un paso, y cuántos pasos.
5: Empieza por la tabla que no cambia nada.
6: Mientras quede algo del exponente.
7: ¿Es impar?
8: Junta los pasos que llevaba con los de `a`.
9: Se queda con la mitad, sin decimales.
10: `a` pasa a valer por el doble de pasos.
11: Devuelve la tabla de todos.
```

## Cambiar

Los números crecen muy deprisa: con mil pasos tienen cientos de cifras. A menudo solo interesan las últimas. Escribe `potencia_con_resto`, que recibe además un número `m`, mayor que 1, y devuelve la tabla con lo que sobra al dividir cada número entre `m`.

Quitarlo al final no arregla nada: habrías calculado antes los números enormes.

```cambiar
funcion: potencia_con_resto
pista: Después de cada producto hay que quedarse con el resto. Hay dos productos. El resto de una tabla es `[[x % m for x in fila] for fila in tabla]`.
casos: potencia_con_resto([[1, 1], [1, 0]], 10, 10) = [[9, 5], [5, 4]]; potencia_con_resto([[1, 1], [1, 0]], 10**6, 1000) = [[501, 875], [875, 626]]; potencia_con_resto([[8, 3], [2, 7]], 5, 100) = [[50, 25], [50, 75]]; potencia_con_resto([[1, 1], [1, 0]], 0, 10) = [[1, 0], [0, 1]]
```

```inicio
def potencia_con_resto(a, n, m):
    total = identidad(len(a))
    while n > 0:
        if n % 2 == 1:
            total = producto(total, a)
        n = n // 2
        a = producto(a, a)
    return total
```

```solucion
def potencia_con_resto(a, n, m):
    total = identidad(len(a))
    while n > 0:
        if n % 2 == 1:
            total = [[x % m for x in fila] for fila in producto(total, a)]
        n = n // 2
        a = [[x % m for x in fila] for fila in producto(a, a)]
    return total
```

El segundo caso es un millón de pasos. Sin el resto, los números tendrían más de 200 000 cifras.

## Llevar al límite

```limite
potencia_matriz([[1, 1], [1, 0]], 0) == [[1, 0], [0, 1]] = True | Correcto. Cero pasos no cambian nada, y la tabla que no cambia nada es la identidad.
potencia_matriz([[0, 1], [1, 0]], 101) == [[0, 1], [1, 0]] = True | Correcto. Cada noche cambian todas de sitio. Aquí no hay equilibrio: con un número par de noches vuelven, y con uno impar, no.
len(str(potencia_matriz([[1, 1], [1, 0]], 1000)[0][1])) = 209 | Correcto, y con todas sus cifras. Los enteros de Python crecen lo que haga falta.
potencia_matriz([[1, 1], [1, 0]], -1) == [[1, 0], [0, 1]] = True | Falla. Un paso hacia atrás no es quedarse quieto. El bucle no empieza, porque −1 no es mayor que 0, y no avisa.
```

```arreglo
caso: potencia_matriz([[1, 1], [1, 0]], -1) == [[1, 0], [0, 1]]
pista: ¿Qué tabla da un paso hacia atrás? La hiciste en la ficha anterior.
idea: La inversa. Ir tres pasos hacia atrás es dar tres pasos hacia delante con la que los deshace.
prueba: potencia_con_vuelta([[1, 1], [1, 0]], -1) == [[0, 1], [1, -1]] = True; potencia_con_vuelta([[1, 1], [1, 0]], 3) == [[3, 2], [2, 1]] = True; potencia_con_vuelta([[1, 1], [1, 0]], 0) == [[1, 0], [0, 1]] = True; potencia_con_vuelta([[1, 2], [2, 4]], -1) = ValueError
cuesta: Si la tabla no tiene inversa, hacia atrás no se puede ir, y lo dice.
```

```arreglado
potencia_con_vuelta
```

**Ya sabes** reconocer un algoritmo que ya tenías dentro de un problema que parecía nuevo. Es lo que más tiempo ahorra al programar.

**Hoy** se usa en todo lo que cambia a pasos y no recuerda más que el último: cuántos coches habrá en cada barrio, cómo crece una población con jóvenes y adultos, si mañana lloverá sabiendo si llueve hoy. Y en 1998 dos estudiantes ordenaron con esto las páginas de internet. El último problema de «Resolver» es ese.

## Variantes

La primera es la que se te ocurriría. La segunda es la misma idea, contada al revés.

### De una en una

Una noche detrás de otra, sin saltos.

```variante
funcion: potencia_matriz_de_una_en_una
tipo: Punto de partida
mide: productos = 8 + 10; productos = 4
datos: [[8, 3], [2, 7]], 6; [[1, 1], [1, 0]], 100; [[1, 1], [1, 0]], 1000
iguales: n >= 0 and len(a) == len(a[0])
```

```predecir
pregunta: La oficial hace 16 productos para llegar al paso 1000. ¿Cuántos hace esta?
respuesta: 1000
comprobar: veces 4 potencia_matriz_de_una_en_una([[1, 1], [1, 0]], 1000)
si 999: Empieza en la identidad, así que también multiplica la primera vez.
si 16: Esos son los de la que da saltos.
pista: Uno por cada paso.
explicacion: Uno por noche. Para mil millones de noches, la de los saltos hace menos de 60.
```

Tiene algo bueno: pasa por todas las noches. Si quieres dibujar cómo cambia el reparto, es la que necesitas.

### Preguntando por la mitad

Para saber qué pasa en 1000 noches, pregunta qué pasa en 500, y lo multiplica por sí mismo. Se llama a sí misma hasta llegar a cero.

```variante
funcion: potencia_matriz_recursiva
tipo: Escrita de otra forma
mide: productos = 8 + 10; productos = 5 + 7
datos: [[8, 3], [2, 7]], 6; [[1, 1], [1, 0]], 100; [[1, 1], [1, 0]], 1000
iguales: n >= 0 and len(a) == len(a[0])
```

```predecir
pregunta: Para llegar al paso 1000, ¿cuántas llamadas hace, contando la primera y la de `n = 0`?
respuesta: 11
comprobar: abiertas potencia_matriz_recursiva([[1, 1], [1, 0]], 1000)
si 1000: Cada vez se queda en la mitad, no en uno menos.
si 16: Esos son los productos: en cada llamada hay uno o dos.
pista: 1000, 500, 250, 125, 62… ¿Cuántas hasta el 0?
explicacion: 1000, 500, 250, 125, 62, 31, 15, 7, 3, 1 y 0.
```

Hace los mismos productos. Muchos la entienden antes, porque dice lo que hace: «la mitad, dos veces, y una más si es impar».

### Cuál usar

| Si… | Usa |
|---|---|
| Quieres saber qué pasa tras muchos pasos | `potencia_matriz` |
| Quieres ver todos los pasos de en medio | `potencia_matriz_de_una_en_una`, guardando cada uno |
| Te cuesta seguir la oficial | `potencia_matriz_recursiva` |
| Solo importan las últimas cifras | `potencia_con_resto`, la de «Cambiar» |
| Hay que ir hacia atrás | `potencia_con_vuelta`, el arreglo de «Llevar al límite» |
| Es para un programa de verdad | `np.linalg.matrix_power`, si los números no son enormes. Es lo que sigue, «En la práctica» |

## En la práctica

NumPy la trae hecha, y con el mismo método.

### Lo que se usa

```python
import numpy as np

una_noche = np.array([[0.8, 0.3], [0.2, 0.7]])
seis = np.linalg.matrix_power(una_noche, 6)
print(seis.round(3))
print((seis @ [100, 0]).round(1))
```

```salida
[[0.606 0.591]
 [0.394 0.409]]
[60.6 39.4]
```

```python-nuevo
`np.linalg.matrix_power()`: Eleva una matriz a un número entero. Con uno negativo, usa la inversa.
```

La segunda cuenta es la que más se usa: la tabla por una lista, y sale el reparto. Si empiezas con 100 y 0, son los de la primera columna.

### Qué hace distinto

Nada importante: también eleva al cuadrado, y multiplica cuando toca. Va más deprisa porque cada producto lo hace una librería escrita para eso.

Lo que sí cambia son los números. Los de NumPy tienen un tamaño fijo, y los de Python, no.

### Cuánto se gana

```ventaja
pregunta: Con una tabla de 40 por 40 y 100 pasos, ¿cuánto más rápida será `matrix_power`?
una: potencia_matriz(a, 100)
otra: np.linalg.matrix_power(np.array(a), 100).tolist()
margen: 0.000001
crece: filas
con: 2, 10, 40
hasta: 80
importa: import random
importa: import numpy as np
prepara: random.seed(1)
prepara: a = [[random.random() / n for _ in range(n)] for _ in range(n)]
da: 20 a 1000
al crecer: se dispara
explicacion: Los dos hacen casi los mismos productos: la tuya, diez, y NumPy, ocho, porque se ahorra la identidad y el último cuadrado. Cada uno, con 40 por 40, son 64 000 multiplicaciones: en Python van de una en una.
```

### Qué límites quita

```destinos
potencia_matriz([[1, 1], [1, 0]], -1) == [[1, 0], [0, 1]] = True → np.linalg.matrix_power([[1, 1], [1, 0]], -1).tolist() == [[0, 1], [1, -1]] = True | Desaparece | Con un exponente negativo calcula antes la inversa.
int(np.linalg.matrix_power(np.array([[1, 1], [1, 0]], dtype=np.int64), 93)[0, 1]) = -6246583658587674878 | Aparece | Tendría que ser 12 200 160 415 121 876 738. No cabe, da la vuelta y sale negativo, **sin avisar**.
```

### Una costumbre: no escribir dos veces lo mismo

`potencia` y `potencia_matriz` tienen las mismas líneas. Si mañana encuentras un fallo en una, tendrás que acordarte de arreglar la otra. Lo que cambia son dos cosas: por dónde se empieza y qué es multiplicar. Se pueden recibir como datos:

```python
def elevar(base, n, nada, juntar):
    total = nada
    while n > 0:
        if n % 2 == 1:
            total = juntar(total, base)
        n = n // 2
        base = juntar(base, base)
    return total

print(elevar(3, 13, 1, lambda x, y: x * y))
print(elevar([[1, 1], [1, 0]], 13, [[1, 0], [0, 1]], producto))
print(elevar("ja", 5, "", lambda x, y: x + y))
```

```salida
1594323
[[377, 233], [233, 144]]
jajajajaja
```

La tercera no la había pensado nadie, y funciona. Pero no lo hagas demasiado pronto. Con dos trozos parecidos, espera. **Cuando aparezca el tercero**, ya sabrás qué es lo que cambia de verdad.

### Cuándo escribir la tuya

Cuando los números sean enteros y grandes, o cuando solo interesen las últimas cifras: NumPy no sabe quedarse con el resto a cada paso. Con decimales, `matrix_power`.

## Resolver

Cuatro problemas, de menos a más, y al final una función con un fallo, para romperla.

### Las bicis de la playa

Escribe `en_la_playa`, que recibe cuántas bicis hay hoy en el centro, cuántas en la playa y cuántas noches pasan, y dice cuántas habrá en la playa, redondeando.

```problema
clase: Usarlo
casos: en_la_playa(100, 0, 1) = 20; en_la_playa(100, 0, 2) = 30; en_la_playa(0, 100, 1) = 70; en_la_playa(50, 50, 30) = 40; en_la_playa(1000, 0, 0) = 0; en_la_playa(200, 300, 4) = 206
pista: La fila de la playa es la segunda. Este código cuenta las que venían del centro. ¿Y las que ya estaban en la playa?
pista: Falta sumar la otra casilla de esa fila por las de la playa: `tabla[1][1] * playa`.
```

```empieza
def en_la_playa(centro, playa, noches):
    tabla = potencia_matriz([[8, 3], [2, 7]], noches)
    return round((tabla[1][0] * centro) / 10**noches)
```

```resuelto
def en_la_playa(centro, playa, noches):
    tabla = potencia_matriz([[8, 3], [2, 7]], noches)
    return round((tabla[1][0] * centro + tabla[1][1] * playa) / 10**noches)
```

La empresa quiere tener siempre bicis en el centro. Con esta cuenta sabe cuántas tendrá que llevar en furgoneta.

### Las últimas cifras de un Fibonacci enorme

Cada número de Fibonacci es la suma de los dos anteriores. Eso también es una tabla: `[[1, 1], [1, 0]]` da el siguiente y guarda el de ahora. Elevada a n, el segundo número de la primera fila es el de Fibonacci número n.

Escribe `final_de_fibonacci`, que dice las últimas cuatro cifras del número n. Tiene que poder con `n = 10**15`.

```problema
clase: Usarlo
casos: final_de_fibonacci(7) = 13; final_de_fibonacci(10) = 55; final_de_fibonacci(0) = 0; final_de_fibonacci(1000) = 8875; final_de_fibonacci(10**15) = 6875
pista: Este código es el de siempre, y va bien. Pero va de uno en uno, y en mil billones de pasos no acaba nunca. Un paso es la tabla. ¿Qué son n pasos?
pista: La tabla elevada a n. Escribe el bucle de «Cambiar» dentro de tu función, con `m = 10_000`, y devuelve `total[0][1]`.
```

```empieza
def final_de_fibonacci(n):
    este, siguiente = 0, 1
    for _ in range(n):
        este, siguiente = siguiente, (este + siguiente) % 10_000
    return este
```

```resuelto
def final_de_fibonacci(n):
    m = 10_000
    a = [[1, 1], [1, 0]]
    total = identidad(2)
    while n > 0:
        if n % 2 == 1:
            total = [[x % m for x in fila] for fila in producto(total, a)]
        n = n // 2
        a = [[x % m for x in fila] for fila in producto(a, a)]
    return total[0][1]
```

De uno en uno, a mil millones de pasos por segundo, tardaría once días. Así son cincuenta vueltas.

### ¿Cuántas veces hasta volver?

Una tabla puede ser un giro, o una manera de barajar. Hay algunas que, repetidas, lo dejan todo como al principio: girar un cuarto de vuelta, a las cuatro veces. Escribe `cuantas_para_volver`, que recibe una tabla y dice cuántas veces hay que aplicarla. Si a las 100 no ha vuelto, `None`.

```problema
clase: Darle la vuelta
casos: cuantas_para_volver([[0, -1], [1, 0]]) = 4; cuantas_para_volver([[1, 1], [-1, 0]]) = 6; cuantas_para_volver([[1, 0], [0, 1]]) = 1; cuantas_para_volver([[1, 1], [0, 1]]) = None; cuantas_para_volver([[0, 1, 0, 0, 0], [1, 0, 0, 0, 0], [0, 0, 0, 0, 1], [0, 0, 1, 0, 0], [0, 0, 0, 1, 0]]) = 6
pista: ¿Qué tabla es «como al principio»? Este código la compara con la de partida, que es la de haberla aplicado una vez.
pista: Hay que compararla con la identidad. Y se empieza a mirar en la primera vez, no en la segunda.
```

```empieza
def cuantas_para_volver(a):
    total = a
    for veces in range(2, 101):
        total = producto(total, a)
        if total == a:
            return veces
    return None
```

```resuelto
def cuantas_para_volver(a):
    total = identidad(len(a))
    for veces in range(1, 101):
        total = producto(total, a)
        if total == identidad(len(a)):
            return veces
    return None
```

El último caso baraja cinco cartas: dos se cambian entre sí y tres dan vueltas. Las dos vuelven cada 2 veces, y las tres, cada 3. Todas a la vez, cada 6. Aquí no sirve dar saltos: hay que mirar todas las veces, una por una.

### Las páginas más importantes

Internet, en pequeño: tres páginas que se enlazan. Imagina a mucha gente que va de una a otra pulsando enlaces al azar. A la larga, el reparto deja de moverse, como el de las bicis. **La página con más gente es la más importante.** Con esto empezó Google.

La tabla dice a dónde va la gente de cada página, por columnas, y todas las columnas suman lo mismo. Escribe `reparto_final`, que devuelve de cada 100 personas cuántas acaban en cada página. Sin esperar: con un sistema.

Si no se mueve, lo que llega a cada página, menos lo que había, es 0.

```problema
clase: Combinarlo
casos: reparto_final([[8, 3], [2, 7]]) = [60, 40]; reparto_final([[0, 0, 2], [1, 0, 0], [1, 2, 0]]) = [40, 20, 40]; reparto_final([[5, 5], [5, 5]]) = [50, 50]; reparto_final([[0, 2, 2, 0], [0, 0, 0, 1], [1, 0, 0, 1], [1, 0, 0, 0]]) = [40, 10, 30, 20]
pista: Las filas del sistema están bien, y todas dan 0. Pero también las cumple que no haya nadie en ninguna parte. ¿Qué falta por decir?
pista: Que entre todas suman 100. Es una fila más, con un 1 en cada columna: `filas + [[1] * n]`, y `[0] * n + [100]`.
```

```empieza
def reparto_final(a):
    n = len(a)
    de_cada = sum(fila[0] for fila in a)
    filas = [list(fila) for fila in a]
    for i in range(n):
        filas[i][i] -= de_cada
    return resolver(filas, [0] * n)
```

```resuelto
def reparto_final(a):
    n = len(a)
    de_cada = sum(fila[0] for fila in a)
    filas = [list(fila) for fila in a]
    for i in range(n):
        filas[i][i] -= de_cada
    return resolver(filas + [[1] * n], [0] * n + [100])
```

Con las bicis, 60 y 40, sin pasar ninguna noche. ¿Y con dos páginas que solo se enlazan a sí mismas, `[[1, 0], [0, 1]]`? Cada uno se queda donde estaba, y el reparto depende de cómo empezara. `resolver` se detiene y lo dice: hay infinitas soluciones.

Y con dos que solo se enlazan entre sí, `[[0, 1], [1, 0]]`, da 50 y 50, aunque la gente vaya y venga sin parar nunca. Es el reparto que no se movería, si se llegara a él.

### Cada número por su cuenta

Quien escribió esta versión pensó que elevar una tabla es elevar todos sus números. En los tres casos de abajo acierta.

```rompe
casos: potencia_matriz([[2, 0], [0, 3]], 3) = [[8, 0], [0, 27]]; potencia_matriz([[8, 3], [2, 7]], 1) = [[8, 3], [2, 7]]; potencia_matriz([[1, 0], [0, 1]], 5) = [[1, 0], [0, 1]]
rompe: [[1, 1], [0, 1]], 2
vale: n >= 1 and len(a) > 0 and all(len(f) == len(a) for f in a) | La tabla tiene que tener tantas filas como columnas, y el exponente tiene que ser 1 o más.
pista: En las tres, los sitios no se mezclan, o solo pasa una noche.
pista: Haz que algo pueda ir de un sitio a otro, y dale tiempo a volver.
```

```rota
def potencia_matriz(a, n):
    return [[x**n for x in fila] for fila in a]
```

Con las bicis y dos noches diría que se quedan en el centro 64 de cada 100. Son las que no se movieron ninguna de las dos. **Faltan las que se fueron y volvieron.**

Cuando los de fuera de la diagonal son 0, nada pasa de un sitio a otro, y entonces sí vale. Es un atajo que existe de verdad: hay quien busca primero cómo mirar la tabla para que quede así.
