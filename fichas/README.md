# Formato de una ficha

Cada ficha es un archivo `etapa-N/M-nombre.md`. El algoritmo está en `algoritmos/etapa_N.py`, en una función sin líneas en blanco y separada de las demás por dos. Puede usar los de fichas anteriores.

Una ficha se cita por su nombre y con un enlace, `[Euclides extendido](/fichas/euclides-extendido)`, y no por su número, que no se ve en ningún sitio de la web. En los bloques especiales, solo por su nombre.

## Cabecera

```
# Título
funcion: nombre de la función en Python
con: otras funciones que se enseñan encima, como `vecinos` (opcional)
acompañan: otras de la librería que promete el título, como `traza`. Un caso límite puede ser de una de ellas (opcional)
entradas: a = 48, b = 18. También listas, [3, 1, 2], matrices, [[1, 2], [3, 4]], y funciones, lambda x: x - 3
invariante: expresión que no cambia de una vuelta a otra (opcional)
observar: expresión que interesa ver en cada vuelta (opcional)
columnas: variables que salen en la tabla de vueltas; sin esto, todas. Salen en el orden en el que se escriben: las que cambian, y no los datos del comienzo, con las más anchas al final (opcional)
curva: f, a, b, la función que se dibuja y entre qué dos puntos, con las variables de cada paso (opcional)
entera: otra curva, que no cambia: f, min(visto["x"]), max(visto["x"]). `visto` son todos los números por los que pasó cada variable, y `ventana(f, visto["x"], x)`, un tramo redondo donde caben (opcional)
ademas: lo que el dibujo necesita y el programa no calcula, como lo que saldría con otros datos (opcional)
resumen: qué hace el algoritmo, en una frase
aprendes: lo que se aprende a programar; completa «Aprendes…», en la página de la etapa, y empieza por «a»
siguiente: por qué conviene seguir con la ficha que viene después
```

## El algoritmo oficial

Cada ficha tiene uno, y se ve debajo del título en todos los pasos. Es el que se estudia, el que trae `from algoritmos import *` y **el único con ese nombre**. Sigue siendo la versión sencilla, aunque falle con negativos: es la que se entiende.

Los demás códigos llevan otro nombre y una etiqueta que dice qué son: **Tu reto**, **Una solución**, **Arreglo** o **Variante**. Los arreglos y las variantes están en `algoritmos/variantes.py`, y en el laboratorio se traen con `from algoritmos.variantes import mcd_restando`.

## Los nueve pasos

Siempre estos títulos y en este orden. Lo que no es un bloque especial es texto normal.

| Paso | Bloques especiales |
|---|---|
| `## A mano` | `dibujo`, `respuesta` |
| `## Predecir` | `partes`, `predecir`, `repaso` |
| `## Ejecutar` | `frases`, y si hacen falta `pregunta` y `comparar`. El ejecutor se añade solo |
| `## Entender` | `lineas`, `python-nuevo` |
| `## Cambiar` | `cambiar`, `inicio` (opcional), `solucion` |
| `## Llevar al límite` | `limite`, y por cada caso que falla `arreglo` y `arreglado`. Si lo que engaña no es la función de la ficha, sino Python, un ejemplo en `python` |
| `## Variantes` | Dos o tres, cada una con su `variante` y su `predecir`. Se explican abajo |
| `## En la práctica` | Seis partes fijas, con `python`, `salida`, `ventaja` y `destinos`. Se explican abajo |
| `## Resolver` | Cuatro problemas y una función para romper. Se explican abajo |

