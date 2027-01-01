# Temario: matemática desde el lado algorítmico

> Los 91 del recorrido están detallados en [docs/recorrido.md](docs/recorrido.md). Si algo cambia, cambia aquí primero.

Son **280 algoritmos en 16 áreas**. No están para hacerlos todos: 91 forman un recorrido principal que enseña Python desde cero y el resto son ramas para abrir cuando apetezca.

## Cómo leerlo

- **Recorrido principal:** 16 etapas ordenadas por idea de programación. Cada una trae algo nuevo de Python y nuevas funciones para la calculadora.
- **Ramas:** las 16 áreas completas. El punto ● marca lo que ya está en el recorrido principal.
- **Niveles:** *base* se puede abrir pronto, *medio* se apoya en otros, y *avanzado* puede necesitar varias fichas.
- **Se apoya en:** lo que conviene haber visto antes. Es una recomendación, no un candado.

## Recorrido principal

| | Etapa | Algoritmos | Python nuevo | La calculadora ya puede |
|---|---|---|---|---|
| 1 | **Repetir y decidir** | Algoritmo de Euclides · Multiplicación campesina · Potencia rápida · Primalidad por tanteo · Raíz cuadrada entera | Variables, funciones, `while`, `if`, `else`, restos, verdadero y falso | Máximo común divisor, primos y potencias |
| 2 | **Listas** | Factorización por tanteo · Divisores y números perfectos · Criba de Eratóstenes · Cambio de base numérica · Regla de Horner | Listas, `for`, `range`, índices, bucles anidados, textos | Factorizar, listar primos y evaluar polinomios |
| 3 | **Tablas** | Triángulo de Pascal · Vectores · Suma, transpuesta y traza · Producto de matrices · Juego de la vida | Listas de listas, `len`, `and` y `or`, funciones que usan otras | Operar con matrices y vectores |
| 4 | **Buscar y ordenar** | Búsqueda lineal y máximo · Búsqueda binaria · Orden por inserción · Sumas acumuladas · Subarreglo máximo | `None`, `elif`, intercambiar valores, `import`, medir tiempos | Buscar, ordenar y comparar cuánto tarda cada método |
| 5 | **Acercarse** | Raíz por el método de Herón · Punto flotante por dentro · Bisección · Derivada numérica · Método de Newton · Punto medio y trapecio · Regla de Simpson | Decimales, funciones como datos, `lambda`, primeros gráficos | Resolver ecuaciones, derivar e integrar |
| 6 | **Recursión** | Factorial y conteo · Torres de Hanoi · Generar permutaciones · Generar subconjuntos · Determinante por filas · Mergesort | Recursión, partes de una lista, comprensiones | Ordenar, enumerar y calcular determinantes |
| 7 | **Recordar** | Fibonacci · Particiones de un entero · Cambio de monedas · Subsecuencia común · Distancia de edición | Diccionarios, tuplas, `from … import`, caché | Contar y optimizar |
| 8 | **Construir objetos** | Fracciones exactas · Suma y producto de polinomios · División de polinomios · Operaciones con conjuntos · Relaciones | Clases, operadores propios, errores, conjuntos, `break` y `continue` | Trabajar con fracciones, polinomios y conjuntos |
| 9 | **Transformar** | Determinante por eliminación · Forma escalonada y rango · Sistemas lineales · Inversa por Gauss-Jordan · Potencia de matrices | `zip`, `assert`, pruebas automáticas, la librería estándar | Determinantes grandes, sistemas, inversas y potencias |
| 10 | **Restos y secretos** | Cifrado César y Vigenère · Euclides extendido · Inverso modular · Potencia modular · Teorema chino del resto · Generador pseudoaleatorio · Miller-Rabin · RSA | Bytes y caracteres, enteros enormes | Aritmética modular y cifrado |
| 11 | **Estructuras por dentro** | Pila · Cola · Lista enlazada · Tabla hash · Árbol binario de búsqueda · Montículo | Objetos que apuntan a otros, colas de `collections` y `heapq` | Guardar y encontrar datos de la forma más conveniente |
| 12 | **Explorar** | Ocho reinas · Representar un grafo · Recorrido en anchura · Recorrido en profundidad · Componentes conexas · Dijkstra | Diccionarios de listas, generadores (`yield`) | Caminos, redes y puzles |
| 13 | **Símbolos y árboles** | Evaluar expresiones · Árboles de expresiones · Derivación simbólica · Simplificación de expresiones | Árboles, herencia, primeros pasos con SymPy | Derivar fórmulas |
| 14 | **Azar** | Barajar bien · Quicksort y quickselect · Monte Carlo · Media, varianza y mediana · Paseos aleatorios · Cadenas de Markov | `random`, contadores, histogramas, primeros pasos con NumPy | Simular y estimar |
| 15 | **Movimiento** | Método de Euler · Runge-Kutta 4 · Sistemas de ecuaciones diferenciales · Mapa logístico · Diagrama de bifurcación · Mandelbrot y Julia | Arreglos y vectorización con NumPy, complejos, animaciones | Simular sistemas que cambian |
| 16 | **Grandes datos** | Pivoteo parcial · Gram-Schmidt · Mínimos cuadrados · Regresión lineal · Potencia iterada · Transformada discreta de Fourier · Transformada rápida (FFT) | Álgebra lineal con NumPy y SciPy, comparar con las librerías | Ajustar datos, autovalores y frecuencias |

