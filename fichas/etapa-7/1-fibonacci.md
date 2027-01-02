# Fibonacci
funcion: fibonacci
entradas: n = 6, vistos = {}
resumen: Cuenta de cuántas maneras se sube una escalera. Cada respuesta se apunta, y así no se calcula dos veces.
aprendes: a que una función recuerde lo que ya calculó, con un diccionario.
siguiente: Aquí para saber qué se está preguntando basta un número. En la siguiente hacen falta dos, y el cuaderno se convierte en una tabla.

## A mano

Estás en el primer peldaño de una escalera. Subes de uno en uno o de dos en dos, como quieras en cada paso. **¿De cuántas maneras puedes llegar al sexto?**

Se podrían escribir todas, pero es fácil olvidar alguna. Mejor piensa en el último paso. Al sexto peldaño solo se llega desde el quinto, con un paso de uno, o desde el cuarto, con un paso de dos. Así que las maneras de llegar al sexto son las de llegar al quinto más las de llegar al cuarto.

¿Y al quinto? Lo mismo: las del cuarto más las del tercero. Fíjate en que **el cuarto ya ha salido dos veces**. Si no apuntas cuántas son, las vas a contar dos veces.

| Peldaño | Maneras de llegar |
|---|---|
| 1 | 1: ya estás en él |
| 2 | 1 |
| 3 | |
| 4 | |
| 5 | |
| 6 | |

Al 2 solo se llega desde el 1, porque el peldaño 0 queda por debajo de donde estás. A ese no se llega de ninguna manera: son 0.

**Ahora tú.** Rellena la tabla. Cada casilla sale de las dos de encima. ¿Cuántas sumas te hacen falta? ¿Y si la escalera tuviese 30 peldaños?

```respuesta
En el 3 son 2; en el 4, 3; en el 5, 5, y en el 6, **8**. Han sido **4** sumas, una por casilla vacía. Con 30 peldaños serían 28, y saldrían 832 040 maneras.
```

```datos
fibonacci(6, {}) = 8
fibonacci(30, {}) = 832040
```

## Predecir

La función hace la pregunta como la has hecho tú, desde el último peldaño hacia abajo. `vistos` es el papel donde apunta. Se llama **diccionario**: guarda respuestas, y cada una se busca por su pregunta. `vistos[4]` es lo que se apuntó para el peldaño 4.

```partes
2-3: Los dos primeros peldaños ya se saben
4: ¿Está apuntado?
5-7: Si no, preguntar por los dos de abajo, sumar y apuntarlo
8: Leer lo apuntado
```

```predecir
pregunta: Sin apuntar nada, para llegar al 6 la función se llama 25 veces. Apuntando, ¿cuántas son?
respuesta: 11
comprobar: veces 2 fibonacci(6, {})
si 25: Esas son sin apuntar. En cuanto un peldaño está apuntado, por él ya no se vuelve a bajar.
si 6: Hay seis peldaños, pero por algunos se pregunta dos veces. La segunda es rápida, y también es una llamada.
si 5: Cinco sí llegan a calcular o a apuntar algo. Las demás solo leen, pero también son llamadas.
si 10: Casi: falta contar la primera, la que haces tú.
pista: Cada peldaño que se calcula, del 6 al 2, hace dos llamadas. ¿Cuántos se calculan?
explicacion: Se calculan cinco peldaños, del 2 al 6, y cada uno hace dos llamadas. Son 10, más la primera.
```

```repaso
pregunta: Con el cuaderno vacío, ¿cuántas veces se llama a la función para calcular `fibonacci({n}, {vistos})`?
comprobar: veces 2 fibonacci({n}, {vistos})
con: 3, {}; 4, {}; 5, {}; 7, {}; 8, {}; 10, {}; 12, {}
pista: Cada peldaño se calcula una sola vez, y al calcularlo pregunta por dos. ¿Cuáles no hace falta calcular?
explicacion: Se calculan todos los peldaños desde el 2, una vez cada uno, y cada uno hace dos llamadas. A eso se le suma la primera.
```

## Ejecutar

Este es el árbol de todas las preguntas que habría que hacer sin apuntar nada. Las que se hacen de verdad se encienden. Las que siguen grises al final son las que te ahorras.