- **`dibujo`**: el nombre de un dibujo de `src/lib/figuras/` que acompaña lo que se hace en papel, como `suelo` o `arbol`. La lista está en `Bloques.svelte`.
- **`respuesta`**: lo que sale en «Ahora tú», plegado como «Ver la respuesta». La llevan todas. Dice el resultado y, si no salta a la vista, cómo se llega a él. Va detrás de la pregunta o, si hay un dibujo, detrás del dibujo. Lo que afirma se comprueba en `datos`, como lo demás.
- **`partes`**: el nombre de cada trozo del código, con sus líneas: `4-5: Seguir con la tira`. Dice para qué sirve, con las palabras de «A mano», y no qué hace cada línea.
- **`predecir`**: `pregunta`, `respuesta`, `comprobar` y `explicacion`. `comprobar` puede ser `vueltas f(1)`, `veces 5 f(1)` (cuántas veces se ejecuta la línea 5; con `veces 5+7`, las dos sumadas), `ultimo d f(1)` (último valor de `d`), `abiertas f(1)` (cuántas llamadas llegan a estar abiertas a la vez) `tras 3 d f(1)` (lo que vale `d` después de tres vueltas) o `da f(1)` (lo que devuelve, o el resultado de cualquier cuenta). Los decimales se redondean a la millonésima, como quien contesta a mano. Con `pista`, la primera vez que se falla no se da la respuesta: se puede volver a intentar. `si 3: …` es la pista para quien contesta 3, y contesta a ese error concreto.
- **`repaso`**: la pregunta que vuelve a los días, en la página de repaso. Lleva `pregunta`, `comprobar`, `con`, `pista` y `explicacion`. Donde van los datos se escribe el nombre de la entrada entre llaves: `mcd({a}, {b})`. `con` son los juegos de datos, separados por punto y coma: al menos seis, ninguno de los que ya salen en «Predecir», y con cuatro respuestas distintas o más. La explicación tiene que valer para todos. La respuesta no se escribe: la calcula Python.
- **`tuyo`**: solo en la etapa 1, en cada reto y en cada problema. Son los datos que salen ya puestos al añadir el primer caso propio, para que solo haya que pensar qué debería salir. No pueden ser los de otro caso, y la respuesta tiene que poder calcularse a mano.
- **`frases`**: qué está por hacer cada línea, con los valores del momento. Se explica abajo.
- **`pregunta`**: lo que el dibujo pregunta antes de seguir. Se explica abajo.
- **`comparar`**: el trabajo de cada método. Se explica abajo.
- **`lineas`**: una explicación por cada línea del código, numeradas. Las que están en blanco no llevan.
- **`cambiar`**: `funcion`, `pista` y `casos`, separados por punto y coma: `f(1) = 2; f(2) = 4`.
- **`limite`**: un caso por línea: `f(1) = 2 | comentario`. Con `LIMITE` como resultado se comprueba que el cálculo se detiene; con `MEMORIA`, que no cabe en la memoria del navegador, y con el nombre de un error, como `IndexError`, que falla con ese error.
- **`arreglo`**: cómo se resuelve un caso límite que falla. Lleva `caso`, escrito igual que en `limite`; `pista`, para pensarlo antes; `idea`; `prueba`, con el mismo formato que `casos`, que puede esperar un error como `ValueError`; y `cuesta`, si se pierde algo a cambio.
- **`arreglado`**: el nombre de la función con el arreglo puesto, que está en `algoritmos/variantes.py`. Va justo detrás. Si son dos que no se entienden una sin la otra, como cifrar y descifrar, las dos, separadas por una coma. En la web se marcan las líneas nuevas. Si no hay que cambiar el programa, sino los datos, no se pone. Un `python-nuevo` detrás de un arreglo se enseña dentro de él.
- **`datos`**: de dónde sale cada número que se cuenta en el texto. No se ve en la web: solo lo leen las pruebas. `veces(8, "criba(1000)") = 1411` comprueba la cuenta y que el texto diga «1411». También vale `vueltas("es_primo(7)")`, y con las variantes. Con `= True` se comprueba algo que no es un número, como `8 * 60 / 2**9 < 1 = True`, y no se busca en el texto.

- **`laboratorio`**: código que se enseña con un botón para abrirlo en el laboratorio. Las pruebas lo ejecutan.

Los decimales se comparan con un margen de una milmillonésima, porque `0.1 + 0.2` no da 0.3 justo. Los que se devuelven enteros, como `1.4142135623730951`, se escriben con todas sus cifras: es lo que se ve en la pantalla.

También se comprueban los ejemplos escritos como «`13 // 2` es `6`» y «`range(2, 4)` da 2 y 3».

## Frases, preguntas y comparaciones

