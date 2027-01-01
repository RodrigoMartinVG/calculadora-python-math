# Problemas mezclados

Seis problemas de toda la etapa, sin decir de qué ficha sale cada uno. Unos piden enseñarle a Python algo que no conoce, y otros, elegir dónde guardar las cosas. Al resolver cada uno se dice de dónde venía.

### Pasada la medianoche

Con números sueltos, Python no sabe que después de las 23:59 vienen las 00:00. Escribe la clase `Hora` para que se le puedan sumar minutos: `Hora(23, 50) + 15` son las 00:05. También puede ser un número negativo, o más de un día. El `:02` que verás al final del código escribe siempre dos cifras: `05`, y no `5`.

```problema
casos: Hora(10, 20) + 15 = 10:35; Hora(10, 50) + 15 = 11:05; Hora(23, 50) + 15 = 00:05; Hora(9, 5) + 0 = 09:05; Hora(22, 0) + 600 = 08:00; Hora(0, 10) + -20 = 23:50; Hora(12, 0) + 1500 = 13:00
pista: Este código da las 10:65. Es más fácil si se cuenta todo en minutos desde la medianoche, y al final se vuelve a partir en horas y minutos.
pista: Un día tiene 24 × 60 minutos. Con el resto de dividir entre eso, después del último minuto se vuelve a empezar en 0, y antes del primero, por el final.
```

```empieza
class Hora:
    def __init__(self, horas, minutos):
        self.horas = horas
        self.minutos = minutos

    def __add__(self, cuantos):
        return Hora(self.horas, self.minutos + cuantos)

    def __repr__(self):
        return f"{self.horas:02}:{self.minutos:02}"
```

```resuelto
class Hora:
    def __init__(self, horas, minutos):
        self.horas = horas
        self.minutos = minutos

    def __add__(self, cuantos):
        total = (self.horas * 60 + self.minutos + cuantos) % (24 * 60)
        return Hora(total // 60, total % 60)

    def __repr__(self):
        return f"{self.horas:02}:{self.minutos:02}"
```

**Venía de Fracciones exactas.** Un objeto guarda dos números, y `+` dice qué quiere decir sumar. Aquí se suman una hora y un número, que no son lo mismo: por eso `cuantos` no tiene `.minutos`. Python trae las horas y las fechas hechas, en `datetime`.

### Quién falta por contestar

Mandaste una invitación, y te van llegando respuestas. Hay quien contesta dos veces, y ha escrito alguien a quien no invitaste. Escribe `sin_contestar`, que recibe los invitados y los que han respondido, y devuelve los que faltan, en orden alfabético.

```problema
casos: sin_contestar(["Ana", "Luis", "Eva"], ["Eva"]) = ["Ana", "Luis"]; sin_contestar(["Sol", "Bea", "Iker"], ["Iker", "Iker"]) = ["Bea", "Sol"]; sin_contestar(["Ana"], ["Ana", "Teo"]) = []; sin_contestar(["Luis", "Ana"], []) = ["Ana", "Luis"]; sin_contestar([], ["Teo"]) = []
pista: Este código da los que contestan sin estar invitados. Es justo la pregunta contraria.
pista: Con dos conjuntos es una resta. ¿Cuál va delante? Y `sorted` hace una lista ordenada con lo que quede.
```

```empieza
def sin_contestar(invitados, respuestas):
    faltan = []
    for nombre in respuestas:
        if nombre not in invitados:
            faltan.append(nombre)
    return faltan
```

```resuelto
def sin_contestar(invitados, respuestas):
    return sorted(set(invitados) - set(respuestas))
```

**Venía de Operaciones con conjuntos.** La resta no es igual en los dos sentidos: `a - b` son los que faltan, y `b - a`, los que se han colado. Los repetidos no molestan, porque en un conjunto no los hay.

### Lo que comparten dos polinomios

x² + 5x + 6 y x² + 3x + 2 tienen un factor en común: los dos se dividen exactamente entre x + 2. Escribe `mcd_polinomios`, que recibe dos listas de coeficientes y devuelve el mayor polinomio que divide a las dos. Se da siempre empezando por 1: x + 2, y no 2x + 4.

Divide con `dividir_exacto`. Con decimales, un resto que tendría que ser 0 sale a veces 0.0000000000000001, y ya no se sabe cuándo parar.

