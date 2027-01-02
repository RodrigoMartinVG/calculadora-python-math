# Miller-Rabin
con: delata
funcion: es_primo_probable
entradas: n = 561
resumen: Dice si un número es primo, aunque tenga cientos de cifras, sin dividirlo entre nadie.
aprendes: a demostrar que algo es falso con un solo testigo, y a decir cuánto te puedes fiar de una respuesta.
siguiente: Ya tienes todas las piezas: restos, inversos, potencias y primos enormes. En la última se juntan, y sale un candado.

## A mano

Te dan un número de cuarenta cifras y te preguntan si es primo. Con la ficha de la etapa 1 habría que probar cien trillones de divisiones. A mil millones por segundo, son más de tres mil años. Tu navegador contesta en una milésima, y **sin haber encontrado ningún divisor**.

La mitad del truco ya salió en un problema de [Potencia modular](/fichas/potencia-modular). En un reloj con un número primo de horas, 2 elevado a una menos que las horas da siempre 1. Si no da 1, no es primo. Pero hay números que engañan. Prueba con **561**, que es 3 × 11 × 17: 2⁵⁶⁰ da 1 en su reloj, como si fuera primo.

La otra mitad es **mirar el camino, y no solo el final**. 560 es 35 × 2 × 2 × 2 × 2. Así que se puede empezar por 2³⁵ e ir elevando al cuadrado:

| Elevado a | En el reloj de 561 |
|---|---|
| 35 | 263 |
| 70 | 166 |
| 140 | 67 |
| 280 | **1** |
| 560 | 1 |

Ha llegado al 1, pero mira **desde dónde**: 67 × 67 da 1. En un reloj con un número primo de horas eso solo lo hacen dos: el 1 y la última, que es lo mismo que −1. El 67 no es ninguna de las dos. Así que 561 no es primo. El 2 lo ha **delatado**.

**Ahora tú.** Haz lo mismo con 13. 12 es 3 × 2 × 2, así que empieza por 2³ y eleva al cuadrado. ¿Pasa por el 12 antes de llegar al 1? Después, con 21: 20 es 5 × 2 × 2.

```respuesta
Con 13 salen 8, **12** y 1. Ha llegado al 1 desde el 12, que es la última hora: todo en orden, y 13 es primo.

Con 21, empezando por 2⁵, salen 11, 16 y 4. Ni siquiera acaba en 1, así que **21 no es primo**. Y no ha hecho falta saber que es 3 × 7.
```

```datos
10**20 / 10**9 / (3600 * 24 * 365) > 3000 = True
3 * 11 * 17 = 561
35 * 2**4 = 560
[pow(2, 35 * 2**vez, 561) for vez in range(5)] == [263, 166, 67, 1, 1] = True
[pow(2, 3 * 2**vez, 13) for vez in range(3)] == [8, 12, 1] = True
[pow(2, 5 * 2**vez, 21) for vez in range(3)] == [11, 16, 4] = True
```

## Predecir

Hay dos funciones. `delata` le pregunta a un testigo. `es_primo_probable` llama a veinte, y con que uno lo delate, se acabó.

```partes
2-5: Partir n − 1 hasta que sea impar
6-8: El principio del camino. Si ya es 1 o el último, no dice nada
9-12: Ir al cuadrado. Si pasa por el último, no dice nada
13: No ha pasado: no es primo
20-22: Con un testigo que lo delate, basta
```

```predecir
pregunta: En un reloj de 17 horas, el 1 al cuadrado da 1. ¿Qué otra hora da 1 al elevarla al cuadrado?
respuesta: 16
comprobar: da [hora for hora in range(2, 17) if hora * hora % 17 == 1][0]
si 4: 4 × 4 son 16. Te falta un paso.
si 18: 18 es la hora 1. En este reloj, la más alta es la 16.
pista: ¿Qué hora es lo mismo que −1?
explicacion: 16 es −1, y −1 por −1 es 1. Como 17 es primo, no hay ninguna más. En el reloj de 15 hay cuatro: 1, 4, 11 y 14.
```

