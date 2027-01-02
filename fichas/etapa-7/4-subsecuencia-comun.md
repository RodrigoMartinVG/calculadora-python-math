# Subsecuencia común
funcion: subsecuencia
entradas: a = "ABCD", b = "BXDA"
columnas: i, largo
resumen: Encuentra lo que dos textos comparten en el mismo orden. Es lo que hace un programa cuando enseña qué ha cambiado.
aprendes: a rellenar una tabla con dos entradas, y a volver por ella para saber cómo se llegó.
siguiente: Aquí las letras se quedan o se van. En la siguiente también se pueden cambiar por otras, y sale lo que usa un corrector.

## A mano

Ayer guardaste una lista de recados. Hoy la has abierto y está así:

| Ayer | Hoy |
|---|---|
| **A.** Comprar pan | **B.** Llamar al banco |
| **B.** Llamar al banco | **X.** Regar las plantas |
| **C.** Ir a correos | **D.** Recoger el abrigo |
| **D.** Recoger el abrigo | **A.** Comprar pan |

**¿Qué ha cambiado?** Un programa que enseña los cambios pone un − a las líneas que se han quitado y un + a las que se han puesto. A las que siguen ahí, y en el mismo orden, no les pone nada. Cuantas menos marcas, mejor se entiende.

Prueba a quedarte con la **A**. Hoy está la última, así que ninguna de las otras puede quedarse: iban detrás, y ahora van delante. Son seis marcas. Prueba ahora con la **B** y la **D**: se quedan dos, y las marcas son cuatro.

¿Hay alguna manera mejor? Para estar seguro, haz la pregunta con listas más cortas, y apunta cuántas líneas se quedan:

| | nada | B | BX | BXD | BXDA |
|---|---|---|---|---|---|
| **nada** | 0 | 0 | 0 | 0 | 0 |
| **A** | 0 | 0 | 0 | 0 | 1 |
| **AB** | 0 | 1 | 1 | 1 | 1 |
| **ABC** | 0 | 1 | 1 | 1 | 1 |
| **ABCD** | 0 | | | | |

**Ahora tú.** Rellena la última fila. Mira siempre la última letra de cada lista. Si es la misma, se queda. Si no, una de las dos sobra: prueba sin una, prueba sin la otra, y elige lo mejor. ¿Dónde están en la tabla esas dos respuestas?

```respuesta
| | nada | B | BX | BXD | BXDA |
|---|---|---|---|---|---|
| **ABCD** | 0 | 1 | 1 | 2 | 2 |

Las dos respuestas son las casillas de al lado: **la de arriba**, sin la última de ayer, y **la de la izquierda**, sin la última de hoy. Con «BXD» la última es la misma, así que se mira en diagonal y se suma 1.
```

```datos
len(subsecuencia("ABCD", "B")) = 1
len(subsecuencia("ABCD", "BX")) = 1
len(subsecuencia("ABCD", "BXD")) = 2
len(subsecuencia("ABCD", "BXDA")) = 2
```

## Predecir

Cada letra puede ser una línea de un archivo, o una letra de verdad: la tabla es la misma. Aquí serán letras, que ocupan menos. `largo[i][j]` es la casilla de la tabla: cuántas se quedan si solo se miran las `i` primeras de `a` y las `j` primeras de `b`.

```partes
2: La tabla, llena de ceros
3-4: Fila a fila, casilla a casilla
5-6: La misma letra: se queda
7-8: Distinta: lo mejor sin una o sin la otra
9-10: Empezar a volver, desde la última casilla
11-14: Esta se queda
15-18: Esta no: seguir por donde vino
19: Lo que comparten
```

```predecir
pregunta: ¿Cuántas letras tiene `subsecuencia("gato", "rata")`?
respuesta: 2
comprobar: da len(subsecuencia("gato", "rata"))
si 3: En «rata» hay dos aes, pero en «gato» solo una. Cada letra se usa una vez.
si 1: La «a» está en las dos. ¿Hay alguna más que vaya detrás en las dos?
si 4: La «g» no está en «rata».
pista: Busca letras que estén en las dos. Y comprueba que en las dos vayan en el mismo orden.
explicacion: La «a» y la «t», que en las dos palabras van en ese orden. No tienen por qué estar seguidas.
```

