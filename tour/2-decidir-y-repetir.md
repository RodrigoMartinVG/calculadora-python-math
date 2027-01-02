# Decidir y repetir

parte: Empezar
pregunta: ¿Cómo hace mil cosas un programa de seis líneas?
programa: dice en cuántos meses ahorras 200
podras: escribir programas que eligen qué hacer y que repiten algo las veces que haga falta

```python
ahorro = 0
meses = 0
while ahorro < 200:
    ahorro = ahorro + 30
    meses = meses + 1
print(f"Tardas {meses} meses")
```

```salida
Tardas 7 meses
```

## Preguntar

id: verdadero
idea: Una pregunta da un valor: `True` si es verdad y `False` si no.
mas: python#pedir-dos-condiciones-a-la-vez

Se compara con `<`, `>`, `<=` (menor o igual), `>=` y `!=` (distinto). Para saber si son iguales, `==`, con dos signos: uno solo guarda un valor.

Con `and` tienen que cumplirse las dos preguntas, y con `or` basta una. `not` le da la vuelta a la respuesta.

```python
ahorro = 170
print(ahorro >= 200)
print(ahorro + 30 >= 200 and ahorro != 200)
```

```salida
False
True
```

```adivina
pide: La primera pregunta da `False`. ¿Y la segunda?
opciones: True | False | 200
bien: 170 + 30 son 200 justos, y a `>=` le vale. Y 170 no es 200: se cumplen las dos.
```

## Decidir con if

id: decidir
idea: Con `if`, una parte del programa solo se ejecuta si algo se cumple.
mas: python#elegir-entre-varios-casos

La línea del `if` termina en dos puntos. Lo que depende de ella va debajo, con cuatro espacios delante: esos espacios dicen qué está dentro. Lo que vuelve al borde se ejecuta siempre.

`else` recoge todos los demás casos. Va a la altura del `if`, también con dos puntos, y lo suyo, dentro.

```python
ahorro = 180
if ahorro >= 200:
    print("Ya llega")
print("Fin")
```

```salida
Fin
```

```cambia
pide: Como 180 no llega, solo sale `Fin`. Añade un `else` para que antes diga `Faltan 20`, calculándolo.
da: Faltan 20 | Fin
con: else
sin: 20
pista: Encima del último `print` va `else:`, sin espacios delante. Dentro, un texto con `f` y `{200 - ahorro}`.
bien: Pon 250 en la primera línea. Entra por el otro lado, y nunca por los dos.
```

```solucion
ahorro = 180
if ahorro >= 200:
    print("Ya llega")
else:
    print(f"Faltan {200 - ahorro}")
print("Fin")
```

## Más de dos casos

id: casos
idea: `elif` hace otra pregunta cuando la anterior no se ha cumplido.
mas: python#elegir-entre-varios-casos

Se miran en orden, de arriba abajo, y solo se ejecuta la primera parte que se cumple. Las de después ni se miran.

Puedes poner todos los `elif` que quieras. El `else` del final es para lo que quede, y no es obligatorio.

```python
ahorro = 180
if ahorro >= 200:
    print("Ya llega")
elif ahorro >= 100:
    print("Vas por la mitad")
else:
    print("Acabas de empezar")
```

```salida
Vas por la mitad
```

```cambia
pide: Con 180 falta muy poco. Añade un caso para que desde 150 diga `Falta poco`.
da: Falta poco
con: 150
pista: Tiene que ir antes que el de 100. Si va después, no llega a mirarse.
bien: 180 cumple las dos preguntas, la de 150 y la de 100. Gana la que va antes.
```

```solucion
ahorro = 180
if ahorro >= 200:
    print("Ya llega")
elif ahorro >= 150:
    print("Falta poco")
elif ahorro >= 100:
    print("Vas por la mitad")
else:
    print("Acabas de empezar")
```

## Repetir con while

id: mientras
idea: `while` repite mientras algo se cumpla, cuando no sabes cuántas vueltas harán falta.
mas: python#repetir-mientras-se-cumpla-algo

Mira la condición antes de cada vuelta. Si se cumple, hace lo de dentro y vuelve a mirar. Si no, sigue por debajo. A lo que da vueltas se le llama bucle.

Este programa ahorra 30 al mes y cuenta los meses que tarda en llegar a 200.

```python
ahorro = 0
meses = 0
while ahorro < 200:
    ahorro = ahorro + 30
    meses = meses + 1
print(meses)
```

```salida
7
```

