# Primalidad por tanteo
funcion: es_primo
entradas: n = 91
observar: n % d
resumen: Decide si un número es primo buscando algún divisor.
aprendes: a contestar sí o no, y a parar en cuanto se sabe la respuesta.
siguiente: Aquí se prueban los números de uno en uno. En la siguiente, cada intento descarta la mitad.

## A mano

Tienes 91 sillas y quieres ponerlas en filas iguales, sin que sobre ninguna. No vale hacer una sola fila de 91, ni 91 filas de una silla. ¿Se puede?

Prueba con 2 filas, con 3, con 4…

| Filas | Sillas que sobran |
|---|---|
| 2 | 1 |
| 3 | 1 |
| 4 | 3 |
| 5 | 1 |
| 6 | 1 |
| 7 | 0 |

Se puede: 7 filas de 13. Cuando no se puede de ninguna manera, el número es **primo**. Solo lo dividen el 1 y él mismo.

Con 97 sillas no hay suerte: ni 2 filas, ni 3, ni 4… Para estar seguro, parece que hay que llegar hasta 96, que son 95 intentos.

**Hay un atajo: puedes parar en el 9.** 10 filas de 10 ya son 100, más de las que tienes. Así que, con 10 filas o más, cada una tendría menos de 10 sillas. Gira ese rectángulo: las filas pasan a ser columnas, y quedan menos de 10 filas, que ya las habías probado. Bastan 8 intentos.

**Ahora tú**, en papel, con 53 sillas. ¿Hasta cuántas filas tienes que probar?

```respuesta
Hasta **7**, porque 8 filas de 8 ya son 64. Con 2, 3, 4, 5, 6 y 7 filas siempre sobra alguna silla, así que no se puede: 53 es primo.
```

```datos
len(range(2, 97)) = 95
vueltas("es_primo(97)") = 8
all(53 % filas for filas in range(2, 8)) = True
```

## Predecir

Esta función puede terminar en tres sitios distintos, uno por cada `return`. Busca en cuál termina con 49 antes de responder.

```partes
2-3: Demasiado chico
4: Empezar por 2 filas
5: ¿Merece la pena seguir?
6-7: Si no sobra nada, no es primo
8: Probar con una fila más
9: Ninguna sirvió: es primo
```

```predecir
pregunta: Al calcular `es_primo(49)`, ¿cuál es el último número `d` que llega a probar?
respuesta: 7
comprobar: ultimo d es_primo(49)
si 6: 6 × 6 son 36, que no se pasa de 49. Prueba con el siguiente en la línea 5.
si 8: 8 × 8 son 64, que ya se pasa. Pero ¿se llega hasta ahí?
si 48: No hace falta llegar tan lejos. La línea 5 dice hasta dónde se prueba.
pista: La línea 5 dice «mientras `d` por `d` no se pase de `n`». Prueba esa condición con 6, con 7 y con 8.
explicacion: 7 × 7 es 49, y la condición dice «menor o igual», así que el 7 sí se prueba. Si dijera solo «menor», el programa aseguraría que 49 es primo.
```

```repaso
pregunta: ¿Con cuántos números prueba `es_primo({n})` antes de contestar?
comprobar: veces 6 es_primo({n})
con: 35; 37; 121; 101; 77; 25; 59
pista: Empieza en el 2. Se detiene al encontrar uno que divide a {n}, o cuando el siguiente, multiplicado por sí mismo, se pasa de {n}.
explicacion: Prueba el 2, el 3, el 4… Si alguno divide a {n}, contesta en ese momento que no es primo. Si no, se detiene cuando el siguiente, multiplicado por sí mismo, ya se pasa.
```

## Ejecutar

Reproduce primero con 91 y después con 97. Mira en qué línea termina cada uno.

Luego usa **Cambia el alto**. Con 36, busca todas las parejas: al pasar de 6 filas vuelven a salir las mismas, giradas. Como 6 × 6 son 36, ese 6 es la **raíz cuadrada** de 36.

