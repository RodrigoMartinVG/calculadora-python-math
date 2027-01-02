# Tabla hash
con: Tabla
funcion: contar
entradas: palabras = ["sol", "mar", "pan", "sol", "luz", "mar"], cuantas = 5
columnas: palabra, tabla.casillas, lleva
resumen: Cuenta cuántas veces sale cada palabra, guardándolas en casillas para encontrarlas a la primera.
aprendes: a encontrar un dato entre un millón calculando dónde está, en lugar de buscarlo.
siguiente: Una tabla encuentra lo que le pides, pero no sabe decirte cuál va justo después, ni cuáles hay entre dos. Para eso hace falta guardar los datos en orden. Es lo de la próxima.

## A mano

En una oficina de paquetes hay miles. Si estuvieran en un montón, para darte el tuyo habría que mirarlos uno a uno. Por eso hay **estanterías con letras**. Dices «Ruiz», van derechos a la R, y allí hay unos pocos.

Fíjate en lo que ha pasado. Nadie ha buscado la estantería: **la ha dicho tu apellido**. Y da igual que haya mil paquetes o un millón, si hay estanterías de sobra.

Va muy bien hasta que llegan veinte García. Todos caen en la G, y en la G hay que mirarlos uno a uno. Mientras, la W está vacía. La inicial reparte mal.

¿Y si contaran **todas las letras**, y no solo la primera? Cada letra tiene su número: la `a` es el 97. Se hace una cuenta con los de todas, y el resto de dividir entre las estanterías dice cuál es. Con esa cuenta y 5 casillas:

| Palabra | Casilla |
|---|---|
| sol | 4 |
| mar | 0 |
| pan | 4 |
| luz | 2 |

«Sol» y «pan» han caído en la misma, como los García. No pasa nada: en la casilla se guarda la palabra **y** cuántas van, y se mira cuál de las dos es.

**Ahora tú.** Van llegando sol, mar, pan, sol, luz y mar. Haz cinco casillas en un papel y ve contando. ¿Qué queda en cada una?

```respuesta
| Casilla | Dentro |
|---|---|
| 0 | mar, 2 |
| 1 | |
| 2 | luz, 1 |
| 3 | |
| 4 | sol, 2; pan, 1 |
```

```datos
contar(["sol", "mar", "pan", "sol", "luz", "mar"], 5) == [["mar", 2], ["luz", 1], ["sol", 2], ["pan", 1]] = True
Tabla(5).casilla("sol") == [] = True
[[suya is tabla.casilla(palabra) for suya in tabla.casillas].index(True) for tabla in [Tabla(7)] for palabra in ("roma", "amor", "mora")] == [0, 1, 6] = True
[[suya is tabla.casilla(palabra) for suya in tabla.casillas].index(True) for tabla in [Tabla(5)] for palabra in ("roma", "amor", "mora")] == [1, 1, 1] = True
```

## Predecir

`Tabla` sabe hacer dos cosas: `poner` una clave con su valor, y `buscar` qué valor tiene una clave. Las dos empiezan igual, preguntando a `casilla` dónde hay que mirar.

```partes
2-3: Las casillas, vacías
5-9: Qué casilla le toca a una clave: la cuenta con sus letras
12-16: Si la clave ya está, cambia su valor
17: Si no estaba, la añade
20-22: Buscar solo en su casilla
23: Si no está, lo que se haya pedido
26-29: Mirar cuántas van de cada palabra, y apuntar una más
30: Todas las parejas, juntas
```

```predecir
pregunta: Hay 7 casillas. ¿En cuál cae la palabra `"aa"`? El número de la `a` es 97.
respuesta: 3
comprobar: da ((0 * 31 + 97) % 7 * 31 + 97) % 7
si 6: Esa es la cuenta con la primera letra. Falta la segunda.
si 4: Por ahí se va multiplicando. ¿Has sumado el 97 de la segunda?
si 5: Has sumado 97 y 97, y con eso `"ab"` y `"ba"` caerían siempre juntas. Antes de sumar, se multiplica por 31.
pista: Con la primera, `(0 * 31 + 97) % 7` es 6. Repite la línea 8 con ese 6.
explicacion: 6 · 31 + 97 son 283, y el resto de dividir entre 7 es 3.
```

