# Potencia modular
funcion: potencia_modular
entradas: base = 8, exp = 13, m = 23
columnas: base, exp, total
invariante: total * pow(base, exp, m) % m
resumen: Eleva un número a un exponente enorme y se queda solo con el resto, sin que nada crezca por el camino.
aprendes: a cortar un número en cada paso en lugar de al final, y por qué una cuenta fácil de hacer puede ser imposible de deshacer.
siguiente: Hasta ahora había un solo reloj. Con dos o tres a la vez, cada número deja una huella que no comparte con nadie.

## A mano

Estás en una plaza llena de gente. Al otro lado hay otra persona, y tenéis que acordar un número secreto. Solo podéis hablar a gritos, y todo el mundo lo oye todo. **¿Se puede?**

Se puede, con un reloj de 23 horas. También a gritos, elegís un número para empezar: el **5**.

1. Piensas un número y no se lo dices a nadie: el **13**. La otra persona piensa otro.
2. Elevas 5 a tu número. 5¹³ es 1 220 703 125. Al dar vueltas en el reloj de 23 sobran 21, y eso es lo que gritas: **21**.
3. La otra persona hace lo mismo con el suyo, y grita **8**.
4. Coges lo que ha gritado, el 8, y lo elevas a tu número. Lo que sobra es el secreto.

8¹³ tiene 12 cifras, pero no hace falta llegar hasta ahí. **Te puedes quedar con el resto en cada paso.** Con el atajo de la potencia rápida, cada vez al cuadrado:

| Elevado a | Cuenta | En el reloj de 23 |
|---|---|---|
| 1 | 8 | 8 |
| 2 | 8 × 8 = 64 | 18 |
| 4 | 18 × 18 = 324 | 2 |
| 8 | 2 × 2 = 4 | 4 |

13 es 8 + 4 + 1. Así que se multiplican el 4, el 2 y el 8, que son 64, y sobran **18**. Ese es el secreto.

**Ahora tú.** La otra persona había pensado el 6, y te ha oído gritar 21. Calcula 21⁶ sin pasar de tres cifras. ¿Qué le sale? Un truco: en este reloj, 21 y −2 son la misma hora.

```respuesta
(−2)⁶ son 64, y al dividir entre 23 sobran **18**. El mismo secreto. Toda la plaza ha oído el 5, el 23, el 21 y el 8, y con eso no basta: falta uno de los dos números que no se han dicho.
```

```datos
5**13 = 1220703125
potencia_modular(5, 13, 23) = 21
potencia_modular(5, 6, 23) = 8
len(str(8**13)) = 12
potencia_modular(8, 13, 23) = 18
potencia_modular(21, 6, 23) = 18
(21 + 2) % 23 == 0 = True
```

## Predecir

Es el código de la potencia rápida, de la etapa 1. Solo ha cambiado una cosa: en los dos productos se da la vuelta al reloj.

```partes
2: Nada multiplicado todavía
4-5: Si es impar, la base se usa
6: La mitad del exponente
7: El cuadrado, sin salirse del reloj
```

```predecir
pregunta: En un reloj de 23 horas, y si `base` empieza siendo una de ellas, ¿cuál es el número más grande que puede salir de `base * base`, por muy grande que sea el exponente?
respuesta: 484
comprobar: da max(base * base for base in range(23))
si 22: Eso es después de dar la vuelta. ¿Y justo antes?
si 529: El 23 no está en este reloj: después del 22 viene el 0.
pista: ¿Cuál es la hora más alta de este reloj? Multiplícala por ella misma.
explicacion: 22 × 22. Con un exponente de una cifra o de quinientas, ningún número pasa de ahí. Es lo que hace posible la cuenta.
```

