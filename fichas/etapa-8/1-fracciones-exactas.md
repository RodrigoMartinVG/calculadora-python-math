# Fracciones exactas
funcion: Fraccion
llamada: Fraccion(a, b) + Fraccion(c, d)
entradas: a = 1, b = 3, c = 1, d = 6
resumen: Suma, multiplica y compara fracciones sin perder nada, escribiendo `+` y `*` como con cualquier número.
aprendes: a crear tus propios objetos, con lo que llevan dentro y lo que saben hacer.
siguiente: Una fracción son dos números que van juntos. En la próxima, un objeto guarda una lista entera, y además se puede usar como si fuera una función.

## A mano

Tres hermanas heredan una casa. A la mayor le toca la mitad; a la mediana, un tercio, y a la pequeña, un sexto. ¿Está repartida entera? Pregúntaselo a Python, y dirá que no: `1/2 + 1/3 + 1/6` le da 0.9999999999999999. Los decimales se cortan, y se pierde un trocito. Así que toca hacerlo como en la escuela.

Empieza por las dos menores. **¿Tienen entre las dos lo mismo que la mayor?** No se pueden contar juntos un tercio y un sexto, porque son trozos de distinto tamaño. Hay que partirlos hasta que midan igual:

| | Es | Cada trozo, en | Quedan |
|---|---|---|---|
| La mediana | 1/3 | 6 | 6 de 18 |
| La pequeña | 1/6 | 3 | 3 de 18 |
| Las dos | | | 9 de 18 |

Cada trozo se parte en tantos como dice el número de abajo **del otro**: los tercios, en 6, y los sextos, en 3. Así todos son de 1/18. Nueve de dieciocho es la mitad. Sí: tienen lo mismo.

**Ahora tú.** Suma 1/4 y 1/6 de la misma manera. ¿En cuántos trozos iguales queda todo? ¿Cuántos hay? ¿Se puede decir con números más pequeños?

```respuesta
Queda en trozos de 1/24. Los cuartos se parten en 6, y los sextos, en 4: 6 y 4 son **10 de 24**. Con números más pequeños, partiendo los dos entre 2, **5/12**.
```

```datos
1 / 2 + 1 / 3 + 1 / 6 == 0.9999999999999999 = True
str(Fraccion(1, 4) + Fraccion(1, 6)) == "5/12" = True
1 * 6 + 1 * 4 = 10
```

## Predecir

Hasta ahora escribías funciones. Esto es una **clase**: dice qué lleva dentro una fracción y qué sabe hacer. Cada función de dentro tiene un nombre raro, con dos rayas a cada lado, y Python la usa cuando le toca. Cuando escribes un `+` entre dos fracciones, ejecuta `__add__`.

```partes
2-7: Crear una fracción, ya simplificada
9-12: Sumar: partir los trozos y juntarlos
14-15: Multiplicar: arriba con arriba y abajo con abajo
17-18: Cuándo dos fracciones son la misma
20-21: Cómo se escribe
```

```predecir
pregunta: Haces `f = Fraccion(6, 8)`. ¿Cuánto vale `f.den`?
respuesta: 4
comprobar: da Fraccion(6, 8).den
si 8: Eso es lo que recibe. ¿Qué hace con los dos números antes de guardarlos?
si 2: Ese es el número que divide a los dos. ¿Entre qué lo divide?
si 3: Ese es el de arriba, `f.num`.
pista: Al crearla pasan dos cosas. Primero busca lo más grande que divide a los dos números. ¿Y después?
explicacion: 6 y 8 se pueden dividir entre 2, y quedan 3 y 4. Lo hace al crearla, así que ninguna fracción está nunca sin simplificar.
```

```repaso
pregunta: ¿Cuál es el denominador de `Fraccion({a}, {b}) + Fraccion({c}, {d})`?
comprobar: da (Fraccion({a}, {b}) + Fraccion({c}, {d})).den
con: 1, 2, 1, 3; 1, 2, 1, 4; 1, 6, 1, 3; 2, 5, 1, 10; 1, 4, 3, 4; 1, 8, 3, 8; 2, 3, 1, 4
pista: Multiplica los dos de abajo, mira cuántos trozos hay arriba y después simplifica.
explicacion: Con el producto de los dos de abajo, todos los trozos miden lo mismo. Al crear el resultado se divide arriba y abajo entre lo más grande que se pueda.
```

