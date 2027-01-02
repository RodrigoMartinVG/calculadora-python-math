# Generador pseudoaleatorio
funcion: azar
entradas: semilla = 7, cuantos = 6, por = 5, mas = 3, horas = 16
columnas: vez, semilla, salida
resumen: Hace una lista de números que parecen salidos al azar, con una cuenta que da siempre lo mismo.
aprendes: a repetir el azar cuando conviene, y a no confiarle nunca un secreto.
siguiente: Para cifrar hacen falta primos de cientos de cifras. En la próxima se sabe si un número es primo sin dividirlo entre nadie.

## A mano

Hay juegos en los que el mundo entero sale de una palabra. Se la dices a otra persona y recorre las mismas montañas que tú, con el mismo río y la misma cueva. Nadie ha guardado ese mundo: se inventa otra vez, y sale igual. **¿Cómo puede salir lo mismo dos veces, si es al azar?**

Porque no es azar. Es una cuenta que se le parece. En un reloj de 16 horas, elige una para empezar y repite siempre lo mismo: **multiplica por 5, suma 3 y quédate con el resto.**

| Hora | Por 5, más 3 | En el reloj de 16 |
|---|---|---|
| 7 | 38 | 6 |
| 6 | 33 | 1 |
| 1 | 8 | 8 |
| 8 | 43 | 11 |
| 11 | 58 | 10 |
| 10 | 53 | 5 |

6, 1, 8, 11, 10, 5. Si no conoces la cuenta, no es fácil decir cuál viene ahora. Pero quien empiece en el 7 tendrá los mismos. Ese primer número se llama **semilla**.

**Ahora tú.** Sigue desde el 5 hasta que vuelva a salir el 7. ¿Cuántos números distintos han salido? Después empieza otra vez en el 7, pero multiplicando por **6**. ¿Qué pasa?

```respuesta
Salen 12, 15, 14, 9, 0, 3, 2, 13, 4 y 7. Con los seis de antes son **16**: todas las horas del reloj, una vez cada una, y vuelta a empezar.

Multiplicando por 6 salen 13, 1, 9, 9, 9… Cae en el 9 y **no sale de ahí**. No vale cualquier pareja de números.
```

```datos
azar(7, 6, 5, 3, 16) == [6, 1, 8, 11, 10, 5] = True
len({*azar(7, 16, 5, 3, 16)}) == 16 = True
azar(7, 16, 5, 3, 16)[-1] == 7 = True
azar(7, 5, 6, 3, 16) == [13, 1, 9, 9, 9] = True
azar(7, 16, 5, 3, 16)[6:] == [12, 15, 14, 9, 0, 3, 2, 13, 4, 7] = True
```

## Predecir

El reloj de 16 es para verlo. Si no dices nada, usa uno de 2³¹ horas, más de dos mil millones, con números elegidos para que no se note la cuenta.

```partes
4: De una hora se salta a otra
5: La hora nueva es el número que da
```

```predecir
pregunta: Con la semilla 7, multiplicando por 6 y sumando 3 en el reloj de 16, salen 13, 1 y 9. ¿Cuál viene después?
respuesta: 9
comprobar: da azar(7, 4, 6, 3, 16)[-1]
si 57: Falta dar la vuelta al reloj.
si 6: 9 × 6 son 54, y en el reloj son 6. Falta sumar 3.
pista: 9 × 6 + 3. ¿Cuántas vueltas de 16 caben?
explicacion: Son 57, y sobran 9. De la hora 9 se salta a la 9, para siempre. Con dos números mal elegidos, el azar se atasca.
```

```predecir
pregunta: Con 5 y 3 en el reloj de 16, pides mil números. ¿Cuántos distintos salen?
respuesta: 16
comprobar: da len({*azar(7, 1000, 5, 3, 16)})
si 1000: Este reloj no tiene mil horas.
pista: ¿Cuántas horas hay? Lo has hecho a mano: ¿pasa por todas?
explicacion: No puede haber más números que horas. Y en cuanto una se repite, se repite todo lo que venía detrás, porque cada hora salta siempre a la misma. Por eso el reloj de verdad es tan grande.
```

