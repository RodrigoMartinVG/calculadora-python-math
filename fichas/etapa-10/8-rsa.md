# RSA
acompañan: cifrar, descifrar
funcion: crear_claves
entradas: p = 3, q = 11
resumen: Crea dos claves: una que cierra y se le da a todo el mundo, y otra que abre y no se le da a nadie.
aprendes: a hacer público un método entero, y guardar un solo número.

## A mano

Hasta ahora, quien sabía cerrar sabía abrir. Con César, si sabes que se suma 3, sabes que hay que restar 3. Por eso había que ponerse de acuerdo antes, y a solas.

Imagina otra cosa: **un candado abierto**. Fabricas miles y los repartes por la calle. Cualquiera mete su mensaje en una caja, cierra el candado y te la manda. Ni siquiera quien la ha cerrado puede volver a abrirla. La llave solo la tienes tú.

Este es el candado: **(33, 3)**. Quiere decir «en un reloj de 33 horas, eleva a 3». Alguien quiere mandarte el 4:

- 4³ son 64. En un reloj de 33 horas, **31**. Eso es lo que viaja, y lo ve todo el mundo.

Tu llave es **(33, 7)**: en el mismo reloj, eleva a 7. Con un atajo se hace de cabeza. Al 31 le faltan 2 para dar la vuelta, así que es lo mismo que −2:

- (−2)⁷ son −128. Sumando 33 cuatro veces, **4**. Ha vuelto.

¿Y de dónde sale el 7? De que 33 es **3 × 11**. Se quita 1 a cada uno y se multiplican: 2 × 10 son 20. En este reloj, multiplicar 20 veces por el mismo número te devuelve al 1, como si no hubieras multiplicado. Elevar a 3 y después a 7 es elevar a **21: una vuelta, y uno más**. Te quedas con lo que había.

**Ahora tú.** Cierra el 2 con el candado. Después ábrelo con la llave: 8² es 31, que vuelve a ser −2. Y piensa en esto: quien ha visto pasar el 31 sabe que el candado es (33, 3). ¿Qué tendría que averiguar para fabricarse tu llave?

```respuesta
2³ son **8**. Para abrirlo, 8⁷ es 8² × 8² × 8² × 8, o sea, (−2)³ × 8 = −64. Sumando 33 dos veces, **2**.

Para fabricar tu llave hay que averiguar que 33 es **3 × 11**. Con 33 se ve enseguida. Con un número de seiscientas cifras no sabe hacerlo nadie.
```

```datos
4**3 = 64
64 % 33 = 31
(-128) % 33 == 4 = True
(3 - 1) * (11 - 1) = 20
all(pow(x, 21, 33) == x for x in range(33)) == True = True
2**3 % 33 == 8 = True
8**2 % 33 == 31 = True
-64 % 33 == pow(8, 7, 33) == 2 = True
```

## Predecir

El candado se llama **clave pública**, y la llave, **clave privada**. Para crearlas hacen falta dos primos, y dos cuentas que ya conoces: ver si dos números comparten un divisor, y encontrar un inverso.

```partes
4-5: El reloj, y cuánto mide su vuelta
6-8: Un número para cerrar que se pueda deshacer
9: El que lo deshace: su inverso
```

```predecir
pregunta: Con los primos 5 y 13, ¿cuánto vale `vuelta`?
respuesta: 48
comprobar: ultimo vuelta crear_claves(5, 13)
si 65: Eso son las horas del reloj. Antes de multiplicar hay que quitar 1 a cada primo.
si 18: Se multiplican, no se suman.
pista: Quita 1 a cada uno.
explicacion: 4 × 12. De las 65 horas, son las que no comparten ningún divisor con 65. Es lo que contaste en «¿Cuántas claves hay?», en la ficha del inverso.
```

```predecir
pregunta: Con 7 y 13, `vuelta` vale 72. Para cerrar se empieza probando con el 3. ¿Con qué número se queda?
respuesta: 5
comprobar: ultimo e crear_claves(7, 13)
si 3: 72 se puede dividir entre 3. Lo que se cierre elevando a 3 no se podría abrir.
si 7: El 5 va antes. ¿Comparte algún divisor con 72?
pista: Va de impar en impar, hasta uno que no comparta ningún divisor con 72.
explicacion: 3 y 72 comparten el 3, así que el 3 no tiene inverso. El 5 sí, y vale.
```

