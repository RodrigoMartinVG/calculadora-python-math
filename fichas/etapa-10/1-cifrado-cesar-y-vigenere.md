# Cifrado César y Vigenère
funcion: cesar
entradas: texto = "VOY YA", clave = 3
columnas: letra, lugar, cifrado
resumen: Cambia cada letra de un mensaje por la que va unos lugares más allá, y al llegar a la Z vuelve a la A.
aprendes: a tratar las letras como números, y a dar la vuelta con un resto cuando se acaban.
siguiente: Para volver de una suma se resta. Si se multiplica, la vuelta es más difícil de encontrar. En la próxima se mide un litro con dos jarras, y de ahí sale cómo hacerlo.

## A mano

Quieres pasarle una nota a alguien que se sienta al otro lado de la clase. Va de mano en mano, y la leen todos. Lo habíais hablado antes: cada letra se cambia por la que va **tres más allá**.

Tu mensaje es «VOY YA». Con el alfabeto delante, sin la Ñ:

| 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | 11 | 12 |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| A | B | C | D | E | F | G | H | I | J | K | L | M |

| 13 | 14 | 15 | 16 | 17 | 18 | 19 | 20 | 21 | 22 | 23 | 24 | 25 |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| N | O | P | Q | R | S | T | U | V | W | X | Y | Z |

1. La **V** está en el lugar 21. Tres más allá, en el 24, está la **Y**.
2. La **O** está en el 14. En el 17 está la **R**.
3. La **Y** está en el 24. Tres más allá sería el 27, y no hay 27.

¿Qué se hace con el 27? Lo mismo que con las horas: tres horas después de las 11 no son las 14 en un reloj de agujas, son las 2. El alfabeto se cierra en una rueda, y después de la Z viene la A. El 27 se queda en 1, que es la **B**. Se calcula con un resto: lo que sobra al dividir 27 entre 26.

**Ahora tú.** Te contestan «GDOH». ¿Qué dice?

```respuesta
**DALE.** Para leerlo se hace al revés, tres letras más atrás: de la G a la D, de la D a la A, de la O a la L y de la H a la E.
```

```datos
(24 + 3) % 26 = 1
cesar("GDOH", -3) == "DALE" = True
(11 + 3) % 12 = 2
```

## Predecir

Un ordenador ya guarda cada letra como un número. La A es el 65, la B, el 66, y así hasta la Z, que es el 90. Si le quitas 65, tienes su lugar en la rueda.

```partes
4: Mirar si es una letra de la rueda
5: Su lugar, más la clave, dando la vuelta
6: La letra que hay en ese lugar
7: Ponerla detrás de las que ya están
```

```predecir
pregunta: `cesar("ZUMO", 2)` cambia la Z por otra letra. ¿Qué lugar ocupa esa letra en la rueda? La A es el 0.
respuesta: 1
comprobar: da ord(cesar("ZUMO", 2)[0]) - ord("A")
si 27: Ese lugar no existe: el último es el 25. ¿Dónde se cae al seguir?
si 2: Contando desde la Z, el primer paso ya te deja en la A, que es el 0.
pista: La Z es el 25. Da dos pasos.
explicacion: 25 + 2 son 27, y al dividir entre 26 sobra 1. Es la B.
```

```predecir
pregunta: Has cifrado un mensaje con la clave 10. Por si acaso, cifras lo que ha salido otra vez con 10. ¿Con qué clave, de 1 a 25, hay que **cifrar** ahora para que se vuelva a leer?
respuesta: 6
comprobar: da next(c for c in range(1, 26) if cesar(cesar(cesar("VOY YA", 10), 10), c) == "VOY YA")
si 20: Eso es lo que ya se ha movido. ¿Cuánto falta para completar la vuelta?
si 10: Con otros 10 se habrá movido 30, que es lo mismo que 4.
pista: Se ha movido 20 lugares. La vuelta entera son 26.
explicacion: 10 y 10 son 20, y con 6 más se completa la vuelta: cada letra acaba donde empezó. Cifrar dos veces no protege más. Es lo mismo que cifrar una con la clave 20.
```