```repaso
pregunta: ¿Cuál es el último número de `azar({semilla}, {cuantos}, {por}, {mas}, {horas})`?
comprobar: da azar({semilla}, {cuantos}, {por}, {mas}, {horas})[-1]
con: 3, 2, 5, 1, 8; 2, 3, 3, 1, 10; 4, 2, 3, 2, 7; 6, 2, 4, 1, 11; 5, 3, 3, 4, 13; 0, 4, 2, 3, 10
pista: Multiplica por {por}, suma {mas} y quédate con lo que sobra al quitar vueltas de {horas}. Hazlo {cuantos} veces.
explicacion: Cada número sale del anterior. Con la misma semilla y las mismas cuentas, el resultado es siempre el mismo.
```

## Ejecutar

Una flecha por cada salto. Las horas por las que ya ha pasado se quedan marcadas. Cambia `por` y pide 16 números: con unos pasa por todas las horas, y con otros se queda dando vueltas en unas pocas.

```frases
2: Aquí irá poniendo los números. Todavía no hay ninguno.
3 si veces[3] > cuantos: Ya ha dado los {cuantos}.
3: Va a por el número {veces[3]} de {cuantos}.
4: {semilla} por {por} más {mas} son {semilla * por + mas}. En el reloj de {horas}, {(semilla * por + mas) % horas}.
5 si semilla in salida: Da el {semilla}, que ya había salido. A partir de aquí se repite todo.
5: Da el {semilla}. Y de él saldrá el siguiente.
6: Entrega la lista.
fin si inicio["semilla"] == 7 and cuantos == 6 and por == 5 and mas == 3 and horas == 16: Devuelve {valor}. Nadie diría que salen de multiplicar por 5 y sumar 3.
fin: Devuelve {valor}. Con la misma semilla saldrán siempre los mismos.
```

```pregunta
4 si veces[4] == 4 and horas > 3: Está en el {semilla}. ¿A qué hora salta?
opciones: {sorted({(semilla * por + mas) % horas, semilla * por % horas, (semilla + por + mas) % horas, (semilla * por + mas) // horas})}
respuesta: {(semilla * por + mas) % horas}
comprobar: {luego(5)["semilla"]}
acierto: Sí: {semilla} por {por} más {mas}, y fuera las vueltas.
fallo si dicha == semilla * por % horas: Has multiplicado y has dado la vuelta. Falta sumar {mas}.
fallo si dicha == (semilla * por + mas) // horas: Esas son las vueltas que da. Salta a la hora que sobra.
fallo: Primero multiplica por {por}, después suma {mas}, y al final quita vueltas de {horas}.
```

## Entender

**Por qué parece azar.** Al multiplicar por un número grande, dos semillas vecinas acaban muy lejos una de otra. Y al quedarse con el resto se pierde cuántas vueltas ha dado, que es lo que haría falta para ver el orden. Con el reloj grande, la semilla 1 da 1 103 527 590, y la 2, 59 559 187.

**Por qué conviene que se repita.** Un programa que usa azar puede fallar una vez de cada mil. Si no puedes volver a ver ese fallo, no puedes arreglarlo. Con la misma semilla, el programa hace exactamente lo mismo, y falla otra vez delante de ti.

**Qué números elegir.** En un reloj de 16, 32, 64… horas pasa por todas si `mas` es impar y a `por` le sobra 1 al dividirlo entre 4. El 5 y el 3 cumplen. El 6 y el 3, no. Los que usa por defecto también: están de ejemplo en el manual del lenguaje C.

**De quién es.** Derrick Lehmer lo propuso en 1949, para uno de los primeros ordenadores. Antes se compraban libros llenos de cifras al azar.

```datos
azar(1, 1) == [1103527590] = True
azar(2, 1) == [59559187] = True
1103515245 % 4 == 1 = True
all((len({*azar(0, 64, por, mas, 64)}) == 64) == (mas % 2 == 1 and por % 4 == 1) for por in range(64) for mas in range(64)) = True
```

