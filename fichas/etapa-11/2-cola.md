# Cola
con: Cola
funcion: quien_queda
entradas: personas = ["Ana", "Leo", "Eva", "Hugo", "Iris"], cada = 3
columnas: persona, corro.datos, corro.cuantos
resumen: Dice quién queda al final en un corro en el que se cuenta, se va una persona, y se sigue contando.
aprendes: a guardar cosas de manera que la primera que entra sea la primera que sale, sin mover a las demás.
siguiente: Aquí, quien llega se pone al final. ¿Y si hay que colar a alguien en medio? En una lista normal se mueven todos los de detrás. En la próxima, nadie.

## A mano

Ana, Leo, Eva, Hugo e Iris se ponen en corro para echar a suertes. Se cuenta «uno, dos, tres», y a quien le toca el tres se va. Se sigue contando desde la persona siguiente, hasta que solo queda una. **¿Quién queda?**

Un corro no cabe en un papel, pero una fila sí. A quien se cuenta y no se va, se le pone **al final**:

| Fila | Cuenta | Se va |
|---|---|---|
| Ana, Leo, Eva, Hugo, Iris | Ana y Leo pasan al final | Eva |
| Hugo, Iris, Ana, Leo | Hugo e Iris pasan al final | Ana |
| Leo, Hugo, Iris | Leo y Hugo pasan al final | Iris |
| Leo, Hugo | Leo y Hugo pasan al final | Leo |
| Hugo | | |

Queda **Hugo**. En la tabla se sale siempre por delante y se entra siempre por detrás. Es lo que hace la gente en la caja del supermercado, y por eso se llama **cola**.

El papel tiene un problema: cada vez que alguien se va de delante, hay que escribir a todos otra vez, un sitio más adelante. En el corro de verdad nadie se mueve de su sitio. **Lo que se mueve es a quién le toca.**

**Ahora tú.** Con las mismas cinco personas, cuenta solo hasta dos. ¿Quién queda?

```respuesta
**Eva.** Se van, en este orden, Leo, Hugo, Ana e Iris.
```

```datos
quien_queda(["Ana", "Leo", "Eva", "Hugo", "Iris"], 3) == "Hugo" = True
quien_queda(["Ana", "Leo", "Eva", "Hugo", "Iris"], 2) == "Eva" = True
(lambda cola: [(cola.append(cola.pop(0)), cola.pop(0))[1] for _ in range(4)])(["Ana", "Leo", "Eva", "Hugo", "Iris"]) == ["Leo", "Hugo", "Ana", "Iris"] = True
```

## Predecir

`Cola` tiene unos sitios fijos, y dos números: en qué sitio está quien va primero, y cuántas personas hay. Con eso sabe dónde acaba la cola. Si se pasa del último sitio, sigue por el 0: es la rueda de la etapa anterior.

```partes
2-5: Los sitios, vacíos, y los dos números
8-9: Si no cabe nadie más, se niega
10-12: Sentar a alguien detrás del último
15-18: Sale quien va primero. Ahora va primero el siguiente
24-26: Todos al corro
27: Mientras quede más de una persona
28-29: Contar sin que nadie se vaya
30: A quien le toca, se va
31: Quien queda
```

```predecir
pregunta: Una cola de 4 sitios está llena. Salen dos personas y entra otra. ¿En qué sitio se guarda? El primero es el 0.
respuesta: 0
comprobar: da (2 + 2) % 4
si 4: Los sitios son 0, 1, 2 y 3. No hay ninguno más.
si 2: En el 2 está ahora quien va primero.
si 3: En el 3 está quien llegó en último lugar.
pista: Los sitios 0 y 1 han quedado libres. Los otros dos siguen ocupados. ¿Cuál viene detrás del 3?
explicacion: Va primero el del sitio 2 y hay 2 personas: 2 + 2 son 4, y en una rueda de 4 es el 0.
```