Debajo está el cuaderno.

```frases
2 si veces[2] == 1: La primera llamada pregunta por el peldaño {n}.
2: Otra llamada pregunta por el peldaño {n}.
3 si n == 1: En el peldaño 1 ya estás. Hay una manera: no moverte.
3 si n == 0: Al 0 no se llega: está por debajo. Son 0 maneras.
3: Devuelve {n}, sin mirar nada más.
4: ¿Está apuntado el {n}? El cuaderno dice {vistos}.
5: No está. Pregunta de cuántas maneras se llega al {n - 1}, y espera.
6 si con_uno == 1: Al {n - 1} se llega de una manera. Ahora pregunta por el {n - 2}, y espera.
6: Al {n - 1} se llega de {con_uno} maneras. Ahora pregunta por el {n - 2}, y espera.
7 si con_dos == 1: Al {n - 2} se llega de una manera. Suma {con_uno} + 1 y apunta el resultado.
7: Al {n - 2} se llega de {con_dos} maneras. Suma {con_uno} + {con_dos} y apunta el resultado.
8 si veces[8] == veces[7]: Contesta con lo que acaba de apuntar: {vistos[n]}.
8: Sí está: {vistos[n]}. No hay nada que calcular.
fin si n < 2: Devuelve {n}. Con tan pocos peldaños no hay nada que sumar.
fin: Devuelve {vistos[n]}. Hay {vistos[n]} maneras de llegar al peldaño {n}.
```

```pregunta
4 si n in vistos and veces[4] < 9: Pregunta por el peldaño {n}. ¿Qué va a hacer?
opciones: {["Leerlo del cuaderno", "Preguntar por los dos de abajo"]}
respuesta: {"Leerlo del cuaderno"}
comprobar: {"Leerlo del cuaderno" if linea == 8 else "Preguntar por los dos de abajo"}
acierto: Está apuntado: {vistos[n]}. Todo lo que cuelga de esta llamada ya no hace falta.
fallo: Ya lo hizo otra llamada, y dejó la respuesta apuntada: {vistos[n]}.

6 si n == 4: Al 3 se llega de {con_uno} maneras. ¿Cuántas llamadas más van a hacer falta para saber las del 2?
opciones: {[1, 3, 5]}
respuesta: {1}
comprobar: {luego(7)["con_dos"]}
acierto: Una. Pregunta, y se lo leen del cuaderno: lo apuntó la que calculó el 3.
fallo si dicha == 3: Harían falta si no estuviese apuntado. Pero para calcular el 3 ya se calculó el 2.
fallo: Ni sin cuaderno harían falta tantas. Y para calcular el 3 ya se calculó el 2.
```

```comparar
mide: llamadas
Sin apuntar: {2 * fibonacci(inicio["n"] + 1, {}) - 1}
Apuntando: {veces[2]}
```

Ahora sube la escalera de uno en uno. ¿Cuántas llamadas se encienden de más cada vez? ¿Y cuántas grises aparecen?

## Entender

**Lo que se repite.** Sin cuaderno, llegar al peldaño 6 pregunta tres veces por el 3 y cinco veces por el 2. No es un descuido: cada llamada empieza de cero, y no tiene manera de saber lo que ya hicieron otras.

**El cuaderno es uno solo.** Cada llamada tiene su `n`, su `con_uno` y su `con_dos`. Pero `vistos` es el mismo para todas. Cuando se pasa un diccionario a una función no se hace una copia: todas escriben en el mismo papel. Por eso lo que apunta una le sirve a las demás.

**Cuánto se ahorra.** Cada peldaño se calcula una vez, así que el trabajo crece como la escalera. Sin apuntar crece como el resultado, que es mucho peor.

| Peldaño | Maneras | Llamadas sin apuntar | Apuntando |
|---|---|---|---|
| 10 | 55 | 177 | 19 |
| 20 | 6765 | 21 891 | 39 |
| 30 | 832 040 | 2 692 537 | 59 |

Para el peldaño 100, sin apuntar serían más de mil trillones de llamadas. A un millón por segundo, más de treinta millones de años. Apuntando son 199.

