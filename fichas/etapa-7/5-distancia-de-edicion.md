# Distancia de edición
funcion: distancia
entradas: a = "cero", b = "perro"
resumen: Mide cuánto se parecen dos palabras: cuántos toques de teclado hacen falta para pasar de una a otra.
aprendes: a que Python recuerde por ti, con una línea encima de la función.

## A mano

Alguien ha escrito «cero», y no pega nada en la frase. ¿Quería decir «pero», «cerro» o «perro»? Un corrector propone la que esté **más cerca**, así que hace falta medir. Un toque es una de estas tres cosas: quitar una letra, poner una o cambiarla por otra. **¿Cuántos toques hay de «cero» a «perro»?**

Mira la primera letra de cada una. Son distintas, la c y la p, así que hay que hacer algo:

| Qué haces | Toques | Qué queda por arreglar |
|---|---|---|
| Quitar la c | 1 | «ero» y «perro» |
| Poner una p delante | 1 | «cero» y «erro» |
| Cambiar la c por una p | 1 | «ero» y «erro» |

Sigue por la tercera. La e es la misma en las dos: no cuesta nada, y quedan «ro» y «rro». La r también: quedan «o» y «ro». Ahora vuelven a ser distintas.

**Ahora tú.** Termina ese camino. ¿Cuántos toques llevas? Los otros dos no salen mejor, aunque para estar seguro habría que mirarlos. Después mide de «cero» a «pero», y de «cero» a «cerro». ¿Cuál propondrías?

```respuesta
Falta poner una r, así que ese camino cuesta **2** toques. De «cero» a «pero» hay 1, y de «cero» a «cerro», también 1: **empatan**. La distancia dice cuáles están cerca, y no cuál querías. Para decidir, un corrector mira además qué palabra se usa más y cuál pega en la frase.
```

```datos
distancia("ero", "erro") = 1
distancia("cero", "pero") = 1
distancia("cero", "cerro") = 1
distancia("ero", "perro") = 2
distancia("cero", "erro") = 2
distancia("cero", "perro") = 2
```

## Predecir

La función hace esa tabla: si la primera letra coincide, sigue con el resto, y si no, prueba las tres cosas. No lleva cuaderno, y sin embargo recuerda. Lo hace `@cache`, la línea que hay encima de `def`: antes de cada llamada mira si ya se había contestado lo mismo.

```partes
1-3: Que recuerde lo que ya ha contestado
5-6: Una de las dos se ha acabado
7-8: La misma letra: no cuesta nada
9-11: Las tres cosas que se pueden hacer
12: La mejor de las tres, y un toque más
```

```predecir
pregunta: ¿Cuánto da `distancia("gato", "rata")`?
respuesta: 2
comprobar: da distancia("gato", "rata")
si 1: Con un toque la g pasa a ser una r. Todavía queda la última letra.
si 3: Dos de las cuatro letras ya están en su sitio, y no hay que tocarlas.
si 4: Eso es escribirla de nuevo. Hay letras que se pueden aprovechar.
pista: Ponlas una encima de otra. ¿Qué letras coinciden?
explicacion: La g por una r y la o por una a. La a y la t del medio no se tocan.
```

```repaso
pregunta: ¿Cuánto da `distancia({a}, {b})`?
comprobar: da distancia({a}, {b})
con: "casa", "cosa"; "sol", "mar"; "camion", "avion"; "tren", "tres"; "raton", "carton"; "salir", "reir"; "nevera", "verano"; "sol", "soles"
pista: Busca primero las letras que se pueden dejar como están, en el mismo orden en las dos. Después cuenta lo que hay que hacer con las demás.
explicacion: Es el camino con menos toques, contando igual quitar, poner y cambiar. Una letra que coincide no cuesta nada.
```

## Ejecutar

Cada casilla es una pregunta: lo que queda de la primera palabra, en las filas, y lo que queda de la segunda, en las columnas. Se empieza arriba a la izquierda, con las dos enteras. Hacia abajo se quita una letra, hacia la derecha se pone, y en diagonal se cambia o se deja como está.