```predecir
pregunta: Con 100 personas y contando hasta tres, ¿cuántas veces pasa alguien al final de la cola? Es la línea 29.
respuesta: 198
comprobar: veces 29 quien_queda(list(range(100)), 3)
si 300: Con 100 personas no se van 100: una se queda. Y de cada tres que se cuentan, una no pasa al final.
si 200: Casi. ¿Cuántas personas tienen que irse para que quede una?
si 297: Eso es contando también a quien se va.
pista: Por cada persona que se va, ¿cuántas pasan al final? ¿Y cuántas se van en total?
explicacion: Se van 99, y por cada una pasan 2 al final. Nunca se mueve nadie más.
```

```repaso
pregunta: ¿Qué número queda con `quien_queda({personas}, {cada})`?
comprobar: da quien_queda({personas}, {cada})
con: [1, 2, 3, 4], 2; [1, 2, 3, 4, 5, 6], 3; [1, 2, 3], 3; [1, 2, 3, 4, 5], 2; [1, 2, 3, 4, 5, 6, 7], 3; [1, 2, 3, 4], 3; [1, 2, 3, 4, 5, 6], 2
pista: Escríbelos en fila. A quien se cuenta y no se va, pásalo al final.
explicacion: Se sale siempre por delante y se entra siempre por detrás. Quien se cuenta y no se va, hace las dos cosas.
```

## Ejecutar

Los sitios, en círculo, como en el corro. La aguja dice quién va primero. A quien se cuenta y no se va se le sienta detrás del último. Con el corro lleno, ese es su mismo sitio; cuando ya falta alguien, es uno de los vacíos. A los demás, ni se les toca.

```frases
24: Prepara un corro con {len(personas)} {"sitio" if len(personas) == 1 else "sitios"}, sin nadie.
25 si veces[25] > len(personas): Ya no falta nadie.
25: Le toca sentarse a {personas[veces[25] - 1]}.
26: {persona} ocupa el siguiente sitio libre.
27 si corro.cuantos > 1: Quedan {corro.cuantos}. Empieza a contar por {corro.datos[corro.primero]}.
27: Solo queda una persona.
28 si veces[29] < veces[27] * (cada - 1): {veces[29] - (veces[27] - 1) * (cada - 1) + 1}: cuenta a {corro.datos[corro.primero]}, que no se va.
28: {cada}: le toca a {corro.datos[corro.primero]}.
29: {corro.datos[corro.primero]} sale por delante y vuelve a entrar por detrás.
30: {corro.datos[corro.primero]} se va. Su sitio queda libre.
31 si len(personas) == 0: No hay nadie a quien devolver.
31: Es {corro.datos[corro.primero]}.
fin si len(personas) == 5 and cada == 3: Devuelve {repr(valor)}. Lo mismo que en el papel, y cada vez se ha movido una sola persona.
fin: Devuelve {repr(valor)}. De {len(personas)}, no le ha tocado nunca.
```

```pregunta
28 si veces[27] == 2 and veces[29] == cada - 1 and corro.cuantos > 1: Se empieza a contar por {corro.datos[corro.primero]}, y se va quien tenga el {cada}. ¿Quién se va?
opciones: {[corro.datos[(corro.primero + k) % len(personas)] for k in range(corro.cuantos)]}
respuesta: {corro.datos[(corro.primero + (cada - 1) % corro.cuantos) % len(personas)]}
comprobar: {luego(30)["corro"].datos[luego(30)["corro"].primero]}
acierto: Sí. Los sitios vacíos no cuentan.
fallo si dicha == corro.datos[corro.primero]: Por ahí se empieza: es el 1.
fallo: Cuenta otra vez, y no te saltes a quien va primero.
```

```comparar
mide: personas que cambian de sitio
con una lista normal: {sum(len(personas) - 1 - k // cada for k in range(veces[29] + veces[30])) + veces[29]}
con la cola: {veces[29]}
```

Añade personas, o cuenta hasta uno. ¿En qué orden se van entonces?

## Entender

