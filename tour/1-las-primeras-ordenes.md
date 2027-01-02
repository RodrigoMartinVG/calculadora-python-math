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

A ese nombre se le llama variable. El signo `=` no dice que dos cosas sean iguales. Da una orden: calcula lo de la derecha y guárdalo con este nombre.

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
bien: Los minutos salen de 500, y después `segundos` pasa a ser 20. En otro orden saldría `0 20`.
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