```repaso
pregunta: Con los primos {p} y {q} se cierra elevando a 3. ¿A cuánto hay que elevar para abrir?
comprobar: ultimo d crear_claves({p}, {q})
con: 3, 17; 3, 23; 5, 11; 5, 17; 3, 29; 5, 23; 11, 17
pista: Quita 1 a cada primo y multiplica: es la vuelta. Busca una vuelta y uno más, o dos vueltas y uno más, que se pueda dividir entre 3.
explicacion: Ese número por 3 da una o dos vueltas enteras, y sobra 1.
```

## Ejecutar

Son siete líneas. Lo interesante viene después: con las dos claves ya hechas, elige un número en el primer reloj, ciérralo y mira a dónde va. En el segundo se abre. Prueba también a abrirlo con la clave pública.

```frases
4: Multiplica los dos primos. {p} por {q} son {p * q}: es el reloj de las dos claves.
5: Quita 1 a cada primo y multiplica: {p - 1} por {q - 1}, {(p - 1) * (q - 1)}. En ese reloj, elevar a {(p - 1) * (q - 1)} devuelve al 1.
6: Para cerrar, empieza probando con el 3.
7 si vuelta % e == 0: {vuelta} se puede dividir entre {e}. Elevar a {e} no tendría vuelta atrás.
7 si mcd(e, vuelta) != 1: {e} y {vuelta} comparten el {mcd(e, vuelta)}. Elevar a {e} no tendría vuelta atrás.
7: {e} y {vuelta} no comparten ningún divisor. Elevar a {e} se puede deshacer.
8: Prueba con el siguiente impar, el {e + 2}.
9: Busca el que lo deshace: el que por {e} da 1 en un reloj de {vuelta} horas. Es la ficha del inverso.
10: {e} por {d} son {e * d}: {"una vuelta" if e * d // vuelta == 1 else f"{e * d // vuelta} vueltas"} de {vuelta}, y sobra 1.
fin si p == 3 and q == 11: Devuelve {valor}. Son el candado y la llave que has usado a mano.
fin si d == e: Devuelve {valor}. Las dos claves son la misma. Con primos tan pequeños puede pasar: prueba con otros.
fin: Devuelve {valor}. La primera es para todo el mundo. La segunda, solo para ti.
```

```pregunta
10 si len({n, e, d}) == 3: Ya tiene los tres números. ¿Cuál hay que guardar en secreto?
opciones: {sorted([n, e, d])}
respuesta: {d}
comprobar: {luego(10)["d"]}
acierto: Sí, y solo ese. Los otros dos se publican.
fallo si dicha == n: Está en las dos claves, así que se publica. Lo que no hay que decir es de qué dos primos sale.
fallo: Con ese se cierra. Si no lo das, nadie puede mandarte nada.
```

```comparar
mide: cuentas
Crear las claves: {veces[4] + veces[5] + veces[7] + veces[9]}
Romperlas, buscando uno de los primos: {min(p, q) - 1}
```

Pon ahora dos primos de cuatro cifras, como 1009 y 2003, y mira la comparación. Después, 1 000 003 y 1 000 033.

## Entender

**Qué sabe cada uno.** Todo el mundo conoce el reloj, el número que cierra y lo que has recibido. Tú, además, el que abre. Los dos primos y `vuelta` no hacen falta para nada más, y se borran.

**Por qué no se puede abrir.** Para encontrar el 7 hace falta el 20. Para el 20 hay que saber que 33 es 3 × 11. Con 33 lo ve cualquiera. Multiplicar dos primos de trescientas cifras es un momento; con el resultado delante, **nadie sabe separarlos**. Es la ficha de `factorizar`, de la etapa 2, vista desde el otro lado: allí era un límite, y aquí es la cerradura.

**Nadie ha demostrado que no se pueda.** Se busca desde 1977, y nadie ha encontrado una forma rápida. Se sabe que un ordenador cuántico bastante grande podría hacerlo. Todavía no hay ninguno, y ya se están cambiando las cerraduras.

**Por qué vuelven todos.** Míralo en dos relojes a la vez, uno de 3 horas y otro de 11. Como viste en la potencia modular, en el de 3 elevar a 2 da 1, y en el de 11, elevar a 10. El 20 es múltiplo de los dos, así que en ambos da 1, y elevar a 21 deja el número como estaba. ¿Y el 11, que en su reloj es 0? El 0, elevado a lo que sea, sigue siendo 0: tampoco se mueve. Y por el teorema chino, si vuelve en los dos, vuelve en el grande.