```predecir
pregunta: Se cuentan 1000 palabras. ¿Cuántas veces se calcula una casilla? Es la línea 6.
respuesta: 2000
comprobar: veces 6 contar(["sol", "mar"] * 500, 5)
si 1000: Mira las líneas 28 y 29. ¿Cuántas de las dos preguntan por la casilla?
si 2: Es cierto que solo hay dos distintas, pero la cuenta se hace cada vez, desde el principio.
si 3000: Hay tres letras, pero la línea 6 está fuera del bucle de las letras.
pista: Por cada palabra se busca, y después se pone.
explicacion: Una vez al buscar y otra al poner. Que las palabras se repitan da igual: la tabla no se acuerda de la cuenta, la hace otra vez.
```

```repaso
pregunta: ¿En qué casilla cae {palabras}, si hay {cuantas}? `ord("a")` es 97, y las demás letras van seguidas.
comprobar: da ord({palabras}) % {cuantas}
con: "a", 10; "c", 5; "b", 7; "d", 8; "e", 10; "f", 4
pista: Busca su número contando desde la `a`. Con una letra sola, la casilla es el resto de dividirlo entre las que hay.
explicacion: Con una letra no hay nada que multiplicar: `(0 * 31 + ord(letra)) % casillas`.
```

## Ejecutar

Las casillas, y lo que va cayendo en cada una. Cuando llega una palabra solo se mira en la suya: las demás, ni se tocan.

```frases
26: Prepara {cuantas} {"casilla vacía" if cuantas == 1 else "casillas vacías"}.
27 si veces[27] > len(palabras): No quedan palabras.
27: La siguiente es «{palabras[veces[27] - 1]}».
28 si not isinstance(palabra, str): Quiere recorrer las letras de {palabra}, y no tiene.
28: ¿Cuántas van de «{palabra}»? Sus letras la mandan a la casilla {[c is tabla.casilla(palabra) for c in tabla.casillas].index(True)}.
21 si otra == clave: En la casilla está «{otra}». Es la que busca.
21: En la casilla está «{otra}», que no es «{clave}». Han caído juntas: mira la siguiente.
29 si lleva == 0: No estaba. Es la primera vez que sale.
29: Llevaba {lleva}. Con esta, {lleva + 1}.
15: Cambia el {par[1]} de «{clave}» por un {valor}.
17: Añade «{clave}» a su casilla, con un {valor}.
30: Junta lo que hay en todas las casillas.
fin si len(valor) == 0: Devuelve []. No había nada que contar.
fin si len(valor) == 1: Devuelve 1 fila. Era siempre la misma palabra.
fin: Devuelve {len(valor)} filas. Cada una es una palabra y las veces que ha salido.
```

```pregunta
27 si 0 < veces[27] - 1 < len(palabras) and palabras[veces[27] - 1] in palabras[:veces[27] - 1] and len(set(palabras[:veces[27] - 1])) == veces[27] - 1 and cuantas > 1: Llega «{palabras[veces[27] - 1]}», que ya ha salido. ¿En qué casilla hay que mirar?
opciones: {list(range(cuantas))}
respuesta: {[c is tabla.casilla(palabras[veces[27] - 1]) for c in tabla.casillas].index(True)}
comprobar: {[any(par[0] == luego(29)["palabra"] for par in c) for c in luego(29)["tabla"].casillas].index(True)}
acierto: Sí. Las mismas letras dan siempre la misma cuenta.
fallo si len(tabla.casillas[dicha]) == 0: Ahí no hay nadie, y la palabra ya ha salido una vez.
fallo: Busca en el dibujo dónde cayó la primera vez. La cuenta no ha cambiado.
```

```comparar
mide: palabras con las que se compara
con una lista: {sum(list(dict.fromkeys(inicio["palabras"][:i])).index(p) + 1 if p in inicio["palabras"][:i] else len(set(inicio["palabras"][:i])) for i, p in enumerate(inicio["palabras"][:max(veces[27] - 1, 0)]))}
con la tabla: {veces[21] + veces[14]}
```