```problema
casos: mcd_polinomios([1, 5, 6], [1, 3, 2]) = [1, 2]; mcd_polinomios([1, 0, -1], [1, -1]) = [1, -1]; mcd_polinomios([1, 1], [1, 2]) = [1]; mcd_polinomios([1, -7, 12], [3, -13, 12]) = [1, -3]; mcd_polinomios([1, 6, 11, 6], [1, 3, 2]) = [1, 3, 2]; mcd_polinomios([1, 3, 3], [1, 3, 2]) = [1]; mcd_polinomios([1, 1, 0], [1, 0, 0]) = [1, 0]
pista: Es Euclides, y este código casi lo tiene. Pero lo que sobra puede empezar por 0, y entonces la división siguiente falla. ¿Qué le quitarías?
pista: Los ceros de delante, uno a uno, mientras los haya: `q = q[1:]`. Si solo había ceros, la lista se queda vacía, y el bucle termina.
```

```empieza
from algoritmos.variantes import dividir_exacto

def mcd_polinomios(p, q):
    while len(q) > 0:
        p, q = q, dividir_exacto(p, q)[1]
    return [c / p[0] for c in p]
```

```resuelto
from algoritmos.variantes import dividir_exacto

def mcd_polinomios(p, q):
    while len(q) > 0:
        p, q = q, dividir_exacto(p, q)[1]
        while len(q) > 0 and q[0] == 0:
            q = q[1:]
    return [c / p[0] for c in p]
```

**Venía de División de polinomios**, y de la primera ficha de todas. El algoritmo de Euclides solo necesita que haya un resto, y que cada vez sea más pequeño. Por eso sirve igual para números y para polinomios. Con esto se simplifica una fracción de polinomios, como se simplifica 6/8.

### Las mismas letras

«Roma», «amor» y «mora» llevan las mismas letras. Escribe `anagramas`, que recibe una lista de palabras y devuelve los grupos de las que tienen las mismas, en el orden en que salen. Las que no tienen pareja no se ponen.

```problema
casos: anagramas(["roma", "sol", "amor", "pan", "mora", "los"]) = [["roma", "amor", "mora"], ["sol", "los"]]; anagramas(["sol", "mar"]) = []; anagramas(["oso", "soo", "osos"]) = [["oso", "soo"]]; anagramas([]) = []; anagramas(["la", "al", "ala"]) = [["la", "al"]]
pista: Este código junta las que miden lo mismo. Hace falta una etiqueta que sea igual para «roma» y para «amor», y distinta para «pino».
pista: Las letras puestas en orden: las de las dos son `amor`. `sorted(palabra)` da una lista, que no puede ser la clave de un diccionario. Con `"".join(…)` vuelve a ser un texto.
```

```empieza
def anagramas(palabras):
    grupos = {}
    for palabra in palabras:
        etiqueta = len(palabra)
        if etiqueta not in grupos:
            grupos[etiqueta] = []
        grupos[etiqueta].append(palabra)
    return [grupo for grupo in grupos.values() if len(grupo) > 1]
```

```resuelto
def anagramas(palabras):
    grupos = {}
    for palabra in palabras:
        etiqueta = "".join(sorted(palabra))
        if etiqueta not in grupos:
            grupos[etiqueta] = []
        grupos[etiqueta].append(palabra)
    return [grupo for grupo in grupos.values() if len(grupo) > 1]
```

**Venía de Relaciones.** «Tener las mismas letras» es una equivalencia, y esta es su etiqueta. Encontrarla es toda la gracia: con ella no hay que comparar ninguna palabra con otra. Si solo miraras qué letras hay, y no cuántas veces, «oso» y «osos» irían juntas.

### La clasificación

`sorted` sabe ordenar números y textos, pero no equipos. Lo único que necesita es saber cuál de dos va delante, y se lo pregunta a `__lt__`, que es lo que Python ejecuta cuando encuentra un `<`. Escribe la clase `Equipo`: va delante el que tiene más puntos. Si empatan, el que ha metido más goles, y si también empatan, por orden alfabético.

