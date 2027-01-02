# Teorema chino del resto
funcion: desde_restos
entradas: restos = [2, 3, 2], modulos = [3, 5, 7]
columnas: resto, modulo, x, salto
resumen: Averigua un número a partir de lo que sobra al dividirlo entre varios.
aprendes: a arreglar una condición detrás de otra sin estropear las que ya se cumplían.
siguiente: Hasta aquí, lo que da vueltas se ha usado para saber. En la próxima se usa para lo contrario: que nadie sepa qué número viene.

## A mano

Vas de excursión con un grupo, y hay que contarlo. En filas de 3 sobran 2. En filas de 5 sobran 3. En filas de 7 sobran 2. **¿Cuántos van?**

Podrías probar todos los números. Es más corto ir **condición a condición**:

1. De 3 en 3 sobran 2. Vale el **2**, y desde él, de 3 en 3: 2, 5, 8, 11…
2. De esos, ¿cuál deja 3 al contar de 5 en 5? El 2, no. El 5, no. El **8**, sí.
3. El 8 ya cumple dos. Para seguir buscando sin estropearlas hay que dar saltos que sean filas enteras de 3 y también de 5: de **15** en 15. 8, 23, 38…
4. De esos, ¿cuál deja 2 al contar de 7 en 7? El 8, no. El **23**, sí.

Van **23**.

Lo importante es el paso 3. Cada vez que se cumple una condición, el salto se hace más largo, y así no se vuelve a perder.

**Ahora tú.** De 4 en 4 sobran 3, y de 9 en 9 sobra 1. ¿Cuál es el número más pequeño? Empieza por el que quieras de los dos, y mira con cuál das menos saltos.

```respuesta
Es el **19**. Empezando por el de 9 en 9: 1, 10, 19. Dos saltos. Empezando por el de 4 en 4: 3, 7, 11, 15, 19. Cuatro. Conviene empezar por **el salto más largo**.
```

```datos
desde_restos([2, 3, 2], [3, 5, 7]) = 23
desde_restos([2, 3], [3, 5]) = 8
desde_restos([3, 1], [4, 9]) == 19 = True
```

## Predecir

Cada condición es un **reloj**. En el de 3 horas, un número marca lo que sobra al dividirlo entre 3. Se busca el número con el que cada reloj marca lo suyo.

```partes
2: Empieza en el 0, con saltos de uno
4: Cuántos saltos hacen falta para que este reloj marque lo suyo
5: Los da
6: El salto se alarga, para no estropear este reloj
```

```predecir
pregunta: Los relojes son de 4, de 5 y de 9 horas. Cuando va a arreglar el último, ¿de cuánto en cuánto salta?
respuesta: 20
comprobar: tras 2 salto desde_restos([1, 2, 3], [4, 5, 9])
si 9: Ese es el reloj que va a arreglar. ¿Qué saltos dejan quietos a los otros dos?
si 5: Con saltos de 5, el reloj de 5 no se mueve. ¿Y el de 4?
si 180: Ese será el salto después de arreglar el tercero.
pista: El salto tiene que dar vueltas enteras en el reloj de 4 y en el de 5.
explicacion: 4 × 5. Con saltos de 20, los dos primeros relojes dan vueltas enteras y siguen marcando lo mismo.
```

```predecir
pregunta: En la excursión eran 23. ¿Cuál es el siguiente número que cumple las tres condiciones?
respuesta: 128
comprobar: da min(x for x in range(24, 500) if desde_restos([x % 3, x % 5, x % 7], [3, 5, 7]) == 23)
si 38: 38 cumple las dos primeras. De 7 en 7 sobran 3.
si 46: Con el doble no se arregla: de 3 en 3 sobraría 1.
pista: ¿Qué salto deja quietos los tres relojes a la vez?
explicacion: 23 + 105. Los tres relojes tardan 3 × 5 × 7 en volver a marcar lo mismo a la vez. Por eso hay que saber más o menos cuántos van: 23 y 128 son imposibles de distinguir contando filas.
```