## Preguntas que se repiten en cada algoritmo

- **¿Por qué funciona?** Qué se mantiene cierto en cada vuelta y por qué termina.
- **¿Cuánto cuesta?** Cómo crece el trabajo al crecer los datos, contando operaciones y midiendo tiempos.
- **¿Es exacto o aproximado?** Y si es aproximado, de qué tamaño es el error.
- **¿Cuándo falla?** El caso que lo rompe y cómo se arregla.
- **¿Cómo se representan los datos?** Una lista, un diccionario o un objeto cambian el algoritmo.
- **¿Cómo sé que está bien?** Comprobarlo con casos conocidos, al azar y contra una librería.
- **¿Dónde más aparece esta idea?** Qué otros algoritmos usan el mismo truco.

## Las áreas completas

### 1. Números y precisión

Cómo se representan los números y cuándo dejan de ser exactos.

| Nivel | Algoritmo | Qué resuelve | Se apoya en |
|---|---|---|---|
| Base | ● Multiplicación campesina | Multiplicar duplicando y partiendo por la mitad | — |
| Base | ● Potencia rápida | Elevar con muy pocas multiplicaciones | Multiplicación campesina |
| Base | ● Cambio de base numérica | Escribir un número en binario o en cualquier base | — |
| Base | ● Raíz cuadrada entera | La parte entera de √n, sin decimales | — |
| Base | Suma y producto de números largos | Operar cifra a cifra, como en papel | — |
| Base | ● Fracciones exactas | Sumar, multiplicar y simplificar sin redondeo | Algoritmo de Euclides |
| Base | ● Raíz por el método de Herón | √x promediando | — |
| Medio | ● Punto flotante por dentro | Por qué 0,1 + 0,2 no da 0,3 | Cambio de base numérica |
| Medio | Suma compensada de Kahan | Sumar muchos decimales sin acumular error | Punto flotante por dentro |
| Medio | Karatsuba | Multiplicar números enormes con menos productos | Suma y producto de números largos |
| Medio | Fracciones continuas | La mejor aproximación con denominador pequeño | Algoritmo de Euclides |
| Medio | Cifras de π | Cientos de cifras con la fórmula de Machin | Suma y producto de números largos |
| Avanzado | Media aritmético-geométrica | Π duplicando las cifras en cada vuelta | Raíz por el método de Herón |
| Avanzado | CORDIC | Seno y coseno con sumas y desplazamientos | Cambio de base numérica |
| Avanzado | Aritmética de intervalos | Resultados con error garantizado | Punto flotante por dentro |

### 2. Teoría de números

Divisibilidad, primos y aritmética de restos.

| Nivel | Algoritmo | Qué resuelve | Se apoya en |
|---|---|---|---|
| Base | ● Algoritmo de Euclides | El máximo común divisor | — |
| Base | ● Primalidad por tanteo | Saber si un número es primo | — |
| Base | ● Factorización por tanteo | Descomponer en primos | Primalidad por tanteo |
| Base | ● Divisores y números perfectos | Listar, contar y sumar divisores | Factorización por tanteo |
| Base | ● Criba de Eratóstenes | Todos los primos hasta n | — |
| Medio | Euclides binario | El mcd sin divisiones | Algoritmo de Euclides |
| Medio | ● Euclides extendido | Escribir el mcd como ax + by | Algoritmo de Euclides |
| Medio | Ecuaciones diofánticas lineales | Soluciones enteras de ax + by = c | Euclides extendido |
| Medio | ● Inverso modular | Dividir en aritmética de restos | Euclides extendido |
| Medio | ● Potencia modular | Potencias gigantes módulo m | Potencia rápida |
| Medio | ● Teorema chino del resto | Un número a partir de sus restos | Inverso modular |
| Medio | Función φ de Euler | Cuántos números son coprimos con n | Factorización por tanteo |
| Medio | ● Miller-Rabin | Primalidad de números enormes, usando el azar | Potencia modular |
| Medio | Ternas pitagóricas | Generar todas las primitivas | Algoritmo de Euclides |
| Medio | Factorización de Fermat | Factores próximos a √n | Raíz cuadrada entera |
| Avanzado | Criba segmentada | Primos en un intervalo lejano | Criba de Eratóstenes |
| Avanzado | Rho de Pollard | Factorizar números grandes | Algoritmo de Euclides · Miller-Rabin · Tortuga y liebre |
| Avanzado | Método p − 1 de Pollard | Factores con estructura especial | Potencia modular · Algoritmo de Euclides |
| Avanzado | Lucas-Lehmer | Primos de Mersenne | Potencia modular |
| Avanzado | Raíces primitivas | Generadores módulo p | Función φ de Euler · Potencia modular |
| Avanzado | Paso de bebé, paso de gigante | Logaritmo discreto | Potencia modular · Inverso modular |
| Avanzado | Símbolos de Legendre y Jacobi | Saber si a es un cuadrado módulo p | Potencia modular |
| Avanzado | Tonelli-Shanks | Raíces cuadradas módulo p | Símbolos de Legendre y Jacobi |
| Avanzado | Ecuación de Pell | X² − ny² = 1 en enteros | Fracciones continuas |
| Avanzado | Criba cuadrática | La idea detrás de factorizar números muy grandes | Tonelli-Shanks · Núcleo e imagen |