## Ejecutar

Cada barra es la casa entera, y lo marcado es lo que toca a cada una. El programa las parte hasta que los trozos miden lo mismo, los junta en la tercera, y al crear el resultado los agrupa otra vez en trozos grandes.

Fíjate en que no se queda en `__add__`: para devolver la suma crea una fracción nueva, y eso pasa por `__init__`.

```frases
3 si "otra" not in inicio: Quieres crear {num}/{den}. ¿El de abajo es 0?
3: Crear la fracción es volver al principio, a `__init__`. ¿El de abajo es 0?
4: No existe ninguna fracción con un 0 debajo. En lugar de crearla, da un error.
5: No es 0. Busca el número más grande que divide a los dos, a {num} y a {den}.
6 si comun < 0: Da {comun}, con signo menos. Al dividir entre él, el signo pasa arriba.
6 si comun == 1: Solo los divide el 1. Los trozos ya son lo más grandes que pueden ser.
6: Es {comun}. De cada {comun} trozos se hace uno grande. Arriba quedan {num // comun}.
7: Y abajo, {den // comun}.
10 si isinstance(otra, int): Va a buscar el denominador de cada una. Pero lo segundo es un número suelto, el {otra}, y no tiene.
10 si self.den == otra.den: Los trozos ya miden lo mismo, 1/{self.den}. Como no lo mira, los parte de todas formas.
10: Unos trozos son de 1/{self.den} y otros de 1/{otra.den}: no se pueden contar juntos. Va a partirlos.
11: Ahora todos son de 1/{den}. Falta contar cuántos hay.
12: {self.num * otra.den} de la primera y {otra.num * self.den} de la segunda: {num} trozos de 1/{den}. Con eso crea una fracción.
fin si "otra" not in inicio: Devuelve {Fraccion(num, den)}. Ya está creada, y simplificada.
fin si Fraccion(num, den) == Fraccion(1, 2): Devuelve 1/2. Entre las dos tienen la mitad de la casa, lo mismo que la mayor.
fin si num == den: Devuelve 1/1. Es la casa entera.
fin si 0 < num < den: Devuelve {Fraccion(num, den)}. Entre las dos juntan {Fraccion(num, den)} de la casa.
fin si num > den > 0: Devuelve {Fraccion(num, den)}. Es más de una casa entera.
fin: Devuelve {Fraccion(num, den)}.
```

```pregunta
10 si self.den != otra.den: ¿En cuántos trozos iguales va a partir cada barra?
opciones: {sorted({self.den * otra.den, self.den + otra.den, self.den * otra.den // mcd(self.den, otra.den), self.den * otra.den * 2})}
respuesta: {self.den * otra.den}
acierto: {self.den} × {otra.den}. Así cada trozo de la primera se parte en {otra.den}, y cada uno de la segunda, en {self.den}.
fallo si dicha == self.den + otra.den: Con {dicha} no salen trozos enteros de las dos.
fallo si dicha < buena: Con {dicha} también bastaría, y son menos. Pero habría que buscarlo antes. Multiplicar los dos vale siempre, y lo que sobre se arregla al simplificar.
fallo: Son más de los que hacen falta. ¿Qué número se puede dividir seguro entre los dos?

5 si "otra" in inicio and mcd(num, den) > 1: ¿De cuántos en cuántos se pueden agrupar?
opciones: {sorted({mcd(num, den), den, max(2, mcd(num, den) - 1), 1})}
respuesta: {mcd(num, den)}
acierto: De {dicha} en {dicha}, y no sobra ninguno ni arriba ni abajo.
fallo si dicha == 1: Eso es dejarlos como están. Se pueden hacer trozos más grandes.
fallo: Tiene que dividir a los dos, a {num} y a {den}, sin que sobre nada.
```

Cambia ahora las piezas de cada barra. ¿Encuentras dos fracciones que sumen exactamente 1? ¿Y dos cuya suma no se pueda simplificar?

## Entender

**Lo que lleva y lo que sabe.** Una fracción lleva dos números, `num` y `den`, y viajan siempre juntos. Con una lista también podrías llevarlos, pero una lista no sabe que es una fracción: `[1, 3] + [1, 6]` es `[1, 3, 1, 6]`. La clase dice qué quiere decir `+` cuando son fracciones.

