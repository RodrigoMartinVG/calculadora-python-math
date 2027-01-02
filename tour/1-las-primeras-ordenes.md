# Las primeras órdenes

parte: Empezar
pregunta: ¿Qué es un programa?
programa: convierte segundos en minutos y segundos
podras: leer un programa de arriba abajo, hacer cuentas con él, guardar valores con un nombre y arreglarlo cuando falla

```python
segundos = 500
print(f"{segundos // 60} min y {segundos % 60} s")
```

```salida
8 min y 20 s
```

## Ejecutar un programa

id: ejecutar
idea: Un programa es una lista de instrucciones, y Python las sigue de arriba abajo.

`print` enseña en la pantalla lo que va entre sus paréntesis. Un texto lleva comillas, y sale tal cual. Un número va sin ellas.

Para que pase algo hay que ejecutarlo. Hasta entonces, un programa solo es texto.

```python
print("El video dura")
print(500)
```

```salida
El video dura
500
```

```cambia
pide: Pulsa Ejecutar y mira lo que sale. Después añade una tercera línea que enseñe `segundos`.
da: El video dura | 500 | segundos
pista: Es igual que la primera línea, con otra palabra entre las comillas.
bien: Has escrito tu primera instrucción. Sale la última porque está la última.
```

```solucion
print("El video dura")
print(500)
print("segundos")
```

## Números y cuentas

id: numeros
idea: Python suma, resta, multiplica y divide, y además sabe repartir.
mas: ficha/euclides

Los signos son `+`, `-`, `*` y `/`. Los decimales se escriben con punto. Para elevar se usa `**`: `2 ** 3` es 2 · 2 · 2.

Hay dos signos que se usan mucho al programar. `//` divide y se queda con la parte entera. `%` da el resto, lo que sobra. En 500 segundos caben 8 minutos, y sobran 20 segundos.

```python
print(500 / 60)
print(500 // 60)
print(500 % 60)
```

```salida
8.333333333333334
8
20
```

```cambia
pide: Otro vídeo dura 150 segundos. Cambia las tres líneas para saber cuánto es.
da: 2.5 | 2 | 30
pista: Solo hay que cambiar el 500. Un minuto sigue teniendo 60 segundos.
bien: Son dos minutos y medio, o 2 minutos y 30 segundos. `%` sirve siempre que algo se reparte y sobra.
```

```solucion
print(150 / 60)
print(150 // 60)
print(150 % 60)
```

## Nombres

id: nombres
idea: Un valor se guarda con un nombre, y después se usa por su nombre.
mas: python#cambiar-dos-variables-entre-si

Se le llama variable. El signo `=` no dice que dos cosas sean iguales. Da una orden: calcula lo de la derecha y guárdalo con este nombre.

Por eso la tercera línea no es un disparate: `segundos` pasa a ser lo que sobra, y el valor de antes se pierde. Con una coma, `print` enseña dos cosas seguidas.

```python
segundos = 500
minutos = segundos // 60
segundos = segundos % 60
print(minutos, segundos)
```

```salida
8 20
```

```adivina
pide: Sin ejecutarlo: ¿qué va a salir?
opciones: 8 500 | 8 20 | 0 20
bien: Los minutos salen de 500, antes de cambiar `segundos`. Al revés saldría `0 20`.
```

### 2

```ordena
pide: 200 minutos son 3 horas y 20 minutos. Ordena las líneas para que salga `3 20`. Una sobra: déjala abajo.
da: 3 20
pista: Un nombre no se puede usar hasta que existe. Lo primero es guardar los minutos, y lo último, enseñar el resultado.
bien: La que sobra cambia `minutos` antes de tiempo. Detrás de ella ya no se sabría cuántos había.
```

```lineas
print(horas, resto)
resto = minutos % 60
minutos = minutos // 60
horas = minutos // 60
minutos = 200
```

```solucion
minutos = 200
horas = minutos // 60
resto = minutos % 60
print(horas, resto)
```

### 3

```python
monedas = 20
```

```escribe
pide: En un juego gastas 5 monedas, y después doblas las que te quedan. Escribe debajo cuántas tienes al final. Se va a probar empezando con otras cantidades.
pista: Puedes usar el mismo nombre todo el rato: `monedas = monedas - 5`, y en la línea siguiente, el doble.
bien: Cada línea parte de lo que dejó la anterior. Si se hicieran al revés, saldrían 35.
```

```casos
monedas = 20 => 30
monedas = 5 => 0
monedas = 8 => 6
```

```solucion
monedas = 20
monedas = monedas - 5
monedas = monedas * 2
print(monedas)
```