### 3. Criptografía y códigos

Ocultar, comprimir y proteger información.

| Nivel | Algoritmo | Qué resuelve | Se apoya en |
|---|---|---|---|
| Base | ● Cifrado César y Vigenère | Cifrar texto con desplazamientos | — |
| Base | Dígitos de control | Detectar errores en un ISBN o una tarjeta | — |
| Medio | Análisis de frecuencias | Romper César y Vigenère | Cifrado César y Vigenère |
| Medio | Cifrado afín | Cifrar con ax + b módulo m | Cifrado César y Vigenère · Inverso modular |
| Medio | Diffie-Hellman | Acordar una clave en público | Potencia modular |
| Medio | ● RSA | Clave pública y privada | Inverso modular · Potencia modular · Miller-Rabin |
| Medio | Códigos de Huffman | Comprimir según frecuencias | Montículo |
| Medio | Entropía | Cuánta información lleva un mensaje | — |
| Medio | Código de Hamming | Corregir un bit equivocado | Producto de matrices |
| Avanzado | ElGamal | Cifrado basado en el logaritmo discreto | Diffie-Hellman · Inverso modular |
| Avanzado | Curvas elípticas | Sumar puntos de una curva módulo p | Inverso modular · Multiplicación campesina |
| Avanzado | Secreto compartido de Shamir | Repartir un secreto entre varias personas | Interpolación de Lagrange · Inverso modular |
| Avanzado | Compresión LZ77 | Comprimir detectando repeticiones | — |
| Avanzado | Reed-Solomon | Corregir varios errores, como en un código QR | Cuerpos finitos · Interpolación de Lagrange |

### 4. Álgebra lineal exacta

Matrices con fracciones y sin redondeos.

| Nivel | Algoritmo | Qué resuelve | Se apoya en |
|---|---|---|---|
| Base | ● Suma, transpuesta y traza | Las operaciones básicas | — |
| Base | ● Producto de matrices | Multiplicar y componer transformaciones | Vectores · Suma, transpuesta y traza |
| Base | ● Determinante por filas | El determinante según su definición | — |
| Base | ● Determinante por eliminación | El mismo resultado, mucho más rápido | Determinante por filas · Fracciones exactas |
| Base | ● Sistemas lineales | Una solución, ninguna o infinitas | Forma escalonada y rango |
| Base | ● Forma escalonada y rango | Cuántas filas son independientes | Determinante por eliminación |
| Base | ● Potencia de matrices | Aⁿ con pocos productos | Producto de matrices · Potencia rápida |
| Medio | ● Inversa por Gauss-Jordan | Deshacer una transformación | Forma escalonada y rango |
| Medio | Núcleo e imagen | Todas las soluciones de Ax = 0 | Forma escalonada y rango |
| Medio | Descomposición LU | Resolver muchos sistemas con la misma matriz | Sistemas lineales |
| Medio | Regla de Cramer | Comparar una fórmula bonita con un método rápido | Determinante por filas · Sistemas lineales |
| Medio | Eliminación de Bareiss | Determinantes enteros sin fracciones | Determinante por eliminación |
| Medio | Cambio de coordenadas | La misma transformación en otras coordenadas | Inversa por Gauss-Jordan |
| Medio | Strassen | Multiplicar matrices con menos productos | Producto de matrices |
| Medio | Polinomio característico | Faddeev-LeVerrier, sin símbolos | Producto de matrices · Fracciones exactas |
| Medio | Cayley-Hamilton | Comprobar que p(A) = 0 | Polinomio característico · Regla de Horner |
| Avanzado | Autovalores exactos y diagonalización | Escribir A = PDP⁻¹ | Polinomio característico · Raíces racionales · Núcleo e imagen · Inversa por Gauss-Jordan |
| Avanzado | Polinomio mínimo | El menor polinomio que anula a A | Polinomio característico · Núcleo e imagen |
| Avanzado | Forma de Jordan | Cuando no se puede diagonalizar | Autovalores exactos y diagonalización · Polinomio mínimo |
| Avanzado | Forma normal de Smith | Sistemas con soluciones enteras | Euclides extendido · Determinante por eliminación |

### 5. Álgebra lineal numérica

Matrices grandes con decimales: rapidez y estabilidad.

