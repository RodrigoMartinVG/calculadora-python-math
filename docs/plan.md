# Plan de trabajo

Lo hecho hasta ahora fue una demo. A partir de aquí se trabaja en la versión real: lo que se publica está terminado, y no se hacen maquetas ni pruebas para tirar.

| Documento | Qué dice |
|---|---|
| [hoja-de-ruta.md](../hoja-de-ruta.md) | Las entregas, su estado y lo que va cambiando |
| [hoja-de-ruta-calculadora.md](../hoja-de-ruta-calculadora.md) | Lo mismo, para usar el laboratorio cada día |
| [hoja-de-ruta-tour.md](../hoja-de-ruta-tour.md) | Lo mismo, para el tour de Python |
| [temario.md](../temario.md) | Los 280 algoritmos, en 16 áreas, y las 16 etapas del recorrido |
| [recorrido.md](recorrido.md) | Las 91 fichas del recorrido, una por una |
| [calculadora.md](calculadora.md) | Cómo es la calculadora, cómo se escribe en ella y qué sabe hacer |
| [tour.md](tour.md) | Cómo es el tour de Python, por dónde se entra y cómo se escribe una página |
| [laboratorio.md](laboratorio.md) | Cómo funciona el laboratorio y cómo se une a las fichas |
| [consulta.md](consulta.md) | Cómo se ordenan las librerías, las recetas y los algoritmos |
| [estetica.md](estetica.md) | Cómo se ven las pantallas y los dibujos |
| [decisiones.md](decisiones.md) | Por qué se eligió cada tecnología |

## Qué incluye el producto

**Portada.** Qué es este sitio y para qué sirve, con un problema que se puede tocar. El tour, para quien no ha programado nunca, y cuatro entradas según lo que quieras hacer: Aprender, Calculadora, Laboratorio y Consulta. Cómo es una ficha, qué sabrás hacer al final de cada bloque y por dónde ibas.

**Aprender.**

