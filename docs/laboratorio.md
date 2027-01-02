# El laboratorio

El sitio para calcular, probar ideas y guardar lo que construyes. Es Python tal como viene, con los algoritmos del recorrido ya cargados. Sirve desde el primer día aunque no se haya hecho ninguna ficha.

Lo une todo una idea: **tu propia librería**. Lo que escribes en una ficha o en un bloque se guarda en un archivo tuyo, y desde ahí se usa con un `import` normal.

## La mesa de trabajo

Ocupa la ventana entera, sin título ni presentación. Cada zona contesta una pregunta.

| Zona | Pregunta | Qué hay |
|---|---|---|
| **Izquierda** | ¿Qué tengo? | El explorador: los cuadernos, las funciones (`.py`) y los datos. Crear, abrir un archivo y la copia de seguridad |
| **Centro** | ¿Qué estoy haciendo? | El cuaderno o el archivo abierto |
| **Derecha** | ¿Qué hay, y qué es esto? | Un panel cada vez: la memoria, [Consulta](consulta.md) o el problema que se está resolviendo |

- **Cada zona tiene su cabecera, que no se mueve.**
- **Los dos lados se pliegan** desde su cabecera, y se vuelven a abrir desde la del centro. La web recuerda cómo quedaron.
- **Un cuaderno y un archivo son documentos iguales.** Se abren desde la misma lista y en el mismo sitio.
- **Un solo botón azul: Ejecutar todo.** Qué botones llevan icono y cuáles nombre, en [estetica.md](estetica.md).

### Cada acción en su sitio

Hay tres niveles, y ninguna acción está fuera del suyo. Así se sabe a qué afecta cada botón por el sitio en el que está.

| Nivel | Dónde | Qué hay |
|---|---|---|
| **La web** | La barra de arriba | Las secciones, cómo está Python, buscar y el tema |
| **El cuaderno** | La cabecera del centro | Su nombre, si está guardado, **Ejecutar todo**, Detener, Reiniciar y Limpiar. En «•••»: cambiar el nombre, duplicar, bajar y borrar |
| **Un bloque** | El propio bloque | Ejecutarlo y verlo paso a paso, a la izquierda. Subir, bajar, duplicar, borrar y «•••», en su esquina. Añadir algo debajo, en su borde |

- **Cómo está Python** se dice arriba: «Preparando Python», «Python listo» o «Ejecutando el bloque 3», con los segundos que lleva. Lo que termina en un instante no se anuncia: sería un parpadeo.
- **El nombre se cambia con doble clic.** Intro lo acepta y Escape lo deja como estaba.
- **Limpiar** quita lo que hay debajo de los bloques. La memoria no se toca, y los bloques tampoco.
- **«Ejecutar hasta aquí»**, en «•••», empieza de cero y ejecuta desde el primer bloque hasta ese. Es lo que hace falta al recargar la página, con la memoria vacía.
- **En el borde de cada bloque: + Código, + Nota y + Crear.** Lo nuevo cae justo ahí. Se ven siempre debajo del bloque en el que estás y al final del cuaderno; en los demás, al pasar el ratón.
- **Con el teclado o con el dedo está todo en «•••».** Los botones de la esquina son un atajo para el ratón. Al subir o bajar un bloque, la página se desplaza con él: el botón sigue debajo del ratón y se puede repetir.
- **En el explorador, cada fila tiene su «•••»,** para cambiar el nombre, bajar o borrar algo sin abrirlo. Un archivo del equipo también se puede soltar encima de la página.

**Los algoritmos** están en una franja al comienzo del cuaderno, `from algoritmos import *`, con los que hay. Al abrirla salen por etapas, y cada uno lleva a su página.

**Un cuaderno** son bloques, uno debajo de otro, de dos clases: código y notas. Se puede tener varios, y **cada uno tiene su propia memoria**: una `x` de uno no existe en otro.

- **Un bloque de código** muestra debajo, pegado a él, lo que imprime y el valor de su última línea. A la izquierda lleva el botón de ejecutar, el orden en que se ejecutó y lo que tardó. El orden es la forma de saber de dónde sale un valor cuando se ejecutan salteados.
- **Lo que imprime sale según lo imprime**, sin esperar al final. Si se detiene, se queda a la vista: es lo que dice hasta dónde llegó.
- **Si se cambia después de ejecutarlo**, dice «Sin ejecutar», en ámbar: lo de debajo es del código anterior.
- **Una nota** es texto, con el formato de las fichas: `**negrita**`, listas y enlaces.
- **El código y lo que da son una sola pieza.** Junto al valor, una etiqueta dice de qué tipo es: `float`, `list 2 × 2`.

