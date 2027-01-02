# Factorización por tanteo
funcion: factorizar
entradas: n = 140
columnas: n, d
observar: n % d
resumen: Desarma un número en las piezas que, multiplicadas, lo forman: sus primos.
aprendes: a guardar muchos resultados con un solo nombre: una **lista**.
siguiente: Otra lista, y un bucle que ya sabe cuántas vueltas va a dar.

## A mano

En un campamento hay 140 personas. Las repartes en grupos iguales. Después, cada grupo en otros más chicos, también iguales, y sigues hasta que en cada uno quede una sola persona. ¿En cuántos pasos, como mucho?

Parece que depende de cómo empieces. Prueba con 10 grupos de 14. Los 10 se podían hacer en dos pasos, primero 2 y luego 5. Y cada 14 se reparte en 2 y en 7. Empieces por donde empieces, acabas con las mismas piezas: 2, 2, 5 y 7. No se pueden partir más, porque son **primos**.

Para encontrarlas, divide siempre entre **el número más chico que puedas**, y sigue con lo que queda:

| Quedan juntos | Se reparten en |
|---|---|
| 140 | 2 |
| 70 | 2 |
| 35 | 5 |
| 7 | 7 |
| 1 | |

Son **4 pasos**, y 140 = 2 × 2 × 5 × 7.

¿Hasta dónde hay que probar? La forma torpe es seguir hasta que quede 1. Con 1 000 003, que es primo, son más de un millón de pruebas. Pero sirve lo mismo que con las sillas de la etapa 1: al pasar de la raíz ya no puede aparecer nada. Parando ahí son 999.

**Ahora tú**, en papel, con 90 personas. Te tienen que salir cuatro pasos.

```respuesta
| Quedan juntos | Se reparten en |
|---|---|
| 90 | 2 |
| 45 | 3 |
| 15 | 3 |
| 5 | 5 |
| 1 | |

90 = **2 × 3 × 3 × 5**. El 3 sale dos veces seguidas: mientras se pueda, no se pasa al siguiente.
```

```datos
len(factorizar(140)) = 4
vueltas("factorizar(1000003)") = 999
factorizar(90) == [2, 3, 3, 5] = True
```

## Predecir

Es lo que acabas de hacer, escrito para Python. Lo nuevo es la **lista**: muchos valores guardados con un solo nombre. Esta se llama `factores` y empieza vacía.

```partes
2: Preparar dónde apuntar
3: Empezar probando con 2
4: ¿Merece la pena seguir?
5-7: Sirve: apuntarlo y seguir con lo que queda
8-9: No sirve: probar con el siguiente
10-11: Lo que queda es la última pieza
12: Entregar la lista
```

```predecir
pregunta: Al calcular `factorizar(64)` salen seis factores, todos 2. ¿Cuántas vueltas da el bucle?
respuesta: 5
comprobar: vueltas factorizar(64)
si 6: Son seis factores, pero uno de ellos no se apunta dentro del bucle. ¿Cuánto vale `n` cuando deja de cumplirse la línea 4?
pista: Escribe cuánto vale `n` en cada vuelta: 64, 32, 16… Y comprueba la línea 4 con cada uno.
explicacion: Cada vuelta saca un 2: quedan 32, 16, 8, 4 y 2. Al quedar 2, el bucle termina, porque 2 × 2 ya se pasa. El último 2 lo añade la línea 11.
```

```repaso
pregunta: ¿Cuántas vueltas da el bucle de `factorizar({n})`?
comprobar: vueltas factorizar({n})
con: 32; 30; 100; 81; 72; 28; 45
pista: Cada vuelta hace una de dos cosas: sacar un factor o pasar al `d` siguiente. Apunta cuánto valen `n` y `d` en cada una, y para cuando `d` por `d` se pase de `n`.
explicacion: Cada vuelta saca un factor o pasa al número siguiente. Acaba cuando `d * d` se pasa de lo que queda. Eso que queda es el último factor, y se apunta fuera del bucle.
```

## Ejecutar

El dibujo es la misma tabla que hiciste en papel: a la izquierda lo que queda, a la derecha el divisor que se prueba.

Después prueba con 360 y con 97. Uno tiene seis piezas y el otro, una sola. ¿Cuál da más vueltas?

