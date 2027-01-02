# Evaluar expresiones
funcion: calcular
con: operar
entradas: texto = "2 + 3 * ( 7 - 4 )"
columnas: trozo, numeros, signos
resumen: Calcula lo que vale una cuenta escrita en un texto, con sus paréntesis y en el orden correcto.
aprendes: a dejar una cosa a medias hasta que lo siguiente diga si se puede hacer.
siguiente: Al terminar, queda un número, y de la cuenta no queda nada. Con una letra dentro no se podría terminar. En la próxima, en lugar de calcularla, se guarda entera.

## A mano

Escribes `2 + 3 × 4` en una calculadora de las baratas, y da 20. En el teléfono da 14. La barata hace cada cuenta en cuanto puede: 2 + 3 son 5, y 5 × 4 son 20. El teléfono sabe que la multiplicación va antes. Pero también lee de izquierda a derecha. **Cuando llega al 3, ¿cómo sabe que no tiene que sumar todavía?** No lo sabe. Espera a ver qué viene.

Hazlo tú con `2 + 3 * ( 7 - 4 )`. Tapa la cuenta con una hoja y ve descubriéndola de trozo en trozo. Los números van a un montón de papeles, y los signos, a otro:

1. Sale el `2`: al montón de los números. Sale el `+`: al de los signos, porque falta con quién sumar.
2. Sale el `3`. ¿Se suma ya? Depende de lo que venga. Sale un `*`, que es más fuerte: el 3 es suyo. La suma se queda esperando, y el `*` va encima.
3. Sale un `(`. Lo que viene se hace aparte. Se pone encima de los signos, como una tapa: lo que hay debajo no se toca.
4. El `7`, el `-` y el `4`, cada uno a su montón.
5. Sale un `)`. Lo de dentro ha terminado. Coges los dos números de arriba, 7 y 4, y el signo de arriba. Dan 3, y ese papel vuelve a los números. Fuera la tapa.
6. No queda nada por leer. Se hace lo que esperaba, de arriba abajo: 3 * 3 son 9, y 2 + 9 son **11**.

Nunca has vuelto atrás ni has mirado más allá del trozo que acababa de salir.

**Ahora tú.** Haz lo mismo con `20 - 6 * 2 - 1`. Cuando sale el segundo `-`, ¿qué se puede hacer ya?

```respuesta
Cuando sale el segundo `-` se puede hacer **todo lo que esperaba**: 6 * 2 son 12, y 20 - 12 son 8. El primer `-` no es más débil que el segundo, así que tampoco tiene que esperar: va antes el de la izquierda. Después sale el 1, y 8 - 1 son **7**.
```

```datos
calcular("2 + 3 * ( 7 - 4 )") = 11
calcular("2 + 3 * 4") = 14
calcular("20 - 6 * 2 - 1") == 7 = True
```

## Predecir

Los dos montones son dos listas: `append` pone un papel encima, y `pop` quita el de arriba. Lo fuerte que es cada signo es un número. El `(` tiene el más bajo para que nadie lo opere.

El programa pone un paréntesis delante y otro detrás de la cuenta. Así, al llegar al último, se termina lo que quede sin escribir un caso aparte.

```partes
1-8: Hacer una cuenta, cuando el signo es un texto
11: Lo fuerte que es cada signo
12: Los dos montones, vacíos
13: Leer la cuenta de trozo en trozo
14-15: Un número, a su montón
16-17: Una tapa, encima de los signos
19-21: Antes de dejar un signo, hacer lo que ya no tiene que esperar
22-23: Si se cierra, quitar la tapa
24-25: Si no, el signo nuevo espera su turno
26: El papel que queda
```

```predecir
pregunta: ¿Qué da `calcular("20 - 6 - 4")`?
respuesta: 10
comprobar: da calcular("20 - 6 - 4")
si 18: Has hecho antes la segunda: 20 - ( 6 - 4 ). ¿Qué hace la línea 19 cuando llega un signo igual de fuerte que el que espera?
pista: Cuando llega el segundo `-`, arriba hay otro `-`. ¿Es `2 >= 2`?
explicacion: Sí lo es, así que 20 - 6 se hace en ese momento. Dos signos igual de fuertes van de izquierda a derecha, y de eso se encarga el `=` de `>=`.
```