| Nivel | Algoritmo | Qué resuelve | Se apoya en |
|---|---|---|---|
| Medio | ● Pivoteo parcial | Evitar que el redondeo arruine la solución | Sistemas lineales · Punto flotante por dentro · Búsqueda lineal y máximo |
| Medio | Número de condición | Saber cuánto fiarse de un resultado | Pivoteo parcial · Inversa por Gauss-Jordan |
| Medio | Cholesky | La mitad de trabajo en matrices simétricas | Descomposición LU |
| Medio | ● Gram-Schmidt | Fabricar una base ortogonal | Vectores |
| Medio | ● Mínimos cuadrados | La mejor solución cuando no hay ninguna | Sistemas lineales · Producto de matrices |
| Medio | Método de Jacobi | Resolver sistemas a base de repetir | Suma, transpuesta y traza |
| Medio | Gauss-Seidel | Jacobi aprovechando lo recién calculado | Método de Jacobi |
| Medio | ● Potencia iterada | El autovalor dominante | Producto de matrices |
| Avanzado | Matrices dispersas | Guardar y operar solo lo que no es cero | Producto de matrices |
| Avanzado | QR de Householder | Ortogonalizar de forma estable | Gram-Schmidt |
| Avanzado | Iteración inversa | Afinar un autovalor aproximado | Potencia iterada · Descomposición LU |
| Avanzado | Algoritmo QR | Todos los autovalores | QR de Householder · Potencia iterada |
| Avanzado | Valores singulares | La descomposición más útil de todas | Algoritmo QR |
| Avanzado | Gradiente conjugado | Sistemas enormes sin eliminar | Descenso por gradiente · Producto de matrices |
| Avanzado | Componentes principales | Resumir datos en pocas direcciones | Valores singulares · Media, varianza y mediana |

### 6. Polinomios y álgebra abstracta

Calcular con objetos que no son números.

| Nivel | Algoritmo | Qué resuelve | Se apoya en |
|---|---|---|---|
| Base | ● Regla de Horner | Evaluar un polinomio con pocos productos | — |
| Base | ● Suma y producto de polinomios | Operar con coeficientes | — |
| Base | ● División de polinomios | Cociente y resto | Suma y producto de polinomios · Fracciones exactas |
| Medio | Raíces racionales | Encontrar las raíces que son fracciones | Regla de Horner · Divisores y números perfectos |
| Medio | mcd de polinomios | Euclides otra vez, con otros objetos | División de polinomios · Algoritmo de Euclides |
| Medio | Interpolación de Lagrange | El polinomio que pasa por unos puntos | Suma y producto de polinomios |
| Medio | Diferencias divididas de Newton | Añadir un punto sin empezar de nuevo | Interpolación de Lagrange |
| Medio | Fórmulas de grado 2 y 3 | Resolver con radicales y complejos | — |
| Medio | Permutaciones y ciclos | Componer, invertir, orden y signo | — |
| Medio | Tablas de grupos | Comprobar axiomas, subgrupos y órdenes | Permutaciones y ciclos |
| Medio | Polinomios módulo p | Coeficientes en aritmética de restos | División de polinomios · Inverso modular |
| Avanzado | Cuerpos finitos | Dividir en un mundo de pⁿ elementos | Polinomios módulo p · mcd de polinomios |
| Avanzado | Sucesiones de Sturm | Contar raíces reales en un intervalo | División de polinomios |
| Avanzado | Resultante | Saber si dos polinomios comparten raíz | Determinante por eliminación · Suma y producto de polinomios |
| Avanzado | Factorización de Berlekamp | Factorizar polinomios módulo p | Cuerpos finitos · Núcleo e imagen |
| Avanzado | División en varias variables | Dividir por varios polinomios a la vez | División de polinomios |
| Avanzado | Bases de Gröbner | Resolver sistemas polinómicos (Buchberger) | División en varias variables |
| Avanzado | Schreier-Sims | El tamaño de un grupo de permutaciones | Tablas de grupos |

### 7. Ecuaciones y optimización

Encontrar dónde algo vale cero, o dónde es mejor.

| Nivel | Algoritmo | Qué resuelve | Se apoya en |
|---|---|---|---|
| Base | ● Bisección | Una raíz, lenta pero segura | Búsqueda binaria |
| Base | Punto fijo | Resolver x = g(x) repitiendo | — |
| Base | ● Método de Newton | Una raíz, rápida pero caprichosa | Derivada numérica |
| Base | Método de la secante | Newton sin derivada | Método de Newton |
| Medio | Sección áurea | El mínimo de una función | Bisección |
| Medio | Descenso por gradiente | Mínimos en varias variables | Derivada numérica |
| Medio | Newton en varias variables | Sistemas de ecuaciones no lineales | Método de Newton · Sistemas lineales |
| Medio | Durand-Kerner | Todas las raíces de un polinomio a la vez, también las complejas | Regla de Horner |
| Medio | Método simplex | Repartir recursos de la mejor manera | Sistemas lineales |
| Avanzado | Newton para optimizar | Mínimos usando la curvatura | Newton en varias variables · Descenso por gradiente |
| Avanzado | Ramificación y cota | Optimizar con soluciones enteras | Método simplex |
| Avanzado | Recocido simulado | Buenas soluciones cuando la perfecta es inalcanzable | Generador pseudoaleatorio |
| Avanzado | Algoritmos genéticos | Optimizar imitando la evolución | Generador pseudoaleatorio |

