# Nombres corrientes

Lo que dice el autocompletar de cada nombre, en una línea. Los que están aquí van delante de los demás, en este orden: de lo que más se usa a lo que menos. Después de cambiar algo, `npm run nombres -- --escribir`.

## builtins

- print: Lo enseña en la pantalla.
- len: Cuántos elementos tiene.
- range: Los enteros desde uno hasta antes de otro.
- sum: La suma de todos.
- sorted: Una lista nueva, ordenada.
- max: El mayor.
- min: El menor.
- abs: El número sin su signo. De un complejo, su módulo.
- round: Redondea a los decimales que digas.
- list: Una lista.
- int: Un número entero. De un texto o de un decimal, quitando lo que va tras el punto.
- float: Un número con decimales.
- str: Lo convierte en un texto.
- dict: Un diccionario: a cada clave, su valor.
- set: Un conjunto: sin repetidos y sin orden.
- tuple: Una lista que no cambia.
- zip: Junta dos listas, elemento con elemento.
- enumerate: Cada elemento con su posición.
- pow: Una potencia. Con tres números, el resto de esa potencia; con −1, el inverso.
- divmod: El cociente y el resto, los dos a la vez.
- all: Si se cumplen todos.
- any: Si se cumple alguno.
- map: Aplica una función a cada elemento.
- reversed: Lo mismo, del último al primero.
- type: De qué clase es algo.
- isinstance: Si algo es de una clase.
- complex: Un número complejo: complex(3, 4) es 3 + 4i.
- input: Pide un texto.
- open: Abre un archivo.
- help: Explica para qué sirve algo.

## list

- append: Añade uno al final.
- sort: La ordena, sin hacer otra.
- index: En qué posición está.
- count: Cuántas veces está.
- insert: Añade uno en una posición.
- pop: Quita el último y lo da.
- remove: Quita el primero que sea igual.
- extend: Añade varios al final.
- reverse: Le da la vuelta.
- copy: Otra lista igual.

## dict

- items: Las parejas de clave y valor.
- keys: Las claves.
- values: Los valores.
- get: El valor de una clave o, si no está, lo que digas.
- update: Añade o cambia varias claves.
- setdefault: El valor de una clave. Si no está, la crea.
- pop: Quita una clave y da su valor.

## str

- split: Lo parte en una lista.
- join: Une una lista de textos con este en medio.
- replace: Cambia un trozo por otro.
- lower: Lo mismo, en minúsculas.
- upper: Lo mismo, en mayúsculas.
- strip: Le quita los espacios de los lados.
- count: Cuántas veces sale un trozo.
- find: En qué posición empieza un trozo, o −1.
- startswith: Si empieza así.
- endswith: Si termina así.
- format: Rellena los huecos.
- isdigit: Si son todo cifras.

## set

- add: Añade uno.
- union: Lo que tiene alguno de los dos.
- intersection: Lo que tienen los dos.
- difference: Lo que solo tiene este.
- symmetric_difference: Lo que solo tiene uno de los dos.
- issubset: Si está dentro de otro.
- discard: Quita uno, si está.

## complex

- conjugate: El mismo, con la parte imaginaria cambiada de signo.
- imag: La parte imaginaria.
- real: La parte real.

## math

- sqrt: La raíz cuadrada.
- pi: El número π, 3,141…
- sin: El seno. El ángulo, en radianes.
- cos: El coseno. El ángulo, en radianes.
- tan: La tangente. El ángulo, en radianes.
- log: El logaritmo neperiano, o en la base que digas.
- exp: e elevado a x.
- e: El número e, 2,718…
- factorial: 1 · 2 · 3 · … · n.
- gcd: El máximo común divisor.
- lcm: El mínimo común múltiplo.
- comb: De cuántas maneras se eligen k de n, sin orden.
- perm: De cuántas maneras se eligen k de n, con orden.
- floor: El entero de abajo.
- ceil: El entero de arriba.
- isqrt: La raíz cuadrada, sin decimales.
- isclose: Si dos decimales son casi iguales.
- hypot: La hipotenusa, o lo que mide un vector.
- dist: La distancia entre dos puntos.
- radians: De grados a radianes.
- degrees: De radianes a grados.
- asin: El ángulo que tiene ese seno, en radianes.
- acos: El ángulo que tiene ese coseno, en radianes.
- atan: El ángulo que tiene esa tangente, en radianes.
- atan2: El ángulo del punto (x, y). Primero se escribe la y.
- log10: El logaritmo en base 10.
- log2: El logaritmo en base 2.
- prod: El producto de todos.
- fsum: Una suma de decimales sin perder cifras.
- inf: El infinito.