**Por qué no hace falta mover a nadie.** «Ir delante» no es un sitio: es un número, `primero`. Cuando sale alguien, el número pasa al sitio siguiente, y ya va delante otra persona. En una lista normal, el que va delante es siempre el del sitio 0, y por eso, cuando se va, los demás tienen que correrse.

**Por qué no se acaban los sitios.** Quien sale deja uno libre por delante, y la rueda llega hasta él. Con mil sitios se puede atender a un millón de personas, si nunca hay más de mil a la vez.

**De dónde viene.** Se llama **problema de Josefo**, por una historia que contó Flavio Josefo en el siglo I. Eran 41, estaban rodeados y a quien le tocaba no se iba a casa. Josefo quedó de los últimos. Nunca se sabrá si fue suerte o si había hecho la cuenta.

```lineas
1: Una clase nueva: una cola.
2: Se crea diciendo cuántos sitios tiene.
3: Los sitios, todos vacíos. Ya no habrá ni más ni menos.
4: En qué sitio está quien va primero.
5: Cuántos hay.
7: Poner a alguien al final.
8: ¿Están todos los sitios ocupados?
9: Se niega, y dice por qué.
10: El sitio que va detrás del último. El resto da la vuelta a la rueda.
11: Lo sienta.
12: Hay uno más.
14: Quitar a quien va primero.
15: Lo guarda, para devolverlo luego.
16: Ahora va primero el del sitio siguiente. Nadie se ha movido.
17: Hay uno menos.
18: Lo devuelve.
20: Lo que contesta a `len(cola)`.
21: Cuántos hay, y no cuántos sitios.
23: Define la función. Recibe las personas y hasta cuánto se cuenta.
24: Un corro con los sitios justos.
25: Recorre a las personas.
26: Las sienta, una detrás de otra.
27: Mientras quede más de una.
28: Cuenta a todas las que no se van: una menos que `cada`.
29: Sale por delante y entra por detrás, en la misma línea.
30: A la siguiente le toca. Se va, y no se apunta en ningún sitio.
31: La única que queda.
```

```python-nuevo
`raise OverflowError("…")`: Se detiene con un error. `OverflowError` quiere decir «no cabe».
```

En la línea 18, quien ha salido **sigue escrito** en su sitio. No se borra: ya no se mira, y cuando haga falta, se escribe encima.

## Cambiar

Escribe `orden_de_salida`, que devuelve a todas las personas en el orden en que se van. La última de la lista es la que queda.

```cambiar
funcion: orden_de_salida
pista: Quien se va sale de la cola en la línea 30, y ahora se pierde. Guárdalo en una lista. ¿Y hasta cuándo hay que seguir?
casos: orden_de_salida(["Ana", "Leo", "Eva", "Hugo", "Iris"], 3) = ["Eva", "Ana", "Iris", "Leo", "Hugo"]; orden_de_salida(["Ana", "Leo", "Eva"], 1) = ["Ana", "Leo", "Eva"]; orden_de_salida(["Ana", "Leo", "Eva", "Hugo"], 2) = ["Leo", "Hugo", "Eva", "Ana"]; orden_de_salida(["Ana"], 5) = ["Ana"]; orden_de_salida([], 3) = []
```

```inicio
def orden_de_salida(personas, cada):
    corro = Cola(len(personas))
    for persona in personas:
        corro.poner(persona)
    salen = []
    while len(corro) > 1:
        for vez in range(cada - 1):
            corro.poner(corro.quitar())
        corro.quitar()
    return salen
```

```solucion
def orden_de_salida(personas, cada):
    corro = Cola(len(personas))
    for persona in personas:
        corro.poner(persona)
    salen = []
    while len(corro) > 0:
        for vez in range(cada - 1):
            corro.poner(corro.quitar())
        salen.append(corro.quitar())
    return salen
```

Contando hasta uno, se van en el mismo orden en que llegaron. Es la cola de siempre.

## Llevar al límite