```predecir
pregunta: 97 es primo. ¿A cuántos testigos llama antes de contestar?
respuesta: 20
comprobar: veces 21 es_primo_probable(97)
si 1: Uno basta para decir que **no**. Para decir que sí, hay que seguir preguntando.
si 95: Eso sería llamar a todos. Mira la línea 20: ¿hasta cuál llega?
pista: `range(2, 22)`.
explicacion: Los llama a todos, porque ninguno lo delata. Con 561 contesta después del primero. Es más rápido decir que no que decir que sí.
```

```repaso
pregunta: Para llamar a un testigo, `es_primo_probable({n})` parte {n} − 1 por la mitad hasta que es impar. ¿Cuántas veces?
comprobar: ultimo mitades delata(2, {n})
con: 15; 21; 25; 49; 33; 65; 41
pista: Resta 1, y ve partiendo por la mitad mientras salga entero.
explicacion: Son los cuadrados que habrá en el camino, como mucho. Cuantas más mitades, más ocasiones de ver algo raro.
```

## Ejecutar

El camino de cada testigo, cuadrado a cuadrado. Si pasa por la última hora, no dice nada. Si llega al 1 desde otro sitio, o no llega, lo delata. Prueba con 97, que es primo, y después con un número grande que hayas elegido tú.

```frases
2: Va a partir {n - 1}, que es uno menos que {n}.
3 si impar % 2 == 0: {impar} es par: se puede partir.
3: {impar} es impar. El camino empieza en ese exponente.
4: La mitad de {impar} es {impar // 2}.
5: Va {mitades + 1} {"vez" if mitades == 0 else "veces"}.
6: Eleva {testigo} a {impar}, en un reloj de {n} horas. Es la potencia modular.
7 si y == 1: Ya da 1. Elevado al cuadrado seguirá siendo 1: con este testigo no se ve nada.
7 si y == n - 1: Da {y}, la última hora. El siguiente sería 1, como pasa con los primos.
7: Da {y}. No es ni el 1 ni la última hora: hay que seguir el camino.
8: El {testigo} no lo delata.
9 si mitades == 1: No hay ningún cuadrado que hacer: {n - 1} solo se ha podido partir una vez.
9 si veces[9] == mitades: Ya no quedan cuadrados, y no ha pasado por la última hora.
9: Quedan cuadrados por hacer. En total, {mitades - 1} como mucho.
10 si y * y % n == 1: {y} por {y} da 1, y {y} no es ni el 1 ni el {n - 1}. Con un primo eso no pasa nunca.
10: {y} por {y} da {y * y % n} en el reloj.
11 si y == n - 1: Es la última hora. Así es como llegan al 1 los primos.
11: No es la última hora.
12: El {testigo} no lo delata.
13: El camino no ha pasado por el {n - 1}. {n} no es primo, y el {testigo} lo demuestra.
16 si n < 4: Es menor que 4: se contesta de memoria.
16: {n} no es de los primeros. Hay que mirarlo.
17: De los menores que 4, son primos el 2 y el 3.
18 si n % 2 == 0: {n} es par.
18: {n} es impar. Podría ser primo.
19: Un par mayor que 2 no es primo.
20 si veces[20] > min(n - 1, 22) - 2: No quedan testigos.
20: Llama al testigo {veces[20] + 1}.
21: Le pregunta al {testigo}.
22: Ya no hace falta preguntar a nadie más.
23: Ninguno lo ha delatado.
fin si n == 561: Devuelve {valor}. 561 no es primo, y no se ha dicho entre qué se divide.
fin si n > 3 and n % 2 == 1 and not valor: Devuelve {valor}. Lo ha delatado el {testigo}, y no hace falta saber ningún divisor.
fin si n > 3 and valor: Devuelve {valor}. Los {min(n - 1, 22) - 2} testigos están de acuerdo.
fin: Devuelve {valor}.
```