## cmath

- exp: e elevado a un complejo.
- phase: El argumento: el ángulo de un complejo.
- polar: El módulo y el argumento.
- rect: Un complejo, por su módulo y su argumento.
- sqrt: La raíz cuadrada, también de un negativo.

## statistics

- mean: La media.
- median: El valor de en medio.
- stdev: La desviación, dividiendo entre n − 1.
- pstdev: La desviación, dividiendo entre n.
- variance: La varianza, dividiendo entre n − 1.
- mode: El que más se repite.
- quantiles: Los cortes que los parten en grupos iguales.
- linear_regression: La recta que más se acerca a los puntos.
- correlation: Cuánto se parecen a una recta, de −1 a 1.
- NormalDist: Una campana, por su media y su desviación.

## random

- randint: Un entero entre dos, los dos incluidos.
- random: Un decimal entre 0 y 1.
- choice: Uno al azar.
- choices: Varios al azar, que se pueden repetir.
- sample: Varios al azar, sin repetir.
- shuffle: Baraja una lista.
- uniform: Un decimal entre dos.
- gauss: Un número de una campana.
- seed: Para que salgan siempre los mismos.

## itertools

- accumulate: Las sumas según se avanza.
- combinations: Los grupos de k, sin orden.
- count: 1, 2, 3… sin parar.
- cycle: Los repite sin parar.
- pairwise: Cada uno con el siguiente.
- permutations: Todos los órdenes.
- product: Todos con todos.

## collections

- Counter: Cuántas veces sale cada uno.
- defaultdict: Un diccionario que crea lo que falta.
- deque: Una fila: se entra y se sale por los dos lados.
- namedtuple: Una tupla con nombres.

## collections.Counter

- items: Cada cosa, con cuántas veces sale.
- most_common: Las que más se repiten.
- total: Cuántas son en total.

## functools

- cache: Recuerda lo que ya calculó una función.
- reduce: Junta todos en uno, de dos en dos.

## fractions

- Fraction: Una fracción exacta.

## fractions.Fraction

- denominator: El número de abajo.
- limit_denominator: La fracción más parecida con un número pequeño abajo.
- numerator: El número de arriba.

## decimal

- Decimal: Un decimal exacto. Se escribe entre comillas.
- getcontext: Con cuántas cifras se calcula.

## heapq

- heapify: Pone una lista en orden de cola con prioridad.
- heappop: Saca el menor.
- heappush: Mete uno.

## bisect

- bisect_left: Dónde iría, antes de los iguales.
- bisect_right: Dónde iría, después de los iguales.
- insort: Lo mete en su sitio.

## time

- perf_counter: Un reloj para medir lo que se tarda.
- sleep: Espera unos segundos.

## sympy