```predecir
pregunta: 10¹⁰⁰ es un 1 con cien ceros. ¿Cuánto es `potencia_modular(10, 100, 9)`?
respuesta: 1
comprobar: da potencia_modular(10, 100, 9)
si 0: Para que diera 0 tendría que ser múltiplo de 9. ¿Cuánto sobra al dividir 10 entre 9?
si 10: En un reloj de 9 horas no hay un 10. ¿A qué hora cae?
pista: En el reloj de 9, 10 es lo mismo que 1. Cámbialo antes de elevar.
explicacion: 10 y 1 son la misma hora, y 1 elevado a lo que sea es 1. Quedarse con el resto **antes** de elevar no cambia la respuesta.
```

```repaso
pregunta: ¿Cuánto es `potencia_modular({base}, {exp}, {m})`?
comprobar: da potencia_modular({base}, {exp}, {m})
con: 3, 4, 7; 5, 3, 13; 4, 5, 9; 2, 10, 11; 3, 9, 20; 6, 7, 11
pista: Multiplica de uno en uno, y cada vez que pases de {m}, quédate con lo que sobra.
explicacion: Da igual quitar las vueltas en cada paso o al final. En cada paso, las cuentas son mucho más pequeñas.
```

## Ejecutar

Arriba, lo largos que serían los números sin quitar nada. Debajo, lo que ocupan de verdad. Antes de cambiar `exp` por 1000, apuesta: ¿qué pasará con cada una de las dos barras?

```frases
2: Todavía no ha multiplicado nada.
3 si exp > 0: exp vale {exp}. Queda trabajo.
3: exp vale {exp}. Ya no queda nada por multiplicar.
4 si exp % 2 == 1: {exp} es impar: esta base se usa.
4: {exp} es par: esta vez la base no se usa.
5: {total} por {base} son {total * base}. En el reloj, {total * base % m}.
6: exp pasa a su mitad: de {exp} a {exp // 2}.
7: {base} por {base} son {base * base}. En el reloj, {base * base % m}.
8: Entrega lo que ha ido multiplicando: {total}.
fin si inicio["base"] == 8 and inicio["exp"] == 13 and m == 23: Devuelve {valor}. Es el secreto. La otra persona ha llegado al mismo 18, y nadie lo ha dicho en voz alta.
fin: Devuelve {valor}. Es lo que sobra al dividir {inicio["base"]} elevado a {inicio["exp"]} entre {m}.
```

```pregunta
7 si veces[7] == 2 and base * base >= m: {base} por {base} son {base * base}. ¿Con cuánto se queda?
opciones: {sorted({base * base % m, base * base // m, base * base, m - base * base % m})}
respuesta: {base * base % m}
comprobar: {luego(3)["base"]}
acierto: Sí. {base * base // m} {"vuelta entera" if base * base // m == 1 else "vueltas enteras"} de {m}, que no se notan, y sobra eso.
fallo si dicha == base * base // m: Esas son las vueltas que da. Se queda con lo que sobra.
fallo si dicha == base * base: En este reloj no hay una hora tan alta. Tiene que dar vueltas.
fallo: Quítale {m} hasta que no puedas más.
```

## Entender

**Por qué se puede en cada paso.** Un número son unas vueltas enteras y lo que sobra. 64 son dos vueltas de 23, y 18. Al multiplicarlo por otro, las vueltas enteras siguen siendo vueltas enteras, solo que más. Lo que sobra al final depende nada más de lo que sobraba antes. Así que las vueltas se pueden tirar en cuanto aparecen.

**Por qué nadie más lo sabe.** Quien escucha ha oído 5, 23, 21 y 8. Le falta tu 13. Tendría que averiguar a cuánto se elevó el 5 para que sobren 21. Y en un reloj los resultados van saltando: 5, 2, 10, 4, 20… No hay un «más alto» o «más bajo» que diga si se acerca. Con 23 horas prueba todas y ya está. Con un reloj de seiscientas cifras no acabaría. Hay maneras mejores que probar una por una, pero ninguna que se conozca llega tan lejos.

**De qué no protege.** Todo esto vale contra quien solo escucha. Si alguien puede **cambiar** los gritos por los suyos, acordará un número contigo y otro con la otra persona, y ninguna de las dos lo notará. Para saber con quién hablas hace falta una firma, y saldrá en [RSA](/fichas/rsa).