```repaso
pregunta: ¿Cuántas letras tiene `subsecuencia({a}, {b})`?
comprobar: da len(subsecuencia({a}, {b}))
con: "casa", "saca"; "perro", "cero"; "martes", "mareas"; "nota", "tono"; "plato", "pato"; "lunes", "sueño"; "recordar", "acordarse"
pista: Las letras no tienen que estar seguidas, pero sí en el mismo orden en las dos.
explicacion: Son las letras que se pueden dejar en las dos palabras, tachando las demás, para que quede lo mismo.
```

## Ejecutar

Hay una fila por cada letra de `a` y una columna por cada letra de `b`. La casilla que toca se rellena mirando a sus vecinas: la de arriba, la de la izquierda y la que está entre las dos, en diagonal.

Cuando la tabla está llena empieza la vuelta. Sigue el camino: cada vez que va en diagonal ha encontrado una letra que se queda.

```frases
2: Prepara la tabla, llena de ceros. Tiene una fila y una columna de más, para cuando todavía no hay ninguna letra.
3 si veces[3] == 1: Va a rellenar la tabla fila a fila, una por cada letra de «{a}».
3 si veces[3] == len(a) + 1: La fila de la {a[i - 1]} era la última. La tabla está llena.
3: La fila de la {a[i - 1]} ya está. Baja a la siguiente.
4 si veces[4] % (len(b) + 1) == 1: Fila de la {a[i - 1]}. La va a comparar con cada letra de «{b}».
4 si veces[4] % (len(b) + 1) == 0: Ya la ha comparado con todas.
4: Pasa a la columna siguiente.
5 si a[i - 1] == b[j - 1]: En la fila hay una {a[i - 1]}, y en la columna, también.
5: En la fila hay una {a[i - 1]}, y en la columna, una {b[j - 1]}. No son la misma.
6: La {a[i - 1]} se queda. En diagonal, sin ella, había {largo[i - 1][j - 1]}. Suma 1.
8 si largo[i - 1][j] == largo[i][j - 1]: Una de las dos sobra. Sin cualquiera de ellas hay {largo[i][j - 1]}: apunta eso.
8: Una de las dos sobra. Arriba hay {largo[i - 1][j]}, y a la izquierda, {largo[i][j - 1]}. Apunta el mayor.
9: La última casilla dice cuántas se quedan: {largo[-1][-1]}. Pero no dice cuáles. Prepara un texto vacío.
10: Para saberlo hay que volver. Empieza por la última casilla.
11 si i > 0 and j > 0: Está en la casilla de la {a[i - 1]} y la {b[j - 1]}, que vale {largo[i][j]}.
11: Ha llegado al borde de la tabla. No quedan letras con las que comparar.
12 si a[i - 1] == b[j - 1]: La misma letra en las dos. Es una de las que se quedan.
12: Son distintas. Esta casilla copió su número de una vecina.
13: Pone la {a[i - 1]} delante de lo que ya tenía.
14: Va en diagonal: esa letra ya está usada en los dos textos.
15 si largo[i - 1][j] == largo[i][j - 1]: Arriba y a la izquierda hay lo mismo, {largo[i - 1][j]}. Vale cualquiera, y elige subir.
15 si largo[i - 1][j] > largo[i][j - 1]: Arriba hay {largo[i - 1][j]}, y a la izquierda, solo {largo[i][j - 1]}. Vino de arriba.
15: A la izquierda hay {largo[i][j - 1]}, y arriba, solo {largo[i - 1][j]}. Vino de la izquierda.
16: Sube una fila. La {a[i - 1]} se ha quitado.
18: Va una columna a la izquierda. La {b[j - 1]} es nueva.
19: Ya tiene todas las que se quedan.
fin si comun == "": Devuelve ''. Es un texto vacío: no comparten ninguna letra.
fin: Devuelve {repr(comun)}. Es lo más largo que sigue estando, y en el mismo orden. Lo demás se marca con un − o con un +.
```