**Qué es `self`.** La fracción que está trabajando. En `a + b`, Python ejecuta `__add__` con `self` siendo `a` y `otra` siendo `b`. No hay más: `self.den` es el denominador de `a`.

**Un solo sitio donde simplificar.** Ni `__add__` ni `__mul__` se preocupan de eso. Las dos terminan creando una fracción, y todas nacen por la misma puerta. Por eso `__eq__` puede ser tan corta: si las dos están simplificadas, son iguales solo cuando sus números lo son.

**Lo que has ganado.** Ahora la pregunta de la casa se escribe tal cual:

```python
Fraccion(1, 2) + Fraccion(1, 3) + Fraccion(1, 6) == Fraccion(1, 1)
```

```salida
True
```

Nadie que lea esa línea necesita saber cómo se suman fracciones. Ni siquiera tú, dentro de un mes.

```lineas
1: Crea una clase nueva. Lo que hay dentro dice cómo es cada fracción.
2: Lo que se hace al crear una. `self` es la fracción que está naciendo, y todavía está vacía.
3: ¿Hay un 0 debajo?
4: Entonces se niega a crearla, con el mismo error que da Python al dividir entre 0.
5: El número más grande que divide a los dos, con el `mcd` de tu primera ficha.
6: Guarda dentro de la fracción el de arriba, ya simplificado.
7: Y el de abajo.
9: Lo que se hace al encontrar un `+`. `self` es la de la izquierda, y `otra`, la de la derecha.
10: En cuántos trozos iguales se parte cada una.
11: Cuántos trozos hay en total, sumando los de las dos.
12: Crea la fracción del resultado, que se simplifica sola.
14: Lo que se hace al encontrar un `*`.
15: Un tercio de la mitad: se multiplica arriba y se multiplica abajo.
17: Lo que se hace al encontrar un `==`.
18: Son la misma si coinciden los dos números.
20: Lo que se escribe en la pantalla al enseñarla.
21: El de arriba, una raya y el de abajo.
```

```python-nuevo
`class`: Crea una clase: una forma nueva de objeto. Las que escribes tú empiezan por mayúscula, y así se distinguen de las funciones.
`Fraccion(1, 3)`: Crea un objeto de esa clase. Parece una llamada, y lo es: ejecuta `__init__`.
`self`: El objeto que está trabajando. Va siempre el primero en las funciones de una clase, que se llaman **métodos**, y no se escribe al usarlos.
`self.num`: Lo que el objeto guarda con ese nombre. Fuera de la clase se pone el nombre del objeto: `f = Fraccion(1, 3)` y `f.num` es 1. Se llaman **atributos**.
`__init__`: Lo que se ejecuta al crear un objeto. Aquí se guarda lo que va a llevar dentro.
`raise ZeroDivisionError("…")`: El mismo error que da `1 / 0`.
`__add__`, `__mul__` y `__eq__`: Lo que ejecuta Python al encontrar `+`, `*` y `==`. El objeto de la izquierda es `self`.
`__repr__`: Devuelve el texto con el que se enseña. Sin él, Python escribiría algo como `<Fraccion object at 0x10f3a2>`.
```

## Cambiar

A tu fracción le faltan dos cuentas. Escribe `FraccionCompleta`, que además sabe restar y dividir. Los nombres que busca Python son `__sub__`, para `-`, y `__truediv__`, para `/`. Ahora mismo son una copia de la suma y del producto.

```cambiar
funcion: FraccionCompleta
pista: Restar es igual que sumar, menos en un signo. Y para dividir entre 2/3 se multiplica por 3/2: la segunda, dada la vuelta.
casos: FraccionCompleta(1, 2) - FraccionCompleta(1, 3) = 1/6; FraccionCompleta(1, 4) - FraccionCompleta(3, 4) = -1/2; FraccionCompleta(1, 2) / FraccionCompleta(3, 4) = 2/3; FraccionCompleta(3, 1) / FraccionCompleta(-1, 2) = -6/1; FraccionCompleta(1, 3) + FraccionCompleta(1, 6) = 1/2; FraccionCompleta(2, 3) * FraccionCompleta(5, 7) = 10/21; FraccionCompleta(1, 2) / FraccionCompleta(-3, 5) = -5/6
```

