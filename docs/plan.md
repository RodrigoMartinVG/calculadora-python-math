# Plan de trabajo

Lo hecho hasta ahora fue una demo. A partir de aquí se trabaja en la versión real: lo que se publica está terminado, y no se hacen maquetas ni pruebas para tirar.

| Documento | Qué dice |
|---|---|
| [hoja-de-ruta.md](../hoja-de-ruta.md) | Las entregas, su estado y lo que va cambiando |
| [temario.md](../temario.md) | Los 280 algoritmos, en 16 áreas, y las 16 etapas del recorrido |
| [recorrido.md](recorrido.md) | Las 91 fichas del recorrido, una por una |
| [laboratorio.md](laboratorio.md) | Cómo funciona el laboratorio y cómo se une a las fichas |
| [consulta.md](consulta.md) | Cómo se ordenan las librerías, las recetas y los algoritmos |
| [estetica.md](estetica.md) | Cómo se ven las pantallas y los dibujos |
| [decisiones.md](decisiones.md) | Por qué se eligió cada tecnología |

## Qué incluye el producto

**Portada.** Un problema que se puede tocar y que explica qué es un algoritmo, dos entradas, Aprender y Laboratorio, y por dónde ibas.

**Aprender.**

- **El recorrido:** las 16 etapas a la vista, en cuatro bloques que dicen qué se podrá hacer, con lo hecho y lo que sigue. Nada está bloqueado.
- **Cada etapa:** una pregunta de apertura y su presentación, sus fichas, seis problemas mezclados, un problema de cierre, la respuesta a la pregunta y un repaso. El repaso son tres preguntas de «Predecir» de etapas anteriores, para volver después de unas semanas.
- **Cada ficha:** a mano, predecir, ejecutar, entender, cambiar, llevar al límite, variantes, en la práctica y resolver. El algoritmo oficial está siempre debajo del título. Los problemas del final son opcionales: no cuentan para dar la ficha por terminada, y se anotan aparte.
- **Las ramas:** los otros 189 algoritmos, con el mismo formato. Se abren al terminar un bloque, según apetezca. No tienen fecha.

**Consulta.** Qué hay y cómo se usa, por temas. También en su documento.

**Laboratorio.** Está en su propio documento. Su idea central es tu propia librería: lo que se escribe en una ficha o en un bloque se guarda en un archivo tuyo y se usa con un `import`.

## De la demo a la versión real

Los números de entrega son los de la hoja de ruta.

| Hoy | En la versión real | Entrega |
|---|---|---|
| Las entradas son solo números | Listas, matrices, textos, funciones y redes | 3, y sigue por etapas |
| Se sigue un solo bucle de una sola función | Bucles anidados, varias funciones, recursión y objetos | 1, y sigue por etapas |
| Las frases de cada paso están en el código de la web, por número de línea | Van en la ficha, y se comprueban al ejecutarla | 1 |
| Un dibujo distinto para cada ficha | 14 piezas compartidas | 1, y sigue por etapas |
| Los dibujos se miran | Preguntan, dejan tocar, comparan o enseñan un fallo | 1 y 2 |
| Un reto cambia lo que hace `mcd` sin cambiarle el nombre | Otro nombre si hace otra cosa | 2 |
| De la versión profesional hay una línea en «Cuál usar», menos en las etapas 1 y 2 | Un paso propio en cada ficha: «En la práctica» | 20 a 23 |
| Los límites se resuelven solo en las etapas 1 y 2 | En las 20 fichas | 21 a 23 |
| Un solo Python para todo | Uno para las fichas y otro para el laboratorio | 6 |
| Lo guardado no lleva número de formato | Lo lleva, y se convierte al cambiar | 5 |

## Cuándo está terminada una ficha

- [ ] Enseña la idea que dice el recorrido, y el dibujo ayuda a explicarla.
- [ ] Empieza por una situación, y la última frase del dibujo la contesta. Las reglas están en [fichas/README.md](../fichas/README.md).
- [ ] Dice qué se aprende y por qué seguir con la siguiente.
- [ ] Todo lo que afirma se ejecuta en una prueba.
- [ ] No usa Python que no se haya explicado antes.
- [ ] El dibujo pide algo, y cada paso tiene su frase.
- [ ] Hay al menos un caso límite que falla. Explica por qué y cómo se resuelve.
- [ ] Se ve cuál es el algoritmo oficial, y ningún otro código se llama igual.
- [ ] Compara el oficial con dos o tres variantes, y dice cuándo conviene cada una.
- [ ] Enseña cómo se resuelve en la práctica, ejecutado, y qué límites quita. Desde la entrega 20.
- [ ] Trae cuatro problemas: usar la idea, darle la vuelta y combinarla con otras.
- [ ] Se usa entera con el teclado, en un teléfono, en claro, en oscuro y sin animaciones.
- [ ] El algoritmo funciona en el laboratorio.

## En la práctica

Es un paso nuevo de cada ficha, entre «Variantes» y «Resolver». Contesta a una pregunta: **si mañana necesitaras esto en un programa de verdad, ¿qué harías?** Va al final porque una librería solo se entiende, y solo se elige bien, cuando ya se sabe qué hace por dentro.