**Cuánto cuesta a cada uno.** Con un exponente de seiscientas cifras, tú das unas 2000 vueltas: menos de un segundo. Quien escucha se enfrenta a más pruebas que átomos hay en el universo. **Ir es fácil y volver no**: casi todo lo que se cifra hoy se apoya en una cuenta así.

**De quién es.** Whitfield Diffie y Martin Hellman lo publicaron en 1976. Dos años antes lo había encontrado Malcolm Williamson, que trabajaba para el servicio secreto británico y no se lo pudo contar a nadie. Se supo en 1997.

```datos
[potencia_modular(5, vez, 23) for vez in range(1, 6)] == [5, 2, 10, 4, 20] = True
1980 < (10**599).bit_length() < 2000 = True
```

```python
dice = potencia_modular(5, 13, 23)
contesta = potencia_modular(5, 6, 23)
print("En voz alta:", dice, contesta)
print("Tú calculas:", potencia_modular(contesta, 13, 23))
print("La otra persona:", potencia_modular(dice, 6, 23))
```

```salida
En voz alta: 21 8
Tú calculas: 18
La otra persona: 18
```

```lineas
1: Define la función. Recibe la base, el exponente y las horas del reloj.
2: Lo multiplicado hasta ahora. Empieza en 1, que no cambia nada.
3: Repite mientras quede exponente.
4: ¿Es impar? Entonces hay una base suelta.
5: La multiplica, y da la vuelta al reloj. Python hace primero el producto y después el resto.
6: Parte el exponente por la mitad.
7: Eleva la base al cuadrado, y da la vuelta.
8: Devuelve lo multiplicado, que ya está dentro del reloj.
```

## Cambiar

Escribe la conversación entera. `acordar` recibe el número para empezar, las horas del reloj y los dos números secretos. Devuelve tres cosas: lo que grita la primera persona, lo que grita la segunda y el secreto que comparten.

```cambiar
funcion: acordar
pista: Los dos gritos ya están bien. El secreto no sale de juntarlos: cada persona eleva el grito **de la otra** a su propio número.
casos: acordar(5, 23, 13, 6) = (21, 8, 18); acordar(2, 11, 4, 3) = (5, 8, 4); acordar(3, 17, 5, 9) = (5, 14, 12); acordar(6, 13, 1, 1) = (6, 6, 6)
```

```inicio
def acordar(base, m, uno, otro):
    dice = potencia_modular(base, uno, m)
    contesta = potencia_modular(base, otro, m)
    return dice, contesta, dice * contesta % m
```

```solucion
def acordar(base, m, uno, otro):
    dice = potencia_modular(base, uno, m)
    contesta = potencia_modular(base, otro, m)
    return dice, contesta, potencia_modular(contesta, uno, m)
```

El código del principio hace lo único que puede hacer quien escucha: multiplicar lo que ha oído. Pero 5¹³ × 5⁶ es 5¹⁹, y el secreto es 5 elevado a 13 × 6, que son 78. Para multiplicar los exponentes hay que saber uno de los dos.

```datos
13 * 6 = 78
potencia_modular(5, 78, 23) = 18
```

## Llevar al límite

```limite
potencia_modular(2, 10**50, 97) = 61 | Correcto. El exponente tiene 51 cifras, y ha dado 167 vueltas.
potencia_modular(0, 0, 7) = 1 | Correcto. No multiplicar nada es quedarse en el 1, también con el 0. Python dice lo mismo.
potencia_modular(3, -1, 7) = 1 | Falla. −1 no es mayor que 0, y ni siquiera entra en el bucle. 3⁻¹ es el número que deshace multiplicar por 3, y en este reloj es 5.
potencia_modular(5, 0, 1) = 1 | Falla. En un reloj con una sola hora, la única respuesta posible es 0.
```

```datos
(10**50).bit_length() = 167
```