Una frase por línea, con expresiones de Python entre llaves. Si hay varias para la misma línea, se dice la primera cuya condición se cumple:

```
5 si tachado[p]: El {p} está tachado: no es primo.
5: El {p} está sin tachar. Es primo.
```

Con `fin` en lugar del número de línea se dice lo último, cuando la función devuelve su resultado. Empieza por «Devuelve…» y contesta la pregunta de «A mano».

La pregunta se escribe igual. Sale cuando se llega a esa línea y se cumple su condición. `dicha` es lo que se contestó, y `None` es el botón «Ninguno»:

```
7 si p * p <= n: ¿Cuál es el primer múltiplo de {p} que falta tachar?
opciones: {range(2, n + 1)}
respuesta: {p * p}
acierto: El {dicha}, que es {p} × {p}.
fallo si dicha % p: El {dicha} no es múltiplo de {p}.
fallo: El {dicha} falta, pero hay otro antes.
```

Cada respuesta equivocada explica qué tiene de malo. Se comprueba que todas tengan la suya y que la buena sea lo que pasa en el paso siguiente: su valor tiene que aparecer en alguna variable. Si no aparece tal cual, `comprobar: {expresión}` dice cómo se obtiene con las variables de ese paso y su `linea`.

Una ficha puede hacer varias preguntas distintas: van en el mismo bloque, separadas por una línea en blanco. En `acierto` y en `fallo` también está `buena`, la respuesta correcta. En `comprobar` también están `fin`, con las variables del último paso, `luego(3)`, con las de la próxima vez que se llegue a la línea 3, y `devuelve`, lo que devuelve la función si ese paso es el último.

En `comparar`, la primera línea dice qué se cuenta. Las demás son los métodos, y el de la ficha va al final:

```
mide: productos
De uno en uno: {inicio["exp"] - 1}
Elevando al cuadrado: {veces[5] + veces[7]}
```

En los tres bloques, además de las variables, están `inicio`, con lo que recibió la función, `veces`, con cuántas veces se llegó a cada línea, y las funciones de `algoritmos`.

Si la función se llama a sí misma, cambian tres cosas. Los pasos entran en cada llamada, con sus propias variables, y `veces` cuenta las de todas. Las líneas de otra función de la ficha, como `mezclar`, también son pasos si hay frases para ellas, y si no se pasan por alto. Y en lugar de vueltas se cuentan llamadas: `veces 15 mergesort([2, 1])`, con la primera línea de la función.

## Cuando el algoritmo es una clase

`funcion` es el nombre de la clase, y el código se enseña entero, con sus líneas en blanco, que también se cuentan. Como no se la llama igual que a una función, la cabecera dice qué se ejecuta:

```
funcion: Fraccion
llamada: Fraccion(a, b) + Fraccion(c, d)
entradas: a = 1, b = 3, c = 1, d = 6
```

- **`llamada`** es una expresión con los nombres de `entradas`. Es lo que se sigue en «Ejecutar» y lo que se escribe encima. Cada método es una llamada más, con sus pasos.
- **Un objeto se ve por dentro**, con lo que se lee en el código. Las frases usan `{self.num}`, y no `{self}`.
- **Una variante** puede ser otra clase o una función suelta. `llama` dice cómo se la llama, si no es como a la oficial, y `compara`, cuándo dan lo mismo: `una` es lo que da la oficial y `otra`, lo que da la variante. Por ejemplo, `compara: [una.num, una.den] == otra`.
- **Un problema** también puede pedir una clase. Cada caso crea lo que necesita, y el resultado va como lo escribe `str`: `Hora(23, 50) + 15 = 00:05`.

## Las variantes

Van después de «Llevar al límite», cuando ya se entiende la oficial y se sabe dónde falla. Se enseñan de dos en dos: la oficial a un lado, la variante al otro y las líneas distintas marcadas. Las dos se ejecutan con los mismos datos.

````
### Restar en lugar de dividir

En qué se diferencia, antes de verla.

```variante
funcion: mcd_restando
tipo: Otra idea
mide: divisiones = 3; restas = 4
datos: 48, 18; 1000, 1
iguales: a >= 0 and b >= 0
```
```predecir
la pregunta de antes de medir, igual que en «Predecir», sobre la variante
```