**Las letras también son números.** `encode` convierte un texto en **bytes**, que son números del 0 al 255. «HOY» son 72, 79 y 89. Puestos como tres cifras en base 256, son un solo número, el 4 738 905, y ese es el que se cierra:

```datos
72 * 256**2 + 79 * 256 + 89 = 4738905
```

```python
publica, privada = crear_claves(1000003, 1000033)
numero = int.from_bytes("HOY".encode())
cerrado = pow(numero, publica[1], publica[0])
print(numero, "se convierte en", cerrado)
print(cifrar("HOY", publica) == cerrado)
print(descifrar(cerrado, privada))
```

```salida
4738905 se convierte en 647913377002
True
HOY
```

```python-nuevo
`.encode()`: Convierte un texto en bytes. Las letras de siempre ocupan uno. La ñ y las que llevan tilde, dos.
`int.from_bytes()`: Junta los bytes en un solo número, como si fueran cifras en base 256.
`from math import gcd`: Trae solo esa función, y se usa sin `math.` delante.
```

**Al revés, firma.** Si cierras algo con tu llave, se abre con el candado, que lo tiene todo el mundo. Como secreto no sirve de nada. Pero demuestra que lo has cerrado **tú**, porque nadie más podía. Así sabe tu navegador que la web del banco es la del banco.

**De quién es.** Lo publicaron en 1977 Ron Rivest, Adi Shamir y Leonard Adleman, y lleva sus iniciales. Veinte años después se supo que Clifford Cocks lo había encontrado en 1973, trabajando para el espionaje británico. Era secreto, y no se lo pudo contar a nadie.

```lineas
1: Trae `gcd`, el máximo común divisor que viene con Python.
3: Define la función. Recibe los dos primos.
4: Las horas del reloj.
5: Cuánto hay que elevar para dar una vuelta entera.
6: Para cerrar, el más pequeño que puede servir.
7: Repite mientras compartan algún divisor, porque entonces no hay inverso.
8: Prueba con el siguiente impar.
9: El inverso de `e`. Con −1, `pow` lo calcula.
10: Devuelve las dos claves. Cada una es el reloj y a cuánto elevar.
```

## Cambiar

Ya has visto cómo se cierra. Ahora abre. `descifrar` recibe un número cerrado y la clave privada, y devuelve el texto. Las dos últimas líneas ya saben convertir un número en letras. Falta lo importante.

```cambiar
funcion: descifrar
pista: Este código convierte en letras el número tal como llega, todavía cerrado. ¿Qué hay que hacerle antes, y en qué reloj?
casos: descifrar(647913377002, (1000036000099, 200006800013)) = "HOY"; descifrar(819793583908, (1000036000099, 200006800013)) = "SI"; descifrar(756278839494, (1000036000099, 200006800013)) = "AÑO"; descifrar(0, (1000036000099, 200006800013)) = ""
```

```inicio
def descifrar(cifrado, privada):
    n, d = privada
    numero = cifrado
    largo = (numero.bit_length() + 7) // 8
    return numero.to_bytes(largo).decode()
```

```solucion
def descifrar(cifrado, privada):
    n, d = privada
    numero = pow(cifrado, d, n)
    largo = (numero.bit_length() + 7) // 8
    return numero.to_bytes(largo).decode()
```

```python-nuevo
`.bit_length()`: Cuántas cifras tiene un número en binario. Con 8 por byte, sale cuántos bytes ocupa.
`.to_bytes()`: Lo contrario de `from_bytes`: parte el número en bytes. Hay que decirle cuántos.
`.decode()`: Convierte los bytes en texto. Si no son letras, da `UnicodeDecodeError`.
```

Con el código del principio sale `UnicodeDecodeError`: lo que llega cerrado no son letras de nada. Es lo que ve quien escucha.

## Llevar al límite

```limite
crear_claves(1000003, 1000033) = ((1000036000099, 5), (1000036000099, 200006800013)) | Correcto. Tarda lo mismo que con 3 y 11. Romperlas cuesta un millón de pruebas.
crear_claves(9, 11) = ((99, 3), (99, 27)) | Falla. 9 no es primo, y nadie lo ha mirado. Con estas claves, el 2 se cierra y ya no se abre: sale 35.
cifrar("TARTAS", (1000036000099, 5)) = 123450233727 | Falla. Son seis letras y en el reloj caben cinco. El número da la vuelta antes de empezar, y el mensaje se pierde sin avisar.
cifrar("SI", (1000036000099, 5)) == cifrar("SI", (1000036000099, 5)) = True | Falla. Si solo puede ser «SI» o «NO», quien escucha cierra los dos con tu candado y mira cuál es igual.
```