### 8. Cálculo y aproximación

Derivar, integrar y aproximar funciones.

| Nivel | Algoritmo | Qué resuelve | Se apoya en |
|---|---|---|---|
| Base | ● Derivada numérica | La pendiente y su error | — |
| Base | ● Punto medio y trapecio | Áreas con piezas simples | Sumas acumuladas |
| Base | ● Regla de Simpson | Áreas con parábolas | Punto medio y trapecio |
| Base | Series de Taylor | Calcular eˣ, sen x o ln x desde cero | Factorial y conteo |
| Medio | ● Derivación simbólica | Derivar fórmulas, no números | Árboles de expresiones |
| Medio | ● Simplificación de expresiones | Dejar presentable el resultado | Derivación simbólica |
| Medio | Derivación automática | Derivadas exactas con números duales | Derivada numérica |
| Medio | Extrapolación de Richardson | Ganar precisión casi gratis | Derivada numérica |
| Medio | Integración de Romberg | Richardson aplicado al trapecio | Punto medio y trapecio · Extrapolación de Richardson |
| Medio | Integración adaptativa | Esforzarse solo donde hace falta | Regla de Simpson |
| Medio | Splines cúbicos | Curvas suaves que pasan por puntos | Sistemas lineales |
| Medio | Nodos de Chebyshev | Interpolar con muchas menos oscilaciones | Interpolación de Lagrange |
| Medio | Curvas de Bézier | Dibujar curvas como en un programa de diseño | — |
| Medio | ● Transformada discreta de Fourier | Qué frecuencias hay en una señal | — |
| Avanzado | ● Transformada rápida (FFT) | Lo mismo, muchísimo más rápido | Transformada discreta de Fourier |
| Avanzado | Convolución rápida | Multiplicar polinomios y filtrar señales | Transformada rápida (FFT) · Suma y producto de polinomios |
| Avanzado | Interpolación de Hermite | Ajustar valores y pendientes | Diferencias divididas de Newton |
| Avanzado | Cuadratura de Gauss | Integrar con muy pocos puntos | Punto medio y trapecio · Método de Newton |
| Avanzado | Ajuste no lineal | Ajustar un modelo a datos (Gauss-Newton) | Mínimos cuadrados · Newton en varias variables |

### 9. Ecuaciones diferenciales y sistemas dinámicos

Cosas que cambian con el tiempo.

| Nivel | Algoritmo | Qué resuelve | Se apoya en |
|---|---|---|---|
| Base | ● Método de Euler | Seguir una pendiente paso a paso | — |
| Base | ● Mapa logístico | Del orden al caos con una sola fórmula | — |
| Base | ● Juego de la vida | Reglas simples, conductas complejas | — |
| Medio | ● Runge-Kutta 4 | Euler, pero en serio | Método de Euler |
| Medio | ● Sistemas de ecuaciones diferenciales | Péndulo, depredador y presa | Runge-Kutta 4 |
| Medio | Retratos de fase | Ver todas las soluciones a la vez | Sistemas de ecuaciones diferenciales |
| Medio | Paso adaptativo | Controlar el error automáticamente | Runge-Kutta 4 |
| Medio | Integración de Verlet | Órbitas que siguen estables mucho tiempo | Método de Euler |
| Medio | ● Diagrama de bifurcación | Dónde empieza el caos | Mapa logístico |
| Medio | ● Mandelbrot y Julia | Qué puntos escapan al infinito | — |
| Medio | Fractal de Newton | A qué raíz llega cada punto | Método de Newton |
| Medio | Sistemas de Lindenmayer | Dibujar plantas y curvas fractales | — |
| Avanzado | Atractor de Lorenz | Sensibilidad a las condiciones iniciales | Sistemas de ecuaciones diferenciales |
| Avanzado | Exponente de Lyapunov | Medir el caos con un número | Mapa logístico |
| Avanzado | Métodos implícitos | Ecuaciones que hacen explotar a Euler | Método de Euler · Método de Newton |
| Avanzado | Método del disparo | Acertar una condición final | Runge-Kutta 4 · Bisección |
| Avanzado | Ecuación del calor | Cómo se enfría una barra | Método de Euler · Suma, transpuesta y traza |
| Avanzado | Ecuación de ondas | Una cuerda que vibra | Ecuación del calor |
| Avanzado | Ecuación de Laplace | El equilibrio en una placa | Gauss-Seidel |

### 10. Combinatoria y recurrencias

Contar sin enumerar, y enumerar cuando hace falta.