```pregunta
11 si veces[11] == 1 and mitades > 2: Va por el {y}. Si {n} fuera primo, ¿por qué hora tendría que pasar justo antes de llegar al 1?
opciones: {sorted({1, 2, n // 2, n - 1})}
respuesta: {n - 1}
comprobar: {n - 1}
acierto: Sí, la última, que es lo mismo que −1. Si llega al 1 desde otra, no es primo.
fallo si dicha == 1: Si ya fuera 1, habría llegado antes. ¿Qué otra hora da 1 al cuadrado?
fallo: Al cuadrado tiene que dar 1. ¿Qué hora es lo mismo que −1?
```

```comparar
mide: cuentas
Dividiendo, si fuera primo: {max(0, int(n**0.5) - 1)}
Con testigos: {veces[6] + veces[10]}
```

## Entender

**Por qué solo dos horas dan 1.** Si `x` al cuadrado da 1, entonces x² − 1 es múltiplo de `n`. Y x² − 1 es (x − 1) × (x + 1). Un primo que divide a un producto tiene que dividir a uno de los dos: o x es 1, o x es −1. Si `n` no es primo, puede repartirse, un trozo en cada uno, y aparecen otras horas.

**Un testigo para el no, muchos para el sí.** Si uno lo delata, está demostrado: no es primo. Si no lo delata, puede ser que `n` sea primo o que ese testigo esté engañado. Se sabe que, de cada cuatro testigos, al menos tres delatan a un número que no es primo. Si se eligen **al azar**, veinte engañados seguidos es una casualidad entre un billón.

**Por eso se llama así.** No dice «es primo». Dice «es primo, o he tenido una mala suerte increíble». En la práctica es lo mismo, y es mucho más probable que falle el ordenador.

**Cuánto cuesta.** Con cien cifras, veinte potencias: un momento. Dividiendo, 10⁵⁰ pruebas. Saber que un número no es primo es fácil. **Encontrar sus divisores es otra cosa.** Con cien cifras ya se consigue en minutos, con métodos mucho mejores que ir probando. Con seiscientas, nadie sabe, y en esa diferencia se apoya la ficha siguiente.

**De quién es.** Gary Miller tuvo la idea de los cuadrados en 1976. Michael Rabin le añadió en 1980 los testigos al azar.

```datos
4**20 > 10**12 = True
[hora for hora in range(15) if hora * hora % 15 == 1] == [1, 4, 11, 14] = True
```

```python
print(es_primo_probable(10**39 + 3))
print(es_primo_probable(10**39 + 1))
print(delata(2, 10**39 + 1))
```

```salida
True
False
True
```

```lineas
1: Define la que pregunta a un testigo. Recibe el testigo y el número del que se duda.
2: Lo que queda por partir, y cuántas veces se ha partido.
3: Repite mientras sea par.
4: Lo parte por la mitad.
5: Cuenta una más.
6: El principio del camino: el testigo elevado al trozo impar.
7: ¿Es ya el 1 o la última hora?
8: Entonces este testigo no dice nada malo.
9: Hace los cuadrados que quedan, menos el último. `vez` no se usa.
10: Eleva al cuadrado, en el reloj.
11: ¿Ha llegado a la última hora?
12: Entonces tampoco dice nada malo.
13: No ha pasado por ella: no es primo.
15: Define la que decide.
16: Los más pequeños van aparte.
17: `n > 1` es verdad para el 2 y el 3, y falso para el 1, el 0 y los negativos.
18: Los pares, también.
19: Ninguno mayor que 2 es primo.
20: Los testigos, del 2 al 21. Si `n` es muy pequeño, solo los que caben antes que él.
21: Le pregunta a uno.
22: Si lo delata, se acabó.
23: Nadie lo ha delatado.
```

## Cambiar

Decir «no es primo» obliga a fiarse. Es mejor dar el testigo, y quien no se lo crea puede repetir la cuenta. Escribe `quien_lo_delata`, que recibe un impar mayor que 4 y devuelve el primer testigo que lo delata. Si no hay ninguno, `None`.