```predecir
pregunta: ¿Cuántas veces se ejecuta la línea 21 con `( 1 + 2 ) * ( 3 + 4 )`?
respuesta: 3
comprobar: veces 21 calcular("( 1 + 2 ) * ( 3 + 4 )")
si 2: Esas son las sumas. Después queda algo más por hacer.
si 7: Un paréntesis no se opera. Solo dice hasta dónde llega lo de dentro.
si 5: Cuenta solo los signos que unen dos números.
pista: ¿Qué quita y qué pone la línea 21?
explicacion: Una por cada signo que une dos números. Cada vez salen dos papeles y vuelve uno. Con cuatro números y tres operaciones, queda uno: el resultado.
```

```repaso
pregunta: En la última operación que hace `calcular({texto})`, ¿cuál es el número de la izquierda?
comprobar: ultimo a calcular({texto})
con: "2 + 3 * 4"; "20 - 6 - 4"; "( 2 + 3 ) * 4"; "3 * ( 4 + 5 ) + 1"; "8 / 2 / 2"; "10 - 2 * ( 7 - 4 )"; "2 * 3 + 4 * 5"
pista: Busca primero qué operación es la última. Es la menos fuerte de las que están fuera de los paréntesis. Si hay dos iguales, la de más a la derecha.
explicacion: La última operación parte la cuenta en dos mitades. El número de la izquierda es lo que vale toda la primera mitad, que ya está hecha.
```

## Ejecutar

Arriba, la cuenta, con una marca en el trozo que toca. Debajo, los dos montones. Antes de dejar un signo, el programa mira el que espera arriba.

```frases
11: Apunta lo fuerte que es cada signo.
12: Empieza con los dos montones vacíos.
13 si veces[13] > len(texto.split()) + 2: No quedan trozos.
13: Coge el trozo que viene: `{("( " + texto + " )").split()[veces[13] - 1]}`.
14 si trozo not in fuerza: `{trozo}` no es un signo: tiene que ser un número.
14: `{trozo}` es un signo.
15: Pone el {trozo} en el montón de los números.
16 si trozo == "(": Se abre un paréntesis.
16: No se abre nada.
17: Pone la tapa encima de los signos. Lo de debajo espera.
19 si signos[-1] == "(": Arriba hay una tapa. De ahí no se pasa.
19 si trozo == ")": Lo de dentro ha terminado. El `{signos[-1]}` que esperaba ya se puede hacer.
19 si fuerza[signos[-1]] == fuerza[trozo]: Arriba espera un `{signos[-1]}`, igual de fuerte que `{trozo}`. Va primero el que llegó antes.
19 si fuerza[signos[-1]] > fuerza[trozo]: Arriba espera un `{signos[-1]}`, más fuerte que `{trozo}`. Ya se puede hacer.
19: Arriba espera un `{signos[-1]}`, más débil que `{trozo}`. Tiene que seguir esperando.
20: Coge los dos números de arriba. El primero que sale es el de la derecha.
21: Hace {f"{a:g}"} {signos[-1]} {f"{b:g}"}, y deja el resultado en el montón.
22 si trozo == ")": Ya no queda nada por hacer dentro.
22: `{trozo}` no cierra nada.
23: Quita la tapa.
25: Deja el `{trozo}` encima de los signos. Le falta su segundo número.
26: En el montón queda un solo número.
fin si " " not in texto: Devuelve {valor}. No había ningún signo que hacer.
fin: Devuelve {valor}. Ha leído la cuenta una vez, y cada signo ha esperado solo lo necesario.
```

```pregunta
19 si signos[-1] != "(" and trozo != ")": Arriba espera un `{signos[-1]}`, y llega un `{trozo}`. ¿Qué se hace con el que espera?
opciones: {["Se opera ya", "Sigue esperando"]}
respuesta: {"Se opera ya" if fuerza[signos[-1]] >= fuerza[trozo] else "Sigue esperando"}
comprobar: {"Se opera ya" if linea == 20 else "Sigue esperando"}
acierto si fuerza[signos[-1]] >= fuerza[trozo]: Sí. Lo que venga después ya no puede quitarle el número.
acierto: Sí. El número de arriba es para el `{trozo}`, que es más fuerte.
fallo si dicha == "Se opera ya": Le quitarías el número al `{trozo}`, que es más fuerte y va antes.
fallo si fuerza[signos[-1]] == fuerza[trozo]: Son igual de fuertes, y va antes el que llegó antes. Si esperase, se haría primero lo de la derecha.
fallo: El `{signos[-1]}` es más fuerte que el `{trozo}`. Ya tiene sus dos números, y nadie se los va a quitar.
```