Pon una sola casilla y vuelve a ejecutarlo. ¿En qué se ha convertido la tabla? Después prueba con 20.

## Entender

**Por qué da igual cuántos haya.** No se busca: se calcula dónde tendría que estar. Con el doble de palabras y el doble de casillas, en cada una sigue habiendo las mismas. A la cuenta se la llama **función hash**, que en inglés es picar carne: coge las letras, las tritura y saca un número.

**Por qué se guarda la palabra, y no solo el número.** Porque dos distintas pueden caer juntas. A eso se le llama **colisión**, y no es un fallo: hay infinitas palabras y pocas casillas. Dentro de la casilla se compara de verdad, letra a letra.

**Por qué se multiplica por 31.** Si solo se sumara, «roma», «amor» y «mora» caerían siempre juntas. Al multiplicar, importa también el orden: con 7 casillas caen en la 0, la 1 y la 6. Pero no vale cualquier pareja de números. 31 entre 5 deja resto 1, y multiplicar por 1 no cambia nada: con las 5 casillas del ejemplo, las tres vuelven a caer juntas. Por eso también se elige cuántas casillas poner.

**De dónde viene.** La idea es de Hans Peter Luhn, ingeniero de IBM, que la escribió en una nota en 1953. De él es también la cuenta que comprueba si has escrito mal el número de una tarjeta.

```lineas
1: Una clase nueva: una tabla de casillas.
2: Se crea diciendo cuántas.
3: Una lista por casilla, todas vacías.
5: Dice qué casilla le toca a una clave.
6: La cuenta empieza en 0.
7: Recorre todas sus letras.
8: Multiplica lo que lleva, suma el número de la letra y se queda con el resto.
9: Devuelve la casilla, con todo lo que tiene dentro.
11: Guarda un valor para una clave.
12: La casilla que le toca.
13: Recorre las parejas que haya en ella.
14: ¿Es la misma clave?
15: Le cambia el valor. La pareja es una lista: cambia también en la casilla.
16: Ya está. No hace falta seguir.
17: No estaba: añade la pareja.
19: Busca una clave. `si_no` es lo que contesta si no la encuentra.
20: Recorre solo las parejas de su casilla.
21: ¿Es esta?
22: Devuelve su valor.
23: No está en su casilla, así que no está en ninguna.
25: Define la función. Recibe las palabras y cuántas casillas usar.
26: Una tabla nueva.
27: Recorre las palabras.
28: Cuántas van. Si no ha salido, 0.
29: Apunta una más.
30: Recorre las casillas, y dentro de cada una, las parejas.
```

```python-nuevo
`return`, sin nada detrás: Termina la función. Lo que devuelve es `None`.
`[par for casilla in casillas for par in casilla]`: Dos bucles en una línea. Se leen de izquierda a derecha: por cada casilla, y por cada pareja que haya dentro.
```

Las palabras salen en el orden de las casillas, y no en el que llegaron. Si cambias cuántas casillas hay, cambia el orden. Por eso una tabla no sirve para **ordenar**.

## Cambiar

Escribe `primera_repetida`, que devuelve la primera palabra que sale por segunda vez, sin leer las demás. Si no se repite ninguna, `None`.

```cambiar
funcion: primera_repetida
pista: Pregunta bien, pero la tabla está siempre vacía. ¿Qué hay que apuntar cuando una palabra no estaba?
casos: primera_repetida(["sol", "mar", "sol", "mar"], 5) = "sol"; primera_repetida(["a", "b", "b", "a"], 5) = "b"; primera_repetida(["a", "b"], 5) = None; primera_repetida([], 5) = None; primera_repetida(["sol", "pan"], 5) = None; primera_repetida(["x", "x"], 1) = "x"
```

```inicio
def primera_repetida(palabras, cuantas):
    vistas = Tabla(cuantas)
    for palabra in palabras:
        if vistas.buscar(palabra, False):
            return palabra
    return None
```