```cambiar
funcion: quien_lo_delata
pista: Ya lo encuentra. ¿Qué tiene que devolver en lugar de `False`? ¿Y cuando se acaban los testigos?
casos: quien_lo_delata(561) = 2; quien_lo_delata(2047) = 3; quien_lo_delata(1373653) = 5; quien_lo_delata(3215031751) = 11; quien_lo_delata(97) = None; quien_lo_delata(5) = None
```

```inicio
def quien_lo_delata(n):
    for testigo in range(2, min(n - 1, 22)):
        if delata(testigo, n):
            return False
    return True
```

```solucion
def quien_lo_delata(n):
    for testigo in range(2, min(n - 1, 22)):
        if delata(testigo, n):
            return testigo
    return None
```

2047 es 23 × 89, y el 2 no se entera. 3 215 031 751 engaña a todos hasta el 10. Cuantos más testigos, más raros son los números que los engañan a todos. ¿Habrá alguno que engañe a los veinte?

## Llevar al límite

```limite
es_primo_probable(2**127 - 1) = True | Correcto. Tiene 39 cifras. En 1876 se demostró a mano que era primo. Se cuenta que costó años.
es_primo_probable(-7) = False | Correcto. Los primos se buscan entre los números mayores que 1.
es_primo_probable(7.0) = TypeError | Correcto. Solo tiene sentido con enteros, y se detiene.
es_primo_probable(341550071728321) = True | Falla. Es 10 670 053 × 32 010 157, y engaña a los veinte testigos.
```

```datos
10670053 * 32010157 == 341550071728321 = True
len(str(2**127 - 1)) = 39
```

```arreglo
caso: es_primo_probable(341550071728321)
pista: Esos veinte testigos son siempre los mismos, y quien quiera engañarte lo sabe. ¿Qué testigo añadirías? Prueba con el siguiente primo.
idea: El 23 lo delata. Se han buscado todos los números que engañan a los trece primeros primos, y hasta el 3 317 044 064 679 887 385 961 981 **no hay ninguno**. Está demostrado. Con esos trece testigos, por debajo de ese número no queda ninguna duda.
prueba: es_primo_seguro(341550071728321) = False; es_primo_seguro(2**61 - 1) = True; es_primo_seguro(561) = False; es_primo_seguro(2**127 - 1) = ValueError
cuesta: Solo llega hasta 24 cifras. Más allá no hay nada demostrado, y se vuelve a los testigos al azar.
```

```arreglado
es_primo_seguro
```

**Ya sabes** contestar con un «no» seguro y un «sí» casi seguro, y medir ese casi.

**Hoy** hace falta cada vez que se crea una clave. Se inventa un número de trescientas cifras al azar y se le pregunta a los testigos. Si no es primo, se prueba con otro. Suele salir en unos cientos de intentos: menos de un segundo.

## Variantes

La primera es la prueba que salió en [Potencia modular](/fichas/potencia-modular), con más testigos. La segunda es la que no se puede engañar a propósito.

### Mirar solo el final

Es la prueba de Fermat: elevar a `n - 1` y ver si da 1. No mira el camino.

```variante
funcion: es_primo_fermat
tipo: Punto de partida
mide: potencias = 6; potencias = 5
datos: 561; 97; 1000001
iguales: n < 29341
```

```predecir
pregunta: 1 000 001 no es primo. ¿Cuántas potencias calcula antes de decirlo?
respuesta: 1
comprobar: veces 5 es_primo_fermat(1000001)
si 4: Cuatro son si es primo. ¿Cuándo puede parar?
pista: ¿Qué pasa en cuanto una no da 1?
explicacion: Con la primera base ya no da 1, y termina. La mayoría de los números se descartan así de rápido.
```

Se equivoca muy poco: por debajo de 100 000, solo con tres números. El primero es 29 341, que es 13 × 37 × 61. El problema es que a algunos números, como 561, los protege **cualquier** base que no comparta un divisor con ellos. Añadir testigos no lo arregla: hay que mirar el camino.

```datos
[n for n in range(100000) if es_primo_fermat(n) and not es_primo_probable(n)] == [29341, 46657, 75361] = True
13 * 37 * 61 == 29341 = True
```

### Testigos al azar

La misma `delata`, con veinte testigos que nadie sabe de antemano.