```pregunta
5 si (i, j) in [(1, 2), (2, 1), (4, 3)]: En la fila, una {a[i - 1]}. En la columna, una {b[j - 1]}. ¿De dónde sale el número de esta casilla?
opciones: {["De la diagonal, sumando 1", "De arriba o de la izquierda, la que tenga más"]}
respuesta: {"De la diagonal, sumando 1" if a[i - 1] == b[j - 1] else "De arriba o de la izquierda, la que tenga más"}
comprobar: {"De la diagonal, sumando 1" if linea == 6 else "De arriba o de la izquierda, la que tenga más"}
acierto si a[i - 1] == b[j - 1]: Se quedan las que había sin esa letra en ninguno de los dos, y una más.
acierto: No pueden quedarse las dos. Prueba sin una y sin la otra.
fallo si a[i - 1] == b[j - 1]: Es la misma letra, así que se queda. Hay una más que cuando no estaba en ninguno de los dos.
fallo: Para sumar 1 tendría que ser la misma letra.

15 si largo[i - 1][j] != largo[i][j - 1]: Son distintas. ¿Hacia dónde tiene que seguir?
opciones: {["Hacia arriba", "Hacia la izquierda"]}
respuesta: {"Hacia arriba" if largo[i - 1][j] > largo[i][j - 1] else "Hacia la izquierda"}
comprobar: {"Hacia arriba" if linea == 16 else "Hacia la izquierda"}
acierto: Ahí hay {max(largo[i - 1][j], largo[i][j - 1])}, lo mismo que en esta. Por el otro lado se perdería una letra.
fallo: Ahí solo hay {min(largo[i - 1][j], largo[i][j - 1])}, y esta vale {largo[i][j]}. Copió el número de la otra.
```

Ahora escribe tú los dos textos. Prueba con «ABCD» y «DCBA»: tienen las mismas letras. ¿Por qué solo se queda una?

## Entender

**Tres vecinas bastan.** Coge la última letra de cada texto. Si es la misma, se empareja: nunca sale peor. Si no es la misma, no pueden quedarse las dos a la vez, así que alguna sobra. No se sabe cuál, y se prueban las dos opciones. Las tres preguntas que salen de ahí son más cortas, y ya están contestadas en la tabla.

**La primera que coincide puede engañar.** Con las listas de recados, la A está en las dos. Si te la quedas, pierdes la B y la D. Es lo de las monedas: lo que parece bueno en un paso estropea los siguientes.

**Ida y vuelta.** La tabla solo guarda cuántas se quedan. Podría guardar también cuáles, pero no hace falta: desde la última casilla se ve de dónde salió su número, y de ahí a la anterior. En el dibujo son los pasos en diagonal.

**Cuánto cuesta.** Una casilla por cada pareja de letras: si los dos textos son el doble de largos, cuatro veces más. Parece mucho. Pero sin apuntar, con textos que no comparten nada, pasa esto:

| Letras en cada uno | Casillas | Preguntas sin apuntar |
|---|---|---|
| 4 | 16 | 139 |
| 8 | 64 | 25 739 |
| 10 | 100 | 369 511 |

```datos
veces(2, "subsecuencia_sin_apuntar('aaaa', 'bbbb')") = 139
veces(2, "subsecuencia_sin_apuntar('aaaaaaaa', 'bbbbbbbb')") = 25739
2 * math.comb(20, 10) - 1 = 369511
```

```lineas
1: Define `subsecuencia`. Recibe los dos textos.
2: Una tabla de ceros. Tiene una fila más que letras hay en `a`, y una columna más que letras hay en `b`.
3: Recorre las filas. Empieza en la 1, porque la 0 es la de no tener ninguna letra.
4: Y en cada fila, las columnas.
5: ¿Es la misma letra? La casilla `i` habla de las `i` primeras, así que la última de ellas está en la posición `i - 1`.
6: Entonces se queda: una más que en la diagonal.
7: Si no lo es…
8: Una de las dos sobra. Se apunta lo mejor que había sin una o sin la otra.
9: Aquí se van a ir poniendo las que se quedan.
10: Empieza por la última casilla, la que mira los dos textos enteros.
11: Mientras no se llegue al borde de arriba o al de la izquierda.
12: ¿Es la misma letra?
13: Es de las que se quedan. Va delante, porque se está volviendo de atrás hacia delante.
14: Sigue en diagonal.
15: Si no lo es, ¿por dónde no se pierde nada?
16: Por arriba.
17: Y si no…
18: Por la izquierda.
19: Devuelve las que se quedan.
```

```python-nuevo
`[[0] * 3 for _ in range(2)]`: Una tabla de 2 filas y 3 columnas, llena de ceros. Hace falta el `for`: con `[[0] * 3] * 2` las dos filas serían **la misma lista**, y al escribir en una cambiarían las dos.
`i -= 1`: Resta 1 a lo que había. Es lo mismo que `i = i - 1`.
```