Mira lo que pasa cuando se llega a una casilla que ya tiene número. En el último paso, la línea sigue el camino que menos cuesta, y debajo se ve cómo va cambiando la palabra.

```frases
5 si veces[5] == 1: Compara las dos palabras enteras: {a} y {b}.
5 si a == "" and b == "": Otra llamada. No queda nada en ninguna de las dos.
5 si b == "": Otra llamada. De la primera queda {a}, y de la segunda, nada.
5 si a == "": Otra llamada. De la primera no queda nada, y de la segunda, {b}.
5: Otra llamada. Queda por arreglar {a} y {b}.
6 si a == b: No hay nada que hacer: 0 toques.
6 si b == "": Lo que queda sobra. Hay que quitarlo, y son {len(a)}.
6: Lo que queda falta. Hay que ponerlo, y son {len(b)}.
7: Mira la primera letra de cada una: {a[0]} y {b[0]}.
8: Es la misma. No cuesta nada, y sigue con el resto.
9: Son distintas. ¿Y si quita la {a[0]}?
10: Quitándola, después harían falta {quitar}. ¿Y si pone una {b[0]} delante?
11: Poniéndola, después harían falta {poner}. ¿Y si cambia la {a[0]} por una {b[0]}?
12: Cambiándola, {cambiar}. Se queda con lo menor, {min(quitar, poner, cambiar)}, y suma el toque que acaba de dar.
fin si distancia(a, b) == 0: Devuelve 0. Son la misma palabra.
fin si distancia(a, b) == 1: Devuelve 1. Están a un solo toque.
fin: Devuelve {distancia(a, b)}. Con {distancia(a, b)} toques se pasa de {a} a {b}, y con menos no se puede.
```

```pregunta
12 si len(a) > 1 and len(b) > 1 and max(quitar, poner, cambiar) > min(quitar, poner, cambiar) > 0: Después de quitar harían falta {quitar}. Después de poner, {poner}. Después de cambiar, {cambiar}. ¿Cuántos son de {a} a {b}?
opciones: {sorted({min(quitar, poner, cambiar), 1 + min(quitar, poner, cambiar), 1 + max(quitar, poner, cambiar)})}
respuesta: {1 + min(quitar, poner, cambiar)}
comprobar: {devuelve or (quitar if linea == 10 else poner if linea == 11 else cambiar)}
acierto: Lo mejor de las tres, y uno más por el toque que se da ahora.
fallo si dicha == min(quitar, poner, cambiar): Esos son los de después. Falta el de ahora.
fallo: Se puede con menos. Hay otra de las tres que sale mejor.

11 si a == inicio["a"] and b == inicio["b"] and len(a) > 1 and a[1] != b[0]: Va a cambiar la {a[0]} por una {b[0]}. ¿Tiene que calcular lo que falta después?
opciones: {["Sí, hay que calcularlo", "No, ya se sabe"]}
respuesta: {"No, ya se sabe"}
comprobar: {"No, ya se sabe" if linea == 12 else "Sí, hay que calcularlo"}
acierto: Se llega al mismo sitio quitando una y poniendo la otra, y por ahí ya ha pasado.
fallo: Al probar a quitar, después probó a poner. Eso deja las mismas dos palabras que cambiar, y ya está contestado.
```

Ahora escribe tú dos palabras. Prueba con «tren» y «tres»: casi no hay casillas encendidas. ¿Y con dos que no compartan ninguna letra?

## Entender

**Tres vecinas, otra vez.** Es la tabla de la ficha anterior, mirada desde la otra esquina. Quitar una letra es bajar una fila. Poner una es ir a la derecha. Y la diagonal ahora sirve para dos cosas: gratis si la letra es la misma, y con un toque si se cambia.

**Lo hace otra.** Con una tabla hay que pensar en qué orden se rellena. Con llamadas, no: se escribe la pregunta tal cual, y cada una pide lo que necesita. Por eso esta ficha vuelve a ellas. Y el cuaderno ni se ve: lo lleva `@cache`, que contesta por la función cuando ya sabe la respuesta. Si leíste «En la práctica» de la escalera, ya la conoces.