```limite
quien_queda(["Ana"], 3) = 'Ana' | Correcto. Está sola: queda ella, sin contar nada.
quien_queda([], 3) = IndexError | Correcto. No hay nadie que pueda quedar, y se detiene.
quien_queda(["Ana", "Leo", "Eva"], 1000000000) = LIMITE | Falla. Se pone a dar mil millones de vueltas al corro, casi todas para nada.
[Cola(2).quitar()] = [None] | Falla. La cola está vacía, y al quitar no se queja: da lo que haya escrito en ese sitio. Aquí, `None`; en una cola usada puede ser alguien que ya se había ido. Y apunta que quedan −1: quien llegue después se pierde.
```

```arreglo
caso: quien_queda(["Ana", "Leo", "Eva"], 1000000000)
pista: Si sois tres y se cuenta hasta tres, la cuenta acaba en la misma persona que si fueran seis, o nueve. ¿Qué parte de la cuenta importa?
idea: Dar una vuelta entera al corro no cambia nada. Basta con contar lo que sobra al dividir entre las personas que quedan.
prueba: quien_queda_contando_mucho(["Ana", "Leo", "Eva"], 1000000000) = "Leo"; quien_queda_contando_mucho(["Ana", "Leo", "Eva", "Hugo", "Iris"], 3) = "Hugo"; quien_queda_contando_mucho(["Ana", "Leo", "Eva"], 4) = "Leo"
```

```arreglado
quien_queda_contando_mucho
```

```arreglo
caso: [Cola(2).quitar()]
pista: Para saber si se puede quitar hay que mirar un número que la cola ya tiene. Y ya puestos, ¿qué se podría hacer cuando está llena, en lugar de negarse?
idea: Si no hay nadie, dar un error. Y si está llena, hacerla el doble de grande: se copian todos a una lista nueva, empezando por quien va primero.
prueba: ColaQueCrece(2).quitar() = IndexError; [ColaQueCrece(1).poner(k) for k in range(3)] = [None, None, None]
cuesta: Al crecer hay que copiarlos a todos. Pero cada vez que ocurre queda sitio para otros tantos, así que pasa muy de tarde en tarde.
```

```arreglado
ColaQueCrece
```

```python-nuevo
`raise IndexError("…")`: `IndexError` quiere decir «ahí no hay nada». Es el que da Python con una lista vacía.
```

**Ya sabes** hacer que algo «se mueva» cambiando un número, en lugar de mover los datos.

**Hoy** el sonido de tu ordenador pasa por una cola así. El programa va poniendo trocitos de música y la tarjeta de sonido los va quitando, siempre en las mismas casillas, en círculo. Si el programa se retrasa y la cola se vacía, se oye un corte.

## Variantes

La primera hace lo que se te ocurriría. La segunda contesta sin formar ningún corro.

### Con una lista normal

`.pop(0)` quita el primero de la lista. El código es más corto, y no hace falta la clase.

```variante
funcion: quien_queda_con_lista
tipo: Punto de partida
mide: turnos = 29 + 30; turnos = 5 + 6
datos: ["Ana", "Leo", "Eva", "Hugo", "Iris"], 3; ["a", "b", "c", "d"], 2; ["a", "b", "c", "d", "e", "f", "g", "h"], 7
iguales: len(personas) > 0 and 0 < cada < 100
```

```predecir
pregunta: Con 1000 personas y contando hasta tres, ¿cuántas veces hace `.pop(0)`? Cuenta también la última línea.
respuesta: 2998
comprobar: veces 5+6+7 quien_queda_con_lista(list(range(1000)), 3)
si 2997: Falta uno. Mira cómo devuelve a quien queda.
si 1000: Eso es una vez por persona. Pero por cada una que se va, otras dos pasan al final.
si 3000: Casi. Una persona se queda, y para que salga de la lista basta con un `.pop(0)`.
pista: Se van 999. Por cada una, dos pasan al final y ella sale. ¿Y al terminar?
explicacion: 999 veces 3 son 2997, y uno más para devolver a quien queda. Los turnos son los mismos que con la cola. Lo que cambia es lo que cuesta cada uno.
```

```python-nuevo
`.pop(0)`: Quita el primero de la lista y lo devuelve. Los demás se corren un sitio.
```