```datos
pow(pow(2, 3, 99), 27, 99) = 35
```

```arreglo
caso: crear_claves(9, 11)
pista: Ya sabes comprobar si un número es primo, aunque tenga trescientas cifras.
idea: Antes de empezar se comprueban los dos, y que no sean el mismo. De paso, se hace como en los programas de verdad: se cierra siempre con el 65 537.
prueba: crear_claves_estandar(9, 11) = ValueError; crear_claves_estandar(11, 11) = ValueError; crear_claves_estandar(3, 11) = ((33, 65537), (33, 3))
cuesta: Comprobar que un número de trescientas cifras es primo es lo que más tarda de todo. Se hace una vez, al crear la clave.
```

```arreglado
crear_claves_estandar
```

```arreglo
caso: cifrar("TARTAS", (1000036000099, 5))
pista: Si no cabe entero, ¿cuántas letras caben? ¿Y qué haces con las demás?
idea: Se parte en trozos que quepan, y cada uno se cierra por separado. Para leerlo, se abren y se juntan.
prueba: descifrar_por_trozos(cifrar_por_trozos("TARTAS", (1000036000099, 5)), (1000036000099, 200006800013)) = "TARTAS"; len(cifrar_por_trozos("HOY A LAS SEIS", (1000036000099, 5))) = 5
cuesta: Un número por cada tres letras. Con mensajes largos es lentísimo, y por eso en la práctica se hace de otra manera.
```

```arreglado
cifrar_por_trozos, descifrar_por_trozos
```

```python-nuevo
`bytes()`: Con una lista de números del 0 al 255, esos bytes. Aquí la lista tiene uno solo.
`b""`: Ningún byte. Se le van sumando otros, como a un texto.
`secrets.randbelow()`: Un número al azar que nadie puede adivinar, del 0 hasta uno menos que el que le das.
```

```arreglo
caso: cifrar("SI", (1000036000099, 5)) == cifrar("SI", (1000036000099, 5))
pista: Hay que conseguir que «SI» no sea siempre el mismo número. ¿Qué podrías ponerle delante, que el otro sepa quitar?
idea: Un byte al azar delante de cada trozo. Quien abre lo tira. Es el mismo arreglo de antes: por eso cada trozo es de tres letras. Con el byte delante, cuatro no cabrían siempre.
prueba: cifrar_por_trozos("HOY A LAS SEIS", (1000036000099, 5)) == cifrar_por_trozos("HOY A LAS SEIS", (1000036000099, 5)) = False; descifrar_por_trozos(cifrar_por_trozos("SI", (1000036000099, 5)), (1000036000099, 200006800013)) = "SI"
cuesta: Con un solo byte hay 255 maneras de cerrar «SI», y se pueden probar todas. En una clave de verdad caben veinte bytes al azar, y ya no.
```

```arreglado
cifrar_por_trozos, descifrar_por_trozos
```

**Ya sabes** mandar un secreto por un canal que todos escuchan, a alguien con quien no has hablado nunca, si estás seguro de que el candado es suyo. Si alguien lo ha cambiado por el de otra persona, la carta la leerá esa persona.

**Hoy** se usa sobre todo para firmar: las webs, los programas que se actualizan solos, el DNI electrónico. Para acordar claves, los navegadores prefieren desde 2018 lo que hiciste en `acordar`, en la potencia modular, con curvas en lugar de relojes.

## Variantes

La primera busca la llave de la manera más directa, y enseña por qué hacía falta Euclides. La segunda es la que usan los programas de verdad.

### Buscar la llave una por una

Prueba con 1, con 2, con 3… hasta que una deshaga lo que hace `e`.

```variante
funcion: crear_claves_probando
tipo: Punto de partida
mide: búsquedas = 9; búsquedas = 11
datos: 3, 11; 5, 17; 101, 113
iguales: p != q and es_primo(p) and es_primo(q)
```

