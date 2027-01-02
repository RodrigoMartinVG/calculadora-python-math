# Operaciones con conjuntos
funcion: interseccion
entradas: a = [12, 27, 5, 40, 33], b = [27, 3, 40, 19, 8]
columnas: x, comunes
resumen: Encuentra lo que está en dos listas a la vez, preguntando a un conjunto.
aprendes: a usar un conjunto, que dice si algo está sin buscarlo, y a elegir dónde guardar cada cosa.
siguiente: Un conjunto junta lo que es igual. En la próxima, tú decides qué quiere decir «igual», y de esa decisión salen los grupos.

## A mano

A tu colección le faltan cinco cromos: el 12, el 27, el 5, el 40 y el 33. Una amiga tiene cinco repetidos: el 27, el 3, el 40, el 19 y el 8. **¿Cuáles te puede dar?**

Con cinco es fácil. Coges el 12 y miras los de tu amiga uno por uno: no está. Coges el 27, y sale el primero. En total, 19 miradas. Pero con 500 que te faltan y 500 repetidos serían cientos de miles.

Tu amiga tiene una idea mejor. Guarda los repetidos en una cajonera con diez cajones, y pone cada uno en el cajón de su **última cifra**. El 27, en el 7. El 40, en el 0. ¿Tiene el 12? Abres el cajón 2: está vacío, así que no. ¿Tiene el 27? Abres el 7, y ahí está. Una mirada por cromo, y ninguna búsqueda.

**Ahora tú.** Sigue con el 5, el 40 y el 33. ¿Cuántos cajones has abierto en total? ¿Qué pasaría si todos los repetidos acabaran en 7?

```respuesta
El 5, no: su cajón está vacío. El 40, sí. El 33, tampoco: en el cajón 3 solo está el 3. Son **5** cajones, uno por cromo.

Si todos acabaran en 7, estarían en el mismo cajón, y habría que volver a mirarlos uno por uno.
```

```datos
interseccion([12, 27, 5, 40, 33], [27, 3, 40, 19, 8]) == {27, 40} = True
5 + 1 + 5 + 3 + 5 = 19
```

## Predecir

`set(b)` hace la cajonera. Se llama **conjunto**, y con `in` se le pregunta si tiene algo. El resultado también es un conjunto.

```partes
2: Los de la segunda lista, en su cajonera
3: Otra, vacía, para los comunes
4-6: Por cada uno de la primera, preguntar si está
7: Los que están en las dos
```

```predecir
pregunta: ¿Cuántos elementos tiene `interseccion([3, 5, 3, 5, 3], [5, 3])`?
respuesta: 2
comprobar: da len(interseccion([3, 5, 3, 5, 3], [5, 3]))
si 5: Los cinco están en la otra lista, sí. Pero un conjunto no guarda dos veces lo mismo.
pista: El resultado es un conjunto. ¿Qué pasa al guardar un 3 en un cajón donde ya hay un 3?
explicacion: El 3 y el 5. Al volver a meter el 3, el conjunto ve que ya lo tiene y no hace nada. **En un conjunto cada cosa está una vez o no está.**
```

```repaso
pregunta: ¿Cuántos elementos tiene `interseccion({a}, {b})`?
comprobar: da len(interseccion({a}, {b}))
con: [1, 2, 2, 3], [2, 3, 3]; [4, 4, 4], [4]; [1, 2, 3], [4, 5]; [7, 8, 9, 7], [9, 8, 7]; [5, 6, 5, 6], [6, 1, 6]; [1, 2, 3, 4, 4], [4, 3, 2, 1]; [2, 9, 2], [9, 2, 2]
pista: Solo cuentan los que están en las dos, y cada uno, una vez.
explicacion: El resultado es un conjunto: no hay repetidos, aunque los hubiera en las listas.
```

## Ejecutar

En el dibujo, los cajones son los de tu amiga: cada cromo va al de su última cifra. Python tiene más cajones y elige con otra cuenta, que se llama `hash`. La idea es la misma: **el sitio sale de la propia cosa**. Las dos barras comparan cuánto se ha mirado hasta ahora, con los cajones y buscando en la lista.