**Un cuaderno vacío pregunta qué quieres hacer** y ofrece por dónde empezar. Una de las opciones es un paseo: un cuaderno con notas que explica el laboratorio usándolo. Está en `ayuda/paseo.md`.

**La memoria** es una lista con cada nombre, su tipo y un resumen de su valor. Se llama así porque es lo que se pierde al reiniciar. Al elegir un nombre se ve su contenido dibujado: una matriz con sus corchetes, una fórmula como en un libro, un número complejo en el plano. Solo está lo tuyo: los algoritmos se ven al comienzo del cuaderno, y lo que se trae con `import` va en una línea aparte, y de una librería traída entera con `import *` se dice que está, sin poner sus cientos de nombres.

**Buscar**, con Ctrl + K o ⌘ + K, funciona en toda la web. Encuentra cuadernos, archivos, fichas y todo lo que hay en Consulta. Desde el laboratorio, una página de Consulta se abre a la derecha, sin dejar el cuaderno.

**En un teléfono se ve una zona cada vez**, y se cambia con los botones de abajo. La cabecera de la web ocupa ahí una sola línea, porque no se va al bajar. Al escribir código aparece encima del teclado una fila con lo que más cuesta encontrar: paréntesis, corchetes, dos puntos, igual y sangría.

## Qué pasa en cada caso

Es lo que hace cualquier cuaderno de Python. No se añade ninguna regla propia.

| Si… | Entonces… |
|---|---|
| Se cambia `a` y `b` se calculó con ella | `b` conserva su valor. Para actualizarlo se vuelve a ejecutar su bloque |
| Se cambia un archivo que ya se importó | El cuaderno sigue con la versión de antes, y el bloque que lo usa lo dice. Para actualizarla se vuelve a ejecutar su `import` |
| Un bloque falla a la mitad | Queda hecho lo anterior al fallo |
| Se borra un bloque o un archivo | Lo que definió sigue existiendo hasta reiniciar |
| Se abre otro cuaderno | Tiene su propia memoria. La del anterior sigue ahí al volver, hasta que se cierra la página |
| Se define una función llamada `mcd` | A partir de ahí `mcd` es la tuya. Los algoritmos que la usan por dentro siguen con la original |
| Se tapa algo de Python, como `sum = 3` | Deja de funcionar `sum(…)`. Se recupera con `del sum` o reiniciando |
| Dos nombres apuntan a la misma lista | Al cambiar una, cambia la otra |
| Se borra un bloque, un archivo o un cuaderno | «Deshacer» lo devuelve a su sitio, aunque se hayan borrado varios o se esté en otro cuaderno |
| La web está abierta en dos pestañas | Cada una sigue en su cuaderno |

Los errores se explican con las mismas palabras que en las fichas, dicen en qué bloque o en qué archivo están, y debajo va el mensaje original de Python. Si falla por un nombre tapado, como `sum`, o por usar una palabra reservada, también lo dicen. `npm run errores` comprueba los de cada día. Cuando hay algo que leer sobre ese error, un botón abre Consulta en ese punto.

## Crear

**+ Crear**, en el borde de cada bloque, abre una lista con lo que se puede crear y el código que sale de cada cosa. Tiene cuatro grupos: «Datos», «Funciones y ecuaciones», «Ver y comparar» y «Trozos de Python», que se escriben tal cual para cambiarlos. Los formularios escriben Python por ti, y se ve cambiar mientras se tocan.

| Se crea | Cómo | Qué escribe |
|---|---|---|
| **Una matriz** | Casilla a casilla, pegando una hoja de cálculo, con un tipo ya hecho o por fórmula. El tamaño se estira con el ratón | `A = [[2, 1], [1, 3]]` |
| **Una función matemática** | Se escribe la fórmula y se ve la curva. Puede tener varios trozos | `def f(x):` y debajo `return x**2 - 3` |
| **Una lista** | A mano, pegando o por fórmula: desde, hasta, de cuánto en cuánto y solo los que cumplen algo | `[n**2 for n in range(1, 11)]` |
| **Una gráfica** | Se elige qué dibujar de lo que hay en la memoria | Las líneas de `matplotlib` |
| **Una tabla de datos** | Columnas con nombre, a mano o pegando una hoja de cálculo | `ventas = [{"día": "lunes", "kilos": 3}, …]` |
| **Una red** | Se ponen puntos y se unen con el ratón. Las líneas pueden tener sentido y peso | `red = {"A": ["B", "C"], "B": ["A"], …}` |
| **Datos al azar** | Dados, elegir entre varios, números entre dos límites, un sorteo o una campana, y cuántas veces | `random.seed(1)` y `[random.randint(1, 6) for _ in range(100)]` |
| **Un polinomio** | Por sus coeficientes o por dónde vale cero, con su curva | `p = [1, -3, 2]`, como lo pide `evaluar` |
| **Un sistema de ecuaciones** | Se escriben las ecuaciones como en papel: `2x + y = 5` | `A = [[2, 1], [1, 3]]` y `b = [5, 10]` |
| **Una comparación** | Dos funciones que hacen lo mismo y con qué tamaños medirlas | Un bucle con `time.perf_counter()`, y una tabla o su gráfica |
| **Un trozo de Python** | Función con pasos, `for`, `while` e `if` | Un ejemplo que funciona, para cambiarlo |