```repaso
pregunta: ¿En qué lugar de la rueda está la primera letra de `cesar({texto}, {clave})`? La A es el 0.
comprobar: da ord(cesar({texto}, {clave})[0]) - ord("A")
con: "ZETA", 4; "BARCO", 9; "YATE", 1; "XILOFON", 5; "CASA", 25; "DADO", -5; "ALA", 40
pista: Busca el lugar de esa letra, suma la clave y quédate con el resto de dividir entre 26.
explicacion: Se suma la clave al lugar de la letra. Si se pasa del 25, da la vuelta. Si queda por debajo de 0, la da hacia atrás.
```

## Ejecutar

La rueda de fuera es el alfabeto. La de dentro es el mismo alfabeto, girado: cada letra tiene enfrente la que la sustituye.

```frases
2: Empieza con un texto vacío, donde irá poniendo las letras cambiadas.
3 si veces[3] > len(texto): No quedan letras en el mensaje.
3 si texto[veces[3] - 1] == " ": Lo siguiente es un espacio.
3: Coge la siguiente: una {texto[veces[3] - 1]}.
4 si "A" <= letra <= "Z": La {letra} va de la A a la Z: está en la rueda.
4 si letra == " ": El espacio no está en la rueda. Se queda como está.
4: «{letra}» no está en la rueda. Se queda como está.
5 si ord(letra) - 65 + clave > 25: La {letra} es la número {ord(letra) - 65}. Con {clave} más se pasa de la Z: da la vuelta.
5 si ord(letra) - 65 + clave < 0: La {letra} es la número {ord(letra) - 65}. Se queda por debajo de la A: da la vuelta hacia atrás.
5: La {letra} es la número {ord(letra) - 65}. Le suma {clave}.
6: En el lugar {lugar} está la {chr(65 + lugar)}. Es la que va a poner.
7 si letra == " ": Pone el espacio.
7: Pone «{letra}» detrás de lo que ya tenía.
8: El mensaje entero está cambiado.
fin si texto == "VOY YA" and clave == 3: Devuelve {repr(valor)}. Quien lea la nota por el camino no entenderá nada, y quien sepa que son tres, sí.
fin: Devuelve {repr(valor)}. Para leerlo hay que saber la clave.
```

```pregunta
5 si ord(letra) - 65 + clave > 25 and texto.index(letra) == veces[3] - 1: Ahora la {letra}. ¿En qué letra se convierte?
opciones: {sorted({chr(65 + (ord(letra) - 65 + clave) % 26), chr(65 + (ord(letra) - 64 + clave) % 26), "Z"})}
respuesta: {chr(65 + (ord(letra) - 65 + clave) % 26)}
comprobar: {luego(7)["letra"]}
acierto: Sí. Después de la Z viene la A.
fallo si dicha == "Z": No se queda en la última. Después de la Z sigue contando desde la A.
fallo: Casi. Al pasar de la Z, la A ya cuenta como un paso.
```

Gira la rueda de dentro. ¿Con qué clave el mensaje se queda igual? Escribe después «GDOH» y gira hasta que se pueda leer.

## Entender

**Por qué da la vuelta.** `x % 26` nunca pasa de 25. A partir de ahí vuelve a empezar: el 26 es 0, el 27 es 1. Es lo que hace un reloj con las horas y un calendario con los días de la semana. Trabajar así tiene nombre, **aritmética modular**, y toda esta etapa sale de ella.

**Descifrar es cifrar con la clave contraria.** Si has sumado 3, restas 3. En Python el resto nunca sale negativo si se divide entre un positivo: `-1 % 26` es `25`. Por eso la misma función sirve para volver:

```python
cesar("YRB BD", -3)
```

```salida
'VOY YA'
```

**No aguanta nada.** Cuenta Suetonio que Julio César escribía así, con un 3. Entonces casi nadie sabía leer. Hoy basta con probar las 25 claves y mirar cuál se entiende. Se hace en un momento, y sin ordenador:

```python
for clave in range(1, 5):
    print(clave, cesar("GDOH", -clave))
```

```salida
1 FCNG
2 EBMF
3 DALE
4 CZKD
```