```frases
2: Reparte los {len(b)} de `b` en cajones. A partir de aquí ya no hace falta recorrerlos.
3: Prepara un conjunto vacío para los comunes.
4 si veces[4] > len(a): Ya ha preguntado por todos.
4: Coge el {a[veces[4] - 1]}.
5 si type(x) is int and x >= 0 and x in buscados: ¿Está el {x}? Abre el cajón {x % 10}, y ahí está.
5 si type(x) is int and x >= 0 and any(type(y) is int and y % 10 == x % 10 for y in buscados): ¿Está el {x}? Abre el cajón {x % 10}. Hay algo, pero no es el {x}.
5 si type(x) is int and x >= 0: ¿Está el {x}? Abre el cajón {x % 10}, y está vacío. No hace falta mirar más.
5 si x in buscados: ¿Está {x}? Va directo a su sitio, y sí.
5: ¿Está {x}? Va directo a su sitio, y no.
6 si x in comunes: Ya lo tenía. Añadirlo otra vez no cambia nada.
6: Lo añade a los comunes.
7: Ya están todos los que hay en las dos listas.
fin si comunes == set(): Devuelve {comunes}. Es un conjunto vacío: no hay ninguno en las dos.
fin si set(a) == {12, 27, 5, 40, 33} and comunes == {27, 40}: Devuelve {comunes}. Tu amiga te puede dar esos dos.
fin: Devuelve {comunes}. Son los que están en las dos listas.
```

```pregunta
5 si veces[5] in (2, 4) and type(x) is int and x >= 0 and x in buscados and all(type(y) is int for y in b): Tienes que saber si está el {x}. ¿Qué cajón abres?
opciones: {list(range(10))}
respuesta: {x % 10}
comprobar: {x % 10 if x in luego(6)["buscados"] else None}
acierto: El {buena}, sin mirar los demás. El número ya dice dónde está.
fallo: En ese van los que acaban en {dicha}. El {x} acaba en {buena}.
```

Toca los de `b` para subirlos de uno en uno, y míralos cambiar de cajón. ¿Puedes meterlos todos en el mismo? ¿Qué pasa entonces con las dos barras?

## Entender

**Por qué no busca.** En una lista, el sitio de cada cosa depende de cuándo llegó. No hay más remedio que mirar. En un conjunto, el sitio sale de una cuenta hecha con la propia cosa. Para encontrarla se hace la cuenta otra vez. Da igual que haya cinco o cinco millones.

**Por qué no se llena.** Si muchas cosas cayeran en el mismo cajón, habría que mirarlas todas, y volveríamos a la lista. Python lo evita de dos maneras. Para elegir el cajón usa todas las cifras, y no solo la última. Y cuando la cajonera empieza a llenarse, compra otra más grande y lo reparte todo de nuevo.

**Lo que se pierde.** Un conjunto no sabe en qué orden llegaron las cosas ni cuántas veces. Por eso `{40, 27}` y `{27, 40}` son el mismo, y no se puede pedir el primero.

Con dos conjuntos ya hechos no hace falta escribir ningún bucle:

```python
faltan = {12, 27, 5, 40, 33}
repetidos = {27, 3, 40, 19, 8}
print(faltan & repetidos)
print(faltan - repetidos)
print(sorted(faltan | repetidos))
```

```salida
{40, 27}
{33, 12, 5}
[3, 5, 8, 12, 19, 27, 33, 40]
```

Los que están en los dos, los que te seguirán faltando, y todos juntos. En matemáticas se llaman intersección, diferencia y unión.

**Ya los habías usado.** Un diccionario encuentra las cosas de la misma manera, y lleva algo apuntado al lado de cada una. Además recuerda el orden en que llegaron, y un conjunto no. El cuaderno de Fibonacci, en la etapa 7, respondía `n in vistos` sin buscar, por esto mismo.

