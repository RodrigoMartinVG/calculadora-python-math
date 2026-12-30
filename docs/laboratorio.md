# El laboratorio

El sitio para calcular, probar ideas y guardar lo que construyes. Es Python tal como viene, con los algoritmos del recorrido ya cargados. Sirve desde el primer día aunque no se haya hecho ninguna ficha.

Lo une todo una idea: **tu propia librería**. Lo que escribes en una ficha o en un bloque se guarda en un archivo tuyo, y desde ahí se usa con un `import` normal.

## La pantalla

- **A la izquierda, lo que escribes.** El cuaderno y tus archivos, en pestañas.
- **A la derecha, lo que consultas.** Lo que hay definido, la ayuda y las librerías.

**El cuaderno** son bloques de código, uno debajo de otro. Cada uno muestra debajo lo que imprime y el valor de su última línea. Al lado lleva un número, el orden en que se ejecutó, y lo que tardó. El orden es la forma de saber de dónde sale un valor cuando se ejecutan salteados.

**Lo que hay definido** es una lista con cada nombre, su tipo y un resumen de su valor. Se actualiza al ejecutar. Al elegir un nombre se ve su contenido dibujado.

**Los mandos** son Ejecutar, Detener, y Reiniciar y ejecutar todo.

## Qué pasa en cada caso

Es lo que hace cualquier cuaderno de Python. No se añade ninguna regla propia.

| Si… | Entonces… |
|---|---|
| Se cambia `a` y `b` se calculó con ella | `b` conserva su valor. Para actualizarlo se vuelve a ejecutar su bloque |
| Se cambia un archivo que ya se importó | El cuaderno sigue con la versión de antes. Para actualizarla se vuelve a ejecutar su `import` |
| Un bloque falla a la mitad | Queda hecho lo anterior al fallo |
| Se borra un bloque o un archivo | Lo que definió sigue existiendo hasta reiniciar |
| Se define una función llamada `mcd` | A partir de ahí `mcd` es la tuya. Los algoritmos que la usan por dentro siguen con la original |
| Se tapa algo de Python, como `sum = 3` | Deja de funcionar `sum(…)`. Se recupera con `del sum` o reiniciando |
| Dos nombres apuntan a la misma lista | Al cambiar una, cambia la otra |

Los errores se explican con las mismas palabras que en las fichas, dicen en qué bloque o en qué archivo están, y debajo va el mensaje original de Python. Cuando hay algo que leer sobre ese error, un botón abre la ayuda en ese punto.

## Los algoritmos

- Forman una librería normal, `algoritmos`, con un módulo por etapa.
- Al encender el laboratorio se ejecuta `from algoritmos import *`. Esa línea se ve al comienzo del cuaderno: no hay nada escondido.
- Entran los que ya tienen su ficha publicada, se hayan estudiado o no. Aprender no abre ni cierra nada.
- Sus nombres no se repiten entre sí ni tapan nada de Python.
- Cuando Python trae su propia versión, como `math.gcd` o `sorted`, la ficha lo dice: primero se construye y después se usa la de la librería.

## Tus archivos

- **Se crean, se cambian de nombre, se editan y se borran.** También se abren desde tu equipo y se bajan.
- **Pueden ser código, `.py`, o datos:** `.txt`, `.csv` y `.json`. Un archivo de datos se lee con `open("ventas.csv")`, como siempre.
- **Se usan de dos maneras.** Para coger lo que define, `from mis_funciones import mcm`. Para ejecutarlo entero, su botón «Ejecutar»; desde un bloque, `runpy.run_path("dados.py")`.
- **Al ejecutarlo entero no ve lo que hay en el cuaderno**, y para enseñar algo tiene que usar `print`. Es lo que pasa en cualquier Python.
- **Lo que un programa escribe con `open(…, "w")` aparece como un archivo más.**
- **«Pasar a un archivo»** mueve las funciones de un bloque y deja en su lugar el `import`. Añade también los `import` que esas funciones necesiten, y avisa si usan algo que solo existe en el cuaderno.
- **No pueden llamarse como una librería.** `random.py` taparía la de verdad, y el error que sale después no hay quien lo entienda.

## Librerías

Un panel con las que se pueden usar: para qué sirven, cuánto pesan y un ejemplo que se añade al cuaderno. Cuando una hace lo mismo que un algoritmo del recorrido, el ejemplo enseña los dos.

- **Las que vienen con Python** no se descargan. Las grandes, solo la primera vez que se importan, y se avisa: `numpy`, 3 MB; `sympy`, 5 MB; `matplotlib`, 13 MB; `scipy`, 17 MB.
- **Se puede traer otra por su nombre**, de PyPI. Funcionan las que están escritas solo en Python. Hay que pulsar un botón, porque es código de otra gente.
- **Las que se trajeron quedan apuntadas con su versión.** Después de reiniciar o de recargar, vuelven a descargarse cuando un bloque las importa.

## Ayuda