Cuatro reglas:

- **Sale Python normal, y nada más.** Al terminar queda un bloque como cualquier otro, ya ejecutado.
- **Se vuelve a abrir leyendo el código**, sin guardar nada aparte. Una matriz, una lista, una función, una tabla o una red escritas a mano también se pueden abrir en su formulario. Una gráfica y una comparación no: son pasos, no un objeto.
- **Lo que no se reconoce no se toca.** Al editar cambia solo esa definición. Lo que hay alrededor se queda como está.
- **Lo que se ve lo calcula tu Python**: la curva, los números de una fórmula, los dados, la solución de un sistema y los tiempos.

En la fórmula de una función:

- **Se escribe en Python**, con botones para lo que más cuesta recordar. Si se pone `2x`, `x^2` o `sen(x)`, dice cómo se escribe y lo cambia con un botón.
- **Una letra de más se convierte en un mando.** Con `a*x**2` aparece uno para `a`, y la curva se mueve. En el código queda `a = 2`, encima de la función.

### Qué enseña cada dibujo

| En | Se ve | Sirve para |
|---|---|---|
| Una tabla de datos | Al entrar en una casilla, cómo se pide: `ventas[1]["kilos"]` | Saber que cada fila es un diccionario, y llegar a cualquier dato |
| Una red | Al elegir un punto, sus vecinos en azul y su trozo del diccionario | Relacionar el dibujo con lo que recorre un algoritmo |
| Datos al azar | Cuántas veces sale cada valor, con una raya en lo que se esperaba | Ver que con diez tiradas casi nada se parece a lo esperado, y con mil casi todo |
| Un polinomio | La curva, y dónde cruza el cero | Relacionar los números de la lista con la forma |
| Un sistema de ecuaciones | Con dos incógnitas, dos rectas y dónde se cruzan. Siempre, si hay una solución, ninguna o infinitas | Entender qué significa resolverlo |
| Una comparación | Si las dos dan lo mismo y, con los primeros tamaños, cuánto tarda cada una | Elegir tamaños con los que se note la diferencia antes de medir de verdad |

### Lo que no se ve a simple vista

- **Un polinomio y un sistema llevan un comentario encima**, con la fórmula o las ecuaciones: `# Polinomio: x**2 - 3*x + 2`. Dice qué son esos números a quien lee el código, y por él se reconocen al volver a abrirlos. Sin comentario, son una lista y una matriz. Si el comentario y los números no coinciden, valen los números.
- **En una tabla, cada columna es de números o de textos.** Si todo lo escrito son números, son números, y un botón los pasa a textos: un código postal no se suma. Una casilla vacía es `None`.
- **En un polinomio dado por dónde vale cero**, los coeficientes salen exactos también con decimales.
- **En un sistema**, las incógnitas van por orden alfabético, y puede haber letras y números a los dos lados. `x*y` o `x²` no valen, y lo dice.
- **Una red no guarda dónde estaba cada punto**, porque el diccionario tampoco. Al volver a abrirla se colocan en círculo.
- **Datos al azar usa una semilla**, y así salen siempre los mismos. Se puede quitar.
- **Una comparación da a las dos la misma lista, en copias**: si una la ordena, la otra no se la encuentra ya ordenada.
- **Lo que se prueba mientras se rellena un formulario se para a los cinco segundos**, y dice que quizá hay un bucle que no termina. La comparación, además, no pasa a un tamaño que vaya a tardar más de medio segundo: ese se mide al ejecutar el bloque.

### Qué hacer con algo que ya existe

Al elegir un nombre en la memoria salen sus operaciones, y cada una añade un bloque con el código a la vista.