```lineas
1: Define la función. Recibe dos listas.
2: Mete los de la segunda en un conjunto. Aquí sí los recorre todos, una vez.
3: Un conjunto vacío para los que vaya encontrando.
4: Recorre la primera lista.
5: Pregunta si está en el conjunto. No lo recorre: va directo a su sitio.
6: Si está, lo añade.
7: Devuelve los comunes.
```

```python-nuevo
`set()`: Hace un conjunto con lo que haya en una lista, sin repetidos. Sin nada dentro, es un conjunto vacío.
`{12, 27}`: Un conjunto escrito a mano. Con dos puntos sería un diccionario, y `{}` también lo es: por eso el vacío se escribe `set()`.
`.add()`: Añade algo a un conjunto. Si ya estaba, no pasa nada.
`&`, `|` y `-`: Entre dos conjuntos: los que están en los dos, los que están en alguno, y los del primero que no están en el segundo.
```

## Cambiar

Ahora las dos listas son colecciones enteras, la tuya y la de tu amiga. Escribe `en_una_sola`, que devuelve un conjunto con los cromos que tiene una y le faltan a la otra.

```cambiar
funcion: en_una_sola
pista: Con cambiar `in` por `not in` salen los de `a` que no están en `b`. ¿Y los de `b` que no están en `a`?
casos: en_una_sola([1, 2, 3], [3, 4]) = {1, 2, 4}; en_una_sola([1, 1], [1]) = set(); en_una_sola([], [5, 6]) = {5, 6}; en_una_sola([1, 2], [2, 2, 3]) = {1, 3}; en_una_sola([7], [7, 7, 8]) = {8}
```

```inicio
def en_una_sola(a, b):
    buscados = set(b)
    solos = set()
    for x in a:
        if x in buscados:
            solos.add(x)
    return solos
```

```solucion
def en_una_sola(a, b):
    mios = set(a)
    suyos = set(b)
    return (mios - suyos) | (suyos - mios)
```

Con dos bucles también sale. Y Python tiene un signo para esto: `mios ^ suyos`.

## Llevar al límite

```limite
interseccion([], [1, 2]) = set() | Correcto. Un conjunto vacío se escribe así, porque `{}` es un diccionario.
interseccion([1, 2], [2.0, 3]) = {2} | Correcto. 2 y 2.0 son iguales, así que van al mismo sitio.
interseccion([5, 3, 5, 1], [3, 5]) = {3, 5} | Falla, si te importa el orden. El 5 iba delante y estaba dos veces, y de eso no queda rastro.
interseccion([[1, 2]], [[1, 2]]) = TypeError | Falla. Una lista no puede entrar en un conjunto.
```

```arreglo
caso: interseccion([5, 3, 5, 1], [3, 5])
pista: Hay dos conjuntos, `buscados` y `comunes`. ¿A cuál se le pregunta si tiene algo?
idea: Solo a `buscados`, y ese tiene que ser un conjunto. A `comunes` no se le pregunta nada: puede ser una lista, que guarda el orden y las veces.
prueba: interseccion_en_orden([5, 3, 5, 1], [3, 5]) = [5, 3, 5]; interseccion_en_orden([1, 2], [3]) = []
```

```arreglado
interseccion_en_orden
```

```arreglo
caso: interseccion([[1, 2]], [[1, 2]])
pista: Si metes una lista en su cajón y después le añades un número, ¿seguirá siendo ese su cajón?
idea: Una lista puede cambiar, y entonces su sitio ya no sería el suyo. Una tupla, como `(1, 2)`, no cambia nunca. Se pasa cada fila a tupla con `tuple`, y ya puede entrar.
prueba: interseccion_de_filas([[1, 2], [3, 4]], [[3, 4], [5, 6]]) = {(3, 4)}; interseccion_de_filas([[1, 2, 3]], [[1, 2, 3]]) = {(1, 2, 3)}
```

```arreglado
interseccion_de_filas
```