## Cambiar

Un profesor quiere saber si dos trabajos están copiados. No le sirven letras sueltas: busca el **trozo seguido** más largo que está en los dos. Escribe `trozo_comun`, que lo devuelve. Si hay varios igual de largos, el que aparece antes en `a`.

```cambiar
funcion: trozo_comun
pista: Aquí la casilla dice cuánto mide el trozo que **acaba** en esas dos letras. Si son distintas, ¿cuánto mide? ¿Y qué hay ya escrito en la casilla?
casos: trozo_comun("recordar", "acordarse") = "cordar"; trozo_comun("AXB", "AYB") = "A"; trozo_comun("ab", "ba") = "a"; trozo_comun("casa", "masa") = "asa"; trozo_comun("banana", "ananas") = "anana"; trozo_comun("sol", "mar") = ""; trozo_comun("camino", "minar") = "min"; trozo_comun("", "abc") = ""
```

```inicio
def trozo_comun(a, b):
    largo = [[0] * (len(b) + 1) for _ in range(len(a) + 1)]
    mejor = ""
    for i in range(1, len(a) + 1):
        for j in range(1, len(b) + 1):
            if a[i - 1] == b[j - 1]:
                largo[i][j] = largo[i - 1][j - 1] + 1
            else:
                largo[i][j] = max(largo[i - 1][j], largo[i][j - 1])
            if largo[i][j] > len(mejor):
                mejor = a[i - largo[i][j] : i]
    return mejor
```

```solucion
def trozo_comun(a, b):
    largo = [[0] * (len(b) + 1) for _ in range(len(a) + 1)]
    mejor = ""
    for i in range(1, len(a) + 1):
        for j in range(1, len(b) + 1):
            if a[i - 1] == b[j - 1]:
                largo[i][j] = largo[i - 1][j - 1] + 1
            if largo[i][j] > len(mejor):
                mejor = a[i - largo[i][j] : i]
    return mejor
```

Se arregla **borrando**. Si las letras son distintas, el trozo se ha cortado, y la casilla se queda con el 0 que ya tenía. Y no hace falta volver: como el trozo va seguido, con saber dónde acaba y cuánto mide se recorta.

## Llevar al límite

```limite
subsecuencia("", "abc") = "" | Correcto. No hay nada que compartir, y la tabla solo tiene una fila.
subsecuencia("ABC", "ACB") = "AB" | Correcto, pero «AC» era igual de larga. Devuelve una de las mejores, no todas.
subsecuencia("Casa", "casa") = "asa" | Falla, si buscas palabras. Para Python, «C» y «c» son letras distintas.
subsecuencia("abc" * 300 + "X" + "abc" * 300, "abc" * 600) = LIMITE | Falla. Solo sobra una X, pero rellena más de tres millones de casillas para encontrarla.
```

```datos
1801 * 1800 > 3e6 = True
```

```arreglo
caso: subsecuencia("Casa", "casa")
pista: No hace falta tocar la tabla. ¿Qué le darías?
idea: Pasar los dos textos a minúsculas antes de empezar.
prueba: subsecuencia_sin_mayusculas("Casa", "casa") = 'casa'; subsecuencia_sin_mayusculas("ABCD", "BXDA") = 'bd'
cuesta: La respuesta sale en minúsculas. Y si lo que comparas es código, una mayúscula sí es un cambio: ahí no lo uses.
```

```arreglado
subsecuencia_sin_mayusculas
```

```arreglo
caso: subsecuencia("abc" * 300 + "X" + "abc" * 300, "abc" * 600)
pista: Casi todo es igual. ¿Cuánto de los dos textos podrías quitar antes de empezar?
idea: Avanzar desde el comienzo mientras coincidan, y retroceder desde el final mientras coincidan. Eso se queda seguro. La tabla se hace solo con lo de en medio, que muchas veces es casi nada.
prueba: subsecuencia_recortando("abc" * 300 + "X" + "abc" * 300, "abc" * 600) == "abc" * 600 = True; subsecuencia_recortando("ABCD", "BXDA") = 'BD'; subsecuencia_recortando("", "abc") = ''; subsecuencia_recortando("aa", "a") = 'a'
cuesta: Si han cambiado la primera línea y la última, no se ahorra nada. Aun así merece la pena mirarlo: cuesta un recorrido.
```