- **El recorrido:** las 16 etapas a la vista, en cuatro bloques que dicen qué se podrá hacer, con lo hecho y lo que sigue. Nada está bloqueado.
- **Cada etapa:** una pregunta de apertura y su presentación, sus fichas, seis problemas mezclados, un problema de cierre con su escalón y la respuesta a la pregunta.
- **El repaso:** en su propia página, tres preguntas cada vez, solo de lo que ya leíste y con otros números. Está explicado en [Usarla a solas](#usarla-a-solas).
- **Cada ficha:** a mano, predecir, ejecutar, entender, cambiar, llevar al límite, variantes, en la práctica y resolver. El algoritmo oficial está siempre debajo del título. Los problemas del final son opcionales: no cuentan para dar la ficha por terminada, y se anotan aparte.
- **El tour de Python:** el lenguaje desde cero, en bloques cortos que construyen cada uno un programa, para quien quiera verlo antes de la primera ficha. Ninguna lo da por hecho. Está en [su documento](tour.md).
- **Las ramas:** los otros 189 algoritmos, con el mismo formato. Se abren al terminar un bloque, según apetezca. No tienen fecha.

**Calculadora.** Un resultado sin pensar en el código, con el Python que lo da. En su propio documento.

**Consulta.** Qué hay y cómo se usa, por temas. También en su documento.

**Laboratorio.** Está en su propio documento. Su idea central es tu propia librería: lo que se escribe en una ficha o en un bloque se guarda en un archivo tuyo y se usa con un `import`.

## Usarla a solas

Quien usa la web no tiene a nadie al lado. Tiene que poder saber sin preguntar por dónde iba, qué le toca hoy, si se acuerda de lo que hizo y cómo salir de un atasco.

### Por dónde vas

| Qué | Cómo |
|---|---|
| **Una ficha está leída** | Al abrir sus siete pasos de leer. «Cambiar» y «Resolver» no cuentan: se puede terminar una ficha sin escribir código |
| **El reto y los problemas** | Se anotan aparte, y se ven en la página de la etapa |
| **En la ficha** | Los pasos que ya abriste llevan una marca |
| **Seguir** | Lleva a donde lo dejaste. Si esa ficha ya está leída, a la siguiente que te falta, y al acabar una etapa, a su problema de cierre. Una ficha que solo abriste para mirar no cambia por dónde vas |
| **Lo primero que te falta** | Si te saltaste algo, se ofrece aparte |

### El repaso

- **Solo pregunta por lo que leíste**, o por fichas con el reto resuelto.
- **Con otros números cada vez.** La pregunta se escribe con huecos, como `mcd({a}, {b})`, y cada ficha trae al menos seis juegos de datos. La respuesta la calcula Python, así que no se puede quedar vieja.
- **Cada pregunta vuelve cuando toca.** La primera vez, a los 3 días. Si aciertas a la primera, tarda el doble que la anterior. Si no, vuelve al día siguiente.
- **De tres en tres.** Si hoy no toca nada, lo dice, y dice cuándo.
- **El código está plegado.** Primero se intenta recordar.

### Un escalón antes del cierre

El problema de cierre es el primer programa entero que se escribe en cada etapa, y pasar de cambiar una línea a escribirlo todo es un salto. Antes hay uno más corto, con la misma forma y **dos huecos** por rellenar, escritos `___`. No es la solución del cierre: es otra pregunta que se resuelve igual, o su mitad más difícil. Se puede saltar.

### Buenas prácticas en los problemas

Las fichas ya cuentan una costumbre cada una, en «En la práctica». Aquí se usan. Tres reglas: **nada bloquea**, salen cuando sirven y van de una en una. En la etapa 1 vienen casi hechas.

| Qué | Cómo | Para qué |
|---|---|---|
| **Tu propio caso** | En cualquier reto o problema se añade uno: qué se le da a la función y qué debería salir. Primero se mira si eso es lo que pide el enunciado: si no, se puede repensar, y a la segunda se enseña la respuesta. Después, si tu código lo cumple. Se queda en la tabla con los demás | Saber qué hay que hacer antes de programarlo. En la etapa 1 los datos ya están puestos |
| **Del fallo al paso a paso** | Al lado de cada caso que falla, las huellas lo abren ahí mismo, con tu código y esos datos | Ver dónde se tuerce, en lugar de probar cambios a ciegas |
| **Rómpelo** | Detrás de los cuatro problemas, una función que acierta en varios casos y tiene un fallo. Hay que encontrar un dato que lo saque a la luz. Se compara con el algoritmo de la ficha, así que vale cualquiera que la rompa | Pensar en los bordes: el vacío, el cero, los iguales, el último. En la etapa 1 se elige entre cuatro datos |

Lo que se deja fuera a propósito: obligar a escribir las pruebas antes que el código y los avisos de estilo, que cortan cuando se está pensando el algoritmo; las pruebas automáticas, que llegan en la etapa 9; y los tipos y Git, que piden programas más grandes.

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
| De la versión profesional hay una línea en «Cuál usar» | Un paso propio en cada ficha: «En la práctica» | 20 a 23 |
| Se ve dónde falla cada algoritmo, y no cómo se arregla | En las 20 fichas | 21 a 23 |
| Un solo Python para todo | Uno para las fichas y otro para el laboratorio | 6 |
| Lo guardado no lleva número de formato | Lo lleva, y se convierte al cambiar | 5 |

## Cuándo está terminada una ficha

- [ ] Enseña la idea que dice el recorrido, y el dibujo ayuda a explicarla.
- [ ] Empieza por una situación, y la última frase del dibujo la contesta. Las reglas están en [fichas/README.md](../fichas/README.md).
- [ ] Lo que pide hacer en papel tiene su respuesta, plegada.
- [ ] Dice qué se aprende y por qué seguir con la siguiente.
- [ ] Todo lo que afirma se ejecuta en una prueba.
- [ ] No usa Python que no se haya explicado antes.
- [ ] El dibujo pide algo, y cada paso tiene su frase.
- [ ] Hay al menos un caso límite que falla. Explica por qué y cómo se resuelve.
- [ ] Se ve cuál es el algoritmo oficial, y ningún otro código se llama igual.
- [ ] Compara el oficial con dos o tres variantes, y dice cuándo conviene cada una.
- [ ] Enseña cómo se resuelve en la práctica, ejecutado, y qué límites quita. Desde la entrega 20.
- [ ] Trae cuatro problemas: usar la idea, darle la vuelta y combinarla con otras.
- [ ] Trae una pregunta de repaso con seis juegos de datos, y una función para romper.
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
| **En la Calculadora** | Un botón por cada cuenta suya que se hace allí sin escribir código. No todas las fichas tienen |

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
| **Navegadores** | Chrome, Safari y teléfono. Al trabajar, solo las pruebas de lo que cambia. La vuelta entera la da GitHub en cada pull request, y sin ella en verde no hay entrega. En el ordenador se da entera cuando cambia algo que usa toda la web, como el motor de Python. En un Mac, la web construida mezcla las páginas de Consulta de `producto` y `Producto`, porque ahí dos archivos no pueden distinguirse solo por una mayúscula. Publicada va bien |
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
| Las soluciones de todos los retos y problemas, con el Python de la web y sin pasar de 5 segundos | Ya funciona |
| Todos los botones de la memoria, con lo que da cada uno y lo que se puede hacer después | Ya funciona |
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
