# Representar un grafo
funcion: grafo
entradas: conexiones = [["Ana", "Leo"], ["Ana", "Eva"], ["Leo", "Luz"], ["Eva", "Hugo"], ["Luz", "Hugo"], ["Hugo", "Nico"]]
columnas: uno, otro, red
resumen: Convierte una lista de parejas en un diccionario que dice, de cada persona, a quién conoce.
aprendes: a guardar una red de manera que cada pregunta se conteste leyendo un renglón.
siguiente: Ya se sabe a quién conoce cada persona. Pero Ana no conoce a Nico, y si cuenta algo, acabará llegándole. ¿Cuánto tarda? Para eso hay que ir de uno en otro sin perderse.

## A mano

En un grupo no todos se conocen. Alguien ha ido apuntando quién con quién:

- Ana y Leo
- Ana y Eva
- Leo y Luz
- Eva y Hugo
- Luz y Hugo
- Hugo y Nico

Hugo cambia su fiesta de día y tiene que avisar a la gente que conoce. **¿A quién llama?** Búscalo en la lista.

Son Eva, Luz y Nico. Para saberlo has tenido que leer **las seis parejas**, hasta las que no eran suyas, porque Hugo podía estar en cualquiera y en cualquiera de los dos lados. Con mil parejas habría que leer mil.

Hazlo de otra forma. Coge un papel, apunta a la izquierda los seis nombres y reparte las parejas **una sola vez**:

1. «Ana y Leo»: en el renglón de Ana, escribe Leo. Y en el de Leo, Ana.
2. «Ana y Eva»: en el de Ana, Eva. Y en el de Eva, Ana.
3. Y así hasta la última.

**Ahora tú.** Acábalo. ¿Cuántos nombres has escrito a la derecha? ¿Y cuántos renglones hay que leer ahora para saber a quién llama Hugo?

```respuesta
**12** nombres, dos por cada pareja. Y para saber a quién llama Hugo basta con leer **un** renglón, el suyo:

| Quién | A quién conoce |
|---|---|
| Ana | Leo, Eva |
| Leo | Ana, Luz |
| Eva | Ana, Hugo |
| Luz | Leo, Hugo |
| Hugo | Eva, Luz, Nico |
| Nico | Hugo |
```

```datos
grafo([["Ana", "Leo"], ["Ana", "Eva"], ["Leo", "Luz"], ["Eva", "Hugo"], ["Luz", "Hugo"], ["Hugo", "Nico"]])["Hugo"] == ["Eva", "Luz", "Nico"] = True
sum(len(suyos) for suyos in grafo([["Ana", "Leo"], ["Ana", "Eva"], ["Leo", "Luz"], ["Eva", "Hugo"], ["Luz", "Hugo"], ["Hugo", "Nico"]]).values()) = 12
```

## Predecir

A algo así, con puntos y líneas entre ellos, se le llama **red** o **grafo**. Los puntos pueden ser personas, pero también pueblos, cruces o páginas web.

```partes
2: Un papel en blanco
3: Las parejas, de una en una
4: En el renglón del primero, el segundo
5: Y en el del segundo, el primero
6: La red entera
```

```predecir
pregunta: Con esas seis parejas, ¿cuántos nombres se escriben en total a la derecha?
respuesta: 12
comprobar: da sum(len(suyos) for suyos in grafo([["Ana", "Leo"], ["Ana", "Eva"], ["Leo", "Luz"], ["Eva", "Hugo"], ["Luz", "Hugo"], ["Hugo", "Nico"]]).values())
si 6: Cada pareja se apunta en dos sitios.
si 36: Eso sería si todos conocieran a todos, y también a sí mismos.
si 18: Seis renglones y doce nombres a la derecha. Cuenta solo los de la derecha.
pista: ¿Cuántas veces se escribe cada pareja?
explicacion: Dos por pareja: conocerse va en los dos sentidos.
```