**Qué usa como clave.** Todo lo que recibe la función: aquí, las dos palabras. Es lo que aprendiste con las mesas, y lo hace sola.

**Cuánto se ahorra.** De «cero» a «perro» hay 30 casillas. Sin recordar serían 211 llamadas. Y con palabras un poco más largas ya no hay comparación:

| De… | A… | Toques | Recordando | Sin recordar |
|---|---|---|---|---|
| cero | perro | 2 | 30 | 211 |
| nevera | verano | 4 | 37 | 4315 |
| ordenador | computadora | 6 | 108 | 1 641 818 |

**De dónde viene.** La usó Vladímir Levenshtein en 1965 para códigos que aguantan errores: si a un mensaje le llegan letras de más, de menos o cambiadas, se busca el mensaje válido que está más cerca. Por eso se llama también **distancia de Levenshtein**.

```datos
veces(5, "distancia('cero', 'perro')") = 30
veces(2, "distancia_sin_apuntar('cero', 'perro')") = 211
veces(5, "distancia('nevera', 'verano')") = 37
veces(2, "distancia_sin_apuntar('nevera', 'verano')") = 4315
veces(5, "distancia('ordenador', 'computadora')") = 108
distancia("nevera", "verano") = 4
distancia("ordenador", "computadora") = 6
```

```lineas
1: Trae `cache` de `functools`, una librería que viene con Python.
3: Le pone un cuaderno a la función que viene debajo.
4: Define `distancia`. Recibe las dos palabras.
5: ¿Se ha acabado alguna de las dos?
6: Entonces solo queda quitar lo que sobra o poner lo que falta: un toque por letra. Una de las dos mide 0, así que sumarlas da lo que mide la otra.
7: ¿Empiezan por la misma letra?
8: No hay nada que hacer con ella. Lo que cueste el resto.
9: Si se quita la primera de `a`, ¿cuánto cuesta lo que queda?
10: Si se pone delante la primera de `b`, esa letra ya está arreglada. Queda `a` entera, y `b` sin ella.
11: Si se cambia una por otra, quedan las dos sin su primera letra.
12: Un toque, y lo mejor de las tres.
```

```python-nuevo
`from functools import cache`: Trae `cache` de una librería que viene con Python.
`@cache`: Va en la línea de encima de `def`. Es un **decorador**: cambia cómo se comporta la función sin tocar su código. Este le pone un cuaderno, y la clave son los datos que recibe. Por eso valen los números, los textos y las tuplas, pero no las listas.
```

## Cambiar

Al escribir deprisa es fácil cruzar dos letras: «froma» en lugar de «forma». Para la oficial son dos toques, y para quien escribe es uno solo. Escribe `con_cruces`, en la que dar la vuelta a dos letras seguidas cuenta como un toque.

```cambiar
funcion: con_cruces
pista: Es una cuarta cosa que se puede hacer, pero no siempre: solo si la primera de `a` es la segunda de `b`, y al revés. ¿Qué queda después de cada palabra?
casos: con_cruces("froma", "forma") = 1; con_cruces("cero", "perro") = 2; con_cruces("casa", "csaa") = 1; con_cruces("ab", "ba") = 1; con_cruces("amar", "mesa") = 4; con_cruces("mesa", "amar") = 4; con_cruces("badc", "abcd") = 2; con_cruces("a", "") = 1; con_cruces("a", "b") = 1
```

```inicio
from functools import cache


@cache
def con_cruces(a, b):
    if a == "" or b == "":
        return len(a) + len(b)
    if a[0] == b[0]:
        return con_cruces(a[1:], b[1:])
    quitar = con_cruces(a[1:], b)
    poner = con_cruces(a, b[1:])
    cambiar = con_cruces(a[1:], b[1:])
    return 1 + min(quitar, poner, cambiar)
```