```repaso
pregunta: ¿Cuánto es `desde_restos({restos}, {modulos})`?
comprobar: da desde_restos({restos}, {modulos})
con: [1, 2], [2, 3]; [1, 1], [4, 7]; [2, 0], [5, 6]; [2, 3], [4, 5]; [5, 2], [9, 4]; [1, 0], [8, 3]
pista: Escribe los que cumplen la primera condición, saltando de {modulos[0]} en {modulos[0]}, hasta que uno cumpla la segunda.
explicacion: Es el número más pequeño que, dividido entre cada uno de los de la segunda lista, deja lo que dice la primera.
```

## Ejecutar

Un reloj por condición, y en cada uno, marcada, la hora que tiene que dar. Mira los relojes ya arreglados: dan vueltas enteras y no se mueven de su hora.

```frases
2: Empieza en el 0. De momento puede saltar de uno en uno: no hay nada que estropear.
3 si veces[3] > len(modulos): Todos los relojes marcan lo suyo.
3: Va a por el reloj de {modulos[veces[3] - 1]} horas, que tiene que marcar las {restos[veces[3] - 1] % modulos[veces[3] - 1]}.
4 si x % modulo == resto % modulo: Con el {x} ya las marca. No hace falta ningún salto.
4: Con el {x} marca las {x % modulo}. Calcula cuántos saltos de {salto} lo llevan a las {resto % modulo}.
5 si saltos == 0: Se queda en el {x}.
5: {saltos} {"salto" if saltos == 1 else "saltos"} de {salto}: pasa del {x} al {x + salto * saltos}.
6: Para no estropear este reloj, desde ahora salta de {salto * modulo} en {salto * modulo}.
7: Es el {x}.
fin si inicio["restos"] == [2, 3, 2] and inicio["modulos"] == [3, 5, 7]: Devuelve {valor}. Son los de la excursión: 7 filas de 3 y sobran 2, 4 filas de 5 y sobran 3, 3 filas de 7 y sobran 2.
fin: Devuelve {valor}. El siguiente está {salto} más allá.
```

```pregunta
6 si veces[6] == 2 and modulo > 1 and salto > 1: Los relojes de {modulos[0]} y de {modulos[1]} ya marcan lo suyo. ¿De cuánto en cuánto hay que saltar ahora?
opciones: {sorted({salto, modulo, salto + modulo, salto * modulo})}
respuesta: {salto * modulo}
comprobar: {luego(3)["salto"]}
acierto: Sí. Con {salto * modulo}, los dos dan vueltas enteras.
fallo si dicha == salto: Con saltos de {salto}, el reloj de {modulo} se movería de su hora.
fallo si dicha == modulo: Con saltos de {modulo}, el reloj de {salto} se movería de su hora.
fallo: Tiene que ser múltiplo de los dos, para que ninguno se mueva.
```

## Entender

**Por qué no estropea nada.** 15 es múltiplo de 3 y de 5. Si sumas 15, el reloj de 3 da cinco vueltas y el de 5 da tres, y los dos acaban donde estaban. El único que se mueve es el que falta.

**Cuántos saltos.** A mano has ido probando. La línea 4 lo calcula. Al reloj le falta avanzar `resto - x`, y cada salto lo mueve `salto`. Es una división, y en un reloj se divide con el inverso, como en la ficha 10.3. `pow(salto, -1, modulo)` es ese inverso.

**Por qué hay justo uno.** Con relojes de 3, 5 y 7 se pueden ver 105 combinaciones de horas distintas. Y del 0 al 104 hay 105 números. A cada uno le toca la suya, y ninguna se repite: si dos números marcaran lo mismo en los tres relojes, su resta sería múltiplo de 3, de 5 y de 7, o sea, de 105. Y del 0 al 104 no hay dos tan separados. Solo falla si dos relojes comparten un divisor.

**De quién es.** La excursión, con esos mismos números, está en un manual chino de hace más de mil quinientos años, el de Sunzi. No es el Sunzi de *El arte de la guerra*: solo se llamaban igual.