**De dónde vienen estos números.** 1, 1, 2, 3, 5, 8, 13… Se llaman **números de Fibonacci**, por un matemático de Pisa, hijo de un comerciante, que los puso en un libro de cuentas en 1202, en un problema sobre conejos. En la India ya se usaban antes para contar ritmos: cuántas maneras hay de llenar un verso con sílabas cortas, que duran uno, y largas, que duran dos. Es la misma escalera.

```datos
2 * fibonacci(11, {}) - 1 = 177
2 * fibonacci(21, {}) - 1 = 21891
2 * fibonacci(31, {}) - 1 = 2692537
fibonacci(10, {}) = 55
fibonacci(20, {}) = 6765
fibonacci(30, {}) = 832040
veces(2, "fibonacci(100, {})") = 199
2 * fibonacci(101, {}) - 1 > 10**21 = True
(2 * fibonacci(101, {}) - 1) / 1e6 / (365.25 * 24 * 3600) > 3e7 = True
```

```lineas
1: Define `fibonacci`. Recibe a qué peldaño se quiere llegar y el cuaderno donde se apunta.
2: ¿Es el peldaño 0 o el 1?
3: Entonces la respuesta es su propio número: al 0 se llega de 0 maneras, y al 1, de una.
4: ¿No está apuntado todavía?
5: Pregunta de cuántas maneras se llega al de abajo. Desde ahí se da un paso de uno.
6: Pregunta por el que está dos más abajo. Desde ahí se da un paso de dos.
7: Suma las dos respuestas y las apunta, con el número del peldaño como clave.
8: Devuelve lo que está apuntado, tanto si acaba de escribirse como si ya estaba.
```

```python-nuevo
`{}`: Un **diccionario** vacío. Guarda parejas: una clave y su valor. `{3: 2, 4: 3}` tiene dos, y se lee «para 3, 2; para 4, 3».
`vistos[4] = 3`: Apunta un 3 con la clave 4. Si ya había algo con esa clave, lo cambia. `vistos[4]` lo lee, y si no hay nada con esa clave, da un `KeyError`.
`in`: Pregunta si algo está. En un diccionario busca entre las claves: con `{3: 2}`, `3 in vistos` es verdad. En una lista o en un texto busca entre lo que hay dentro.
`not in`: Lo contrario: si no está.
```

## Cambiar

La escalera es vieja y tiene peldaños rotos. No se pueden pisar, aunque sí saltar. Escribe `subir`, que recibe a qué peldaño se quiere llegar, la lista de los rotos y el cuaderno.

```cambiar
funcion: subir
pista: Si un peldaño está roto, ¿de cuántas maneras se puede llegar a él? No hay que tocar nada más: las sumas ya cuentan con eso.
casos: subir(6, [], {}) = 8; subir(6, [4], {}) = 2; subir(10, [5], {}) = 15; subir(6, [2, 3], {}) = 0; subir(6, [6], {}) = 0; subir(40, [20], {}) = 28284465
```

```inicio
def subir(n, rotos, vistos):
    if n < 2:
        return n
    if n not in vistos:
        con_uno = subir(n - 1, rotos, vistos)
        con_dos = subir(n - 2, rotos, vistos)
        vistos[n] = con_uno + con_dos
    return vistos[n]
```

```solucion
def subir(n, rotos, vistos):
    if n < 2:
        return n
    if n in rotos:
        return 0
    if n not in vistos:
        con_uno = subir(n - 1, rotos, vistos)
        con_dos = subir(n - 2, rotos, vistos)
        vistos[n] = con_uno + con_dos
    return vistos[n]
```

Un solo caso base más, y todo lo demás se recoloca solo. Con dos rotos seguidos no se puede pasar, y sale 0 sin haber escrito nada para eso.

## Llevar al límite

```limite
fibonacci(0, {}) = 0 | Correcto. El peldaño 0 queda por debajo, y no se baja.
fibonacci(-1, {}) = -1 | Falla. No hay un peldaño -1, y tampoco «menos una» maneras de llegar.
fibonacci(1000, {}) = RecursionError | Falla. Son pocas llamadas, pero para llegar a la primera que contesta hay que tener mil esperando a la vez.
fibonacci(5, {3: 10}) = 21 | Falla. Son 5. El cuaderno venía escrito, y se fía de lo que pone.
```