```arreglo
caso: potencia_modular(3, -1, 7)
pista: 3⁻² es deshacer dos veces multiplicar por 3. ¿Con qué base y qué exponente se escribe eso sin el signo menos?
idea: Cambiar la base por su inverso, que viste en la ficha anterior, y quitar el signo al exponente. Si el inverso no existe, no hay respuesta, y se dice.
prueba: potencia_modular_completa(3, -1, 7) = 5; potencia_modular_completa(3, -2, 7) = 4; potencia_modular_completa(2, -1, 4) = ValueError; potencia_modular_completa(8, 13, 23) = 18
```

```arreglado
potencia_modular_completa
```

```arreglo
caso: potencia_modular(5, 0, 1)
pista: Cuando el exponente es 0 el bucle no da ninguna vuelta. ¿Qué se devuelve entonces?
idea: Dar la vuelta al reloj una última vez antes de devolver. Con dos horas o más, el 1 sigue siendo 1. Con una, pasa a 0. Está en la última línea de la misma función.
prueba: potencia_modular_completa(5, 0, 1) = 0; potencia_modular_completa(5, 0, 2) = 1
```

```arreglado
potencia_modular_completa
```

**Ya sabes** hacer cuentas con resultados de millones de cifras sin escribir nunca un número largo.

**Hoy** tu móvil hace una versión de esta conversación cada vez que abre una página con el candado, antes de que se cargue nada. Los dos números que se piensan se tiran al terminar. Si alguien grabó lo que pasó por el aire y dentro de diez años roba el ordenador del banco, seguirá sin poder leerlo.

## Variantes

Una muestra por qué hace falta cortar en cada paso. La otra lee el exponente empezando por el otro lado.

### Dar la vuelta al final

Multiplica todo, y solo al terminar mira cuánto sobra.

```variante
funcion: potencia_y_resto
tipo: Punto de partida
mide: productos = 5 + 7; productos = 4
datos: 8, 13, 23; 5, 6, 23; 2, 100, 97
iguales: exp >= 0 and m > 1
```

```predecir
pregunta: Con base 10 y exponente 100, ¿cuántas cifras tiene `total` justo antes de dar la vuelta?
respuesta: 101
comprobar: da len(str(potencia_y_resto(10, 100, 10**101)))
si 100: Esos son los ceros. ¿Y lo que va delante?
pista: Escribe 10², que es 100, y cuenta. ¿Y 10³?
explicacion: Un 1 y cien ceros. Con un exponente de seiscientas cifras, `total` tendría tantas cifras que no cabrían en ningún ordenador, ni juntándolos todos.
```

La respuesta es la misma, y para números pequeños es la que se entiende a la primera. Lo que no aguanta es el camino: hace demasiados productos, y cada uno más largo que el anterior.

### Leer el exponente en binario

13 en binario es 1101. Esta lo lee de izquierda a derecha: por cada cifra eleva al cuadrado, y si es un 1, además multiplica por la base.

```variante
funcion: potencia_por_bits
tipo: Escrita de otra forma
mide: productos = 5 + 7; productos = 4 + 6
datos: 8, 13, 23; 5, 65537, 1009; 2, 1023, 97
iguales: exp >= 0 and m > 1
```

```predecir
pregunta: 1024 en binario es un 1 y diez ceros, así que multiplica por la base una sola vez. ¿Cuántas veces lo hace con 1023?
respuesta: 10
comprobar: veces 6 potencia_por_bits(5, 1023, 23)
si 1: Eso es con 1024. En binario, 1023 no se le parece en nada.
si 1023: Eso sería ir de uno en uno. Aquí va una vez por cada 1 que tenga en binario.
pista: 1024 es 2¹⁰. Uno menos es como 9999 antes de 10 000: todo lleno.
explicacion: 1023 son diez unos seguidos. Un exponente un poco más pequeño da casi el doble de trabajo.
```