| Nivel | Algoritmo | Qué resuelve | Se apoya en |
|---|---|---|---|
| Base | ● Factorial y conteo | Cuántas ordenaciones hay | — |
| Base | ● Triángulo de Pascal | Números combinatorios | — |
| Base | ● Fibonacci | El mismo cálculo, de lentísimo a inmediato | — |
| Base | ● Torres de Hanoi | La recursión en estado puro | — |
| Base | ● Generar permutaciones | Todas las ordenaciones | — |
| Base | ● Generar subconjuntos | Todas las elecciones posibles | — |
| Base | ● Particiones de un entero | De cuántas formas se escribe n como suma | — |
| Medio | Siguiente permutación | Pasar de una ordenación a la próxima | Generar permutaciones |
| Medio | Código de Gray | Recorrer subconjuntos cambiando un elemento | Generar subconjuntos |
| Medio | Números de Catalan | Paréntesis, árboles y caminos | Triángulo de Pascal |
| Medio | Stirling y Bell | Repartir objetos en grupos | Triángulo de Pascal |
| Medio | Inclusión y exclusión | Contar sin repetir; desarreglos | Generar subconjuntos |
| Medio | Problema de Josefo | Quién queda al final | — |
| Medio | Recurrencias lineales | El término n con una matriz | Potencia de matrices · Fibonacci |
| Medio | Cuadrados mágicos | Construirlos y comprobarlos | — |
| Avanzado | Funciones generatrices | Contar multiplicando polinomios | Suma y producto de polinomios · Particiones de un entero |
| Avanzado | Lema de Burnside | Contar collares y simetrías | Permutaciones y ciclos |
| Avanzado | Berlekamp-Massey | Adivinar la recurrencia de una sucesión | Recurrencias lineales · Inverso modular |

### 11. Búsqueda, orden y estrategias

Las técnicas generales que usa todo lo demás.

| Nivel | Algoritmo | Qué resuelve | Se apoya en |
|---|---|---|---|
| Base | ● Búsqueda lineal y máximo | Recorrer una lista recordando lo mejor hasta el momento | — |
| Base | ● Búsqueda binaria | Encontrar descartando la mitad | Raíz cuadrada entera |
| Base | ● Orden por inserción | Ordenar como con cartas en la mano | — |
| Base | Selección y burbuja | Otras dos formas de ordenar, y por qué casi no se usan | Búsqueda lineal y máximo |
| Base | ● Sumas acumuladas | Sumar cualquier tramo de una lista con una resta | — |
| Base | Dos punteros y ventana deslizante | Recorrer una lista desde dos sitios a la vez | — |
| Base | ● Subarreglo máximo | La misma pregunta resuelta de tres maneras, cada vez más rápido | Sumas acumuladas |
| Base | ● Mergesort | Ordenar partiendo y mezclando | Orden por inserción |
| Base | ● Cambio de monedas | Cuando lo evidente no es lo óptimo | — |
| Medio | ● Quicksort y quickselect | Ordenar alrededor de un pivote | Generador pseudoaleatorio |
| Medio | Heapsort | Ordenar con un montículo | Montículo |
| Medio | Orden por conteo y por cifras | Ordenar sin comparar | Cambio de base numérica |
| Medio | Tortuga y liebre | Descubrir que una sucesión se repite, casi sin memoria | — |
| Medio | Subsecuencia creciente | La más larga, con búsqueda binaria | Búsqueda binaria |
| Medio | ● Ocho reinas | Probar, descartar y retroceder | — |
| Medio | Sudoku | Retroceder con buenas pistas | Ocho reinas |
| Medio | Problema de la mochila | Elegir con un límite | Cambio de monedas |
| Medio | ● Subsecuencia común | Comparar dos textos o cadenas de ADN | — |
| Medio | ● Distancia de edición | Cuántos cambios separan dos palabras | Subsecuencia común |
| Medio | Multiplicación encadenada | El mejor orden para multiplicar matrices | Producto de matrices · Problema de la mochila |
| Medio | Selección de intervalos | Cuando lo evidente sí es lo óptimo | Mergesort |
| Medio | Minimax | Jugar perfecto al tres en raya | — |
| Avanzado | Knuth-Morris-Pratt | Buscar en un texto sin retroceder | — |
| Avanzado | Rabin-Karp | Buscar texto con aritmética modular | Potencia modular |
| Avanzado | Cobertura exacta | El algoritmo X de Knuth | Sudoku |

### 12. Estructuras de datos

Cómo se guardan los datos para que un algoritmo sea rápido.