```arreglo
caso: fibonacci(-1, {})
pista: `n < 2` deja pasar al 0 y al 1, que sí valen. ¿A quién más?
idea: Comprobarlo antes de nada, y parar con un error que lo diga.
prueba: fibonacci_comprobando(-1, {}) = ValueError; fibonacci_comprobando(0, {}) = 0; fibonacci_comprobando(6, {}) = 8
cuesta: Una comparación más en cada llamada.
```

```arreglado
fibonacci_comprobando
```

```arreglo
caso: fibonacci(1000, {})
pista: Si en el cuaderno ya estuviese el 900, ¿cuántas llamadas tendrían que esperar?
idea: Preguntar antes por los de en medio, de cien en cien. Cada pregunta encuentra apuntada la anterior, y nunca esperan más de cien. Las respuestas se tiran: lo que importa es que queden en el cuaderno.
prueba: len(str(fibonacci_por_tramos(1000, {}))) = 209; fibonacci_por_tramos(6, {}) = 8; fibonacci_por_tramos(0, {}) = 0
cuesta: Dos líneas. La función de siempre se queda como está.
```

```arreglado
fibonacci_por_tramos
```

```arreglo
caso: fibonacci(5, {3: 10})
pista: Quien la usa solo quiere decir a qué peldaño va. ¿Tiene que saber que hay un cuaderno?
idea: Otra función, que solo pide el peldaño y estrena un cuaderno cada vez. Es la que se da a los demás. La que lleva el cuaderno se queda por dentro.
prueba: fibonacci_con_su_cuaderno(5) = 5; fibonacci_con_su_cuaderno(0) = 0; fibonacci_con_su_cuaderno(100) = 354224848179261915075
cuesta: Lo apuntado se pierde al terminar. Si vas a preguntar muchas veces, conviene guardar el cuaderno.
```

```arreglado
fibonacci_con_su_cuaderno
```

**Ya sabes** hacer que una función recuerde, y cuándo sirve: cuando se le pregunta lo mismo más de una vez.

**Hoy** lo hace el navegador en el que lees esto. La primera vez que entras en una web se baja las imágenes. La segunda, si ya las tiene, no las vuelve a pedir. A eso se le llama **caché**, y el cuaderno de esta ficha es una.

## Variantes

La oficial va de arriba abajo, apuntando. Antes está la forma torpe, que no apunta. Después, una que va de abajo arriba, y otra que da saltos.

### Sin apuntar nada

La misma idea sin el cuaderno. Es lo primero que se le ocurre a cualquiera, y es correcta.

```variante
funcion: fibonacci_sin_apuntar
tipo: Punto de partida
mide: llamadas = 2; llamadas = 2
datos: 6, {}; 12, {}; 20, {}
iguales: 0 <= n <= 20
```

```predecir
pregunta: Para el peldaño 6, sin apuntar, se preguntaba cinco veces por el 2. ¿Y para el 7?
respuesta: 8
comprobar: da fibonacci_sin_apuntar(6)
si 1: Eso sería apuntando. Aquí cada vez que hace falta se vuelve a preguntar.
si 2: Preguntan por él el 4 y el 3. Pero al 4 y al 3 también se les pregunta más de una vez.
si 6: Una más sería si el 7 solo preguntase por el 6. También pregunta por el 5.
si 13: Esas son las maneras de llegar al 7. Se parece, pero no es lo que se cuenta.
pista: El 7 pregunta por el 6 y por el 5. ¿Cuántas veces pregunta por el 2 cada uno?
explicacion: Las cinco del 6 y las tres del 5. Son otra vez los números de Fibonacci.
```

Con 12 peldaños la diferencia ya se nota, y con 20 es enorme. Añade tú el 25 y mira cuánto tarda.

### De abajo arriba

Es lo que has hecho tú en papel: empezar por el primero y sumar los dos anteriores. No hace falta apuntarlos todos, porque solo se usan los dos últimos.

