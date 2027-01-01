# Hoja de ruta: la calculadora

Qué falta para usar el laboratorio cada día, y por dónde va. Las demás hojas están en la [general](hoja-de-ruta.md).

**Última actualización:** 1 de enero de 2027

**Avance: 2 de 7** · Ahora, la C3

## Para qué

Para cuando necesitas un resultado ya: invertir una matriz, sacar unas raíces, saber si un sistema tiene solución. No es para aprender el método, que es cosa de Aprender. Es para **tener el resultado, fiarte de él y ver qué código lo da**.

La regla es la de siempre: nada por encima de Python. Cada botón escribe un código que funciona en cualquier otro sitio.

## Cómo se usa

Todo sigue el mismo camino, se entre por donde se entre:

```text
  Qué tengo     →   Qué quiero saber   →   Un resultado con nombre
  una matriz        su inversa             A_inversa
       ↑                                        │
       └──────────── y con él se sigue ─────────┘
```

- **Se entra por tres puertas:** el buscador, si sabes cómo se llama; la memoria, si ya tienes el dato, y «+ Crear», si empiezas de cero.
- **Nunca se acaba en un callejón.** Todo lo que sale de un botón tiene sus propios botones.
- **Se ve el código antes de añadirlo,** y lo que puede engañar se dice en un comentario, encima de la cuenta.

## Entregas

De lo que más se nota a lo más fino.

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
- [ ] **C3. Que los botones escriban Python corriente.** `sorted(v)`, y no `insercion(v)`. Si ese algoritmo lo construiste en Aprender, un enlace lleva a su ficha
- [ ] **C4. La fórmula.** Una cosa más que se crea, al lado de la matriz: x²·sen x, escrita en Python y vista como en un libro. De ella salen derivar, integrar, simplificar, los límites y las ecuaciones
- [ ] **C5. Una prueba tuya de veinte minutos,** con diez cuentas de verdad. Dice si hace falta lo que sigue, y en qué orden
- [ ] **C6. Catorce operaciones,** dos de cada rama. Primero eliges qué tienes y después qué quieres saber, en un solo formulario para todas
- [ ] **C7. Las catorce siguientes,** si usas las primeras

Los arreglos van antes que la prueba porque lo que falla ya se sabe. Así la prueba contesta a lo que no se sabe: si hace falta el formulario.

## Las operaciones

Todas las ramas por igual. Dentro de cada una, primero lo más corriente que todavía no está.

| Rama | C6 | C7 |
|---|---|---|
| **Números** | Inverso en el reloj · módulo y argumento de un complejo | Teorema chino del resto · raíces de un complejo |
| **Álgebra** | Simplificar · resolver una ecuación | Factorizar · inecuaciones |
| **Análisis** | Derivada · integral | Límite · suma de una serie |
| **Matrices y geometría** | Polinomio característico · autovalores | Rango · longitud y ángulo de dos vectores |
| **Conjuntos y recuentos** | Tabla de verdad · combinaciones y variaciones | Todos los subconjuntos · ciclos de una permutación |
| **Probabilidad y datos** | Binomial · recta de regresión | Normal · media, mediana y desviación |
| **Redes** | Trozos sin unir · unirlo todo con lo mínimo | Colorear · recorrerla sin repetir línea |

Cuatro reglas para fiarse de ellas:

1. **Los decimales pasan a fracciones** antes de una cuenta exacta, y se ve.
2. **Si el resultado exacto no hay quien lo lea, delante va el número.** El exacto queda a un clic.
3. **Lo dudoso se dice en la pantalla:** «hay infinitas soluciones», «por la izquierda es −∞».
4. **Una línea para comprobarlo,** si se quiere: derivar la integral, multiplicar por la inversa.

Cada operación trae cuatro pruebas: un caso corriente, uno sin solución, uno con decimales y uno grande.

## Sin fecha

- El resto de operaciones. Solo si echas alguna en falta.
- Un problema en la etapa 9 para escribir tu propia `Matriz`, que entienda `A * B`.

## Cambios de plan

| Fecha | Cambio | Motivo |
|---|---|---|
| 1 ene 2027 | Lo que puede engañar va en un comentario del código, y no aparte | El comentario va con el código a donde se lleve, y la web no tiene que explicar nada por su cuenta |
| 1 ene 2027 | La calculadora tiene su propia hoja | Para ver su avance sin buscarlo entre las fichas |
| 1 ene 2027 | Tu prueba de veinte minutos pasa de la primera a la quinta | Al probar 23 búsquedas y 11 clases de objeto ya se ha visto qué falla. No hace falta que lo encuentres tú |