Toca el primer signo hasta que sea un `*`. ¿Cuándo se hace ahora la primera operación?

## Entender

**Por qué espera.** Un número puede ser de dos signos: el que tiene a su izquierda y el que tiene a su derecha. Cuando se lee el número, el de la derecha no ha llegado. Basta con esperar a ese. Si no es más fuerte, el número es del que ya estaba.

**Por qué basta con mirar el de arriba.** Entre los que esperan encima de la última tapa, cada uno es más fuerte que el de debajo: si no, el de debajo ya se habría hecho. Así que el de arriba es siempre el que va primero. Cuando ese no se puede hacer, los demás tampoco.

**Por qué un paréntesis es una tapa.** Tiene fuerza 0, y la línea 19 no lo saca nunca. Para el `while`, lo que hay debajo no existe. Solo lo quita su pareja.

**Cada papel entra una vez y sale una vez.** Hay un `while` dentro de un `for`, pero no puede sacar más papeles de los que han entrado. Con una cuenta el doble de larga, se tarda el doble.

A este método se le llama *patio de maniobras*, como el de los trenes: los vagones que no pueden salir esperan en una vía aparte, y el último que entró sale el primero. Lo publicó en 1961 Edsger Dijkstra, el mismo de los caminos más cortos.

```lineas
1: Recibe dos números y, en medio, el signo como texto.
2: ¿Es una suma?
3: La hace, y termina.
4: ¿Es una resta?
5: La hace, y termina.
6: ¿Es una multiplicación?
7: La hace, y termina.
8: Solo queda la división.
10: Define la función. Recibe la cuenta en un texto.
11: Un diccionario: para cada signo, lo fuerte que es. Las sumas y las restas, igual; las otras dos, más.
12: Dos listas vacías. El final de cada una es la parte de arriba del montón.
13: Pone un paréntesis a cada lado, y parte el texto por los espacios.
14: Si no está en el diccionario, no es un signo.
15: Lo convierte en número y lo pone encima.
16: ¿Se abre un paréntesis?
17: Va encima, sin mirar lo que hay debajo.
18: Aquí llegan los cuatro signos y el paréntesis que se cierra.
19: Mientras el que espera arriba sea igual o más fuerte que el que llega…
20: Saca los dos números de arriba. El primero en salir, `b`, es el que entró el último: el de la derecha.
21: Saca el signo, hace la cuenta y pone el resultado en el montón.
22: ¿Lo que ha llegado es un paréntesis que se cierra?
23: Lo que hay arriba es su pareja. Se quita, y el `)` no se guarda.
24: Si es uno de los cuatro signos…
25: Encima, a esperar su segundo número.
26: El único que queda.
```

En la línea 20, el orden importa. De un montón sale primero lo último que entró. En `7 - 4`, el 4 sale antes que el 7.

## Cambiar

Escribe `calcular_con_potencias`, que también conoce `^`. Es más fuerte que los otros cuatro: en `2 * 3 ^ 2` va antes la potencia.

Y tiene una rareza. Cuando hay dos seguidas, se empieza por la derecha: `2 ^ 3 ^ 2` es 2 elevado a 9.

```cambiar
funcion: calcular_con_potencias
pista: Son dos cambios. `operar` no conoce el signo `^`. Y cuando llega un `^` y arriba espera otro, el que espera tiene que seguir esperando.
casos: calcular_con_potencias("2 ^ 3") = 8.0; calcular_con_potencias("2 ^ 3 ^ 2") = 512.0; calcular_con_potencias("2 * 3 ^ 2") = 18.0; calcular_con_potencias("( 2 ^ 3 ) ^ 2") = 64.0; calcular_con_potencias("2 ^ 3 * 2") = 16.0; calcular_con_potencias("10 - 2 ^ 2 - 1") = 5.0; calcular_con_potencias("10 - 2 * 3") = 4.0; calcular_con_potencias("12 / 2 * 3") = 18.0; calcular_con_potencias("10 - 3 + 2") = 9.0
```

```inicio
def calcular_con_potencias(texto):
    fuerza = {"(": 0, ")": 1, "+": 2, "-": 2, "*": 3, "/": 3, "^": 4}
    numeros, signos = [], []
    for trozo in f"( {texto} )".split():
        if trozo not in fuerza:
            numeros.append(float(trozo))
        elif trozo == "(":
            signos.append(trozo)
        else:
            while fuerza[signos[-1]] >= fuerza[trozo]:
                b, a = numeros.pop(), numeros.pop()
                numeros.append(operar(a, signos.pop(), b))
            if trozo == ")":
                signos.pop()
            else:
                signos.append(trozo)
    return numeros.pop()
```