```frases
2: Se prepara una lista vacía. Aquí se apuntarán las piezas.
3: El primer divisor que se prueba es el 2.
4 si d * d <= n: {d} × {d} = {d * d}, que no se pasa de {n}. Se prueba con {d}.
4: {d} × {d} = {d * d}, que se pasa de {n}: el bucle termina.
5 si n % d == 0: {n} se reparte en {d} sin que sobre nada: el {d} es una pieza.
5 si n % d == 1: Al repartir {n} en {d} sobra 1.
5: Al repartir {n} en {d} sobran {n % d}.
6: El {d} se añade al final de la lista.
7: Queda por descomponer {n} entre {d}, que son {n // d}.
9: Se pasa al siguiente: el {d + 1}.
10 si n > 1: Queda {n}. Ningún número más chico lo divide, así que es primo.
10 si n == 1: Queda 1: no hay nada más que sacar.
10: {n} no es mayor que 1: no se añade nada.
11: El {n} es la última pieza.
12: En la lista están todas las piezas.
fin si inicio["n"] > 1 and len(factores) > 1: Devuelve {factores}. {inicio["n"]} personas se reparten en {len(factores)} pasos, y no se puede en más.
fin si inicio["n"] > 1: Devuelve {factores}. {inicio["n"]} es primo: solo se puede repartir en {inicio["n"]} grupos de una persona.
```

```pregunta
7 si veces[7] <= 2: Ya salió un {d}. ¿Qué queda por descomponer de {n}?
opciones: {sorted({n // d, n - d, n})}
respuesta: {n // d}
acierto: {n} entre {d} son {dicha}. Ahora se busca otra pieza, empezando otra vez por el {d}.
fallo si dicha == n: Del {n} ya se sacó un {d}. Queda algo más chico.
fallo: Eso es restar. Las piezas se multiplican, así que sacar una es dividir.

5 si d == 4 and n > 4: Toca probar el 4 con {n}. ¿Puede salir un 4 como factor?
opciones: {["Sí", "No"]}
respuesta: {"No"}
comprobar: {"No" if linea == 9 else "Sí"}
acierto: Si el 4 dividiera a {n}, también lo dividiría el 2. Y los 2 ya se sacaron todos.
fallo: Lo que se divide entre 4 también se divide entre 2, y de {n} ya se sacaron todos los 2.
```

## Entender

**Por qué todas las piezas son primos.** El código no lo comprueba en ningún sitio, y sin embargo siempre se cumple. Cuando se llega a probar el 4, ya se sacaron todos los 2, así que el 4 no puede dividir a lo que queda. Con el 6 pasa lo mismo: ya no quedan ni 2 ni 3. Solo puede entrar en la lista un número al que no divide ninguno anterior, y eso es un primo.

**Por qué no hace falta volver al 2.** Lo que queda sale de dividir lo que había. Si el 2 dividiera a lo que queda, también habría dividido a lo de antes, y ya se vio que no. Por eso `d` nunca baja.

**Por qué se añade lo que queda.** Cuando `d * d` se pasa de `n`, ningún número puede dividirlo: es el mismo motivo que en la ficha de primalidad. Lo que queda es un primo.

**Cuánto cuesta.** Depende de las piezas, no del tamaño. 360 da 6 vueltas, y 97, que es más chico, da 8. Con 1 000 000 bastan 14, porque está hecho de doses y cincos.

```datos
vueltas("factorizar(360)") = 6
vueltas("factorizar(97)") = 8
vueltas("factorizar(1000000)") = 14
```

```lineas
1: Define la función `factorizar`, que recibe un número.
2: Prepara una lista vacía para guardar los factores.
3: El primer divisor que se prueba es el 2.
4: Repite mientras `d` por `d` no se pase de lo que queda.
5: Pregunta si `d` divide exactamente a `n`.
6: Lo divide: añade `d` a la lista.
7: Sigue con lo que queda. Fíjate en que `d` no cambia: puede volver a servir.
8: Si no lo divide…
9: …prueba con el siguiente.
10: Al salir del bucle, pregunta si quedó algo sin descomponer.
11: Lo que quedó es primo: es el último factor.
12: Devuelve la lista completa.
```

```python-nuevo
`[]`: Es una lista: muchos valores en orden, guardados con un solo nombre. Sin nada dentro, está vacía.
`.append()`: Añade un valor al final de una lista. Delante del punto va la lista: `factores.append(2)`.
```

## Cambiar