```python
print(azar(1, 3))
print(azar(2, 3))
print(azar(1, 3))
```

```salida
[1103527590, 377401575, 662824084]
[59559187, 1495354192, 671064393]
[1103527590, 377401575, 662824084]
```

```lineas
1: Define la función. Los tres últimos datos ya tienen un valor, y casi nunca hace falta decirlos.
2: La lista de números, vacía.
3: Repite tantas veces como números se piden. `vez` no se usa: solo sirve para contar.
4: Multiplica, suma y da la vuelta al reloj. La semilla de antes se pierde, porque ya no hace falta.
5: Guarda la hora nueva.
6: Devuelve la lista.
```

## Cambiar

Con estos números haz un dado. Escribe `dados`, que recibe una semilla y cuántas tiradas quieres, y devuelve una lista con números del 1 al 6.

Este código usa un reloj de 6 horas, que parece lo lógico. Mira lo que sale.

```cambiar
funcion: dados
pista: Con un reloj de 6 solo hay seis números, y se repiten en el mismo orden. Usa el reloj grande y convierte cada número en una cara del dado. ¿Qué sobra al dividir algo entre 6?
casos: dados(1, 12) = [1, 4, 5, 2, 5, 4, 3, 4, 3, 2, 3, 6]; dados(2024, 5) = [6, 5, 6, 3, 2]; dados(7, 6) = [1, 4, 5, 4, 1, 2]; dados(9, 0) = []
```

```inicio
def dados(semilla, cuantos):
    return azar(semilla, cuantos, 5, 3, 6)
```

```solucion
def dados(semilla, cuantos):
    return [x % 6 + 1 for x in azar(semilla, cuantos)]
```

Mira bien la primera tirada: 1, 4, 5, 2, 5, 4, 3, 4, 3, 2, 3, 6. ¿Ves algo que un dado de verdad no haría? Está en el paso siguiente.

## Llevar al límite

```limite
azar(1, 3) == azar(1, 3) = True | Correcto. Es lo que busca un juego, y lo peor que le puede pasar a una contraseña.
azar(7, 5, 6, 3, 16) = [13, 1, 9, 9, 9] | Correcto. Hace la cuenta que le has pedido. Si los números están mal elegidos, no avisa.
azar(1, 1000)[999] % 2 = 1 | Falla. Se sabe sin hacer ninguna cuenta: salen par, impar, par, impar… y el que hace mil es impar. En los dados se nota: después de un número par viene siempre uno impar.
```

```arreglo
caso: azar(1, 1000)[999] % 2
pista: La última cifra binaria solo tiene dos valores, y va cambiando. ¿Cada cuánto se repite la primera, la de más a la izquierda?
idea: Las cifras de la derecha dan vueltas muy cortas, y las de la izquierda, larguísimas. Al quedarse con el resto de dividir entre 6 mandan las de la derecha. Se arregla al revés: partir el reloj en 6 trozos iguales y mirar **en cuál cae**. Ahí mandan las de la izquierda.
prueba: azar_por_arriba(1, 12, 6) = [3, 1, 1, 3, 5, 1, 4, 1, 2, 0, 0, 2]; azar_por_arriba(1, 8, 2) = [1, 0, 0, 1, 1, 0, 1, 0]; azar_por_arriba(1, 0, 6) = []
```

```arreglado
azar_por_arriba
```

**Ya sabes** repetir una partida, un mapa o un experimento sin guardar nada más que un número.

**Hoy** Minecraft hace así sus mundos: con la misma semilla, el mismo mundo, en cualquier ordenador. Y sirve para probar lo que no se puede probar de otra manera: cómo se vacía un estadio, cómo se extiende una gripe o cuánto aguanta un puente. Se inventan miles de casos y se mira cuántos acaban mal. Se verá en la etapa 14.

## Variantes

La primera es más antigua, y enseña lo fácil que es hacerlo mal. La segunda es la que usan muchos juegos.