```predecir
pregunta: Llega Sara, que conoce a Ana y a Leo. ¿Cuántos renglones cambian, contando el suyo, que es nuevo?
respuesta: 3
comprobar: da len([quien for quien, suyos in grafo([["Ana", "Leo"], ["Sara", "Ana"], ["Sara", "Leo"]]).items() if suyos != grafo([["Ana", "Leo"]]).get(quien)])
si 1: El suyo, sí. ¿Y dónde pone que Ana la conoce a ella?
si 2: Esos son los de Ana y Leo. Falta el suyo.
si 4: Se escriben cuatro nombres, pero dos van en el mismo renglón.
pista: Son dos parejas nuevas. ¿En qué renglones se apunta cada una?
explicacion: El de Sara, con dos nombres, y los de Ana y Leo, con uno más cada uno. Los demás no se tocan.
```

```repaso
pregunta: Con `grafo({conexiones})`, ¿cuántos nombres hay en la lista de «A»?
comprobar: da len(grafo({conexiones})["A"])
con: [["A", "B"], ["C", "D"]]; [["A", "B"], ["C", "A"]]; [["B", "A"], ["A", "C"], ["D", "A"]]; [["A", "B"], ["A", "C"], ["D", "A"], ["E", "A"], ["B", "C"]]; [["B", "C"], ["C", "A"], ["B", "A"]]; [["A", "B"], ["B", "A"], ["A", "C"]]
pista: Cuenta en cuántas parejas sale, en un lado o en el otro.
explicacion: Uno por cada pareja en la que sale. Da igual si va la primera o la segunda, y si una pareja está dos veces, cuenta dos.
```

## Ejecutar

Arriba, la red. Debajo, la misma red escrita de tres maneras: las parejas, tal como llegan; el diccionario, que es lo que hace este código, y una tabla con un 1 donde dos se conocen.

```frases
2: Empieza con un diccionario vacío.
3 si veces[3] > len(conexiones): No quedan parejas.
3: Lee la pareja {veces[3]}: {conexiones[veces[3] - 1][0]} y {conexiones[veces[3] - 1][1]}.
4 si uno not in red: {uno} no tenía lista. Se la pone, y apunta en ella a {otro}.
4: Apunta a {otro} en la lista de {uno}.
5 si otro not in red: Y al revés. {otro} no tenía lista: se la pone, con {uno} dentro.
5: Y al revés: apunta a {uno} en la lista de {otro}.
6: Devuelve la red. Ha leído cada pareja una vez.
fin si len(valor) == 0: Devuelve {valor}. No había nadie.
fin: Devuelve un diccionario con {len(valor)} listas. Para saber a quién conoce alguien, se lee la suya y ya está.
```

```pregunta
5 si veces[5] in (1, 4): En la lista de {uno} ya pone {otro}. Falta apuntarlo al revés. ¿En la lista de quién se escribe ahora?
opciones: {list(dict.fromkeys(nombre for pareja in conexiones for nombre in pareja))}
respuesta: {otro}
comprobar: {[quien for quien, suyos in luego(3)["red"].items() if suyos[-1] == uno and quien not in red[uno][:-1]][0]}
acierto: Eso es. Si {uno} conoce a {otro}, {otro} conoce a {uno}.
fallo si dicha == uno: La suya ya está. Falta la de la otra persona.
fallo: Ahora solo se habla de {uno} y {otro}.
```

Une a Ana con Nico y mira qué cambia en cada una de las tres. Después, separa a Nico de todos. ¿Dónde está ahora en el diccionario?

## Entender

**Por qué no basta con las parejas.** Son la forma más corta de guardar una red, y la buena para escribirla en un archivo. Pero no están ordenadas por nadie: cualquier pregunta obliga a leerlas todas. Y las preguntas se hacen muchas veces. En la ficha que sigue se pregunta por cada persona.

**Por qué un diccionario.** En la etapa anterior viste que encuentra un nombre sin mirar los demás. Cada nombre lleva a una lista, y en esa lista está justo lo que se busca, ni uno más.