```python-nuevo
`tuple()`: Pasa una lista a tupla: `tuple([1, 2])` es `(1, 2)`.
`{tuple(fila) for fila in b}`: Un conjunto hecho de golpe. Es como una lista hecha de golpe, con llaves.
```

Con los objetos de tus clases pasa lo mismo. Al escribir `__eq__` le dijiste a Python cuándo dos fracciones son iguales, pero no en qué cajón va cada una:

```python
{Fraccion(1, 2)}
```

```salida
TypeError: cannot use 'algoritmos.etapa_8.Fraccion' as a set element (unhashable type: 'Fraccion')
```

Se lo dice otro método, `__hash__`, con una línea: `return hash((self.num, self.den))`. Así las que son iguales van al mismo sitio. La `Fraction` de Python ya lo trae.

**Ya sabes** guardar algo para que preguntar por ello no cueste. Es el mismo cambio que en la etapa 7: un poco de memoria, a cambio de mucho tiempo.

**Hoy** lo usa tu navegador para poner en morado los enlaces que ya visitaste, y un corrector, para saber si una palabra existe. Y el propio Python: guarda los nombres de tus funciones en un diccionario, y los busca ahí cada vez que las llamas.

## Variantes

Dos maneras de hacerlo sin conjunto. La primera busca, y la segunda aprovecha que todo esté ordenado.

### Mirar cada uno contra todos

Es lo primero que hiciste a mano, pero sin parar al encontrarlo: por cada cromo que te falta, mira todos los de tu amiga.

```variante
funcion: interseccion_con_listas
tipo: Punto de partida
mide: comparaciones = 5; comparaciones = 5
datos: [12, 27, 5, 40, 33], [27, 3, 40, 19, 8]; [1, 2, 3], [3, 4, 5]; [1, 1, 2, 7], [2, 2, 1]
iguales: len(a) > 0 and len(b) > 0
compara: una == set(otra)
```

```predecir
pregunta: Con 5 y 5 hace 25 comparaciones. ¿Cuántas hace con 50 y 50?
respuesta: 2500
comprobar: veces 5 interseccion_con_listas(list(range(50)), list(range(50, 100)))
si 250: Las dos listas son diez veces más largas, y no solo una.
pista: Por cada uno de los 50 mira los 50.
explicacion: 50 × 50. La oficial hace 50 preguntas. Con listas diez veces más largas, esta hace cien veces más trabajo, y la oficial, diez.
```

El `x not in comunes` del final también busca en una lista. Es el tipo de línea que parece no costar nada, y cuantos más comunes haya, más recorre.

### Con las dos ordenadas

Si las dos listas vienen ordenadas y sin repetidos, basta un dedo en cada una. Si los dos señalan lo mismo, es común, y avanzan los dos. Si no, avanza el que señala el más pequeño. Es la manera de juntar de Mergesort.

```variante
funcion: interseccion_ordenada
tipo: Otra idea
mide: comparaciones = 5; comparaciones = 5
datos: [5, 12, 27, 33, 40], [3, 8, 19, 27, 40]; [1, 2, 3], [3, 4, 5]; [1, 4, 6, 7, 9], [2, 4, 7]
iguales: a == sorted(set(a)) and b == sorted(set(b))
compara: una == set(otra)
```

```predecir
pregunta: ¿Cuántas comparaciones hace con `[1, 2, 3, 4]` y `[5, 6, 7, 8]`?
respuesta: 4
comprobar: veces 5 interseccion_ordenada([1, 2, 3, 4], [5, 6, 7, 8])
si 8: Eso sería recorrer las dos enteras. ¿Hace falta seguir cuando una se acaba?
si 16: Esas son las de mirar cada uno contra todos.
pista: El 1, el 2, el 3 y el 4 son más pequeños que el 5. ¿Qué dedo avanza? ¿Y cuándo se acaba?
explicacion: El dedo de la primera avanza cuatro veces, y se le acaba la lista. A la segunda no llega a moverla.
```