```solucion
def calcular_con_potencias(texto):
    fuerza = {"(": 0, ")": 1, "+": 2, "-": 2, "*": 3, "/": 3, "^": 4}
    numeros, signos = [], []
    for trozo in f"( {texto} )".split():
        if trozo not in fuerza:
            numeros.append(float(trozo))
        elif trozo == "(":
            signos.append(trozo)
        else:
            while fuerza[signos[-1]] >= fuerza[trozo] and trozo != "^":
                b, a = numeros.pop(), numeros.pop()
                signo = signos.pop()
                if signo == "^":
                    numeros.append(a**b)
                else:
                    numeros.append(operar(a, signo, b))
            if trozo == ")":
                signos.pop()
            else:
                signos.append(trozo)
    return numeros.pop()
```

Cuando llega un `^`, nada se opera: arriba no puede haber nadie más fuerte, y si hay otro `^`, espera. Python hace lo mismo con el suyo: `2 ** 3 ** 2` es `512`.

## Llevar al límite

```limite
calcular("( " * 5000 + "1" + " )" * 5000) = 1.0 | Correcto. Cinco mil tapas, una encima de otra. Una función que se llamara a sí misma en cada una no llegaría.
calcular("1 / 0") = ZeroDivisionError | Correcto. No hay ningún número que dar, y se niega.
calcular("2+3*4") = ValueError | Falla. Está bien escrita, pero sin espacios es un solo trozo, y `2+3*4` no es un número.
calcular("2 3 +") = 5.0 | Falla. Así se escribe en la calculadora de la etapa 11, pero no aquí. Y contesta como si nada.
```

```arreglo
caso: calcular("2+3*4")
pista: El programa parte el texto por los espacios. ¿Y si los pusieras tú antes de partirlo?
idea: Cambiar cada signo por él mismo con un espacio a cada lado. Los espacios de más no molestan, porque `split()` se los salta.
prueba: calcular_sin_espacios("2+3*4") = 14.0; calcular_sin_espacios("(2+3)*4") = 20.0; calcular_sin_espacios("2 + 3") = 5.0; calcular_sin_espacios("-3+5") = IndexError
cuesta: Se pierden los números negativos. También separa el `-` de `-3`, y se queda con una resta a la que le falta un número. Para distinguirlos hay que mirar qué tiene delante.
```

```arreglado
calcular_sin_espacios
```

```arreglo
caso: calcular("2 3 +")
pista: Después de un número, ¿qué puede venir? ¿Y después de un signo?
idea: En cada momento toca una de dos cosas. Donde toca un número, también se puede abrir un paréntesis. Donde toca un signo, también se puede cerrar. Si llega lo que no toca, está mal escrita. Y al final no puede quedar nada a medias.
prueba: calcular_con_aviso("2 3 +") = ValueError; calcular_con_aviso("2 + 3 * 4") = 14.0; calcular_con_aviso("2 +") = ValueError; calcular_con_aviso("( 2") = ValueError; calcular_con_aviso("2 )") = ValueError; calcular_con_aviso("( 2 + 3 ) * 4") = 20.0
cuesta: Lee la cuenta dos veces: una para comprobarla y otra para calcularla.
```

```arreglado
calcular_con_aviso
```

**Ya sabes** dejar algo a medias hasta que lo siguiente decida, sin volver nunca atrás.

**Hoy** lo hace una hoja de cálculo cada vez que escribes `=2+3*4` en una casilla.

## Variantes

Las dos hacen antes lo mismo que harías tú en un papel: mirar la cuenta entera.

### Por vueltas, como en el papel

Busca un paréntesis que no tenga otro dentro, lo calcula y pone el resultado en su lugar. Cuando no quedan, una vuelta para las multiplicaciones y divisiones, y otra para las sumas y restas.

```variante
funcion: calcular_por_vueltas
tipo: Punto de partida
mide: trozos mirados = 13; trozos mirados = 5 + 10
datos: "1 + 2 + 3 + 4 + 5"; "2 + 3 * ( 7 - 4 )"; "( 1 + 2 ) * ( 3 + 4 ) * ( 5 + 6 ) * ( 7 + 8 )"
iguales: True
```