**Por qué dos veces.** «Ana conoce a Leo» está en la lista de Ana y en la de Leo. Parece una repetición, y lo es: se gasta el doble de papel para no tener que leer al revés nunca. Si se borra de una, hay que borrarlo de la otra.

**De dónde viene.** En 1736, Euler se preguntó si se podían cruzar los siete puentes de la ciudad de Königsberg sin repetir ninguno. Se dio cuenta de que daba igual el plano, las calles y las distancias: solo importaba **qué estaba unido con qué**. A los puntos se les llama *nodos*, y a las líneas, *aristas*.

```lineas
1: Define la función. Recibe una lista de parejas.
2: Un diccionario vacío. Aquí irá la lista de cada persona.
3: Recorre las parejas. Como cada una tiene dos cosas, se les pone un nombre a cada una.
4: Busca la lista del primero. Si no tenía, le pone una vacía. Y en esa lista añade al segundo.
5: Lo mismo, al revés.
6: Devuelve el diccionario.
```

```python-nuevo
`.setdefault()`: Recibe una clave y un valor. Devuelve lo que hay en esa clave y, si no había nada, antes guarda ahí ese valor. Ahorra escribir `if uno not in red: red[uno] = []`.
```

`red.setdefault(uno, [])` devuelve **la lista misma**, no una copia. Por eso se le puede poner `.append(otro)` detrás, y el cambio se queda en el diccionario.

## Cambiar

En muchas redes se sigue a alguien y esa persona no te sigue a ti. Escribe `grafo_de_ida`: `["Ana", "Leo"]` quiere decir que Ana sigue a Leo, y nada más. Tienen que salir todos, también quien no sigue a nadie.

```cambiar
funcion: grafo_de_ida
pista: Este código apunta las dos direcciones. Si quitas la segunda línea, ¿sale Leo en el diccionario?
casos: grafo_de_ida([["Ana", "Leo"]]) = {"Ana": ["Leo"], "Leo": []}; grafo_de_ida([["Ana", "Leo"], ["Leo", "Ana"]]) = {"Ana": ["Leo"], "Leo": ["Ana"]}; grafo_de_ida([]) = {}; grafo_de_ida([["Ana", "Leo"], ["Ana", "Eva"], ["Eva", "Leo"]]) = {"Ana": ["Leo", "Eva"], "Leo": [], "Eva": ["Leo"]}
```

```inicio
def grafo_de_ida(conexiones):
    red = {}
    for uno, otro in conexiones:
        red.setdefault(uno, []).append(otro)
        red.setdefault(otro, []).append(uno)
    return red
```

```solucion
def grafo_de_ida(conexiones):
    red = {}
    for uno, otro in conexiones:
        red.setdefault(uno, []).append(otro)
        red.setdefault(otro, [])
    return red
```

`setdefault` también sirve solo para asegurarse de que hay algo: si ya había una lista, no la toca.

## Llevar al límite

```limite
grafo([]) = {} | Correcto. Sin parejas no hay a quién apuntar.
grafo([["Ana", "Leo"], ["Leo", "Ana"]]) = {'Ana': ['Leo', 'Leo'], 'Leo': ['Ana', 'Ana']} | Falla. Es la misma pareja, escrita dos veces y al revés. Ana conoce a una persona, y salen dos.
"Nico" in grafo([["Ana", "Leo"]]) = False | Falla. Nico está en el grupo, pero no conoce a nadie todavía. Como no sale en ninguna pareja, el programa no sabe que existe.
```

```arreglo
caso: grafo([["Ana", "Leo"], ["Leo", "Ana"]])
pista: ¿Qué hay en Python donde una cosa no puede estar dos veces?
idea: Un conjunto en lugar de cada lista. Añadir a quien ya está no hace nada.
prueba: grafo_sin_repetir([["Ana", "Leo"], ["Leo", "Ana"]]) = {'Ana': {'Leo'}, 'Leo': {'Ana'}}; len(grafo_sin_repetir([["Ana", "Leo"], ["Ana", "Eva"], ["Eva", "Ana"]])["Ana"]) = 2
cuesta: Un conjunto no guarda el orden. Con nombres, no se sabe qué vecino va primero, y al abrir Python otra vez puede salir distinto.
```