```frases
2 si n < 2: {n} es menor que 2.
2: {n} no es menor que 2: hay que probar.
3: Los números menores que 2 no son primos.
4: Se empieza probando con 2 filas.
5 si d * d <= n: {d} × {d} = {d * d}, que no se pasa de {n}. Se prueba con {d} filas.
5: {d} × {d} = {d * d}, que se pasa de {n}. No hace falta probar más.
6 si n % d == 0: Con {d} filas no sobra nada: {d} × {n // d} = {n}.
6 si n % d == 1: Con {d} filas sobra 1.
6: Con {d} filas sobran {n % d}.
7: {d} divide a {n}: no es primo.
8: {d} no sirve. Se pasa al siguiente.
9: Ningún número lo ha dividido: {n} es primo.
fin si n >= 2 and n % d == 0 and d < n: Devuelve False. Las {n} sillas se pueden poner en {d} filas de {n // d}.
fin si n > 3: Devuelve True. Las {n} sillas no se pueden poner en filas iguales. Fueron {d - 2} intentos, en lugar de {n - 2}.
```

## Entender

**Por qué alcanza con llegar a la raíz.** Si `n` es el producto de dos números, no pueden ser los dos mayores que su raíz cuadrada, porque el producto se pasaría de `n`. Así que, si hay algún divisor, al menos uno aparece antes. Escribir `d * d <= n` es una forma de decir «hasta la raíz» sin calcularla.

**Cuánto cuesta.** Depende de la suerte. Un número par mayor que 2 se resuelve en una vuelta. Un primo es el peor caso, porque obliga a probarlo todo: con 1 000 003 son 999 vueltas.

**Qué se podría mejorar.** Si con 2 filas sobra una silla, también sobrará alguna con 4 y con 6. Se hacen pruebas de más.

```datos
vueltas("es_primo(1000003)") = 999
```

```lineas
1: Define la función `es_primo`, que recibe un solo número.
2: Pregunta si `n` es menor que 2.
3: El 1, el 0 y los negativos no son primos. Responde que no y termina aquí mismo.
4: El primer divisor que se prueba es el 2.
5: Repite mientras `d` por `d` no se pase de `n`.
6: Pregunta si `d` divide exactamente a `n`.
7: Encontró un divisor: no es primo. Termina sin probar los demás.
8: Pasa al siguiente candidato.
9: Si llegó hasta aquí, ningún número lo dividió: es primo.
```

```python-nuevo
`True` y `False`: Son «verdadero» y «falso». Una función puede responder con ellos a una pregunta de sí o no.
`<=`: Significa «menor o igual». Confundirlo con `<` es un error muy común.
`return` en medio: En cuanto se llega a un `return`, la función termina. Lo que hay debajo ya no se ejecuta.
```

## Cambiar

Haz que devuelva **el divisor más chico** mayor que 1, en vez de decir solo si es primo. Si el número es primo, ese divisor es él mismo.

```cambiar
funcion: menor_divisor
pista: Solo tienes que cambiar lo que devuelven dos de los tres `return`. Piensa qué variable tiene el dato en cada momento.
casos: menor_divisor(91) = 7; menor_divisor(12) = 2; menor_divisor(97) = 97; menor_divisor(49) = 7; menor_divisor(2) = 2; menor_divisor(1000001) = 101
tuyo: 35
```

```inicio
def menor_divisor(n):
    if n < 2:
        return False
    d = 2
    while d * d <= n:
        if n % d == 0:
            return False
        d = d + 1
    return True
```

```solucion
def menor_divisor(n):
    if n < 2:
        return False
    d = 2
    while d * d <= n:
        if n % d == 0:
            return d
        d = d + 1
    return n
```

Acabas de escribir la pieza principal para descomponer un número en factores, que es la primera ficha de la etapa 2.

## Llevar al límite

Tres resultados son correctos. El cuarto no llega nunca.

```limite
es_primo(1) = False | Correcto, gracias a las líneas 2 y 3. Sin ellas diría que es primo.
es_primo(2) = True | Correcto. El bucle no empieza, porque 2 × 2 ya se pasa de 2.
es_primo(2147483647) = True | Es primo, y hacen falta 46 339 vueltas para saberlo.
es_primo(2305843009213693951) = LIMITE | También es primo, pero harían falta unos 1500 millones de vueltas. La página se detiene antes. No es un error del código: es un límite **del método**.
```

```arreglo
caso: es_primo(2305843009213693951)
pista: Ninguna línea está mal. Por mucho que se retoque, hay demasiados divisores que probar. ¿Y si se pudiera saber sin buscar ninguno?
idea: Es otro método. Si `n` es un primo mayor que 2, 2 elevado a `n - 1` deja siempre resto 1 al dividirlo entre `n`. `pow(2, n - 1, n)` calcula ese resto con la potencia rápida de la ficha anterior.
prueba: parece_primo(2305843009213693951) = True; parece_primo(91) = False; parece_primo(341) = True
cuesta: Alguna vez se equivoca. 341 es 11 × 31, y dice que sí: por eso se llama «parece». En la etapa 10 está el método que usan los programas de verdad, Miller-Rabin, que casi nunca se deja engañar.
```

