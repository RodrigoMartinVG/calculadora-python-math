# Cadenas de Markov
funcion: encadenar
entradas: sigue = {"el": ["gato", "ratón", "gato"], "gato": ["ve", ".", "duerme"], "ve": ["al", "al"], "al": ["ratón", "gato"], "ratón": [".", "ve"], ".": ["el", "el"], "duerme": ["."]}, estado = "el", pasos = 12, semilla = 1
columnas: estado, camino
llamada: encadenar(sigue, estado, pasos, semilla)
ademas: variantes.repartir_gente(sigue, estado, 60)
resumen: Inventa frases como el teclado del móvil: mira la última palabra y elige una de las que le han seguido.
aprendes: a predecir lo que viene mirando solo dónde estás, y por qué a la larga da igual por dónde empezaste.

## A mano

Escribes «el» en el móvil, y te propone tres palabras. ¿Cómo lo sabe? No entiende nada. **Ha apuntado qué escribiste otras veces detrás de «el».** Hazlo tú con este texto:

> el gato ve al ratón . el ratón ve al gato . el gato duerme .

Coge una caja por palabra. Recorre el texto y, cada vez que detrás de una palabra venga otra, mete un papel con la segunda en la caja de la primera:

| Caja | Papeles |
|---|---|
| el | gato, ratón, gato |
| gato | ve, punto, duerme |
| ve | al, al |
| al | ratón, gato |
| ratón | punto, ve |
| punto | el, el |
| duerme | punto |

Ahora, a escribir. Empieza en «el» y saca un papel de su caja sin mirar: sale «gato». **Devuelve el papel**, ve a la caja «gato» y saca otro. Y así.

Con esas cajas sale, por ejemplo: *el gato duerme . el ratón ve al ratón .* Esa frase no estaba en el texto. Y suena bien, porque cada dos palabras seguidas sí que estaban.

**Ahora tú.** Saca cinco papeles más, a ojo. Después piensa: estando en «el», ¿qué es más fácil que salga, «gato» o «ratón»? ¿Cuánto más?

```respuesta
**«Gato»**, y es **el doble** de fácil: en la caja de «el» hay dos papeles de gato y uno de ratón. Por eso se guardan los repetidos: llevan la cuenta ellos solos.
```

```datos
sorted(set("el gato ve al ratón . el ratón ve al gato . el gato duerme .".split())) == sorted(["el", "gato", "ve", "al", "ratón", ".", "duerme"]) = True
"el gato ve al ratón . el ratón ve al gato . el gato duerme .".count("el gato") == 2 = True
```

## Predecir

Las cajas son un diccionario: de cada palabra, la lista de las que le siguen. Los papeles repetidos se quedan repetidos.

```partes
1: Trae el azar de Python
4: El dado, y el camino, que empieza donde le digas
6: Una vez por paso
7: Sacar un papel de la caja de la palabra de ahora
8: Apuntarlo
9: Todo el camino
```

```predecir
pregunta: En la caja de «el» hay gato, ratón y gato. De cada 3000 veces que pase por «el», ¿cuántas irá, más o menos, a «gato»?
respuesta: 2000
comprobar: da round(sum(encadenar({"el": ["gato", "ratón", "gato"]}, "el", 1, s)[1] == "gato" for s in range(3000)) / 1000) * 1000
si 1500: Eso sería si hubiera un papel de cada.
si 1000: Esas son las de «ratón».
si 3000: «gato» es lo más fácil, pero no lo único.
pista: Hay tres papeles, y `choice` los trata a todos igual.
explicacion: Dos de cada tres. No hace falta escribir ningún porcentaje: ya está en los papeles repetidos.
```

```predecir
pregunta: Del 1 solo se va al 2, del 2 al 3, y del 3 al 1. Se empieza en el 1. ¿Dónde está después de 10 pasos?
respuesta: 2
comprobar: da encadenar({1: [2], 2: [3], 3: [1]}, 1, 10)[-1]
si 1: Ahí está después de 9 pasos. Falta uno.
si 3: Cada tres pasos vuelve al principio. ¿Cuántos sobran de 10?
pista: Con un solo papel en cada caja no hay azar. Cuenta con los dedos.
explicacion: Da tres vueltas enteras, nueve pasos, y uno más. Aquí el azar no decide nada.
```