```lineas
1: Define la función. Recibe el mensaje y cuántos lugares hay que moverse.
2: El texto que se va construyendo.
3: Recorre el mensaje, letra a letra. Un texto se recorre igual que una lista.
4: Solo cambia de la A a la Z. Los espacios, los puntos y todo lo demás se dejan.
5: `ord(letra) - ord("A")` es su lugar en la rueda. Le suma la clave, y el resto da la vuelta.
6: Hace el camino contrario: del lugar en la rueda a la letra.
7: Pone la letra al final, la haya cambiado o no.
8: Devuelve el mensaje cambiado.
```

```python-nuevo
`ord()`: El número con el que el ordenador guarda una letra. `ord("A")` es `65`.
`chr()`: Lo contrario: de un número a su letra. `chr(66)` es `'B'`.
`"A" <= letra <= "Z"`: Con textos, `<=` compara esos números. Así dice si es una mayúscula de la A a la Z. La Ñ es el 209, y se queda fuera.
```

## Cambiar

La clave 3 vale para todas las letras, y por eso se adivina. Se puede usar una distinta para cada una. Os ponéis de acuerdo en una palabra, como «SOL», y se repite debajo del mensaje:

| | | | | | |
|---|---|---|---|---|---|
| **Mensaje** | V | O | Y | Y | A |
| **Palabra** | S | O | L | S | O |
| **Clave** | 18 | 14 | 11 | 18 | 14 |

La A mueve 0 lugares, la B mueve 1, y así hasta la Z. Escribe `vigenere`, que recibe el mensaje y la palabra. Los espacios no gastan letra de la palabra.

```cambiar
funcion: vigenere
pista: Hace falta contar cuántas letras se han cifrado ya. ¿Qué letra de la palabra toca cuando se acaba? También es una rueda.
casos: vigenere("VOY YA", "SOL") = "NCJ QO"; vigenere("AAAA", "SOL") = "SOLS"; vigenere("HOLA", "A") = "HOLA"; vigenere("A LAS TRES", "BD") = "B OBV UUFV"; vigenere("", "SOL") = ""
```

```inicio
def vigenere(texto, palabra):
    cifrado = ""
    for letra in texto:
        if "A" <= letra <= "Z":
            clave = ord(palabra[0]) - ord("A")
            letra = cesar(letra, clave)
        cifrado += letra
    return cifrado
```

```solucion
def vigenere(texto, palabra):
    cifrado = ""
    usadas = 0
    for letra in texto:
        if "A" <= letra <= "Z":
            clave = ord(palabra[usadas % len(palabra)]) - ord("A")
            letra = cesar(letra, clave)
            usadas += 1
        cifrado += letra
    return cifrado
```

Las dos Y se han convertido en letras distintas, una J y una Q. Con la clave de siempre serían la misma. Esto lo publicó Giovan Battista Bellaso en 1553, aunque lleva el nombre de Blaise de Vigenère. Lo llamaron «la cifra indescifrable», y pasaron tres siglos hasta que alguien publicó cómo romperla.

## Llevar al límite

```limite
cesar("YRB BD", -3) = "VOY YA" | Correcto. Con la clave en negativo se descifra.
cesar("HOLA", 26) = "HOLA" | Correcto, y no sirve de nada. Es una vuelta entera.
cesar("HOLA", 1003) = 'WDAP' | Correcto, y es su gran problema. Es lo mismo que la clave 15. Por grande que sea el número, solo hay 26 mensajes distintos: se prueban todos.
cesar("mañana", 3) = "mañana" | Falla. No ha cifrado nada, y no avisa. Las minúsculas y la Ñ no están en la rueda.
```

```arreglo
caso: cesar("mañana", 3)
pista: La Ñ es el 209 y las minúsculas empiezan en el 97. Con restas no cuadra. ¿Y si la rueda la escribes tú?
idea: Poner el alfabeto en un texto, con su Ñ, y buscar en él el lugar de cada letra. Antes se pasa todo a mayúsculas y se quitan las tildes.
prueba: cesar_con_alfabeto("mañana", 3) = "ODQDPD"; cesar_con_alfabeto("ODQDPD", -3) = "MAÑANA"; cesar_con_alfabeto("¡Adiós!", 1) = "¡BEJPT!"; cesar_con_alfabeto("HOLA", 27) = "HOLA"
cuesta: Se pierden las tildes y las minúsculas. Al descifrar, todo sale en mayúsculas.
```