La base no cambia nunca, y si es pequeña, como 2 o 5, multiplicar por ella no cuesta nada. Y hay exponentes elegidos para que las dos vayan deprisa. El más usado para cifrar es 65 537, que en binario tiene solo dos unos: 19 productos.

```datos
bin(1024) == "0b10000000000" = True
bin(65537).count("1") == 2 = True
veces(4, "potencia_por_bits(5, 65537, 1009)") + veces(6, "potencia_por_bits(5, 65537, 1009)") = 19
```

### Cuál usar

| Si… | Usa |
|---|---|
| Quieres seguir la cuenta paso a paso | `potencia_modular` |
| Quieres comprobar otra con números pequeños | `potencia_y_resto` |
| La base es pequeña | `potencia_por_bits` |
| Puede haber exponentes negativos | `potencia_modular_completa`, el arreglo de «Llevar al límite» |
| Es para un programa de verdad | `pow(base, exp, m)`. Es lo que sigue, «En la práctica» |

## En la práctica

Es `pow`, con tres datos. Salió en la etapa 1 para dar las últimas cifras de un número. Ahora sabes lo que hace por dentro.

### Lo que se usa

```python
pow(2, 10**100, 1_000_003)
```

```salida
180759
```

El exponente es un 1 con cien ceros, y tarda menos de una milésima de segundo.

### Qué hace distinto

Es la misma idea, escrita en C. Si el exponente es muy largo, no lo lee cifra a cifra: coge cinco cifras binarias de golpe, con unas cuantas potencias que ha preparado antes. Así hace menos productos.

### Cuánto se gana

```ventaja
pregunta: Con números de 300 cifras, ¿cuánto más rápida será `pow`?
una: potencia_modular(base, exp, m)
otra: pow(base, exp, m)
crece: cifras
con: 10, 100, 300
hasta: 600
importa: import random
prepara: m = 10**n + 1
prepara: base = random.randrange(m)
prepara: exp = random.randrange(m)
da: 0.7 a 10
explicacion: Muy poco: como mucho, el doble. Casi todo el tiempo se va en multiplicar y dividir números de cientos de cifras, y eso ya lo hacía Python por dentro en las dos.
```

### Qué límites quita

```destinos
potencia_modular(3, -1, 7) = 1 → pow(3, -1, 7) = 5 | Desaparece | Entiende los exponentes negativos, y si no hay inverso, da un error.
potencia_modular(5, 0, 1) = 1 → pow(5, 0, 1) = 0 | Desaparece | Quien la escribió pensó también en el reloj de una hora.
```

### Una costumbre: que no se vea el secreto

Un secreto deja de serlo en cuanto sale en una pantalla. Y casi siempre sale sin querer: en un `print` que se quedó de cuando probabas, o en un mensaje de error.

```python
def revisar(clave):
    if len(clave) < 8:
        raise ValueError(f"la clave tiene {len(clave)} letras, y hacen falta 8")


try:
    revisar("gato")
except ValueError as fallo:
    print(fallo)
```

```salida
la clave tiene 4 letras, y hacen falta 8
```

Lo cómodo habría sido escribir «la clave gato es corta». Pero los errores se guardan en un archivo, se mandan por correo y se pegan en un foro para pedir ayuda. **Di qué le pasa al secreto, y no cuál es.**

A veces se escapa por donde no se mira. El código de esta ficha hace un producto más cuando el exponente es impar. Si el exponente es tu secreto, quien mida muchas veces cuánto tardas puede ir averiguándolo. En 1996 se demostró que funcionaba, y desde entonces los programas que cifran procuran tardar lo mismo con un 0 que con un 1.

### Cuándo escribir la tuya

Para calcular, nunca: `pow` ya está en Python. Y para guardar un secreto de verdad, tampoco `pow`, porque no está hecha para esconder cuánto tarda. Para eso hay librerías que revisa mucha gente, como `cryptography`.

## Resolver

Cuatro problemas, de menos a más, y al final una función con un fallo, para romperla. No hacen falta para seguir.

### Una torre de potencias