- **Mientras se escribe,** salen los nombres que existen y lo que hay después de un punto. Se acepta con Tab. Intro siempre es una línea nueva.
- **`help(mcd)`** dice en español qué hace, con un ejemplo y de qué no fiarse. Es la ayuda normal de Python. Los textos están en `algoritmos/ayuda.py`, y las pruebas ejecutan sus ejemplos.
- **En el panel** se busca en tres sitios: los algoritmos, recetas cortas de cómo se hace algo, y el Python que explican las fichas, con enlace a cada una. Las recetas están en `ayuda/recetas.md` y las librerías, en `ayuda/librerias.md`. También se ejecutan en las pruebas.

## Entre las fichas y el laboratorio

| Desde | Se puede |
|---|---|
| Ejecutar, en una ficha | **Abrir en el laboratorio**: añade un bloque con esa misma llamada, `mcd(48, 18)`. Si ya estaba, lleva a él |
| Cambiar, ya resuelto | **Guardar en mis_funciones.py**: tu función pasa a tu librería. O **Llevar mi versión**: añade un bloque con tu código |
| Llevar al límite, en un caso que falla | **Intentarlo en el laboratorio**: añade un bloque con el algoritmo y la llamada que falla |
| Resolver, y los problemas mezclados | Lo mismo que en «Cambiar». Además, tu código puede importar tus archivos: `from mis_funciones import mcm` |
| El problema de cierre de una etapa | Se resuelve en el laboratorio. El enunciado queda a la vista, y se comprueba lo que se guarde en la variable `respuesta` |
| Un algoritmo, en la ayuda | **Ver su ficha** |
| Un bloque con una sola llamada a un algoritmo | **Ver paso a paso**: abre «Ejecutar» con esos números y su dibujo |

Tres reglas para que no se estorben:

- **Si un reto de «Cambiar» hace otra cosa, la función lleva otro nombre.** El de Euclides cuenta vueltas y se llama `vueltas_mcd`: con el nombre `mcd` taparía al de verdad.
- **Guardar en un archivo es siempre un botón.** Un archivo que se llena solo deja de ser tuyo.
- **Las fichas y el laboratorio usan dos Python separados.** El de las fichas se reinicia cuando un cálculo tarda más de 10 segundos. Compartido, borraría todo lo definido en el laboratorio.

## Ver los datos

Al elegir un nombre se dibuja con las mismas piezas de las fichas: una lista de números, en barras; una matriz, en tabla, y si es de 2 × 2 también como movimiento del plano; una red, en nodos. Solo se mira: no cambia el valor ni añade nada al lenguaje.

Para gráficas propias se usa `matplotlib`, que se enseña en la etapa 5. Salen debajo del bloque que las dibuja.

Las matrices se pueden escribir en una cuadrícula. Lo que hace es escribir el código por ti, `A = [[2, 1], [1, 3]]`, y ejecutarlo.

## Límites reales

- **Detener borra la memoria.** La única forma de parar un cálculo en esta web es apagar Python, porque GitHub Pages no permite la otra. Los bloques y los archivos no se pierden, y «Reiniciar y ejecutar todo» lo recupera.
- **Al recargar la página pasa lo mismo:** los bloques siguen ahí, sin ejecutar.
- **No hay límite de tiempo**, a diferencia de las fichas. Se detiene a mano.
- **Las salidas muy largas se cortan**, con un botón para verlas enteras.
- **El navegador guarda unos 5 MB en total.** Un archivo no puede pasar de 1 MB, y si se acaba el sitio se dice.
- **Solo se guardan archivos de texto.** Una imagen o un libro de Excel que escriba un programa existe hasta que se reinicia Python.

## Qué se guarda

Los bloques, los archivos, las librerías que se trajeron, el código de los retos y el avance, en el navegador. Los valores no: se recalculan. Lo guardado lleva un número de formato, para que un cambio en la web no lo estropee.

Se puede bajar un archivo con todo para tener una copia o pasarlo a otro dispositivo. El cuaderno también se baja aparte, y funciona en cualquier Python: como un solo `.py` con los algoritmos que usa o, si usa archivos tuyos, como un `.zip` con todo. Al abrir un archivo no se ejecuta nada hasta pulsar el botón.

## Qué no va a tener

Recálculo automático, notación propia, órdenes que no son de Python, como `%run` o `!pip`, avisos sobre variables, cuentas de usuario, sincronización ni enlaces que lleven código dentro.

## Por partes

| Cuándo | Qué se añade |
|---|---|
| Entrega 6 | Cuaderno, lo que hay definido, detener y reiniciar, guardado, algoritmos, cuadrícula de matrices, enlaces con las fichas y los cierres de las etapas 1 a 3 |
| Entrega 7 | Copia de seguridad en un archivo, bajar como `.py`, medir tiempos |
| Entrega 10 | Archivos propios, librerías, ayuda y autocompletado |
| Entrega 12 | Varios cuadernos con nombre, notas entre bloques, moverlos, preguntas para empezar, «Ver paso a paso» también para funciones propias |
| Etapas 5 a 8 | Dibujar redes, diccionarios y objetos |
| Etapas 13 a 16 | Simulaciones animadas y sonido |

Lo que gana en cada etapa está en [recorrido.md](recorrido.md).