```repaso
pregunta: La tabla dice a dónde se puede ir desde cada sitio: {sigue}. Se empieza en el {estado}. ¿Dónde está después de {pasos} pasos?
comprobar: da encadenar({sigue}, {estado}, {pasos}, {semilla})[-1]
con: {1: [2], 2: [3], 3: [1]}, 2, 7, 1; {1: [4], 4: [2], 2: [1]}, 1, 7, 1; {5: [6], 6: [5]}, 5, 9, 1; {1: [2], 2: [3], 3: [4], 4: [1]}, 1, 7, 1; {7: [8], 8: [9], 9: [9]}, 7, 20, 1; {3: [5], 5: [5]}, 3, 4, 1
pista: En cada sitio solo hay una posibilidad. ¿Cada cuántos pasos se repite?
explicacion: Solo importa dónde estás para saber a dónde vas. Cuando se vuelve a un sitio, todo lo que sigue se repite.
```

## Ejecutar

Las flechas son los papeles: cuantos más hay, más gorda. Debajo, qué parte del tiempo lleva en cada palabra, y una marca en la parte que le tocará a la larga.

```frases
4: Prepara el dado.
5: Empieza en «{estado}».
6 si veces[6] == 1: Va a dar {pasos} pasos.
6 si veces[6] > pasos: Ya ha dado los {pasos}.
6: {"Va 1 paso" if veces[6] == 2 else f"Van {veces[6] - 1} pasos"}. Ahora está en «{estado}».
7 si len(sigue[estado]) == 1: En la caja de «{estado}» solo hay un papel.
7: Saca un papel de la caja de «{estado}», donde hay {len(sigue[estado])}.
8: Ha salido «{estado}». De lo de antes ya no se acuerda.
9: Devuelve todo el camino.
fin: Devuelve {valor}. Cada dos palabras seguidas estaban en el texto.
```

```pregunta
7: Está en «{estado}». ¿Cuál puede venir ahora?
opciones: {sorted([sigue[estado][0], *[otro for otro in sigue if otro not in sigue[estado]][:2]])}
respuesta: {sigue[estado][0]}
comprobar: {next(otro for otro in sigue[camino[-1]] if otro in sigue)}
acierto si len(set(sigue[estado])) == 1: Sí, y no puede salir otra cosa: en la caja de «{estado}» todos los papeles dicen «{dicha}».
acierto: Sí. Hay un papel con «{dicha}» en la caja de «{estado}». Aunque puede que salga otro.
fallo: En el texto, detrás de «{estado}» nunca ha venido «{dicha}». No hay ningún papel que lo diga.
```

Toca otra palabra para empezar desde ella. Y da muchos más pasos: ¿se acercan las barras a sus marcas?

## Entender

**Solo importa dónde estás.** Para elegir la palabra siguiente no mira la frase, ni el principio, ni cuántas lleva. Solo la última. A eso se le llama **cadena de Markov**. Parece poca cosa, y por eso es tan útil: con una tabla pequeña se imitan textos, el tiempo que hará o lo que hace la gente en una web.

**El comienzo se olvida.** Da los pasos que quieras desde «el» o desde «duerme». Al principio se nota por dónde empezó. Después de unas decenas de pasos, ya no: la parte del tiempo que pasa en cada palabra es la misma. Y no es cualquiera. Es lo que salía esa palabra en el texto: «gato» está 3 veces de 16, y la cadena pasa por «gato» 3 de cada 16 veces.

**De dónde sale.** El 23 de enero de 1913, Andréi Markov presentó en San Petersburgo una cuenta rara: había recorrido a mano 20 000 letras de *Eugenio Oneguin*, una novela en verso, apuntando si detrás de una vocal venía otra vocal o una consonante. Quería demostrar que con cosas que dependen unas de otras también se puede contar y predecir. Más de un siglo después, los programas que escriben textos hacen la misma pregunta: **¿qué viene ahora?** La diferencia es que no miran una palabra hacia atrás, sino miles.

```lineas
1: Trae la librería del azar.
3: La tabla, por dónde se empieza, cuántos pasos y la semilla.
4: Un dado propio.
5: El camino empieza con el primer sitio.
6: Una vuelta por paso.
7: La caja del sitio de ahora, y de ella, un papel cualquiera. El sitio nuevo sustituye al viejo.
8: Se apunta.
9: El camino, con un sitio más que pasos.
```