```predecir
pregunta: Con 5 y 11, `vuelta` es 40 y se cierra elevando a 3. ¿Cuántas veces suma 1 a `d` antes de encontrar la llave?
respuesta: 26
comprobar: veces 11 crear_claves_probando(5, 11)
si 27: 27 es la llave. Ha empezado en el 1.
pista: La llave por 3 tiene que ser una vuelta y uno más, o dos vueltas y uno más. 41 no se puede dividir entre 3.
explicacion: 81 entre 3 son 27, y de 1 a 27 hay 26 pasos. Con primos de cuatro cifras, como 1009 y 2003, son más de un millón y medio.
```

El que crea la clave y el que la quiere romper estarían igual de atascados. Lo que inclina la balanza es el inverso: **a quien conoce los primos le cuesta un instante, y a quien no, todo**.

```datos
crear_claves(1009, 2003)[1][1] > 1500000 = True
```

### Como en los programas de verdad

Cambia tres cosas. Comprueba los primos, cierra siempre con el mismo número y usa una vuelta más corta: el mínimo común múltiplo de `p - 1` y `q - 1`, en lugar de su producto.

```variante
funcion: crear_claves_estandar
tipo: Para casos difíciles
mide: líneas ejecutadas = todas; líneas ejecutadas = todas
datos: 3, 11; 7, 13; 1000003, 1000033
iguales: p != q and es_primo(p) and es_primo(q)
compara: pow(pow(2, *una[0][::-1]), *una[1][::-1]) == pow(pow(2, *otra[0][::-1]), *otra[1][::-1])
```

```predecir
pregunta: Con 3 y 11, la vuelta corta es 10, el mínimo común múltiplo de 2 y 10. Elevar a 65 537 es entonces como elevar a 7. ¿Cuál es la llave?
respuesta: 3
comprobar: ultimo d crear_claves_estandar(3, 11)
si 7: 7 por 7 son 49, y sobran 9. Tiene que sobrar 1.
pista: El que por 7 da una vuelta de 10, o dos, y sobra 1.
explicacion: 7 × 3 son 21. La vuelta corta también devuelve a todos a su sitio, así que un mismo candado tiene más de una llave.
```

```python-nuevo
`math.lcm()`: El mínimo común múltiplo. Es la pareja de `math.gcd`.
```

65 537 es 2¹⁶ + 1. En binario tiene solo dos unos, y bastan 17 multiplicaciones: las 19 de [Potencia modular](/fichas/potencia-modular), menos la primera, que es por 1, y el último cuadrado, que no se usa. Con un exponente más pequeño serían menos, pero es peligroso. `cifrar("A")` con el 5 da 1 160 290 625, que es 65⁵. Es tan pequeño que **no llega a dar la vuelta al reloj**, y se abre sin llave, con una raíz quinta.

```datos
2**16 + 1 = 65537
65**5 = 1160290625
```

### Cuál usar

| Si… | Usa |
|---|---|
| Quieres entender de dónde sale cada número | `crear_claves` |
| No sabes si los dos números son primos | `crear_claves_estandar` |
| Quieres ver por qué hace falta el inverso | `crear_claves_probando`, con primos pequeños |
| El mensaje es largo, o se puede adivinar | `cifrar_por_trozos`, el arreglo de «Llevar al límite» |
| Es un secreto de verdad | Ninguna de estas. Es lo que sigue, «En la práctica» |

## En la práctica

SymPy trae RSA para estudiarlo, y su documentación avisa de que no es para usarlo. Para lo que se usa, en Python se instala `cryptography`. Y en muchos casos no hace falta RSA: basta con dos piezas que ya vienen con Python.

### Lo que se usa

```python
from sympy import isprime
from sympy.crypto.crypto import decipher_rsa, encipher_rsa, rsa_private_key, rsa_public_key

print(isprime(1000003), isprime(1000033))
publica = rsa_public_key(1000003, 1000033, 65537)
privada = rsa_private_key(1000003, 1000033, 65537)
cerrado = encipher_rsa(4738905, publica)
print(publica, privada)
decipher_rsa(cerrado, privada)
```

```salida
True True
(1000036000099, 65537) (1000036000099, 983264276609)
4738905
```

```python-nuevo
`from sympy.crypto.crypto import decipher_rsa, encipher_rsa, rsa_private_key, rsa_public_key`: Crear las dos claves, cerrar y abrir. Trabajan con números, no con letras.
```

La otra pieza es una **huella**: un resumen de 32 bytes de cualquier texto, corto o largo. Si cambia una letra, cambia entera, y no se puede ir al revés:

```python
import hashlib

print(hashlib.sha256("Quedamos a las 6".encode()).hexdigest()[:16])
print(hashlib.sha256("Quedamos a las 7".encode()).hexdigest()[:16])
```