```arreglado
subsecuencia_recortando
```

**Ya sabes** comparar dos textos con una tabla, y volver por ella para saber cómo se llegó al resultado.

**Hoy** lo haces cada vez que `git diff` te enseña con − y con + lo que has cambiado en un programa. Cada letra es una línea, y antes de empezar quita el comienzo y el final que son iguales, como en el arreglo de arriba.

## Variantes

La primera no apunta nada, y enseña de dónde sale la tabla. La segunda no tiene que volver, porque lleva las letras puestas.

### Sin apuntar nada

La misma pregunta, escrita tal cual. Si la última letra coincide, se quita de los dos. Si no, se prueba sin una y sin la otra.

```variante
funcion: subsecuencia_sin_apuntar
tipo: Punto de partida
mide: casillas = 5; llamadas = 2
datos: "ABCD", "BXDA"; "perro", "cero"; "martes", "sabado"
iguales: len(a) + len(b) <= 14
```

```predecir
pregunta: Si los dos textos son iguales, de 20 letras, ¿cuántas veces se llama `subsecuencia_sin_apuntar`?
respuesta: 21
comprobar: veces 2 subsecuencia_sin_apuntar("a" * 20, "a" * 20)
si 400: Esas son las casillas de la tabla. Esta no rellena ninguna.
si 20: Falta una: la que recibe los dos textos vacíos y para.
pista: Si la última coincide, ¿cuántas llamadas hace la línea 5?
explicacion: Una por letra, y la última, con los textos vacíos. Cuando todo coincide no hay nada que probar.
```

Lo que cuesta depende de lo que se parezcan. Empieza por el final, así que con dos textos que acaban igual va muy deprisa. Basta con que cambie la última letra para que se dispare. La oficial tarda siempre lo mismo.

### Con dos filas

Para rellenar una fila solo hace falta la de encima. Así que se guardan dos, y se tira el resto. Pero sin tabla no se puede volver, y por eso en cada casilla va el texto que se queda, y no cuánto mide.

```variante
funcion: subsecuencia_en_dos_filas
tipo: Escrita de otra forma
mide: casillas = 5; casillas = 6
datos: "ABCD", "BXDA"; "perro", "cero"; "recordar", "acordarse"
iguales: isinstance(a, str) and isinstance(b, str)
```

```predecir
pregunta: Con «ABCD» y «BXDA», ya ha hecho las filas de la A, de la B y de la C. ¿Cuántas letras tiene el texto de la última casilla?
respuesta: 1
comprobar: da len(subsecuencia_en_dos_filas("ABC", "BXDA"))
si 2: Serán dos cuando haga la fila de la D. Todavía no la ha mirado.
si 3: Ha mirado tres letras, pero no se quedan todas.
si 0: La A está en los dos, y la B también. Alguna se puede quedar.
pista: La última casilla de esa fila es lo que comparten «ABC» y «BXDA».
explicacion: De «ABC» y «BXDA» se puede quedar la A o la B, pero no las dos: van en distinto orden. En un empate gana la de arriba, que ya tenía la A.
```

El trabajo es el mismo. Lo que cambia es la memoria, y no siempre a mejor: guardar textos en lugar de números también ocupa. Si solo te interesa **cuántas** se quedan, dos filas de números bastan, y entonces sí se nota.

### Cuál usar

| Si… | Usa |
|---|---|
| Quieres entender la tabla y la vuelta | `subsecuencia` |
| Los textos son casi iguales, y largos | `subsecuencia_recortando`, un arreglo de «Llevar al límite» |
| Las mayúsculas dan igual | `subsecuencia_sin_mayusculas`, el otro arreglo |
| No quieres guardar toda la tabla | `subsecuencia_en_dos_filas` |
| Quieres ver qué pasa si no se apunta | `subsecuencia_sin_apuntar` |
| Buscas un trozo seguido | `trozo_comun`, la de «Cambiar» |
| Quieres la lista de cambios | `cambios`, un problema de «Resolver» |
| Es para un programa tuyo | `difflib`, que viene con Python. Es lo que sigue, «En la práctica» |

## En la práctica

Python trae `difflib`, que compara textos y escribe los cambios. Y si lo que comparas son archivos, tienes `git diff`.