```variante
funcion: fibonacci_de_abajo_arriba
tipo: Escrita de otra forma
mide: sumas = 7; sumas = 4
datos: 6, {}; 20, {}; 400, {}
iguales: n >= 0
```

```predecir
pregunta: Empieza con `antes, ahora = 0, 1`. ¿Cuánto vale `antes` después de cuatro vueltas?
respuesta: 3
comprobar: tras 4 antes fibonacci_de_abajo_arriba(6)
si 5: Ese es `ahora`. `antes` va un peldaño por detrás.
si 4: Es el número de vueltas. `antes` guarda las maneras, no el peldaño.
si 2: Ese es el de después de tres vueltas.
pista: Escribe las dos variables en una tabla: 0 y 1, 1 y 1, 1 y 2…
explicacion: Pasa por 0, 1, 1, 2 y 3. Después de cuatro vueltas, `antes` son las maneras de llegar al peldaño 4.
```

No hay llamadas ni cuaderno, y con 1000 no se queda sin espacio. A cambio, hay que saber en qué orden rellenar. Aquí está claro: de abajo arriba. En otros problemas es más difícil de ver, y entonces la oficial es más cómoda, porque el orden sale solo.

### A saltos

Hay una manera de llegar a un peldaño desde los que están a la mitad. Con las maneras del 50 y las del 51 se sacan las del 100 y las del 101, multiplicando. Es la misma idea que en la potencia rápida: en lugar de avanzar uno, se dobla.

```variante
funcion: fibonacci_doblando
tipo: Otra idea
mide: llamadas = 2; llamadas = 2
datos: 6, {}; 100, {}; 400, {}
iguales: n >= 0
```

```predecir
pregunta: Las maneras del 5 son 5, y las del 6, 8. Por la línea 11, ¿cuántas son las del 10?
respuesta: 55
comprobar: da fibonacci_doblando(10, {})
si 40: Eso es 5 × 8. Hay un paréntesis: se dobla el 8, y se le resta el 5.
si 75: Eso es 5 × 2 × 8, menos 5. La resta va dentro del paréntesis.
si 80: Eso es 5 × 2 × 8. Falta restar.
pista: `a * (2 * b - a)`, con `a` igual a 5 y `b` igual a 8.
explicacion: 5 × (16 − 5) es 5 × 11.
```

**De dónde sale.** Para llegar al peldaño 10 hay que pasar por la mitad, y ahí solo pueden pasar dos cosas: o se pisa, o se salta por encima. Contando por separado los dos casos salen esas multiplicaciones. No hace falta recordarlas: con saber que existen, se encuentran.

Con el 400, la oficial hace 799 llamadas, y esta, 37. Fíjate en que también usa el cuaderno: sin él, las dos mitades preguntarían casi lo mismo, y se perdería todo lo ganado.

### Cuál usar

| Si… | Usa |
|---|---|
| Quieres ver cómo se recuerda | `fibonacci` |
| Quieres ver qué pasa si no se recuerda | `fibonacci_sin_apuntar` |
| El número es grande | `fibonacci_de_abajo_arriba` |
| Es enorme, de cientos de miles | `fibonacci_doblando` |
| Vas a preguntar por muchos | `fibonacci_por_tramos`, con el mismo cuaderno |
| Se la das a otra persona | `fibonacci_con_su_cuaderno`, un arreglo de «Llevar al límite» |
| No te fías del dato | `fibonacci_comprobando`, otro arreglo |
| Es para un programa tuyo | La torpe, con `@cache` encima. Es lo que sigue, «En la práctica» |

## En la práctica

Python trae el cuaderno hecho. Se escribe la función torpe, sin pensar en apuntar, y encima se le pone una línea.

### Lo que se usa

`cache`, de `functools`:

```python
from functools import cache

@cache
def maneras(n):
    if n < 2:
        return n
    return maneras(n - 1) + maneras(n - 2)

[maneras(6), maneras(100)]
```

```salida
[8, 354224848179261915075]
```

```python-nuevo
`@cache`: Va en la línea de encima de `def`. Le pone un cuaderno a la función: antes de entrar mira si ya contestó con esos mismos datos, y si es así, devuelve lo que apuntó. Lo que va detrás de una `@` y encima de una función se llama **decorador**: cambia cómo se comporta sin tocar su código.
```