```datos
3 * 5 * 7 = 105
len({(x % 3, x % 5, x % 7) for x in range(105)}) = 105
```

```python
x = desde_restos([2, 3, 2], [3, 5, 7])
print(x, "marca", x % 3, x % 5, x % 7)
print(x + 105, "marca", (x + 105) % 3, (x + 105) % 5, (x + 105) % 7)
```

```salida
23 marca 2 3 2
128 marca 2 3 2
```

```lineas
1: Define la función. Recibe lo que tiene que marcar cada reloj, y cuántas horas tiene.
2: El número que va buscando, y de cuánto en cuánto puede saltar.
3: Coge los relojes de uno en uno, cada uno con su hora. `strict=True` avisa si una lista es más larga que la otra.
4: Lo que falta, dividido entre lo que avanza cada salto. Se divide en el reloj.
5: Da los saltos.
6: Multiplica el salto por las horas de este reloj, para que no se mueva más.
7: Devuelve el número que los cumple todos.
```

## Cambiar

Sabes que en la excursión van más de cien, así que 23 no puede ser. Escribe `los_que_cumplen`, que recibe los restos, los relojes y cuántos números quieres, y devuelve los primeros que cumplen todas las condiciones.

```cambiar
funcion: los_que_cumplen
pista: El primero ya lo tienes. ¿Cuánto hay que sumar para que ningún reloj se mueva?
casos: los_que_cumplen([2, 3, 2], [3, 5, 7], 4) = [23, 128, 233, 338]; los_que_cumplen([1, 1], [4, 7], 3) = [1, 29, 57]; los_que_cumplen([0, 2], [7, 8], 2) = [42, 98]; los_que_cumplen([3], [10], 3) = [3, 13, 23]; los_que_cumplen([1, 2], [2, 3], 0) = []
```

```inicio
def los_que_cumplen(restos, modulos, cuantos):
    x = desde_restos(restos, modulos)
    return [x + vez for vez in range(cuantos)]
```

```solucion
def los_que_cumplen(restos, modulos, cuantos):
    x = desde_restos(restos, modulos)
    salto = 1
    for modulo in modulos:
        salto *= modulo
    return [x + salto * vez for vez in range(cuantos)]
```

El salto es el mismo que tiene la función al terminar. Lo tira, y aquí hace falta.

## Llevar al límite

```limite
desde_restos([5, 3], [3, 5]) = 8 | Correcto. De 3 en 3 no pueden sobrar 5, pero en ese reloj 5 y 2 son la misma hora.
desde_restos([-1, -1, -1], [3, 4, 5]) = 59 | Correcto, y muy cómodo. «Falta uno para completar las filas» se escribe −1.
desde_restos([], []) = 0 | Correcto. Sin condiciones vale cualquier número, y el más pequeño es el 0.
desde_restos([1, 3], [4, 6]) = ValueError | Falla. El 9 cumple las dos, y no lo encuentra. 4 y 6 comparten el 2, y en ese reloj no se puede dividir.
```

```arreglo
caso: desde_restos([1, 3], [4, 6])
pista: Con saltos de 4 en el reloj de 6 solo se pasa por tres horas. ¿Cuáles? ¿Está el 3 entre ellas, saliendo del 1?
idea: Lo mismo que en el límite de Inverso modular: si los tres números de la división comparten un divisor, dividirlos entre él, y ya hay inverso. Si lo que falta no se puede dividir, las condiciones se contradicen y no hay ningún número. Y el salto se alarga solo hasta 12, que ya es múltiplo de 4 y de 6. Con 24 se saltaría la mitad de las respuestas.
prueba: desde_restos_cualquiera([1, 3], [4, 6]) = 9; desde_restos_cualquiera([2, 3], [4, 6]) = None; desde_restos_cualquiera([3, 5], [4, 6]) = 11; desde_restos_cualquiera([2, 3, 2], [3, 5, 7]) = 23
cuesta: Quien la use tiene que contar con que la respuesta puede ser `None`.
```

```arreglado
desde_restos_cualquiera
```