Qué se aprende al compararlas.
````

- **`tipo`** es uno de estos: `Punto de partida`, la forma torpe de la que se viene; `Escrita de otra forma`, el mismo trabajo con otro código; `Otra idea`, otro camino, y `Para casos difíciles`, que aguanta lo que la oficial no.
- **`mide`** dice qué se cuenta de cada una, y en qué líneas: primero la oficial. `productos = 5 + 7` suma dos líneas. También valen las de una función que se enseña encima, como `vecinos`. Con `todas` se cuentan todas las líneas que se ejecutan. Sin `mide`, se cuentan las vueltas.
- **`con`** son las funciones que usa y ya se han visto, como `mezclar`. No se vuelven a enseñar, pero lo que trabajan se cuenta: sus líneas van delante, en ese orden, y son las primeras que numera `mide`.
- **`la-oficial-usa`** es lo mismo para la de la ficha, cuando casi todo su trabajo lo hace otra ya vista: `resolver` se lo deja a `escalonar`. Sus líneas también van delante.
- **`datos`** son los números con los que empieza la tabla, separados por punto y coma. También listas: `[2, -5], 3; [1, 0], 2`. Quien la usa puede añadir los suyos.
- **`iguales`** dice con qué datos dan lo mismo las dos. Las pruebas lo comprueban con cientos de ellos. Si el trabajo crece muy deprisa, dice también hasta dónde: `0 <= n <= 10`.
- **`margen`**, si las dos se acercan al mismo número por caminos distintos: qué parte de él se pueden separar, como `0.001`. Sin ponerlo, tienen que coincidir en nueve cifras.

El paso termina con una tabla: qué tienes delante y cuál conviene. Ahí entran los arreglos, la que trae Python, que se ve en el paso siguiente, y las que se escriben en «Resolver».

Una variante solo usa Python ya explicado. Si necesita algo más, va en un `python-nuevo` y basta con saber leerlo.

## En la práctica

Cómo lo resuelve quien programa a diario. Va después de «Variantes»: solo se aprecia lo que hace una librería cuando se ha hecho a mano. Siempre tiene estas seis partes, con `###` y en este orden:

| Parte | Qué lleva |
|---|---|
| `### Lo que se usa` | De dónde sale, un ejemplo en `python` y su `python-nuevo` |
| `### Qué hace distinto` | Si es el mismo método o es otro, y por qué se nota |
| `### Cuánto se gana` | Una `ventaja`: se apuesta y se mide en el ordenador de quien lee |
| `### Qué límites quita` | `destinos`: qué pasa ahora con cada caso que fallaba |
| `### Una costumbre: …` | Algo que se hace en los programas de verdad, distinto en cada ficha, y hecho aquí |
| `### Cuándo escribir la tuya` | Sin exagerar: muchas veces, nunca. Y para qué sirve entonces haberla entendido |

- **`python`**: un ejemplo que se puede cambiar y ejecutar en la página. Cada uno se basta: trae lo que importa y los datos que usa, porque se puede ejecutar solo o llevar al laboratorio. Detrás va `salida`, con lo que da. Si falla a propósito, la salida acaba con el error: `ValueError: 7.0 is not an integer`. La salida la escribe `npm run ejemplos -- --escribir fichas/etapa-1`.
- «Cambia `esto` por `esto otro`», en el texto, se refiere al ejemplo de encima. Se comprueba: si en ese párrafo se nombra un error, tiene que dar ese error, y si no, ninguno.
- **`destinos`**: un caso por línea, `lo que daba → lo que da | tipo | comentario`:

```
mcd(48, -18) = -6 → math.gcd(48, -18) = 6 | Desaparece | Nunca lleva signo.
2.0**2000 = OverflowError | Aparece | Un decimal no puede pasar de unas 300 cifras.
```