```arreglado
grafo_sin_repetir
```

```arreglo
caso: "Nico" in grafo([["Ana", "Leo"]])
pista: En las parejas no está. ¿De dónde puede salir su nombre?
idea: De otra lista, con todos los nombres. Se les pone a todos una lista vacía antes de empezar, y después se reparten las parejas.
prueba: grafo_con_todos(["Ana", "Leo", "Nico"], [["Ana", "Leo"]]) = {'Ana': ['Leo'], 'Leo': ['Ana'], 'Nico': []}; grafo_con_todos(["Ana"], []) = {'Ana': []}
```

```arreglado
grafo_con_todos
```

```python-nuevo
Un diccionario hecho de golpe: `{nombre: [] for nombre in nombres}`. Como una lista hecha con `for` en una línea, pero delante de los dos puntos va la clave, y detrás, el valor.
```

Y de paso avisa: si en una pareja hay un nombre mal escrito, da `KeyError` en lugar de inventarse a alguien.

**Ya sabes** guardar cualquier red: amistades, carreteras, páginas que se enlazan.

**Hoy** el mapa del móvil guarda así las calles. De cada cruce sabe a cuáles se llega desde él, y no tiene que mirar los de otra ciudad.

## Variantes

Las dos devuelven lo mismo que se ve en el dibujo: la primera, el diccionario, hecho sin pensar; la segunda, la tabla.

### Buscando a cada persona

Lo que has hecho al principio con Hugo, repetido para cada uno: coge un nombre y se lee todas las parejas.

```variante
funcion: grafo_buscando
tipo: Punto de partida
mide: parejas que lee = 4; parejas que lee = 8
datos: [["Ana", "Leo"], ["Ana", "Eva"], ["Leo", "Luz"], ["Eva", "Hugo"], ["Luz", "Hugo"], ["Hugo", "Nico"]]; [["Ana", "Leo"], ["Leo", "Eva"], ["Eva", "Ana"]]
iguales: True
```

```predecir
pregunta: Son 6 personas y 6 parejas. ¿Cuántas parejas lee, contando las que lee más de una vez?
respuesta: 36
comprobar: veces 8 grafo_buscando([["Ana", "Leo"], ["Ana", "Eva"], ["Leo", "Luz"], ["Eva", "Hugo"], ["Luz", "Hugo"], ["Hugo", "Nico"]])
si 6: Eso es lo que lee la otra. Esta empieza de nuevo con cada persona.
si 12: Lee las 6 enteras para cada persona, no solo las suyas.
si 72: Cada pareja tiene dos lados, pero se lee una vez.
pista: Para saber a quién conoce una persona, ¿cuántas lee? ¿Y cuántas personas hay?
explicacion: 6 por 6. Con mil personas y cinco mil parejas serían cinco millones, en lugar de cinco mil.
```

### Con una tabla

Una fila y una columna por persona, y un 1 donde se cruzan dos que se conocen. Devuelve los nombres, para saber de quién es cada fila, y la tabla.

```variante
funcion: grafo_en_tabla
tipo: Otra idea
mide: parejas que lee = 4; nombres que mira = 5
datos: [["Ana", "Leo"], ["Ana", "Eva"], ["Leo", "Luz"], ["Eva", "Hugo"], ["Luz", "Hugo"], ["Hugo", "Nico"]]; [["Ana", "Leo"], ["Leo", "Eva"], ["Eva", "Ana"]]
iguales: all(uno != otro for uno, otro in conexiones)
compara: {nombre: {otro for otro, hay in zip(otra[0], fila) if hay} for nombre, fila in zip(*otra)} == {nombre: set(suyos) for nombre, suyos in una.items()}
```

