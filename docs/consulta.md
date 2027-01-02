# Consulta

La tercera sección de la web, junto a Aprender y Laboratorio. Dice qué hay y cómo se usa: los algoritmos del recorrido, las librerías y cómo se hace lo de cada día.

Aprender enseña una cosa detrás de otra. En Consulta se entra con una pregunta y se sale con un trozo de código que funciona.

## Ordenada por lo que se quiere hacer

Quince temas. Cada uno junta sus recetas, sus algoritmos y sus librerías, y cabe en una pantalla: se ven los nombres, y lo demás se abre.

| Tema | Algoritmos | Librerías |
|---|---|---|
| **Números y cálculo exacto** | `raiz`, `heron`, `potencia`, `multiplicar`, `a_base`, `cifras_binarias`, `evaluar`, `Fraccion` | `math`, `fractions`, `decimal`, `gmpy2` |
| **Divisores y primos** | `mcd`, `es_primo`, `es_primo_probable`, `delata`, `factorizar`, `divisores`, `es_perfecto`, `criba` | `math`, `sympy` |
| **Restos y secretos** | `euclides_extendido`, `inverso`, `potencia_modular`, `desde_restos`, `cesar`, `crear_claves`, `cifrar`, `descifrar` | `sympy`, `math` |
| **Listas: buscar y ordenar** | `buscar_maximo`, `buscar`, `buscar_ordenada`, `insercion`, `mezclar`, `mergesort`, `quicksort`, `quickselect`, `acumular`, `mejor_tramo` | `bisect`, `collections`, `itertools` |
| **Guardar y encontrar** | `Pila`, `equilibrados`, `Cola`, `quien_queda`, `Nodo`, `poner_en_orden`, `desenlazar`, `ordenar_enlazando`, `Tabla`, `contar`, `ArbolBusqueda`, `ordenar_con_arbol`, `Monticulo`, `los_menores` | `collections`, `heapq`, `bisect` |
| **Conjuntos y grupos** | `interseccion`, `clases`, `es_equivalencia` | `collections`, `pandas` |
| **Textos y palabras** | `subsecuencia`, `distancia` | `difflib`, `collections` |
| **Combinaciones y azar** | `pascal`, `factorial`, `permutaciones`, `subconjuntos`, `cabe`, `reinas`, `fibonacci`, `particiones`, `monedas`, `azar`, `barajar`, `estimar_pi`, `paseo`, `encadenar` | `random`, `itertools`, `math` |
| **Matrices y ecuaciones** | `producto_escalar`, `transpuesta`, `sumar`, `traza`, `producto`, `determinante`, `determinante_rapido`, `escalonar`, `resolver`, `resolver_estable`, `identidad`, `inversa`, `potencia_matriz`, `ortogonalizar`, `autovalor_dominante` | `numpy`, `sympy`, `scipy` |
| **Funciones y gráficas** | `biseccion`, `newton`, `derivada`, `trapecio`, `punto_medio`, `simpson`, `Polinomio`, `dividir` | `matplotlib`, `sympy`, `scipy`, `math` |
| **Fórmulas con letras** | `calcular`, `operar`, `leer_formula`, `Operacion`, `Suma`, `Producto`, `derivar`, `simplificar` | `sympy` |
| **Cosas que cambian** | `euler`, `runge_kutta`, `simular`, `logistico`, `bifurcacion`, `se_escapa`, `mandelbrot` | `scipy`, `numpy`, `matplotlib` |
| **Señales y sonido** | `dft`, `fft` | `numpy`, `scipy` |
| **Redes y simulaciones** | `grafo`, `distancias`, `recorrer`, `componentes`, `mapa`, `dijkstra`, `vida`, `vecinos`, `hanoi` | `networkx`, `random` |
| **Datos y archivos** | `resumir`, `ajustar_recta`, `minimos_cuadrados` | `statistics`, `pandas`, `collections`, `numpy`, `scipy` |

**Python básico va aparte.** Son las piezas del lenguaje, por grupos y en el orden en que se aprenden, y cada palabra que explican las fichas, con el sitio donde sale.

Lo leen dos públicos. Quien empieza lo recorre de arriba abajo. Quien ya programa en JavaScript o Java tiene al final dos tablas, y un enlace a ellas arriba del todo: cómo se escribe aquí lo que ya sabe, y lo que parece igual y hace otra cosa.

Cada algoritmo está en un solo tema. Una librería puede estar en varios.

## Qué hay en cada página

**Una librería:**

1. Qué es, y cuánto se descarga.
2. Cuándo usarla y cuándo no. `math`, `numpy` y `sympy` tienen raíz cuadrada, y no hacen lo mismo.
3. Un primer ejemplo.
4. Lo principal: de cinco a nueve funciones, con una frase a la vista y el ejemplo dentro.
5. Dos o tres tareas completas, de principio a fin.
6. Dónde se tropieza.
7. Qué hace por dentro igual que un algoritmo del recorrido.
8. Lo demás, por su nombre, y el enlace a su documentación.

**Un algoritmo:** qué hace, qué recibe y qué da, un ejemplo, su código, sus variantes, cuándo usarlo y de qué no fiarse, lo que trae Python para lo mismo y su ficha.

**Una receta:** una frase, el código y lo que da. Si necesita un archivo, también se ve.

## Los ejemplos