```problema
casos: sorted([Equipo("Norte", 6, 3), Equipo("Sur", 9, 1), Equipo("Este", 6, 5)]) = [Sur, Este, Norte]; sorted([Equipo("Sur", 4, 2), Equipo("Este", 4, 2)]) = [Este, Sur]; Equipo("Sur", 3, 9) < Equipo("Norte", 4, 0) = False; Equipo("Sur", 3, 9) < Equipo("Norte", 3, 1) = True; Equipo("Este", 3, 1) < Equipo("Norte", 3, 9) = False; Equipo("Sur", 3, 1) < Equipo("Sur", 3, 1) = False
pista: Este código pone delante al que tiene menos puntos, y no mira nada más.
pista: Mira primero si los puntos son distintos: si lo son, ya está decidido. Si no, haz lo mismo con los goles. Y si tampoco, compara los nombres.
```

```empieza
class Equipo:
    def __init__(self, nombre, puntos, goles):
        self.nombre = nombre
        self.puntos = puntos
        self.goles = goles

    def __lt__(self, otro):
        return self.puntos < otro.puntos

    def __repr__(self):
        return self.nombre
```

```resuelto
class Equipo:
    def __init__(self, nombre, puntos, goles):
        self.nombre = nombre
        self.puntos = puntos
        self.goles = goles

    def __lt__(self, otro):
        if self.puntos != otro.puntos:
            return self.puntos > otro.puntos
        if self.goles != otro.goles:
            return self.goles > otro.goles
        return self.nombre < otro.nombre

    def __repr__(self):
        return self.nombre
```

**Venía de Fracciones exactas y de Relaciones.** De la primera, los nombres con dos guiones que Python reconoce. De la segunda, que para ordenar basta con una regla, si cumple lo que tiene que cumplir. Con ese `__lt__` funcionan también `min` y tu ordenación por inserción. Y `max`, con una sorpresa: da el **último** de la clasificación. Para Python, el mayor es el que va detrás.

### Un sudoku a medias

En un sudoku pequeño, de 4 por 4, no se puede repetir un número en ninguna fila, ni columna, ni en ninguno de los cuatro cuadros de 2 por 2. Los huecos son ceros. Escribe `sudoku_sin_fallos`, que dice si, de momento, no hay ninguno repetido.

```problema
casos: sudoku_sin_fallos([[1, 2, 3, 4], [3, 4, 1, 2], [2, 1, 4, 3], [4, 3, 2, 1]]) = True; sudoku_sin_fallos([[1, 0, 0, 1], [0, 0, 0, 0], [0, 0, 0, 0], [0, 0, 0, 0]]) = False; sudoku_sin_fallos([[1, 0, 0, 0], [0, 0, 0, 0], [1, 0, 0, 0], [0, 0, 0, 0]]) = False; sudoku_sin_fallos([[1, 0, 0, 0], [0, 1, 0, 0], [0, 0, 0, 0], [0, 0, 0, 0]]) = False; sudoku_sin_fallos([[1, 2, 3, 4], [2, 3, 4, 1], [3, 4, 1, 2], [4, 1, 2, 3]]) = False; sudoku_sin_fallos([[0, 0, 0, 0], [0, 0, 0, 0], [0, 0, 0, 0], [0, 0, 0, 0]]) = True; sudoku_sin_fallos([[1, 0, 0, 0], [0, 0, 1, 0], [0, 1, 0, 0], [0, 0, 0, 1]]) = True
pista: Este código solo vigila las filas. Apunta en `vistos` que en la fila 0 ya hay un 1. ¿Cómo apuntarías que en la columna 0 también, sin que se confundan?
pista: Con otra tupla, que diga qué es: `("columna", j, n)`. Y el cuadro se sabe con `i // 2` y `j // 2`.
```

```empieza
def sudoku_sin_fallos(tablero):
    vistos = set()
    for i, fila in enumerate(tablero):
        for j, n in enumerate(fila):
            if n != 0:
                for sitio in [("fila", i, n)]:
                    if sitio in vistos:
                        return False
                    vistos.add(sitio)
    return True
```

```resuelto
def sudoku_sin_fallos(tablero):
    vistos = set()
    for i, fila in enumerate(tablero):
        for j, n in enumerate(fila):
            if n != 0:
                for sitio in [("fila", i, n), ("columna", j, n), ("cuadro", i // 2, j // 2, n)]:
                    if sitio in vistos:
                        return False
                    vistos.add(sitio)
    return True
```

**Venía de Operaciones con conjuntos.** Sin él harían falta tres comprobaciones distintas. Con un conjunto es una sola pregunta, «¿esto ya lo he visto?», y lo único que cambia es qué se apunta. En la etapa 12, un programa colocará piezas haciéndose esta misma pregunta.