El segundo caso de la prueba se contradice: si de 4 en 4 sobran 2 el número es par, y si de 6 en 6 sobran 3, es impar.

**Ya sabes** resolver un problema de varias condiciones cumpliéndolas de una en una, sin perder las que ya tienes.

**Hoy** es como abre los mensajes OpenSSL, la pieza con la que cifra media internet. En lugar de una cuenta en un reloj de seiscientas cifras, hace dos en relojes de trescientas, y junta lo que marcan. Y es la manera de repartir una cuenta enorme. En lugar de multiplicar dos números de miles de cifras, cada procesador hace la cuenta en un reloj pequeño, sin hablar con los demás. Al final se junta lo que marca cada uno. Lo harás en «Resolver».

## Variantes

Una hace lo mismo que tú a mano. La otra prepara una pieza para cada reloj, y todas a la vez.

### Saltar hasta que marque

No calcula cuántos saltos faltan. Los va dando, y mira el reloj después de cada uno.

```variante
funcion: desde_restos_a_saltos
tipo: Punto de partida
mide: cuentas = 4; saltos = 5
datos: [2, 3, 2], [3, 5, 7]; [3, 1], [4, 9]; [999, 1000], [1000, 1001]
iguales: len(restos) == len(modulos) and min(modulos, default=1) > 0 and all(mcd(a, b) == 1 for i, a in enumerate(modulos) for b in modulos[:i])
```

```predecir
pregunta: Un número es múltiplo de 1000, y al dividirlo entre 1001 sobra 1. Sale del 0 y va de 1000 en 1000. ¿Cuántos saltos da?
respuesta: 1000
comprobar: veces 5 desde_restos_a_saltos([0, 1], [1000, 1001])
si 1: Después de un salto, el reloj de 1001 marca las 1000, no la 1.
si 1001: Con 1001 saltos habría dado la vuelta entera, y marcaría las 0.
pista: Un salto de 1000 en un reloj de 1001 horas es retroceder una. ¿Cuántas hay que retroceder del 0 al 1?
explicacion: El reloj marca 1000, 999, 998… y tarda 1000 saltos en llegar al 1. La oficial lo averigua con un inverso, sin saltar.
```

Con relojes pequeños gana en claridad. Con uno de cien cifras no terminaría. Y si las condiciones se contradicen, tampoco: salta para siempre.

### Una pieza por reloj

Para cada reloj busca un número que marque lo que toca en el suyo y **0 en todos los demás**. Después los suma. Como las otras piezas marcan 0, ninguna estorba.

```variante
funcion: desde_restos_por_piezas
tipo: Otra idea
mide: cuentas = 4; cuentas = 8
datos: [2, 3, 2], [3, 5, 7]; [3, 1], [4, 9]; [999, 1000], [1000, 1001]
iguales: len(restos) == len(modulos) and min(modulos, default=1) > 0 and all(mcd(a, b) == 1 for i, a in enumerate(modulos) for b in modulos[:i])
```

```predecir
pregunta: Con relojes de 3, 5 y 7, la pieza del primero es 70: marca 1 en el de 3, y 0 en los otros. ¿Cuál es la del reloj de 5?
respuesta: 21
comprobar: da desde_restos_por_piezas([0, 1, 0], [3, 5, 7])
si 42: Es múltiplo de 3 y de 7, pero de 5 en 5 sobran 2.
si 15: Esa es la del reloj de 7: es múltiplo de 3 y de 5.
pista: Tiene que ser múltiplo de 3 y de 7. Prueba con el primero.
explicacion: 21 es múltiplo de 3 y de 7, y de 5 en 5 sobra 1. Para que sobren 3, se pone tres veces.
```

Es la solución que da el libro de Sunzi: 2 veces 70, 3 veces 21 y 2 veces 15 son 233, y quitando vueltas de 105 quedan 23. Las piezas no dependen de los restos. Por eso es la mejor para hacer muchas preguntas a los mismos relojes, si guardas las piezas. Se hace en «En la práctica».

