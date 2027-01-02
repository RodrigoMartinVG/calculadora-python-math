# La calculadora

Para tener un resultado sin pensar en el código: se escribe como en papel, se pulsa lo que se quiere y sale la respuesta con el Python que la da. Debajo trabajan el Python y los cuadernos del [laboratorio](laboratorio.md). En qué orden se hace, en [la hoja de ruta](../hoja-de-ruta-calculadora.md).

## La pantalla

La misma en todas las áreas, para aprenderla una vez.

| Zona | Pregunta | Qué hay |
|---|---|---|
| **La línea** | ¿Qué quiero calcular? | Una casilla para todo. Dice qué ha entendido y ofrece lo que se puede hacer |
| **Las áreas** | ¿Con qué trabajo? | Fórmulas, Ecuaciones, Matrices, Números, Datos, Probabilidad, Conjuntos y Redes |
| **Los datos** | ¿Qué tengo? | Dos, siempre a la vista: `f` y `g`, dos ecuaciones, `A` y `B`, dos números, dos listas de datos, dos variables al azar, dos conjuntos o dos redes. Cada uno en su pieza, con lo que se hace con él debajo |
| **En medio** | ¿Qué hago con los dos? | Las cuentas que usan ambos, y cambiarlos de sitio |
| **Debajo** | ¿Cuánto da? | Los resultados, el último arriba |

- **Un solo botón azul.** Con algo escrito en la línea, es lo primero que ella ofrece. Con la línea vacía está al lado del primer dato, y hace lo mismo que Intro en su casilla: Resolver una ecuación, Calcular un número, y Simplificar una fórmula o calcularla si no tiene letras.
- **El número que hace falta va en el propio botón:** «Potencia 2», «Integrar de 0 a 1». Así se ve qué va a pasar antes de pulsar. Si depende de los datos, propone uno que diga algo: con una normal de media 170, «Como mucho 178».
- **Lo que no se puede se ve apagado, y dice por qué:** «A × B no se puede: A tiene 3 columnas y B, 2 filas».
- **Delante, lo de cada día.** El resto, en «Más».
- **Empieza con un ejemplo puesto,** para que el primer botón ya dé algo. Después recuerda lo último que hubo.

## Una línea para todo

Es el camino corto: se escribe, se ve qué se ha entendido y se pulsa. Lo escrito queda en su área, para seguir con ello. La lee `src/lib/calculadora/linea.ts`, al momento y sin Python.

| Se escribe | Se entiende | Se ofrece |
|---|---|---|
| `360` | Un número entero | Ver todo, factores, divisores, ¿es primo?, en base 2 |
| `3/4 + 1/6`, `2^100 =` | Un número | Calcular, decimales |
| `x^2 sin x`, `f(x) = x^2` | Una función | Ver todo, simplificar, derivar, integrar, dónde vale cero, dibujar |
| `x^2 - 5x = -6`, `x^2 < 4` | Una ecuación o una desigualdad | Resolver, dibujar, probar |
| `2x + y = 3; x - y = 1` | Dos ecuaciones a la vez | Resolver, dibujar |
| `2 1; 5 3`, o una tabla pegada | Una matriz. Las filas van con `;` | Ver todo, inversa, determinante, autovalores… |
| `48; 18`, `x^2; 2x` | Dos números, o dos funciones | Lo que se hace con los dos |
| `(3, 4)`, `(1, 0) y (1, 1)` | Un vector, o dos | Su longitud, o el ángulo, el producto escalar y el vectorial |
| `y'' + y = 0; y(0) = 1` | Una ecuación diferencial, con sus condiciones | Resolver, dibujar |
| `4; 8; 6`, `media de 4, 8 y 6` | Una lista de datos, y también un vector | Ver todo, media, desviación, ordenar, dibujar |
| `Binomial(10, 1/2)`, `P(X <= 3) con Poisson(2)` | Algo que sale al azar | Ver todo, cuánto de probable es, simular |
| `2A + 3B` | Una cuenta con las matrices que hay en la pantalla | Calcular |
| `(1 2; 3 4) × (0 1; 1 0)`, `[[1, 2], [3, 4]]^2` | Una cuenta con matrices escritas ahí mismo. Pasan a A y a B | La cuenta |
| `3 por 4`, `2 elevado a 10`, `5 sobre 2` | Una cuenta dicha con palabras | Calcular |
| `x ≡ 2 mod 3; x ≡ 3 mod 5` | Dos congruencias | El resto chino |
| `derivar x^2`, `mcd de 48 y 18`, `integral de x^2 de 0 a 1` | Lo que se quiere y con qué | Eso, lo primero |