```solucion
def primera_repetida(palabras, cuantas):
    vistas = Tabla(cuantas)
    for palabra in palabras:
        if vistas.buscar(palabra, False):
            return palabra
        vistas.poner(palabra, True)
    return None
```

Aquí el valor da igual: solo interesa si la clave está. Una tabla sin valores es un **conjunto**, y los de Python son esto por dentro.

## Llevar al límite

```limite
contar([], 5) = [] | Correcto. Cinco casillas vacías.
contar(["AaAa", "AaBB", "BBAa", "BBBB"], 1000) = [['AaAa', 1], ['AaBB', 1], ['BBAa', 1], ['BBBB', 1]] | Correcto, pero mira bien: hay mil casillas, y las cuatro han caído **en la misma**. «Aa» y «BB» dan la misma cuenta, y con ellas se hacen todas las que se quieran.
contar([str(n) for n in range(3000)], 1) = LIMITE | Falla. Con una casilla para tres mil palabras, la tabla vuelve a ser una lista.
contar([3, 5, 3], 10) = TypeError | Falla. Un número no tiene letras que recorrer.
```

```arreglo
caso: contar([str(n) for n in range(3000)], 1)
pista: Quien usa la tabla no tiene por qué saber cuántas palabras van a llegar. ¿Quién sí se entera de que se está llenando?
idea: Que la tabla cuente cuántas tiene. Cuando haya más que casillas, el doble de casillas, y se reparten todas otra vez.
prueba: contar_con_tabla_que_crece([]) = []; contar_con_tabla_que_crece(["sol", "sol", "sol"]) = [["sol", 3]]; len(contar_con_tabla_que_crece([str(n) for n in range(3000)])) = 3000
cuesta: Al crecer hay que repartirlas todas, porque con otro número de casillas cambia el resto. Ocurre muy de tarde en tarde.
```

```arreglado
TablaQueCrece, contar_con_tabla_que_crece
```

```arreglo
caso: contar([3, 5, 3], 10)
pista: Python ya sabe sacar un número de casi cualquier cosa. ¿Cómo se llama la función?
idea: Usar `hash`, que sirve para textos, números y parejas. En los textos, además, cambia cada vez que se abre Python: nadie puede preparar palabras que caigan juntas.
prueba: contar_con_tabla_que_crece([3, 5, 3]) = [[3, 2], [5, 1]]; contar_con_tabla_que_crece([(1, 2), (1, 2)]) = [[(1, 2), 2]]
```

```arreglado
TablaQueCrece, contar_con_tabla_que_crece
```

```python-nuevo
`hash()`: El número que Python saca de un dato para guardarlo en un diccionario o en un conjunto. El de 5 es 5; el de un texto cambia cada vez que se abre Python.
```

**Ya sabes** encontrar algo sin buscarlo.

**Hoy** lo de «Aa» y «BB» no es un juego. En 2011 se vio que se podía parar casi cualquier página web mandándole un formulario con miles de palabras elegidas para caer en la misma casilla. Python lo arregló al año siguiente, haciendo que la cuenta de los textos cambie cada vez.

## Variantes

Tres maneras de contar sin casillas con listas dentro. La primera es la que se le ocurre a cualquiera; la segunda aprovecha algo que ya sabes hacer deprisa.

### Buscando en una lista

Una lista de parejas. Con cada palabra, se recorre hasta encontrarla, y si no está, se añade.

```variante
funcion: contar_buscando
tipo: Punto de partida
mide: comparaciones = 14 + 21; comparaciones = 5
datos: ["sol", "mar", "pan", "sol", "luz", "mar"], 5; ["a", "b", "c", "d", "e", "f", "g", "a", "b"], 8; ["a", "a", "a", "b"], 5
iguales: cuantas > 0
compara: sorted(una) == sorted(otra)
```