### Qué hace distinto

La idea es la misma. Cambia quién mira el cuaderno. En la tuya, la función se llama, entra y entonces mira. Aquí se mira antes de entrar, así que si la respuesta está apuntada no llega a ejecutarse ni una línea.

Además, el cuaderno no se ve. No hay que pasarlo de una llamada a otra ni acordarse de crearlo, y nadie puede dar uno que ya venga escrito.

Como clave usa los datos que recibe la función, todos. Por eso tienen que poder ser claves: valen los números, los textos y las tuplas, pero no las listas.

### Cuánto se gana

```ventaja
pregunta: Para el peldaño 20, ¿cuánto más rápida será la función torpe con `@cache` encima?
una: fibonacci_sin_apuntar(n)
otra: con_cache(n)
crece: peldaño
con: 5, 10, 15, 20
hasta: 25
importa: from functools import cache
importa: from algoritmos.variantes import fibonacci_sin_apuntar
prepara: def con_cache(n):
prepara:     maneras = cache(lambda n: n if n < 2 else maneras(n - 1) + maneras(n - 2))
prepara:     return maneras(n)
da: 30 a 1000
al crecer: se dispara
explicacion: Decenas de veces, y con cinco peldaños más serían cientos. Con 5 pierde, porque preparar el cuaderno también cuesta. Aquí cada medida lo empieza vacío. Si lo guardase de una vez para otra, desde la segunda solo tendría que leer.
```

### Qué límites quita

`@cache` arregla uno de los tres: el cuaderno de otro. Los demás siguen, porque la función sigue siendo la tuya. Con -1 contesta lo mismo, y con 1000 se queda sin espacio.

Para eso hace falta una función pensada para estos números. SymPy tiene una:

```python
import sympy

[sympy.fibonacci(6), len(str(sympy.fibonacci(1000)))]
```

```salida
[8, 209]
```

```python-nuevo
`sympy.fibonacci()`: El número de Fibonacci que se le pida, exacto y de una vez.
```

```destinos
fibonacci(-1, {}) = -1 → sympy.fibonacci(-1) = 1 | Sigue | No avisa. Continúa la lista hacia atrás, que es otra cuenta: no son maneras de subir.
fibonacci(1000, {}) = RecursionError → len(str(sympy.fibonacci(1000))) = 209 | Desaparece | Son 209 cifras. Va a saltos, como la última variante.
fibonacci(5, {3: 10}) = 21 → sympy.fibonacci(5) = 5 | Desaparece | No hay cuaderno que darle.
cache(sum)([1, 2]) = TypeError | Aparece | Con `@cache`, los datos son la clave, y una lista no puede serlo.
```

### Una costumbre: no dejar un cuaderno por defecto

En `factorial_acumulando` viste un dato con valor por defecto: `hecho=1`. Parece buena idea hacer lo mismo aquí, y así no habría que escribir `{}` cada vez:

```python
def apuntar(cosa, cuaderno={}):
    cuaderno[cosa] = True
    return cuaderno

primero = apuntar("pan")
segundo = apuntar("leche")
segundo
```

```salida
{'pan': True, 'leche': True}
```

En el segundo tenía que estar solo la leche. Es lo que ya viste con una lista, en la ficha de la derivada: ese `{}` se crea **una sola vez**, al definir la función, y se usa en todas las llamadas. Aquí cuesta todavía más encontrarlo, porque lo apuntado de más no da un error: da respuestas de otra pregunta.

La costumbre es no poner nunca una lista ni un diccionario como valor por defecto. Se crean dentro, o se piden.

### Cuándo escribir la tuya

Casi nunca: `@cache` es más corta, más rápida y no se equivoca. Escríbela si quieres mirar o borrar lo apuntado, si hay que guardarlo en un archivo para mañana, o si lo que decide la respuesta no son todos los datos, sino solo alguno.

Y sigue haciendo falta ver que las preguntas se repiten. Eso no lo dice ninguna librería.

## Resolver

Cuatro problemas, de menos a más, y al final una función con un fallo, para romperla. No hacen falta para seguir.

### Los antepasados de un zángano