```solucion
from functools import cache


@cache
def con_cruces(a, b):
    if a == "" or b == "":
        return len(a) + len(b)
    if a[0] == b[0]:
        return con_cruces(a[1:], b[1:])
    quitar = con_cruces(a[1:], b)
    poner = con_cruces(a, b[1:])
    cambiar = con_cruces(a[1:], b[1:])
    mejor = min(quitar, poner, cambiar)
    if len(a) > 1 and len(b) > 1 and a[0] == b[1] and a[1] == b[0]:
        mejor = min(mejor, con_cruces(a[2:], b[2:]))
    return 1 + mejor
```

Con estas ya son cuatro cosas: quitar, poner, cambiar y cruzar. En 1964 un investigador de IBM, Fred Damerau, contó que más de ocho de cada diez palabras mal escritas tenían uno solo de esos cuatro errores.

## Llevar al límite

```limite
distancia("", "sol") = 3 | Correcto. No hay nada, y hay que poner las tres.
distancia("sol", "sol") = 0 | Correcto. Una palabra está a 0 de sí misma.
distancia("Árbol", "arbol") = 1 | Falla, si lo que buscas es la misma palabra. Para Python, «Á» y «a» son letras distintas.
distancia("ja" * 600, "no") = RecursionError | Falla. Recordar ahorra llamadas, pero no evita que unas esperen a otras. Con 1200 letras tendrían que esperar más de mil a la vez, y no caben.
```

```arreglo
caso: distancia("Árbol", "arbol")
pista: ¿Qué harías con las dos palabras antes de medir?
idea: Pasarlas a minúsculas y quitarles las tildes. La ñ se queda: no es una n con tilde, es otra letra.
prueba: distancia_sin_tildes("Árbol", "arbol") = 0; distancia_sin_tildes("CAMIÓN", "camion") = 0; distancia_sin_tildes("año", "ano") = 1; distancia_sin_tildes("cero", "perro") = 2
cuesta: Ya no ve las faltas de tildes. Para buscar en una agenda es lo que quieres. Para corregir un texto, no.
```

```arreglado
distancia_sin_tildes
```

```arreglo
caso: distancia("ja" * 600, "no")
pista: Con las monedas no había llamadas. ¿Por dónde se empezaba?
idea: Rellenar la tabla de abajo arriba, desde las palabras vacías. Las tres vecinas ya están cuando hacen falta, y nadie espera a nadie.
prueba: distancia_con_tabla("ja" * 600, "no") = 1200; distancia_con_tabla("cero", "perro") = 2; distancia_con_tabla("", "") = 0
cuesta: Rellena todas las casillas, también las que nadie iba a pedir. Con «tren» y «tres» son 25, y la oficial solo mira 7.
```

```arreglado
distancia_con_tabla
```

```datos
veces(5, "distancia('tren', 'tres')") = 7
```

**Ya sabes** hacer que una función recuerde sin tocarla, y medir cuánto se parecen dos textos.

**Hoy** lo hace el propio Python. Si escribes `pritn(3)`, el error termina con «Did you mean: 'print'?». Para saberlo mide la distancia entre lo que has escrito y los nombres que conoce, y propone el más cercano. Lleva un tope, como la segunda variante: si no hay ninguno cerca, se calla.

## Variantes

La primera es la oficial sin su primera línea, para ver qué hacía. La segunda tampoco recuerda nada, y no le hace falta, porque sabe cuándo rendirse.

### Sin recordar

Letra por letra, el mismo código. Solo falta `@cache`.

```variante
funcion: distancia_sin_apuntar
tipo: Punto de partida
mide: llamadas = 5; llamadas = 2
datos: "tren", "tres"; "cero", "perro"; "nevera", "verano"
iguales: len(a) + len(b) <= 14
```

```predecir
pregunta: De «cero» a «cerro» solo falta una r. ¿Cuántas veces se llama sin recordar?
respuesta: 8
comprobar: veces 2 distancia_sin_apuntar("cero", "cerro")
si 211: Esas son con «perro». Aquí las tres primeras letras coinciden, y no hay que probar nada con ellas.
si 1: Hay que recorrer también las letras que coinciden, y cada una es una llamada.
si 4: Hay una por cada letra que coincide y la primera. Faltan las de cuando ya no coinciden.
pista: Cuatro llamadas llevan hasta «o» y «ro». Ahí se prueban tres cosas. ¿Alguna de las tres sigue?
explicacion: Cuatro para llegar hasta «o» y «ro», y las tres que se prueban ahí. Poner la r deja «o» y «o», que coinciden, y hace falta una más.
```