A la izquierda también puede ir una cuenta de Python, como `0.1 + 0.2 == 0.3`, si es lo que engañaba. Los tipos son cuatro. `Desaparece`: ahora da lo correcto. `Avisa`: sigue sin poder, pero da un error en lugar de un número falso. `Sigue`: tampoco lo quita la librería; lo que daba la tuya se puede poner o no. `Aparece`: es nuevo, y la tuya no lo tenía. Están todos los casos de «Llevar al límite» que tienen arreglo. A la izquierda, `LIMITE` es que no terminaba y `MEMORIA`, que no cabía.

- **`ventaja`**: dos llamadas que dan lo mismo, medidas con datos cada vez más grandes.

```
pregunta: Con números de 3000 cifras, ¿cuánto más rápida será `math.gcd`?
una: mcd(a, b)
otra: math.gcd(a, b)
crece: cifras
con: 10, 100, 1000, 3000
hasta: 5000
importa: import math
prepara: a = random.randrange(10 ** (n - 1), 10**n)
da: 10 a 200
al crecer: se detiene
explicacion: …
```

La pregunta es sobre el último de `con`. `prepara` son las líneas que hacen los datos con `n`, y no se cuentan en el tiempo. `importa` y `prepara` pueden repetirse, una vez por línea. Si lo que se mide es una función de varias líneas, como la criba con `numpy`, va en `importa`, detrás de lo que trae. `hasta` es lo más grande que se puede pedir sin que la espera moleste. `da` es entre cuántas veces tiene que quedar, y `al crecer`, qué pasa con la ventaja: `se detiene`, `se dispara` o `pierde siempre`. Las dos últimas líneas no se ven: son lo que afirma la explicación, y lo comprueba `npm run ejemplos`. El margen de `da` es ancho porque cada ordenador es distinto; por eso el texto habla de «decenas» o «miles», y no de un número exacto.

No se escribe que algo es rápido sin haberlo medido aquí. `gmpy2` gana en un ordenador y pierde dentro del navegador.

## Los problemas

En «Resolver» hay cuatro, de menos a más. Cada uno empieza con `### Título` y el enunciado, y sigue con tres bloques:

````
```problema
clase: Usarlo
casos: trozo(84, 60) = 12; trozo(100, 75) = 25
pista: la primera ayuda a ver el problema de otra forma
pista: la segunda casi dice el código
```
```empieza
el código con el que se empieza, que no puede pasar los casos
```
```resuelto
una solución
```
````

Lo que va detrás es la explicación, que se lee al resolverlo o al mirar la solución: qué se acaba de descubrir.

- **`Usarlo`**: el mismo algoritmo, escondido en otra situación. Lo difícil es reconocerlo.
- **`Darle la vuelta`**: se usa su recorrido para averiguar otra cosa.
- **`Combinarlo`**: con otra ficha, o como parte de algo más grande.

Al escribirlos:

- Se empieza por una situación concreta, y se dice qué recibe la función y qué devuelve.
- Solo piden Python ya explicado. Pueden usar los algoritmos de las fichas anteriores y las funciones propias.
- Los casos tienen que notar una solución a medias: una prueba la estropea de todas las formas sencillas.

Cada etapa tiene además `mezclados.md`, con seis problemas en el mismo formato pero sin `clase`. No dicen de qué ficha salen hasta que se resuelven, y ahí la explicación empieza por «Venía de…».

### Rómpelo

Detrás de los cuatro problemas va una función con un fallo. Acierta en unos casos, y hay que dar con unos datos que lo saquen a la luz.

````markdown
### Elevar al cuadrado y listo

Qué pensó quien la escribió. No dice dónde está el fallo.

```rompe
casos: potencia(3, 2) = 9; potencia(2, 8) = 256; potencia(5, 1) = 5
candidatos: 2, 6; 2, 16; 1, 7; 10, 4
vale: exp >= 0 | El exponente tiene que ser 0 o más.
rompe: 2, 6
pista: …
pista: …
```

```rota
def potencia(base, exp):
    …
```

Por qué falla, y qué clase de caso faltaba.
````