### Elevar al cuadrado y coger el centro

Eleva la semilla al cuadrado, y de las ocho cifras que salen se queda con las cuatro de en medio.

```variante
funcion: azar_del_centro
tipo: Punto de partida
mide: cuentas = 4; cuentas = 4
datos: 1234, 6, 5, 3, 16; 5227, 4, 5, 3, 16; 2500, 3, 5, 3, 16
iguales: cuantos >= 0
compara: len(una) == len(otra)
```

```predecir
pregunta: Empieza en 2500. Su cuadrado, con ocho cifras, es 06250000. ¿Cuál es el décimo número que da?
respuesta: 2500
comprobar: da azar_del_centro(2500, 10)[-1]
si 625: Esas son las cuatro primeras cifras. Las de en medio empiezan dos más allá.
pista: Calcula el primero: quita dos cifras por delante y dos por detrás.
explicacion: El centro de 06250000 es 2500, y vuelve a empezar. Da 2500 para siempre.
```

La ideó John von Neumann en 1946. De las diez mil semillas de cuatro cifras, 1968 acaban en 0 y no salen de ahí. Y ninguna da más de 110 números distintos. Que una cuenta sea **enredada** no quiere decir que sea buena: hay que medirla.

```datos
sum(azar_del_centro(semilla, 125)[-1] == 0 for semilla in range(10000)) = 1968
max(len({*azar_del_centro(semilla, 125)}) for semilla in range(10000)) = 110
```

### Mezclar las cifras binarias

Corre las cifras binarias hacia un lado y las cruza con las que había. Donde las dos son iguales pone un 0, y donde son distintas, un 1.

```variante
funcion: azar_mezclando
tipo: Otra idea
mide: cuentas = 4; mezclas = 4
datos: 7, 6, 5, 3, 16; 2024, 4, 5, 3, 16; 1, 3, 5, 3, 16
iguales: cuantos >= 0
compara: len(una) == len(otra)
```

```python-nuevo
`^`: Cruza dos números cifra a cifra, en binario: `6 ^ 3` es `5`, porque 110 y 011 dan 101. Con `^=` guarda el resultado en la misma variable.
```

```predecir
pregunta: Solo mueve cifras de sitio y las cruza. ¿Qué número da en el lugar cien, si la semilla es 0?
respuesta: 0
comprobar: da azar_mezclando(0, 100)[-1]
si 1: Para que salga un 1 tiene que haber dos cifras distintas. ¿Las hay?
pista: En binario, el 0 no tiene ningún 1. ¿De dónde podría salir?
explicacion: Correr ceros da ceros, y cruzar dos ceros da 0. Es su única semilla mala. Con cualquier otra de hasta 32 cifras binarias pasa por todos los números de ese tamaño, menos el 0, antes de repetirse.
```

Multiplicar por 2¹³ es correr las cifras binarias 13 lugares a la izquierda, y dividir entre 2¹⁷, 17 a la derecha. Para un procesador no hay nada más barato. Es de George Marsaglia, de 2003.

### Cuál usar

| Si… | Usa |
|---|---|
| Quieres entender qué es una semilla | `azar` |
| Haces un dado, o eliges entre unas pocas cosas | `azar_por_arriba`, el arreglo de «Llevar al límite» |
| Tiene que ser muy rápido y muy corto | `azar_mezclando` |
| Quieres ver uno que sale mal | `azar_del_centro` |
| Es un juego, una simulación o una prueba | `random`. Es lo que sigue, «En la práctica» |
| Es una contraseña o una clave | `secrets`, y ningún otro |

## En la práctica

Python trae dos, y no son para lo mismo. `random` es para jugar y para probar. `secrets` es para lo que nadie debe adivinar.

### Lo que se usa

```python
import random

suerte = random.Random(2024)
print(suerte.randrange(1, 7), suerte.choice(["cara", "cruz"]))
cartas = ["as", "dos", "tres", "sota", "rey"]
suerte.shuffle(cartas)
cartas
```

```salida
4 cara
['sota', 'dos', 'as', 'tres', 'rey']
```