```variante
funcion: es_primo_al_azar
con: delata
tipo: Para casos difíciles
mide: potencias = 6; potencias = 6
datos: 561; 97; 1000003
iguales: True
```

```predecir
pregunta: Los testigos salen al azar, así que cada vez puede tardar distinto. ¿Cuántos llama con 97?
respuesta: 20
comprobar: veces 23 es_primo_al_azar(97)
si 1: Con uno basta si lo delata. ¿Puede alguien delatar al 97?
pista: 97 es primo. ¿Qué testigo podría delatarlo?
explicacion: A un primo no lo delata nadie, salga el testigo que salga. Los llama a los veinte, siempre.
```

Al 341 550 071 728 321 lo descubre siete de cada ocho veces con el primero. Con veinte, puedes estar tranquilo: se le escapa una vez de cada trillón. Y nadie puede preparar un número para engañarla, porque no sabe a quién vas a preguntar. Contra alguien que hace trampas, **el azar es una defensa**.

### Cuál usar

| Si… | Usa |
|---|---|
| Quieres ver el camino de un testigo | `es_primo_probable` |
| El número tiene hasta 24 cifras, y no quieres dudas | `es_primo_seguro`, el arreglo de «Llevar al límite» |
| El número te lo ha dado alguien de quien no te fías | `es_primo_al_azar` |
| Quieres ver por qué no basta con mirar el final | `es_primo_fermat` |
| El número es pequeño, y quieres saber entre qué se divide | `factorizar`, de la etapa 2 |
| Es para un programa de verdad | `isprime`, de SymPy, o `is_prime`, de gmpy2. Es lo que sigue, «En la práctica» |

## En la práctica

Es `isprime`, de SymPy, que ya usaste en la etapa 1. Entonces parecía magia: ahora sabes lo que hace.

### Lo que se usa

```python
from sympy import isprime, nextprime

print(isprime(341550071728321))
nextprime(10**39)
```

```salida
False
1000000000000000000000000000000000000003
```

```python-nuevo
`from sympy import nextprime`: El primer primo que viene después de un número.
```

### Qué hace distinto

Hasta 19 cifras usa unos pocos testigos elegidos para que no haya dudas. Más allá llama a uno solo, el 2, y después hace otra prueba distinta, la de Lucas. No se conoce **ningún** número que engañe a las dos, y se lleva buscando desde 1980. Tampoco ha demostrado nadie que no exista.

### Cuánto se gana

```ventaja
pregunta: Con un primo de 150 cifras, ¿cuánto más rápida será `isprime`?
una: es_primo_probable(p)
otra: isprime(p)
crece: cifras
con: 20, 80, 150
hasta: 300
importa: from sympy import isprime, nextprime
prepara: p = nextprime(10**n)
da: 1 a 30
explicacion: Unas cuantas veces. Aquí llama a un solo testigo, y la prueba de Lucas cuesta como otros tres o cuatro. La tuya llama a veinte.
```

### Qué límites quita

```destinos
es_primo_probable(341550071728321) = True → isprime(341550071728321) = False | Desaparece | Con dos pruebas de distinta clase, lo que engaña a una no engaña a la otra.
```

### Una costumbre: decir de qué estás seguro y de qué no

Una respuesta que se da por cierta y falla hace más daño que una que avisa. Aquí se sabe justo hasta dónde se puede afirmar, porque el primer número que engaña a los testigos es el del límite:

```python
def informe(n):
    if not es_primo_probable(n):
        return "no es primo: está demostrado"
    if n < 341550071728321:
        return "es primo: está demostrado"
    return "es primo, casi seguro"


for n in (561, 1_000_003, 2**127 - 1):
    print(n, informe(n))
```

```salida
561 no es primo: está demostrado
1000003 es primo: está demostrado
170141183460469231731687303715884105727 es primo, casi seguro
```

Fíjate también en el nombre de la función. Se podría llamar `es_primo`, y quien la usara no sabría que hay un «casi». **Si algo no es seguro, que se note en el nombre**, y no solo en la documentación.