```salida
d5b922e8b3b6cccc
b06581137626c8dc
```

```python-nuevo
`import hashlib`: Huellas de textos y de archivos.
`hashlib.sha256()`: La más usada. Recibe bytes.
`.hexdigest()`: La huella escrita con 64 cifras del 0 a la f. Aquí se ven las 16 primeras.
```

Cuando se firma un contrato de cien páginas, lo que se cierra con la llave es su huella.

### Qué hace distinto

- **Dos primos de 300 cifras**, sacados de `secrets` y comprobados con la prueba de la ficha anterior.
- **Relleno al azar.** Delante del mensaje van decenas de bytes al azar, mezclados con él de una manera que está escrita en una norma.
- **RSA no cierra el mensaje.** Se inventa una clave para esa vez, se cierra **la clave** con RSA, y el mensaje va con un cifrado de los de una sola clave, miles de veces más rápido.
- **Los primos no se borran.** Se guardan con la llave, porque con ellos se abre antes.

### Cuánto se gana

Es lo último de la lista. En lugar de elevar en el reloj grande se eleva en los dos pequeños, y se junta con el teorema chino.

```ventaja
pregunta: Con primos de 300 cifras, ¿cuántas veces más rápido se abre usándolos por separado?
una: pow(cerrado, d, p * q)
otra: crt([p, q], [pow(cerrado, d % (p - 1), p), pow(cerrado, d % (q - 1), q)])[0]
crece: cifras
con: 20, 100, 300
hasta: 300
importa: from sympy import nextprime; from sympy.ntheory.modular import crt
prepara: p = nextprime(10**n); q = nextprime(3 * 10**n); d = pow(65537, -1, (p - 1) * (q - 1)); cerrado = pow(2026, 65537, p * q)
da: 0.1 a 5
explicacion: Con números pequeños se pierde tiempo en juntar. Con los grandes, algo más de tres veces. Un reloj con la mitad de cifras cuesta la cuarta parte por multiplicación, y hay la mitad de multiplicaciones: ocho veces menos, pero hay que hacerlo dos veces.
```

### Qué límites quita

```destinos
crear_claves(9, 11) = ((99, 3), (99, 27)) → isprime(9) = False | Desaparece | En un programa de verdad los primos no los eliges tú. Los busca él, y comprueba los dos.
cifrar("TARTAS", (1000036000099, 5)) = 123450233727 → len(secrets.token_bytes(32)) = 32 | Desaparece | Con RSA solo se cierra una clave recién inventada. Siempre mide 32 bytes, y siempre cabe.
cifrar("SI", (1000036000099, 5)) == cifrar("SI", (1000036000099, 5)) = True → secrets.token_bytes(32) == secrets.token_bytes(32) = False | Desaparece | Como esa clave es nueva cada vez, el mismo mensaje no se ve igual dos veces.
```

### Una costumbre: no inventar tu propio cifrado

En esta ficha has visto cuatro maneras de que RSA falle sin que ninguna cuenta esté mal: un número que no es primo, un mensaje que no cabe, uno que se adivina y uno demasiado pequeño. Las cuatro **dan un resultado que parece bueno**. Y hay decenas más, que se han encontrado en casi cincuenta años.

Por eso, para algo de verdad, se usan piezas revisadas por mucha gente, y se usan enteras. Si lo que quieres es saber que nadie ha cambiado un mensaje, Python ya trae la pieza:

```python
import hashlib
import hmac
import secrets

clave = secrets.token_bytes(32)


def sellar(texto):
    return hmac.new(clave, texto.encode(), hashlib.sha256).hexdigest()


sello = sellar("Pagar 100 a Ana")
print(hmac.compare_digest(sello, sellar("Pagar 100 a Ana")))
print(hmac.compare_digest(sello, sellar("Pagar 900 a Ana")))
```

```salida
True
False
```

```python-nuevo
`import hmac`: Sellos: una huella que solo puede hacer quien tiene la clave.
`hmac.new()`: Recibe la clave, los bytes y qué huella usar.
`hmac.compare_digest()`: Compara dos sellos tardando siempre lo mismo. Con `==`, por lo que tarda se puede ir adivinando cuántas letras coinciden.
`secrets.token_bytes()`: Bytes al azar, para una clave.
```

¿Se te habría ocurrido lo del tiempo? A casi nadie. Esa es la razón.

### Cuándo escribir la tuya

