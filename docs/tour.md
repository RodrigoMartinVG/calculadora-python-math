# El tour de Python

Un paseo corto por el lenguaje, de menos a más y sin algoritmos. Por dónde va y qué páginas tiene, en [su hoja de ruta](../hoja-de-ruta-tour.md).

## Para qué

Para llegar a [Aprender](recorrido.md) sabiendo qué es una variable, un `if` y una función. No sustituye a nada: las fichas siguen explicando cada pieza la primera vez que hace falta, y ninguna da por hecho que hiciste el tour.

| | Cómo se entra | Cuánto dura | Qué deja |
|---|---|---|---|
| **El tour** | Por la primera página, y se sigue | Una pantalla por idea | Reconocer las piezas |
| **Aprender** | Por la primera ficha | Una ficha por algoritmo | Saber usarlas |
| **Consulta** | Con una duda, y se sale | Lo que tarde la respuesta | Un código que funciona |

## Por dónde se entra

Tiene su sitio en la barra de arriba, el primero, porque es lo primero que le sirve a quien no ha programado. En un teléfono, dentro del laboratorio, no sale: allí la cabecera es una sola línea.

En la portada y en Aprender tiene una pieza propia, la misma en los dos sitios: para quién es, cada bloque con lo que llevas hecho, un botón que dice por dónde vas y una página de muestra. Con todo hecho se queda en una línea, para no estorbar.

El botón azul de esas dos pantallas sigue siendo la primera ficha. También se llega desde «Python básico» de Consulta y buscando `tour`.

## La pantalla de entrada

Qué es, un botón azul y la lista de páginas, cada una con su idea en una línea y una marca si ya está hecha. El botón dice por dónde vas: «Empezar», «Seguir con Tipos» o, al acabar, «Ver qué puedes hacer ya». Quien programa en otro lenguaje tiene un enlace a [sus dos tablas](consulta.md).

## Una página

En un ordenador cabe entera, sin bajar: a la izquierda, la idea y lo que hay que hacer; a la derecha, el código y lo que da. En un teléfono, en este orden: la idea, el código, lo que da y lo que hay que hacer.

| Parte | Qué lleva |
|---|---|
| **Dónde estás** | El bloque, «3 de 13» y una marca por página |
| **La idea** | Una frase, y debajo su explicación. Unas 90 palabras entre las dos |
| **El código** | Como mucho 12 líneas, en un editor. Debajo, lo que da |
| **Ahora tú** | Una sola cosa que hacer |
| **Más a fondo** | Un enlace a la ficha o a la receta donde se trabaja |
| **Abajo** | La página de antes y la de después |

- **Nada se ejecuta solo.** El primer gesto es pulsar Ejecutar, y si se pregunta qué va a dar, la respuesta no está a la vista.
- **Cada vez se empieza de cero,** como al ejecutar un archivo. Lo de una página no lo ve otra, y solo se enseña lo que pide `print`.
- **El botón azul es Ejecutar. Cuando ya está hecho, pasa a ser la página siguiente.**
- **Lo que se escribe se guarda,** y se puede volver al código del principio.

### Lo que hay que hacer

| Clase | Qué se pide | Cómo se sabe |
|---|---|---|
| **Adivinar** | Elegir qué va a dar, antes de ejecutarlo | Al contestar se ejecuta. Acertar o no da igual: las dos veces se explica |
| **Cambiar o arreglar** | Que el programa dé otra cosa | Se mira lo que sale en la pantalla, y no cómo está escrito. Si la página enseña una palabra, como `elif`, se pide además que esté. Y si se trata de que lo calcule el programa, que la respuesta no esté escrita |

- **Nada bloquea.** Se pasa de página sin hacerlo, y queda sin marca.
- **Siempre hay una salida:** una pista y una solución, plegadas.
- **Solo se corrige lo que se ha cambiado.** Ejecutar el código tal como venía no es un fallo.
- **Lo que hay que escribir no lleva tildes** donde se pueda evitar. Fallar por una tilde no enseña Python.

### Con el teclado

Mayúsculas + Intro ejecuta. Fuera del código, las flechas ← y → pasan de página, y Escape sale del código. En un teléfono sale encima del teclado la misma fila de signos que en el laboratorio.

## El final de un bloque

La última página es un programa hecho con todo lo del bloque, y pide añadirle algo. Detrás hay una pantalla que dice qué puedes hacer ya y da dos caminos: la ficha por la que vas en Aprender, que es el botón azul, y el laboratorio.

Los bloques que faltan no se anuncian: después del primero se para a ver si sirve.

## Dónde está escrito

Un archivo por bloque en `tour/`, en Markdown. Cada página es un título de segundo nivel:

| Trozo | Qué es |
|---|---|
| `id`, `idea`, `mas` | La dirección de la página, su idea en una línea y a dónde lleva «Más a fondo»: `python#…` es una receta, y `ficha/…`, una ficha |
| El texto | La explicación |
| `python` y `salida` | El código y lo que da. Si falla, lo que dice Python |
| `cambia` | `pide`, lo que tiene que dar (`da`, con ` \| ` entre líneas), lo que tiene que llevar el código (`con`) o no llevar (`sin`), la `pista` y lo que se dice al conseguirlo (`bien`) |
| `adivina` | `pide`, las `opciones` y por qué es la buena (`bien`). La buena es la última línea que sale |
| `solucion` | Un código que lo consigue |

`pruebas/test_tour.py` ejecuta cada código y cada solución, y mira que el de partida no valga ya como respuesta, que solo una opción sea buena y que la página no se alargue.