```arreglado
parece_primo
```

**Ya sabes** responder sí o no con `True` y `False`, y terminar en cuanto se conoce la respuesta. Y una pregunta que conviene hacerse siempre: ¿hasta dónde hace falta mirar?

**Hoy**, muchas de las claves que protegen una compra, las de RSA, se hacen con dos primos de cientos de cifras. Encontrarlos es fácil. Averiguar cuáles son a partir de su producto, que es lo que haría este programa, no se sabe hacer en un tiempo razonable.

## Variantes

Las tres buscan un divisor probando números. Solo cambia cuáles se saltan.

### Probarlos todos

Un número es primo si no lo divide ninguno de los que hay entre 1 y él. Esta versión hace justo eso, sin pensar más.

```variante
funcion: es_primo_probando_todos
tipo: Punto de partida
datos: 97; 91; 10007
iguales: True
```

```predecir
pregunta: Con 97, la oficial da 8 vueltas. ¿Cuántas dará esta?
respuesta: 95
comprobar: vueltas es_primo_probando_todos(97)
si 97: Casi. ¿En qué número empieza `d`, y cuál es el último que prueba?
si 96: Casi. `d` empieza en 2, y con 97 ya no entra en el bucle.
pista: `d` va desde 2 hasta 96, sin saltarse ninguno.
explicacion: Prueba del 2 al 96. La oficial se detiene en el 9, porque 10 × 10 ya se pasa de 97.
```

Solo cambia una línea, `d < n` en lugar de `d * d <= n`. Con 91 las dos dan 6 vueltas, porque paran al encontrar el 7. La diferencia está en los primos, que obligan a llegar hasta el final.

### Saltarse los pares

Si el 2 no divide a un número, tampoco lo dividen el 4, el 6 ni ningún otro par. Se prueba el 2 aparte y después solo los impares.

```variante
funcion: es_primo_impares
tipo: Otra idea
datos: 97; 91; 1000003
iguales: True
```

```predecir
pregunta: Con 1 000 003, la oficial da 999 vueltas. ¿Cuántas dará esta?
respuesta: 499
comprobar: vueltas es_primo_impares(1000003)
si 500: Casi. El 1 es impar, pero no se prueba.
pista: Va de 3 a 999, de dos en dos.
explicacion: La mitad: del 3 al 999, de dos en dos. Es lo que se podía mejorar en «Entender».
```

Aquí el ahorro es siempre el mismo, la mitad. No es como pararse en la raíz: con 1 000 003, eso baja de un millón de vueltas a 999. Llevada hasta el final, la idea de no probar los múltiplos de lo ya probado es la **criba**, en la etapa 2.

### Cuál usar

| Si… | Usa |
|---|---|
| Quieres entender el método | `es_primo` |
| Quieres comprobar otra con la definición | `es_primo_probando_todos`, con números chicos |
| Vas a preguntar por muchos números | `es_primo_impares`: la mitad de trabajo |
| El número tiene cientos de cifras | `parece_primo`, si una equivocación rara no importa |
| Es para un programa tuyo | `isprime`, de la librería `sympy`. Se ve «En la práctica» |

```datos
vueltas("es_primo(97)") = 8
vueltas("es_primo(91)") = 6
vueltas("es_primo_probando_todos(91)") = 6
vueltas("es_primo(1000003)") = 999
```

## En la práctica

En esta ficha es donde más cambia la respuesta. A tu algoritmo no le alcanza el tiempo con 19 cifras. El de la librería contesta con cientos.

### Lo que se usa

`isprime`, de [sympy](libreria/sympy), una librería de matemáticas. No viene con Python: aquí se descarga sola la primera vez, y pesa 5 MB.

```python
from sympy import isprime

isprime(2147483647), isprime(2305843009213693951), isprime(341)
```

```salida
(True, True, False)
```

```python-nuevo
`from sympy import isprime`: Trae solo esa función de la librería. Después se escribe sin nada delante: `isprime(7)`.
```

### Qué hace distinto

No busca divisores. Primero descarta lo fácil, mirando si lo divide alguno de los primos más chicos. Después hace una pregunta como la de `parece_primo`, pero más exigente. Y no se fía de una sola: la repite con otros números o, si el tuyo es muy largo, añade otra distinta. Un compuesto puede engañar a una. Engañarlas a todas es mucho más difícil.