```predecir
pregunta: Con las seis parejas del principio, ¿cuántas casillas de la tabla tienen un 0?
respuesta: 24
comprobar: da sum(fila.count(0) for fila in grafo_en_tabla([["Ana", "Leo"], ["Ana", "Eva"], ["Leo", "Luz"], ["Eva", "Hugo"], ["Luz", "Hugo"], ["Hugo", "Nico"]])[1])
si 12: Esas son las que tienen un 1.
si 30: Cada pareja pone dos unos: se conocen los dos.
si 36: Son todas. Quita las que tienen un 1.
pista: ¿Cuántas casillas hay? ¿Y cuántos unos pone cada pareja?
explicacion: 36 casillas menos dos por pareja. Con 1000 personas que conocen a 10 cada una, la tabla tiene un millón de casillas, y 990 000 son ceros.
```

Gasta mucho, pero contesta al instante a otra pregunta: «¿se conocen estos dos?» es mirar **una casilla**. Y como es una matriz, se puede multiplicar. Al cuadrado dice por cuántos caminos de dos pasos se llega de uno a otro, como en el cierre de la etapa 3.

```datos
1000 * 1000 - 1000 * 10 = 990000
```

### Cuál usar

| Si… | Usa |
|---|---|
| Vas a recorrer la red | `grafo`. Es lo que hacen las fichas que siguen |
| Las parejas pueden venir repetidas | `grafo_sin_repetir`, un arreglo de «Llevar al límite» |
| Hay quien no está unido a nadie | `grafo_con_todos`, el otro arreglo |
| Solo preguntas si dos están unidos, y son pocos | `grafo_en_tabla` |
| Solo quieres saber de una persona, una vez | nada: lee las parejas. `grafo_buscando` lo hace para todas |
| Además la quieres dibujar, o hacerle muchas preguntas | `nx.Graph`, de networkx. Es lo que sigue, «En la práctica» |

## En la práctica

Para las redes, la librería de Python es `networkx`.

### Lo que se usa

```python
import networkx as nx

red = nx.Graph([["Ana", "Leo"], ["Ana", "Eva"], ["Leo", "Luz"], ["Eva", "Hugo"], ["Luz", "Hugo"], ["Hugo", "Nico"]])
print(list(red["Hugo"]))
print(red.has_edge("Ana", "Nico"))
nx.shortest_path(red, "Ana", "Nico")
```

```salida
['Eva', 'Luz', 'Nico']
False
['Ana', 'Eva', 'Hugo', 'Nico']
```

```python-nuevo
`import networkx as nx`: Redes: guardarlas, recorrerlas, medirlas y dibujarlas.
`nx.Graph()`: Una red, hecha con una lista de parejas.
`.has_edge()`: Si dos puntos están unidos.
`nx.shortest_path()`: Un camino con los menos pasos posibles. Cómo se encuentra es la ficha que sigue.
```

### Qué hace distinto

Por dentro es lo mismo que la tuya, con un diccionario donde tú tienes una lista. Lo de Hugo es `{"Eva": {}, "Luz": {}, "Nico": {}}`. Así no se repite nadie, se sabe al instante si dos están unidos y en cada línea se puede guardar algo más, como los kilómetros.

### Cuánto se gana

```ventaja
pregunta: Con 10 000 personas que se conocen al azar, ¿cuánto más rápida será la de `networkx` al hacer la red?
una: grafo(conexiones)
otra: nx.Graph(conexiones)
crece: conexiones
con: 1000, 3000, 10000
hasta: 20000
importa: import random
importa: import networkx as nx
prepara: conexiones = [random.sample(range(n), 2) for _ in range(3 * n)]
compara: {quien: set(suyos) for quien, suyos in una.items()} == {quien: set(suyos) for quien, suyos in otra.adjacency()}
da: 0.05 a 0.6
al crecer: pierde siempre
explicacion: Aquí pierde: también está escrita en Python, y guarda más cosas de cada línea. Lo que se gana con ella no es tiempo del ordenador, sino tuyo: trae hechas las preguntas de las cuatro fichas que siguen, y cientos más.
```