```predecir
pregunta: ¿Cuántas veces se ejecuta la línea 7 con `( ( 1 + 2 ) * 3 ) * ( 4 + 5 )`?
respuesta: 3
comprobar: veces 7 calcular_por_vueltas("( ( 1 + 2 ) * 3 ) * ( 4 + 5 )")
si 2: Hay dos fuera, y dentro de uno de ellos hay otro más.
si 6: Eso son los que se abren y los que se cierran. Cada vez quita una pareja.
pista: Cada vez cambia una pareja de paréntesis por un número.
explicacion: Una por pareja. Y siempre le toca a la que no tiene otra dentro, porque busca el primero que se cierra y el último que se abrió antes que él.
```

Sin paréntesis, hasta mira menos trozos que la oficial: en cada vuelta salta de signo en signo. Con muchos, cada pareja obliga a buscar otra vez desde el principio. Es lo que pasa con las instrucciones pensadas para personas: «busca el de más adentro» es fácil de decir, y para un ordenador es volver a leerlo todo.

### Partir por lo último que se hace

Al revés: en lugar de preguntar qué va primero, pregunta qué va **lo último**. En `2 + 3 * 4` es la suma. Parte la cuenta por ahí, calcula cada mitad llamándose a sí misma, y las junta.

```variante
funcion: calcular_partiendo
tipo: Otra idea
mide: trozos mirados = 13; trozos mirados = 5
datos: "1 + 2 + 3 + 4 + 5"; "2 + 3 * ( 7 - 4 )"; "( 1 + 2 ) * ( 3 + 4 ) * ( 5 + 6 ) * ( 7 + 8 )"
iguales: True
```

```predecir
pregunta: En `8 - 3 - 2 * 2`, ¿por cuál de los trozos la parte la primera vez, contando desde 0?
respuesta: 3
comprobar: ultimo corte calcular_partiendo("8 - 3 - 2 * 2")
si 1: Por ahí quedaría 8 - ( 3 - 2 * 2 ). Mira el `<=` de la línea 10.
si 5: La multiplicación es más fuerte: se hace antes, así que no es la última.
pista: Entre las menos fuertes, ¿cuál se hace la última?
explicacion: Por el segundo `-`, que está en el lugar 3. De dos iguales, la última en hacerse es la de la derecha. Por eso la línea 10 pone `<=`: se queda con la más reciente.
```

Mira cada trozo muchas más veces, y con unas mil operaciones seguidas Python la para. Pero contesta una pregunta nueva: cuál es la última operación. Esa es la que manda en la cuenta, y de ahí sale la próxima ficha.

### Cuál usar

| Si… | Usa |
|---|---|
| Está bien escrita y con espacios | `calcular` |
| Viene con todo pegado | `calcular_sin_espacios`, un arreglo de «Llevar al límite» |
| Puede estar mal escrita | `calcular_con_aviso`, el otro arreglo |
| Tiene potencias | `calcular_con_potencias`, la de «Cambiar» |
| Quieres ver lo mismo que harías en un papel | `calcular_por_vueltas` |
| Te interesa qué se hace lo último | `calcular_partiendo` |
| La cuenta la has escrito tú, dentro de tu programa | `eval`: lo que sigue, «En la práctica» |

## En la práctica

Python ya sabe leer cuentas: es lo que hace con cada línea de tu código. Y se le puede pedir que lea una que esté en un texto.

### Lo que se usa

```python
print(eval("2 + 3 * (7 - 4)"))
print(eval("largo * ancho", {"largo": 5, "ancho": 3}))
```

```salida
11
15
```

```python-nuevo
`eval()`: Ejecuta un texto como si fuera una expresión de Python, y da el resultado. El diccionario dice lo que vale cada nombre.
```

### Qué hace distinto

`eval` no calcula mientras lee. Primero traduce la cuenta entera a órdenes muy simples, y después las cumple. Con letras se ven bien. Con números solos no, porque los calcula ya al traducir:

```python
import dis

for orden in dis.get_instructions("a + b * c"):
    print(orden.opname, orden.argrepr)
```

```salida
RESUME 
LOAD_NAME a
LOAD_NAME b
LOAD_NAME c
BINARY_OP *
BINARY_OP +
RETURN_VALUE 
```

```python-nuevo
`import dis`: Viene con Python. Enseña las órdenes a las que traduce tu código antes de ejecutarlo.
`dis.get_instructions()`: Las órdenes, una a una. Recibe el código en un texto.
`.opname`: Cómo se llama la orden.
`.argrepr`: Con qué trabaja: un nombre, un número o un signo.
```