```datos
"el gato ve al ratón . el ratón ve al gato . el gato duerme . el".split()[:16].count("gato") = 3
max(abs(parte - 3 / 16) for desde in ["el", "duerme", "ve"] for donde, parte in repartir_gente({"el": ["gato", "ratón", "gato"], "gato": ["ve", ".", "duerme"], "ve": ["al", "al"], "al": ["ratón", "gato"], "ratón": [".", "ve"], ".": ["el", "el"], "duerme": ["."]}, desde, 60).items() if donde == "gato") < 0.001 = True
```

## Cambiar

Las cajas del ejemplo estaban hechas. **Ahora las hace el programa.** Escribe `aprender`, que recibe un texto con las palabras separadas por espacios y devuelve la tabla: de cada palabra, la lista de las que le han seguido, en el orden en que han salido. La última no tiene a nadie detrás.

```cambiar
funcion: aprender
pista: Este código se queda solo con la última que vino detrás. ¿Cómo se hacía en Representar un grafo para que cada clave guarde una lista que va creciendo?
casos: aprender("a b a c a b") = {"a": ["b", "c", "b"], "b": ["a"], "c": ["a"]}; aprender("el gato ve al ratón . el ratón duerme") = {"el": ["gato", "ratón"], "gato": ["ve"], "ve": ["al"], "al": ["ratón"], "ratón": [".", "duerme"], ".": ["el"]}; aprender("hola") = {}; aprender("sí sí sí") = {"sí": ["sí", "sí"]}
```

```inicio
def aprender(texto):
    palabras = texto.split()
    sigue = {}
    for i in range(len(palabras) - 1):
        sigue[palabras[i]] = [palabras[i + 1]]
    return sigue
```

```solucion
def aprender(texto):
    palabras = texto.split()
    sigue = {}
    for i in range(len(palabras) - 1):
        sigue.setdefault(palabras[i], []).append(palabras[i + 1])
    return sigue
```

Con esto y `encadenar` tienes una máquina de escribir como quien tú quieras. En el laboratorio, pégale un texto largo: un cuento, las recetas de tu abuela, tus mensajes. Cuanto más largo, mejor imita.

## Llevar al límite

```limite
encadenar({"ping": ["pong"], "pong": ["ping"]}, "ping", 0) = ['ping'] | Correcto. Sin pasos, solo está donde empieza.
encadenar({"hola": ["hola"]}, "adiós", 2) = KeyError | Correcto. Esa palabra no está en la tabla, y avisa.
encadenar({"hola": ["mundo"]}, "hola", 3) = KeyError | Falla. «mundo» era la última del texto, y detrás no vino nada. No tiene caja, y se para a medio camino.
{encadenar({"ping": ["pong"], "pong": ["ping"]}, "ping", 1000, semilla)[-1] for semilla in range(50)} = {'ping'} | Falla, si contabas con que el comienzo se olvida. Después de mil pasos todavía se sabe que empezó en «ping».
```

```arreglo
caso: encadenar({"hola": ["mundo"]}, "hola", 3)
pista: Cuando te quedas sin saber cómo seguir una historia, ¿qué haces?
idea: Empezar otra. Si la palabra no tiene caja, se salta a una cualquiera de las que sí la tienen.
prueba: encadenar_sin_atascarse({"hola": ["mundo"]}, "hola", 3) = ['hola', 'mundo', 'hola', 'mundo']; encadenar_sin_atascarse({"a": ["a"]}, "a", 2) = ['a', 'a', 'a']
cuesta: Ese salto no estaba en el texto. Otra manera es acabar ahí la frase, pero entonces no se sabe cuántas palabras van a salir.
```

```arreglado
encadenar_sin_atascarse
```