### Lo que se usa

Lo normal es comparar líneas enteras, no letras. `ndiff` recibe dos listas de líneas:

```python
from difflib import ndiff

ayer = ["Comprar pan", "Llamar al banco", "Ir a correos"]
hoy = ["Llamar al banco", "Regar las plantas", "Ir a correos"]
print("\n".join(ndiff(ayer, hoy)))
```

```salida
- Comprar pan
  Llamar al banco
+ Regar las plantas
  Ir a correos
```

```python-nuevo
`from difflib import ndiff`: Va dando las líneas de las dos listas con una marca delante: `-` si ya no está, `+` si es nueva y dos espacios si sigue. Debajo de dos muy parecidas añade una con `?`, que señala las letras que cambian.
`"\n"`: El salto de línea. `"\n".join(lineas)` pone cada una en su renglón.
```

### Qué hace distinto

**No busca lo mismo que tú.** `difflib` busca el trozo seguido más largo, lo empareja, y repite a la izquierda y a la derecha de él. Es tu `trozo_comun`, una y otra vez. Suele quedar más fácil de leer, y a veces deja menos cosas quietas. Con los recados pasa:

```python
from difflib import SequenceMatcher

ayer, hoy = "ABCD", "BXDA"
trozos = SequenceMatcher(None, ayer, hoy).get_matching_blocks()
[ayer[t.a : t.a + t.size] for t in trozos if t.size > 0]
```

```salida
['A']
```

```python-nuevo
`from difflib import SequenceMatcher`: Busca los trozos que comparten dos textos o dos listas. Delante lleva `None`: ahí se le puede decir qué letras no mirar. Con `autojunk=False` no se salta nada para ir más deprisa.
`.get_matching_blocks()`: Los trozos que ha encontrado. El último siempre mide 0: marca el final.
`.a`, `.b` y `.size`: Dónde empieza un trozo en el primer texto, dónde en el segundo, y cuánto mide.
```

Ningún trozo mide más de 1. Coge la A, que es el primero, y detrás de ella ya no queda nada que emparejar. Pierde la B y la D.

`git diff` sí busca las menos marcas posibles, como tú, aunque si el archivo es enorme se conforma con pocas. Con `--minimal` se le pide que no se conforme.

### Cuánto se gana

```ventaja
pregunta: Con dos textos de 1000 letras en los que solo cambia una, ¿cuánto más rápido será `difflib`?
una: len(subsecuencia(a, b))
otra: sum(x.size for x in SequenceMatcher(None, a, b, autojunk=False).get_matching_blocks())
crece: letras
con: 10, 100, 1000
hasta: 1500
importa: import random
importa: from difflib import SequenceMatcher
prepara: a = "".join(random.choice("abcdefghijklmnopqrstuvwxyz") for _ in range(n))
prepara: b = a[: n // 2] + "-" + a[n // 2 + 1 :]
da: 3 a 200
explicacion: Unas veinte veces. Con 10 letras van igual. La tuya compara cada letra con todas las de enfrente. `difflib` apunta antes dónde está cada una, y solo mira en los sitios donde coinciden. Si en lugar de letras son líneas, que casi nunca se repiten, gana mucho más.
```

### Qué límites quita

```destinos
subsecuencia("Casa", "casa") = "asa" → SequenceMatcher(None, "Casa", "casa").find_longest_match().size = 3 | Sigue | Para `difflib` también son letras distintas. Hay que pasarlas a minúsculas antes.
subsecuencia("abc" * 300 + "X" + "abc" * 300, "abc" * 600) = LIMITE → sum(x.size for x in SequenceMatcher(None, "abc" * 300 + "X" + "abc" * 300, "abc" * 600, autojunk=False).get_matching_blocks()) = 1800 | Desaparece | Con un archivo normal, en el que casi todas las líneas son distintas, va todavía mejor.
sum(x.size for x in SequenceMatcher(None, "ABCD", "BXDA").get_matching_blocks()) = 1 | Aparece | Deja quieta una línea, y se podían dejar dos.
```

### Una costumbre: comparar por trozos con sentido

Letra a letra se encuentran parecidos que no significan nada:

```python
from difflib import ndiff

antes = "sale a las ocho"
ahora = "llega a las nueve"
[subsecuencia(antes, ahora), list(ndiff(antes.split(), ahora.split()))]
```