### Qué límites quita

```destinos
grafo([["Ana", "Leo"], ["Leo", "Ana"]]) = {'Ana': ['Leo', 'Leo'], 'Leo': ['Ana', 'Ana']} → len(nx.Graph([["Ana", "Leo"], ["Leo", "Ana"]])["Ana"]) = 1 | Desaparece | Con un diccionario dentro de otro no cabe dos veces.
"Nico" in grafo([["Ana", "Leo"]]) = False → "Nico" in nx.Graph([["Ana", "Leo"]]) = False | Sigue | Nadie puede saber que falta alguien. Hay que decirlo: `red.add_node("Nico")`.
nx.Graph([["Ana", "Leo", 5]]) = NetworkXError | Aparece | No entiende un número suelto. Los minutos de una carretera se dan con otra función, `.add_weighted_edges_from()`.
```

### Una costumbre: dar forma a los datos al entrar, una sola vez

Los datos llegan como llegan: un texto, una hoja de cálculo, una lista de parejas. Si cada función los lee a su manera, el mismo trabajo se hace diez veces, y el mismo error puede estar en diez sitios. Se convierten **en la puerta**, una vez, y de ahí en adelante todo el programa usa la forma buena:

```python
texto = """Ana-Leo
Leo-Eva
ana - Eva"""

def leer_red(texto):
    conexiones = []
    for renglon in texto.split("\n"):
        uno, otro = renglon.split("-")
        conexiones.append([uno.strip().capitalize(), otro.strip().capitalize()])
    return grafo(conexiones)

leer_red(texto)
```

```salida
{'Ana': ['Leo', 'Eva'], 'Leo': ['Ana', 'Eva'], 'Eva': ['Leo', 'Ana']}
```

```python-nuevo
`.strip()`: El mismo texto, sin los espacios del principio y del final.
`.capitalize()`: El mismo texto, con la primera letra en mayúscula y las demás en minúscula.
```

Los espacios que sobran y el «ana» en minúscula se arreglan en un solo sitio. Lo de después ya no tiene que saber que existieron.

### Cuándo escribir la tuya

Muchas veces. Son cinco líneas, no hay que instalar nada y es más rápida. Si al cabo de un rato estás escribiendo caminos, grupos y dibujos, es el momento de pasarse a `networkx`. Y es fácil, porque también acepta tu diccionario: `nx.Graph(red)`.

## Resolver

Cuatro problemas, de menos a más, y al final una función con un fallo, para romperla. No hacen falta para seguir.

### A quien más conocen

Escribe `la_mas_conocida`, que recibe las parejas y devuelve quién conoce a más gente. Si hay empate, quien sale antes.

```problema
clase: Usarlo
casos: la_mas_conocida([["Ana", "Leo"], ["Leo", "Eva"]]) = "Leo"; la_mas_conocida([["Zoe", "Ana"], ["Ana", "Leo"], ["Ana", "Eva"]]) = "Ana"; la_mas_conocida([["Ana", "Leo"]]) = "Ana"; la_mas_conocida([["Ana", "Leo"], ["Eva", "Hugo"], ["Hugo", "Nico"]]) = "Hugo"
pista: Este código devuelve el último nombre por orden alfabético. ¿Qué tiene que mirar `max` de cada uno?
pista: Lo larga que es su lista: `max(red, key=…)`.
```

```empieza
def la_mas_conocida(conexiones):
    red = grafo(conexiones)
    return max(red)
```

```resuelto
def la_mas_conocida(conexiones):
    red = grafo(conexiones)
    return max(red, key=lambda nombre: len(red[nombre]))
```

A cuántos está unido un punto se le llama su **grado**. En muchas redes de verdad, como las de amistades, unos pocos puntos tienen muchísimo y los demás, muy poco: por eso un rumor corre tanto.

### Quién enlaza aquí