| Nivel | Algoritmo | Qué resuelve | Se apoya en |
|---|---|---|---|
| Base | ● Pila | Lo último que entra es lo primero que sale | — |
| Base | ● Cola | Atender por orden de llegada | — |
| Base | ● Lista enlazada | Piezas sueltas que apuntan a la siguiente | — |
| Base | Lista que crece | Qué hace Python por dentro con cada `append` | — |
| Base | Recorridos de un árbol | Tres órdenes para visitarlo entero | Pila |
| Medio | ● Tabla hash | Cómo funciona un diccionario por dentro | Operaciones con conjuntos |
| Medio | ● Árbol binario de búsqueda | Datos que se mantienen ordenados al añadir y quitar | Búsqueda binaria · Lista enlazada |
| Medio | ● Montículo | Tener siempre a mano el menor | — |
| Medio | Unión y búsqueda | Grupos que se van fusionando | — |
| Medio | Memoria de lo reciente (LRU) | Recordar resultados sin llenar la memoria | Tabla hash · Lista enlazada |
| Medio | Árbol de prefijos | Buscar palabras letra a letra | Recorridos de un árbol |
| Avanzado | Árbol equilibrado (AVL) | Que el árbol no se convierta en una lista | Árbol binario de búsqueda |
| Avanzado | Árbol de Fenwick | Sumas parciales que se actualizan | Cambio de base numérica · Sumas acumuladas |
| Avanzado | Árbol de segmentos | El mínimo o la suma de cualquier tramo | Recorridos de un árbol · Sumas acumuladas |
| Avanzado | Filtro de Bloom | Saber casi seguro si algo está, con poquísima memoria | Tabla hash |
| Avanzado | Lista por saltos | Un orden rápido que se apoya en el azar | Lista enlazada · Generador pseudoaleatorio |
| Avanzado | Árbol k-d | El punto más cercano sin mirarlos todos | Árbol binario de búsqueda · Vectores |

### 13. Grafos y redes

Relaciones entre cosas.

| Nivel | Algoritmo | Qué resuelve | Se apoya en |
|---|---|---|---|
| Base | ● Representar un grafo | Listas, matrices y diccionarios | — |
| Base | ● Recorrido en anchura | El camino con menos pasos | Representar un grafo · Cola |
| Base | ● Recorrido en profundidad | Explorar hasta el fondo | Representar un grafo · Pila |
| Base | ● Componentes conexas | Qué está unido con qué | Recorrido en profundidad |
| Medio | Orden topológico | En qué orden hacer tareas que dependen entre sí | Recorrido en profundidad |
| Medio | Grafos bipartitos | Separar en dos bandos | Recorrido en anchura |
| Medio | ● Dijkstra | El camino más corto | Recorrido en anchura · Montículo |
| Medio | Bellman-Ford | Caminos con pesos negativos | Representar un grafo |
| Medio | Floyd-Warshall | Todas las distancias a la vez | Representar un grafo |
| Medio | Kruskal y Prim | Conectar todo al menor costo | Unión y búsqueda · Montículo |
| Medio | Caminos eulerianos | Dibujar sin levantar el lápiz | Recorrido en profundidad |
| Medio | Coloreo de grafos | Mapas y horarios | Representar un grafo · Ocho reinas |
| Medio | Gale-Shapley | Parejas estables | — |
| Avanzado | Teorema de Kirchhoff | Contar árboles con un determinante | Determinante por eliminación · Representar un grafo |
| Avanzado | Componentes fuertemente conexas | Ciclos en grafos dirigidos (Tarjan) | Recorrido en profundidad |
| Avanzado | Flujo máximo | Cuánto cabe por una red | Recorrido en anchura |
| Avanzado | Emparejamiento bipartito | Asignar tareas a personas | Flujo máximo · Grafos bipartitos |
| Avanzado | Método húngaro | La asignación más barata | Emparejamiento bipartito |
| Avanzado | Problema del viajante | Visitar todo y volver | Representar un grafo · Problema de la mochila |
| Avanzado | A* | Dijkstra con intuición | Dijkstra |
| Avanzado | PageRank | Qué página importa más | Potencia iterada · Representar un grafo |

### 14. Probabilidad, estadística y azar

Simular, estimar y aprender de datos.

| Nivel | Algoritmo | Qué resuelve | Se apoya en |
|---|---|---|---|
| Base | ● Generador pseudoaleatorio | Cómo fabrica azar una computadora | — |
| Base | ● Barajar bien | Fisher-Yates y el error habitual | Generador pseudoaleatorio |
| Base | ● Monte Carlo | Estimar π tirando puntos | Generador pseudoaleatorio |
| Base | ● Media, varianza y mediana | Resumir datos sin perder precisión | Quicksort y quickselect |
| Base | ● Paseos aleatorios | Cuánto se aleja quien camina al azar | Generador pseudoaleatorio |
| Medio | Muestreo por inversa | Generar cualquier distribución | Generador pseudoaleatorio · Sumas acumuladas · Búsqueda binaria |
| Medio | Box-Muller | Generar la campana de Gauss | Generador pseudoaleatorio |
| Medio | Integración por Monte Carlo | Integrar en muchas dimensiones | Monte Carlo |
| Medio | ● Cadenas de Markov | Sistemas que saltan entre estados | Potencia de matrices |
| Medio | Distribución estacionaria | Dónde se estabiliza una cadena | Cadenas de Markov · Potencia iterada |
| Medio | Actualización bayesiana | Cambiar de opinión con datos | — |
| Medio | ● Regresión lineal | La recta que mejor ajusta | Mínimos cuadrados · Media, varianza y mediana |
| Medio | Bootstrap | Cuánto fiarse de una estimación | Media, varianza y mediana · Generador pseudoaleatorio |
| Medio | Simulación de eventos | Una fila de espera | Montículo · Muestreo por inversa |
| Avanzado | Metrópolis | Muestrear lo que no se puede calcular | Cadenas de Markov · Generador pseudoaleatorio |
| Avanzado | Movimiento browniano | El límite de un paseo aleatorio | Paseos aleatorios · Box-Muller |
| Avanzado | K-medias | Agrupar datos parecidos | Media, varianza y mediana · Vectores |
| Avanzado | Regresión logística | Clasificar en dos grupos | Descenso por gradiente · Regresión lineal |
| Avanzado | Red neuronal mínima | Aprender con derivadas y matrices | Descenso por gradiente · Producto de matrices · Derivación automática |

