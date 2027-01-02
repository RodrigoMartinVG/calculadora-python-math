# Hoja de ruta: la calculadora

Qué falta para hacer cuentas cada día sin pensar en el código, y por dónde va. Las demás hojas están en la [general](hoja-de-ruta.md).

**Última actualización:** 2 de enero de 2027

**Avance: 10 de 10** · Entera. Queda que la uses con cuentas tuyas. Cómo es cada cosa está en [docs/calculadora.md](docs/calculadora.md)

## Para qué

Para cuando necesitas un resultado ya: invertir una matriz, derivar, saber si un sistema tiene solución. No es para aprender el método, que es cosa de Aprender. Es para **tener el resultado, fiarte de él y ver qué código lo da**.

La regla es la de siempre: nada por encima de Python. Cada cuenta escribe un código que funciona en cualquier otro sitio.

## Cómo será

Una puerta nueva, **Calculadora**, al lado de Aprender, Laboratorio y Consulta. Se piensa en matemáticas, y Python trabaja debajo. La idea viene de [matrixcalc](https://matrixcalc.org/es/), que solo hace álgebra lineal y no enseña el código.

```text
  Fórmulas     ┌─ A ──────┐   Con los dos   ┌─ B ──────┐
  Ecuaciones   │  2   1   │     A × B       │  1   2   │
  Matrices ◀   │  5   3   │     A + B       │  0   1   │
  Números      └──────────┘     A x = B     └──────────┘
  Datos         Inversa                      Inversa
  Probabilidad  Determinante                 Determinante
  Conjuntos     Rango …                      Rango …
  Redes
               ─────────────────────────────────────────
                A⁻¹ =  3  −1     A_inversa = Matrix(A).inv()
                      −5   2     Usar como A · Cómo se hace · Comprobar
```

- **Todas las áreas tienen la misma pantalla:** dos datos siempre a la vista, lo que se hace con cada uno y lo que se hace con los dos. Vale para dos matrices, dos funciones, dos números o dos conjuntos.
- **Se escribe como en papel,** `2x^2 sin x`. Al lado se ve qué ha entendido y cómo queda en Python. Solo vale en esas casillas: lo que se guarda es Python.
- **Cada resultado lleva su código debajo** y se puede volver a usar como dato.
- **Cada cuenta es un bloque normal** de un cuaderno que se llama «Calculadora» y se abre en el laboratorio.
- **Dentro de cada área, delante va lo de cada día.** Lo demás, en «Más».

## Entregas

- [x] **C1. Que todo se encuentre.** «Invertir una matriz», «raíces de un polinomio», «tabla de verdad» o «binomial» no daban nada. Por revisar
  - [x] El buscador entiende las palabras de la calle, los plurales y las formas del verbo
  - [x] Encuentra también lo que hacen los botones del laboratorio, y lleva a donde están
  - [x] Delante va lo que más se parece. «Límite» no lleva a una variante del factorial
  - [x] Si no hay nada, lo dice y propone por dónde seguir
  - [x] Una lista de búsquedas corrientes, cada una con lo que tiene que salir, que se comprueba sola
  - [x] Diez recetas nuevas en Consulta, para lo que se buscaba y no existía: raíces de un polinomio, tabla de verdad, binomial, complejos, límites, integrales, autovalores, tipos y leer un error
  - [x] La lupa, también en el teléfono
- [x] **C2. Que se pueda seguir.** La memoria no ofrecía nada para una fracción, un complejo, un conjunto, una fórmula o una matriz de `sympy` o de `numpy`. Ni siquiera para la inversa que sale de su propio botón. Por revisar
  - [x] Reconoce 26 clases de cosas, y eran 9. Las fórmulas se ven como en un libro, los complejos, en el plano, y las matrices exactas, con sus fracciones
  - [x] Cada una tiene sus operaciones
  - [x] Lo que sale de un botón lleva nombre, y se puede cambiar. «Seguir con…» lo abre
  - [x] Un bloque nuevo cae debajo de aquel del que depende
  - [x] Lo que se trae con `import` va aparte, y no se mezcla con lo tuyo
  - [x] Una prueba pulsa todos los botones, y también los que salen con cada resultado
- [x] **C3. Un autocompletar que ayude.** De 19 cosas corrientes que se escriben en el laboratorio salían bien 5. Ahora, 18: la otra es una letra suelta, donde es mejor callar. Por revisar
  - [x] Conoce las librerías aunque no se hayan ejecutado ni descargado: `from sympy import sol…`, `np.lin…`
  - [x] Sabe qué hay detrás de un punto, también en una cuenta: `(x**2).di…`, `M.inv().de…`
  - [x] Conoce lo que has escrito en otros bloques, y lo que tienen los objetos de tus clases
  - [x] Delante va lo tuyo y lo más corriente, y no lo primero del abecedario. Da igual la mayúscula
  - [x] Dice en español, en una línea, qué hacen 441 nombres corrientes, y qué piden
  - [x] Ofrece también lo que falta por importar, y al elegirlo añade su `import`
  - [x] Los datos de una función por su nombre: `np.linspace(0, 1, nu…` da `num=`
  - [x] Se acepta también con Intro, y los paréntesis se cierran solos
  - [x] Casi cien casos que se comprueban solos, y una lista de nombres que avisa si deja de ser verdad
- [x] **C4. La Calculadora, con Matrices y Fórmulas.** Es la [entrega 43](https://github.com/RodrigoMartinVG/calculadora-python-math/pull/56). Son las dos áreas más distintas: si la pantalla sirve para las dos, sirve para las demás. **Aquí la pruebas tú,** con cuentas de las que haces de verdad
  - [x] Cómo es la pantalla y qué hace cada cosa, en [docs/calculadora.md](docs/calculadora.md)
  - [x] Escribir como en papel, viendo qué se ha entendido
  - [x] Las operaciones con matrices y con fórmulas, cada una con sus cuatro pruebas
  - [x] La pantalla, los resultados y el cuaderno que queda debajo
  - [x] Una puerta en la barra y en la portada, y que el buscador lleve a ella
  - [x] Los botones escriben Python corriente, `sorted(v)` y no `insercion(v)`, también los de la memoria
  - [x] Comprobarla con cuentas corrientes en Chrome, en Safari y en un teléfono simulado
- [x] **C5. Ecuaciones y Números.** De 39 cuentas corrientes salían 25, y la mitad de las que faltaban son de aquí
  - [x] Las palabras cortas: `17 mod 5` y `mcm(4,6)` se leían como letras que se multiplican, sin avisar
  - [x] Ecuaciones: `x^2 - 5x = -6`, desigualdades y varias juntas, con las letras que elijas
  - [x] Números: factores, divisores, primos, otra base, restos, inversos, combinaciones y complejos
  - [x] Lo que `sympy` daba a medias o de más se corrige, y se dice
- [x] **C6. Una línea para todo.** Reconoce si es un número, una ecuación, una tabla… y ofrece lo que se puede hacer. Si hay dudas, pregunta
  - [x] Va arriba, y lo escrito queda en su área para seguir con ello
  - [x] También se puede pedir con palabras: `derivar x^2`, `mcd de 48 y 18`
  - [x] Con `4, 8` o `150 + 20%` pregunta, y no calcula hasta que eliges
  - [x] Sustituye a la casilla de Matrices para escribir `2A + 3B`
- [x] **C7. «Ver todo», «Comprobar» y «Cómo se hace».** Lo que siempre se mira junto, de una vez. La misma cuenta por otro camino. Y el enlace a la ficha donde se construye ese algoritmo
  - [x] Ver todo de una función, de una matriz y de un entero, con una fila por cuenta
  - [x] Comprobar, donde el otro camino diga algo nuevo, con su código a la vista
  - [x] Cómo se hace, en cada resultado que tenga su ficha
  - [x] Cuentas nuevas: dónde existe una función, máximos y mínimos, asíntotas, y cómo es una matriz
  - [x] Los dibujos que se van a infinito dejan de salir aplastados
- [x] **C8. Vectores, dentro de Matrices, y lo que falta en Fórmulas:** funciones a trozos, derivada implícita, productos y ecuaciones diferenciales
  - [x] Vectores: longitud, ángulo, productos escalar y vectorial, proyección y distancia
  - [x] Funciones a trozos, escritas como se dicen: `x^2 si x < 0; x + 1 si no`
  - [x] Ecuaciones diferenciales con sus condiciones, también de segundo orden. Pasan de Fórmulas a Ecuaciones, que es donde se buscan
  - [x] Derivada implícita, y multiplicar muchos términos
- [x] **C9. Datos y probabilidad**
  - [x] Datos: una lista o dos, con lo que siempre se mira de ellas, su recta y sus dibujos
  - [x] Probabilidad: nueve formas de salir al azar, cuánto de probable es cada cosa, y simular
  - [x] La línea entiende listas y preguntas como `P(X <= 3)`
  - [x] Dos columnas de una hoja de cálculo se pegan de una vez, cada una en su sitio
  - [x] Los botones proponen números que digan algo con los datos que hay
- [x] **C10. Conjuntos y Redes**
  - [x] Conjuntos: lo que se hace con uno y con dos, y su dibujo
  - [x] En la misma área, permutaciones y frases lógicas, con su tabla de verdad
  - [x] Redes: caminos, trozos sueltos, colores y árboles, pintados en su dibujo
  - [x] La línea los entiende, y cada resultado se comprueba y lleva a su ficha
  - [x] Un conjunto de parejas se mira como relación: si es un orden o junta cosas iguales
- [x] **Un repaso con más de mil cuentas,** dentro de la [entrega 57](https://github.com/RodrigoMartinVG/calculadora-python-math/pull/70). 36 cosas corregidas: sobre todo, respuestas que afirmaban más de lo que se había comprobado

## Las operaciones

Por lo a menudo que se usan, y no por igual en todas las ramas. Es un reparto a ojo: si tu prueba dice otra cosa, manda tu prueba.

| Área | Cada día | Cada semana | De vez en cuando |
|---|---|---|---|
| **Fórmulas** | Simplificar, sustituir, derivar, integrar, límites, Taylor, sumas, ¿son iguales? | Varias variables, ecuaciones diferenciales | Fracciones simples |
| **Ecuaciones** | Resolver una, resolver varias juntas | Inecuaciones | Despejar una letra |
| **Matrices** | Producto, inversa, determinante, rango, autovalores, núcleo | Polinomio característico, forma escalonada | LU, QR, Jordan |
| **Números** | Factorizar, mcd, restos, inverso modular | Complejos, combinatoria | Teorema chino del resto |
| **Datos** | Media y desviación | Probabilidad, recta de regresión | Tablas, azar |
| **Conjuntos** | | Unión, intersección, subconjuntos | Tablas de verdad, permutaciones |
| **Redes** | | | Camino más corto, trozos sueltos, colorear |

Cuatro reglas para fiarse de ellas:

1. **Los decimales pasan a fracciones** antes de una cuenta exacta, y se ve.
2. **El resultado exacto y su decimal van juntos.** Si el exacto no hay quien lo lea, delante va el decimal.
3. **Lo dudoso se dice en la pantalla:** «hay infinitas soluciones», «por la izquierda es −∞».
4. **Se ve qué se ha entendido** antes de calcular. `sympy` lee `sen x` como e·n·s·x, y no avisa.

Cada operación trae cuatro pruebas: un caso corriente, uno sin solución, uno con decimales y uno grande.

## Sin fecha

- El resto de operaciones. Solo si echas alguna en falta.
- Un problema en la etapa 9 para escribir tu propia `Matriz`, que entienda `A * B`.

## Cambios de plan

| Fecha | Cambio | Motivo |
|---|---|---|
| 2 ene 2027 | Las permutaciones y la lógica van en Conjuntos, eligiendo qué es cada dato | Son pocas cuentas cada una. Dos áreas más harían diez, y costaría saber a cuál ir |
| 1 ene 2027 | Las ecuaciones diferenciales van en Ecuaciones, con sus condiciones, y no con un botón en Fórmulas | Se buscan escribiendo `y'' + y = 0`. Y sin decir de dónde sale no se pueden dibujar |
| 1 ene 2027 | Lo que quedaba pasa de tres entregas a seis, de la C5 a la C10 | Lo pediste. Al hacerle 39 cuentas corrientes, 14 no salían, y casi siempre porque no eran ni una matriz ni una fórmula |
| 1 ene 2027 | La línea también entiende el nombre de la operación, y Matrices pierde su casilla | Al escribir «lo que quieras calcular», lo natural es poner «derivar». Y dos casillas para `2A + 3B` eran una de más |
| 1 ene 2027 | Una línea para todo va antes que las demás áreas | Con cuatro ya cuesta saber a cuál ir |
| 1 ene 2027 | «Ver todo», «Comprobar» y «Cómo se hace» van en la C7, antes de Datos, Conjuntos y Redes | Sirven en todas las áreas. Es mejor hacerlas antes de tener siete |
| 1 ene 2027 | La calculadora pasa a ser una pantalla propia, con dos datos a la vista y sus operaciones al lado | Lo pediste. Mejorar el cuaderno seguía obligando a pensar en código |
| 1 ene 2027 | Las operaciones van por lo a menudo que se usan, y no dos de cada rama | Lo pediste. Con el reparto por igual, colorear una red pesaba lo mismo que un límite, y faltaban Taylor y el núcleo |
| 1 ene 2027 | El autocompletar va primero | Falla en lo corriente, y el laboratorio lo sigue necesitando |
| 1 ene 2027 | Tu prueba se hace con la C4, y no aparte | Así pruebas lo que vas a usar, y a tiempo de cambiarlo |
| 1 ene 2027 | Lo que puede engañar va en un comentario del código, y no aparte | El comentario va con el código a donde se lleve, y la web no tiene que explicar nada por su cuenta |
| 1 ene 2027 | La calculadora tiene su propia hoja | Para ver su avance sin buscarlo entre las fichas |
| 1 ene 2027 | Tu prueba de veinte minutos pasa de la primera a la quinta | Al probar 23 búsquedas y 11 clases de objeto ya se ha visto qué falla. No hace falta que lo encuentres tú |