- **Los botones escriben Python y sus librerías:** `sorted(v)`, y no `insercion(v)`. Así lo que se ve sirve en cualquier Python. Trasponer una matriz de listas es `[list(columna) for columna in zip(*A)]`, aunque aquí ya esté cargada `transpuesta(A)`. La librería `algoritmos` es para Aprender, y para usarla cuando se quiera. En un formulario se puede poner en una fórmula, como hace «Solo los primos», que pide `es_primo(n)`.
- **No hay un botón para el mejor tramo de una lista.** Python no trae nada que lo haga: está en su ficha, y es `mejor_tramo(v)`.
- **Con decimales, las matrices se pasan antes a fracciones.** Un 0.1 no es una décima justa. Con él, `sympy` da por buena la inversa de una matriz que no tiene, y una sola solución donde hay infinitas.
- **El resultado lleva nombre,** y así se sigue con él: la inversa de `A` es `A_inversa`, y al elegirla salen sus propias operaciones. El nombre está en el código y se cambia ahí. Debajo del botón sale «Seguir con A_inversa», que la abre. No lo llevan las respuestas que no son una cosa con la que seguir, como «es primo» o un resumen.
- **Para combinar dos cosas, primero lo que escribiste tú.** Con `A` y `B` se ofrece multiplicar por `B`, aunque después haya salido `A_traspuesta`. Lo que salió de un botón va detrás.
- **El bloque nuevo cae debajo de lo que usa.** Si el cursor está más arriba que el bloque en el que se definió `A`, va detrás de ese, y el cuaderno se puede ejecutar entero de arriba abajo.