```arreglo
caso: {encadenar({"ping": ["pong"], "pong": ["ping"]}, "ping", 1000, semilla)[-1] for semilla in range(50)}
pista: Va y viene, siempre igual. ¿Qué haría falta para que alguna vez perdiera el compás?
idea: Saltar de vez en cuando a cualquier sitio, sin mirar la caja: 15 de cada 100 veces. Así funcionaba el primer Google. Imaginaba a alguien que va de página en página pulsando enlaces y que a veces se cansa y abre otra. Las páginas donde más tiempo pasa son las que salen primero.
prueba: sorted({encadenar_con_saltos({"ping": ["pong"], "pong": ["ping"]}, "ping", 100, semilla)[-1] for semilla in range(50)}) = ['ping', 'pong']; len(encadenar_con_saltos({"a": ["b"], "b": ["a"]}, "a", 10, 1)) = 11
cuesta: Con textos no sirve: cada pocas palabras, la frase se rompe. Y si de un sitio no sale nada, sigue fallando: habría que juntarla con el otro arreglo.
```

```arreglado
encadenar_con_saltos
```

**Ya sabes** predecir lo que viene con una tabla de lo que ha venido otras veces, y que a la larga solo cuenta la tabla, y no el comienzo.

**Hoy** se usa en el teclado del móvil, para saber cuánta gente habrá en cada planta de un hospital la semana que viene y para ordenar páginas de internet.

## Variantes

La primera gasta menos memoria. La segunda no tira ningún dado.

### Con los papeles contados

Con un libro entero, la caja de «de» tendría miles de papeles, casi todos repetidos. Basta con apuntar **cuántos** hay de cada uno.

```variante
funcion: encadenar_con_pesos
tipo: Escrita de otra forma
mide: pasos dados = 7; pasos dados = 8
llama: encadenar_con_pesos({uno: {otro: papeles.count(otro) for otro in papeles} for uno, papeles in sigue.items()}, estado, pasos, semilla)
datos: {"sol": ["sol", "sol", "nube"], "nube": ["sol"]}, "sol", 5, 1; {"a": ["b"], "b": ["a"]}, "a", 4, 1
compara: len(una) == len(otra)
iguales: True
```

```predecir
pregunta: Detrás de un día de sol ha venido 3 veces otro de sol y 1 vez uno de nubes. De 400 días de sol, ¿a cuántos les seguirá, más o menos, uno de nubes?
respuesta: 100
comprobar: da round(sum(encadenar_con_pesos({"sol": {"sol": 3, "nube": 1}}, "sol", 1, s)[1] == "nube" for s in range(4000)) / 1000) * 100
si 200: Eso sería con los mismos papeles de cada.
si 1: Ese es el peso. Hay que mirarlo junto al otro.
si 133: No es 1 de cada 3, sino 1 de cada 4.
pista: En total son 4 papeles.
explicacion: 1 de cada 4. Los pesos no tienen que sumar 1 ni 100: `choices` los suma y reparte.
```

```python-nuevo
`.choices()`: Elige de una lista, y unas cosas salen más que otras según los pesos de la segunda lista. Da una lista, aunque solo sea de uno.
```

### Repartir a la gente

En lugar de seguir a una persona, se sigue a mucha a la vez. Se empieza con toda en el mismo sitio. En cada paso, la de cada sitio se reparte entre los que le siguen.

```variante
funcion: repartir_gente
tipo: Otra idea
mide: líneas ejecutadas = todas; líneas ejecutadas = todas
datos: {"sol": ["sol", "sol", "nube"], "nube": ["sol"]}, "sol", 5, 1; {"a": ["b"], "b": ["a"]}, "a", 4, 1
compara: una[-1] in otra
iguales: True
```

```predecir
pregunta: Mil personas están en «a». De ahí, la mitad va a «b» y la otra mitad se queda. De «b» se vuelve siempre a «a». ¿Cuántas hay en «a» después de 2 pasos?
respuesta: 750
comprobar: da round(1000 * repartir_gente({"a": ["a", "b"], "b": ["a"]}, "a", 2)["a"])
si 500: Esas son las que hay después del primer paso.
si 250: Esas son las de «b».
si 1000: Ahí estaban todas al principio.
pista: Después del primer paso hay 500 en cada sitio. ¿A dónde va cada grupo?
explicacion: De las 500 de «a» se quedan 250. Y vuelven las 500 de «b».
```

Es lo mismo que hacía la potencia de matrices con las bicis, en [Potencia de matrices](/fichas/potencia-de-matrices). La tabla son las mismas flechas, escritas de otra forma. Sale el reparto exacto, sin azar. La cadena sirve para inventar **un** caso. Esta, para saber **cuántos** habrá de cada.