- **Intro hace lo primero que se ofrece,** que va en azul. Si no se ha dicho qué se quiere de una función, una matriz o un entero, es «Ver todo».
- **Si puede ser dos cosas, se ve.** `y = x^2` es una función, y también una ecuación. Sale la más corriente elegida, y la otra al lado.
- **Si hay dudas de verdad, pregunta.** `4, 8` son dos números o un 4,8 con un espacio de más, `1,2; 3,4` son decimales o una matriz, `(1,2)` es un punto o un decimal, `12 x 5` lleva un × o la letra x, `1.500` son mil quinientos o uno y medio, y `150 + 20%` no dice de qué es el 20 %. Hasta que se elige no se calcula nada.
- **Lo que había en el área se puede recuperar.** Si lo escribiste tú, sale un aviso con «Deshacer».
- **Una palabra que no entiende no se convierte en letras.** `x^2 en` no es x² · e · n: lo dice. Y si sabe lo que se pide, pero no se hace con eso, también lo dice.
- **Se puede decir qué letra se busca:** «despejar r en V = 4/3 π r^3», «resolver 2x + 3y = 6 para y».
- **Un punto detrás de una función es un sitio.** «Derivada de x^2 en 3» es la pendiente en 3, y no derivar tres veces.
- **Vacía, enseña varios ejemplos** que se pueden pulsar.
- **No entiende frases.** Entiende el nombre de una operación, delante o detrás de lo que se calcula. Para buscar cómo se hace algo está el buscador.

## Cómo se escribe

Como en papel, y solo aquí: lo que queda en el cuaderno es Python. Lee el texto `src/lib/calculadora/papel.ts`, en la web y al momento, sin esperar a Python.