Para entenderla, siempre. Para proteger algo, nunca. Y saber cómo funciona sirve justo para eso: para elegir bien la pieza y no usarla al revés.

## Resolver

Cuatro problemas, y en tres vas a estar en el otro lado: el de quien quiere abrir sin llave. No hacen falta para seguir.

### ¿Quién ha firmado?

Firmar un número es cerrarlo con la llave privada. Te llega uno con su firma, y tienes el candado de varias personas en un diccionario. Escribe `quien_firma`, que dice quién ha sido. Si no ha sido nadie de la lista, `None`. Con `.items()` se recorren a la vez los nombres y los candados.

```problema
clase: Usarlo
casos: quien_firma(4, 16, {"Ana": (33, 3), "Leo": (55, 3), "Sol": (91, 5)}) = "Ana"; quien_firma(2, 18, {"Ana": (33, 3), "Leo": (55, 3), "Sol": (91, 5)}) = "Leo"; quien_firma(30, 88, {"Ana": (33, 3), "Leo": (55, 3), "Sol": (91, 5)}) = "Sol"; quien_firma(4, 17, {"Ana": (33, 3), "Leo": (55, 3), "Sol": (91, 5)}) = None; quien_firma(4, 16, {}) = None
pista: Este código cierra el número con el candado de cada persona, y lo compara con la firma. Pero la firma no se hizo con el candado.
pista: Lo que cierra la llave lo abre el candado. ¿Qué tiene que salir al abrir la firma?
```

```empieza
def quien_firma(numero, firma, candados):
    for nombre, (n, e) in candados.items():
        if pow(numero, e, n) == firma:
            return nombre
    return None
```

```resuelto
def quien_firma(numero, firma, candados):
    for nombre, (n, e) in candados.items():
        if pow(firma, e, n) == numero:
            return nombre
    return None
```

```python-nuevo
`.items()`: Las parejas de un diccionario: cada clave con su valor.
```

Con relojes tan pequeños, alguna firma puede valer para dos personas por casualidad. Con seiscientas cifras, no.

### Letra a letra

Alguien ha cifrado un mensaje letra por letra: cada una, un número. Usa RSA y la clave es buena, así que cree que está a salvo. Escribe `leer_letras`, que recibe los números y la clave **pública**, y devuelve el texto.

```problema
clase: Darle la vuelta
casos: leer_letras([1317, 274, 1317], (3233, 7)) = "ANA"; leer_letras([1087, 913, 83, 1317], (3233, 7)) = "HOLA"; leer_letras([3004, 1317, 993, 1317, 274, 1317], (3233, 7)) = "MAÑANA"; leer_letras([], (3233, 7)) = ""
pista: No puedes abrir, pero puedes cerrar todo lo que quieras. ¿Cuántas letras distintas hay?
pista: Cierra todos los códigos del 0 al 255, y apunta en un diccionario en qué número se convierte cada uno. Después, busca.
```

```empieza
def leer_letras(cifradas, publica):
    n, e = publica
    texto = ""
    for cifrada in cifradas:
        texto += chr(pow(cifrada, e, n))
    return texto
```

```resuelto
def leer_letras(cifradas, publica):
    n, e = publica
    cual = {}
    for codigo in range(256):
        cual[pow(codigo, e, n)] = chr(codigo)
    texto = ""
    for cifrada in cifradas:
        texto += cual[cifrada]
    return texto
```

Con una clave de seiscientas cifras funcionaría igual de rápido. El candado es bueno; lo que falla es **cómo se usa**. Es otra vez el César: si la misma letra da siempre lo mismo, se acaba leyendo.

### Primos demasiado parecidos

Para ir deprisa, alguien buscó un primo enorme y después cogió otro que estaba cerca. Escribe `primos_parecidos`, que recibe el producto y devuelve los dos.

Este código busca desde la raíz hacia abajo, de uno en uno. Con primos pegados va bien. Con el último caso da un millón de vueltas, y la página lo detiene. Con primos de trescientas cifras no terminaría nunca.

Hay algo mejor. Llama **centro** al punto que está a medio camino de los dos, y **lado** a lo que hay de ahí a cada uno. El producto es (centro − lado) × (centro + lado), que es centro² − lado². Así que centro² menos el producto tiene que ser **un cuadrado**. Se busca el centro, empezando por la raíz.