```salida
['le a las ', ['- sale', '+ llega', '  a', '  las', '- ocho', '+ nueve']]
```

```python-nuevo
`.split()`: Parte un texto por los espacios y da la lista de palabras.
```

Lo primero no le dice nada a nadie. Lo segundo se entiende: han cambiado la primera palabra y la última. Antes de comparar, decide cuál es la pieza: la línea en un programa, la palabra en una frase, la casilla en una tabla.

### Cuándo escribir la tuya

Cuando lo que comparas no son textos: dos rutas, dos listas de canciones, dos partidas de ajedrez. O cuando quieras decidir tú qué cuenta como igual. La tabla es la misma. Cambias la comparación, que está en las líneas 5 y 12, y si no son letras, guardas en una lista las que se quedan.

## Resolver

Cuatro problemas, de menos a más, y al final una función con un fallo, para romperla. No hacen falta para seguir.

### Una palabra escondida

En un pasatiempo hay que decir si una palabra está escondida dentro de otra: sus letras tienen que aparecer en el mismo orden, aunque haya otras por medio. En «cadena» se esconde «cena». Escribe `se_esconde`, que recibe la corta y la larga, y contesta `True` o `False`.

```problema
clase: Usarlo
casos: se_esconde("cena", "cadena") = True; se_esconde("casa", "saca") = False; se_esconde("aro", "rosa") = False; se_esconde("oso", "oscuro") = True; se_esconde("aa", "gato") = False; se_esconde("", "sol") = True; se_esconde("sol", "so") = False
pista: Este código dice que «casa» se esconde en «saca». Están todas las letras, pero ¿qué no mira?
pista: Si está escondida, ¿qué comparten las dos palabras? Entera.
```

```empieza
def se_esconde(corta, larga):
    for letra in corta:
        if letra not in larga:
            return False
    return True
```

```resuelto
def se_esconde(corta, larga):
    return subsecuencia(corta, larga) == corta
```

Se podía hacer sin tabla: aquí basta con coger la primera que coincide y seguir desde ahí. Cuando hay que colocarlas **todas**, la primera nunca estropea nada. Lo difícil es elegir cuáles se quedan.

### Igual al derecho y al revés

«Reconocer» se lee igual al derecho que al revés. A casi todas las palabras les sobran letras para eso. A «sabias» solo una, la i: queda «sabas». Escribe `sobran`, que dice cuántas letras hay que quitar, como mínimo.

```problema
clase: Darle la vuelta
casos: sobran("sabias") = 1; sobran("reconocer") = 0; sobran("ordenado") = 3; sobran("casa") = 1; sobran("arbol") = 4; sobran("aabb") = 2; sobran("") = 0; sobran("a") = 0
pista: Este código cuenta las letras que no coinciden con la de enfrente. En «casa» son todas, y basta con quitar una. ¿Qué dos textos tendrías que comparar?
pista: La palabra y la misma palabra al revés. Lo que comparten es lo que se puede quedar. ¿Cuántas sobran?
```

```empieza
def sobran(palabra):
    al_reves = ""
    for letra in palabra:
        al_reves = letra + al_reves
    distintas = 0
    for una, otra in zip(palabra, al_reves):
        if una != otra:
            distintas += 1
    return distintas
```

```resuelto
def sobran(palabra):
    al_reves = ""
    for letra in palabra:
        al_reves = letra + al_reves
    return len(palabra) - len(subsecuencia(palabra, al_reves))
```

El algoritmo compara dos textos, y aquí solo había uno. Se ha fabricado el otro. Muchas veces lo que falta para usar algo que ya tienes es encontrar con qué compararlo.

### Mover pocos libros

En una estantería, cada libro lleva la letra de quien lo escribió. Están desordenados. Puedes sacar un libro y meterlo en otro sitio, y quieres mover los menos posibles. Escribe `libros_que_mover`, que recibe el estante como un texto y dice cuántos son.