```inicio
class FraccionCompleta:
    def __init__(self, num, den):
        if den == 0:
            raise ZeroDivisionError("el denominador no puede ser 0")
        comun = mcd(num, den)
        self.num = num // comun
        self.den = den // comun

    def __add__(self, otra):
        den = self.den * otra.den
        num = self.num * otra.den + otra.num * self.den
        return FraccionCompleta(num, den)

    def __sub__(self, otra):
        den = self.den * otra.den
        num = self.num * otra.den + otra.num * self.den
        return FraccionCompleta(num, den)

    def __mul__(self, otra):
        return FraccionCompleta(self.num * otra.num, self.den * otra.den)

    def __truediv__(self, otra):
        return FraccionCompleta(self.num * otra.num, self.den * otra.den)

    def __eq__(self, otra):
        return self.num == otra.num and self.den == otra.den

    def __repr__(self):
        return f"{self.num}/{self.den}"
```

```solucion
class FraccionCompleta:
    def __init__(self, num, den):
        if den == 0:
            raise ZeroDivisionError("el denominador no puede ser 0")
        comun = mcd(num, den)
        self.num = num // comun
        self.den = den // comun

    def __add__(self, otra):
        den = self.den * otra.den
        num = self.num * otra.den + otra.num * self.den
        return FraccionCompleta(num, den)

    def __sub__(self, otra):
        den = self.den * otra.den
        num = self.num * otra.den - otra.num * self.den
        return FraccionCompleta(num, den)

    def __mul__(self, otra):
        return FraccionCompleta(self.num * otra.num, self.den * otra.den)

    def __truediv__(self, otra):
        return FraccionCompleta(self.num * otra.den, self.den * otra.num)

    def __eq__(self, otra):
        return self.num == otra.num and self.den == otra.den

    def __repr__(self):
        return f"{self.num}/{self.den}"
```

No has escrito qué pasa al dividir entre una fracción que vale 0. Pruébalo: da el error correcto. Al darle la vuelta, el 0 queda debajo, y de eso ya se ocupa `__init__`.

## Llevar al límite

```limite
Fraccion(1, 0) = ZeroDivisionError | Correcto. No existe, y no se deja crear.
Fraccion(1, -2) = -1/2 | Correcto, y sin haberlo pensado. `mcd(1, -2)` da −1, y al dividir los dos entre −1 el signo pasa arriba.
Fraccion(1, 2) + 1 = AttributeError | Falla. Busca el denominador del 1, y un número entero no tiene.
Fraccion(0.1, 1) = 3602879701896397.0/3.602879701896397e+16 | Falla. Con decimales no se queja, y lo que sale no le sirve a nadie.
```

```arreglo
caso: Fraccion(1, 2) + 1
pista: ¿Cómo se escribe el 1 en forma de fracción? ¿Y cuándo habría que cambiarlo?
idea: Si lo que llega es un entero, convertirlo en una fracción con un 1 debajo, y seguir como siempre.
prueba: FraccionConEnteros(1, 2) + 1 = 3/2; FraccionConEnteros(1, 2) + FraccionConEnteros(1, 3) = 5/6; FraccionConEnteros(-1, 2) + 0 = -1/2
cuesta: Solo arregla la suma. `Fraccion(1, 1) == 1` da el mismo error, y cada método necesita su línea. Y al revés, `1 + FraccionConEnteros(1, 2)`, sigue fallando: el de la izquierda es el 1, y Python le pregunta primero a él. Para eso hay otro método, `__radd__`, el del que está a la derecha.
```

```arreglado
FraccionConEnteros
```

```python-nuevo
`isinstance()`: Dice si algo es de una clase. `isinstance(3, int)` es `True`: el 3 es un número entero.
`raise TypeError("…")`: El error que da Python cuando recibe algo de una clase que no le sirve.
```

```arreglo
caso: Fraccion(0.1, 1)
pista: Esta fracción no debería existir. ¿Dónde se decide si una fracción se crea o no?
idea: Mirarlo en `__init__`, antes que nada, y negarse si alguno no es entero. Es mejor un error aquí que un disparate tres cuentas después.
prueba: FraccionDeEnteros(0.1, 1) = TypeError; FraccionDeEnteros(1, 10) = 1/10; FraccionDeEnteros(1, 0) = ZeroDivisionError
```

```arreglado
FraccionDeEnteros
```

**Ya sabes** crear un objeto que lleva sus datos dentro, y enseñarle a Python qué quiere decir sumarlo, multiplicarlo o compararlo.