| Parte | Qué hay |
|---|---|
| **Lo que se usa** | La función que usan los demás, con los números de la ficha. Se ejecuta ahí mismo |
| **Qué hace distinto** | Si es la misma idea o es otra, y cuál. En dos o tres frases |
| **Cuánto se gana** | La tuya y la de la librería, medidas con los mismos números, cada vez más grandes. Primero se apuesta |
| **Qué límites quita** | Los de «Llevar al límite», uno por uno: cuál desaparece, cuál sigue pero ahora avisa, cuál no quita nadie y cuál aparece |
| **Una costumbre** | Una de los programas de verdad en cada ficha: comprobar lo que entra, escribir una prueba, medir antes de cambiar nada, decir qué recibe y qué da, leer la documentación |
| **Cuándo escribir la tuya** | Cuándo basta la de la librería y cuándo no |

Cuatro reglas:

- **Se mide en el ordenador de quien lee.** El texto no promete tiempos, sino lo que no cambia de un ordenador a otro: si la ventaja se queda igual o crece. El Python de la web comprueba cada afirmación.
- **Solo librerías que funcionan en la web**, para que se puedan probar y llevar al laboratorio. Las que se citan sin poder probarlas, como una base de datos, se dicen en una frase.
- **Python que todavía no se ha explicado va en un `python-nuevo`,** igual que en las variantes. Basta con saber leerlo.
- **Si no hay librería, se dice.** Entonces este paso enseña a dejar bien hecha la propia.

Se une a los límites porque muchas veces son lo mismo. `es_primo` no termina con un primo de 19 cifras y `sympy.isprime` contesta al momento: no es que corra más, es otro método.

## Buenas prácticas

| Tema | Qué se hace |
|---|---|
| **Cambios** | Una rama y un pull request por entrega, chico y publicable. `main` siempre funciona |
| **Código** | Lo más simple que resuelva el problema. Sin preparar nada para un futuro que no está en el plan |
| **Pruebas** | Los algoritmos se comparan con una librería o con un método más lento, también con datos al azar. Un fallo corregido deja su prueba |
| **Navegadores** | Chrome, Safari y teléfono antes de unir |
| **Accesibilidad** | Contraste, teclado y texto alternativo. Todo lo que pide un dibujo se puede responder sin ratón |
| **Velocidad** | Ninguna página descarga una librería que no usa |
| **Datos** | Lo guardado no se pierde al actualizar la web. Nada sale del navegador |
| **Dependencias** | Pocas, con versión fija y un aviso automático cuando hay una nueva |
| **Errores** | Se explican en español, con la línea y qué hacer. Ninguna pantalla se queda en blanco |
| **Hoja de ruta** | Se actualiza al empezar una entrega, al terminarla y cuando cambia el plan |
| **Decisiones** | Si algo se elige entre varias opciones, su motivo queda en `decisiones.md` |

## Qué se comprueba solo

| Comprobación | Desde |
|---|---|
| El recorrido y el temario dicen lo mismo, y ningún tema se apoya en uno posterior | Ya funciona |
| Las afirmaciones de las fichas, las predicciones, las soluciones y los casos límite | Ya funciona |
| Cada paso de cada ficha tiene dibujo y frase | Ya funciona |
| Ninguna ficha usa Python sin explicar | Ya funciona |
| Los nombres de los algoritmos no se repiten ni tapan nada de Python | Entrega 4 |
| Accesibilidad de cada pantalla | Ya funciona |
| Cada ejemplo de Consulta da lo que dice, con el Python de la web | Entrega 14 |

## Cómo se hace una etapa

1. **Guion.** Lo que dice el recorrido se revisa antes de escribir. Si algo cambia, cambia ahí primero.
2. **Escritura.** Algoritmos, fichas, dibujos, apertura, cierre y pruebas.
3. **Uso.** Se recorre como quien aprende, marcando lo que no se entiende.
4. **Corrección.** Se arregla, y lo aprendido se aplica a las etapas siguientes.

Los comentarios del dueño del proyecto se recogen al terminar cada bloque de cuatro etapas: con el conjunto delante valen más que ficha a ficha.

## Dibujos que enseñan

Mirar una animación enseña poco; enseña hacer algo con ella ([Hundhausen, Douglas y Stasko, 2002](https://doi.org/10.1006/jvlc.2002.0237)). Un dibujo hace al menos una de estas cosas:

- **Preguntar antes de mostrar.** Se detiene en el paso clave y hay que señalar qué va a pasar.
- **Dejar tocar.** Al mover un número se ve qué cambia y qué no.
- **Comparar.** Dos métodos con los mismos datos, y el trabajo de cada uno.
- **Enseñar el fallo.** El caso que lo rompe, visto y no solo contado.

En la criba, por ejemplo, antes de tachar los múltiplos de 5 hay que señalar el primero que falta. Al buscarlo se ve que 10, 15 y 20 ya están tachados, y por eso se empieza en 25.

## Cómo se comprobó este plan

Antes de escribirlo se programaron los 91 algoritmos y se compararon sus resultados con valores conocidos, con otros métodos o con librerías. También se ejecutaron 52 de sus casos límite, y un programa revisó qué Python usa cada uno. Eso obligó a corregir el primer orden:

- *Vectores* va antes que *Producto de matrices*, que lo usa por dentro.
- *Forma escalonada* va antes que *Sistemas lineales* y que la *Inversa*, que se resuelven con ella.
- Los bucles anidados se explican en la etapa 2, porque la criba los necesita, y no en la 3.
- `None` e `import` se explican en la 4, y no en la 9 y la 11.