Con dos palabras que casi coinciden no se nota nada. Se dispara cuando son distintas desde el comienzo, y eso es lo que pasa casi siempre al buscar en un diccionario.

### Rendirse a tiempo

Un corrector no necesita saber que «cero» está a 9 toques de «computadora». Le basta con «está lejos». Esta recibe un **tope**, y cada toque gasta uno. Si se acaban, contesta infinito y no sigue por ahí.

```variante
funcion: distancia_con_tope
tipo: Para casos difíciles
mide: llamadas = 5; llamadas = 4
datos: "cero", "perro"; "ordenador", "computadora"; "sol", "mar"
iguales: distancia(a, b) <= 2
```

```predecir
pregunta: Con un tope de 0, ¿cuántas veces se llama para comparar «sol» y «mar»?
respuesta: 4
comprobar: veces 4 distancia_con_tope("sol", "mar", 0)
si 1: La primera ve que son distintas y prueba las tres cosas. Cada una es una llamada.
si 3: Falta contar la primera, la que haces tú.
si 0: Para saber que no llega tiene que empezar.
pista: La s y la m son distintas, así que prueba tres cosas. ¿Con qué tope llama a cada una?
explicacion: La primera, y tres más con un tope de −1, que se rinden nada más entrar.
```

Compara la segunda fila: 108 llamadas la oficial, y esta 41, sin recordar nada. Aunque las palabras sean el doble de largas, apenas hace más: con dos toques no se puede ir muy lejos. Muchas veces la mejor manera de tardar menos no es calcular más deprisa, sino no calcular lo que no te interesa.

### Cuál usar

| Si… | Usa |
|---|---|
| Las palabras son cortas, y quieres la distancia justa | `distancia` |
| Solo te interesan las que están cerca | `distancia_con_tope` |
| Son textos largos | `distancia_con_tabla`, un arreglo de «Llevar al límite» |
| Las tildes y las mayúsculas dan igual | `distancia_sin_tildes`, el otro arreglo |
| Quieres ver qué pasa si no se recuerda | `distancia_sin_apuntar` |
| Son palabras escritas deprisa | `con_cruces`, la de «Cambiar» |
| La palabra está a medio escribir | `mientras_escribe`, un problema de «Resolver» |
| Solo quieres la más parecida de una lista | `get_close_matches`, de Python. Es lo que sigue, «En la práctica» |

## En la práctica

`difflib`, la de la ficha anterior, sabe buscar la palabra más parecida de una lista. Y para comparar millones de textos se usa RapidFuzz, que está escrita en C++. Esa no se puede traer a esta página.

### Lo que se usa

```python
from difflib import get_close_matches

palabras = ["ordenar", "ordenador", "orden", "comer"]
get_close_matches("ordenadro", palabras)
```

```salida
['ordenador', 'ordenar', 'orden']
```

```python-nuevo
`get_close_matches()`: Las que más se parecen, de más a menos. Da tres como mucho. Con `n=1` da solo una, y `cutoff` es cuánto se tienen que parecer, de 0 a 1. Si no se dice, 0.6.
```

### Qué hace distinto

No cuenta toques. Mide qué parte de las letras está en trozos comunes, de 0 a 1. Por eso con palabras cortas y largas no hay que cambiar el tope: tres letras mal en «paralelepípedo» son pocas, y en «sol» son todas.

A cambio, no siempre propone lo mismo que tú. Con «cero» pone delante «cerro» y «pero», que para ti están a un toque. Pero con otras palabras el orden cambia. Ninguna de las dos se equivoca: miden cosas distintas.

### Cuánto se gana