- symbols: Crea las letras: x, y = symbols("x y").
- solve: Las soluciones, en una lista.
- simplify: La deja más corta, si puede.
- diff: La derivada.
- integrate: La integral. Con (x, a, b), entre dos puntos.
- limit: A qué se acerca.
- series: Su desarrollo de Taylor alrededor de un punto.
- Matrix: Una matriz exacta.
- sin: El seno, exacto.
- cos: El coseno, exacto.
- tan: La tangente, exacta.
- sqrt: La raíz cuadrada, exacta.
- exp: e elevado a x.
- log: El logaritmo neperiano, exacto.
- pi: El número π, exacto.
- Eq: Una ecuación: Eq(2*x, 6) es 2x = 6.
- solveset: Todas las soluciones, también si son infinitas.
- expand: Quita los paréntesis.
- factor: La pone como un producto.
- Rational: Una fracción exacta: Rational(1, 3).
- N: Su valor con decimales, con las cifras que digas.
- oo: El infinito.
- E: El número e, exacto.
- I: La unidad imaginaria, i.
- S: Convierte en exacto: S(1)/3. También tiene S.Reals.
- plot: Dibuja una fórmula.
- summation: La suma de muchos términos, desde uno hasta otro.
- product: El producto de muchos términos.
- dsolve: Resuelve una ecuación diferencial.
- factorint: Los factores primos, y cuántas veces está cada uno.
- isprime: Si es primo.
- divisors: Todos los divisores.
- gcd: El máximo común divisor, también de polinomios.
- lcm: El mínimo común múltiplo, también de polinomios.
- Mod: El resto de dividir.
- mod_inverse: El inverso módulo m.
- binomial: De cuántas maneras se eligen k de n.
- factorial: 1 · 2 · 3 · … · n.
- Abs: El valor absoluto, o el módulo.
- asin: El ángulo que tiene ese seno.
- acos: El ángulo que tiene ese coseno.
- atan: El ángulo que tiene esa tangente.
- re: La parte real.
- im: La parte imaginaria.
- arg: El ángulo de un complejo.
- conjugate: El conjugado de un complejo.
- apart: La separa en fracciones simples.
- together: Junta varias fracciones en una.
- cancel: Simplifica arriba y abajo de una fracción.
- collect: Agrupa por potencias de una letra.
- trigsimp: Simplifica senos y cosenos.
- linsolve: Resuelve un sistema lineal.
- nsolve: Una solución con decimales, cerca de un punto.
- roots: Las raíces de un polinomio, y cuántas veces está cada una.
- root: La raíz n-ésima.
- real_root: La raíz real, también de un negativo.
- eye: La matriz identidad.
- zeros: Una matriz de ceros.
- ones: Una matriz de unos.
- diag: Una matriz con esos números en la diagonal.
- hessian: La matriz de las segundas derivadas.
- nextprime: El primo que sigue.
- primerange: Los primos entre dos números.
- totient: Cuántos números menores no comparten divisores con él.
- fibonacci: El número de Fibonacci de ese lugar.
- floor: El entero de abajo.
- ceiling: El entero de arriba.
- Poly: Un polinomio, para preguntar por su grado y sus coeficientes.
- Piecewise: Una fórmula a trozos.
- Function: Una función sin decir cuál, para las ecuaciones diferenciales.
- Derivative: Una derivada escrita, sin hacer.
- Integral: Una integral escrita, sin hacer.
- Sum: Una suma escrita, sin hacer.
- Interval: Todos los números entre dos.
- FiniteSet: Un conjunto con esos elementos.
- Symbol: Una letra.
- lambdify: La convierte en una función que calcula rápido.
- latex: Su LaTeX, para pegarlo en un documento.

## sympy.Expr

- diff: La derivada.
- integrate: La integral.
- subs: Cambia una letra por un valor o por otra fórmula.
- simplify: La deja más corta, si puede.
- expand: Quita los paréntesis.
- factor: La pone como un producto.
- limit: A qué se acerca.
- series: Su desarrollo de Taylor alrededor de un punto.
- evalf: Su valor con decimales.
- equals: Si vale lo mismo que otra.
- apart: La separa en fracciones simples.
- together: Junta varias fracciones en una.
- cancel: Simplifica arriba y abajo de una fracción.
- collect: Agrupa por potencias de una letra.
- coeff: El número que acompaña a una potencia.
- free_symbols: Las letras que tiene.
- doit: Hace lo que estaba solo escrito.
- conjugate: El conjugado.
- as_real_imag: Su parte real y su parte imaginaria.

## sympy.Matrix