7 elevado a 7 elevado a 7 es una torre. Se empieza por arriba: 7⁷ son 823 543, y a eso se eleva el 7 de abajo. El resultado tiene casi setecientas mil cifras. ¿En qué tres acaba?

Escribe `torre_de_potencias`, que recibe los tres números, de abajo arriba, y las horas del reloj.

```problema
clase: Usarlo
casos: torre_de_potencias(7, 7, 7, 1000) = 343; torre_de_potencias(2, 3, 2, 1000) = 512; torre_de_potencias(3, 3, 3, 100) = 87; torre_de_potencias(2, 10, 3, 101) = 1; torre_de_potencias(5, 2, 0, 7) = 5
pista: Este código empieza por abajo: calcula (7⁷)⁷, que es otra cosa. ¿Cuál es el exponente del 7 de abajo?
pista: Es `b**c`, entero, sin reloj. Después, una sola llamada.
```

```empieza
def torre_de_potencias(a, b, c, m):
    primero = potencia_modular(a, b, m)
    return potencia_modular(primero, c, m)
```

```resuelto
def torre_de_potencias(a, b, c, m):
    return potencia_modular(a, b**c, m)
```

(7⁷)⁷ es solo 7⁴⁹. Con otro piso más, el exponente ya tiene casi setecientas mil cifras, y todavía se puede. Con dos más no cabría en ninguna memoria. Tendrías que saber cada cuánto se repiten las potencias en ese reloj, y de eso va el último problema de esta página.

```datos
7**7 = 823543
690000 < 7**7 * 0.845098 < 700000 = True
```

### Quien escucha

En la plaza, alguien quiere saber tu número. Ha oído el 5 del principio, el reloj de 23 y tu grito. Escribe `espiar`, que recibe esas tres cosas y devuelve el exponente más pequeño que da lo que has gritado. Si no lo da ninguno, `None`.

```problema
clase: Darle la vuelta
casos: espiar(5, 23, 21) = 13; espiar(5, 23, 8) = 6; espiar(2, 11, 5) = 4; espiar(2, 101, 77) = 22; espiar(5, 23, 1) = 0; espiar(2, 7, 3) = None
pista: Este código sube hasta llegar al número, como si no hubiera reloj. En el reloj no se sube: se salta. ¿Cuándo tiene que parar?
pista: Multiplica por la base y da la vuelta cada vez. Después de `m` intentos ya ha pasado por todas las horas a las que puede llegar.
```

```empieza
def espiar(base, m, dicho):
    exp = 0
    lugar = 1
    while lugar < dicho:
        lugar = lugar * base
        exp += 1
    return exp
```

```resuelto
def espiar(base, m, dicho):
    lugar = 1
    for exp in range(m):
        if lugar == dicho:
            return exp
        lugar = lugar * base % m
    return None
```

Cada cifra más que tenga el reloj multiplica por diez las pruebas de quien escucha, y a ti te cuesta tres o cuatro vueltas más. Por eso, si algún día los ordenadores van mil veces más deprisa, bastará con alargar los números.

### Seguro que no es primo

En un reloj con un número primo de horas pasa siempre lo mismo: 2 elevado a una menos que las horas da 1. 2²² en el de 23 es 1. Así que si no da 1, el número **no es primo**. Y se sabe sin haber encontrado ningún divisor.

Escribe `no_es_primo_seguro`, que recibe un entero mayor que 1 y dice `True` si esta prueba demuestra que no es primo. Con el 2 no se puede usar, y ahí contesta `False`.

```problema
clase: Darle la vuelta
casos: no_es_primo_seguro(91) = True; no_es_primo_seguro(97) = False; no_es_primo_seguro(1_000_001) = True; no_es_primo_seguro(1_000_003) = False; no_es_primo_seguro(4) = True; no_es_primo_seguro(2) = False; no_es_primo_seguro(341) = False
pista: Este código eleva a tantas como horas. ¿A cuánto hay que elevar?
pista: A `n - 1`. Y falta separar el 2: en un reloj de dos horas, el 2 es el 0.
```