```ventaja
pregunta: Para encontrar la más parecida entre 300 palabras, ¿cuánto más rápida será `get_close_matches`?
una: min(palabras, key=lambda p: distancia_con_tabla(escrita, p))
otra: get_close_matches(escrita, palabras, n=1)[0]
crece: palabras
con: 10, 100, 300
hasta: 1000
importa: import random
importa: from difflib import get_close_matches
importa: from algoritmos.variantes import distancia_con_tabla
prepara: palabras = ["".join(random.choice("abcdefghijklmnopqrstuvwxyz") for _ in range(12)) for _ in range(n)]
prepara: escrita = palabras[n // 2][:5] + palabras[n // 2][6:]
da: 1 a 50
al crecer: se detiene
explicacion: Unas diez veces. Las dos miran todas las palabras, así que con más palabras la ventaja casi no cambia. Lo que se ahorra `difflib` es comparar en serio con las que no pueden ganar: antes mira cuántas letras comparten, en cualquier orden, y descarta muchas con eso.
```

### Qué límites quita

```destinos
distancia("Árbol", "arbol") = 1 → get_close_matches("Árbol", ["arbol", "mesa"]) = ['arbol'] | Sigue | La encuentra, porque se parecen mucho. Pero para `difflib` también son letras distintas.
distancia("ja" * 600, "no") = RecursionError → get_close_matches("ja" * 600, ["no"]) = [] | Desaparece | No se llama a sí misma por cada letra. Contesta que no se parecen.
get_close_matches("sol", ["mar"]) = [] | Aparece | Si no hay ninguna parecida, da una lista vacía. Pedirle el primero sin mirar es un error.
```

### Una costumbre: poner un límite a lo que se recuerda

`@cache` no olvida nunca. En un programa que está meses encendido, el cuaderno crece hasta llenar la memoria. `lru_cache` hace lo mismo con un número máximo de hojas, y cuando se acaban tira la que lleva más tiempo sin usarse:

```python
from functools import lru_cache

@lru_cache(maxsize=100)
def cuadrado(n):
    return n * n

for n in [3, 4, 3, 3]:
    cuadrado(n)
cuadrado.cache_info()
```

```salida
CacheInfo(hits=2, misses=2, maxsize=100, currsize=2)
```

```python-nuevo
`from functools import lru_cache`: Como `cache`, pero con un máximo. `@lru_cache(maxsize=100)` guarda solo las 100 que se han usado hace menos.
`.cache_info()`: Cuántas veces ha contestado de memoria, `hits`; cuántas ha tenido que calcular, `misses`; el máximo, y cuántas guarda ahora.
`.cache_clear()`: Borra el cuaderno.
```

`cache_info` dice además si merece la pena. Si casi todo son `misses`, las preguntas no se repiten, y el cuaderno solo ocupa sitio.

### Cuándo escribir la tuya

Cuando los toques no cuesten todos lo mismo. Equivocarse con la tecla de al lado es más fácil que con una de la otra punta, y confundir la b con la v es más fácil todavía. Eso es una línea en tu función, y en una librería, muchas veces, no se puede.

## Resolver

Cuatro problemas, de menos a más, y al final una función con un fallo, para romperla. No hacen falta para seguir.

### Solo quitar y poner

Un programa antiguo no sabe cambiar una letra por otra: la quita, y después pone la nueva. Son dos toques. Escribe `sin_cambiar`, que dice cuántos le hacen falta. No necesitas ninguna función recursiva nueva.

```problema
clase: Usarlo
casos: sin_cambiar("cero", "perro") = 3; sin_cambiar("casa", "cosa") = 2; sin_cambiar("sol", "sol") = 0; sin_cambiar("", "abc") = 3; sin_cambiar("ABCD", "BXDA") = 4; sin_cambiar("abc", "") = 3
pista: Este código cuenta como un toque lo que ahora son dos. Piensa en las letras que **no** se tocan. ¿Qué función las encuentra?
pista: Las que dejas quietas son `subsecuencia(a, b)`. Todas las demás de `a` se quitan, y todas las demás de `b` se ponen.
```

```empieza
def sin_cambiar(a, b):
    return distancia(a, b)
```