Cada página web sabe a cuáles enlaza. Lo difícil es saber cuáles la enlazan a ella. Escribe `quien_enlaza`, que recibe un diccionario con los enlaces de cada página y devuelve otro con las que llegan a cada una. Tienen que salir todas, aunque no llegue ninguna.

```problema
clase: Darle la vuelta
casos: quien_enlaza({"inicio": ["fotos", "blog"], "fotos": ["inicio"], "blog": ["fotos"]}) = {"inicio": ["fotos"], "fotos": ["inicio", "blog"], "blog": ["inicio"]}; quien_enlaza({"inicio": ["fotos"]}) = {"inicio": [], "fotos": ["inicio"]}; quien_enlaza({}) = {}; quien_enlaza({"a": ["c"], "b": ["c"], "c": []}) = {"a": [], "b": [], "c": ["a", "b"]}
pista: Este código solo se queda con la última que llega, porque cada vez pone una lista nueva. ¿Cómo se añade a la que ya había?
pista: `setdefault(otra, []).append(pagina)`. Y para que salgan las que no enlaza nadie, antes de mirar sus enlaces, `setdefault(pagina, [])`.
```

```empieza
def quien_enlaza(enlaces):
    llegan = {}
    for pagina in enlaces:
        for otra in enlaces[pagina]:
            llegan[otra] = [pagina]
    return llegan
```

```resuelto
def quien_enlaza(enlaces):
    llegan = {}
    for pagina in enlaces:
        llegan.setdefault(pagina, [])
        for otra in enlaces[pagina]:
            llegan.setdefault(otra, []).append(pagina)
    return llegan
```

Un buscador hace esto con toda la web. Una página a la que enlazan muchas debe de ser buena: con esa idea empezó Google.

### Palabras que cambian en una letra

Aquí nadie da las parejas: salen de una regla. Dos palabras están unidas si tienen el mismo largo y solo cambia **una** letra, como «casa» y «cama». Escribe `una_letra`, que recibe las palabras y devuelve la red. Las que no se parecen a ninguna no tienen que salir.

```problema
clase: Combinarlo
casos: una_letra(["casa", "cama", "capa"]) = {"casa": ["cama", "capa"], "cama": ["casa", "capa"], "capa": ["casa", "cama"]}; una_letra(["sol", "sal", "mar"]) = {"sol": ["sal"], "sal": ["sol"]}; una_letra(["pan"]) = {}; una_letra(["pan", "panes", "par"]) = {"pan": ["par"], "par": ["pan"]}; una_letra(["rio", "tio", "tia"]) = {"rio": ["tio"], "tio": ["rio", "tia"], "tia": ["tio"]}; una_letra(["pan", "pares"]) = {}
pista: Con este código, cada vecina sale dos veces. «casa» se compara con «cama», ¿y después?
pista: Después, «cama» con «casa». Compara cada palabra solo con las que van detrás: `palabras[i + 1 :]`.
```

```empieza
def cambia_una(una, otra):
    distintas = sum(letra != suya for letra, suya in zip(una, otra))
    return len(una) == len(otra) and distintas == 1

def una_letra(palabras):
    conexiones = []
    for i in range(len(palabras)):
        for otra in palabras:
            if cambia_una(palabras[i], otra):
                conexiones.append([palabras[i], otra])
    return grafo(conexiones)
```

```resuelto
def cambia_una(una, otra):
    distintas = sum(letra != suya for letra, suya in zip(una, otra))
    return len(una) == len(otra) and distintas == 1

def una_letra(palabras):
    conexiones = []
    for i in range(len(palabras)):
        for otra in palabras[i + 1 :]:
            if cambia_una(palabras[i], otra):
                conexiones.append([palabras[i], otra])
    return grafo(conexiones)
```

Casi todo se puede mirar como una red si se dice **cuándo están unidas dos cosas**. En la ficha que sigue, con esta misma red, irás de una palabra a otra.

### Te presento a alguien