Haz que diga **cuántas veces** entra un factor en un número. En 140, el 2 entra dos veces y el 3, ninguna. Este código se queda corto, porque solo mira una vez.

```cambiar
funcion: veces_factor
pista: Mientras se pueda seguir dividiendo, hay que seguir contando. ¿Qué palabra repite un bloque mientras se cumple algo?
casos: veces_factor(140, 2) = 2; veces_factor(140, 3) = 0; veces_factor(1024, 2) = 10; veces_factor(1000000, 5) = 6
```

```inicio
def veces_factor(n, d):
    cuantas = 0
    if n % d == 0:
        cuantas = cuantas + 1
        n = n // d
    return cuantas
```

```solucion
def veces_factor(n, d):
    cuantas = 0
    while n % d == 0:
        cuantas = cuantas + 1
        n = n // d
    return cuantas
```

Una sola palabra cambia todo: `if` mira una vez y `while` insiste.

## Llevar al límite

Dos de estos casos salen bien y dos no. Antes de ejecutarlos, piensa cuáles.

```limite
factorizar(97) = [97] | Correcto. Es primo, y su única pieza es él mismo.
factorizar(1) = [] | Correcto. El 1 no tiene piezas, y la lista queda vacía.
factorizar(-12) = [] | Falla. El bucle no empieza, y parece que −12 no tuviera factores.
factorizar(1000036000099) = LIMITE | Falla. Es 1 000 003 × 1 000 033, dos primos. Hay que probar un millón de números hasta llegar al primero.
```

```arreglo
caso: factorizar(-12)
pista: −12 es −1 × 12. ¿Qué tendría que haber en la lista para que, al multiplicarla, vuelva a salir −12?
idea: Se apunta un −1 y se sigue con el número sin signo. Así la lista multiplicada da siempre el número del comienzo.
prueba: factorizar_con_signo(-12) = [-1, 2, 2, 3]; factorizar_con_signo(140) = [2, 2, 5, 7]; factorizar_con_signo(-97) = [-1, 97]
```

```arreglado
factorizar_con_signo
```

```arreglo
caso: factorizar(1000036000099)
pista: Los dos primos son casi iguales. ¿Por qué extremo conviene empezar a buscar: por el 2 o por la raíz?
idea: Por la raíz. Mira primero uno chico: 7 y 13 están los dos a 3 del 10, y 7 × 13 = 10 × 10 − 3 × 3. Así que se prueba un medio, se le resta el número a su cuadrado y se mira si sale un cuadrado justo: 100 − 91 = 9, que es 3 × 3. Con el número grande se empieza en 1 000 018, justo encima de la raíz, y sale a la primera: los dos primos están a 15 de ahí.
prueba: factores_cercanos(1000036000099) = [1000003, 1000033]; factores_cercanos(91) = [7, 13]
cuesta: Solo sirve con números impares, y solo va deprisa si los dos factores se parecen. Con uno de 6 cifras y otro de 10 tarda más que la oficial. Aun así importa. La idea es de Fermat, y muchas de las claves que protegen las compras por internet, las de RSA, son el producto de dos primos enormes. La norma que dice cómo hacerlas obliga a que no estén cerca: si lo estuvieran, este programa las rompería.
```

```arreglado
factores_cercanos
```

**Ya sabes** apuntar resultados en una lista y entregarlos todos juntos. Y algo más: multiplicar dos primos es inmediato, y recuperarlos a partir del resultado es larguísimo. En esa diferencia se apoya el cifrado RSA (etapa 10).

**Hoy** los programas que analizan sonido van más deprisa si la longitud de la grabación está hecha de piezas chicas. Por eso `scipy` trae una función, `next_fast_len`, que solo busca la siguiente longitud buena.

```datos
raiz(1000036000099) + 1 = 1000018
```

## Variantes

La oficial para en la raíz y saca las piezas de una en una. Compárala con otras dos.

### No parar hasta el final

La forma torpe del comienzo: seguir hasta que quede 1. Es más corta y se entiende antes.

```variante
funcion: factorizar_sin_parar
tipo: Punto de partida
datos: 140; 97; 10007
iguales: True
```

```predecir
pregunta: Con 97, que es primo, la oficial da 8 vueltas. ¿Cuántas dará esta?
respuesta: 96
comprobar: vueltas factorizar_sin_parar(97)
si 95: Son 95 números que no sirven. Falta la vuelta del que sí.
pista: Empieza en el 2, y sube hasta encontrar un número que divida a 97. ¿Cuál es el primero?
explicacion: Una por cada número del 2 al 97. La oficial se detiene al llegar al 10, porque 10 × 10 ya se pasa.
```