No guarda nada aparte, y el resultado sale ordenado. Así puede cruzar una base de datos dos tablas que no caben en la memoria: se leen las dos a la vez, de arriba abajo, una sola vez.

### Cuál usar

| Si… | Usa |
|---|---|
| Quieres saber cuáles están en las dos | `interseccion` |
| Importa el orden, o cuántas veces | `interseccion_en_orden`, un arreglo de «Llevar al límite» |
| Son filas de una tabla | `interseccion_de_filas`, el otro arreglo |
| Ya están ordenadas, y son enormes | `interseccion_ordenada` |
| Son cuatro cosas y no vas a volver a usarlo | `interseccion_con_listas` |
| Buscas lo que está en una sola | `en_una_sola`, la de «Cambiar» |
| Es para un programa de verdad | `&`, de Python. Es lo que sigue, «En la práctica» |

## En la práctica

No hace falta ninguna librería. Los conjuntos vienen con Python, y se usan a todas horas.

### Lo que se usa

```python
faltan = [12, 27, 5, 40, 33]
repetidos = [27, 3, 40, 19, 8]
set(faltan).intersection(repetidos)
```

```salida
{40, 27}
```

```python-nuevo
`.intersection()`: Hace lo mismo que `&`, pero admite cualquier lista, sin convertirla antes en un conjunto.
```

Con un conjunto a cada lado, `set(faltan) & set(repetidos)` da lo mismo.

### Qué hace distinto

Hace las mismas preguntas, pero está escrito en C. Un detalle: si un conjunto es mucho más pequeño que el otro, `&` recorre el pequeño y pregunta al grande. Con 3 y un millón son 3 preguntas.

### Cuánto se gana

Lo que de verdad cambia es dónde preguntas. Aquí se busca lo mismo en una lista y en un conjunto, los dos ya hechos.

```ventaja
pregunta: Preguntas por 20 números. ¿Cuánto más rápido será si están en un conjunto de 100 000 que en una lista?
una: [x for x in busco if x in lista]
otra: [x for x in busco if x in conjunto]
crece: guardados
con: 10, 1000, 100000
hasta: 300000
importa: import random
prepara: lista = random.sample(range(10 * n), n)
prepara: conjunto = set(lista)
prepara: busco = random.sample(range(10 * n), 20)
da: 500 a 200000
al crecer: se dispara
explicacion: Miles de veces. Al conjunto le cuesta lo mismo con diez que con cien mil. A la lista, diez mil veces más.
```

### Qué límites quita

```destinos
interseccion([5, 3, 5, 1], [3, 5]) = {3, 5} → {5, 3, 1} & {3, 5} = {3, 5} | Sigue | Es lo que es un conjunto: ni orden ni veces.
interseccion([[1, 2]], [[1, 2]]) = TypeError → set([[1, 2]]) = TypeError | Sigue | No es cosa de tu función. Ningún conjunto admite listas.
{1, 2} & [2, 3] = TypeError | Aparece | El signo solo vale entre dos conjuntos. Tu función admite listas, y `.intersection()` también.
```

### Una costumbre: guardar según lo que vas a preguntar

Antes de guardar algo, piensa qué le vas a preguntar después.

| Si vas a preguntar… | Guárdalo en |
|---|---|
| ¿Está? | Un conjunto |
| ¿Qué le corresponde? | Un diccionario |
| ¿Cuál va el tercero? ¿Y después? | Una lista |

```python
bloqueados = {"ana23", "luis_m", "pepe"}
mensajes = [("ana23", "hola"), ("eva", "¿quedamos?"), ("pepe", "compra ya")]
[texto for quien, texto in mensajes if quien not in bloqueados]
```

```salida
['¿quedamos?']
```

Con `bloqueados` en una lista funciona igual, y con tres no se nota. Con cien mil bloqueados, cada mensaje los recorrería todos.

### Cuándo escribir la tuya