**Hoy** el propio Python suma así cuando no quiere perder nada. La media de tres veces 0,1 tendría que ser 0,1, y con `sum(lista) / 3` da 0.10000000000000002. La función `mean`, de `statistics`, convierte antes cada número en una fracción exacta, y acierta.

```python
import statistics

lista = [0.1, 0.1, 0.1]
sum(lista) / 3, statistics.mean(lista)
```

```salida
(0.10000000000000002, 0.1)
```

```python-nuevo
`import statistics`: Trae la librería de Python para medias y cosas parecidas. `statistics.mean(lista)` es la media.
```

## Variantes

La primera es lo mismo sin clase, para ver qué se gana con ella. La segunda deja la simplificación para el final.

### Con los números sueltos

Una función normal. Recibe los cuatro números, y devuelve los dos del resultado.

```variante
funcion: sumar_fracciones
tipo: Punto de partida
mide: líneas = 3 + 5 + 6 + 7 + 10 + 11 + 12; líneas = 2 + 3 + 4 + 5
datos: 1, 3, 1, 6; 1, 2, 1, 3; 3, 4, 5, 6
iguales: b > 0 and d > 0
compara: [una.num, una.den] == otra
```

```predecir
pregunta: Para sumar 1/3 y 1/6, el programa con la clase ejecuta 15 líneas. ¿Cuántas ejecuta la función?
respuesta: 4
comprobar: veces 2+3+4+5 sumar_fracciones(1, 3, 1, 6)
si 15: No crea ningún objeto. ¿Cuántas líneas tiene?
si 5: La primera, la de `def`, no se cuenta: solo dice cómo se llama.
pista: No hay bucles ni llamadas a otra función de la página. Cuenta sus líneas.
explicacion: Las cuatro de dentro. La clase crea tres fracciones, y cada una pasa por `__init__`.
```

Trabaja menos y es más corta. Para una suma suelta, es mejor. El problema viene con la segunda: para sumar tres fracciones hay que escribir `sumar_fracciones(*sumar_fracciones(1, 2, 1, 3), 1, 6)`, y acordarse siempre de qué número era cada uno. La clase no calcula mejor. Hace que el resto del programa se pueda leer.

### Simplificar cuando haga falta

La oficial simplifica cada vez que crea una fracción. Esta suma sin más, y solo busca el divisor común cuando se lo pides, con `simplificada()`.

```variante
funcion: FraccionPerezosa
tipo: Otra idea
llama: (FraccionPerezosa(a, b) + FraccionPerezosa(c, d)).simplificada()
mide: simplificaciones = 5; simplificaciones = 14
datos: 1, 3, 1, 6; 1, 2, 1, 3; 3, 4, 5, 6
iguales: b != 0 and d != 0
compara: str(una) == str(otra)
```

```predecir
pregunta: Sumas las diez fracciones 1/1, 1/2, 1/3… hasta 1/10 con `FraccionPerezosa`, y no simplificas nada. ¿Cuántas cifras tiene el denominador?
respuesta: 7
comprobar: da len(str((FraccionPerezosa(1, 1) + FraccionPerezosa(1, 2) + FraccionPerezosa(1, 3) + FraccionPerezosa(1, 4) + FraccionPerezosa(1, 5) + FraccionPerezosa(1, 6) + FraccionPerezosa(1, 7) + FraccionPerezosa(1, 8) + FraccionPerezosa(1, 9) + FraccionPerezosa(1, 10)).den))
si 2: Sería así si se quedara con el 10. Pero en cada suma se multiplican los dos de abajo.
si 4: Eso es ya simplificada: 2520. Aquí no se simplifica.
pista: En cada suma, el de abajo se multiplica por el nuevo. Al final es 1 × 2 × 3 × … × 10.
explicacion: Es 10!, que son 3 628 800. La oficial llega con 2520.
```

Las dos dan lo mismo, y esta divide una sola vez. A cambio, los números crecen. Sumando hasta 1/1000, el denominador tiene 2568 cifras, y simplificando en cada paso, 433. Multiplicar números de miles de cifras también cuesta. **Dejar el trabajo para luego** ahorra si al final no hace falta, o si mientras tanto no se acumula.

```datos
FraccionPerezosa(1, 1).den * math.factorial(10) = 3628800
sum((Fraccion(1, k) for k in range(1, 11)), Fraccion(0, 1)).den = 2520
len(str(math.factorial(1000))) = 2568
len(str(sum((Fraccion(1, k) for k in range(1, 1001)), Fraccion(0, 1)).den)) = 433
```