```problema
clase: Darle la vuelta
casos: primos_parecidos(143) = (11, 13); primos_parecidos(5959) = (59, 101); primos_parecidos(100160063) = (10007, 10009); primos_parecidos(1000036000099) = (1000003, 1000033); primos_parecidos(1002000008014000007) = (1000000007, 1002000001)
pista: El centro no puede ser menor que la raíz, así que empieza ahí y ve hacia arriba. ¿Qué número tiene que ser un cuadrado para parar?
pista: `centro**2 - n`. Y `x` es un cuadrado si `raiz(x) ** 2 == x`. Mientras no lo sea, avanza el centro en 1. Su raíz es el lado.
```

```empieza
def primos_parecidos(n):
    d = raiz(n)
    while n % d != 0:
        d -= 1
    return d, n // d
```

```resuelto
def primos_parecidos(n):
    centro = raiz(n)
    while raiz(centro**2 - n) ** 2 != centro**2 - n:
        centro += 1
    lado = raiz(centro**2 - n)
    return centro - lado, centro + lado
```

La clave que llevamos usando toda la ficha, la de 1 000 003 y 1 000 033, **cae a la primera**. Por eso los programas de verdad comprueban que los dos primos estén lejos.

### Un primo repetido

Dos personas crearon su clave con un programa que elegía mal al azar, y les tocó un primo en común. Escribe `abrir_con_otra`, que recibe la clave pública de una, la de la otra y un número cerrado para la primera. Lo devuelve abierto. Si las dos claves no comparten ningún primo, `None`.

```problema
clase: Combinarlo
casos: abrir_con_otra((10403, 7), (11021, 5), 295) = 42; abrir_con_otra((11021, 5), (10403, 7), 9515) = 2026; abrir_con_otra((10403, 7), (8633, 5), 295) = None; abrir_con_otra((1000036000099, 5), (999985999949, 5), 647913377002) = 4738905
pista: Separar un producto en dos primos es imposible. Encontrar lo que tienen en común dos productos es de la primera etapa.
pista: `mcd` de los dos relojes da el primo repetido, y dividiendo sale el otro. Con los dos, haz lo mismo que `crear_claves` para encontrar la llave.
```

```empieza
def abrir_con_otra(publica, otra, cerrado):
    n, e = publica
    p = mcd(n, otra[0])
    return pow(cerrado, e, n)
```

```resuelto
def abrir_con_otra(publica, otra, cerrado):
    n, e = publica
    p = mcd(n, otra[0])
    if p == 1:
        return None
    q = n // p
    d = pow(e, -1, (p - 1) * (q - 1))
    return pow(cerrado, d, n)
```

Pasó de verdad. En 2012 se juntaron millones de claves públicas de internet, y se buscó qué compartían unas con otras. Unas dos de cada mil se abrieron así. Casi todas venían de aparatos recién encendidos, como un _router_, que todavía no habían tenido tiempo de juntar azar.

### Más corta, y sin importar nada

Quien escribió esta versión quería ahorrarse el `gcd`. Busca un `e` que no divida a `vuelta`. En los tres casos de abajo acierta.

```rompe
casos: crear_claves(3, 11) = ((33, 3), (33, 7)); crear_claves(7, 13) = ((91, 5), (91, 29)); crear_claves(61, 53) = ((3233, 7), (3233, 1783))
rompe: 11, 43
vale: p != q and es_primo(p) and es_primo(q) | Tienen que ser dos primos distintos.
pista: ¿Cuándo comparten dos números un divisor sin que uno divida al otro? Con el 3, el 5 y el 7 no puede pasar, porque son primos. ¿Cuál es el primer impar que no lo es?
pista: Hay que llegar al 9. Hace falta que `vuelta` se pueda dividir entre 3, entre 5 y entre 7, pero no entre 9. Busca un primo que sea un múltiplo de 7, más 1.
```

```rota
def crear_claves(p, q):
    n = p * q
    vuelta = (p - 1) * (q - 1)
    e = 3
    while vuelta % e == 0:
        e += 2
    d = pow(e, -1, vuelta)
    return (n, e), (n, d)
```

Con 11 y 43, `vuelta` es 420. Se puede dividir entre 3, entre 5 y entre 7. Entre 9, no, pero comparten el 3, y el 9 no tiene inverso: `ValueError`. Hay que seguir hasta el 11.

Entre los primos impares de menos de cien, le pasa a doce parejas de 276. **«No lo divide» y «no comparten nada» se parecen tanto que se confunden**, y solo se nota con los números que no son primos.