```predecir
pregunta: Llegan 100 palabras, todas distintas. ¿Cuántas veces compara?
respuesta: 4950
comprobar: veces 5 contar_buscando([str(n) for n in range(100)])
si 100: Cada palabra se compara con todas las que ya están, y no con una.
si 10000: Eso sería comparar todas con todas. La primera no tiene con quién.
si 5000: Muy cerca. Es 0 + 1 + 2 + … + 99.
pista: La primera, con ninguna. La segunda, con una. ¿Y la última?
explicacion: Todas son nuevas, y para saber que una no está hay que mirarlas todas.
```

```python-nuevo
`for … else`: Lo del `else` se hace si el bucle ha llegado al final sin pasar por un `break`. Aquí: se han mirado todas, y no estaba.
```

Con cuatro o cinco palabras distintas es la más rápida de todas: hacer la cuenta de la casilla también cuesta. Por eso hay que fijarse en cuántas **distintas** hay, más que en cuántas llegan.

### Ordenando primero

Si se ordenan, las iguales quedan juntas. Basta con comparar cada una con la anterior.

```variante
funcion: contar_ordenando
tipo: Otra idea
mide: comparaciones = 14 + 21; comparaciones = 4
datos: ["sol", "mar", "pan", "sol", "luz", "mar"], 5; ["a", "b", "c", "d", "e", "f", "g", "a", "b"], 8; ["a", "a", "a", "b"], 5
iguales: cuantas > 0
compara: sorted(una) == otra
```

```predecir
pregunta: Con las seis palabras del ejemplo, ¿cuántas veces se hace la línea 5, la que suma una?
respuesta: 2
comprobar: veces 5 contar_ordenando(["sol", "mar", "pan", "sol", "luz", "mar"])
si 6: Eso es una vez por palabra. La primera de cada clase no suma: se añade.
si 4: Esas son las distintas, que van por la línea 7.
pista: Ordenadas: luz, mar, mar, pan, sol, sol. ¿Cuántas son iguales a la anterior?
explicacion: El segundo «mar» y el segundo «sol». Las otras cuatro son nuevas.
```

El resultado sale en orden, y no hace falta ninguna tabla. Pero hay que tenerlas todas antes de empezar: no sirve si van llegando y hay que contestar sobre la marcha.

### A saltos

Sin listas dentro: en cada casilla cabe una pareja. Si está ocupada por otra, se prueba la siguiente, y la siguiente.

```variante
funcion: contar_a_saltos
tipo: Otra idea
mide: comparaciones = 14 + 21; comparaciones = 7
datos: ["sol", "mar", "pan", "sol", "luz", "mar"], 5; ["a", "b", "c", "d", "e", "f", "g", "a", "b"], 8; ["a", "a", "a", "b"], 5
iguales: len(set(palabras)) <= cuantas and cuantas > 0
compara: sorted(una) == sorted(otra)
```

```predecir
pregunta: En la casilla 4 de 5 está «sol». Llega «pan», que también cae en la 4. ¿Dónde se guarda, si la 0 y la 1 están ocupadas?
respuesta: 2
comprobar: da [par[0] for par in contar_a_saltos(["mar", "ola", "sol", "pan"], 5)].index("pan")
si 5: No hay casilla 5. Van de la 0 a la 4.
si 4: Ahí está «sol», y solo cabe una.
si 0: Por ahí se pasa, pero está ocupada.
pista: Detrás de la 4 viene la 0. Es un reloj.
explicacion: Prueba la 4, la 0 y la 1, que están ocupadas, y se queda en la 2.
```

Todo está seguido en la memoria, y eso es muy rápido. A cambio, si está llena y llega una palabra nueva, **no acaba nunca** de buscar sitio. Por eso siempre se deja de sobra. Los diccionarios de Python también van a saltos, pero no a la casilla de al lado: calculan a cuál ir después.

### Cuál usar

| Si… | Usa |
|---|---|
| Quieres ver cómo se reparten | `contar` |
| Hay muy pocas palabras distintas | `contar_buscando` |
| Ya están ordenadas, o las quieres en orden | `contar_ordenando` |
| Sabes cuántas habrá, y sobra sitio | `contar_a_saltos` |
| No sabes cuántas habrá, o no son textos | `TablaQueCrece`, el arreglo de «Llevar al límite» |
| Es para un programa de verdad | `dict` y `Counter`. Es lo que sigue, «En la práctica» |