Las redes sociales te proponen gente que quizá conozcas. Escribe `te_presento`, que recibe las parejas y un nombre, y devuelve a quién presentarle: alguien a quien **no conoce** y con quien tiene más amistades en común. Si no hay nadie, `None`. Si hay empate, quien salga antes al leer las listas de tus conocidos, una tras otra.

```problema
clase: Combinarlo
casos: te_presento([["Ana", "Leo"], ["Leo", "Eva"]], "Ana") = "Eva"; te_presento([["Ana", "Leo"], ["Ana", "Luz"], ["Leo", "Eva"], ["Leo", "Hugo"], ["Luz", "Hugo"]], "Ana") = "Hugo"; te_presento([["Ana", "Leo"], ["Leo", "Eva"], ["Eva", "Ana"]], "Ana") = None; te_presento([["Ana", "Leo"]], "Ana") = None; te_presento([["Leo", "Eva"], ["Ana", "Leo"]], "Eva") = "Ana"; te_presento([["Ana", "Leo"], ["Ana", "Luz"], ["Leo", "Luz"], ["Luz", "Eva"]], "Ana") = "Eva"; te_presento([["Ana", "Leo"], ["Ana", "Luz"], ["Luz", "Hugo"], ["Leo", "Eva"]], "Ana") = "Eva"
pista: Este código mira a los conocidos de tus conocidos. Pero entre ellos hay gente que no hace falta presentarte. ¿Quién?
pista: Los que ya conoces. Además de no ser tú, no puede estar en `red[quien]`.
```

```empieza
def te_presento(conexiones, quien):
    red = grafo(conexiones)
    comunes = {}
    for amistad in red[quien]:
        for otro in red[amistad]:
            if otro != quien:
                comunes[otro] = comunes.get(otro, 0) + 1
    if len(comunes) == 0:
        return None
    return max(comunes, key=lambda nombre: comunes[nombre])
```

```resuelto
def te_presento(conexiones, quien):
    red = grafo(conexiones)
    comunes = {}
    for amistad in red[quien]:
        for otro in red[amistad]:
            if otro != quien and otro not in red[quien]:
                comunes[otro] = comunes.get(otro, 0) + 1
    if len(comunes) == 0:
        return None
    return max(comunes, key=lambda nombre: comunes[nombre])
```

Mira cuánto se lee con la red ya hecha: las listas de tus conocidos, y nada más. En una red de mil millones de personas, siguen siendo unos cientos de listas.

### Hoja en blanco

Quien la escribió no conocía `setdefault`. Si hay alguien nuevo en la pareja, le prepara una lista. En los tres casos de abajo acierta.

```rompe
casos: grafo([["Ana", "Leo"]]) = {'Ana': ['Leo'], 'Leo': ['Ana']}; grafo([["Ana", "Leo"], ["Eva", "Hugo"]]) = {'Ana': ['Leo'], 'Leo': ['Ana'], 'Eva': ['Hugo'], 'Hugo': ['Eva']}; grafo([]) = {}
rompe: [["Ana", "Leo"], ["Leo", "Eva"]]
vale: all(len(pareja) == 2 and pareja[0] != pareja[1] for pareja in conexiones) | Parejas de dos nombres distintos.
pista: ¿Qué pasa si en una pareja uno es nuevo y el otro no?
pista: Haz que Leo esté en dos parejas: en la primera con Ana, y en la segunda con alguien que no haya salido.
```

```rota
def grafo(conexiones):
    red = {}
    for uno, otro in conexiones:
        if uno not in red or otro not in red:
            red[uno] = []
            red[otro] = []
        red[uno].append(otro)
        red[otro].append(uno)
    return red
```

Al llegar Eva, les pone una hoja en blanco a los dos, y Leo pierde a Ana. Ana, en cambio, sigue teniendo a Leo: la red ha quedado **a medias**, y eso es peor que un error, porque no se nota hasta mucho después. Son dos preguntas distintas y necesitan dos `if`. O `setdefault`, que no puede equivocarse.