### Cuándo escribir la tuya

Para aprender, o donde no haya librerías. Son 23 líneas, y es la misma idea con la que OpenSSL busca los primos de una clave.

## Resolver

Cuatro problemas, de menos a más, y al final una función con un fallo, para romperla. No hacen falta para seguir.

### El primer primo desde aquí

Escribe `primo_desde`, que recibe un número y devuelve el primer primo que hay desde él. Si él mismo es primo, es él.

```problema
clase: Usarlo
casos: primo_desde(14) = 17; primo_desde(17) = 17; primo_desde(0) = 2; primo_desde(561) = 563; primo_desde(10**29) = 100000000000000000000000000319
pista: Este código avanza uno antes de mirar. ¿Qué hace con el 17?
pista: Mira primero, y avanza solo si no es primo.
```

```empieza
def primo_desde(n):
    n += 1
    while not es_primo_probable(n):
        n += 1
    return n
```

```resuelto
def primo_desde(n):
    while not es_primo_probable(n):
        n += 1
    return n
```

Con treinta cifras ha mirado 320 números, y ha tardado menos que en leer esta frase. Entre los números de `d` cifras hay un primo cada `2,3 × d`, más o menos: con treinta, uno de cada setenta. Hoy ha tardado más de lo normal.

### Los mentirosos

A un número que no es primo, algunos testigos no lo delatan. Se les llama mentirosos. Escribe `mentirosos`, que recibe un impar que no es primo y devuelve la lista de los que mienten, del 2 al `n - 2`.

```problema
clase: Darle la vuelta
casos: mentirosos(65) = [8, 18, 47, 57]; mentirosos(25) = [7, 18]; mentirosos(49) = [18, 19, 30, 31]; mentirosos(85) = [13, 38, 47, 72]; mentirosos(15) = []; mentirosos(9) = []
pista: Este código mira solo el final, como Fermat. ¿Qué función mira el camino?
pista: `delata(testigo, n)`. Te quedas con los que **no** delatan.
```

```empieza
def mentirosos(n):
    lista = []
    for testigo in range(2, n - 1):
        if pow(testigo, n - 1, n) == 1:
            lista.append(testigo)
    return lista
```

```resuelto
def mentirosos(n):
    lista = []
    for testigo in range(2, n - 1):
        if not delata(testigo, n):
            lista.append(testigo)
    return lista
```

Van por parejas: 8 y 57 suman 65, y 18 y 47 también. Nunca son más de la cuarta parte. Prueba con 91: miente casi el máximo posible, 16 de 88. Con el código del principio, a 65 le mienten catorce.

```datos
sum(not delata(testigo, 91) for testigo in range(2, 90)) = 16
sum(pow(testigo, 64, 65) == 1 for testigo in range(2, 64)) == 14 = True
```

### Los que engañan a Fermat

561 pasa la prueba de Fermat con todas las bases que no comparten un divisor con él. A los números así se les llama **de Carmichael**. Escribe `enganosos`, que recibe un límite y devuelve los que hay hasta él, contándolo.

```problema
clase: Darle la vuelta
casos: enganosos(1200) = [561, 1105]; enganosos(561) = [561]; enganosos(560) = []; enganosos(1800) = [561, 1105, 1729]
pista: Este código solo prueba con la base 2, y salen demasiados: 341, por ejemplo. ¿Qué bases hay que probar?
pista: Todas las que cumplan `mcd(base, n) == 1`. Con `all`, en cuanto una no dé 1 se deja de probar.
```

```empieza
def enganosos(hasta):
    lista = []
    for n in range(4, hasta + 1):
        if not es_primo(n) and pow(2, n - 1, n) == 1:
            lista.append(n)
    return lista
```

```resuelto
def enganosos(hasta):
    lista = []
    for n in range(4, hasta + 1):
        if not es_primo(n) and all(pow(a, n - 1, n) == 1 for a in range(2, n) if mcd(a, n) == 1):
            lista.append(n)
    return lista
```