| Si es… | Ofrece |
|---|---|
| Una matriz, de listas, de `sympy` o de `numpy` | Trasponer, multiplicar, sumar, aplicarla a un vector, resolver el sistema, determinante e inversa. Cada una con lo suyo: `M.T` en `sympy`, `N @ N` en `numpy` |
| Una función de una variable | Su valor en un punto, tabla de valores, dibujarla, dónde vale cero, pendiente y área |
| Una fórmula de `sympy` | Derivarla, integrarla, dónde vale cero, su valor en un punto, dibujarla, a qué se acerca, simplificarla, quitar los paréntesis, ponerla como un producto y convertirla en función |
| Una ecuación de `sympy` | Despejar y pasarlo todo a un lado |
| Una lista de números, también de `numpy` o exactos | Ordenar, dónde está el mayor, sumas acumuladas, resumen, cuántas veces sale cada uno, dibujarla y usarla como polinomio |
| Un polinomio | Su valor en un punto, convertirlo en función, derivarlo y sus raíces |
| Un número entero | Factores, divisores, si es primo y cómo se escribe en base 2 |
| Un decimal | Redondearlo y la fracción que más se le parece |
| Una fracción | Su decimal, su parte entera y lo que sobra, y la más parecida con un número pequeño abajo |
| Un número exacto, como √2 | Su decimal y treinta cifras |
| Un número complejo | Módulo y argumento, sus partes, su conjugado y su inverso. Se dibuja en el plano |
| Un conjunto | Ordenarlo, sus parejas, sus subconjuntos y, si hay otro, juntarlos, lo que comparten y lo que solo tiene uno |
| Puntos: una lista de parejas de números | Separarlos en dos listas, dibujarlos y la recta que más se acerca |
| Uniones: una lista de parejas de nombres | Convertirla en una red |
| Cuentas: cuántas veces sale cada cosa | De mayor a menor, cuánto suman, la que más y dibujarlas |
| Un texto | Cuántas veces sale cada letra, separarlo en palabras y darle la vuelta |
| Una tabla de datos | Una columna, sumarla, ordenar por ella, agrupar, contar y pasarla a `pandas`. También si viene de un `.csv` o ya es de `pandas` |
| Una red | Los vecinos de un punto, cuántas uniones tiene cada uno, hasta dónde se llega, el camino más corto y dibujarla |
| Una función tuya | [Verla paso a paso](#ver-paso-a-paso) |

Qué es cada cosa lo dice Python, en `src/lib/python/que_es.py`, mirando el valor y no cómo está escrito. Lo que se ofrece está en `src/lib/crear/acciones/`. `npm run operaciones` pulsa todos los botones con el Python de la web: los de cada clase de cosa, que tienen que dar lo que se calculó a mano, y los que salen después con cada resultado.

## Ver paso a paso

Ejecuta un código de línea en línea, y deja mirar qué vale todo en cada momento. Es para dos cosas: entender un código que no se entiende, y encontrar por qué el tuyo no hace lo que esperabas.

Es un depurador con una diferencia: primero se ejecuta todo y se graba, y después se recorre la grabación. Por eso se puede ir **hacia atrás**, y nada de lo que hagas ahí cambia tus datos.

### Desde dónde se abre

| Desde | Qué sigue |
|---|---|
| Cualquier bloque con código, con las huellas que hay al lado de «Ejecutar» | El bloque entero, desde su primera línea. Se ve en el mismo sitio del bloque, no en una copia debajo |
| Un bloque que solo define funciones | La última, con la llamada que escribas. Solo con definirla no hay nada que ver |
| Una función tuya, en la memoria | La función, con la última llamada que escribiste o con la que pongas |
| Un archivo `.py` | El archivo entero, como al ejecutarlo, o una de sus funciones con la llamada que pongas |
| Un caso que falla, en un reto o un problema de una ficha | Tu función con esos datos, sin salir de la ficha. Se sigue como se comprobó: ve los algoritmos y tus archivos, y no lo que haya en el cuaderno |

Si el bloque o el archivo define funciones, arriba se elige entre verlo entero o ver solo una.

### Moverse

| Mando | Tecla | Qué hace |
|---|---|---|
| **Siguiente** | → | Ejecuta la línea. Si llama a una función tuya, la hace entera de una vez |
| Anterior | ← | Lo contrario |
| **Entrar** | ↓ | Va a la primera línea de la función a la que se está llamando |
| **Salir** | ↑ | Termina la función en la que estás y vuelve a quien la llamó |
| **Hasta la marca** | | Avanza hasta la próxima marca. Solo está si hay alguna |
| La barra | | Va a cualquier paso, de cualquier función |
| Avanzar solo | | Pulsa «Siguiente» por ti, hasta el final |

- **Se entra en lo tuyo:** las funciones de tus bloques, las de tus archivos y los algoritmos de la librería. En las de Python y las de `numpy` no se entra nunca: cuentan como un paso.
- **Al salir se vuelve a la mitad de la línea.** Después de `factorial(2)`, en `return n * factorial(n - 1)` queda por hacer `3 * 2`. Es lo que cuesta ver de una función que se llama a sí misma.
- **La fila de llamadas**, encima del código, dice dónde estás: `El bloque › factorial(3) › factorial(2)`. Al tocar una se ven su código y sus variables en ese momento.

### Lo que se lee

- **Hecho** cuenta la línea que se acaba de ejecutar: qué cambió y de cuánto a cuánto, si una condición se cumple, qué dio una función.
- **Ahora** es la línea que toca, la señalada en azul, con la cuenta que va a hacer Python: `lista[medio] < x` se lee `31 < 41`. Se puede contestar antes de pulsar «Siguiente».
- En un `and` o un `or`, la cuenta llega hasta donde llega Python: con `j = 0`, `j > 0 and lista[j - 1] > x` se queda en `0 > 0`.
- **Un error también se lee ahí.** Si el código lo atrapa con `except`, se ve dónde sigue. Si no, dónde se para y por qué.
- **Lo que escribe** `print` se va juntando debajo, como en la salida del bloque.

### Inspeccionar

- **Cada variable** está en una fila con su valor y, si acaba de cambiar, el que tenía. Al tocarla se abre: el valor entero, su tipo y **todos los que tuvo**. Al tocar uno se va a ese momento.
- **Una lista, una matriz o un diccionario pequeños** se dibujan en casillas. Si el código usa `lista[i]`, encima se ve dónde está `i`. Un texto también, si el código usa sus letras por su posición. No dice más, porque nadie puede saber qué significa cada número.
- **Un objeto tuyo o de los algoritmos** enseña lo que guarda, con el nombre que tiene en el código: `.num` y `.den` en una fracción. También en la memoria. De los de otras librerías no se enseña: guardan muchas cosas que no están hechas para leerse.
- **Dos nombres para la misma lista** se avisan: si cambia una, cambia la otra.
- **Vigilar** es escribir una expresión, como `hasta - desde` o `suma(xs) > 10`, y ver cuánto da en cada paso. Se calcula aparte, con una copia, así que no estropea nada.

### Parar donde interesa

- **Tocar el número de una línea** pone una marca. «Hasta la marca» se para cada vez que se va a ejecutar. Si de ahí al final ya no se pasa, lo dice y no se mueve.
- **Una expresión vigilada también puede llevar marca.** Si es una condición, se para cuando pasa a cumplirse. Si no, cuando cambia.
- **Tocar el código de una línea** lleva a la próxima vez que pasa por ella, sin dejar marca.
- **Lo vigilado sigue ahí** si cierras, corriges el código y lo vuelves a abrir. Las marcas, mientras el código no cambie. Todo se pierde al cerrar la página.

### Lo que hay que saber

- **No deja nada cambiado.** Trabaja con una copia de tus datos, y al terminar la memoria y los archivos están como antes. La excepción es lo que Python no sabe copiar, como un generador a medias: ese sí avanza.
- **Los datos de una función son una llamada de Python normal**, como `mediana([3, 1, 2])`. Puede usar lo que haya en la memoria. Lo que está escrito encima de la llamada, como `datos = [5, 2, 9]`, se prepara otra vez, así que una función que cambia su lista se ve desde el principio.
- **Se para solo.** Guarda los primeros 4000 pasos y se detiene a los cinco segundos o al millón de líneas, así que también sirve para ver por qué un bucle no termina. Si no cabe todo, lo primero que deja de guardarse es lo de más adentro: el bloque se ve entero aunque una función dé muchas vueltas.
- **Vuelta por vuelta** es la tabla de lo que valía cada variable al empezar cada vuelta del bucle.
- **Un algoritmo de la librería** enlaza con su ficha, que tiene su propio dibujo y sus preguntas.
- **No se cambia un valor a mitad de camino.** Otros depuradores dejan. Aquí confundiría: lo que se ve después ya no sería lo que hace tu código.

## Los algoritmos

- Forman una librería normal, `algoritmos`, con un módulo por etapa.
- Al encender el laboratorio se ejecuta `from algoritmos import *`. Esa línea se ve al comienzo del cuaderno: no hay nada escondido.
- Entran los que ya tienen su ficha publicada, se hayan estudiado o no. Aprender no abre ni cierra nada.
- Sus nombres no se repiten entre sí ni tapan nada de Python.
- Cuando Python trae su propia versión, como `math.gcd` o `sorted`, la ficha lo dice: primero se construye y después se usa la de la librería.

## Tus archivos

- **Se crean, se cambian de nombre, se editan y se borran.** También se abren desde tu equipo y se bajan. Si ya había uno con ese nombre, se cambia por el nuevo y se puede deshacer.
- **Pueden ser código, `.py`, o datos:** `.txt`, `.csv` y `.json`. Un archivo de datos se lee con `open("ventas.csv")`, como siempre.
- **Un `.csv` se ve como tabla**, con cuántas filas y columnas tiene, y como texto para cambiarlo. El separador se reconoce solo: Excel en español usa punto y coma. Debajo están las líneas para leerlo desde el cuaderno, ya con ese separador.
- **Se usan de dos maneras.** Para coger lo que define, `from mis_funciones import mcm`. Para ejecutarlo entero, su botón «Ejecutar»; desde un bloque, `runpy.run_path("dados.py")`.
- **Al ejecutarlo entero no ve lo que hay en el cuaderno**, y para enseñar algo tiene que usar `print`. Es lo que pasa en cualquier Python.
- **Lo que un programa escribe con `open(…, "w")` aparece como un archivo más.** Si no se puede guardar, porque pasa de 1 MB o no es texto, se avisa debajo del bloque.
- **Un ejemplo no pisa lo tuyo.** Si trae un archivo que se llama como uno tuyo y es distinto, se queda el tuyo y se avisa.
- **«Pasar a un archivo»**, en el «•••» de un bloque, mueve las funciones de un bloque y deja en su lugar el `import`. Añade también los `import` que esas funciones necesiten, y avisa si usan algo que solo existe en el cuaderno.
- **No pueden llamarse como una librería.** `random.py` taparía la de verdad, y el error que sale después no hay quien lo entienda.

## Librerías y ayuda

Están en [Consulta](consulta.md), una sección de la web que también se abre a la derecha del laboratorio.

- **Las que vienen con Python** no se descargan. Las grandes, solo la primera vez que se importan, y se avisa: `numpy`, 3 MB; `sympy`, 5 MB; `matplotlib`, 13 MB; `scipy`, 17 MB.
- **Mientras se escribe,** sale cómo puede seguir. En [«Lo que se propone al escribir»](#lo-que-se-propone-al-escribir) está con detalle.
- **`help(mcd)`** dice en español qué hace, con un ejemplo y de qué no fiarse. Es la ayuda normal de Python.

## Lo que se propone al escribir

El código no cambia: es una ayuda del editor, como en cualquier otro.

- **Funciona antes de ejecutar.** Conoce las librerías, lo que definen los demás bloques y lo que es cada cosa: si más arriba pone `M = Matrix(…)`, detrás de `M.` salen la inversa y el determinante. Con lo ya ejecutado se pregunta además a Python, que sabe las columnas de una tabla.
- **Lo que no se puede saber, no se inventa.** Detrás del punto de algo desconocido no sale nada.
- **Delante, lo más útil:** lo tuyo, después lo corriente, de más a menos usado, y al final el resto. Da igual la mayúscula: con `mat` sale `Matrix`.
- **Lo corriente lleva su explicación,** en una línea y en español. Se escribe en `ayuda/nombres.md`.
- **Lo que falta por importar también sale,** detrás de lo demás y con el nombre de su librería. Al elegirlo se añade su `import` arriba.
- **Al llamar a una función, salen sus datos con nombre:** en `np.linspace(0, 1, nu`, `num=`.
- **Tab acepta. Intro también,** salvo si lo escrito ya es un nombre entero: entonces es una línea nueva.
- **Al abrir un paréntesis o unas comillas se cierran solos,** y al escribir el cierre se pasa por encima. Con tres comillas seguidas, las de un texto de varias líneas, no.
- **No sale nada** en un texto, en un comentario ni al poner un nombre nuevo.

## Entre las fichas y el laboratorio

| Desde | Se puede |
|---|---|
| Ejecutar, en una ficha | **Abrir en el laboratorio**: añade un bloque con esa misma llamada, `mcd(48, 18)`. Si ya estaba, lleva a él |
| Cambiar, ya resuelto | **Guardar en mis_funciones.py**: tu función pasa a tu librería. O **Llevar mi versión**: añade un bloque con tu código |
| Llevar al límite, en un caso que falla | **Intentarlo en el laboratorio**: añade un bloque con el algoritmo y la llamada que falla |
| Variantes | Medir la oficial y la variante con tus números. Las dos se llevan juntas al laboratorio, con `from algoritmos.variantes import mcd_restando` |
| En la práctica | Llevarse el ejemplo con la librería, y también la medida: tu algoritmo y el suyo, con números cada vez más grandes |
| Resolver, y los problemas mezclados | Lo mismo que en «Cambiar». Además, tu código puede importar tus archivos: `from mis_funciones import mcm` |
| El problema de cierre de una etapa | Se resuelve en el laboratorio. El enunciado queda a la derecha, junto al código, y se comprueba lo que se guarde en la variable `respuesta` |
| Un algoritmo, en Consulta | **Cómo funciona, en su ficha** |
| Un bloque que llama a un algoritmo | **Ver paso a paso** y **Entrar**, con tus datos. Desde él se va a su ficha |

Tres reglas para que no se estorben:

- **Si un reto de «Cambiar» hace otra cosa, la función lleva otro nombre.** El de Euclides cuenta vueltas y se llama `vueltas_mcd`: con el nombre `mcd` taparía al de verdad.
- **Guardar en un archivo es siempre un botón.** Un archivo que se llena solo deja de ser tuyo.
- **Las fichas y el laboratorio usan dos Python separados.** El de las fichas se reinicia cuando un cálculo tarda más de 10 segundos. Compartido, borraría todo lo definido en el laboratorio.

## Resultados

Debajo de un bloque está siempre lo que escribe Python, tal cual. Cuando hay una forma mejor de leerlo, va a continuación.

| Si el valor es… | Además se ve |
|---|---|
| Una expresión de `sympy`, o una lista o un diccionario con alguna | La fórmula, como en un libro: fracciones, raíces, integrales y funciones a trozos |
| Una lista de filas de números, o una tabla de `numpy` | La matriz, con sus corchetes |
| Una lista de diccionarios con las mismas claves | Una tabla. Es lo que da `csv.DictReader` |
| Una tabla de `pandas` | La tabla, en lugar de su texto, que ya es un dibujo de la tabla |

- **Copiar** lleva al portapapeles lo que escribe Python: el valor, para pegarlo en otro bloque; si no lo hay, lo que se imprimió; y si falló, el mensaje de error, para buscarlo.
- **Una gráfica se copia o se baja**, como PNG para un documento o como SVG, que se puede ampliar sin que pierda. Sale con los colores que se ven. Para tenerla con fondo claro, se cambia el tema y se ejecuta otra vez.
- **El SVG se dibuja al pedirlo.** Por eso hace falta que la gráfica siga en la memoria: después de reiniciar solo queda el PNG.
- **No se cambia un número de decimal a fracción con un botón:** lo que se ve dejaría de ser lo que tiene Python. Se hace con `Fraction` o con `round`.

**Una nota también puede llevar fórmulas**, entre signos de dólar: `$x^2$` dentro de una frase, o `$$…$$` en su propia línea. Es la forma de escribirlas en Jupyter.

## Ver los datos

Al elegir un nombre se dibuja con las mismas piezas de las fichas: una lista de números, en barras; una matriz, en tabla, y si es de 2 × 2 también como movimiento del plano; una red, en nodos. Solo se mira: no cambia el valor ni añade nada al lenguaje.

Para gráficas propias se usa `matplotlib`, que se enseña en la etapa 5. Salen debajo del bloque que las dibuja.


## Límites reales

- **Detener borra la memoria**, igual que Reiniciar. La única forma de parar un cálculo en esta web es apagar Python, porque GitHub Pages no permite la otra. Los bloques y los archivos no se pierden, y «Ejecutar todo», que siempre empieza de cero, lo recupera.
- **Al recargar la página pasa lo mismo:** los bloques siguen ahí, sin ejecutar.
- **No hay límite de tiempo**, a diferencia de las fichas. Se detiene a mano.
- **Las salidas muy largas se cortan**, con un botón para verlas enteras.
- **El navegador guarda unos 5 MB en total.** Un archivo no puede pasar de 1 MB, y si se acaba el sitio se dice.
- **Si Python no se pudo descargar,** por un corte de la conexión, «Reiniciar» lo intenta otra vez.
- **Solo se guardan archivos de texto.** Una imagen o un libro de Excel que escriba un programa existe hasta que se reinicia Python.

## Qué se guarda

Los cuadernos, los archivos, las librerías que se trajeron, el código de los retos y el avance, en el navegador. Los valores no: se recalculan. Lo guardado lleva un número de formato, para que un cambio en la web no lo estropee.

Se puede bajar un archivo con todo para tener una copia o pasarlo a otro dispositivo. Cada cuaderno también se baja aparte, y funciona en cualquier Python: como un solo `.py` con los algoritmos que usa o, si usa archivos tuyos, como un `.zip` con todo. Las notas van como comentarios, y al abrir aquí ese `.py` vuelve a ser un cuaderno con sus bloques. Al abrir un archivo no se ejecuta nada hasta pulsar el botón.

**En papel sale el cuaderno entero:** su nombre, las notas, el código y lo que da. Ni los lados ni los botones.

**También va y viene de Jupyter**, como `.ipynb`:

- **Al bajarlo** lleva los resultados que están a la vista, y se abre en Jupyter, en Colab o en GitHub. Delante va una celda con los algoritmos que usa. Si usa archivos tuyos, otras celdas los escriben con `%%writefile`, que es de Jupyter. Al volver a abrirlo aquí, esas celdas no hacen falta y no salen.
- **Al abrir uno,** sus celdas pasan a ser bloques y notas de un cuaderno nuevo. Los resultados no se traen: se ejecuta para verlos. Las órdenes que son de Jupyter y no de Python, como `%matplotlib inline` o `!pip`, quedan como comentarios, y se avisa.

## Qué no va a tener

Recálculo automático, notación propia, órdenes que no son de Python, como `%run` o `!pip`, avisos sobre variables, cuentas de usuario, sincronización ni enlaces que lleven código dentro.

## Por partes

| Cuándo | Qué se añade |
|---|---|
| Entrega 6 | Cuaderno, lo que hay definido, detener y reiniciar, guardado, algoritmos, cuadrícula de matrices, enlaces con las fichas y los cierres de las etapas 1 a 3 |
| Entrega 7 | Copia de seguridad en un archivo, bajar como `.py`, medir tiempos |
| Entrega 10 | Archivos propios, librerías, ayuda y autocompletado |
| Entrega 12 | La mesa de trabajo: tres zonas, varios cuadernos con su memoria, notas, mover bloques, buscar, el cuaderno vacío y el teléfono |
| Entrega 13 | Crear: matrices, funciones, listas y gráficas que se convierten en código, y qué hacer con cada objeto de la memoria |
| Entrega 14 | [Consulta](consulta.md) a la derecha: por temas, con una página para cada cosa, y siguiendo al cursor. Cada `plt.show()` enseña su gráfica |
| Entrega 16 | La estética nueva: piezas, iconos, código en colores y las cabeceras de cada zona |
| Entrega 17 | Cada acción en su sitio: lo de la web arriba, lo del cuaderno en su cabecera y lo de un bloque en el bloque |
| Entrega 18 | Resultados: copiar, bajar gráficas, fórmulas de `sympy` y en las notas, tablas, un `.csv` como tabla, y bajar y abrir `.ipynb` |
| Entrega 19 | En tres partes: las ocho librerías que faltan en Consulta, «Ver paso a paso» para funciones propias, y los demás creadores: tablas de datos, redes, polinomios, sistemas, azar y comparar |
| Etapas 5 a 8 | Dibujar redes, diccionarios y objetos |
| Etapas 13 a 16 | Simulaciones animadas y sonido |

Lo que gana en cada etapa está en [recorrido.md](recorrido.md).