### Cuál usar

| Si… | Usa |
|---|---|
| Quieres hacer cuentas con fracciones y leerlas | `Fraccion` |
| Solo hay que sumar dos, una vez | `sumar_fracciones` |
| Son unas pocas sumas seguidas, y solo importa el final | `FraccionPerezosa` |
| Le sumas enteros | `FraccionConEnteros`, un arreglo de «Llevar al límite» |
| No te fías de lo que pueda llegar | `FraccionDeEnteros`, el otro arreglo |
| Hace falta restar o dividir | `FraccionCompleta`, la de «Cambiar» |
| Es para un programa de verdad | `Fraction`, de Python. Es lo que sigue, «En la práctica» |

## En la práctica

Python trae esta misma clase, terminada: `Fraction`, en la librería `fractions`. No hay que instalar nada.

### Lo que se usa

```python
from fractions import Fraction

f = Fraction(1, 3) + Fraction(1, 6)
print(f)
f, 1 - f, Fraction("0.125")
```

```salida
1/2
(Fraction(1, 2), Fraction(1, 2), Fraction(1, 8))
```

```python-nuevo
`from fractions import Fraction`: Trae las fracciones de Python. Se crean igual, y también desde un texto: `Fraction("0.125")` o `Fraction("1/8")`.
`.numerator` y `.denominator`: El de arriba y el de abajo.
```

### Qué hace distinto

La idea es la misma. Está escrita también en Python, y puedes leerla: es un archivo de la librería, como los tuyos.

Cambian tres cosas. Sabe hacer todas las cuentas, y con el entero a cualquiera de los dos lados. Antes de multiplicar los de abajo mira si comparten algo, y así trabaja con números más pequeños. Y no se puede tocar por dentro: `f.numerator = 5` da un error, porque una fracción no cambia. Si quieres otra, creas otra.

### Cuánto se gana

```ventaja
pregunta: Para sumar 1/1 + 1/2 + … + 1/300, ¿cuánto más rápida será `Fraction`?
una: str(suma(tuyas, Fraccion(0, 1)))
otra: str(suma(suyas, Fraction(0, 1)))
crece: fracciones
con: 10, 100, 300
hasta: 1000
importa: from fractions import Fraction
importa: def suma(fracciones, total):
importa:     for f in fracciones:
importa:         total = total + f
importa:     return total
prepara: tuyas = [Fraccion(1, k) for k in range(1, n + 1)]
prepara: suyas = [Fraction(1, k) for k in range(1, n + 1)]
da: 5 a 200
al crecer: se dispara
explicacion: Más de diez veces, y con diez fracciones no gana nada. Lo que cuesta no es sumar, es simplificar: los números pasan de cien cifras, y tu `mcd` da una vuelta por cada división. `Fraction` usa `math.gcd`, que está escrito en C.
```

### Qué límites quita

```destinos
Fraccion(1, 2) + 1 = AttributeError → Fraction(1, 2) + 1 = Fraction(3, 2) | Desaparece | Y también al revés, `1 + Fraction(1, 2)`.
Fraccion(0.1, 1) = 3602879701896397.0/3.602879701896397e+16 → Fraction(0.1, 1) = TypeError | Avisa | Con dos números, los dos tienen que ser enteros.
Fraction(0.1) = Fraction(3602879701896397, 36028797018963968) | Aparece | Con un solo decimal sí se crea, y es exacta: exactamente el número que guarda Python, que no es 1/10. Entre comillas, `Fraction("0.1")`, sí lo es.
```

### Una costumbre: que no pueda existir uno mal hecho

Podrías comprobar el 0 antes de cada suma, antes de cada producto y antes de escribirla. Y algún día se te olvidaría en uno de los sitios. Si se comprueba al crearla, basta una vez: por ahí pasan todas.

```python
class Porcentaje:
    def __init__(self, valor):
        if not 0 <= valor <= 100:
            raise ValueError("un porcentaje va de 0 a 100")
        self.valor = valor

    def __repr__(self):
        return f"{self.valor} %"

Porcentaje(120)
```

```salida
ValueError: un porcentaje va de 0 a 100
```