```datos
desde_restos_por_piezas([1, 0, 0], [3, 5, 7]) = 70
desde_restos_por_piezas([0, 0, 1], [3, 5, 7]) = 15
2 * 70 + 3 * 21 + 2 * 15 = 233
```

### Cuál usar

| Si… | Usa |
|---|---|
| Es una pregunta suelta | `desde_restos` |
| Lo haces a mano, o los relojes son pequeños | `desde_restos_a_saltos` |
| Vas a preguntar muchas veces con los mismos relojes | `desde_restos_por_piezas`, guardando las piezas |
| Los relojes pueden compartir divisores | `desde_restos_cualquiera`, el arreglo de «Llevar al límite» |
| Quieres más de una respuesta | `los_que_cumplen`, la de «Cambiar» |
| No quieres escribirla | `crt`, de SymPy. Es lo que sigue, «En la práctica» |

## En la práctica

SymPy la trae con su nombre en inglés, *Chinese remainder theorem*. Cuidado con el orden: primero los relojes y después los restos.

### Lo que se usa

```python
from sympy.ntheory.modular import crt

crt([3, 5, 7], [2, 3, 2])
```

```salida
(23, 105)
```

```python-nuevo
`from sympy.ntheory.modular import crt`: La tuya, con las listas al revés. Devuelve el número y cada cuánto se repite.
```

### Qué hace distinto

Va por piezas, como la segunda variante. Después comprueba la respuesta en todos los relojes. Si alguno no marca lo suyo, es que comparten un divisor, y lo resuelve de otra manera.

### Cuánto se gana

```ventaja
pregunta: Con 400 relojes de un millón de horas, ¿cuál irá más deprisa?
una: desde_restos(restos, modulos)
otra: crt(modulos, restos)[0]
crece: relojes
con: 10, 100, 400
hasta: 1000
importa: import random
importa: from sympy import primerange
importa: from sympy.ntheory.modular import crt
prepara: modulos = list(primerange(10**6, 10**6 + 40 * n))[:n]
prepara: restos = [random.randrange(modulo) for modulo in modulos]
da: 0.05 a 0.9
explicacion: La tuya, unas cuantas veces. La de SymPy también está escrita en Python, y además comprueba lo que da. Paga por aguantar los casos en los que la tuya se detiene.
```

### Qué límites quita

```destinos
desde_restos([1, 3], [4, 6]) = ValueError → crt([4, 6], [1, 3])[0] = 9 | Desaparece | Aguanta relojes que comparten un divisor. Si se contradicen, devuelve `None`.
```

### Una costumbre: hacer una sola vez lo que no cambia

Si vas a contar muchos grupos, los relojes son siempre los mismos. Solo cambian los restos. Lo caro es buscar las piezas, y basta con hacerlo una vez, antes de empezar:

```python
relojes = [3, 5, 7]
piezas = [desde_restos(pieza, relojes) for pieza in ([1, 0, 0], [0, 1, 0], [0, 0, 1])]
print(piezas)
for restos in ([2, 3, 2], [1, 2, 3], [0, 4, 6]):
    print(restos, producto_escalar(restos, piezas) % 105)
```

```salida
[70, 21, 15]
[2, 3, 2] 23
[1, 2, 3] 52
[0, 4, 6] 69
```

Dentro del bucle ya no se busca ningún inverso: tres productos, su suma y un resto. Cuando algo tarde demasiado, mira qué hay dentro del bucle que dé siempre lo mismo, y **sácalo fuera**. Muchas veces no hace falta más.

### Cuándo escribir la tuya

Si sabes que los relojes no comparten divisores, son siete líneas y va más deprisa. Si no lo sabes, usa `crt`.

## Resolver

Cuatro problemas, de menos a más, y al final una función con un fallo, para romperla. No hacen falta para seguir.

### Dos faros a la vez

Desde la playa se ven dos faros. Uno se enciende por primera vez en el segundo 3, y después cada 4. El otro, en el segundo 1, y después cada 7. ¿Cuándo se encienden a la vez?