Con 140 son 9 vueltas contra 6, casi lo mismo. Lo que decide es la última pieza: si es chica, da igual. Si es enorme, hay que subir hasta ella.

### Sacar cada pieza de golpe

Así se encuentra en muchos libros. Cuando un divisor sirve, lo saca todas las veces que puede antes de pasar al siguiente.

```variante
funcion: factorizar_de_golpe
tipo: Escrita de otra forma
mide: pruebas = 5; pruebas = 5
datos: 140; 1024; 97
iguales: True
```

```predecir
pregunta: Con 1024, que son diez doses, la oficial da 9 vueltas. ¿Cuántas dará aquí el bucle de fuera?
respuesta: 1
comprobar: vueltas factorizar_de_golpe(1024)
pista: El bucle de dentro saca todos los doses seguidos. ¿Qué queda cuando termina?
explicacion: Una sola. El de dentro saca los diez doses, queda 1 y ya no hay más que mirar. Pero no es menos trabajo: dentro de esa vuelta hay 11 pruebas, y la oficial hace 9.
```

Si dentro de un bucle hay otro, contar las vueltas del de fuera no dice cuánto se trabaja. Hay que contar lo que más se repite, que aquí es probar si se puede dividir.

### Cuál usar

| Si… | Usa |
|---|---|
| Quieres entender el método | `factorizar` |
| Lees un programa de otra persona | Seguramente encuentres `factorizar_de_golpe` |
| Puede haber algún número negativo | `factorizar_con_signo`, el arreglo de «Llevar al límite» |
| Crees que es el producto de dos números parecidos | `factores_cercanos` |
| Quieres comprobar otro método con el más sencillo | `factorizar_sin_parar`, con números chicos |
| Es para un programa tuyo | `factorint`, de `sympy`. Es lo que sigue, «En la práctica» |

```datos
vueltas("factorizar_sin_parar(140)") = 9
vueltas("factorizar(140)") = 6
veces(5, "factorizar_de_golpe(1024)") = 11
vueltas("factorizar(1024)") = 9
```

## En la práctica

Tu algoritmo se detiene con dos primos de siete cifras. El de la librería llega a los de quince. Los programas hechos solo para esto llegan bastante más lejos, pero también tienen un final.

### Lo que se usa

`factorint`, de [sympy](libreria/sympy), la misma librería de `isprime`.

```python
from sympy import factorint

factorint(140), factorint(140, multiple=True)
```

```salida
({2: 2, 5: 1, 7: 1}, [2, 2, 5, 7])
```

Da cada primo con las veces que entra: el 2, dos veces. Con `multiple=True` da la misma lista que la tuya.

```python-nuevo
`from sympy import factorint`: Trae solo esa función de la librería.
Un diccionario: `{2: 2, 5: 1, 7: 1}` apunta cada dato junto a otro. Aquí, cada primo con las veces que entra. Los escribirás en la etapa 7.
`multiple=True`: Un dato que se da con su nombre. Suelen ser opciones, y se pueden dejar sin poner.
```

### Qué hace distinto

Empieza como la tuya, probando divisores chicos. Si con eso no basta, cambia de método, y tiene varios. Mira si son dos factores parecidos, como hace `factores_cercanos`. Y usa otros que no recorren los números en orden. Uno se llama rho de Pollard: para encontrar un factor de 12 cifras le basta con más o menos un millón de vueltas, y a la tuya le haría falta casi un billón.

### Cuánto se gana

```ventaja
pregunta: Con dos primos de 6 cifras multiplicados, ¿cuánto más rápida será `factorint`?
una: factorizar(m)
otra: factorint(m, multiple=True)
crece: cifras de cada primo
con: 2, 4, 5, 6
hasta: 7
importa: from sympy import factorint, randprime
prepara: m = randprime(10 ** (n - 1), 10**n) * randprime(10 ** (n - 1), 10**n)
da: 20 a 3000
al crecer: se dispara
explicacion: Con primos de dos cifras tardan más o menos lo mismo. Pero cada cifra de más multiplica por diez las vueltas de la tuya, y a `factorint` le cuesta solo un poco más. Por eso la diferencia no se detiene.
```

### Qué límites quita