| Se escribe | Se entiende | Queda |
|---|---|---|
| `2x^2 sin x`, `2x² sen x` | 2x² · sin(x) | `2*x**2*sin(x)` |
| `1/2 x`, `1/2x` | (1/2) · x. Se lee de izquierda a derecha | `Rational(1, 2)*x` |
| `0,1` o `0.1` | La décima justa | `Rational("0.1")` |
| `e^-x`, `π/2`, `√2`, `∞` | El número e, π, la raíz, el infinito | `exp(-x)`, `pi/2`, `sqrt(2)`, `oo` |
| `sen 30°` | Treinta grados, en radianes. Sin °, los ángulos son radianes | `sin(30*pi/180)` |
| `ln x`, `log x` | El logaritmo natural, los dos. En otra base, `log_2 x`, `log3(x)` | `log(x)`, `log(x, 2)` |
| `sin^2 x`, `sin^-1 x`, `arc sen x` | (sin x)², arcsin x. Una función vale también en mayúsculas: `Cos(0)`, `SEN 30°` | `sin(x)**2`, `asin(x)` |
| <code>&#124;x&#124;</code>, `n!`, `x_1`, `λ` | El valor absoluto, el factorial, una letra con su número, una letra griega | `Abs(x)`, `factorial(n)`, `x_1`, `λ` |
| `i`, `e` | La unidad imaginaria y el número e, en minúscula. En mayúscula son letras: `E = m c^2`, `I = V/R` | `I`, `E` |
| `2A + 3B`, `A^-1 B`, `A^T`, `det(A)`, `A - 2I` | En la línea para todo, con las matrices que hay en la pantalla. `I` es la identidad | `2*A + 3*B`, `A**-1*B`, `A.T`, `A.det()`, `A - 2*eye(2)` |
| `x^2 si x < 0; x + 1 si no` | Una función a trozos. Vale también `si 0 < x < 1`, `si x != 0` y «en otro caso» | `Piecewise((x**2, x < 0), (x + 1, True))` |
| `17 mod 5`, `mcd(48, 18)`, `mcm(4, 6)` | El resto, el máximo común divisor, el mínimo común múltiplo | `Mod(17, 5)`, `gcd(48, 18)`, `lcm(4, 6)` |
| `2^-1 mod 7`, `1/3 mod 7` | El inverso, contando con restos | `pow(2, -1, 7)` |
| `C(10, 3)`, `10C3`, `V(10, 3)` | De cuántas formas se eligen 3 de 10, sin orden y con orden | `binomial(10, 3)`, `ff(10, 3)` |
| `½`, `⌊x⌋`, `12 : 4` | Lo que sale al copiar de un PDF | `Rational(1, 2)`, `floor(x)`, `Rational(12, 4)` |
| `20% de 150`, `0b1011`, `0xff` | El tanto por ciento. Un número escrito en base 2 o en base 16 | `Rational(20, 100)*150`, `11`, `255` |
| `x^2 = 4`, `x <= 3`, `1 < x < 3` | En Ecuaciones | `Eq(x**2, 4)`, `x <= 3`, `[S(1) < x, x < 3]` |
| `2x + y = 3; x - y = 1` | Varias que se tienen que cumplir a la vez | `[Eq(2*x + y, 3), Eq(x - y, 1)]` |
| `y' = y`, `dy/dx = y`, `y'' + y = 0` | En Ecuaciones, una diferencial. La `y` es la función que se busca | `Eq(y.diff(x, 2) + y, 0)`, con `y = Function("y")(x)` |
| `4; 8; 6`, `4 8 6`, `1,5; 2,5` | En Datos, una lista. Se puede pegar una columna de una hoja de cálculo. Si son dos, van a `x` y a `y` | `[4, 8, 6]` |
| `Normal(170, 8)`, `X ~ Binomial(10, 1/2)`, `1: 0,2; 2: 0,5; 3: 0,3` | En Probabilidad, cómo sale algo al azar. Lo último es una tabla: cada valor y su probabilidad | `NormalDist(170, 8)`, o una función `P(k)` |
| `{1, 2, 3}`, `{a, b}`, `{1, 2, ..., 10}` | En Conjuntos, un conjunto. Van números, palabras o parejas | `{1, 2, 3}`, `{"a", "b"}`, `set(range(1, 11))` |
| `(1 3 2)(4 5)`, `[3, 1, 2]` | En Conjuntos, una permutación: por sus ciclos, o a dónde va cada uno | `{1: 3, 2: 1, 3: 2, 4: 5, 5: 4}` |
| `p y q -> r`, `no (p o q)`, `p ∧ ¬q` | En Conjuntos, una frase lógica | `not (p and q) or r` |
| `a-b, b-c, c-a`, `a-b: 3`, `a->b` | En Redes, las líneas de una red. Pueden llevar un número, o una flecha | `nx.Graph([("a", "b"), …])` |
| `y(0) = 1; y'(0) = 0` | Detrás de una diferencial, de dónde sale | `{y.subs(x, 0): 1, y.diff(x).subs(x, 0): 0}` |

- **Se ve qué se ha entendido** mientras se escribe: la fórmula como en un libro y, al lado, cómo queda en Python. `sympy` lee `sen x` como e·n·s·x y no avisa.
- **Detrás de una función sin paréntesis, entra lo que va pegado:** `sin 2x` es sin(2x), y `sin x cos x`, sin(x) · cos(x).
- **Una palabra que no se conoce no se parte en letras.** Se dice cuál es, y cómo escribirla si eran letras que se multiplican. Las cortas que quieren decir algo, como `lim` o `det`, dicen dónde se hace eso.
- **Lo que se podría entender mal no se adivina.** `1.000.000`, `3 1/2`, `f(2)`, `17 % 5` y `150 + 20%` no valen, y se dice qué escribir.
- **También vale Python:** `x**2`, `2*x`, `sqrt(x)`.
- **En una casilla de una matriz vale lo mismo que en una fórmula:** `1/2`, `√2`, `a + 1`. Se puede pegar una tabla de una hoja de cálculo.
- **Las letras son números reales.** Es lo corriente, y sin decirlo √(x²) no sale |x| ni se sabe derivar |x|.

## Los resultados

Cada uno es una frase de matemáticas entera: lo que se pidió, con sus datos, y lo que da. Así se entiende aunque después `A` cambie.

```text
Inversa de A                                         ⧉  •••  ✕
  ⎡2 1⎤⁻¹   ⎡ 3 −1⎤
  ⎣5 3⎦   = ⎣−5  2⎦
  A.inv()
  Usar como A · Usar como B · Abrir en el cuaderno
```