Cuando «estar» no quiere decir ser exactamente igual. Un conjunto no sabe que 0.30000000000000004 y 0.3 son casi lo mismo, ni que «Ana» y «ana» son la misma persona. Los nombres se arreglan antes de guardarlos, con `.lower()`. Con decimales es mejor ordenarlos, y comparar los que quedan juntos.

## Resolver

Cuatro problemas, de menos a más, y al final una función con un fallo, para romperla. No hacen falta para seguir.

### ¿Hay alguno dos veces?

Una lista de números de socio no puede tener repetidos. Escribe `hay_repetidos`, que devuelve `True` si alguno sale más de una vez.

```problema
clase: Usarlo
casos: hay_repetidos([3, 1, 3]) = True; hay_repetidos([3, 1, 2]) = False; hay_repetidos([]) = False; hay_repetidos([5, 5]) = True; hay_repetidos(list(range(3000))) = False
pista: Este código dice que sí a todo. Síguelo con `[3, 1, 2]`: ¿qué hay en `vistos` cuando pregunta por el 3?
pista: El propio 3, porque lo acaba de meter. Primero se pregunta, y después se añade.
```

```empieza
def hay_repetidos(lista):
    vistos = set()
    for x in lista:
        vistos.add(x)
        if x in vistos:
            return True
    return False
```

```resuelto
def hay_repetidos(lista):
    vistos = set()
    for x in lista:
        if x in vistos:
            return True
        vistos.add(x)
    return False
```

En una línea sería `len(set(lista)) < len(lista)`. Se lee muy bien, pero recorre la lista entera aunque el repetido esté al principio.

### Las letras que faltan

Para probar un tipo de letra se usa una frase con todo el alfabeto. Escribe `letras_que_faltan`, que recibe una frase y devuelve las letras que no salen en ella, en orden y juntas en un texto. Mayúsculas y minúsculas cuentan igual, y no hay ninguna tilde.

```problema
clase: Usarlo
casos: letras_que_faltan("El veloz murcielago hindu comia feliz cardillo y kiwi") = "bjñpqstx"; letras_que_faltan("Benjamin pidio una bebida de kiwi y fresa. Noe, sin verguenza, la mas exquisita champaña del menu") = ""; letras_que_faltan("abcdefghijklmnñopqrstuvwxy") = "z"; letras_que_faltan("ZYX") = "abcdefghijklmnñopqrstuvw"
pista: Este código da las letras que sí están. Y con mayúsculas se pierde.
pista: Falta un `not`, y pasar la frase a minúsculas con `.lower()` antes de hacer el conjunto.
```

```empieza
def letras_que_faltan(frase):
    usadas = set(frase)
    faltan = ""
    for letra in "abcdefghijklmnñopqrstuvwxyz":
        if letra in usadas:
            faltan += letra
    return faltan
```

```resuelto
def letras_que_faltan(frase):
    usadas = set(frase.lower())
    faltan = ""
    for letra in "abcdefghijklmnñopqrstuvwxyz":
        if letra not in usadas:
            faltan += letra
    return faltan
```

Se recorre el alfabeto, y no la frase, porque el alfabeto ya está en orden. Con `set(alfabeto) - usadas` habría que ordenar después.

### La racha más larga

Una aplicación guarda los días que has practicado: `[8, 3, 5, 4, 3, 9]`. Están desordenados, y alguno sale dos veces. Tu mejor racha es de 3 días seguidos: el 3, el 4 y el 5. Escribe `racha_mas_larga`, que recibe la lista y devuelve cuántos días dura la mejor racha. Tiene que servir también para años enteros de datos.

```problema
clase: Darle la vuelta
casos: racha_mas_larga([8, 3, 5, 4, 3, 9]) = 3; racha_mas_larga([]) = 0; racha_mas_larga([7]) = 1; racha_mas_larga([10, 20, 30]) = 1; racha_mas_larga([1, 3, 4, 5]) = 3; racha_mas_larga([4, 2, 1, 3, 6, 5]) = 6; racha_mas_larga(list(range(3000))) = 3000
pista: No hace falta ordenar: `dia + 1 in hechos` dice si al día siguiente también practicaste. Este código solo mira uno. Que siga mientras haya más.
pista: Con 3000 días seguidos tarda demasiado, porque empieza a contar desde todos. Un día solo puede empezar una racha si el anterior, `dia - 1`, **no** está.
```