- inv: La inversa.
- det: El determinante.
- T: La traspuesta.
- rank: El rango.
- eigenvals: Los autovalores, y cuántas veces está cada uno.
- eigenvects: Los autovalores con sus autovectores.
- nullspace: Una base del núcleo.
- rref: La forma escalonada reducida, y dónde están los pivotes.
- trace: La suma de la diagonal.
- charpoly: El polinomio característico.
- LUsolve: Resuelve el sistema con ese lado derecho.
- gauss_jordan_solve: Resuelve el sistema, también con infinitas soluciones.
- shape: Cuántas filas y cuántas columnas tiene.
- norm: Lo que mide.
- dot: El producto escalar.
- cross: El producto vectorial.
- columnspace: Una base de la imagen.
- diagonalize: La matriz de paso y la diagonal.
- jordan_form: La forma de Jordan.
- LUdecomposition: La parte en una triangular de abajo y otra de arriba.
- QRdecomposition: La parte en una ortogonal y otra triangular.
- singular_values: Los valores singulares.
- adjugate: La adjunta.
- exp: La exponencial de la matriz.
- row: Una fila.
- col: Una columna.
- subs: Cambia una letra por un valor.
- applyfunc: Aplica una función a cada casilla.
- simplify: Simplifica cada casilla.
- evalf: La misma, con decimales.
- tolist: La pasa a listas de Python.

## sympy.Set

- complement: Lo que le falta para llegar a otro.
- contains: Si un número está dentro.
- intersect: Lo que tienen los dos.
- is_subset: Si está dentro de otro.
- union: Lo que tiene alguno de los dos.

## sympy.Eq

- lhs: El lado izquierdo.
- rhs: El lado derecho.
- subs: Cambia una letra por un valor.

## numpy

- array: Convierte una lista en un array.
- linspace: Números a la misma distancia, desde uno hasta otro.
- arange: Desde, hasta antes de, y de cuánto en cuánto.
- zeros: Una tabla de ceros.
- ones: Una tabla de unos.
- eye: La matriz identidad.
- sin: El seno de cada uno.
- cos: El coseno de cada uno.
- tan: La tangente de cada uno.
- exp: e elevado a cada uno.
- log: El logaritmo neperiano de cada uno.
- sqrt: La raíz cuadrada de cada uno.
- pi: El número π.
- sum: La suma.
- mean: La media.
- std: La desviación, dividiendo entre n.
- median: El valor de en medio.
- max: El mayor.
- min: El menor.
- dot: El producto escalar, o el de matrices.
- cross: El producto vectorial.
- outer: Cada uno de uno por cada uno del otro.
- cumsum: Las sumas según se avanza.
- prod: El producto de todos.
- diff: Cada uno menos el anterior.
- sort: Ordenados, en otro array.
- argsort: En qué orden habría que ponerlos.
- argmax: En qué posición está el mayor.
- argmin: En qué posición está el menor.
- abs: El valor absoluto de cada uno.
- round: Redondea cada uno.
- where: Elige según se cumpla algo o no.
- unique: Los distintos, ordenados.
- full: Una tabla con el mismo número.
- diag: La diagonal, o una matriz con esa diagonal.
- trace: La suma de la diagonal.
- concatenate: Pone unos detrás de otros.
- vstack: Pone una tabla debajo de otra.
- column_stack: Junta varias columnas en una tabla.
- polyfit: El polinomio que más se acerca a los puntos.
- polyval: El valor de un polinomio.
- corrcoef: Cuánto se parecen a una recta.
- trapezoid: El área debajo de unos puntos.

## numpy.linalg

- inv: La inversa, con decimales.
- solve: Resuelve un sistema.
- det: El determinante, con decimales.
- eig: Los autovalores y los autovectores.
- eigvals: Solo los autovalores.
- eigh: Lo mismo, para una matriz simétrica.
- matrix_rank: El rango.
- norm: Lo que mide un vector o una matriz.
- matrix_power: Una potencia de la matriz.
- lstsq: La solución que más se acerca, por mínimos cuadrados.
- svd: Los valores singulares.
- qr: La parte en una ortogonal y otra triangular.
- cond: Cuánto crecen los errores con esta matriz.

## numpy.random

- default_rng: Un generador de azar, con su semilla.

## numpy.ndarray