1. **El exacto y su decimal van juntos.** Si el exacto no hay quien lo lea, delante va el decimal.
2. **Lo dudoso se dice:** «hay infinitas soluciones», «por la izquierda es −∞ y por la derecha, ∞».
3. **Lo que se pierde al simplificar se dice.** (x² − 1)/(x − 1) da x + 1, pero en x = 1 la primera no tiene valor.
4. **No se dice más de lo que se sabe.** Si solo se ha buscado entre −100 y 100, no es «no tiene solución», sino «no se ha encontrado ninguna». Una probabilidad de 10⁻²² es «casi nunca», y no «nunca».
5. **Que no haya resultado también es un resultado.** «No tiene inversa: su determinante es 0». Si `sympy` no encuentra una integral, se dice que puede existir, y va su valor con decimales.
6. **Debajo va el Python que lo calcula.** La línea que importa, a la vista. El código entero se abre.
7. **Se puede usar como dato,** copiar en LaTeX o en Python, quitar y abrir en el laboratorio. Si donde va había algo tuyo, sale el mismo aviso con «Deshacer».
8. **Mientras calcula se ve cuánto lleva,** y se puede detener.
9. **La página no se mueve si ya se ve el resultado.** Así se pulsa otro botón sin buscarlo. Si no se ve, se lleva hasta él.

### Ver todo

Lo que siempre se mira junto, de una vez. Sale en un solo resultado, con una fila por cuenta, y cada fila aparece en cuanto se sabe.

| De | Filas |
|---|---|
| **Una función** con una letra | Simplificada, si cambia. Dónde existe, dónde vale cero, dónde sube y baja, máximos y mínimos, asíntotas, y el dibujo con esos puntos marcados |
| **Una matriz** | Cómo es (simétrica, diagonal, ortogonal…), rango, determinante, inversa y autovalores. Si no es cuadrada, el núcleo en lugar de los tres últimos |
| **Un entero** | Si es primo, sus factores, sus divisores y cómo se escribe en base 2 |
| **Unos datos** | Cuántos son, media, mediana, moda, desviación, cuartiles y su dibujo |
| **Una variable al azar** | Su media, su varianza y su dibujo |

- **Cada fila es una operación que también está suelta,** en su área. Lo que dice una y otra es lo mismo.
- **Debajo queda un solo bloque,** con todo seguido: se lee de arriba abajo como un programa. Lo que no se pudo calcular no está en él.
- **Las ecuaciones no lo tienen:** «Resolver» ya dice todo lo que se busca.
- **Si algo tarda mucho, se detiene** y se queda lo que ya había salido.

### Comprobar

Rehace la cuenta por otro camino y dice si coincide. Se ve con qué código: comprobar es parte de programar.

- **Lo que se puede deshacer, se deshace:** se multiplica por la inversa, se deriva la integral, se multiplican los factores, se pone cada solución en su ecuación.
- **Lo que no, se mide con decimales:** la derivada, con la pendiente entre dos puntos muy juntos; el límite, acercándose; la suma infinita, con los primeros 1000; una probabilidad, tirando 100 000 veces al azar.
- **Solo donde dice algo nuevo.** Si el otro camino es el mismo, no hay botón.
- **No deja bloque en el cuaderno.** Su código se ve y se copia.

### Cómo se hace

El enlace a la ficha donde se construye ese algoritmo. Solo si la ficha trata de eso: si no hay ninguna, no hay enlace.

Y al revés: el paso «En la práctica» de esa ficha acaba con sus cuentas de la Calculadora, para hacerlas sin escribir código.

### El cuaderno que queda debajo

- **Cada cuenta es un bloque normal** de un cuaderno que se llama «Calculadora». Se crea con la primera cuenta, y se puede cambiar de nombre.
- **Una cuenta que falla no deja bloque:** «Ejecutar todo» se pararía en ella. Su código se ve igual en el resultado.
- **Cada bloque se basta solo:** lleva sus datos, y copiado en otro sitio funciona. Encima lleva un comentario que dice qué calcula.
- **Quitar una cuenta quita su bloque,** si no lo has cambiado. Si lo has cambiado, ya es tuyo.
- **Se guardan las últimas 50.** Un cuaderno que crece solo acaba por no poder abrirse. Lo que quieras conservar se cambia o se copia a otro.
- **Lo que dio cada una se guarda,** menos las gráficas. Al volver otro día está ahí, sin esperar a Python.