Una abeja hembra tiene madre y padre. Un zángano, que es el macho, sale de un huevo sin fecundar: solo tiene madre. Escribe `antepasados`, que dice cuántos tiene un zángano al ir hacia atrás tantas generaciones. Con 1 es su madre. Con 2, los dos padres de ella.

```problema
clase: Usarlo
casos: antepasados(1) = 1; antepasados(2) = 2; antepasados(3) = 3; antepasados(5) = 8; antepasados(10) = 89; antepasados(0) = 1
pista: Este código da dos antepasados a cada uno, y los machos solo tienen uno. Haz el árbol a mano, con tres o cuatro generaciones. ¿Qué números salen?
pista: 1, 2, 3, 5, 8… Ya tienes una función que los da. ¿Empieza en el mismo sitio?
```

```empieza
def antepasados(generaciones):
    return 2**generaciones
```

```resuelto
def antepasados(generaciones):
    return fibonacci(generaciones + 1, {})
```

¿Por qué sale la escalera? Cada abeja de una generación, hembra o macho, tiene una madre. Y cada hembra tiene además un padre. Las hembras son tantas como abejas había en la generación de antes. Así que cada generación son las dos anteriores sumadas.

### Cruzar sin perder vidas

En un juego hay que cruzar una fila de losetas, y cada una quita unas vidas al pisarla. Empiezas fuera, delante de la primera. Puedes pasar a la siguiente o saltarte una. Hay que acabar pisando la última. Escribe `menos_vidas`, que recibe lo que quita cada loseta y dice cuántas vidas se pierden como mínimo.

```problema
clase: Darle la vuelta
casos: menos_vidas([3, 5, 1, 1]) = 5; menos_vidas([2]) = 2; menos_vidas([1, 9, 1, 9, 1]) = 3; menos_vidas([4, 4, 4, 4]) = 8; menos_vidas([5, 1, 8, 2, 7, 3]) = 6; menos_vidas([9, 1]) = 1
pista: `mejor` guarda lo que cuesta llegar a cada loseta, y al principio, lo que cuesta estar fuera. Este código las pisa todas. ¿Desde qué dos sitios se puede llegar a una?
pista: Desde la anterior, que es `mejor[-1]`, o desde la de antes, que es `mejor[-2]`. En la escalera se sumaban las dos. Aquí solo interesa la menor, y `min(a, b)` te la da.
```

```empieza
def menos_vidas(quita):
    mejor = [0, quita[0]]
    for i in range(1, len(quita)):
        mejor.append(mejor[-1] + quita[i])
    return mejor[-1]
```

```resuelto
def menos_vidas(quita):
    mejor = [0, quita[0]]
    for i in range(1, len(quita)):
        mejor.append(min(mejor[-1], mejor[-2]) + quita[i])
    return mejor[-1]
```

Contar caminos y encontrar el mejor son casi el mismo programa: donde uno suma, el otro se queda con el menor. Con 30 losetas hay más de un millón de maneras de cruzar, y no has mirado ninguna entera.

```datos
fibonacci(31, {}) > 1e6 = True
```

### Gastar justo el vale

Tienes un vale y quieres gastarlo entero en dos cosas. Escribe `dos_que_suman`, que recibe los precios y lo que vale, y devuelve, en una lista, los dos que suman justo eso, en el orden en el que estaban. Si no hay, `None`. Como mucho hay una pareja.

```problema
clase: Darle la vuelta
casos: dos_que_suman([8, 3, 11, 5], 16) = [11, 5]; dos_que_suman([5, 1], 10) = None; dos_que_suman([5, 2, 5], 10) = [5, 5]; dos_que_suman([1, 7], 8) = [1, 7]; dos_que_suman([], 4) = None
pista: Este código, con `[5, 1]` y un vale de 10, compra dos veces lo mismo. ¿Entre cuáles hay que buscar la otra?
pista: Entre las que ya has visto. Ve apuntándolas en un diccionario, `vistos[x] = True`, **después** de mirar si está la que falta. Y la que ya estaba va delante.
```

```empieza
def dos_que_suman(precios, vale):
    for x in precios:
        if vale - x in precios:
            return [x, vale - x]
    return None
```