## En la práctica

Llevas usando tablas hash desde la etapa 7: son los diccionarios y, desde la 8, los conjuntos.

### Lo que se usa

```python
from collections import Counter

palabras = ["sol", "mar", "pan", "sol", "luz", "mar", "sol"]
cuenta = Counter(palabras)
print(cuenta["sol"], cuenta["nube"])
cuenta.most_common(2)
```

```salida
3 0
[('sol', 3), ('mar', 2)]
```

```python-nuevo
`.most_common()`: Los que más veces salen en un `Counter`, de más a menos, cada uno con cuántas.
```

### Qué hace distinto

Es una tabla a saltos que crece sola antes de llenarse. Y guarda aparte el orden en que llegaron las claves: por eso un diccionario, al recorrerlo, sale en el orden en que lo escribiste, y tu tabla no.

Solo admite como clave lo que **no puede cambiar**: números, textos, parejas. Si una lista fuera clave y luego se le añadiera algo, su cuenta sería otra, y habría que buscarla en otra casilla.

### Cuánto se gana

```ventaja
pregunta: Con 50 000 palabras, de las que 2000 son distintas, ¿cuánto más rápido será `Counter`?
una: dict(contar(palabras, 2000))
otra: Counter(palabras)
crece: palabras
con: 1000, 10000, 50000
hasta: 100000
importa: import random
importa: from collections import Counter
prepara: palabras = [str(random.randrange(2000)) for _ in range(n)]
da: 5 a 80
al crecer: se detiene
explicacion: Unas decenas de veces. Las dos hacen lo mismo, y las dos tardan el doble con el doble de palabras. La diferencia es que la cuenta de las letras, en `Counter`, está escrita en C, y cada texto la guarda para no repetirla.
```

### Qué límites quita

```destinos
contar([str(n) for n in range(3000)], 1) = LIMITE → len(Counter([str(n) for n in range(3000)])) = 3000 | Desaparece | Crece sola. No hay que decirle cuántas casillas.
contar([3, 5, 3], 10) = TypeError → Counter([3, 5, 3])[3] = 2 | Desaparece | Sirve para cualquier dato que no pueda cambiar.
Counter([[1, 2], [1, 2]]) = TypeError | Aparece | Una lista sí puede cambiar, y no se admite. Conviértela antes en una pareja: `tuple([1, 2])`.
```

### Una costumbre: primero, qué le vas a preguntar

Antes de elegir cómo guardar unos datos, escribe las preguntas que les vas a hacer. Lo que se guarda es lo mismo; lo que cambia es **qué cuesta cada pregunta**:

| Le vas a preguntar… | Guárdalos en… |
|---|---|
| ¿Cuál es el quinto? | una lista |
| ¿Está este? | un conjunto |
| ¿Cuánto vale este? | un diccionario |
| ¿Cuál es el último que llegó? | una pila: otra vez una lista |
| ¿Quién lleva más tiempo esperando? | una cola: `deque` |

Aquí se va a preguntar muchas veces por el precio de una cosa. La lista de parejas sirve, pero cada pregunta la recorre entera. Se convierte una vez, y ya está:

```python
tienda = [("pan", 1.2), ("leche", 0.95), ("queso", 6.5)]

precio = dict(tienda)
sum(precio[cosa] for cosa in ["pan", "pan", "queso"])
```

```salida
8.9
```

### Cuándo escribir la tuya

En Python, nunca. Lo que sí vas a escribir algún día es **la clave**: qué es lo que hace que dos cosas sean «la misma» para ti. ¿Dos clientes con el mismo nombre? ¿Con el mismo correo, en mayúsculas o en minúsculas? Eso ningún lenguaje puede saberlo.

## Resolver

Cuatro problemas, de menos a más, y al final una función con un fallo, para romperla. No hacen falta para seguir. Aquí se usan ya los diccionarios y los conjuntos de Python, que hacen lo mismo que tu tabla.

### Unos días seguidos