Escribe `los_dos_encendidos`, que recibe cuándo se enciende cada uno por primera vez y cada cuánto lo repite, y devuelve el primer segundo en el que coinciden. Ojo: antes de su primera vez, un faro está apagado. Los tiempos no comparten divisores.

```problema
clase: Usarlo
casos: los_dos_encendidos([3, 1], [4, 7]) = 15; los_dos_encendidos([9, 1], [4, 7]) = 29; los_dos_encendidos([30, 1], [4, 7]) = 50; los_dos_encendidos([0, 0], [3, 5]) = 0; los_dos_encendidos([29, 1], [4, 7]) = 29; los_dos_encendidos([2, 3, 2], [3, 5, 7]) = 23
pista: Este código ya acierta en el primer caso. En el segundo dice 1, y el primer faro no se enciende hasta el 9.
pista: Si la respuesta es menor que `max(primeras)`, súmale una vuelta entera de todos a la vez, y otra, hasta que llegue.
```

```empieza
def los_dos_encendidos(primeras, cada):
    return desde_restos(primeras, cada)
```

```resuelto
def los_dos_encendidos(primeras, cada):
    segundo = desde_restos(primeras, cada)
    vuelta = 1
    for tiempo in cada:
        vuelta *= tiempo
    while segundo < max(primeras):
        segundo += vuelta
    return segundo
```

El resto dice **en qué momento de la vuelta** se enciende, pero no cuándo empieza. Al pasar un problema a relojes, mira siempre qué se ha perdido por el camino.

### Los días sin nadie

En un pueblo hay tres médicos. Uno está de guardia cada 3 días, otro cada 5 y otro cada 7, y hoy han coincidido los tres. Dentro de 105 días volverán a coincidir. ¿Cuántos de esos 105 días no hay nadie?

Escribe `sin_guardia`, que recibe cada cuánto le toca a cada uno, y devuelve cuántos días sin nadie hay hasta que se repite todo. Los números no comparten divisores.

```problema
clase: Darle la vuelta
casos: sin_guardia([3, 5, 7]) = 48; sin_guardia([2, 3]) = 2; sin_guardia([4]) = 3; sin_guardia([2, 3, 5]) = 8; sin_guardia([1, 5]) = 0; sin_guardia([4, 9]) = 24
pista: Este código quita los días de cada médico. Los días que coinciden dos, ¿cuántas veces los quita?
pista: Un día es una combinación de horas, y cada combinación sale una vez. Que no haya nadie es que ningún reloj marque 0. ¿Cuántas horas le quedan a cada reloj?
```

```empieza
def sin_guardia(cada):
    dias = 1
    for turno in cada:
        dias *= turno
    for turno in cada:
        dias -= dias // turno
    return dias + 1
```

```resuelto
def sin_guardia(cada):
    dias = 1
    for turno in cada:
        dias *= turno - 1
    return dias
```

2 × 4 × 6. Se multiplica porque los relojes no se estorban: cualquier hora de uno sale con cualquier hora de los otros. Es la cuenta de «¿Cuántas claves hay?», de [Inverso modular](/fichas/inverso-modular). Con dos primos, `(p - 1) * (q - 1)`, y con ella se fabrican las claves de la última ficha.

### Un hueco a medida

Los primos salen, de media, cada vez más separados. ¿Puedes fabricar un hueco? Quieres tres números seguidos en los que el primero se divida entre 2, el siguiente entre 3 y el siguiente entre 5. 8, 9 y 10 valen.

Escribe `seguidos`, que recibe los divisores, y devuelve el número más pequeño desde el que se cumple. Los divisores no comparten nada entre ellos.

```problema
clase: Darle la vuelta
casos: seguidos([2, 3, 5]) = 8; seguidos([4, 9, 25]) = 548; seguidos([2, 3, 5, 7]) = 158; seguidos([9, 4, 25]) = 423; seguidos([7]) = 0
pista: Si el segundo número, `x + 1`, es múltiplo de 3, ¿qué sobra al dividir `x` entre 3?
pista: Falta 1 para completar, y eso se escribe −1. En el siguiente faltan 2. Este código les pone el signo contrario.
```