## Las operaciones

Cada una está en `src/lib/calculadora/`, y la comprueba `npm run calculadora` con el Python de la web: un caso corriente, uno sin solución, uno con decimales y uno grande.

### Matrices

Con `sympy`, que da la cuenta exacta.

| | A la vista | En «Más» |
|---|---|---|
| **Con una** | Ver todo, inversa, determinante, rango, autovalores, núcleo, trasponer, potencia | Cómo es, forma escalonada, polinomio característico, diagonalizar, traza, imagen, LU, QR, Jordan |
| **Con las dos** | A × B, B × A, A + B, A − B, resolver A x = B | |
| **Con un vector** | Ver todo, longitud, con longitud 1, rango, núcleo, trasponer | |
| **Con dos vectores** | Producto escalar, producto vectorial, ángulo, proyectar A sobre B, distancia, dibujarlos | |

- **Los autovalores van con sus vectores.** Antes de calcularlos se mira si se pueden escribir con raíces cuadradas. Si no, se calculan con `numpy` y se dice de qué polinomio son raíces: la forma exacta ocupa varias líneas que nadie lee, y a veces `sympy` no acaba nunca. Diagonalizar hace lo mismo.
- **A x = B vale con cualquier forma,** también con varias columnas en `B`. Dice si hay una solución, infinitas o ninguna. Las infinitas se escriben con letras, y se dice cuáles son libres.
- **Un vector es una matriz de una sola fila o columna.** Con él salen sus botones, y se van los que piden una cuadrada. No hace falta otra área.

### Fórmulas

| | A la vista | En «Más» |
|---|---|---|
| **Con una** | Calcular o simplificar, ver todo, desarrollar, factorizar, derivar, integrar, integrar entre dos números, límite, Taylor, sumar, su valor en un punto, dónde vale cero, máximos y mínimos, dibujar | Dónde existe, asíntotas, derivar varias veces, la tangente en un punto, multiplicar muchos términos, fracciones simples, gradiente y hessiana |
| **Con las dos** | f + g, f − g, f · g, f / g, f(g(x)), ¿son iguales?, dibujarlas juntas | |

- **Una función a trozos es como otra cualquiera:** se deriva, se integra, se dibuja. Al derivarla se avisa de que justo donde cambia de trozo puede no haber derivada. El límite mira el trozo que toca por cada lado: `sympy`, con todos a la vez, se equivoca. En el dibujo, un salto se ve como un salto.
- **La tangente da la pendiente y la recta.** Con `|x|` o una función a trozos se mira por los dos lados, y si no coinciden se dice que ahí no hay. `sympy`, derivando, contesta 0 en el pico de `|x|`.
- **Una cuenta sin letras también es una fórmula:** `3/4 + 1/6` e Intro.
- **El límite se hace por los dos lados,** y solo hay uno si coinciden.
- **Con varias letras se elige respecto de cuál.** De entrada, la `x`.
- **Los máximos y mínimos salen de dónde sube y dónde baja.** Entre dos puntos en los que la derivada vale 0, o no existe, no cambia: basta con mirar en uno de en medio. Con senos y cosenos se mira una vuelta. Si no se sabe despejar, se buscan con decimales entre −100 y 100, y se dice. Con senos, entre −10 y 10.
- **Donde es llana se dice,** y no se inventa un máximo: `max(x, 0)` lo es hasta el 0, y `|x − 2| + |x|` vale lo mismo en todo [0, 2].
- **Un límite que va y viene,** como el de (−1)ⁿ, se mira en los pares y en los impares por separado.
- **Al dibujar, lo que se va a infinito no aplasta lo demás.** Se corta por donde pasa casi siempre la curva.
- **Dónde vale cero un polinomio** se busca con `real_roots`, que da todas las reales y cuántas veces. Lo demás, con `solveset`.

### Ecuaciones

Cada casilla lleva una ecuación, una desigualdad o varias cosas que se tienen que cumplir a la vez, separadas por `;`.

| | A la vista | En «Más» |
|---|---|---|
| **Con una** | Resolver, dibujar, probar con un número | También con complejos, buscar cerca de un número, derivada implícita |
| **Con las dos** | Resolverlas juntas, dibujarlas juntas | |