```resuelto
def sin_cambiar(a, b):
    quietas = len(subsecuencia(a, b))
    return (len(a) - quietas) + (len(b) - quietas)
```

Son las marcas de la ficha anterior, los − y los +. Las dos fichas son el mismo problema, y lo único que las separa es si se permite cambiar.

### Mientras escribes

Un buscador propone palabras antes de que termines. Si llevas escrito «prog», «programa» va perfecta: no hay ningún error, solo falta el final. Escribe `mientras_escribe`, que recibe lo escrito y una palabra, y dice cuántos errores hay hasta ahora. Lo que falta por escribir no cuenta.

```problema
clase: Darle la vuelta
casos: mientras_escribe("prog", "programa") = 0; mientras_escribe("pog", "programa") = 1; mientras_escribe("solar", "sol") = 2; mientras_escribe("", "sol") = 0; mientras_escribe("casa", "cosa") = 1; mientras_escribe("vaca", "barco") = 3; mientras_escribe("xyz", "") = 3
pista: Este código dice que «prog» está a 4 de «programa». Todo lo de en medio está bien. ¿Dónde se cuentan esas 4?
pista: En el caso base. Si se ha acabado lo escrito, ya no hay errores. Y si se ha acabado la palabra, lo que sobra sí son errores. Son dos casos distintos.
```

```empieza
from functools import cache


@cache
def mientras_escribe(a, b):
    if a == "" or b == "":
        return len(a) + len(b)
    if a[0] == b[0]:
        return mientras_escribe(a[1:], b[1:])
    quitar = mientras_escribe(a[1:], b)
    poner = mientras_escribe(a, b[1:])
    cambiar = mientras_escribe(a[1:], b[1:])
    return 1 + min(quitar, poner, cambiar)
```

```resuelto
from functools import cache


@cache
def mientras_escribe(a, b):
    if a == "":
        return 0
    if b == "":
        return len(a)
    if a[0] == b[0]:
        return mientras_escribe(a[1:], b[1:])
    quitar = mientras_escribe(a[1:], b)
    poner = mientras_escribe(a, b[1:])
    cambiar = mientras_escribe(a[1:], b[1:])
    return 1 + min(quitar, poner, cambiar)
```

No has tocado el algoritmo. En una función recursiva, el caso base decide qué pregunta se está contestando.

### Clientes repetidos

En la lista de una tienda hay gente apuntada dos veces, con el nombre escrito de otra manera. Escribe `posibles_repetidos`, que devuelve las parejas de nombres que están a uno o dos toques, o a ninguno. Las mayúsculas dan igual. Cada pareja, en el orden de la lista.

```problema
clase: Combinarlo
casos: posibles_repetidos(["Marta Ruiz", "Luis Mora", "Marta Riz"]) = [["Marta Ruiz", "Marta Riz"]]; posibles_repetidos(["ANA GIL", "Ana Gil"]) = [["ANA GIL", "Ana Gil"]]; posibles_repetidos(["Marta Ruiz", "Marta Riz", "Mario Ruiz"]) = [["Marta Ruiz", "Marta Riz"], ["Marta Ruiz", "Mario Ruiz"]]; posibles_repetidos(["Pedro"]) = []; posibles_repetidos([]) = []; posibles_repetidos(["Juan Soler", "Iván Mora"]) = []
pista: Este código solo encuentra los que son iguales del todo. ¿Con qué los comparas? Ojo con «ANA GIL»: hay cuatro letras distintas.
pista: `distancia(a.lower(), b.lower()) <= 2`. En la lista van los nombres como estaban, sin tocar.
```

```empieza
def posibles_repetidos(nombres):
    parejas = []
    for i in range(len(nombres)):
        for j in range(i + 1, len(nombres)):
            if nombres[i] == nombres[j]:
                parejas.append([nombres[i], nombres[j]])
    return parejas
```

```resuelto
def posibles_repetidos(nombres):
    parejas = []
    for i in range(len(nombres)):
        for j in range(i + 1, len(nombres)):
            if distancia(nombres[i].lower(), nombres[j].lower()) <= 2:
                parejas.append([nombres[i], nombres[j]])
    return parejas
```