En unos días seguidos gastaste justo 100 euros, y no te acuerdas de cuáles. Escribe `dias_que_suman`, que recibe lo que has gastado cada día, siempre algo, y el total que buscas. Devuelve los gastos de esos días, o `None` si no los hay. Si hay varios tramos, el que antes acabe.

```problema
clase: Usarlo
casos: dias_que_suman([30, 80, 50, 20], 130) = [80, 50]; dias_que_suman([3, 8, 5], 11) = [3, 8]; dias_que_suman([1, 2], 50) = None; dias_que_suman([4], 4) = [4]; dias_que_suman([], 10) = None; dias_que_suman([1, 2, 3, 4], 7) = [3, 4]; dias_que_suman([1, 4, 2, 3], 5) = [1, 4]
pista: Apunta cuánto llevas gastado al acabar cada día. Si ahora llevas 160 y un día llevabas 30, ¿cuánto has gastado en medio?
pista: Este código lo hace, pero no encuentra los tramos que empiezan el primer día. Antes de empezar llevabas 0, y eso también hay que apuntarlo: `cuando = {0: 0}`.
```

```empieza
def dias_que_suman(gastos, total):
    cuando = {}
    llevo = 0
    for i, gasto in enumerate(gastos):
        llevo += gasto
        if llevo - total in cuando:
            return gastos[cuando[llevo - total] : i + 1]
        cuando[llevo] = i + 1
    return None
```

```resuelto
def dias_que_suman(gastos, total):
    cuando = {0: 0}
    llevo = 0
    for i, gasto in enumerate(gastos):
        llevo += gasto
        if llevo - total in cuando:
            return gastos[cuando[llevo - total] : i + 1]
        cuando[llevo] = i + 1
    return None
```

Con mil días hay medio millón de tramos, y así basta con mirar mil. En lugar de «¿qué tramo suma cien?», se pregunta «¿algún día llevaba justo cien menos?».

### Demasiado pronto

Una radio no quiere que suene una canción si ha sonado hace poco. Escribe `demasiado_pronto`, que recibe las canciones del día y cuántas tienen que sonar, como mínimo, entre dos veces la misma. Devuelve la primera que no lo cumple, o `None`.

```problema
clase: Usarlo
casos: demasiado_pronto(["a", "b", "a"], 2) = "a"; demasiado_pronto(["a", "b", "c", "a"], 2) = None; demasiado_pronto(["a", "b", "c", "d", "a", "a"], 2) = "a"; demasiado_pronto(["a", "a"], 0) = None; demasiado_pronto([], 3) = None; demasiado_pronto(["a", "b", "c", "a", "b", "b"], 1) = "b"
pista: Este código compara con la **primera** vez que sonó, y debería ser con la última. ¿Cuándo hay que cambiar lo apuntado?
pista: Siempre: `ultima[cancion] = i` va fuera del `if`, después de comprobar.
```

```empieza
def demasiado_pronto(canciones, entre):
    ultima = {}
    for i, cancion in enumerate(canciones):
        if cancion not in ultima:
            ultima[cancion] = i
        elif i - ultima[cancion] - 1 < entre:
            return cancion
    return None
```

```resuelto
def demasiado_pronto(canciones, entre):
    ultima = {}
    for i, cancion in enumerate(canciones):
        if cancion in ultima and i - ultima[cancion] - 1 < entre:
            return cancion
        ultima[cancion] = i
    return None
```

En la tabla no se guarda solo si algo está: también **cuándo**. Con eso basta para saber si una tarjeta se usa dos veces en un minuto, o si alguien escribe mal la contraseña demasiado seguido.

### La mejor racha

Una aplicación apunta los días que has estudiado, pero los guarda desordenados y a veces repetidos. Escribe `mejor_racha`, que dice cuántos días seguidos dura la más larga. **Sin ordenar.**