```destinos
factorizar(-12) = [] → factorint(-12, multiple=True) = [-1, 2, 2, 3] | Desaparece | Apunta el −1, igual que tu arreglo.
factorizar(1000036000099) = LIMITE → factorint(1000036000099, multiple=True) = [1000003, 1000033] | Desaparece | Al momento, porque los dos primos se parecen.
factorint(989399999999987 * 999999999999659) = {989399999999987: 1, 999999999999659: 1} | Sigue | Dos primos de 15 cifras, en más o menos un segundo. Pero el límite solo se ha ido más lejos. En 2020 se factorizó un número de 250 cifras, e hicieron falta miles de ordenadores durante meses. Los de RSA tienen más de 600.
```

### Una costumbre: poner un tope

Un programa que puede no terminar nunca necesita un tope. Al llegar a él se detiene y dice hasta dónde llegó. Este prueba divisores hasta el que le digas, y lo que queda lo apunta sin partir:

```python
def factorizar_con_tope(n, tope):
    """Los factores de n hasta el tope. El último puede no ser primo."""
    factores = []
    d = 2
    while d <= tope:
        if n % d == 0:
            factores.append(d)
            n = n // d
        else:
            d = d + 1
    if n > 1:
        factores.append(n)
    return factores


factorizar_con_tope(12000432001188, 1000)
```

```salida
[2, 2, 3, 1000036000099]
```

El último número no es primo: es lo que no dio tiempo a partir. Quien use la función tiene que saberlo, y por eso lo dice su explicación. Cambia `1000)` por `2000000)` y le da tiempo a terminar.

### Cuándo escribir la tuya

Con números de hasta diez cifras, la tuya contesta en centésimas de segundo y no hay que descargar nada. Más allá, `factorint`. Haberla escrito te deja algo que la librería no da: sabes por qué una clave de 600 cifras aguanta y una de 20, no.

## Resolver

Cuatro problemas, de menos a más, y al final una función con un fallo, para romperla. No hacen falta para seguir: puedes dejarlos y volver otro día.

### La pieza más grande

Un sonido grabado es una lista de medidas, miles por segundo. Un programa las analiza en trozos de 1000, de 1024 o de 1009. Lo que tarda depende sobre todo de la pieza más grande de ese número: cuanto más chica, mejor. Escribe `pieza_mas_grande`, que recibe un número mayor que 1 y devuelve el más grande de sus primos.

```problema
clase: Usarlo
casos: pieza_mas_grande(1000) = 5; pieza_mas_grande(1024) = 2; pieza_mas_grande(1009) = 1009; pieza_mas_grande(140) = 7; pieza_mas_grande(2) = 2
pista: Las piezas salen de menor a mayor. ¿Dónde está la más grande cuando el bucle termina?
pista: No hace falta ninguna lista. La última pieza es lo que queda en `n`.
```

```empieza
def pieza_mas_grande(n):
    d = 2
    while d * d <= n:
        if n % d == 0:
            n = n // d
        else:
            d = d + 1
    return d
```

```resuelto
def pieza_mas_grande(n):
    d = 2
    while d * d <= n:
        if n % d == 0:
            n = n // d
        else:
            d = d + 1
    return n
```

1009 es casi igual que 1024, y es el peor de los tres: es primo. Por eso se añaden unos ceros al final de la grabación, hasta la longitud que dice `next_fast_len`, de `scipy`.

### ¿Se acaba el decimal?

1 entre 8 es 0,125, y se acaba. 1 entre 3 es 0,333… y no se acaba nunca. ¿Y 1 entre 40? Escribe `se_acaba`, que recibe un entero mayor que 0 y contesta `True` o `False` sin hacer la división.

```problema
clase: Usarlo
casos: se_acaba(8) = True; se_acaba(3) = False; se_acaba(40) = True; se_acaba(12) = False; se_acaba(1) = True; se_acaba(35) = False; se_acaba(1000000) = True
pista: 0,125 es 125 entre 1000. Un decimal que se acaba es una división entre 10, 100, 1000… ¿De qué piezas están hechos esos números?
pista: Solo de doses y cincos. Quítale a `n` todos los que tenga, y mira qué queda.
```

```empieza
def se_acaba(n):
    while n % 2 == 0:
        n = n // 2
    return n == 1
```

```resuelto
def se_acaba(n):
    while n % 2 == 0:
        n = n // 2
    while n % 5 == 0:
        n = n // 5
    return n == 1
```