```python-nuevo
`random.Random()`: Un generador tuyo, con su semilla. Sin semilla, se la pide al sistema del ordenador, que va juntando cosas que no se repiten.
`.choice()`: Uno cualquiera de la lista.
`.randrange()`: Un entero al azar, contando como `range`.
`.shuffle()`: Desordena la misma lista. No devuelve nada.
```

Para una clave:

```python
import secrets

len(secrets.token_hex(16))
```

```salida
32
```

```python-nuevo
`import secrets`: Azar que no se puede repetir ni adivinar. No admite semilla.
`secrets.token_hex()`: Un texto al azar. Con 16 bytes son 32 letras y cifras.
```

Aquí se ve solo lo largo que es, porque el texto cambia cada vez.

### Qué hace distinto

`random` no guarda un número, sino 624, y tarda en repetirse una cantidad de números que tiene seis mil cifras. Pero mirando 624 seguidos se pueden calcular todos los que vienen. `secrets` se los pide al sistema, que los saca de cosas que nadie controla: el momento exacto en que tocas una tecla o en que contesta el disco.

### Cuánto se gana

```ventaja
pregunta: Para 100 000 números, ¿cuánto más rápido será NumPy?
una: len(azar(1, n))
otra: len(np.random.default_rng(1).integers(0, 2**31, n))
crece: números
con: 10, 1000, 100000
hasta: 1000000
importa: import numpy as np
da: 5 a 1000
explicacion: Unas veinte veces. Con pocos números pierde, porque preparar el generador cuesta más que hacer diez cuentas. Con muchos, los hace todos seguidos sin volver a Python.
```

### Qué límites quita

```destinos
azar(1, 1000)[999] % 2 = 1 → random.Random(1).choices([0, 1], k=1000).count(1) = 527 | Desaparece | De mil, más o menos la mitad son unos, y no van por turnos.
```

### Una costumbre: decir con qué semilla

¿Cuántas veces suman 7 dos dados? Se puede calcular, y también se puede tirar diez mil veces y contar. Si lo cuentas así, di la semilla:

```python
import random


def suman_siete(tiradas, semilla):
    suerte = random.Random(semilla)
    veces = 0
    for vez in range(tiradas):
        if suerte.randrange(1, 7) + suerte.randrange(1, 7) == 7:
            veces += 1
    return veces / tiradas


print(suman_siete(10000, semilla=1))
suman_siete(10000, semilla=1)
```

```salida
0.1675
0.1675
```

Quien lo lea puede repetirlo, y le saldrá lo mismo hasta la última cifra. Y si un día falla algo, la semilla es lo que hace falta para verlo fallar otra vez. Fíjate en que el generador se crea dentro: si lo compartiera todo el programa, bastaría con que otra función pidiera un número para que cambiaran los tuyos.

### Cuándo escribir la tuya

Cuando dos programas escritos en lenguajes distintos tengan que dar los mismos números, como un juego en el móvil y en la consola. Para un secreto, **nunca**. En «Resolver» vas a ver por qué.

## Resolver

Cuatro problemas, de menos a más, y al final una función con un fallo, para romperla. No hacen falta para seguir.

### Un mundo que sale de una palabra

Escribe `mundo`, que recibe una palabra y un ancho, y devuelve un paisaje visto de lado: `~` es agua, `.` es hierba y `^` es montaña.

Para que la palabra sea una semilla, conviértela en un número: por cada letra, lo que llevas por 257, más su `ord`. El terreno ya se elige bien: parte el reloj en tres trozos iguales, como en «Llevar al límite».

```problema
clase: Usarlo
casos: mundo("HOLA", 12) = "~~~^.~~.^.^~"; mundo("CASA", 12) = "~~^~~^.^~~^~"; mundo("SOL", 12) = "^^~~^~^....~"; mundo("LOS", 12) = "^^~.~~.^~~~~"; mundo("TOMATE", 12) = ".^~~.^~^~.~."; mundo("MAR", 0) = ""
pista: Este código usa como semilla lo larga que es la palabra. ¿Qué les pasa a SOL y a MAR?
pista: Es la misma conversión que en «La huella de una contraseña», de Potencia modular, con 257 en lugar de 256: `semilla = semilla * 257 + ord(letra)`.
```