### Cuánto se gana

```ventaja
pregunta: Con un primo de 12 cifras, ¿cuánto más rápida será `isprime`?
una: es_primo(p)
otra: isprime(p)
crece: cifras
con: 2, 6, 9, 12
hasta: 13
importa: from sympy import isprime, prevprime
prepara: p = prevprime(10**n)
da: 300 a 30000
al crecer: se dispara
explicacion: Con dos cifras las dos tardan más o menos lo mismo, y con doce la diferencia es de miles. Por cada dos cifras más, la tuya da diez veces más vueltas, y a `isprime` apenas le cambia el trabajo. No corre más: hace otra cosa.
```

### Qué límites quita

```destinos
es_primo(2305843009213693951) = LIMITE → isprime(2305843009213693951) = True | Desaparece | El primo de 19 cifras, al momento.
parece_primo(341) = True → isprime(341) = False | Desaparece | Este número engañaba al arreglo. Aquí no llega ni a la segunda parte: lo divide el 11, uno de los primos que se miran al comienzo.
es_primo(2.5) = True → isprime(2.5) = ValueError | Avisa | Este no salía en «Llevar al límite». Con un decimal siempre sobra algo al dividir, y la tuya dice que es primo.
isprime(2**521 - 1) = True | Sigue | Es primo, y tiene 157 cifras. Pero con más de 20, `isprime` ya no lo demuestra. Nadie ha encontrado un número que la engañe, y se cree que alguno habrá.
```

### Una costumbre: leer la documentación

Una librería se elige por lo que promete, y eso está escrito en su documentación. No hace falta leerla entera. Se buscan tres cosas:

| Qué se busca | En la de `isprime` |
|---|---|
| Qué admite | Solo enteros. Rechaza `7.0`, aunque valga lo mismo que 7 |
| Qué promete | Por debajo de 2⁶⁴, unas 20 cifras, la respuesta es segura |
| Qué no promete | De ahí en adelante podría equivocarse, aunque no se conoce ningún caso |