```adivina
pide: Sin ejecutarlo: ¿cuántos meses van a salir?
opciones: 6 | 7 | 200
bien: A los 6 meses hay 180. Todavía es menos que 200, así que da otra vuelta.
```

## La vuelta que no acaba

id: sin-fin
idea: Si la condición se cumple siempre, el programa no termina nunca.
mas: python#salir-de-un-bucle-antes-de-tiempo

Pasa cuando dentro no cambia nada, o cuando cambia y se salta el final. Este programa repite mientras el ahorro sea distinto de 200. Va de 30 en 30: 180, 210, 240… Nunca vale 200 justos.

No se estropea nada. Pulsa Detener, y se puede volver a empezar.

```python
ahorro = 0
while ahorro != 200:
    ahorro = ahorro + 30
print(ahorro)
```

```cambia
pide: Ejecútalo y detenlo. Después cambia la condición para que pare al llegar a 200 o al pasarse.
da: 210
pista: Tiene que repetir mientras el ahorro sea menor que 200.
bien: Con `<` da igual saltarse el 200. En un bucle, «mientras no llegue» es más seguro que «mientras no sea».
```

```solucion
ahorro = 0
while ahorro < 200:
    ahorro = ahorro + 30
print(ahorro)
```

## Repetir con for

id: repetir
idea: `for` repite lo que tiene dentro, y en cada vuelta el nombre vale otra cosa.
mas: python#repetir-algo-un-numero-de-veces

`range(1, 4)` va dando 1, 2 y 3: empieza en el primero y no llega al segundo. Con un solo número empieza en 0, y `range(3)` da 0, 1 y 2.

`for` sirve cuando se sabe cuántas vueltas hay que dar. Si no se sabe, `while`.

```python
ahorro = 0
for mes in range(1, 4):
    ahorro = ahorro + 30
    print(mes, ahorro)
```

```salida
1 30
2 60
3 90
```

```cambia
pide: Haz que llegue hasta el mes 5.
da: 1 30 | 2 60 | 3 90 | 4 120 | 5 150
con: range
pista: El segundo número de `range` no llega a salir.
bien: Para llegar al 5 se escribe un 6. Es uno de los despistes más corrientes al programar.
```

```solucion
ahorro = 0
for mes in range(1, 6):
    ahorro = ahorro + 30
    print(mes, ahorro)
```

## Llevar la cuenta

id: acumular
idea: Una variable que empieza en 0 puede ir sumando lo que sale en cada vuelta.
mas: listas#sumar-contar-y-buscar-el-mayor

Se pone antes del bucle, para que empiece una sola vez. Dentro se le suma lo de cada vuelta, y al acabar tiene el total. Para contar es igual, pero se suma 1.

Este programa suma los números del 1 al 100. Con un `if` dentro del bucle, solo sumaría los que interesen.

```python
total = 0
for n in range(1, 101):
    total = total + n
print(total)
```

```salida
5050
```

```cambia
pide: Haz que sume solo los que se pueden dividir entre 3.
da: 1683
sin: 1683
pista: Dentro del `for`, un `if n % 3 == 0:`. La suma va dentro del `if`, con ocho espacios delante.
bien: Son 3, 6, 9… hasta 99. Verás mucho `total += n`, que es lo mismo que `total = total + n`, más corto.
```

```solucion
total = 0
for n in range(1, 101):
    if n % 3 == 0:
        total = total + n
print(total)
```

## Desde cero: el número que sube y baja

id: sube-y-baja
idea: Un bucle, un `if` dentro y una cuenta de los pasos. Lo escribes tú.

Coge un número. Si es par, divídelo entre 2. Si es impar, multiplícalo por 3 y suma 1. Repite hasta llegar a 1.

Desde el 6 se pasa por 3, 10, 5, 16, 8, 4, 2 y 1: son 8 pasos. Parece que siempre se llega, pero nadie ha sabido demostrarlo.

```python
n = 6
```

```escribe
pide: Escribe debajo un programa que diga cuántos pasos hay desde `n` hasta 1.
pista: Empieza con `pasos = 0` y `while n != 1:`. Dentro van un `if` con su `else` y, debajo, sumar 1 a los pasos.
bien: Desde el 27 sube hasta 9232 antes de bajar. A mano, nadie tendría paciencia.
```

```casos
n = 6 => 8
n = 1 => 0
n = 27 => 111
```

```solucion
n = 6
pasos = 0
while n != 1:
    if n % 2 == 0:
        n = n // 2
    else:
        n = 3 * n + 1
    pasos = pasos + 1
print(pasos)
```