Marta Ruiz y Mario Ruiz seguramente son dos personas. Y con nombres cortos es peor: «Eva» y «Ana» están a dos toques. La función propone, y alguien tiene que decidir. Por eso se llama **posibles**.

### Qué hay que cambiar

Saber que son dos toques ayuda poco si no se sabe cuáles. Escribe `que_cambiar`, que devuelve la lista de instrucciones para pasar de una palabra a otra, en orden: `"quita x"`, `"pon x"` o `"cambia x por y"`. En los casos de abajo solo hay una lista más corta que las demás.

```problema
clase: Combinarlo
casos: que_cambiar("cero", "perro") = ["cambia c por p", "pon r"]; que_cambiar("casa", "cosa") = ["cambia a por o"]; que_cambiar("sol", "soles") = ["pon e", "pon s"]; que_cambiar("plato", "pato") = ["quita l"]; que_cambiar("", "") = []; que_cambiar("camion", "avion") = ["quita c", "cambia m por v"]; que_cambiar("no", "") = ["quita n", "quita o"]
pista: Este código cuenta los toques. Donde devuelve un número, tiene que devolver una lista de ese largo. ¿Qué lista va en el caso base? Son dos, según cuál se haya acabado.
pista: Donde sumaba 1, pon la instrucción delante: `["quita " + a[0]] + que_cambiar(a[1:], b)`. Haz las tres listas, y quédate con la más corta: `min([quitar, poner, cambiar], key=len)`. Con `key=len` se compara lo largas que son.
```

```empieza
def que_cambiar(a, b):
    if a == "" or b == "":
        return len(a) + len(b)
    if a[0] == b[0]:
        return que_cambiar(a[1:], b[1:])
    quitar = que_cambiar(a[1:], b)
    poner = que_cambiar(a, b[1:])
    cambiar = que_cambiar(a[1:], b[1:])
    return 1 + min(quitar, poner, cambiar)
```

```resuelto
def que_cambiar(a, b):
    if a == "":
        return ["pon " + letra for letra in b]
    if b == "":
        return ["quita " + letra for letra in a]
    if a[0] == b[0]:
        return que_cambiar(a[1:], b[1:])
    quitar = ["quita " + a[0]] + que_cambiar(a[1:], b)
    poner = ["pon " + b[0]] + que_cambiar(a, b[1:])
    cambiar = [f"cambia {a[0]} por {b[0]}"] + que_cambiar(a[1:], b[1:])
    return min([quitar, poner, cambiar], key=len)
```

En la ficha anterior se hacía volviendo por la tabla. Aquí la lista viaja con la respuesta, y no hace falta volver. Es más corto de escribir y gasta más memoria: elige según lo largo que sea el texto.

### Tres palabras que salen bien

Quien escribió esta versión pensó que bastaba con ponerlas una encima de otra, contar las letras que no coinciden y sumar las que sobran. En los tres casos de abajo acierta.

```rompe
casos: distancia("casa", "cosa") = 1; distancia("sol", "soles") = 2; distancia("gato", "pato") = 1
vale: isinstance(a, str) and isinstance(b, str) | Los dos datos tienen que ser textos, entre comillas.
rompe: "cero", "perro"
pista: En los tres casos, cada letra que se aprovecha está en el mismo sitio en las dos palabras. ¿Y si no lo está?
pista: Quita una letra de una palabra larga, por el comienzo o por el medio. ¿Qué pasa con todas las que van detrás?
```

```rota
def distancia(a, b):
    distintas = 0
    for una, otra in zip(a, b):
        if una != otra:
            distintas += 1
    return distintas + abs(len(a) - len(b))
```

Basta una letra de más al comienzo para que todas las de detrás se corran un sitio, y entonces no coincide ninguna. Con «cero» y «perro» cuenta 3, y eran 2.

Los tres casos tenían el cambio en una letra suelta o al final. Cuando algo compara posición a posición, prueba con una **corrida**: la misma cosa, desplazada un sitio.