Está en inglés, como casi todas: [isprime, en la documentación de sympy](https://docs.sympy.org/latest/modules/ntheory.html#sympy.ntheory.primetest.isprime). Lo que dice se puede comprobar:

```python
from sympy import isprime

isprime(7.0)
```

```salida
ValueError: 7.0 is not an integer
```

### Cuándo escribir la tuya

Con pocos números, y de menos de seis cifras, `es_primo` basta y no hay que descargar nada. Para algo que proteja dinero o secretos, nunca la tuya: ahí un fallo no se nota, y alguien lo estará buscando.

## Resolver

Cuatro problemas, de menos a más, y al final una función con un fallo, para romperla. No hacen falta para seguir.

### El primo que viene después

Para fabricar una clave se elige un número al azar y se busca un primo cerca. Escribe `siguiente_primo`, que da el primer primo mayor que `n`. Tienes `es_primo` a mano.

```problema
clase: Usarlo
casos: siguiente_primo(100) = 101; siguiente_primo(7) = 11; siguiente_primo(1) = 2; siguiente_primo(1000) = 1009; siguiente_primo(13) = 17
tuyo: 20
pista: Empieza en el número siguiente y avanza de uno en uno. ¿Hasta cuándo?
pista: Mientras no sea primo, que en Python es `while es_primo(n) == False`.
```

```empieza
def siguiente_primo(n):
    n = n + 1
    return n
```

```resuelto
def siguiente_primo(n):
    n = n + 1
    while es_primo(n) == False:
        n = n + 1
    return n
```

El primer paso va antes del bucle: si no, con 7 contestaría 7, que ya es primo. ¿Seguro que el bucle termina? Sí: Euclides demostró que los primos no se acaban nunca.

### Primos gemelos

11 y 13 son primos y solo se llevan 2: son **primos gemelos**. Nadie sabe si hay infinitas parejas así. Escribe `son_gemelos`, que dice si `p` y `p + 2` son primos los dos.

```problema
clase: Usarlo
casos: son_gemelos(11) = True; son_gemelos(7) = False; son_gemelos(9) = False; son_gemelos(17) = True; son_gemelos(3) = True; son_gemelos(2) = False
tuyo: 5
pista: Hay dos condiciones. Si la primera no se cumple, ya se puede contestar que no.
pista: Dentro de un `if es_primo(p):` solo queda por saber si `p + 2` es primo, y eso ya es un sí o un no.
```

```empieza
def son_gemelos(p):
    return es_primo(p)
```

```resuelto
def son_gemelos(p):
    if es_primo(p):
        return es_primo(p + 2)
    return False
```

Se puede devolver directamente lo que contesta otra función: ya es `True` o `False`. Con 9 no llega a mirar el 11, que sí es primo. Más adelante verás `and`, que junta dos condiciones en una línea.

### La sospecha de Goldbach

En 1742, Goldbach sospechó que cualquier número par mayor que 2 es la suma de dos primos: 28 es 5 + 23. Nadie ha encontrado una excepción, y nadie ha demostrado que no la haya. Escribe `goldbach`, que da el más chico de esos dos primos, o 0 si no hay ninguno.

```problema
clase: Darle la vuelta
casos: goldbach(28) = 5; goldbach(100) = 3; goldbach(4) = 2; goldbach(98) = 19; goldbach(11) = 0
tuyo: 10
pista: Si uno es `p`, el otro es `n - p`. Solo hay que buscar uno.
pista: Prueba `p` desde 2. Un `if` dentro de otro pregunta si son primos los dos. Si no aparece ninguno, al salir del bucle se devuelve 0.
```

```empieza
def goldbach(n):
    p = 2
    while p <= n:
        if es_primo(p):
            return p
        p = p + 1
    return 0
```

```resuelto
def goldbach(n):
    p = 2
    while p <= n:
        if es_primo(p):
            if es_primo(n - p):
                return p
        p = p + 1
    return 0
```

Parecía que había que buscar parejas, y al fijar un número el otro queda decidido. Con ordenadores se ha comprobado hasta 4 trillones. Tu programa puede buscar la excepción, pero no demostrar que no existe.

### Saltar en una rueda

Una rueda tiene 10 casillas, del 0 al 9. Empiezas en la 0 y das siempre el mismo salto. De 3 en 3 acabas pisando todas: 3, 6, 9, 2, 5, 8, 1, 4, 7 y 0. De 4 en 4 no: 4, 8, 2, 6, 0 y vuelta a empezar.

Con 10 casillas hay 4 saltos que las pisan todas: de 1, de 3, de 7 y de 9. Escribe `saltos_completos`, que recibe cuántas casillas tiene la rueda, prueba los saltos desde 1 hasta ese número y dice cuántos las pisan todas.

```problema
clase: Combinarlo
casos: saltos_completos(10) = 4; saltos_completos(7) = 6; saltos_completos(36) = 12; saltos_completos(1) = 1; saltos_completos(12) = 4
tuyo: 8
pista: De 4 en 4 solo se pisan los pares, porque 4 y 10 comparten el 2. ¿Qué tienen de especial 3 y 10?
pista: No comparten ningún divisor aparte del 1: `mcd(10, 3)` es 1. Recorre los saltos y cuenta los que cumplen eso.
```

```empieza
def saltos_completos(casillas):
    cuantos = 0
    salto = 1
    while salto <= casillas:
        cuantos = cuantos + 1
        salto = salto + 1
    return cuantos
```

```resuelto
def saltos_completos(casillas):
    cuantos = 0
    salto = 1
    while salto <= casillas:
        if mcd(casillas, salto) == 1:
            cuantos = cuantos + 1
        salto = salto + 1
    return cuantos
```

Con 7 casillas sirven los 6 primeros saltos: 7 es primo y no comparte nada con ninguno. Este número tiene nombre, la **función de Euler**, y es una pieza del cifrado de la etapa 10.

### Falta un igual

Esta función es la de la ficha, pero al copiarla se perdió un signo: donde ponía `<=` ahora pone `<`. ¿Con qué número se nota?

```rompe
casos: es_primo(15) = False; es_primo(17) = True; es_primo(12) = False; es_primo(2) = True
candidatos: 21; 16; 25; 23
vale: n > 0 | Es para números desde el 1.
rompe: 25
pista: `<` y `<=` solo contestan distinto cuando los dos lados son iguales.
pista: Los dos lados son `d * d` y `n`. ¿Cuál de los cuatro números es otro multiplicado por sí mismo, y no se puede dividir antes?
```

```rota
def es_primo(n):
    if n < 2:
        return False
    d = 2
    while d * d < n:
        if n % d == 0:
            return False
        d = d + 1
    return True
```

25 es 5 × 5, y el 5 no llega a probarse: el bucle se detiene justo antes. El 16 también es un cuadrado, pero ya lo descarta el 2.

Cuando en una condición hay un `<` o un `<=`, el dato que la pone a prueba es el que hace iguales los dos lados.