Parece igual, porque los turnos son los mismos. Pero cada `.pop(0)` mueve a todos los que quedan, y eso no se ve en el código. Con esas 1000 personas son casi un millón y medio de movimientos. Con la cola, 1998. **Que una línea sea corta no quiere decir que haga poco.**

```datos
veces(29, "quien_queda(list(range(1000)), 3)") = 1998
3 * sum(range(1000)) == 1498500 = True
```

### Sin corro

Solo interesa quién queda. ¿Y si se empieza por el final? Con una persona, queda la del lugar 0. Con dos, se va una, y la que queda es la del lugar 0 **contando desde la siguiente**: hay que avanzar `cada`. Con tres, igual, a partir de lo que salía con dos.

```variante
funcion: quien_queda_sin_corro
tipo: Otra idea
mide: turnos = 29 + 30; cuentas = 4
datos: ["Ana", "Leo", "Eva", "Hugo", "Iris"], 3; ["a", "b", "c", "d"], 2; ["a", "b", "c", "d", "e", "f", "g", "h"], 7
iguales: len(personas) > 0 and 0 < cada < 100
```

```predecir
pregunta: Con cinco personas y contando hasta tres hace cuatro cuentas. ¿Cuánto vale `lugar` al terminar? Ana es la 0.
respuesta: 3
comprobar: ultimo lugar quien_queda_sin_corro(["Ana", "Leo", "Eva", "Hugo", "Iris"], 3)
si 0: Ese es el de cuando son cuatro. Falta la última cuenta.
si 1: Ese sale cuando son dos, y también cuando son tres. Sigue.
pista: Empieza en 0. Con dos, `(0 + 3) % 2`. Con tres, le sumas 3 y te quedas con el resto de dividir entre 3.
explicacion: 1, 1, 0 y 3. El lugar 3 es el de Hugo.
```

Una suma y un resto por persona, y da igual hasta cuánto se cuente. Es la mejor para saber quién queda. Pero no sabe en qué orden se van los demás, ni sirve para una cola de verdad, en la que llega gente mientras otra sale.

### Cuál usar

| Si… | Usa |
|---|---|
| Quieres ver el corro, o hay más reglas | `quien_queda` |
| Solo quieres saber quién queda | `quien_queda_sin_corro` |
| Importa el orden en que se van | `orden_de_salida`, la de «Cambiar» |
| Se cuenta hasta un número enorme | `quien_queda_contando_mucho`, el arreglo de «Llevar al límite» |
| Hace falta una cola y no sabes cuántos serán | `ColaQueCrece`, el otro arreglo |
| Son cuatro personas y quieres acabar pronto | `quien_queda_con_lista` |
| Es para un programa de verdad | `deque`. Es lo que sigue, «En la práctica» |

## En la práctica

Python trae una cola hecha. Se llama `deque`, y se dice «dek».

### Lo que se usa

```python
from collections import deque


def con_deque(personas, cada):
    corro = deque(personas)
    while len(corro) > 1:
        corro.rotate(1 - cada)
        corro.popleft()
    return corro[0]


con_deque(["Ana", "Leo", "Eva", "Hugo", "Iris"], 3)
```

```salida
'Hugo'
```

```python-nuevo
`deque()`: Una lista en la que poner y quitar por las dos puntas cuesta siempre lo mismo.
`.popleft()`: Quita la primera y la devuelve.
`.rotate()`: Gira la cola. Con un número negativo, los de delante pasan al final.
```

`rotate` gira el corro entero de una vez. Con `1 - cada`, que es −2, pasan dos al final.

### Qué hace distinto

No es una rueda de sitios fijos. Es una cadena de bloques de 64 casillas: cuando se llena uno, añade otro. Así no tiene que saber cuántos habrá, ni copiarlos a todos al crecer. Una cadena así es lo que vas a construir en la próxima ficha.

### Cuánto se gana