Cambia `Porcentaje(120)` por `Porcentaje(20)`, y se crea. El resto del programa puede confiar en que cualquier `Porcentaje` que le llegue nació bien. Solo se puede estropear después a propósito, escribiendo `p.valor = 500`. Con tu `Fraccion` pasa lo mismo, y la de Python lo impide.

### Cuándo escribir la tuya

Fracciones, nunca: la de Python es la que hay que usar. Pero cada programa tiene sus propias cosas que van juntas y tienen reglas. Un precio con su moneda, un pedido con lo que lleva, una carta de una baraja. Esas no las trae Python, y se hacen como esta.

## Resolver

Cuatro problemas, de menos a más, y al final una clase con un fallo, para romperla. No hacen falta para seguir. En los casos, una fracción se escribe como se ve en la pantalla: `1/6`.

### Lo que falta para el total

Varias personas se reparten una pizza, y cada una dice qué parte quiere. Escribe `que_sobra`, que recibe la lista de fracciones y devuelve lo que queda.

```problema
clase: Usarlo
casos: que_sobra([Fraccion(1, 2), Fraccion(1, 3)]) = 1/6; que_sobra([Fraccion(1, 4)]) = 3/4; que_sobra([]) = 1/1; que_sobra([Fraccion(1, 2), Fraccion(1, 3), Fraccion(1, 6)]) = 0/1; que_sobra([Fraccion(3, 8), Fraccion(3, 8)]) = 1/4
pista: `Fraccion` no sabe restar. ¿Se puede restar sumando?
pista: Restar un tercio es sumar **menos** un tercio. Multiplica cada parte por `Fraccion(-1, 1)` antes de sumarla. Y piensa con cuánto se empieza.
```

```empieza
def que_sobra(partes):
    queda = Fraccion(0, 1)
    for parte in partes:
        queda = queda + parte
    return queda
```

```resuelto
def que_sobra(partes):
    queda = Fraccion(1, 1)
    for parte in partes:
        queda = queda + parte * Fraccion(-1, 1)
    return queda
```

La función usa fracciones sin saber cómo son por dentro. Si mañana cambias la clase, esta sigue funcionando.

### Un decimal, en fracción

En una receta pone 0,125 litros, y la jarra tiene marcas de cuartos y de octavos. Escribe `desde_decimal`, que recibe el número **en un texto** y devuelve la fracción exacta. Si tiene decimales, van detrás de un punto. Si no, no hay punto.

```problema
clase: Usarlo
casos: desde_decimal("0.125") = 1/8; desde_decimal("3.14") = 157/50; desde_decimal("-0.5") = -1/2; desde_decimal("7") = 7/1; desde_decimal("0.1") = 1/10; desde_decimal("12.50") = 25/2
pista: Este código cuenta siempre en décimas. 0.125 son 125 **milésimas**. ¿De dónde sale ese mil?
pista: Hay tantos ceros como cifras detrás del punto. Quita el punto con `.replace(".", "")`, y `.index(".")` te dice dónde estaba.
```

```empieza
def desde_decimal(texto):
    return Fraccion(int(texto.replace(".", "")), 10)
```

```resuelto
def desde_decimal(texto):
    if "." not in texto:
        return Fraccion(int(texto), 1)
    cifras = len(texto) - texto.index(".") - 1
    return Fraccion(int(texto.replace(".", "")), 10**cifras)
```

Tiene que ser un texto. Si llegara el número 0.1, ya vendría cortado, y habría que adivinar cuál era.

### La mayor, sin dividir

Escribe `la_mayor_de`, que recibe una lista de fracciones y devuelve la mayor. Todas son positivas. Este código divide para compararlas, y en el último caso se equivoca: hay dos tan parecidas que en decimales son el mismo número.

```problema
clase: Darle la vuelta
casos: la_mayor_de([Fraccion(1, 2), Fraccion(3, 5), Fraccion(4, 7)]) = 3/5; la_mayor_de([Fraccion(2, 3)]) = 2/3; la_mayor_de([Fraccion(7, 8), Fraccion(6, 7)]) = 7/8; la_mayor_de([Fraccion(1, 3), Fraccion(100000000000000000, 299999999999999999)]) = 100000000000000000/299999999999999999
pista: ¿Qué es mayor, 3/5 o 4/7? A mano los partirías en trozos iguales. ¿Cuántos trozos tiene cada una?
pista: 3/5 son 21 trozos de 1/35, y 4/7 son 20. Los trozos de la primera son `f.num * mejor.den`, y los de la otra, al revés.
```