### Cuál usar

| Si… | Usa |
|---|---|
| Quieres inventar un texto o un recorrido | `encadenar`, con la tabla que hace `aprender` |
| Hay cosas que no llevan a ningún lado | `encadenar_sin_atascarse`, un arreglo de «Llevar al límite» |
| Buscas qué sitio es más importante | `encadenar_con_saltos`, el otro, o `nx.pagerank`: lo que sigue, «En la práctica» |
| Tienes porcentajes, o el texto es enorme | `encadenar_con_pesos` |
| Quieres saber cuántos habrá en cada sitio | `repartir_gente`, sin azar |

## En la práctica

Para inventar textos, el bucle se escribe a mano. Para saber a dónde va a parar la gente, es una matriz, o una red.

### Lo que se usa

```python
import networkx as nx
import scipy

paginas = nx.DiGraph(
    {
        "inicio": ["tienda", "blog"],
        "tienda": ["inicio"],
        "blog": ["inicio", "tienda"],
    }
)
{pagina: round(parte, 2) for pagina, parte in nx.pagerank(paginas).items()}
```

```salida
{'inicio': 0.43, 'tienda': 0.33, 'blog': 0.23}
```

```python-nuevo
`nx.DiGraph()`: Una red en la que las flechas van en un solo sentido. No guarda flechas repetidas: si en tus cajas hay papeles repetidos, usa `nx.MultiDiGraph()`.
`nx.pagerank()`: Qué parte del tiempo pasa en cada sitio alguien que va al azar, con un salto de vez en cuando.
```

`scipy` no se usa a la vista, pero `pagerank` la necesita por dentro: por eso se trae. De cada cien visitas, a la larga, 43 están en «inicio». Es lo que calcula `encadenar_con_saltos`, pero sin azar.

### Qué hace distinto

`pagerank` no camina: reparte a la gente una y otra vez, como `repartir_gente`, hasta que el reparto deja de cambiar. Lleva los saltos puestos, y si de una página no sale nada, reparte a esa gente entre todas. Así ninguno de los dos fallos de «Llevar al límite» le afecta.

### Cuánto se gana

```ventaja
pregunta: Repartir gente entre 1000 sitios, cada uno con diez salidas. ¿Cuánto más rápido será NumPy, con una tabla de 1000 por 1000?
una: round(sum(repartir_gente(sigue, 0, 50).values()), 6)
otra: round(repartir(tabla, 50), 6)
crece: sitios
con: 10, 100, 1000
hasta: 2000
importa: import random
importa: import numpy as np
importa: from algoritmos.variantes import repartir_gente
importa: def repartir(tabla, pasos):
importa:     gente = np.zeros(len(tabla))
importa:     gente[0] = 1
importa:     for _ in range(pasos):
importa:         gente = tabla @ gente
importa:     return float(gente.sum())
prepara: sigue = {uno: [random.randrange(n) for _ in range(10)] for uno in range(n)}
prepara: tabla = np.array([[sigue[uno].count(otro) / 10 for uno in sigue] for otro in sigue])
da: 0.5 a 60
al crecer: se detiene
explicacion: Unas pocas veces, y menos que con cien. La tabla tiene un millón de huecos, y casi todos son ceros: la tuya ni los mira. Con las páginas de internet, una tabla así no cabría en ningún ordenador. Para eso están las tablas que solo guardan lo que no es cero, como las de `scipy.sparse`.
```

### Qué límites quita

```destinos
encadenar({"hola": ["mundo"]}, "hola", 3) = KeyError → {uno: round(parte, 2) for uno, parte in nx.pagerank(nx.DiGraph({"hola": ["mundo"]})).items()} = {'hola': 0.35, 'mundo': 0.65} | Desaparece | De donde no sale nada, `pagerank` salta a cualquiera.
{encadenar({"ping": ["pong"], "pong": ["ping"]}, "ping", 1000, semilla)[-1] for semilla in range(50)} = {'ping'} → {uno: round(parte, 2) for uno, parte in nx.pagerank(nx.DiGraph({"ping": ["pong"], "pong": ["ping"]})).items()} = {'ping': 0.5, 'pong': 0.5} | Desaparece | Con los saltos, da igual por cuál se empiece.
```