```empieza
def no_es_primo_seguro(n):
    return potencia_modular(2, n, n) != 1
```

```resuelto
def no_es_primo_seguro(n):
    return n > 2 and potencia_modular(2, n - 1, n) != 1
```

Fíjate en el último caso: 341 es 11 × 31, y la prueba no lo caza. Cuando contesta `True`, puedes estar seguro. Cuando contesta `False`, no sabes nada. Se arregla en [Miller-Rabin](/fichas/miller-rabin).

```datos
11 * 31 = 341
potencia_modular(2, 22, 23) = 1
```

### La huella de una contraseña

Una web bien hecha no guarda tu contraseña. Guarda lo que sale de una cuenta que no se puede deshacer, y cada vez que entras la repite y mira si da lo mismo. Si le roban los datos, no se llevan ninguna contraseña.

Escribe `huella_de`. Primero convierte el texto en un solo número: por cada letra, lo que llevas por 256, más el `ord` de la letra. Después eleva 5 a ese número, en un reloj de 1 000 003 horas.

```problema
clase: Combinarlo
casos: huella_de("GATO") = 735775; huella_de("GATA") = 616559; huella_de("TOGA") = 262338; huella_de("A") = 601126; huella_de("") = 1
pista: Este código suma los números de las letras. ¿Qué pasa con GATO y con TOGA?
pista: `numero = numero * 256 + ord(letra)`: es como leer un número cifra a cifra, con 256 en lugar de 10.
```

```empieza
def huella_de(clave):
    numero = 0
    for letra in clave:
        numero = numero + ord(letra)
    return potencia_modular(5, numero, 1_000_003)
```

```resuelto
def huella_de(clave):
    numero = 0
    for letra in clave:
        numero = numero * 256 + ord(letra)
    return potencia_modular(5, numero, 1_000_003)
```

GATO y GATA solo cambian en una letra, y sus huellas no se parecen en nada. Pero quien tenga la huella puede ir probando palabras hasta dar con ella, y las cortas se prueban enseguida. Por eso las webs usan cuentas **lentas a propósito**, y mezclan cada contraseña con un texto distinto: así, dos personas con la misma no dejan la misma huella. Y este reloj es de juguete: con un millón de horas, muchas palabras acaban en la misma, y todas abrirían la puerta. Python trae una cuenta hecha para esto, `hashlib.scrypt`.

### El exponente también da vueltas

Quien escribió esta versión pensó que, si en el reloj todo da vueltas, el exponente también. Quitando las suyas al principio, el bucle acaba antes. En los tres casos de abajo acierta.

```rompe
casos: potencia_modular(8, 13, 23) = 18; potencia_modular(7, 20, 10) = 1; potencia_modular(6, 45, 5) = 1
rompe: 8, 30, 23
vale: exp >= 0 and m > 1 | El exponente no puede ser negativo, y el reloj tiene que tener más de una hora.
pista: ¿Con qué exponentes hace algo la línea nueva?
pista: Con los que son iguales o mayores que el reloj. Evita las bases que en ese reloj son 1, y prueba con exponentes seguidos.
```

```rota
def potencia_modular(base, exp, m):
    total = 1
    exp = exp % m
    while exp > 0:
        if exp % 2 == 1:
            total = total * base % m
        exp = exp // 2
        base = base * base % m
    return total
```

El exponente no es una hora: dice **cuántas veces** se multiplica. Y aun así, la idea no era tan mala. También da vueltas, pero no de 23 en 23. En el reloj de 23, 5²² vuelve a ser 1, y a partir de ahí se repite todo: 5³⁵ es lo mismo que 5¹³. Si las horas son un número primo, la vuelta del exponente es siempre **una menos**.

Guarda esa idea. Con ella se abre el candado de la última ficha.

```datos
potencia_modular(5, 22, 23) = 1
potencia_modular(5, 35, 23) = 21
```