- **Cada uno enseña lo que da.** Los resultados no se escriben a mano: los calcula el Python de la web con `npm run ejemplos -- --escribir`, y `npm run ejemplos` comprueba que siguen siendo esos.
- **Las gráficas se guardan como imagen** en `static/graficas`, para verlas sin descargar nada. Hay dos de cada una, con los colores del tema claro y con los del oscuro, y se ve la del tema puesto. Su descripción se escribe a mano.
- **En su página se prueban ahí mismo**, en un editor y con un Python aparte. Lo que se cambie no toca ningún cuaderno, y «Llevar al laboratorio» lleva lo que haya escrito en ese momento.
- **En el laboratorio se añaden al cuaderno**, con los archivos que necesiten.

## En el laboratorio

Las mismas páginas se abren a la derecha, sin dejar el cuaderno.

- **Sigue al cursor.** Con él en `producto` o en `math.gcd` sale su página, abierta en esa función. Entiende los nombres cortos, como `np`, y lo que se trajo con `from`.
- **Lo que se elige se queda fijado**, y lo que hay en el cursor se ofrece en una línea. El botón «Fijada» lo suelta.
- **Un error lleva a la página que lo explica.** Si no tiene una suya, a cómo se lee un mensaje de error. Y cada formulario de Crear, a la que dice cómo se escribe a mano.
- **Se puede traer otra librería por su nombre**, de PyPI. Funcionan las que están escritas solo en Python. Hay que pulsar un botón, porque es código de otra gente. Las que se trajeron quedan apuntadas con su versión, y vuelven a descargarse cuando un bloque las importa.

## Buscar

Se busca por lo que se quiere hacer: «invertir una matriz», «raíces de un polinomio». Quien ya sabe el nombre, `mcd` o `numpy`, también llega.

| Desde | Qué mira |
|---|---|
| **Cualquier página**, con ⌘K, Ctrl+K o la lupa de arriba | Las pantallas de la web, tus cuadernos y archivos, las fichas, todo Consulta y lo que se hace en el laboratorio |
| **Consulta** | Solo Consulta |

**Cómo decide:**

- **Entiende la palabra, no las letras.** «Derivar», «derivada» y «derivadas» son la misma. «Invertir» encuentra «inversa», y «ruta», «camino»: las parejas están en `src/lib/consulta/palabras.ts`.
- **Las palabras de relleno no cuentan:** «cómo hacer una tabla de verdad» busca «tabla» y «verdad».
- **Mira el principio de las palabras,** y no el medio. «Límite» no encuentra «ilimitado».
- **Un signo se busca tal cual:** `%`, `[::-1]` o `->`. No hace falta saber cómo se llama.
- **El inglés también llega:** «average», «dictionary» o «binary search» dan lo mismo que en español.
- **Delante va lo que lo lleva en el nombre.** Después, lo que lo dice al explicarse. Entre iguales, primero lo que se hace y al final las variantes y las palabras de Python.
- **Detrás va lo que lleva en el nombre la palabra más rara,** aunque le falte otra: `inversa`, sin decir «matriz».
- **Si nada lleva todas las palabras,** lo dice, y enseña lo que más se parece. Una letra de más o de menos no lo impide.
- **Si no hay nada,** propone búsquedas que sí dan algo y los temas de Consulta. Nunca se queda en blanco.
- **Al volver atrás,** lo que se buscó sigue puesto.

**Lo del laboratorio lleva a hacerlo.** «Inversa de una matriz» abre la memoria en tu matriz, con «Inversa» señalada. Si no tienes ninguna, abre su formulario, y al añadirla te deja en el mismo sitio. La lista está en `src/lib/crear/operaciones.ts`.

Las búsquedas corrientes, con lo que tiene que salir delante, están en `e2e/buscador.spec.ts`. Si alguien busca algo normal y no lo encuentra, se añade ahí.

## Dónde está escrito

| Archivo | Qué tiene |
|---|---|
| `ayuda/temas/*.md` | Un tema por archivo, con sus recetas |
| `ayuda/librerias/*.md` | Una librería por archivo |
| `ayuda/algoritmos.md` | Qué recibe y qué da cada algoritmo, y lo que trae Python |
| `algoritmos/ayuda.py` | Lo que dice `help()`: qué hace, un ejemplo y de qué no fiarse. También sale en su página |

Un enlace a otra página se escribe `[numpy](libreria/numpy)`, `[mcd](algoritmo/mcd)` o `[Matrices](matrices)`. Con una barra delante, `[el tour](/tour)`, sale de Consulta. Si la página no existe, la web no se construye.

## Por partes

| Entrega | Qué se añade |
|---|---|
| 14 | Los temas, los 21 algoritmos que había y siete librerías enteras: `math`, `fractions`, `random`, `itertools`, `numpy`, `sympy` y `matplotlib` |
| 15 | Las variantes, en la página de cada algoritmo, y cuatro algoritmos más: `es_perfecto`, `sumar`, `traza` y `buscar` |
| 19 | Enteras también `decimal`, `statistics`, `collections`, `bisect`, `networkx`, `scipy`, `pandas` y `gmpy2`. Hasta entonces decían qué son y traían un ejemplo |
| 29 | El tema «Textos y palabras» y la librería `difflib`: hasta la etapa 7 no había ningún algoritmo de textos |
| 44 | En «Python básico», lo que no se explicaba en ningún sitio: dentro y fuera de una función, `@dataclass` y dos tablas para quien ya programa |