### Una costumbre: guardar lo aprendido en un archivo

Aprender de un libro tarda. Usar lo aprendido, no. Así que se aprende una vez, se guarda y se carga cuando haga falta:

```python
import json
from pathlib import Path

sigue = {"el": ["gato", "ratón", "gato"], "gato": ["duerme"]}
archivo = Path("aprendido.json")
archivo.write_text(json.dumps(sigue, ensure_ascii=False))
print(archivo.read_text())
json.loads(archivo.read_text()) == sigue
```

```salida
{"el": ["gato", "ratón", "gato"], "gato": ["duerme"]}
True
```

```python-nuevo
`from pathlib import Path`: Un archivo, por su nombre.
`.write_text()`: Guarda un texto en el archivo. Si ya existía, lo cambia entero.
`.read_text()`: El texto que hay en el archivo.
`json.dumps()`: Convierte listas y diccionarios en un texto. Con `ensure_ascii=False`, las tildes se leen bien.
```

JSON es texto: se puede abrir, leer y corregir a mano. Tiene una pega. Las claves se guardan siempre como textos, así que un `1` vuelve convertido en `"1"`. Así trabajan también los programas grandes que escriben: se entrenan una vez, durante meses, y lo que se usa después es el archivo.

### Cuándo escribir la tuya

Cuando quieras inventar algo que se parezca a lo que tienes: nombres, melodías, días de prueba para una simulación. Son diez líneas, y la gracia está en elegir bien qué es un sitio. ¿Una letra, una palabra o dos?

## Resolver

Cuatro problemas, de menos a más, y al final una función con un fallo, para romperla. No hacen falta para seguir.

### La página más visitada

Tienes los enlaces de una web: de cada página, a cuáles lleva. Escribe `la_mas_visitada`, que recibe los enlaces, por qué página se empieza, cuántos pasos da alguien pulsando al azar y la semilla. Devuelve **la página por la que más veces pasa**. De todas las páginas sale algún enlace.

```problema
clase: Usarlo
casos: la_mas_visitada({"a": ["d"], "b": ["a"], "c": ["a"], "e": ["a"], "d": ["d", "d", "a"]}, "b", 3000, 1) = "d"; la_mas_visitada({"inicio": ["tienda", "blog"], "tienda": ["inicio"], "blog": ["inicio"]}, "blog", 2000, 2) = "inicio"; la_mas_visitada({"y": ["z", "p", "q", "r"], "z": ["y"], "p": ["x"], "q": ["x"], "r": ["x"], "x": ["y"]}, "y", 3000, 1) = "y"; la_mas_visitada({"x": ["x"]}, "x", 5, 1) = "x"; la_mas_visitada({"a": ["b"], "b": ["c"], "c": ["c", "c", "b"]}, "a", 2000, 3) = "c"
pista: Este código da la que más enlaces recibe. Pero no es lo mismo que te enlace una página donde no entra nadie que una donde está todo el mundo.
pista: Haz el camino con `encadenar` y cuenta cuántas veces sale cada página. `Counter` las cuenta, y `.most_common(1)` da la primera.
```

```empieza
from collections import Counter


def la_mas_visitada(enlaces, desde, pasos, semilla=None):
    cuenta = Counter()
    for lleva in enlaces.values():
        for pagina in lleva:
            cuenta[pagina] += 1
    return cuenta.most_common(1)[0][0]
```

```resuelto
from collections import Counter


def la_mas_visitada(enlaces, desde, pasos, semilla=None):
    camino = encadenar(enlaces, desde, pasos, semilla)
    return Counter(camino).most_common(1)[0][0]
```

Contar enlaces se engaña fácil: basta con crear mil páginas vacías que enlacen a la tuya. Contando visitas, a esas mil casi no entra nadie, y su enlace vale muy poco.

### Mirar dos palabras atrás

Con una sola palabra de memoria, las frases se pierden enseguida. Escribe `aprender_de_dos`, que recibe un texto y devuelve la tabla de **cada dos palabras seguidas**: la clave es la pareja `(una, otra)`, y el valor, la lista de las que han venido detrás.

