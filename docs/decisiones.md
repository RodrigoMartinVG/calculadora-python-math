# Decisiones técnicas

| Decisión | Motivo |
|---|---|
| **Python tal como viene en Pyodide** | Nada de notación propia, recálculo automático ni capas sobre el lenguaje: lo que se aprende aquí vale en cualquier archivo de Python. |
| **SvelteKit con páginas estáticas** | No hace falta servidor, y Python sigue encendido al pasar de una página a otra. Reiniciarlo cuesta unos dos segundos. |
| **Fichas en Markdown** | Se leen y corrigen sin tocar la web. |
| **Toda afirmación se ejecuta** | Si una ficha dice «4 vueltas», `pruebas/test_fichas.py` lo comprueba. |
| **La misma versión de Python en todas partes** | Los mensajes de error cambian de una a otra. Una prueba compara la del navegador con `.python-version`. |
| **CodeMirror, donde se escribe código** | Colorea y sangra Python. Se descarga aparte, solo en «Cambiar» y en el laboratorio, porque pesa más que el resto de la web. |
| **Un Python para las fichas y otro para cada cuaderno** | Una ficha detiene los cálculos que tardan más de 10 segundos, y eso borraría lo que haya definido en el laboratorio. Dos cuadernos pueden usar los mismos nombres sin pisarse. El de cada uno se enciende al abrirlo. |
| **`marked` también en el navegador** | Las notas del cuaderno se escriben en Markdown, como las fichas, que ya lo usaban al construir la web. Se descarga solo si hay una nota. |
| **Los formularios de Crear, sin librería** | La cuadrícula es una tabla de cajas de texto, la fórmula, una caja, y una red, círculos y líneas que se tocan. Los editores de fórmulas que hay escriben LaTeX, y aquí se aprende a escribir Python. |
| **El código es lo único que guardan los formularios** | Se vuelven a abrir leyéndolo con `@lezer/python`, que ya usa el editor. Guardar el estado aparte obligaría a elegir quién manda cuando los dos no coinciden. |
| **Menús y ventanas con lo que trae el navegador** | `popover` y `<dialog>` ya cierran con Escape, quedan encima de todo y devuelven el cursor a su sitio. No hace falta una librería de componentes. |
| **El cuaderno es un archivo propio, `cuaderno.py`** | Usa solo lo que ya viene con Python, y se prueba sin navegador. |
| **«Ver paso a paso» graba primero, con `sys.settrace`** | Es la pieza de Python con la que están hechos los depuradores. Parar Python a mitad de una línea dejaría sin responder al cuaderno, y no se podría ir hacia atrás. Con la grabación se va a cualquier paso, y se trabaja con copias de los datos para que nada cambie. |
| **Un error suelta sus llamadas de una en una** | Con una recursión sin final, Python guarda casi mil dentro del error, y las suelta todas de golpe. En Safari no hay sitio para eso, y Python se rompe. `soltar`, en `motor.py`, lo hace en cuanto el error está explicado. Queda un caso: quien recoge ese error en su propio código, con `except RecursionError`, rompe Python en Safari, y se enciende otro. |
| **Los objetos de una ficha se vacían uno a uno** | Al soltar el primer nodo de una cadena, Python suelta al que apuntaba, y ese al suyo, todos a medias. Con unos 1800 seguidos el Python de la web se rompe en Chrome, y con menos en Safari. Al acabar cada cálculo, el motor los vacía antes de soltarlos. Lo que se ejecuta sin seguir sus líneas, como los tiempos de «Cuánto se gana», no pasa de 900. |
| **Si Python se rompe, se enciende otro y se dice** | Antes había que recargar la página. El del laboratorio vuelve vacío, igual que al detenerlo a mano. |
| **`@cache`, con la versión escrita en Python** | Python trae dos, una en C y otra en Python, y usa la primera porque es más rápida. En el navegador, una función con esa que se llama a sí misma rompe Python con 400 llamadas seguidas, y en Safari, con menos de 100. Con la otra sale un `RecursionError`, como siempre, hacia las 490. SymPy, que recuerda mucho, va entre un 10 y un 30 % más despacio. |
| **Los archivos propios son archivos de verdad** | Están en una carpeta de Pyodide donde Python busca al hacer `import`. Así `import`, `open` y `runpy` funcionan como en cualquier equipo, sin órdenes inventadas. Lo único que se añade: cuando un archivo cambia, el próximo `import` lo lee otra vez, sin tener que reiniciar. |
| **Autocompletado con `@codemirror/autocomplete`** | Ya venía dentro del modo de Python de CodeMirror, así que no pesa más. También cierra los paréntesis. |
| **Los nombres de las librerías, en una lista hecha con el Python de la web** | Antes solo se proponía lo ya ejecutado: de 19 cosas corrientes salían bien 5, y nada mientras Python arrancaba. La lista la escribe `npm run nombres`, pesa 80 kB comprimida, se descarga aparte del editor, y una comprobación avisa si deja de ser verdad. Qué es cada cosa se lee en el código con `@lezer/python`, que ya estaba. |
| **Intro también acepta lo que se propone** | Antes, solo Tab, para que Intro no escribiera lo que no querías. Pero en los demás editores acepta, y aquí dejaba el nombre a medias. Con el nombre ya entero, sigue siendo una línea nueva. |
| **`micropip` para traer librerías de PyPI** | Es la herramienta de Pyodide para eso. Se usa con un botón y no con una orden dentro del código, para que lo escrito siga siendo Python. |
| **La ayuda se escribe aparte del código** | En `algoritmos/ayuda.py`: así `help()` contesta en español, y la ficha enseña el algoritmo limpio. Los temas y las librerías son Markdown, como las fichas. |
| **Las variantes, en su módulo y con su nombre** | `mcd` es siempre el algoritmo de la ficha. Las demás versiones están en `algoritmos/variantes.py` y se importan aparte: así `from algoritmos import *` no trae tres funciones que hacen lo mismo. |
| **Los ejemplos de Consulta se ejecutan con Pyodide en Node** | `pruebas/ejemplos.mjs` usa el mismo Python y las mismas librerías que la web, sin abrir un navegador: unos 200 ejemplos en medio minuto. También escribe lo que da cada uno, para no copiarlo a mano. |
| **El panel del laboratorio pide las páginas de Consulta con `preloadData`** | Es de SvelteKit. Son las mismas páginas que se ven enteras: no hay dos versiones, y cada una se descarga al abrirla. |
| **Un módulo propio para dibujar con `matplotlib`** | `_dibujar.py`. matplotlib deja elegir quién enseña sus gráficas, y así cada `plt.show()` enseña la suya, como en otros cuadernos. Con el que trae, dos seguidas salían una encima de otra. |
| **Letra Geist, servida por la propia web** | Distingue bien `0` de `O` y `1` de `l`, y tiene la misma versión para texto y para código. Es libre y así no se pide nada a Google. |
| **Iconos de Lucide, con `@lucide/svelte`** | Son libres, de línea fina y hay uno para cada cosa. Solo se descargan los que se usan. La versión está fija en la 1.96.0 porque la 1.97.0 se publicó sin los archivos que dice traer. |
| **`matplotlib` con los colores de la pantalla** | Se cambian con `rcParams`, que es lo que trae matplotlib para eso. El código no cambia, y al ejecutarlo en otro sitio sale la misma gráfica con los colores de allí. |
| **En el tour se corrige lo que sale en la pantalla** | Hay muchas formas de escribir lo mismo, y todas las que dan el resultado valen. Mirar el código obligaría a adivinar qué quiso decir cada uno. Solo se mira si falta la palabra que enseña la página, como `elif`, o si la respuesta está escrita a mano. |
| **Lo que se escribe desde cero en el tour se prueba con varios datos** | Con uno solo basta con escribir la respuesta. Se cambia una línea del programa, o se llama a la función, y se enseña qué da cada vez. No hace falta otra librería de pruebas |
| **En el tour, cada vez se empieza de cero** | Se ejecuta como un archivo, y no como un bloque de cuaderno. Así lo que se ve es todo lo que hay, y no cuenta lo que quedó de antes. También enseña que sin `print` no sale nada. |
| **Como en papel, solo en las casillas de la Calculadora** | `2x^2 sin x` no es Python, y lo que se guarda y se enseña debajo sí lo es. `sympy` trae un lector parecido, pero lee `sen x` como e·n·s·x sin avisar, y obliga a esperar a Python. El nuestro es un archivo de TypeScript que contesta al escribir, y unas 65 formas de escribir se comprueban con `npm run calculadora`. |
| **Lo que dio cada cuenta se guarda** | En el laboratorio no: allí importa el código, y se vuelve a ejecutar. Aquí se viene a mirar un resultado, y otro día tiene que estar sin esperar. Las gráficas no se guardan, porque pesan demasiado. |
| **Los autovalores que no se pueden escribir, con `numpy`** | La forma exacta de una matriz de 3 × 3 cualquiera ocupa varias líneas que nadie lee, y a veces `sympy` no acaba. Se mira antes, con el polinomio característico, y se dice en el resultado. |
| **`plot` de `sympy` trae `matplotlib`** | `sympy` dibuja con él si está, y si no, con letras. Como no lo importa, en la web no se descargaba. |
| **Las letras matemáticas de cada equipo** | Se piden por su nombre: la de un Mac, la de Windows o la de Linux. Con la que elige Chrome por su cuenta, los corchetes de una matriz no crecen. Traer una propia serían varios cientos de kB. |
| **Las fórmulas, con el LaTeX de `sympy` y Temml** | `sympy` también escribe MathML, que el navegador dibuja sin ayuda. Se probó con 40 expresiones: siete no salían, entre ellas las listas que da `solve`, y dos salían mal. Su LaTeX acierta en las 40. Temml lo pasa a MathML, pesa 50 kB comprimido y solo se descarga si hay una fórmula. KaTeX hace lo mismo y pesa la mitad más. |
| **El SVG de una gráfica, al pedirlo** | Hacerlo siempre alargaría cada bloque que dibuja. Se guarda la figura de matplotlib, y se escribe solo cuando se baja. |
| **El `.csv` se lee en la web, sin Python** | Se ve al momento, aunque Python no haya terminado de cargar. Son pocas líneas, y una prueba compara lo que leen con el módulo `csv`. |
| **Dibujos en SVG con Svelte, sin librería** | Cada algoritmo necesita el suyo, y se mueve con los pasos que anota Python. Una librería de gráficos no los trae hechos. |
| **axe para la accesibilidad** | Encuentra solo los fallos de contraste, nombres y teclado que se escapan a la vista. Se usa en las pruebas y no se publica con la web. |
| **Los tiempos se miden en el momento** | «Cuánto se gana» no trae números escritos: mide con `timeit`, que viene con Python, en el ordenador de quien lee. Escritos serían falsos en otro ordenador, y dentro del navegador cambian: ahí `gmpy2` pierde. Lo que afirma el texto, como «decenas de veces», se comprueba con márgenes anchos. |
| **El avance vive en el navegador** | Sin cuentas ni base de datos. Va todo en una sola clave de `localStorage`, con un número de formato para poder cambiarlo. Pasarlo a otro dispositivo será exportar e importar un archivo. |
| **Repositorio público** | Con el plan gratuito, publicar la web y proteger `main` solo es posible así. |

## Alternativas descartadas

- **JupyterLite:** un cuaderno ya hecho, pero sería otra aplicación dentro de esta, con su propia interfaz y almacenamiento.
- **Decirle a Python cuánto sitio hay de verdad** (`PyUnstable_ThreadState_SetStackProtection`): evita que se rompa con una cadena de objetos, pero con ese límite deja de funcionar lo corriente. Una suma escrita de cien números ya da error.
- **jedi para autocompletar:** pesa 1,3 MB, tarda en cargar y necesita a Python libre. Tampoco ve una librería que todavía no se ha descargado, que es justo cuando más falta hace.
- **`%run` y `!pip`:** son de Jupyter, no de Python, y fuera de ahí no funcionan.
- **Astro:** excelente para contenido; el laboratorio será más aplicación que contenido.
- **React:** sirve, pero pide más código para lo mismo.