```ventaja
pregunta: Con 20 000 personas y contando hasta tres, ¿cuánto más rápida será `deque`?
una: quien_queda(personas, 3)
otra: con_deque(personas, 3)
crece: personas
con: 100, 2000, 20000
hasta: 100000
importa: from collections import deque
importa: def con_deque(personas, cada):
importa:     corro = deque(personas)
importa:     while len(corro) > 1:
importa:         corro.rotate(1 - cada)
importa:         corro.popleft()
importa:     return corro[0]
prepara: personas = list(range(n))
da: 3 a 60
al crecer: se detiene
explicacion: Unas diez veces, y siempre las mismas, sean cien o veinte mil. Las dos hacen los mismos turnos; la tuya, con varias líneas de Python en cada uno. Una lista con `.pop(0)` engaña: con mil personas va más deprisa que la tuya, porque mover pocos es muy barato. Con veinte mil tarda decenas de veces más.
```

### Qué límites quita

```destinos
quien_queda(["Ana", "Leo", "Eva"], 1000000000) = LIMITE → con_deque(["Ana", "Leo", "Eva"], 1000000000) = 'Leo' | Desaparece | `rotate` hace lo mismo que el arreglo: da solo las vueltas que sobran.
[Cola(2).quitar()] = [None] → [deque().popleft()] = IndexError | Avisa | Si está vacía, se detiene.
list(deque([1, 2, 3], maxlen=2)) = [2, 3] | Aparece | Se le puede poner un tope. Entonces, si no cabe otro, tira el más antiguo **sin decir nada**.
```

### Una costumbre: no guardar dos veces lo mismo

La cola guarda dónde está el primero y cuántos hay. Podría guardar también dónde está el último, y no lo hace: se calcula. Si lo guardara, habría que cambiarlo en todos los sitios donde cambian los otros dos, y algún día se olvidaría uno. Mira lo que pasa aquí:

```python
class Cesta:
    def __init__(self):
        self.precios = []
        self.total = 0

    def poner(self, precio):
        self.precios.append(precio)
        self.total += precio

    def quitar(self):
        self.precios.pop()


cesta = Cesta()
cesta.poner(5)
cesta.poner(3)
cesta.quitar()
print(cesta.total, sum(cesta.precios))
```

```salida
8 5
```

Quien escribió `quitar` no se acordó del total. Quedan 5 euros de compra, y se cobran 8. Si el total se calcula cuando se pide, **no puede estar mal**. Guárdalo solo si calcularlo tarda demasiado, y entonces, en un único sitio.

### Cuándo escribir la tuya

En Python, casi nunca: `deque`. Una rueda de sitios fijos se escribe donde la memoria está contada: en un reloj, en un coche, en la tarjeta de sonido. Y ahora sabes por qué ahí nada se mueve.

## Resolver

Cuatro problemas, de menos a más, y al final una función con un fallo, para romperla. No hacen falta para seguir.

### Un ratito cada uno

Un ordenador tiene más programas abiertos que procesadores. Para que ninguno se quede esperando, le da un rato a cada uno. Si no ha acabado, se pone otra vez a la cola.

Escribe `turnos`, que recibe las tareas, cada una con su nombre y los minutos que necesita, y cuánto dura el rato. Devuelve los nombres en el orden en que acaban.

```problema
clase: Usarlo
casos: turnos([("vídeo", 5), ("correo", 1), ("música", 3)], 2) = ["correo", "música", "vídeo"]; turnos([("a", 2), ("b", 1)], 2) = ["a", "b"]; turnos([("a", 3), ("b", 2)], 2) = ["b", "a"]; turnos([("a", 9), ("b", 4), ("c", 6)], 3) = ["b", "c", "a"]; turnos([], 2) = []
pista: Este código da por acabadas todas las tareas en su primer rato. ¿Qué hay que hacer con la que necesita más?
pista: Devolverla a la cola, con lo que le falta: `cola.poner((nombre, falta - rato))`. Las otras, a la lista.
```

```empieza
def turnos(tareas, rato):
    cola = Cola(len(tareas))
    for tarea in tareas:
        cola.poner(tarea)
    acaban = []
    while len(cola) > 0:
        nombre, falta = cola.quitar()
        acaban.append(nombre)
    return acaban
```