```arreglado
cesar_con_alfabeto
```

```python-nuevo
`.upper()`: El mismo texto, en mayúsculas. Lo contrario de `.lower()`.
```

**Ya sabes** convertir letras en números y números en letras, y dar la vuelta con un resto.

**Hoy** nadie guarda un secreto así, pero todavía se usa para tapar. En los foros se pone con clave 13 el final de una película, para que solo lo lea quien quiera. Con 13, que es la mitad de 26, cifrar y descifrar son lo mismo. Python lleva escondida una broma así, que verás en «En la práctica».

## Variantes

Las dos se olvidan de los números de las letras y trabajan con el alfabeto escrito.

### Buscar cada letra

En lugar de restar 65, busca en qué lugar del alfabeto está. Así el alfabeto lo eliges tú.

```variante
funcion: cesar_buscando
tipo: Escrita de otra forma
mide: cuentas con letras = 5 + 6; cuentas con letras = 6
datos: "VOY YA", 3; "ZUMO", 2; "HOLA QUE TAL", 13
iguales: True
```

```predecir
pregunta: La oficial tiene dos líneas con cuentas de letras, la 5 y la 6. Esta solo tiene una. ¿Cuántas veces se ejecuta con «HOLA QUE TAL»?
respuesta: 10
comprobar: veces 6 cesar_buscando("HOLA QUE TAL", 13)
si 12: Has contado los espacios. ¿Están en el alfabeto?
si 20: Eso es lo que hace la oficial, dos por letra.
pista: Una vez por cada letra que esté en el alfabeto.
explicacion: Una por letra. Los dos espacios no están en el alfabeto y se quedan como están.
```

Parece menos trabajo, pero no lo es. `.index()` mira el alfabeto desde la A hasta que encuentra la letra, y para la Z mira 26. La oficial no busca nada: resta 65. Lo que se gana es que la rueda está a la vista: para añadir la Ñ, o los números, basta con escribirlos. El arreglo de «Llevar al límite» sale de esta.

### Calcular la rueda una sola vez

La Y se convierte siempre en la B. No hace falta repetir la cuenta cada vez que aparece. Se escribe la rueda girada debajo de la otra, y con las dos se hace un diccionario.

```variante
funcion: cesar_con_tabla
tipo: Otra idea
mide: restos = 5; restos = 3
datos: "VOY YA", 3; "ZUMO", 2; "HOLA QUE TAL", 13
iguales: True
```

```predecir
pregunta: Un mensaje tiene 500 letras y ningún espacio. La oficial calcula 500 restos. ¿Cuántos calcula esta?
respuesta: 1
comprobar: veces 3 cesar_con_tabla("A" * 500, 3)
si 26: Las 26 parejas se hacen cortando el alfabeto en dos. ¿Cuántas veces se corta?
si 500: Esa es la oficial. Aquí, con cada letra, solo se mira en el diccionario.
pista: Busca el `%` en el código. ¿Está dentro de la lista?
explicacion: Uno, para saber por dónde cortar el alfabeto. Después solo mira en el diccionario.
```

```python-nuevo
`dict()`: Hace un diccionario. `dict(zip(letras, otras))`: un diccionario con las parejas que hace `zip`: cada letra, con la que tiene enfrente.
`.get()`: `tabla.get(letra, letra)` da lo que hay apuntado para esa letra. Si no hay nada, lo segundo: aquí, la misma letra.
```

Preparar una vez y consultar muchas es la idea de la inversa, en la etapa 9. Y es lo que hace Python por dentro, como verás ahora.

### Cuál usar

| Si… | Usa |
|---|---|
| Quieres ver la cuenta | `cesar` |
| Quieres elegir tú qué letras hay en la rueda | `cesar_buscando` |
| El texto está en español, con tildes y minúsculas | `cesar_con_alfabeto`, el arreglo de «Llevar al límite» |
| El texto es largo | `cesar_con_tabla`, o `.translate()`, que sigue «En la práctica» |
| No quieres que se adivine probando 25 claves | `vigenere`, la de «Cambiar», y tampoco aguanta |
| Es un secreto de verdad | Ninguna de estas. Lo que se usa está al final de la etapa, en la ficha de RSA |