```problema
clase: Usarlo
casos: aprender_de_dos("la gata come y la gata duerme") = {("la", "gata"): ["come", "duerme"], ("gata", "come"): ["y"], ("come", "y"): ["la"], ("y", "la"): ["gata"]}; aprender_de_dos("a a a a") = {("a", "a"): ["a", "a"]}; aprender_de_dos("hola mundo") = {}; aprender_de_dos("uno dos tres") = {("uno", "dos"): ["tres"]}
pista: Este código mira una palabra y la siguiente. Ahora la clave son dos. ¿Hasta dónde llega el `range`?
pista: La clave es `(palabras[i], palabras[i + 1])`, y lo que se apunta, `palabras[i + 2]`. Las dos últimas no tienen a nadie detrás.
```

```empieza
def aprender_de_dos(texto):
    palabras = texto.split()
    sigue = {}
    for i in range(len(palabras) - 1):
        sigue.setdefault(palabras[i], []).append(palabras[i + 1])
    return sigue
```

```resuelto
def aprender_de_dos(texto):
    palabras = texto.split()
    sigue = {}
    for i in range(len(palabras) - 2):
        pareja = (palabras[i], palabras[i + 1])
        sigue.setdefault(pareja, []).append(palabras[i + 2])
    return sigue
```

Con dos palabras de memoria, las frases suenan mucho mejor. Con cinco, suenan perfectas, porque copia el texto tal cual: casi ningún grupo de cinco sale dos veces, y solo hay un papel en cada caja. Más memoria necesita muchísimo más texto. Ese problema lo resolvieron los programas de ahora, que no buscan la misma frase, sino una parecida.

### En qué idioma está

Un texto sale de una tabla. ¿Y si tienes el texto y quieres saber **de qué tabla salió**? Escribe `que_idioma`, que recibe un texto y un diccionario con una muestra de cada idioma. Primero se parte el texto en parejas de letras seguidas: «hola» son `ho`, `ol` y `la`. Gana el idioma en cuya muestra están más de esas parejas, y da igual cuántas veces esté cada una. Los espacios cuentan como una letra.

```problema
clase: Darle la vuelta
casos: que_idioma("la plaza", {"español": "la casa de la playa", "inglés": "the house on the beach"}) = "español"; que_idioma("then she", {"español": "la casa de la playa", "inglés": "the house on the beach"}) = "inglés"; que_idioma("hat", {"uno": "ah ta", "otro": "xx hat"}) = "otro"; que_idioma("bababa", {"uno": "abcde", "otro": "xxba"}) = "otro"; que_idioma("lalala s", {"uno": "a si no", "otro": "la"}) = "otro"; que_idioma("xhax", {"uno": "zz xh", "otro": "qq ha ax"}) = "otro"; que_idioma("a b c", {"uno": "abc", "otro": "a c"}) = "otro"; que_idioma("casa", {"uno": "ca ca ca ca", "otro": "la casa"}) = "otro"
pista: Este código mira cuántas letras están en la muestra. Casi todos los idiomas usan las mismas letras. Lo que cambia es cuál va detrás de cuál.
pista: Recorre el texto de dos en dos: `texto[i : i + 2]`. Cuenta cuántas de esas parejas están en la muestra, y quédate con el idioma que más tenga.
```

```empieza
def que_idioma(texto, muestras):
    def se_parece(idioma):
        return sum(letra in muestras[idioma] for letra in texto)

    return max(muestras, key=se_parece)
```

```resuelto
def que_idioma(texto, muestras):
    def se_parece(idioma):
        parejas = [texto[i : i + 2] for i in range(len(texto) - 1)]
        return sum(pareja in muestras[idioma] for pareja in parejas)

    return max(muestras, key=se_parece)
```

En español, detrás de una `q` viene siempre una `u`, y casi ninguna palabra acaba en `t`. Con una muestra larga y tres letras en lugar de dos, acierta con una sola frase. Así funcionan muchos programas que detectan en qué idioma está un texto.

### Inventar nombres

Escribe `inventar`, que recibe una lista de nombres y la semilla, y devuelve **uno que se les parezca**. A veces saldrá uno de la lista, y está bien. Se hace letra a letra: se aprende qué letra viene detrás de cada una, cuáles empiezan un nombre y cuándo se acaba.