## El orden de una cuenta

id: orden
idea: Python multiplica y divide antes de sumar y restar, como en el colegio.

Primero van las potencias. Después, `*`, `/`, `//` y `%`. Al final, `+` y `-`. Entre dos que van a la vez, primero la de la izquierda.

Los paréntesis mandan: lo que llevan dentro se hace antes. Si dudas, ponlos. A veces sobran, pero no estorban, y quien lea el programa tampoco tendrá que dudar.

```python
precio = 10
envio = 3
print(precio + envio * 2)
print((precio + envio) * 2)
```

```salida
16
26
```

```adivina
pide: Sin ejecutarlo: ¿qué sale en la segunda línea?
opciones: 16 | 23 | 26
bien: Los paréntesis suman primero: dos veces 13. Sin ellos se multiplica antes, y solo se dobla el envío.
```

### 2

```python
ana = 7
eva = 9
media = ana + eva / 2
print(media)
```

```salida
11.5
```

```cambia
pide: La media de 7 y 9 es 8, y salen 11.5. Arréglalo.
da: 8
sin: 8
pista: Primero hay que sumar las dos notas, y después repartir la suma entre 2.
bien: No falló: dio un número que parece bueno. Por eso conviene probar con una cuenta que sepas hacer a mano.
```

```solucion
ana = 7
eva = 9
media = (ana + eva) / 2
print(media)
```

### 3

```python
f = 212
```

```escribe
pide: Para pasar de grados Fahrenheit a centígrados se restan 32, se multiplica por 5 y se divide entre 9. Escríbelo debajo.
pista: En una sola línea, la resta va entre paréntesis. También puedes hacerlo en tres líneas, una por paso.
bien: El agua hierve a 212 de los suyos, que son 100 de los nuestros. Sin los paréntesis, lo que se multiplicaría es el 32.
```

```casos
f = 212 => 100
f = 32 => 0
f = 50 => 10
```

```solucion
f = 212
print((f - 32) * 5 / 9)
```

## Decimales que no son exactos

id: decimales
idea: Un número con decimales se guarda casi exacto, y a veces se nota.
mas: numeros#comparar-numeros-con-decimales

El ordenador escribe los números con ceros y unos. Así, 0.1 no se acaba nunca, como le pasa a un tercio en 0.3333…, y se guarda hasta donde cabe. Al sumar, el trocito que falta puede asomar.

No es un fallo de Python: pasa en casi todos los lenguajes. Para enseñar un resultado basta con redondearlo. `round(8.333, 1)` lo deja en 8.3.

```python
total = 0.1 + 0.2
print(total)
```

```salida
0.30000000000000004
```

```cambia
pide: Ejecútalo y mira el final del número. Después redondéalo a dos decimales, para que salga `0.3`.
da: 0.3
con: round
sin: 0.3
pista: Dentro del `print` va `round(total, 2)`: el número y cuántos decimales quieres.
bien: Con dinero se suele contar en céntimos. Son enteros, y un entero es siempre exacto.
```

```solucion
total = 0.1 + 0.2
print(round(total, 2))
```

## Textos con valores dentro

id: textos
idea: Con una `f` delante de las comillas, un texto puede llevar valores dentro.
mas: python#juntar-texto-y-numeros

Un texto va entre comillas. Si delante lleva una `f`, lo que esté entre llaves no se escribe tal cual: se calcula, y se pone el resultado en su sitio.

Dentro de las llaves cabe un nombre, y también una cuenta. Sin la `f`, saldrían las llaves y la cuenta, letra por letra.

```python
segundos = 500
print(f"{segundos // 60} min")
```

```salida
8 min
```

```cambia
pide: Haz que diga `8 min y 20 s`, con los dos números calculados.
da: 8 min y 20 s
sin: 20
pista: Detrás de `min` va una `y`, y después otra cuenta entre llaves: `{segundos % 60}`.
bien: Pon otro número en la primera línea y ejecútalo otra vez: el texto se pone al día solo.
```

```solucion
segundos = 500
print(f"{segundos // 60} min y {segundos % 60} s")
```

### 2

```python
precio = 12
entradas = 3
print("Son precio * entradas euros")
```

```salida
Son precio * entradas euros
```

```cambia
pide: Tiene que decir `Son 36 euros`, y sale la cuenta sin hacer. Arréglalo.
da: Son 36 euros
sin: 36
pista: Le faltan dos cosas: la `f` de delante y las llaves alrededor de la cuenta.
bien: Con una sola de las dos no basta. Sin la `f` salen las llaves, y sin las llaves, las palabras.
```