```empieza
def la_mayor_de(fracciones):
    mejor = fracciones[0]
    for f in fracciones:
        if f.num / f.den > mejor.num / mejor.den:
            mejor = f
    return mejor
```

```resuelto
def la_mayor_de(fracciones):
    mejor = fracciones[0]
    for f in fracciones:
        if f.num * mejor.den > mejor.num * f.den:
            mejor = f
    return mejor
```

Es la mitad de `__add__`: las dos cuentas de la línea 11, comparadas en lugar de sumadas. Si se guardara dentro de la clase, con el nombre `__gt__`, podrías escribir `f > mejor`.

### Como los egipcios

En el antiguo Egipto escribían casi todas las fracciones como suma de otras con un 1 arriba, todas distintas. 3/4 era 1/2 y 1/4. Escribe `egipcia`, que recibe una fracción entre 0 y 1 y devuelve los números de abajo. Hay muchas maneras. Usa esta, que contó Fibonacci en 1202: quita siempre **la más grande que quepa**, y sigue con lo que queda.

```problema
clase: Combinarlo
casos: egipcia(Fraccion(3, 4)) = [2, 4]; egipcia(Fraccion(4, 5)) = [2, 4, 20]; egipcia(Fraccion(1, 3)) = [3]; egipcia(Fraccion(7, 15)) = [3, 8, 120]; egipcia(Fraccion(6, 7)) = [2, 3, 42]; egipcia(Fraccion(0, 1)) = []
pista: La más grande con un 1 arriba que cabe en 4/5 es 1/2, porque 5/4 es 1,25 y hay que subir al siguiente entero. Este código no sube.
pista: Para dividir redondeando hacia arriba, suma antes el divisor menos 1: `(f.den + f.num - 1) // f.num`. Y para quitarla, súmale `Fraccion(-1, abajo)`.
```

```empieza
def egipcia(f):
    partes = []
    while f.num > 0:
        abajo = f.den // f.num
        partes.append(abajo)
        f = f + Fraccion(-1, abajo)
    return partes
```

```resuelto
def egipcia(f):
    partes = []
    while f.num > 0:
        abajo = (f.den + f.num - 1) // f.num
        partes.append(abajo)
        f = f + Fraccion(-1, abajo)
    return partes
```

Siempre termina, porque el número de arriba baja en cada vuelta. Con decimales, después de quitar las buenas queda un pellizco que no es 0, y para 0.8 saldría `[2, 4, 20, 24019198012642644]`.

### Con el divisor de Python

Quien escribió esta versión cambió `mcd` por `math.gcd`, que hace lo mismo y va más deprisa. Los tres casos de abajo salen bien.

```rompe
casos: Fraccion(1, 3) + Fraccion(1, 6) = 1/2; Fraccion(2, 4) * Fraccion(2, 3) = 1/3; Fraccion(-1, 2) + Fraccion(1, 3) = -1/6
rompe: Fraccion(1, -2) + Fraccion(1, 3)
pista: `mcd` y `math.gcd` no dan siempre lo mismo. En «Llevar al límite» hay un caso en el que eso importaba.
pista: `math.gcd` nunca lleva signo. ¿Dónde hace falta que lo lleve?
```

```rota
import math


class Fraccion:
    def __init__(self, num, den):
        if den == 0:
            raise ZeroDivisionError("el denominador no puede ser 0")
        comun = math.gcd(num, den)
        self.num = num // comun
        self.den = den // comun

    def __add__(self, otra):
        den = self.den * otra.den
        num = self.num * otra.den + otra.num * self.den
        return Fraccion(num, den)

    def __mul__(self, otra):
        return Fraccion(self.num * otra.num, self.den * otra.den)

    def __eq__(self, otra):
        return self.num == otra.num and self.den == otra.den

    def __repr__(self):
        return f"{self.num}/{self.den}"
```

Con un número negativo debajo, `math.gcd` da un número positivo, y el signo se queda donde estaba. Sale `1/-6` en lugar de `-1/6`. Vale lo mismo, pero `==` dirá que son distintas, y ese fallo aparecerá muy lejos de aquí.

La de la ficha acertaba **por casualidad**: nadie había escrito que el signo iba arriba. Cuando algo funciona sin que sepas por qué, escríbelo, o un cambio que parece inocente lo romperá.