- T: La traspuesta.
- shape: Cuántas filas y cuántas columnas tiene.
- sum: La suma. Con axis=0, la de cada columna.
- mean: La media. Con axis=0, la de cada columna.
- std: La desviación, dividiendo entre n.
- max: El mayor. Con axis=0, el de cada columna.
- min: El menor. Con axis=0, el de cada columna.
- dot: El producto escalar, o el de matrices.
- reshape: Los mismos, con otras medidas.
- argmax: En qué posición está el mayor.
- argmin: En qué posición está el menor.
- cumsum: Las sumas según se avanza.
- round: Redondea cada uno.
- astype: Los mismos, de otra clase.
- flatten: Todos en una fila.
- sort: Lo ordena, sin hacer otro.
- copy: Otro igual, aparte.
- tolist: Lo pasa a una lista de Python.
- size: Cuántos hay.
- dtype: De qué clase son.

## scipy.optimize

- brentq: Dónde vale cero una función, entre dos puntos.
- curve_fit: Ajusta una fórmula a unos puntos.
- linprog: El mejor reparto que cumple unas condiciones.
- minimize: Dónde es más pequeña una función.
- root: Dónde valen cero varias funciones a la vez.

## scipy.integrate

- quad: El área debajo de una función, y cuánto puede fallar.
- solve_ivp: Resuelve una ecuación diferencial, con números.

## scipy.stats

- binom: La binomial: cuántas veces sale algo en n intentos.
- linregress: La recta que más se acerca a los puntos.
- norm: La campana.
- poisson: Cuántas veces pasa algo poco frecuente.

## matplotlib.pyplot

- plot: Una línea que une los puntos.
- scatter: Puntos sueltos.
- bar: Barras.
- hist: Cuántos hay en cada tramo.
- show: La enseña.
- title: El título.
- xlabel: El nombre del eje de abajo.
- ylabel: El nombre del eje de la izquierda.
- legend: Qué es cada línea.
- grid: La cuadrícula.
- xlim: Desde dónde hasta dónde, a lo ancho.
- ylim: Desde dónde hasta dónde, a lo alto.
- axis: Los límites y la forma de los ejes.
- axhline: Una raya horizontal.
- figure: Empieza una gráfica, con su tamaño.
- subplots: Varias gráficas juntas.
- imshow: Una tabla de números, en colores.
- savefig: Guarda la gráfica en un archivo.

## pandas

- DataFrame: Una tabla con columnas.
- Series: Una columna.
- read_csv: Lee una tabla de un .csv.
- to_datetime: Convierte textos en fechas.

## pandas.DataFrame

- head: Las primeras filas.
- describe: Un resumen de cada columna.
- shape: Cuántas filas y cuántas columnas tiene.
- columns: Los nombres de las columnas.
- sort_values: La ordena por una columna.
- groupby: Agrupa por una columna.
- mean: La media de cada columna.
- sum: La suma de cada columna.
- loc: Filas y columnas por su nombre.
- iloc: Filas y columnas por su posición.
- merge: Une dos tablas por una columna.
- dropna: Quita las filas con huecos.
- fillna: Rellena los huecos.
- to_csv: La guarda en un .csv.

## pandas.Series

- apply: Aplica una función a cada uno.
- max: El mayor.
- mean: La media.
- median: El valor de en medio.
- min: El menor.
- std: La desviación, dividiendo entre n − 1.
- sum: La suma.
- to_list: La pasa a una lista de Python.
- unique: Los distintos.
- value_counts: Cuántas veces sale cada uno.

## networkx

- Graph: Una red.
- DiGraph: Una red con flechas.
- shortest_path: El camino más corto.
- shortest_path_length: Lo que mide el camino más corto.
- draw: La dibuja.
- connected_components: Los trozos sueltos.
- is_connected: Si es de una sola pieza.
- minimum_spanning_tree: Lo mínimo que lo une todo.
- has_path: Si se puede llegar de uno a otro.
- greedy_color: La colorea sin que se repita en dos vecinos.
- topological_sort: Un orden que respeta las flechas.

## networkx.Graph

- nodes: Los puntos.
- edges: Las uniones.
- neighbors: Los vecinos de un punto.
- degree: Cuántas uniones tiene cada uno.
- add_edge: Une dos puntos.
- add_edges_from: Une varias parejas.
- add_node: Añade un punto.