```solucion
precio = 12
entradas = 3
print(f"Son {precio * entradas} euros")
```

### 3

```python
lado = 5
```

```escribe
pide: Un cuadrado de lado 5 mide 20 por fuera y tiene 25 de superficie. Escribe un programa que lo diga así: `20 de borde y 25 de superficie`.
pista: El borde es `lado * 4`, y la superficie, `lado * lado`. Van dentro del texto, cada una entre sus llaves.
bien: El texto es siempre el mismo, y los números salen del lado que tenga.
```

```casos
lado = 5 => 20 de borde y 25 de superficie
lado = 1 => 4 de borde y 1 de superficie
lado = 10 => 40 de borde y 100 de superficie
```

```solucion
lado = 5
borde = lado * 4
area = lado * lado
print(f"{borde} de borde y {area} de superficie")
```

## Cuando algo falla

id: errores
idea: Si algo falla, Python se para y dice en qué línea y por qué.
mas: python#leer-un-mensaje-de-error

Le pasa a todo el mundo, todos los días. Un error no estropea nada: se lee, se corrige y se ejecuta otra vez. Arriba sale una explicación en español, que pone esta web. Debajo, lo que dice Python.

Aquí el 500 lleva comillas, así que es un texto, y un texto no se puede dividir. Pasa a menudo, porque lo que se lee de un archivo llega como texto. `int("500")` es el número 500, y `str(500)`, el texto.

```python
segundos = "500"
print(f"{segundos // 60} min y {segundos % 60} s")
```

```salida
TypeError: unsupported operand type(s) for //: 'str' and 'int'
```

```cambia
pide: Ejecútalo y lee el error. Después arréglalo sin quitar las comillas.
da: 8 min y 20 s
con: "500"
pista: Basta con la primera línea: guarda en `segundos` lo que da `int("500")`.
bien: Python decía eso: `//` no sirve entre un texto (`str`) y un número entero (`int`).
```

```solucion
segundos = int("500")
print(f"{segundos // 60} min y {segundos % 60} s")
```

### 2

```python
precio = 12
entradas = "3"
total = preco * entradas
print("Son", total, "euros")
```

```salida
NameError: name 'preco' is not defined
```

```cambia
pide: Este programa tiene dos fallos, y el segundo no se ve hasta arreglar el primero. Tiene que decir `Son 36 euros`.
da: Son 36 euros
sin: 36
pista: El primero es una letra. Al arreglarlo sale un número larguísimo: mira si `entradas` es un número o un texto.
bien: Del primero te avisó Python. Del segundo no: `12 * "3"` repite el texto doce veces, y eso no es ningún error. Hay que mirar lo que sale.
```

```solucion
precio = 12
entradas = 3
total = precio * entradas
print("Son", total, "euros")
```

### 3

```python
horas = "7"
```

```escribe
pide: Las horas llegan como texto. Escribe debajo cuántos minutos son, así: `420 min`. No le quites las comillas: se va a probar con otros textos.
pista: `int(horas)` es el número. La cuenta entera cabe dentro de las llaves: `{int(horas) * 60}`.
bien: Sin el `int` no habría fallado: habría salido el 7 escrito sesenta veces.
```

```casos
horas = "7" => 420 min
horas = "0" => 0 min
horas = "24" => 1440 min
```

```solucion
horas = "7"
print(f"{int(horas) * 60} min")
```

## Desde cero: también las horas

id: horas
idea: Ahora lo escribes tú, con lo que has visto en estas páginas.

Una película dura 4000 segundos. El programa tiene que decir cuántas horas, minutos y segundos son. Se hace en tres pasos:

1. Las horas: cuántas veces caben 3600 segundos.
2. Lo que sobra, guardado con un nombre.
3. Los minutos y los segundos de lo que sobra, como antes.

```python
segundos = 4000
```

```escribe
pide: Escribe las líneas que faltan. Tiene que salir escrito así: `1 h, 6 min y 40 s`. Deja la primera, que va a cambiar para probarlo con otras duraciones.
pista: Empieza con `horas = segundos // 3600` y `resto = segundos % 3600`. Los minutos salen de `resto`.
bien: Has escrito un programa entero. Sirve para cualquier duración, y no solo para esta película.
```

```casos
segundos = 4000 => 1 h, 6 min y 40 s
segundos = 59 => 0 h, 0 min y 59 s
segundos = 7200 => 2 h, 0 min y 0 s
```

```solucion
segundos = 4000
horas = segundos // 3600
resto = segundos % 3600
minutos = resto // 60
print(f"{horas} h, {minutos} min y {resto % 60} s")
```