1 entre 10 se acaba para ti, que cuentas de diez en diez. Un ordenador cuenta de dos en dos, y ahí solo valen los doses: el 5 del 10 estorba. Por eso 0,1 no le sale exacto, como verás en el punto flotante (etapa 5).

### Cajas de baldosas

Las baldosas vienen en cajas de 12. Quieres comprar las justas para hacer un cuadrado sin que sobre ninguna. Con 3 cajas son 36, un cuadrado de 6 por 6. ¿Y si vienen de 140 en 140? Escribe `cajas`, que recibe cuántas baldosas trae cada caja y devuelve cuántas cajas hacen falta como mínimo.

```problema
clase: Darle la vuelta
casos: cajas(12) = 3; cajas(140) = 35; cajas(36) = 1; cajas(8) = 2; cajas(97) = 97; cajas(72) = 2
pista: En un cuadrado, cada pieza está un número par de veces: 36 es 2 × 2 × 3 × 3. ¿Qué le falta a 12, que es 2 × 2 × 3?
pista: Las piezas que ya van de dos en dos no importan. Quítalas dividiendo entre `d * d` mientras se pueda, y mira qué queda.
```

```empieza
def cajas(n):
    d = 2
    while d * d <= n:
        if n % d == 0:
            n = n // d
        else:
            d = d + 1
    return n
```

```resuelto
def cajas(n):
    d = 2
    while d * d <= n:
        if n % (d * d) == 0:
            n = n // (d * d)
        else:
            d = d + 1
    return n
```

Lo que queda son las piezas sueltas, y a cada una le falta su pareja. Con 140 quedan 5 y 7: 35 cajas, 4900 baldosas y un cuadrado de 70 por 70.

### ¿En cuántos ceros acaba?

1 × 2 × 3 × … × 10 da 3 628 800, que acaba en 2 ceros. Si sigues hasta 100 sale un número de 158 cifras. ¿En cuántos ceros acaba? Escribe `ceros_finales`, que recibe hasta dónde se multiplica y devuelve cuántos ceros hay al final.

```problema
clase: Combinarlo
casos: ceros_finales(10) = 2; ceros_finales(100) = 24; ceros_finales(4) = 0; ceros_finales(25) = 6; ceros_finales(5) = 1; ceros_finales(1000) = 249
pista: Cada cero del final es un 2 y un 5 multiplicados. Doses hay de sobra. ¿Cuántos cincos hay entre todos esos números?
pista: Los múltiplos de 5 son `n // 5`. Pero el 25 trae dos cincos, y el 125, tres. ¿Cuánto da dividir otra vez entre 5 lo que ya habías dividido?
```

```empieza
def ceros_finales(n):
    return n // 5
```

```resuelto
def ceros_finales(n):
    ceros = 0
    while n > 0:
        n = n // 5
        ceros = ceros + n
    return ceros
```

La primera vuelta cuenta los múltiplos de 5, la segunda los de 25, la tercera los de 125… Nunca se calcula el número enorme. Saber de qué piezas está hecho dice cómo acaba.

```datos
2 * 3 * 4 * 5 * 6 * 7 * 8 * 9 * 10 = 3628800
len(str(__import__("math").factorial(100))) = 158
140 * 35 = 4900
raiz(4900) = 70
```

### Pasar siempre al siguiente

Esta función prueba cada número una vez: si divide, lo apunta, y pasa al siguiente. En los tres casos de abajo acierta. Ahora los datos los pones tú: escribe un número con el que falle.

```rompe
casos: factorizar(30) = [2, 3, 5]; factorizar(77) = [7, 11]; factorizar(13) = [13]
vale: n > 0 | Es para números desde el 1.
rompe: 12
pista: En los tres casos, ¿hay algún factor que salga dos veces?
pista: Prueba con un número que se pueda partir por la mitad más de una vez.
```

```rota
def factorizar(n):
    factores = []
    d = 2
    while d <= n:
        if n % d == 0:
            factores.append(d)
            n = n // d
        d = d + 1
    return factores
```

Falla con todos los que repiten algún factor. Con 12 apunta un 2 y pasa al 3, y el otro 2 se pierde. En la de la ficha, `d` solo avanza cuando ya no divide.

30, 77 y 13 no repiten ninguno. Cuando los datos pueden repetirse, uno de los casos tiene que repetirlos.