La primera y la última solo son empezar y devolver. En medio, pone `a`, `b` y `c` en un montón, multiplica los dos de arriba y suma los dos que quedan. Es tu montón de números. El de los signos no hace falta: al traducir, ya los ha dejado en orden.

### Cuánto se gana

```ventaja
pregunta: Con una cuenta de 1000 operaciones, ¿cuánto más rápido será `eval`?
una: calcular(texto)
otra: eval(texto)
crece: operaciones
con: 10, 100, 1000
hasta: 1000
importa: import random
prepara: texto = " ".join(f"{random.randint(1, 9)} {random.choice('+-*')}" for _ in range(n)) + " 1"
da: 0.05 a 0.9
al crecer: pierde siempre
explicacion: Pierde. Aquí gana la tuya, porque solo sabe hacer una cosa. `eval` tiene que estar preparado para todo lo que se puede escribir en Python, y además traduce la cuenta para usarla una sola vez. Si la cuenta está escrita en tu código, y no en un texto, se traduce una sola vez aunque se repita mil veces. Entonces gana Python.
```

### Qué límites quita

```destinos
calcular("2+3*4") = ValueError → eval("2+3*4") = 14 | Desaparece | Sabe dónde empieza y dónde acaba cada cosa, con espacios o sin ellos.
calcular("2 3 +") = 5.0 → eval("2 3 +") = SyntaxError | Avisa | No es Python, y lo dice.
eval("(" * 250 + "1" + ")" * 250) = SyntaxError | Aparece | No deja abrir más de 200 paréntesis, uno dentro de otro. A la tuya le da igual.
```

### Una costumbre: no ejecutar lo que escribe otra persona

`eval` no calcula cuentas: ejecuta código. Si el texto lo escribe alguien en una página, esa persona está programando dentro de tu programa. Puede leer lo que tengas guardado, o borrarlo:

```python
clave_del_banco = "hormiga"
lo_que_escriben = "clave_del_banco"
print(eval(lo_que_escriben))
```

```salida
hormiga
```

Con la tuya no se puede. Solo conoce números y cuatro signos:

```python
from algoritmos import calcular

lo_que_escriben = "clave_del_banco"
print(calcular(lo_que_escriben))
```

```salida
ValueError: could not convert string to float: 'clave_del_banco'
```

Aquí saber menos es una ventaja. `eval` se usa solo con textos que has escrito tú.

### Cuándo escribir la tuya

Cuando la cuenta la escribe otra persona, o cuando tiene sus propias reglas: las celdas de una hoja de cálculo, las fórmulas de un juego o unas medidas con sus unidades. Ahí, un programa de veinte líneas que solo entiende lo tuyo es mejor que uno que lo entiende todo. Si la cuenta es tuya, escríbela en el código y ya está.

## Resolver

Cuatro problemas, de menos a más, y al final una función con un fallo, para romperla. No hacen falta para seguir. En todos, las cosas van separadas por espacios.

### Lo que cuesta el taxi

Una tarifa está escrita con palabras: `bajada + precio * km`. Escribe `con_letras`, que recibe la fórmula y un diccionario con lo que vale cada palabra, y devuelve el total.

```problema
clase: Usarlo
casos: con_letras("bajada + precio * km", {"bajada": 3, "precio": 2, "km": 10}) = 23.0; con_letras("p + propina", {"p": 10, "propina": 2}) = 12.0; con_letras("( a + b ) / 2", {"a": 7, "b": 9}) = 8.0; con_letras("x * x", {"x": -3}) = 9.0; con_letras("2 + 3", {}) = 5.0
pista: En el segundo caso, al cambiar `p` por 10, mira en qué se convierte `propina`.
pista: Cambia trozos enteros, no letras sueltas. Parte la fórmula con `split()`, cambia cada trozo que esté en el diccionario y vuelve a juntarlos con espacios.
```

```empieza
def con_letras(texto, valores):
    for nombre, valor in valores.items():
        texto = texto.replace(nombre, str(valor))
    return calcular(texto)
```

```resuelto
def con_letras(texto, valores):
    trozos = []
    for trozo in texto.split():
        trozos.append(str(valores.get(trozo, trozo)))
    return calcular(" ".join(trozos))
```

Una palabra puede tener otra dentro, y `replace` no sabe dónde termina cada una. Es un fallo muy corriente al rellenar plantillas de cartas y correos. Cuando lo que importa son las palabras, primero se parte y después se cambia.