```empieza
def mundo(palabra, ancho):
    terrenos = "~.^"
    semilla = len(palabra)
    return "".join([terrenos[x * 3 // 2**31] for x in azar(semilla, ancho)])
```

```resuelto
def mundo(palabra, ancho):
    terrenos = "~.^"
    semilla = 0
    for letra in palabra:
        semilla = semilla * 257 + ord(letra)
    return "".join([terrenos[x * 3 // 2**31] for x in azar(semilla, ancho)])
```

SOL y LOS tienen las mismas letras y dan mundos distintos. Pide un ancho de mil: la palabra sigue ocupando tres letras. Y cambia el 257 por 256: TOMATE y MATE darán el mismo mundo. El reloj de `azar` tiene 2³¹ horas, y multiplicar cuatro veces por 256 da vueltas enteras, así que solo contarían las cuatro últimas letras. En los juegos de verdad, un planeta entero ocupa lo que ocupa su semilla.

### Cuánto tarda en repetirse

Tarde o temprano, los números empiezan a repetirse. Escribe `largo_del_ciclo`, que recibe la semilla y los tres números de la cuenta, y dice cuántos números tiene la parte que se repite.

```problema
clase: Darle la vuelta
casos: largo_del_ciclo(7, 5, 3, 16) = 16; largo_del_ciclo(7, 6, 3, 16) = 1; largo_del_ciclo(1, 3, 0, 16) = 4; largo_del_ciclo(1, 2, 0, 12) = 2; largo_del_ciclo(0, 1, 4, 10) = 5; largo_del_ciclo(5, 0, 3, 9) = 1
pista: Este código cuenta todos los números distintos. Con el 6 salen 13, 1, 9, 9, 9… ¿Cuáles se repiten?
pista: Apunta en un diccionario en qué paso salió cada número. Cuando salga uno que ya estaba, resta los dos pasos.
```

```empieza
def largo_del_ciclo(semilla, por, mas, horas):
    return len(set(azar(semilla, horas, por, mas, horas)))
```

```resuelto
def largo_del_ciclo(semilla, por, mas, horas):
    vistos = {}
    pasos = 0
    while semilla not in vistos:
        vistos[semilla] = pasos
        semilla = (por * semilla + mas) % horas
        pasos += 1
    return pasos - vistos[semilla]
```

El dibujo tiene forma de ρ, la letra griega: un trozo por el que se pasa una vez y una vuelta de la que no se sale. Con esa forma y la misma cuenta, John Pollard encontró en 1975 una manera de partir números en primos mucho más rápida que ir probando.

### El número que viene

Un casino reparte premios con una cuenta como esta. No sabes por cuánto multiplica ni cuánto suma, solo las horas del reloj. Has visto salir tres números seguidos. Escribe `el_siguiente`, que recibe esos tres y las horas, y dice cuál viene.

La resta de los dos primeros siempre se podrá deshacer en ese reloj.

```problema
clase: Darle la vuelta
casos: el_siguiente(6, 1, 8, 16) = 11; el_siguiente(1103527590, 377401575, 662824084, 2**31) = 1147902781; el_siguiente(44, 55, 14, 101) = 75; el_siguiente(1, 2, 4, 11) = 8
pista: Este código supone que siempre se suma lo mismo. De `a` a `b` y de `b` a `c`, lo que se suma es igual. ¿Qué queda si restas las dos cuentas?
pista: Queda `(b - a) * por == c - b`, en el reloj. Divide con `inverso(b - a, horas)`. Después, `mas` es lo que le falta a `por * a` para llegar a `b`.
```

```empieza
def el_siguiente(a, b, c, horas):
    return (c + (c - b)) % horas
```