- **Se elige qué se busca.** Con varias letras salen todas encima, y se pulsa la que hay que despejar. De entrada, la `x`, y con dos ecuaciones, `x` e `y`.
- **Una solución que no vale no se enseña.** Al quitar un logaritmo o una raíz, `sympy` puede colar alguna. Se prueban todas.
- **Una desigualdad da un intervalo,** con sus extremos también en decimales.
- **Con senos y cosenos se dice si se repite.** `sympy` da solo la primera vuelta, y no avisa.
- **Si no se sabe despejar,** se busca con decimales y se dice entre qué números: de −100 a 100, o de −10 a 10 con senos y cosenos.
- **Un factorial se prueba con números naturales,** de 0 a 100: `n! = 120`.
- **Al despejar con letras, las soluciones que llevan i van aparte.** De V = 4/3 π r³ sale una sola r, y se dice que hay otras dos.
- **Con dos letras se dibuja la curva,** o la región si es una desigualdad. Con `matplotlib`, y no con `sympy`, que las deja casi sin verse o pinta líneas que no son.
- **Sin letras, se dice si es verdad:** `π < 22/7`.
- **Una ecuación con derivadas se resuelve igual,** con «Resolver». Sin condiciones salen todas, con C₁ y C₂. Con ellas, una sola, que ya se puede dibujar. Si `sympy` no sabe, se dice que con decimales sí se puede, y dónde.
- **La derivada implícita no despeja la `y`:** da la pendiente de la curva en cualquiera de sus puntos.

### Números

Enteros, fracciones, raíces y complejos. Con letras, es una fórmula.

| | A la vista | En «Más» |
|---|---|---|
| **Con uno** | Calcular, ver todo, factores, divisores, ¿es primo?, en otra base, con más decimales, como complejo | Fracción continua, raíces, φ de Euler, primos hasta él |
| **Con los dos** | mcd y mcm, cociente y resto, inverso de `a` módulo `b`, potencia módulo `b`, elegir `b` de `a`, ¿cuál es mayor? | Bézout, resto chino |

- **Lo que pide un entero lo dice antes de pulsar.** «Hace falta un entero, y a no lo es».
- **Elegir `b` de `a` da las cuatro cuentas,** según importe el orden y se pueda repetir. Es donde más se duda.
- **Una potencia con módulo nunca se calcula entera.** `3^200 mod 13` usa `pow(3, 200, 13)`.
- **Un número larguísimo se cuenta:** `3000!` da sus primeras cifras y cuántas tiene, 9131. Python no escribe enteros de más de 4300.

### Datos

Dos listas de números, `x` e `y`. Con `statistics`, que viene con Python.

| | A la vista | En «Más» |
|---|---|---|
| **Con una** | Ver todo, media, mediana, desviación, cuartiles, ordenar, dibujar | Moda, suma, varianza, percentil, cuántas veces sale cada uno, tipificar, sumas acumuladas, diagrama de caja |
| **Con las dos** | Ajustar una recta, correlación, predecir, dibujarlas con su recta, compararlas | Covarianza |

- **La desviación da las dos,** la de una muestra y la de todos, y dice cuándo es cada una. Es donde más se duda.
- **Los cuartiles son los de las hojas de cálculo.** Hay varias formas de calcularlos, y se dice cuál es.
- **Con pocos datos, el dibujo es un punto por cada uno.** Con más de 30, un histograma.
- **Predecir fuera de los datos se avisa:** es adivinar.
- **La recta se usa como una fórmula más:** «y como f» la lleva a Fórmulas.
- **Los decimales se quedan como decimales.** Unos datos se miden, y su fracción no diría nada.

### Probabilidad

Dos variables al azar, `X` e `Y`. Se escribe cómo es cada una, o se elige de una lista.

| Cómo | Qué es |
|---|---|
| `Binomial(10, 1/2)` | Cuántas veces sale algo en 10 intentos |
| `Dado(6)` | Un dado: todos sus números salen igual |
| `Poisson(3)` | Cuántas veces pasa algo que de media pasa 3 |
| `Geométrica(1/6)` | Cuántos intentos hasta que sale |
| `Hipergeométrica(50, 5, 10)` | Cuántos hay de los 5 buenos, al sacar 10 de 50 sin devolverlos |
| `1: 0,2; 2: 0,5; 3: 0,3` | Una tabla: cada valor con su probabilidad |
| `Normal(170, 8)` | La campana: media 170 y desviación 8 |
| `Uniforme(0, 1)` | Cualquier número entre 0 y 1, todos por igual |
| `Exponencial(2)` | Cuánto se espera, si pasa 2 veces por unidad de tiempo |