```problema
clase: Darle la vuelta
casos: mejor_racha([3, 8, 1, 2, 9]) = 3; mejor_racha([5]) = 1; mejor_racha([]) = 0; mejor_racha([1, 2, 2, 3]) = 3; mejor_racha([10, 20, 30]) = 1; mejor_racha([4, 3, 2, 1, 7, 6]) = 4
pista: Este código encuentra los días en que **empieza** una racha: los que no tienen a nadie el día antes. Falta medir cuánto dura cada una.
pista: Desde `dia`, mira si está el siguiente, y el siguiente: `while dia + racha in dias: racha += 1`.
```

```empieza
def mejor_racha(dias):
    dias = set(dias)
    mejor = 0
    for dia in dias:
        if dia - 1 not in dias:
            racha = 1
            mejor = max(mejor, racha)
    return mejor
```

```resuelto
def mejor_racha(dias):
    dias = set(dias)
    mejor = 0
    for dia in dias:
        if dia - 1 not in dias:
            racha = 1
            while dia + racha in dias:
                racha += 1
            mejor = max(mejor, racha)
    return mejor
```

Otra vez un `while` dentro de un `for` que no es lento: solo se cuenta desde donde empieza una racha, y cada día se mira un par de veces como mucho. Sin ese `if`, una racha de mil días se contaría mil veces.

### El mismo cumpleaños

Van entrando personas en una fiesta. ¿Cuántas hacen falta para que **dos cumplan años el mismo día**? Escribe `primer_choque`, que lo prueba con el generador de la etapa 10: recibe una semilla y cuántos días hay, y devuelve cuántas habían entrado cuando ocurrió.

```problema
clase: Combinarlo
casos: primer_choque(1, 365) = 9; primer_choque(3, 365) = 20; primer_choque(2026, 365) = 32; primer_choque(5, 10) = 4; primer_choque(7, 1) = 2
pista: Este código dice cuántas han entrado, pero no para nunca cuando hay un choque. ¿Qué hay que recordar de quienes ya están?
pista: Sus días, en un conjunto. Si el del que entra ya está, devuelve cuántas van, contándole. Si no, añádelo.
```

```empieza
def primer_choque(semilla, dias):
    entran = [x // 65536 % dias for x in azar(semilla, dias + 1)]
    cuantas = 0
    for dia in entran:
        cuantas += 1
    return cuantas
```

```resuelto
def primer_choque(semilla, dias):
    entran = [x // 65536 % dias for x in azar(semilla, dias + 1)]
    vistos = set()
    for dia in entran:
        if dia in vistos:
            return len(vistos) + 1
        vistos.add(dia)
```

Cada semilla es otra fiesta. La mitad de las veces basta con **23 personas**, y casi nunca hacen falta más de sesenta. Es lo que pasa en tu tabla: con 365 casillas, los choques empiezan cuando está casi vacía. Por eso toda tabla tiene que saber qué hacer con ellos, por muchas casillas que tenga.

### Una por casilla

Quien la escribió quitó las listas de dentro: en cada casilla, una palabra y cuántas van. En los tres casos de abajo acierta.

```rompe
casos: contar(["sol", "mar", "sol"], 5) = [['mar', 1], ['sol', 2]]; contar(["luz"], 1) = [['luz', 1]]; contar(["sol", "mar", "luz", "mar"], 5) = [['mar', 2], ['luz', 1], ['sol', 1]]
rompe: ["sol", "pan"], 5
vale: cuantas > 0 | Tiene que haber alguna casilla.
pista: Mira si la casilla está ocupada. ¿Mira **por quién**?
pista: Hacen falta dos palabras distintas que caigan en la misma. Con pocas casillas es fácil.
```

```rota
def contar(palabras, cuantas):
    casillas = [None] * cuantas
    for palabra in palabras:
        lugar = 0
        for letra in palabra:
            lugar = (lugar * 31 + ord(letra)) % cuantas
        if casillas[lugar] is None:
            casillas[lugar] = [palabra, 0]
        casillas[lugar][1] += 1
    return [par for par in casillas if par is not None]
```

«Pan» cae donde ya está «sol», y se cuenta como si fuera «sol». Lo peor es que **no falla casi nunca**: con mil casillas y diez palabras puede pasar meses acertando. La cuenta dice dónde mirar, y no quién es. Hay que comprobarlo siempre.