```resuelto
def turnos(tareas, rato):
    cola = Cola(len(tareas))
    for tarea in tareas:
        cola.poner(tarea)
    acaban = []
    while len(cola) > 0:
        nombre, falta = cola.quitar()
        if falta > rato:
            cola.poner((nombre, falta - rato))
        else:
            acaban.append(nombre)
    return acaban
```

El correo llegó en segundo lugar y acaba el primero. Con ratos de unas milésimas de segundo, parece que todo funciona a la vez. Es lo que hace tu ordenador ahora mismo.

### Las últimas líneas

Un programa apunta en un archivo todo lo que va pasando. Tiene millones de líneas, y cuando algo falla solo interesan las últimas. No caben todas en la memoria, así que se leen de una en una.

Escribe `las_ultimas`, que recibe las líneas y cuántas se quieren, una o más, y devuelve esas, en orden. En la cola no puede haber nunca más de las que se piden.

```problema
clase: Usarlo
casos: las_ultimas(["a", "b", "c", "d"], 2) = ["c", "d"]; las_ultimas(["a"], 3) = ["a"]; las_ultimas([], 2) = []; las_ultimas(["a", "b", "c"], 3) = ["a", "b", "c"]; las_ultimas(["a", "b", "c", "d", "e"], 1) = ["e"]
pista: Este código guarda las primeras y tira las demás. Cuando llega una y la cola está llena, ¿cuál es la que ya no interesa?
pista: La que lleva más tiempo, que es la que va primero. Quítala antes de poner la nueva.
```

```empieza
def las_ultimas(lineas, cuantas):
    cola = Cola(cuantas)
    for linea in lineas:
        if len(cola) < cuantas:
            cola.poner(linea)
    return [cola.quitar() for _ in range(len(cola))]
```

```resuelto
def las_ultimas(lineas, cuantas):
    cola = Cola(cuantas)
    for linea in lineas:
        if len(cola) == cuantas:
            cola.quitar()
        cola.poner(linea)
    return [cola.quitar() for _ in range(len(cola))]
```

Con un archivo de mil millones de líneas, en la memoria hay diez. Con `deque` es una sola línea: `deque(lineas, maxlen=10)`.

### La primera que no se repite

Van llegando letras. Después de cada una, hay que decir cuál es la primera de todas que **por ahora** ha salido una sola vez. Escribe `primera_sola`, que recibe las letras en un texto y devuelve otro igual de largo, con la respuesta de cada momento. Si no hay ninguna, un guion.

```problema
clase: Darle la vuelta
casos: primera_sola("abacbd") = "aabbcc"; primera_sola("aab") = "a-b"; primera_sola("abc") = "aaa"; primera_sola("aabb") = "a-b-"; primera_sola("abba") = "aaa-"; primera_sola("") = ""
pista: Este código contesta siempre con la que va primero, aunque ya se haya repetido. ¿Volverá a servir alguna vez una letra repetida?
pista: Nunca. Así que se quita de la cola, y se mira la siguiente, y la siguiente, hasta dar con una que haya salido una vez. Es un `while`.
```

```empieza
def primera_sola(texto):
    esperan = Cola(len(texto))
    veces = {}
    salida = ""
    for letra in texto:
        veces[letra] = veces.get(letra, 0) + 1
        esperan.poner(letra)
        salida += esperan.datos[esperan.primero]
    return salida
```

```resuelto
def primera_sola(texto):
    esperan = Cola(len(texto))
    veces = {}
    salida = ""
    for letra in texto:
        veces[letra] = veces.get(letra, 0) + 1
        esperan.poner(letra)
        while len(esperan) > 0 and veces[esperan.datos[esperan.primero]] > 1:
            esperan.quitar()
        if len(esperan) > 0:
            salida += esperan.datos[esperan.primero]
        else:
            salida += "-"
    return salida
```