## En la práctica

Python trae la idea de la rueda preparada, y sirve para cambiar unas letras por otras, las que sean.

### Lo que se usa

```python
rueda = "ABCDEFGHIJKLMNOPQRSTUVWXYZ"
tabla = str.maketrans(rueda, rueda[3:] + rueda[:3])
"VOY YA".translate(tabla)
```

```salida
'YRB BD'
```

```python-nuevo
`.maketrans()`: Lo tiene `str`. Prepara una tabla de cambios. La primera letra de un texto, por la primera del otro; la segunda, por la segunda.
`.translate()`: Cambia todas las letras de un texto con esa tabla. Las que no están se quedan igual.
```

Para el de clave 13 ni siquiera hace falta la tabla. Quienes hicieron Python escribieron una lista de consejos y la guardaron cifrada. Empieza así:

```python
import codecs

codecs.decode("Gur Mra bs Clguba", "rot13")
```

```salida
'The Zen of Python'
```

```python-nuevo
`codecs.decode()`: Descifra un texto escrito de una manera conocida. `"rot13"` es la de clave 13.
```

Si escribes `import this`, la lista sale entera, ya descifrada.

### Qué hace distinto

Es `cesar_con_tabla`. La diferencia es quién recorre el texto: aquí no hay un `for` tuyo, lo hace Python por dentro, de una vez. También por eso va mucho más deprisa.

### Cuánto se gana

```ventaja
pregunta: Con un texto de 100 000 letras, ¿cuánto más rápido será `.translate()`?
una: cesar(texto, 3)
otra: texto.translate(tabla)
crece: letras
con: 10, 1000, 100000
hasta: 200000
importa: import random
importa: rueda = "ABCDEFGHIJKLMNOPQRSTUVWXYZ"
importa: tabla = str.maketrans(rueda, rueda[3:] + rueda[:3])
prepara: texto = "".join(random.choice(rueda) for _ in range(n))
da: 50 a 5000
explicacion: Cientos de veces. La tuya hace varias cuentas con cada letra. Esta mira una casilla y copia.
```

### Qué límites quita

```destinos
cesar("mañana", 3) = "mañana" → "mañana".translate(str.maketrans("amnñ", "dopq")) = 'odqdpd' | Desaparece | Los cambios los escribes tú: caben la Ñ, las minúsculas y lo que quieras.
cesar("HOLA", 1003) = 'WDAP' → "HOLA".translate(str.maketrans("HOLA", "WDAP")) = 'WDAP' | Sigue | Más deprisa, pero el mismo mensaje. Se adivina igual de fácil.
```

### Una costumbre: poner nombre a los números que se repiten

En la función de la ficha, el 26 aparece suelto. Quien la lea tiene que adivinar qué es. Y si mañana añades la Ñ, habrá que buscar todos los 26 y cambiarlos por 27, menos los que fueran otra cosa.

```python
RUEDA = "ABCDEFGHIJKLMNOPQRSTUVWXYZ"
LETRAS = len(RUEDA)


def girar(letra, clave):
    return RUEDA[(RUEDA.index(letra) + clave) % LETRAS]


girar("Y", 3)
```

```salida
'B'
```

El nombre va en mayúsculas, al principio del archivo: así se avisa de que es un dato que no cambia mientras el programa funciona. Ahora se lee qué significa, y para añadir la Ñ hay que tocar un solo sitio.

### Cuándo escribir la tuya

Para un secreto, nunca: ni esta ni ninguna que se te ocurra. **Que tú no sepas romperla no quiere decir que no se pueda.** Para cambiar letras, `.translate()`. Y haberla escrito sirve para lo que viene: todo lo que protege hoy tu móvil son cuentas en una rueda, solo que con más de 26 casillas.

## Resolver

Cuatro problemas, de menos a más, y al final una función con un fallo, para romperla. No hacen falta para seguir.

### El alfabeto en un espejo

Otra manera antigua de esconder un texto es poner el alfabeto del revés: la A se cambia por la Z, la B por la Y, la C por la X. Escribe `al_espejo`.