Son muy pocos, pero no se acaban nunca: se demostró en 1994. El 1729 es famoso por otra cosa. Es el número más pequeño que se puede escribir de dos maneras como suma de dos cubos: 1³ + 12³ y 9³ + 10³.

```datos
1**3 + 12**3 = 1729
9**3 + 10**3 = 1729
```

### Un primo a medida

Para fabricar una clave hace falta un primo con un número justo de cifras. Escribe `primo_de_cifras`, que recibe cuántas cifras y una semilla.

1. Pide a `azar` tantos números como cifras, y júntalos en uno solo: lo que llevas por 2³¹, más el siguiente.
2. Conviértelo en un número con esas cifras justas. Las de cuatro empiezan en 1000, y hay 9000.
3. Avanza hasta el primer primo. Si te pasas del último número con esas cifras, vuelve al primero.

```problema
clase: Combinarlo
casos: primo_de_cifras(4, 11) = 7873; primo_de_cifras(3, 2) = 457; primo_de_cifras(2, 4) = 97; primo_de_cifras(2, 12) = 11; primo_de_cifras(10, 7) = 5940475687; primo_de_cifras(30, 2026) = 602084443520283760720836441449
pista: Este código da siempre primos, pero no siempre con esas cifras: si el número sale 0042, son dos. ¿Cuál es el más pequeño que vale?
pista: Empieza en `10 ** (cifras - 1)`, y súmale el resto de dividir el número entre los que hay, `9 * 10 ** (cifras - 1)`.
```

```empieza
def primo_de_cifras(cifras, semilla):
    numero = 0
    for x in azar(semilla, cifras):
        numero = numero * 2**31 + x
    numero = numero % 10**cifras
    while not es_primo_probable(numero):
        numero += 1
    return numero
```

```resuelto
def primo_de_cifras(cifras, semilla):
    numero = 0
    for x in azar(semilla, cifras):
        numero = numero * 2**31 + x
    primero = 10 ** (cifras - 1)
    numero = primero + numero % (9 * primero)
    while not es_primo_probable(numero):
        numero += 1
        if numero == 10 * primero:
            numero = primero
    return numero
```

Con esto ya se puede hacer una clave. De verdad, no: quien adivine la semilla tiene el primo, y ya viste que se adivina. Ahí `azar` se cambia por `secrets`, y lo demás queda igual.

### Con un testigo basta

Quien escribió esta versión se dio cuenta de que el 2 lo delata casi siempre, y se ahorró los otros diecinueve. En los tres casos de abajo acierta. Hasta con 561.

```rompe
casos: es_primo_probable(97) = True; es_primo_probable(561) = False; es_primo_probable(1000001) = False
rompe: 2047
vale: n == int(n) | Tiene que ser un número entero.
pista: Hay que encontrar un número que no sea primo y con el que el 2 dé 1 o el último desde el principio. ¿Qué potencias de 2 caen en el 1 enseguida?
pista: En el reloj de 2ᵏ − 1 horas, 2ᵏ es 1. Prueba con `2**k - 1` para varios `k` primos, y mira con `factorizar` cuál no lo es.
```

```rota
def delata(testigo, n):
    impar, mitades = n - 1, 0
    while impar % 2 == 0:
        impar = impar // 2
        mitades += 1
    y = pow(testigo, impar, n)
    if y in (1, n - 1):
        return False
    for vez in range(mitades - 1):
        y = y * y % n
        if y == n - 1:
            return False
    return True


def es_primo_probable(n):
    if n < 4:
        return n > 1
    if n % 2 == 0:
        return False
    return not delata(2, n)
```

2047 es 2¹¹ − 1, y también 23 × 89. En su reloj, 2¹¹ es 1, y desde ahí todo lo que haga el 2 parece normal.

Por debajo de cien mil hay otros quince como él. Probando números al azar no los encontrarías casi nunca. **Los fallos más escondidos se buscan pensando**, y no probando: se mira qué da por hecho el código, y se construye un caso que no lo cumpla.

```datos
23 * 89 = 2047
sum(not delata(2, n) and not es_primo(n) for n in range(5, 100000, 2)) == 16 = True
```