```resuelto
def dos_que_suman(precios, vale):
    vistos = {}
    for x in precios:
        if vale - x in vistos:
            return [vale - x, x]
        vistos[x] = True
    return None
```

Aquí el cuaderno no guarda cálculos, solo por dónde has pasado. Y hay otra ganancia que no se ve en los casos. Para saber si algo está en una lista, Python la recorre. En un diccionario va directamente, tenga diez cosas o un millón.

### La cuenta más larga

Elige un número. Si es par, quédate con la mitad. Si es impar, multiplícalo por 3 y suma 1. Repite hasta llegar a 1. El 6 pasa por 3, 10, 5, 16, 8, 4, 2 y 1: son 8 pasos. Nadie ha encontrado un número que no acabe en 1, y nadie ha podido demostrar que no lo haya.

`pasos` cuenta los de un número. Escribe `la_mas_larga`, que recibe hasta qué número hay que mirar y dice cuál tarda más. Si empatan, el menor.

```problema
clase: Combinarlo
casos: la_mas_larga(10) = 9; la_mas_larga(1) = 1; la_mas_larga(2) = 2; la_mas_larga(19) = 18; la_mas_larga(30) = 27; la_mas_larga(100) = 97; la_mas_larga(10000) = 6171
pista: Este código acierta, y con 10 000 hace tantas cuentas que la página lo detiene. Al contar los del 9 se pasa por el 7, y los del 7 ya se habían contado. ¿Cómo haría `fibonacci` para no repetirlos?
pista: Un cuaderno para todos: se crea en `la_mas_larga`, antes del bucle, y se le pasa a `pasos` en cada llamada. En `pasos`, solo se calcula si `n not in vistos`.
```

```empieza
def la_mas_larga(hasta):
    mejor = 1
    for n in range(2, hasta + 1):
        if pasos(n) > pasos(mejor):
            mejor = n
    return mejor


def pasos(n):
    if n == 1:
        return 0
    if n % 2 == 0:
        return 1 + pasos(n // 2)
    return 1 + pasos(3 * n + 1)
```

```resuelto
def la_mas_larga(hasta):
    vistos = {}
    mejor = 1
    for n in range(2, hasta + 1):
        if pasos(n, vistos) > pasos(mejor, vistos):
            mejor = n
    return mejor


def pasos(n, vistos):
    if n == 1:
        return 0
    if n not in vistos:
        if n % 2 == 0:
            vistos[n] = 1 + pasos(n // 2, vistos)
        else:
            vistos[n] = 1 + pasos(3 * n + 1, vistos)
    return vistos[n]
```

El 6171 da 261 pasos antes de llegar a 1. Contando de cero cada vez serían casi 850 000 pasos solo para mirar los 10 000 números. Apuntando se calculan 21 663. Si creases el cuaderno dentro del bucle, no se ahorraría nada: el orden en el que se pregunta da igual, pero el papel tiene que ser siempre el mismo.

### Tres peldaños que salen bien

Alguien leyó que hay una fórmula que da el número directamente, con la raíz de 5 y sin llamar a nadie. Es cierto, y con los peldaños de abajo acierta.

```rompe
casos: fibonacci(10, {}) = 55; fibonacci(30, {}) = 832040; fibonacci(50, {}) = 12586269025
vale: n >= 0 and vistos == {} | El peldaño tiene que ser 0 o más, y el cuaderno, vacío.
rompe: 71, {}
pista: `5**0.5` tiene infinitas cifras. ¿Cuántas guarda un ordenador?
pista: Unas dieciséis. El peldaño 50 tiene once cifras, y al redondear sobra sitio. ¿Dónde deja de sobrar?
```

```rota
def fibonacci(n, vistos):
    oro = (1 + 5**0.5) / 2
    return round(oro**n / 5**0.5)
```

Desde el peldaño 71 se equivoca siempre un poco más. No da ningún error, y el número parece bueno: solo fallan las últimas cifras.

La fórmula es verdad en matemáticas, y aquí falla porque los decimales se cortan. Cuando algo tiene que ser exacto, prueba también con datos **grandes**. Los chicos caben en cualquier sitio.