```problema
clase: Darle la vuelta
casos: libros_que_mover("BCDEA") = 1; libros_que_mover("DACBE") = 2; libros_que_mover("ABC") = 0; libros_que_mover("CBA") = 2; libros_que_mover("AAB") = 0; libros_que_mover("") = 0; libros_que_mover("HBCAFDEG") = 3
pista: Este código cuenta los que no están en su sitio. En «BCDEA» son los cinco, y basta con mover la A. Piensa al revés: ¿cuáles se pueden quedar quietos?
pista: Los que ya están en orden entre ellos, aunque tengan otros por medio. ¿Con qué comparas el estante? `sorted(estante)` lo da ordenado, y `subsecuencia` acepta también una lista de letras.
```

```empieza
def libros_que_mover(estante):
    fuera = 0
    for tiene, toca in zip(estante, sorted(estante)):
        if tiene != toca:
            fuera += 1
    return fuera
```

```resuelto
def libros_que_mover(estante):
    quietos = subsecuencia(estante, sorted(estante))
    return len(estante) - len(quietos)
```

Contar los que se quedan era más fácil que contar los que se mueven. Es la misma vuelta que con las mesas en las que nadie cenaba a solas.

### La lista de cambios

Ya sabes qué se queda. Falta escribir lo que ve la gente. Escribe `cambios`, que devuelve la lista completa: cada letra con un espacio delante si se queda, con un `-` si se quita y con un `+` si se pone. Entre dos que se quedan, primero las que se quitan y después las que se ponen.

```problema
clase: Combinarlo
casos: cambios("ABCD", "BXDA") = ["-A", " B", "-C", "+X", " D", "+A"]; cambios("AB", "AB") = [" A", " B"]; cambios("ABC", "AXC") = [" A", "-B", "+X", " C"]; cambios("", "AB") = ["+A", "+B"]; cambios("AB", "") = ["-A", "-B"]; cambios("mar", "amar") = ["+a", " m", " a", " r"]; cambios("casa", "caza") = [" c", " a", "-s", "+z", " a"]
pista: Este código recorre las que se quedan, y para cada una apunta antes las que se quitan de `a`. ¿Y las que se ponen de `b`? Necesitan lo mismo, con su propio contador.
pista: Un `while b[j] != letra`, igual que el de `a`. Y al terminar, las que quedan detrás de la última que se queda: `a[i:]` y `b[j:]`.
```

```empieza
def cambios(a, b):
    lista = []
    i = 0
    for letra in subsecuencia(a, b):
        while a[i] != letra:
            lista.append("-" + a[i])
            i += 1
        lista.append(" " + letra)
        i += 1
    return lista
```

```resuelto
def cambios(a, b):
    lista = []
    i, j = 0, 0
    for letra in subsecuencia(a, b):
        while a[i] != letra:
            lista.append("-" + a[i])
            i += 1
        while b[j] != letra:
            lista.append("+" + b[j])
            j += 1
        lista.append(" " + letra)
        i += 1
        j += 1
    for letra in a[i:]:
        lista.append("-" + letra)
    for letra in b[j:]:
        lista.append("+" + letra)
    return lista
```

Es lo que hace `diff`, un programa que se usa desde los años setenta, con líneas en lugar de letras. Y si de cada versión guardas solo lo que lleva − o +, y dónde va, ocupa mucho menos que el archivo entero, y se puede volver a cualquiera.

### Tres parecidos que salen bien

A quien escribió esta versión le pareció que la tabla sobraba: basta con quedarse con las letras que están en los dos. En los tres casos de abajo acierta.

```rompe
casos: subsecuencia("tren", "tres") = 'tre'; subsecuencia("gato", "pato") = 'ato'; subsecuencia("martes", "mareas") = 'mares'
vale: isinstance(a, str) and isinstance(b, str) | Los dos datos tienen que ser textos, entre comillas.
rompe: "ABCD", "BXDA"
pista: En los tres casos de arriba, las palabras se parecen mucho. ¿Qué dos palabras tienen las mismas letras y no se parecen en nada?
pista: También hay otra forma de romperla. Prueba con letras repetidas.
```

```rota
def subsecuencia(a, b):
    comun = ""
    for letra in a:
        if letra in b:
            comun += letra
    return comun
```

`in` pregunta si está, y no pregunta dónde ni cuántas veces. Con «ABCD» y «BXDA» contesta «ABD», y en el segundo la A va la última. Y con «aa» y «a» contesta «aa».

Los tres ejemplos eran palabras parecidas, y con esas acierta casi cualquier cosa. Cuando algo depende del **orden**, prueba con lo mismo en otro orden. Y cuando depende de cuántas hay, con repetidas.