### En qué orden va

Escribe `con_parentesis`, que no calcula la cuenta: devuelve el mismo texto con un paréntesis alrededor de cada operación. Así se ve qué se hace antes. Con `2 + 3 * 4` devuelve `( 2 + ( 3 * 4 ) )`.

```problema
clase: Darle la vuelta
casos: con_parentesis("2 + 3 * 4") = "( 2 + ( 3 * 4 ) )"; con_parentesis("9 - 3 - 2") = "( ( 9 - 3 ) - 2 )"; con_parentesis("( 2 + 3 ) * 4") = "( ( 2 + 3 ) * 4 )"; con_parentesis("7") = "7"; con_parentesis("a * b / c * d") = "( ( ( a * b ) / c ) * d )"; con_parentesis("a + b - c + d * e") = "( ( ( a + b ) - c ) + ( d * e ) )"; con_parentesis("a - b * c") = "( a - ( b * c ) )"; con_parentesis("a + b / c") = "( a + ( b / c ) )"
pista: Este código ya guarda textos en lugar de resultados, pero con `2 + 3 * 4` da `2+3*4`. Al juntar dos, ¿qué falta para saber dónde empieza y dónde acaba esa operación?
pista: Un paréntesis a cada lado, y espacios entre cada cosa. Al juntar dos, el texto nuevo lleva el paréntesis que abre, los dos con el signo en medio, y el que cierra.
```

```empieza
def con_parentesis(texto):
    fuerza = {"(": 0, ")": 1, "+": 2, "-": 2, "*": 3, "/": 3}
    hechos, signos = [], []
    for trozo in f"( {texto} )".split():
        if trozo not in fuerza:
            hechos.append(trozo)
        elif trozo == "(":
            signos.append(trozo)
        else:
            while fuerza[signos[-1]] >= fuerza[trozo]:
                b, a = hechos.pop(), hechos.pop()
                hechos.append(a + signos.pop() + b)
            if trozo == ")":
                signos.pop()
            else:
                signos.append(trozo)
    return hechos.pop()
```

```resuelto
def con_parentesis(texto):
    fuerza = {"(": 0, ")": 1, "+": 2, "-": 2, "*": 3, "/": 3}
    hechos, signos = [], []
    for trozo in f"( {texto} )".split():
        if trozo not in fuerza:
            hechos.append(trozo)
        elif trozo == "(":
            signos.append(trozo)
        else:
            while fuerza[signos[-1]] >= fuerza[trozo]:
                b, a = hechos.pop(), hechos.pop()
                hechos.append(f"( {a} {signos.pop()} {b} )")
            if trozo == ")":
                signos.pop()
            else:
                signos.append(trozo)
    return hechos.pop()
```

Solo ha cambiado una línea, la que junta. Y de paso funciona con letras, porque ya no tiene que saber lo que valen. En el montón puede haber lo que quieras: números, textos o, en la ficha que viene, árboles.

### Los signos que faltan

Es un pasatiempo de periódico: `1 2 3 4`, y hay que poner un signo en cada hueco para que dé 10. Escribe `llegar_a`, que recibe los números y el total, y devuelve la primera cuenta que lo consigue. Si no hay ninguna, `None`.

Solo se usan `+`, `-` y `*`. Se prueban en este orden: `1 + 2 + 3`, `1 + 2 - 3`, `1 + 2 * 3`, `1 - 2 + 3`… Primero cambia el signo del último hueco.

```problema
clase: Combinarlo
casos: llegar_a([1, 2, 3], 7) = "1 + 2 * 3"; llegar_a([1, 2, 3], 6) = "1 + 2 + 3"; llegar_a([2, 3, 4], 2) = "2 * 3 - 4"; llegar_a([1, 2, 3, 4], 11) = "1 + 2 * 3 + 4"; llegar_a([9, 2, 3, 4], -1) = "9 + 2 - 3 * 4"; llegar_a([5, 5], 7) = None; llegar_a([4], 4) = "4"
pista: Este código pone el mismo signo en todos los huecos. ¿Cuántas cuentas distintas hay con tres números? ¿Y cómo saldrían las de tres números a partir de las de dos?
pista: Guarda una lista con todas las cuentas que se pueden hacer con los primeros números. Al llegar uno nuevo, cada una se convierte en tres: con `+`, con `-` y con `*`.
```