```problema
clase: Usarlo
casos: al_espejo("HOLA") = "SLOZ"; al_espejo("SLOZ") = "HOLA"; al_espejo("ABC XYZ") = "ZYX CBA"; al_espejo("NO, M") = "ML, N"; al_espejo("") = ""
pista: Si una letra está en el lugar 0, tiene que acabar en el 25. Si está en el 1, en el 24. ¿Cuánto suman siempre?
pista: Este código le suma 25 al lugar. En lugar de sumar, hay que restar: `25 - lugar`.
```

```empieza
def al_espejo(texto):
    cambiado = ""
    for letra in texto:
        if "A" <= letra <= "Z":
            lugar = ord(letra) - ord("A")
            letra = chr(ord("A") + (lugar + 25) % 26)
        cambiado += letra
    return cambiado
```

```resuelto
def al_espejo(texto):
    cambiado = ""
    for letra in texto:
        if "A" <= letra <= "Z":
            lugar = ord(letra) - ord("A")
            letra = chr(ord("A") + 25 - lugar)
        cambiado += letra
    return cambiado
```

No tiene clave: quien conoce el truco lo lee. Es peor que el de César, que al menos hay que probar. Y como el de clave 13, se deshace repitiéndolo.

### La letra que más sale

En español, en un texto un poco largo, la letra que más aparece suele ser la E. Si en un mensaje cifrado la que más aparece es la H, lo más probable es que la clave sea 3. Escribe `adivinar_clave`, que la calcula sin probar ninguna. Los mensajes tienen una letra que sale más que las demás.

```problema
clase: Darle la vuelta
casos: adivinar_clave("HVWH HV HO PHQVDMH") = 3; adivinar_clave("AH PNAJ ZA HWO OAEO") = 22; adivinar_clave("TCL CL CJ RPCL BC JYQ BGCX") = 24; adivinar_clave("EL TREN DE LAS SEIS") = 0; adivinar_clave("PWP") = 11
pista: Este código dice en qué lugar está la letra que más sale. ¿Cuántos lugares se ha movido, si antes era una E?
pista: Réstale el lugar de la E. Y si queda negativo, ¿cómo se vuelve a la rueda?
```

```empieza
def adivinar_clave(texto):
    rueda = "ABCDEFGHIJKLMNOPQRSTUVWXYZ"
    mas = max(rueda, key=lambda letra: texto.count(letra))
    return ord(mas) - ord("A")
```

```resuelto
def adivinar_clave(texto):
    rueda = "ABCDEFGHIJKLMNOPQRSTUVWXYZ"
    mas = max(rueda, key=lambda letra: texto.count(letra))
    return (ord(mas) - ord("E")) % 26
```

Es la frecuencia, de la etapa 4. Esto lo explicó Al-Kindi, en Bagdad, hacia el año 850, y acabó con todos los cifrados que cambian siempre una letra por la misma. Con textos cortos falla: hay frases en las que la que más sale es la A.

### Quitar la palabra

Te llega un mensaje cifrado con `vigenere`, y sabes la palabra. Escribe `quitar_vigenere`, que recibe los dos y devuelve lo que decía. La función `vigenere` ya está puesta en el código: puedes usarla o copiarla.

```problema
clase: Darle la vuelta
casos: quitar_vigenere("NCJ QO", "SOL") = "VOY YA"; quitar_vigenere("B OBV UUFV", "BD") = "A LAS TRES"; quitar_vigenere("SOLS", "SOL") = "AAAA"; quitar_vigenere("AFP", "SOL") = "IRE"; quitar_vigenere("HOLA", "A") = "HOLA"
pista: Con César, para descifrar se usa la clave contraria. Aquí hay una clave por letra: ¿qué se le hace a cada una?
pista: Con darle la vuelta al signo de `clave` basta. O, sin tocar la función, con una palabra contraria: cada letra, por la que la completa hasta 26.
```

```empieza
def vigenere(texto, palabra):
    cifrado = ""
    usadas = 0
    for letra in texto:
        if "A" <= letra <= "Z":
            clave = ord(palabra[usadas % len(palabra)]) - ord("A")
            letra = cesar(letra, clave)
            usadas += 1
        cifrado += letra
    return cifrado


def quitar_vigenere(texto, palabra):
    return vigenere(texto, palabra)
```