```empieza
def racha_mas_larga(dias):
    hechos = set(dias)
    mejor = 0
    for dia in hechos:
        largo = 1
        if dia + largo in hechos:
            largo += 1
        mejor = max(mejor, largo)
    return mejor
```

```resuelto
def racha_mas_larga(dias):
    hechos = set(dias)
    mejor = 0
    for dia in hechos:
        if dia - 1 not in hechos:
            largo = 1
            while dia + largo in hechos:
                largo += 1
            mejor = max(mejor, largo)
    return mejor
```

Hay un bucle dentro de otro, y aun así cada día se mira solo unas pocas veces: el de dentro solo arranca al comienzo de una racha.

### Gente que quizá conozcas

En una red, cada persona tiene su conjunto de amigos. Escribe `amigos_de_amigos`, que recibe la red y un nombre, y devuelve, en orden alfabético, los amigos de sus amigos. No puede salir la propia persona, ni nadie que ya sea amigo suyo.

```problema
clase: Combinarlo
casos: amigos_de_amigos({"Ana": {"Luis"}, "Luis": {"Ana", "Eva"}, "Eva": {"Luis"}}, "Ana") = ["Eva"]; amigos_de_amigos({"Ana": {"Luis", "Eva"}, "Luis": {"Ana", "Eva", "Sol"}, "Eva": {"Ana", "Luis", "Bea"}, "Sol": {"Luis"}, "Bea": {"Eva"}}, "Ana") = ["Bea", "Sol"]; amigos_de_amigos({"Ana": {"Luis"}, "Luis": {"Ana"}}, "Ana") = []; amigos_de_amigos({"Ana": set()}, "Ana") = []
pista: Este código junta a todos los amigos de tus amigos. Entre ellos estás tú, y puede haber gente que ya conoces. ¿Con qué signo se quitan?
pista: Con `-`. Quita primero `amigos[persona]`, y después a la propia persona, que tiene que ir en un conjunto: `{persona}`.
```

```empieza
def amigos_de_amigos(amigos, persona):
    cerca = set()
    for amigo in amigos[persona]:
        cerca = cerca | amigos[amigo]
    return sorted(cerca)
```

```resuelto
def amigos_de_amigos(amigos, persona):
    cerca = set()
    for amigo in amigos[persona]:
        cerca = cerca | amigos[amigo]
    return sorted(cerca - amigos[persona] - {persona})
```

Un diccionario de conjuntos es una red. De una manera muy parecida la guardarás en la etapa 12, para buscar caminos en ella.

### Juntarlas, y ver qué se repite

Quien escribió esta versión tuvo una idea ingeniosa: pone una lista detrás de la otra, y se queda con lo que sale dos veces. En los tres casos de abajo acierta.

```rompe
casos: interseccion([12, 27, 5], [27, 3]) = {27}; interseccion([1, 2], [3, 4]) = set(); interseccion([1, 2, 3], [3, 2, 1]) = {1, 2, 3}
rompe: [1, 1], [2]
pista: Salir dos veces no es lo mismo que estar en las dos listas. ¿De qué otra manera puede salir algo dos veces?
pista: Las dos veces, en la misma lista. Prueba con un repetido en una, y nada en común.
```

```rota
def interseccion(a, b):
    vistos = set()
    comunes = set()
    for x in a + b:
        if x in vistos:
            comunes.add(x)
        vistos.add(x)
    return comunes
```

Funciona si en ninguna de las dos hay repetidos, y eso no lo dice en ningún sitio. Quien la use con una lista normal se llevará una sorpresa.

Lo hayas escrito tú o no, cuando un código da algo por supuesto, busca unos datos que no lo cumplan. Los **repetidos** son de los primeros que hay que probar.