| | A la vista | En «Más» |
|---|---|---|
| **Con una** | Ver todo, justo `k`, como mucho `k`, al menos `k`, entre `a` y `b`, percentil, simular | Media, varianza, tabla |
| **Con las dos** | Dibujarlas, `X + Y`, ¿cuál sale mayor? | |

- **Cada probabilidad se dibuja,** con lo que cuenta pintado, y se dice en veces: «unas 17 de cada 100».
- **Lo que se ve es un programa corto,** con una función `P(k)` que dice cuánto de probable es cada valor. Por qué no se usa `sympy.stats`, en [decisiones.md](decisiones.md).
- **Lo exacto sale exacto:** `P(X ≤ 3)` de una binomial es 11/64. La normal solo se sabe con decimales.
- **Simular da algo distinto cada vez,** y al lado va lo que tenía que salir.
- **La suma de dos sale exacta si se pueden contar sus valores,** o si son dos normales. Si no, se tira 100 000 veces y se dice.
- **En las continuas, justo un número tiene probabilidad 0.** El botón lo dice, y pide un tramo.

### Conjuntos

Dos cosas, `A` y `B`. Cada una es un conjunto, una permutación o una frase lógica, y salen los botones de lo que sea. Van juntas porque son lo mismo de cerca: cosas que se cuentan y se combinan, sin aproximar nada.

| | Con una | Con las dos |
|---|---|---|
| **Conjunto** | Ver todo, subconjuntos, los de `k`, ordenarlo, partirlo, ¿está dentro?, y si son parejas, como relación | Unión, intersección, diferencia, lo que no comparten, producto, compararlos, dibujarlos |
| **Permutación** | Ver todo, ciclos, inversa, orden, signo, potencia | Componer, ¿da igual el orden? |
| **Frase lógica** | Tabla de verdad, simplificar, negar, en yes de oes, en oes de yes | ¿Dicen lo mismo?, ¿de A sale B?, las dos en una tabla |

- **Con los conjuntos de Python,** y `itertools` para contar. Solo hace falta `sympy` para simplificar una frase.
- **Las letras sueltas son cosas, y no números:** en `{a, e, i}` la `e` no vale 2,718.
- **Dos ciclos seguidos se aplican de derecha a izquierda,** y `A ∘ B` es primero B. Se dice en el resultado, porque hay libros que lo hacen al revés.
- **Un conjunto se escribe cosa a cosa.** `{1 2 3}`, sin comas, y `{x : x > 2}`, con una condición, no valen, y se dice por qué.
- **Una lista que no cabe no se hace:** se dice cuántos serían. Los subconjuntos de 20 cosas son más de un millón.

### Redes

Dos redes, `G` y `H`. Se escriben sus líneas: `a-b, b-c`. Con `networkx`.

| | A la vista | En «Más» |
|---|---|---|
| **Con una** | Ver todo, dibujar, camino más corto de `a` a `b`, distancias desde `a`, trozos sueltos, colorear | Cuántas líneas tiene cada punto, vueltas, unirlo todo con lo mínimo, recorrer en anchura o en profundidad, pasar una vez por cada línea, qué la parte en dos, poner en orden, grupos de ida y vuelta, matriz |
| **Con las dos** | ¿Son la misma?, juntarlas, en qué se diferencian, dibujarlas | |

- **Se dice «puntos» y «líneas»,** como en Aprender. En la búsqueda valen también vértices, nodos y aristas.
- **Un punto sin líneas es un punto más,** pero no impide pasar una vez por cada línea.
- **El resultado se ve en la red:** el camino va pintado, y los colores son los que salen.
- **El dibujo es siempre el mismo para la misma red.** `networkx` coloca los puntos al azar, y se le da una semilla.
- **Colorear con lo mínimo puede no acabar.** Se da una buena forma, y se dice si se sabe que con menos no se puede.

## Lo que se deja fuera

- **Una notación propia que se guarde.** Solo vale en estas casillas, y lo que se guarda es Python.
- **Recalcular solo.** Un resultado es de los datos que tenía al pulsar. Para otros, se pulsa otra vez.
- **Explicar el método paso a paso.** Es cosa de Aprender: «Cómo se hace» lleva a la ficha.