```resuelto
def el_siguiente(a, b, c, horas):
    por = (c - b) * inverso(b - a, horas) % horas
    mas = b - por * a
    return (por * c + mas) % horas
```

Los tres del segundo caso son los primeros que da `azar(1, 3)`. Con tres números ya se saben todos los que vienen. Y como en esa cuenta se turnan pares e impares, la resta es siempre impar, y en un reloj de 2³¹ horas se puede deshacer siempre. Ha pasado de verdad: en 1999 se descubrió que una web de póquer barajaba con una semilla que se podía averiguar mirando las primeras cartas.

### Barajar sin trampa

Para barajar bien, ve desde la última carta hasta la segunda. A cada una cámbiala de sitio con otra elegida al azar **entre las que hay hasta ella**, contándola también.

Escribe `barajar`, que recibe una lista de cartas y una semilla. Pide a `azar` tantos números como cartas, y para la carta del lugar `i` elige el lugar `numeros[i] * (i + 1) // 2**31`. La lista que recibe no se cambia.

```problema
clase: Combinarlo
casos: barajar([1, 2, 3, 4, 5], 1) = [2, 4, 1, 3, 5]; barajar([1, 2, 3, 4, 5, 6, 7], 5) = [6, 3, 1, 7, 2, 5, 4]; barajar(["A", "B", "C"], 9) = ["C", "A", "B"]; barajar(["A"], 3) = ["A"]; barajar([], 3) = []
pista: Este código va del principio al final y cambia cada carta por cualquiera de todas. ¿En qué orden pide el enunciado que vayas?
pista: `range(len(cartas) - 1, 0, -1)` va del último lugar al segundo.
```

```empieza
def barajar(cartas, semilla):
    cartas = cartas[:]
    numeros = azar(semilla, len(cartas))
    for i in range(len(cartas)):
        j = numeros[i] * len(cartas) // 2**31
        cartas[i], cartas[j] = cartas[j], cartas[i]
    return cartas
```

```resuelto
def barajar(cartas, semilla):
    cartas = cartas[:]
    numeros = azar(semilla, len(cartas))
    for i in range(len(cartas) - 1, 0, -1):
        j = numeros[i] * (i + 1) // 2**31
        cartas[i], cartas[j] = cartas[j], cartas[i]
    return cartas
```

El código del principio también baraja, y a simple vista no se nota nada. Pero hace trampa. Con tres cartas elige tres veces entre tres, que son 27 caminos, y solo hay 6 órdenes. 27 no se puede repartir entre 6, así que unos salen más que otros. El bueno elige entre 3 y después entre 2: seis caminos, uno para cada orden.

```datos
3 * 3 * 3 = 27
```

### Funciona casi siempre

Quien escribió esta versión quería que los números no crecieran. En los tres casos de abajo acierta.

```rompe
casos: azar(1, 2) = [1103527590, 377401575]; azar(2024, 3) = [131874305, 695264422, 153100007]; azar(7, 1, 5, 3, 16) = [6]
rompe: 7, 2, 5, 3, 16
vale: cuantos >= 0 and horas > 0 | No se pueden pedir menos de 0 números, y el reloj tiene que tener alguna hora.
pista: ¿Qué es lo más grande que puede salir de `% horas`? ¿Y después de sumar?
pista: Con el reloj grande casi nunca se pasa. Prueba con uno pequeño y pide unos cuantos números.
```

```rota
def azar(semilla, cuantos, por=1103515245, mas=12345, horas=2**31):
    salida = []
    for vez in range(cuantos):
        semilla = por * semilla % horas + mas
        salida.append(semilla)
    return salida
```

Con el reloj de 16 da un 17, que no es una hora. Con el grande, sumar 12345 solo se pasa una vez de cada 170 000, más o menos. Podrías usarla durante meses sin ver nada raro, hasta que un día algo falle y nadie sepa por qué.

Un fallo que sale una vez de cada cien mil no se busca esperando. Se busca **cambiando los datos para que salga más**: un reloj de 16 lo enseña a la primera.

```datos
170000 < 2**31 / 12345 < 175000 = True
```