- **`casos`**: al menos tres en los que acierta. Tienen que parecer suficientes.
- **`candidatos`**: solo en la etapa 1. Cuatro datos para elegir, y solo uno la rompe. No siempre en el mismo sitio.
- **`vale`**: con qué datos trabaja la función, en Python, y cómo se le dice a quien prueba otros. Se puede dejar sin poner.
- **`rompe`**: unos datos que la rompen, por si alguien se rinde. Ninguna pista los dice.
- **`rota`**: se llama igual que la función de la ficha, que es con la que se compara. El fallo tiene que ser de los que comete cualquiera, y la explicación acaba en una idea que valga para otros programas: el cero, el vacío, los repetidos, el último, los negativos, los datos grandes.

## El dibujo

Cada ficha tiene dos en `src/lib/figuras/`, buscados por el nombre de su función:

- **`figuras.ts`**: el dibujo de «Ejecutar», con qué números se puede hacer y el aviso para los demás.
- **`esquemas.ts`**: la versión pequeña de la portada, hecha de trazos que aparecen por fases.

Se hacen con las piezas compartidas: `Casillas.svelte` para una lista, `Tabla.svelte` para una matriz y `Grafica.svelte` para una función. La gráfica recibe la curva ya calculada, que sale de `curva:`, y se corta donde la función no existe o da un salto. Si la ficha pregunta, salen botones con las respuestas. Si es mejor señalar en el dibujo, se pone `senala: true` en `figuras.ts` y el dibujo usa `alElegir`, que solo está mientras la pregunta sigue abierta.

Un dibujo también puede dejar cambiar los datos. Llama a `alCambiar` con las entradas nuevas, y se ejecuta otra vez sin que el dibujo pierda el foco.

Cómo deben ser está en `docs/estetica.md`.

## El problema de cierre

Cada etapa termina con uno, en `cierre.md`. Se resuelve en el laboratorio. En la cabecera va `respuesta:`, lo que tiene que valer la variable del mismo nombre, y después cinco partes. Si es un objeto, como una fracción, va como lo escribe `str`: `25/24`. Las partes son:

- **Enunciado.** Si hay datos que dar, van en un bloque `inicio`, que se lleva al laboratorio.
- **Escalón.** Un problema más corto, para hacer antes, en el mismo formato que los de «Resolver» pero sin `clase`. `empieza` está casi entero, con dos huecos escritos `___`. No puede ser la solución del cierre: es otra pregunta con la misma forma, o su mitad más difícil.
- **Pista** y **Solución**, que se abren al tocarlas. La solución va en un bloque `solucion`, y las pruebas la ejecutan.
- **Después**, que aparece al acertar: qué se acaba de descubrir.

## Cómo contar cada una

La ficha de Euclides es el modelo. El contexto ayuda si es la propia idea del algoritmo, y estorba si es un adorno.

1. **La situación es el dibujo.** El problema con el que se abre es el mismo que después se ve moverse.
2. **Primero la forma torpe, con su cuenta.** Así se entiende qué ahorra la idea.
3. **El motivo va al principio**, y no al final. Nada de «¿sabías que…?».
4. **La historia entra si explica algo del algoritmo**, en una o dos frases y con su fuente comprobada.
5. **El uso de hoy se puede comprobar.** Nombra un programa o una norma: «se usa en muchas áreas» no vale.
6. **Se termina volviendo al comienzo.** La última frase del dibujo contesta la primera pregunta.
7. **Por cada texto que entra, sale otro.** Se quita antes lo que no enseña nada, como un «Por qué termina» que es evidente.

«Llevar al límite» cierra con «Ya sabes…», quién lo usa hoy y, desde la cabecera, por qué seguir con la siguiente.

## Cómo escribirlas

- Primero a mano, con números concretos. El código viene después.
- Cada palabra técnica se explica la primera vez que aparece en el recorrido.
- Pocas cosas nuevas de Python por ficha, y siempre en `python-nuevo`. Una prueba avisa si se usa algo sin explicar.
- Los casos límite incluyen alguno en el que el algoritmo falla. Se explica por qué, y cómo se resuelve. Si no hay respuesta buena que dar, resolverlo es negarse a contestar.
- Se tutea y se escribe en frases cortas.
- Los números, sin punto en los millares: 1000 y, desde cinco cifras, con un espacio que no se parte (U+00A0), 10 000. Para Python, 1.000 es uno.
