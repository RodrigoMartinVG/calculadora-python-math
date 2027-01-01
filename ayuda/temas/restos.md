# Restos y secretos

resumen: Hacer cuentas en un reloj, cifrar y leer mensajes, y saber si algo ha cambiado.
algoritmos: euclides_extendido, inverso, potencia_modular, desde_restos, cesar, crear_claves, cifrar, descifrar
librerias: sympy, math

En un reloj de 12 horas, a las 10 más 5 son las 3. Eso es `(10 + 5) % 12`, y con esa cuenta se hace todo lo de esta página: lo que importa no es cuánto sale, sino cuánto sobra.

## Sumar y restar horas

Con `%`, un número negativo también acaba dentro del reloj.

```python
print((22 + 5) % 24)
print((3 - 5) % 24)
print(divmod(500, 60))
```

```salida
3
22
(8, 20)
```

## Saber qué día de la semana es una fecha

`weekday()` da 0 para el lunes y 6 para el domingo. Para otro día, se suman los que faltan.

```python
from datetime import date, timedelta

dias = ["lunes", "martes", "miércoles", "jueves", "viernes", "sábado", "domingo"]
fecha = date(2000, 1, 1)
print(dias[fecha.weekday()])
print(fecha + timedelta(days=1000), dias[(fecha.weekday() + 1000) % 7])
```

```salida
sábado
2002-09-27 viernes
```

## Deshacer una multiplicación en el reloj

No se divide: se multiplica por el inverso. Si los dos números comparten algún divisor, no se puede.

```python
cerrado = 18 * 7 % 26
print(cerrado, cerrado * inverso(7, 26) % 26)
print(inverso(4, 26))
```

```salida
22 18
None
```

## El resto de una potencia enorme

`pow` con tres datos. Sin el tercero, este número tendría más cifras que átomos hay en el universo.

```python
print(pow(2, 10**100, 97))
```

```salida
61
```

## Encontrar un número por lo que sobra

De tres en tres sobran 2; de cinco en cinco, 3; de siete en siete, 2.

```python
numero = desde_restos([2, 3, 2], [3, 5, 7])
print(numero, [numero % m for m in [3, 5, 7]])
print("El siguiente:", numero + 3 * 5 * 7)
```

```salida
23 [2, 3, 2]
El siguiente: 128
```

## Mandar un mensaje que solo pueda leer una persona

Se cierra con su clave pública y se abre con la privada. Con estos primos es de juguete: sirve para entenderlo, no para un secreto.

```python
publica, privada = crear_claves(1000003, 1000033)
cerrado = cifrar("HOY", publica)
print(publica, cerrado)
print(descifrar(cerrado, privada))
```

```salida
(1000036000099, 5) 647913377002
HOY
```

## Inventar una contraseña que no se pueda adivinar

Con `secrets`, no con `random`. Cambia cada vez, así que aquí solo se ve cuánto mide.

```python
import secrets
import string

letras = string.ascii_letters + string.digits
contraseña = "".join(secrets.choice(letras) for vez in range(16))
print(len(contraseña))
```

```salida
16
```

## Saber si un texto o un archivo ha cambiado

Su huella. Si cambia una sola letra, cambia entera. Con un archivo, `open("datos.csv", "rb").read()` da sus bytes.

```python
import hashlib


def huella(texto):
    return hashlib.sha256(texto.encode()).hexdigest()


antes = huella("Pagar 100 a Ana")
print(antes[:20])
print(antes == huella("Pagar 100 a Ana"), antes == huella("Pagar 900 a Ana"))
```

```salida
5928716c2750b924ee0c
True False
```

## Cambiar unas letras por otras

`maketrans` prepara la tabla y `translate` la aplica. Es el cifrado César, y cualquier otro que cambie letra por letra.

```python
tabla = str.maketrans("AEIOU", "UOIEA")
print("MENSAJE SECRETO".translate(tabla))
print("MENSAJE SECRETO".translate(tabla).translate(tabla))
```

```salida
MONSUJO SOCROTE
MENSAJE SECRETO
```