### 15. Geometría

Formas, posiciones y movimientos.

| Nivel | Algoritmo | Qué resuelve | Se apoya en |
|---|---|---|---|
| Base | ● Vectores | Producto escalar, vectorial, ángulos y distancias | — |
| Base | Área de un polígono | La fórmula de los cordones | Vectores |
| Base | Rotar, escalar y reflejar | Mover figuras con matrices | Producto de matrices |
| Medio | Cruce de segmentos | Saber si dos segmentos se cortan | Vectores |
| Medio | Punto en polígono | Dentro o fuera | Cruce de segmentos |
| Medio | Envolvente convexa | La goma elástica alrededor de unos puntos | Cruce de segmentos · Mergesort |
| Medio | Coordenadas homogéneas | Trasladar también con matrices | Rotar, escalar y reflejar |
| Medio | Proyección 3D | Dibujar un cubo que gira | Coordenadas homogéneas |
| Avanzado | Par más cercano | Encontrarlo sin comparar todos | Mergesort · Vectores |
| Avanzado | Triangulación de polígonos | Cortar cualquier forma en triángulos | Punto en polígono |
| Avanzado | Delaunay y Voronoi | Repartir el plano entre puntos | Cruce de segmentos · Determinante por eliminación |

### 16. Lógica, conjuntos y lenguajes

Razonar y calcular con símbolos.

| Nivel | Algoritmo | Qué resuelve | Se apoya en |
|---|---|---|---|
| Base | ● Operaciones con conjuntos | Unión, intersección, producto y partes | — |
| Base | Tablas de verdad | Comprobar si una fórmula siempre es cierta | — |
| Base | ● Relaciones | Reflexiva, simétrica, transitiva; clases | Operaciones con conjuntos |
| Medio | ● Evaluar expresiones | Leer «3 + 4 × 2» como una calculadora | Pila |
| Medio | ● Árboles de expresiones | Una fórmula como estructura | Evaluar expresiones · Árbol binario de búsqueda |
| Medio | Clausura transitiva | Completar una relación (Warshall) | Relaciones |
| Medio | Autómatas finitos | Reconocer patrones en texto | — |
| Medio | Formas normales | Reescribir cualquier fórmula lógica | Tablas de verdad · Árboles de expresiones |
| Avanzado | DPLL | Resolver problemas lógicos (SAT) | Formas normales · Ocho reinas |
| Avanzado | Máquina de Turing | El modelo de todo lo calculable | Autómatas finitos |
| Avanzado | Cálculo lambda | Todo con funciones | Árboles de expresiones |

## Qué queda fuera por ahora

- **Cajas cerradas:** la calculadora puede ofrecerlas con una librería, pero sin abrirlas. Sobre todo, la integración y los límites simbólicos en general, y la simplificación completa de fórmulas.
- **Temas que están en tus libros y no incluí:** GMRES (Sauer); métodos multipaso (Sauer); elementos finitos (Sauer); ecuaciones diferenciales estocásticas (Sauer); fórmulas para contar primos (Mora); index calculus (Kraft y Washington); primalidad AKS (Kraft y Washington); suma de cuadrados (Kraft y Washington); palíndromos (Manacher) (Dürr y Vie); 2-SAT (Dürr y Vie).
- **Clásicos que no ayudan al resto:** los clásicos entran si los usa algún algoritmo matemático o si enseñan una idea que se repite.
- **Programación sin relación con la matemática:** webs, bases de datos, interfaces.

## De dónde sale

Contrasté el temario con los temas principales de los índices de seis libros de tu biblioteca: 117 de 127 están cubiertos. No los leí enteros.

- *Computational Mathematics* (Mitsotakis) y *Numerical Analysis* (Sauer): métodos numéricos.
- *Introducción a la teoría de números, ejemplos y algoritmos* (Mora) y *An Introduction to Number Theory with Cryptography* (Kraft y Washington): números y cifrado.
- *Competitive Programming in Python* (Dürr y Vie): estrategias y grafos.
- *Ideals, Varieties, and Algorithms* (Cox, Little y O'Shea): polinomios en varias variables.

También tomé ideas de *Dive Into Algorithms* (Tuckfield), *Algebra and Geometry with Python* (Kurgalin y Borzunov), *Linear Algebra with Python* (Tsukada y otros), *Math for Programmers* (Orland) y *Classic Computer Science Problems in Python* (Kopec).