```problema
clase: Combinarlo
casos: inventar(["sol"], 1) = "sol"; sorted({inventar(["sol", "sal"], s) for s in range(50)}) = ["sal", "sol"]; {inventar(["leo", "luz"], s)[0] for s in range(50)} = {"l"}; {inventar(["leo", "luz"], s)[-1] for s in range(50)} = {"o", "z"}; any(inventar(["marta", "carmen"], s) not in ("marta", "carmen") for s in range(50)) = True; sorted({inventar(["ab", "b"], s) for s in range(50)}) = ["ab", "b"]; "a" in {inventar(["ana"], s) for s in range(50)} = True; sum(inventar(["sol", "sol", "sol", "mar"], s)[0] == "s" for s in range(200)) > 120 = True
pista: Este código elige bien la primera letra, pero no sabe cuándo parar: siempre pone tres. Hace falta una señal de fin.
pista: Pon una marca delante y otra detrás de cada nombre: `"<sol>"`. La tabla aprende también qué letras vienen detrás de `<`, y de cuáles se pasa a `>`. Empieza en `<` y para al llegar a `>`.
```

```empieza
import random


def inventar(nombres, semilla=None):
    suerte = random.Random(semilla)
    sigue = {}
    for nombre in nombres:
        for i in range(len(nombre) - 1):
            sigue.setdefault(nombre[i], []).append(nombre[i + 1])
    letra = suerte.choice([nombre[0] for nombre in nombres])
    nuevo = letra
    for _ in range(2):
        letra = suerte.choice(sigue.get(letra, [letra]))
        nuevo += letra
    return nuevo
```

```resuelto
import random


def inventar(nombres, semilla=None):
    suerte = random.Random(semilla)
    sigue = {}
    for nombre in nombres:
        letras = f"<{nombre}>"
        for i in range(len(letras) - 1):
            sigue.setdefault(letras[i], []).append(letras[i + 1])
    nuevo = ""
    letra = suerte.choice(sigue["<"])
    while letra != ">":
        nuevo += letra
        letra = suerte.choice(sigue[letra])
    return nuevo
```

Las marcas de principio y de fin son el truco: convierten «cuándo empezar» y «cuándo parar» en una letra más, y el programa no necesita ningún caso especial. Prueba con pueblos, con medicinas o con dragones. Con veinte nombres ya salen algunos que engañan a cualquiera.

### Sin repetidos

Quien la escribió vio papeles repetidos en las cajas, y pensó que sobraban. En los cuatro casos de abajo acierta.

```rompe
casos: encadenar({"a": ["b"], "b": ["c"], "c": ["a"]}, "a", 4, 1) = ['a', 'b', 'c', 'a', 'b']; encadenar({"rojo": ["verde", "verde"], "verde": ["rojo"]}, "rojo", 3, 1) = ['rojo', 'verde', 'rojo', 'verde']; encadenar({"x": ["x", "y"], "y": ["x", "y"]}, "y", 5, 3) = ['y', 'x', 'x', 'y', 'y', 'x']; encadenar({"sol": ["nube", "sol"], "nube": ["sol"]}, "sol", 6, 2) = ['sol', 'nube', 'sol', 'nube', 'sol', 'nube', 'sol']
rompe: {"a": ["a", "a", "b"], "b": ["a"]}, "a", 5, 1
vale: isinstance(sigue, dict) and estado in sigue and all(lista and all(otro in sigue for otro in lista) for lista in sigue.values()) and 0 <= pasos <= 1000 | En la tabla, todo lo que sale en una lista tiene que tener también la suya, y se empieza en algo que esté.
pista: ¿En cuáles de las tablas de arriba hay una caja con papeles repetidos y con otros distintos?
pista: En ninguna. Haz una caja con dos papeles iguales y uno diferente.
```

```rota
import random


def encadenar(sigue, estado, pasos, semilla=None):
    suerte = random.Random(semilla)
    camino = [estado]
    for _ in range(pasos):
        estado = suerte.choice(sorted(set(sigue[estado])))
        camino.append(estado)
    return camino
```

Los repetidos no sobraban: eran lo aprendido. Sin ellos, lo que salió cien veces y lo que salió una pesan igual, y el texto que inventa es mucho más raro. Y como solo inventa frases, nadie nota el fallo: cada una, por separado, es posible. Hay que contar muchas. Por ahí empezaba esta etapa.