No hace falta volver a mirar todo el texto con cada letra. Cada una entra en la cola una vez, y sale como mucho una. Es la misma cuenta que en «¿Cuánto falta para que haga más calor?», de la pila.

### Una fila para varias ventanillas

Una oficina tiene varias ventanillas y una sola fila. Quien va primero pasa a la que antes se queda libre. Todos tardan lo mismo. Escribe `esperas`, que recibe en qué minuto llega cada persona, en orden, lo que se tarda en atender a una y cuántas ventanillas hay. Devuelve cuántos minutos espera cada una.

Las que hacen cola en este código son **las ventanillas**: se guarda a qué hora queda libre cada una.

```problema
clase: Combinarlo
casos: esperas([0, 1, 2, 3], 5, 1) = [0, 4, 8, 12]; esperas([0, 1, 2, 3], 5, 2) = [0, 0, 3, 3]; esperas([0, 20, 21], 5, 1) = [0, 0, 4]; esperas([3, 3, 3], 10, 3) = [0, 0, 0]; esperas([], 5, 2) = []; esperas([0, 0, 0, 9], 4, 2) = [0, 0, 4, 0]
pista: Con el primer caso acierta. En el tercero, la segunda persona llega cuando la ventanilla lleva un buen rato libre, y a este código le sale una espera negativa. ¿A qué hora empiezan a atenderla?
pista: A la más tarde de las dos: cuando llega o cuando se queda libre. Es `max(llega, libre)`. La ventanilla vuelve a la cola con esa hora más lo que se tarda.
```

```empieza
def esperas(llegan, tarda, ventanillas):
    libres = Cola(ventanillas)
    for _ in range(ventanillas):
        libres.poner(0)
    salida = []
    for llega in llegan:
        libre = libres.quitar()
        salida.append(libre - llega)
        libres.poner(libre + tarda)
    return salida
```

```resuelto
def esperas(llegan, tarda, ventanillas):
    libres = Cola(ventanillas)
    for _ in range(ventanillas):
        libres.poner(0)
    salida = []
    for llega in llegan:
        empieza = max(llega, libres.quitar())
        salida.append(empieza - llega)
        libres.poner(empieza + tarda)
    return salida
```

Funciona porque todos tardan lo mismo: así, la ventanilla que antes empezó es la que antes acaba. Si cada persona tardara distinto, ya no saldrían en el orden en que entraron. Haría falta algo que dé siempre **la que antes acaba**, y no la que lleva más tiempo. Es la última ficha de esta etapa.

### ¿Para qué contar de más?

Quien la escribió pensó: si quedan dos personas, no tiene sentido contar hasta tres. En los tres casos de abajo acierta.

```rompe
casos: quien_queda(["Ana", "Leo", "Eva", "Hugo", "Iris"], 2) = 'Eva'; quien_queda(["Ana", "Leo", "Eva"], 1) = 'Eva'; quien_queda(["Ana"], 7) = 'Ana'
rompe: ["Ana", "Leo"], 3
vale: len(personas) > 0 and 0 < cada <= 1000 | Tiene que haber alguien, y se cuenta hasta un número entre 1 y 1000.
pista: ¿Cuándo hace algo distinto el `min`?
pista: Cuando se cuenta hasta más de las que quedan. Con dos personas y contando hasta tres, ¿a quién le toca?
```

```rota
def quien_queda(personas, cada):
    corro = Cola(len(personas))
    for persona in personas:
        corro.poner(persona)
    while len(corro) > 1:
        for vez in range(min(cada, len(corro)) - 1):
            corro.poner(corro.quitar())
        corro.quitar()
    return corro.quitar()
```

Con Ana y Leo, «uno, dos, tres» es Ana, Leo, Ana: se va Ana. Esta versión para en el dos, y se va Leo. Contar de más sí sirve: **da la vuelta y cae en otra persona**. Se puede ahorrar, pero con el resto, como en el arreglo, y no con el mínimo.

Los tres casos contaban hasta uno o dos, o tenían a una persona sola. Cuando algo da vueltas, prueba siempre a **pasarte**.