```resuelto
def vigenere(texto, palabra):
    cifrado = ""
    usadas = 0
    for letra in texto:
        if "A" <= letra <= "Z":
            clave = ord(palabra[usadas % len(palabra)]) - ord("A")
            letra = cesar(letra, clave)
            usadas += 1
        cifrado += letra
    return cifrado


def quitar_vigenere(texto, palabra):
    contraria = ""
    for letra in palabra:
        contraria += chr(ord("A") + (ord("A") - ord(letra)) % 26)
    return vigenere(texto, contraria)
```

La contraria de «SOL» es «IMP»: S e I suman 26, y también O y M, y L y P. Cifrar con una y después con la otra da una vuelta entera. Si la palabra fuera tan larga como el mensaje, salida al azar y usada una sola vez, no habría manera de romperlo: cualquier texto de esa longitud sería igual de posible. Lo demostró Claude Shannon, y no hay ningún otro del que se sepa algo así.

### Las mismas letras, en otro sitio

Hasta ahora se cambiaban las letras. También se pueden dejar como están y **moverlas**. El mensaje se escribe en filas y se lee por columnas. Con 4 columnas, «NOS VEMOS HOY» son estas filas:

| | | | |
|---|---|---|---|
| N | O | S | |
| V | E | M | O |
| S | | H | O |
| Y | | | |

Leído de arriba abajo, y sin perder los espacios, da «NVSYOE SMH OO». Escribe `por_columnas`, que recibe el mensaje y cuántas columnas hay.

```problema
clase: Combinarlo
casos: por_columnas("NOS VEMOS HOY", 4) = "NVSYOE SMH OO"; por_columnas("ABCDEF", 3) = "ADBECF"; por_columnas("ABCDEFG", 3) = "ADGBECF"; por_columnas("HOLA", 1) = "HOLA"; por_columnas("HOLA", 9) = "HOLA"
pista: En la primera columna están las letras 0, 4, 8 y 12. ¿De cuánto en cuánto van? ¿Y en la segunda?
pista: Este código recorre las filas. Hacen falta dos bucles: uno por cada columna, y dentro, `range(columna, len(texto), ancho)`.
```

```empieza
def por_columnas(texto, ancho):
    movido = ""
    for fila in range(0, len(texto), ancho):
        movido += texto[fila : fila + ancho]
    return movido
```

```resuelto
def por_columnas(texto, ancho):
    movido = ""
    for columna in range(ancho):
        for i in range(columna, len(texto), ancho):
            movido += texto[i]
    return movido
```

Aquí contar letras no ayuda: siguen saliendo las mismas. Los cifrados de hoy hacen las dos cosas, cambiar y mover, muchas veces seguidas. El que protege tu wifi las repite diez veces o más.

### La vuelta, con un `if`

Quien escribió esta versión no quiso usar un resto. Si se pasa de la Z, resta 26. En los tres casos de abajo acierta.

```rompe
casos: cesar("VOY YA", 3) = 'YRB BD'; cesar("ZUMO", 5) = 'EZRT'; cesar("HOLA", 25) = 'GNKZ'
rompe: "A", -1
vale: isinstance(texto, str) and isinstance(clave, int) | Hacen falta un texto y un número entero.
pista: Las claves de los tres casos van del 1 al 25. ¿Qué otras se pueden poner?
pista: Con una clave que dé dos vueltas, ¿basta con restar 26 una vez? ¿Y si la clave es para descifrar?
```

```rota
def cesar(texto, clave):
    cifrado = ""
    for letra in texto:
        if "A" <= letra <= "Z":
            lugar = ord(letra) - ord("A") + clave
            if lugar > 25:
                lugar -= 26
            letra = chr(ord("A") + lugar)
        cifrado += letra
    return cifrado
```

Da una vuelta como mucho, y solo hacia delante. Con −1, la A se convierte en `@`, que es lo que hay antes de la A. Con 60 tampoco vuelve.

Un `if` arregla **un** caso, el que tenías en la cabeza. El resto vale para todos: cuántas vueltas, y hacia qué lado. Cuando pongas un «si se pasa, resta», piensa si se puede pasar dos veces.