```empieza
def seguidos(divisores):
    restos = [lugar for lugar in range(len(divisores))]
    return desde_restos(restos, divisores)
```

```resuelto
def seguidos(divisores):
    restos = [-lugar for lugar in range(len(divisores))]
    return desde_restos(restos, divisores)
```

548, 549 y 550 se dividen entre 4, 9 y 25. Con cien primos distintos tendrías cien números seguidos, cada uno con su divisor. Da una vuelta entera más, para que ninguno sea él mismo ese divisor, y ninguno será primo. Y con un millón, igual: **hay huecos tan largos como quieras**.

### Multiplicar por relojes

Para multiplicar 1234 × 5678 sin números grandes, hazlo en cuatro relojes: de 97, 98, 99 y 101 horas. En cada uno los números son de dos cifras, o poco más. Después se junta lo que marca cada uno.

Escribe `multiplicar_por_relojes`, que recibe los dos números y la lista de relojes. Si el producto es más pequeño que todas las horas multiplicadas, sale exacto. Si no, sale lo que sobra al dividirlo entre ellas.

```problema
clase: Combinarlo
casos: multiplicar_por_relojes(1234, 5678, [97, 98, 99, 101]) = 7006652; multiplicar_por_relojes(12, 8, [3, 5, 7]) = 96; multiplicar_por_relojes(0, 9, [4, 7]) = 0; multiplicar_por_relojes(12, 12, [3, 5, 7]) = 39
pista: Este código junta solo lo que marca el primer número. ¿Qué marca cada reloj con el producto?
pista: En cada reloj, `a % horas * (b % horas)`, y se queda con el resto. Después, `desde_restos`.
```

```empieza
def multiplicar_por_relojes(a, b, relojes):
    marcas = []
    for horas in relojes:
        marcas.append(a % horas)
    return desde_restos(marcas, relojes)
```

```resuelto
def multiplicar_por_relojes(a, b, relojes):
    marcas = []
    for horas in relojes:
        marcas.append(a % horas * (b % horas) % horas)
    return desde_restos(marcas, relojes)
```

En el último caso, 12 × 12 son 144, y con esos relojes solo se distinguen 105 números. Sale 39, que es 144 − 105. Para que quepa hacen falta más relojes, y nadie avisa.

```datos
144 - 105 = 39
12 * 12 = 144
```

### Cada reloj, con su salto

Quien escribió esta versión pensó que, para no mover un reloj, basta con saltar tanto como sus horas. Hasta la excursión le sale bien.

```rompe
casos: desde_restos([1, 2], [2, 3]) = 5; desde_restos([3, 1], [4, 9]) = 19; desde_restos([2, 3, 2], [3, 5, 7]) = 23
rompe: [1, 2, 3], [3, 5, 7]
vale: len(restos) == len(modulos) and 0 not in modulos and all(mcd(a, b) == 1 for i, a in enumerate(modulos) for b in modulos[:i]) | Las dos listas tienen que ser igual de largas, y los relojes no pueden compartir divisores.
pista: Con dos relojes acierta siempre. ¿Qué reloj se puede estropear si hay tres?
pista: El primero, al dar los saltos del tercero. Deja los relojes de la excursión y cambia lo que tienen que marcar.
```

```rota
def desde_restos(restos, modulos):
    x, salto = 0, 1
    for resto, modulo in zip(restos, modulos, strict=True):
        saltos = (resto - x) * pow(salto, -1, modulo) % modulo
        x += salto * saltos
        salto = modulo
    return x
```

Protege el último reloj y se olvida de los anteriores. Si tienen que marcar 1, 2 y 3, da 17. De 5 en 5 sobran 2 y de 7 en 7 sobran 3, pero de 3 en 3 también sobran 2, y tenía que sobrar 1.

Con la excursión acierta **por casualidad**: los saltos que estropean el primer reloj dan justo vueltas enteras. El ejemplo de siempre no habría descubierto nada. Cuando pruebes una función, no te quedes con el ejemplo que ya conoces: cambia los datos, y mejor si los elige otra persona.