```empieza
def llegar_a(numeros, total):
    for signo in "+-*":
        cuenta = f" {signo} ".join([str(numero) for numero in numeros])
        if calcular(cuenta) == total:
            return cuenta
    return None
```

```resuelto
def llegar_a(numeros, total):
    cuentas = [str(numeros[0])]
    for numero in numeros[1:]:
        cuentas = [f"{cuenta} {signo} {numero}" for cuenta in cuentas for signo in "+-*"]
    for cuenta in cuentas:
        if calcular(cuenta) == total:
            return cuenta
    return None
```

Cada número nuevo multiplica por tres las cuentas que hay que probar: con 4 números son 27, y con 12, 177 147. Como la cuenta es un texto, se puede escribir con un programa y pedirle a otro que la calcule. Hasta ahora las cuentas las escribías tú.

### Una hoja de cálculo

En una hoja de cálculo, cada casilla tiene un texto, y puede hablar de otras. Escribe `hoja`, que recibe un diccionario con las casillas y el nombre de una, y devuelve lo que vale.

```problema
clase: Combinarlo
casos: hoja({"A1": "3", "A2": "4", "B1": "A1 * A2 + 1"}, "B1") = 13.0; hoja({"A1": "1 + 1", "B1": "A1 * 3"}, "B1") = 6.0; hoja({"A1": "2", "A2": "A1 * A1", "A3": "A2 * A2"}, "A3") = 16.0; hoja({"A1": "7"}, "A1") = 7.0; hoja({"A1": "5", "B1": "10 - A1", "C1": "20 - B1 - A1"}, "C1") = 10.0
pista: En el segundo caso, este código calcula `1 + 1 * 3`. ¿Qué tendría que haber puesto en lugar de `A1`?
pista: Lo que vale `A1`, y no su texto. Y quien sabe lo que vale una casilla es la función que estás escribiendo.
```

```empieza
def hoja(casillas, cual):
    trozos = []
    for trozo in casillas[cual].split():
        if trozo in casillas:
            trozo = casillas[trozo]
        trozos.append(trozo)
    return calcular(" ".join(trozos))
```

```resuelto
def hoja(casillas, cual):
    trozos = []
    for trozo in casillas[cual].split():
        if trozo in casillas:
            trozo = str(hoja(casillas, trozo))
        trozos.append(trozo)
    return calcular(" ".join(trozos))
```

Siete líneas, y es el corazón de una hoja de cálculo. Le falta una cosa: si `A1` habla de `B1`, y `B1` de `A1`, se llaman una a otra hasta que Python las para. Las de verdad lo detectan antes de calcular, y avisan de una *referencia circular*. Es lo que pasaría al vestirse, en la etapa 12, si cada prenda tuviera que ir debajo de la otra: no habría por dónde empezar.

### El que llega, espera

Quien la escribió lo pensó así: «si el que espera es más fuerte que el que llega, se opera; si no, que siga esperando». En los cuatro casos de abajo acierta.

```rompe
casos: calcular("2 + 3 * 4") = 14.0; calcular("( 2 + 3 ) * 4") = 20.0; calcular("10 - 2 * 3") = 4.0; calcular("1 + 2 + 3") = 6.0
rompe: "8 - 3 - 2"
vale: isinstance(texto, str) | Tiene que ser una cuenta, entre comillas.
pista: ¿Qué hace cuando los dos signos son igual de fuertes?
pista: Deja esperando al primero, y se hace antes el segundo. Con sumas da lo mismo. ¿Con qué signo no da lo mismo?
```

```rota
def calcular(texto):
    fuerza = {"(": 0, ")": 1, "+": 2, "-": 2, "*": 3, "/": 3}
    numeros, signos = [], []
    for trozo in f"( {texto} )".split():
        if trozo not in fuerza:
            numeros.append(float(trozo))
        elif trozo == "(":
            signos.append(trozo)
        else:
            while fuerza[signos[-1]] > fuerza[trozo]:
                b, a = numeros.pop(), numeros.pop()
                numeros.append(operar(a, signos.pop(), b))
            if trozo == ")":
                signos.pop()
            else:
                signos.append(trozo)
    return numeros.pop()
```

Solo falta un `=`. En `8 - 3 - 2` hace antes 3 - 2, y da 7 en lugar de 3. Sumando o multiplicando no se nota, porque ahí el orden da igual. **Cuando pruebes algo que depende del orden, prueba con lo que no da igual al darle la vuelta:** la resta y la división.
