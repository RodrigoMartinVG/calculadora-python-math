# Hoja de ruta: el tour de Python

Python desde cero, en bloques cortos, y por dónde va. Las demás hojas están en la [general](hoja-de-ruta.md).

**Última actualización:** 2 de enero de 2027

**Avance: 14 de 16**

## Para qué

Para pasar revista a Python, de menos a más, y llegar a Aprender sabiendo qué es cada cosa. Aprender lo explica cuando hace falta, en medio de un algoritmo. El tour lo explica en orden y sin algoritmos.

| Si… | Te sirve para |
|---|---|
| Nunca has programado | Empezar por lo más pequeño: ejecutar una línea |
| Vienes de otro lenguaje | Ver de un vistazo en qué se diferencia del tuyo |
| Ya lo sabes y dudas de algo | Repasar una página suelta |

Ninguna ficha da por hecho que lo hiciste. No es la primera puerta: es una ayuda para quien la quiera.

## Cómo es una página

Está explicada en [docs/tour.md](docs/tour.md).

```text
┌──────────────────────────────────────────────────────────────┐
│ El tour de Python · Las primeras órdenes      3 de 6 ▓▓▓░░░░ │   dónde estás
├──────────────────────────────┬───────────────────────────────┤
│ Nombres                      │ segundos = 500                │
│ Un valor se guarda con un    │ minutos = segundos // 60      │   a la izquierda, una idea;
│ nombre, y después se usa     │ segundos = segundos % 60      │   a la derecha, un código
│ por su nombre.               │ print(minutos, segundos)      │   corto que se cambia
│ …                            ├───────────────────────────────┤
│                              │ ▶ Ejecutar                    │
│ ┌ Ahora tú  1 2 3 ─────────┐ ├───────────────────────────────┤
│ │ ¿Qué va a salir?         │ │ 8 20                          │   lo que hay que hacer,
│ │ [8 500] [8 20] [0 20]    │ │                               │   y lo que da
│ └──────────────────────────┘ │                               │
├──────────────────────────────┴───────────────────────────────┤
│ ← Números y cuentas                                 Textos → │
└──────────────────────────────────────────────────────────────┘
```

- **Una pantalla, una idea, una cosa que hacer cada vez.** Sin bajar la página en un ordenador. En lo que más se usa hay tres tareas, y se ven de una en una.
- **Se pasa con el teclado,** y se puede saltar cualquier página.
- **Cada bloque se cierra solo,** con un programa que escribes tú. Al terminarlo ves qué puedes hacer ya y qué viene después.
- **Recuerda por dónde ibas.**
- **Enlaza, no repite.** «Más a fondo» lleva a la ficha o a la página de Consulta donde se trabaja.

## Entregas

De lo que más se nota a lo más fino.

- [x] **T1. Lo que hoy no se explica en ningún sitio,** en Consulta. Es la [entrega 44](https://github.com/RodrigoMartinVG/calculadora-python-math/pull/57). Sirve con tour o sin él
  - [x] Leer un error: se empieza por la última línea. Llegó con el buscador, que no lo encontraba
  - [x] Los tipos: por qué `3` y `'3'` no son lo mismo. También
  - [x] Dentro y fuera de una función: qué se ve desde cada lado, y cómo se cambia algo de fuera
  - [x] `@dataclass`: una clase que solo guarda datos
  - [x] Para quien viene de JavaScript o Java, dos tablas: cómo se escribe aquí lo que ya sabe, y lo que parece igual y hace otra cosa
  - [x] En el laboratorio, cualquier error lleva a una explicación. Antes, solo seis
- [x] **T2. La pantalla y el primer bloque,** «Lo mínimo para empezar»: 13 páginas. Es la [entrega 45](https://github.com/RodrigoMartinVG/calculadora-python-math/pull/58)
  - [x] Cómo es y por dónde se entra, en [docs/tour.md](docs/tour.md)
  - [x] Las 13 páginas, de ejecutar una línea a los primos menores que 10. En cuatro se adivina qué va a salir, y en nueve se cambia o se arregla el código
  - [x] Se corrige lo que sale en la pantalla, con una pista y una solución a mano. Nada impide pasar de página
  - [x] En un portátil caben sin bajar, y se pasan con las flechas
  - [x] Recuerda por dónde ibas y qué has hecho, también al pasar una copia a otro navegador
  - [x] Se llega desde la portada, Aprender, «Python básico» y el buscador
- [x] **T3. Que se vea.** Es la [entrega 46](https://github.com/RodrigoMartinVG/calculadora-python-math/pull/59)
  - [x] «Tour» en la barra de arriba, el primero
  - [x] Una pieza propia en la portada y en Aprender, con cada bloque y lo que llevas hecho, y un botón que dice por dónde vas
  - [x] Cabe en el teléfono más estrecho. Con todo hecho, se queda en una línea
- [x] **T4. Repensar los bloques, desde el primero.** Son nueve, y cada uno es una pregunta y un programa. Están en [docs/tour.md](docs/tour.md)
- [x] **T5. «Empezar»:** tres bloques, 22 páginas. Es la [entrega 47](https://github.com/RodrigoMartinVG/calculadora-python-math/pull/60)
  - [x] Rehacen las 13 de la T2. Lo que llevas hecho se conserva en las páginas que siguen
  - [x] Una página en blanco al final de cada bloque. Se prueba con varios datos y enseña qué da con cada uno
  - [x] Una trampa en cada bloque: el 500 que era un texto, la vuelta que no acaba y la función que enseña en lugar de devolver
  - [x] Un final por bloque, que presenta el siguiente. El de la parte enseña el algoritmo de Euclides: ya se sabe leer
  - [x] La lista de páginas, plegada por bloques, y la portada, por partes
- [x] **T6. «Trabajar con datos»:** tres bloques, 23 páginas. Es la [entrega 48](https://github.com/RodrigoMartinVG/calculadora-python-math/pull/61)
  - [x] Las temperaturas de una semana, las palabras de una frase y un archivo de notas
  - [x] Una trampa en cada bloque: dos nombres para la misma lista, una clave que no está y el `except` que se lo traga todo
  - [x] Las páginas que leen un archivo lo traen, y se ve encima del código
  - [x] Al final, el programa y su archivo pasan al laboratorio con un botón, para cambiarlo por uno tuyo
- [x] **T7. «Programas que crecen»:** tres bloques, 23 páginas. Es la [entrega 49](https://github.com/RodrigoMartinVG/calculadora-python-math/pull/62)
  - [x] La tabla de cualquier función, una duración que se suma y una función con sus pruebas
  - [x] Una trampa en cada bloque: la cuenta que se repite sin fin, dos objetos iguales que no lo son y la prueba a la que nadie llama
  - [x] En la última página en blanco, las pruebas están antes que la función
  - [x] Al final, las fichas de Aprender donde eso se usa de verdad
- [x] **T8. «Sueltas»:** un bloque, 10 páginas. Es la [entrega 50](https://github.com/RodrigoMartinVG/calculadora-python-math/pull/63)
  - [x] Lo que más se ve en el código de otras personas, de lo más corriente a lo menos. Se miran en cualquier orden
  - [x] Diez como mucho: si entra una, sale otra
- [x] **Un repaso de la primera página a la última,** dentro de la [entrega 57](https://github.com/RodrigoMartinVG/calculadora-python-math/pull/70). Cada página acepta más maneras de resolverla, y un bucle sin fin se para solo

### Más hondo

Hasta aquí el tour enseña cada idea y pide una cosa. Falta practicarla, y faltan temas que las fichas de Aprender usan sin parar. Son ocho bloques más, catorce páginas repartidas por los que ya hay, y dos tareas más en las páginas que más se usan.

- [x] **T9. Tres tareas por idea.** Cambia cómo se recorre el tour entero. Es la [entrega 58](https://github.com/RodrigoMartinVG/calculadora-python-math/pull/71)
  - [x] Cómo es, en [docs/tour.md](docs/tour.md#una-tarea-o-tres)
  - [x] Tres tareas en una página, de una en una. Con la primera ya está hecha
  - [x] Dos clases nuevas: ordenar las líneas de un programa y seguir cuánto vale cada cosa. Con ratón, dedo o teclado
  - [x] «Ver paso a paso» en cualquier código del tour
  - [x] Once páginas de los tres primeros bloques, con sus dos tareas más
- [x] **T10. «Bucles dentro de bucles»,** nueve páginas, y cuatro más en los dos primeros bloques: el orden de las cuentas, los decimales que no son exactos y las preguntas dobles. Es la [entrega 59](https://github.com/RodrigoMartinVG/calculadora-python-math/pull/72)
  - [x] Sumar sobre lo que hay, contar hacia atrás, salir antes de tiempo y seguir un bucle en una tabla
  - [x] Un bucle dentro de otro, hasta la tabla de multiplicar
  - [x] «Preguntar» se aligera: lo de dos preguntas a la vez tiene su página
  - [x] Siete páginas con tres tareas
- [x] **T11. «Cambiar una lista» y «Tablas»,** nueve páginas cada uno. Es lo que más usan las fichas. Es la [entrega 60](https://github.com/RodrigoMartinVG/calculadora-python-math/pull/73)
  - [x] Cambiar un valor, meter, quitar y buscar, hasta sentar a alguien en el primer asiento libre
  - [x] Las tablas, hasta saber quién ha ganado al tres en raya
  - [x] Las trampas de siempre: quitar mientras se recorre, la tabla con la misma fila y copiar solo por fuera
  - [x] Quince páginas con tres tareas: diez nuevas y cinco de «Muchos datos a la vez»
- [x] **T12. «Letra a letra» y «Diccionarios que guardan más»,** ocho páginas cada uno, y cruzar dos conjuntos. Es la [entrega 61](https://github.com/RodrigoMartinVG/calculadora-python-math/pull/74)
  - [x] Recorrer, limpiar y construir un texto, hasta saber si se lee igual al revés
  - [x] Agrupar, dar la vuelta y meter un diccionario en otro, hasta el índice de un libro
  - [x] Cruzar dos conjuntos sale de «Conjuntos» y tiene su página
  - [x] Diez páginas con tres tareas: siete nuevas y tres de «Encontrar y contar»
- [x] **T13. «Funciones que se llaman a sí mismas»,** siete páginas, ordenar por dos cosas y qué hacer cuando algo no sale. Con ella está ya todo lo que usan las fichas. Es la [entrega 62](https://github.com/RodrigoMartinVG/calculadora-python-math/pull/75)
  - [x] Ir, volver y saber parar, hasta contar lo que hay en cajas dentro de cajas
  - [x] Ordenar por dos cosas a la vez
  - [x] Un error que viene de lejos, y mirar por dentro lo que no falla pero sale mal
  - [x] Cinco páginas con tres tareas: tres nuevas y dos de «Funciones que usan funciones»
- [x] **T14. «Familias de objetos»,** nueve páginas. Es la [entrega 63](https://github.com/RodrigoMartinVG/calculadora-python-math/pull/76)
  - [x] Partir de una clase para hacer otra, hasta un plano con figuras distintas y otros planos dentro
  - [x] La lista que comparten todos sin querer, y un error con tu nombre
  - [x] Cuándo sobra una clase
  - [x] Cinco páginas con tres tareas: tres nuevas y dos de «Tus propios objetos»
- [ ] **T15. «Lo que ya viene hecho»,** siete páginas, tres de archivos y tres sueltas
- [ ] **T16. Volver sobre lo visto.** Un repaso mezclado al acabar cada parte, y en Aprender, qué bloques le vienen bien a cada etapa

## Las páginas

Son 145 páginas en 17 bloques.

| Bloque | Páginas |
|---|---|
| **1. Las primeras órdenes** | Ejecutar · números y cuentas · nombres · el orden de una cuenta · decimales que no son exactos · textos con valores dentro · cuando algo falla · desde cero: también las horas |
| **2. Decidir y repetir** | Preguntar · `if` · más de dos casos · dos preguntas a la vez · la segunda no siempre se hace · `while` · la vuelta que no acaba · `for` · llevar la cuenta · desde cero: el número que sube y baja |
| **3. Bucles dentro de bucles** | Sumar sobre lo que hay · hacia atrás o de tres en tres · salir antes de tiempo · seguirlo vuelta a vuelta · uno dentro de otro · que el de dentro dependa del de fuera · la cuenta que no vuelve a cero · primero una línea · desde cero: la tabla de multiplicar |
| **4. Tus propias funciones** | Funciones que ya hay · escribir una · devolver no es enseñar · una función con un bucle · comprobarla · dentro y fuera · datos que se pueden callar · desde cero: cuántos divisores tiene |
| **5. Muchos datos a la vez** | Una lista · recorrerla · cuentas que ya están hechas · hacer una lista nueva · lo mismo, en una línea · un trozo · dos nombres, una lista · desde cero: cuántos días subió |
| **6. Cambiar una lista** | Cambiar uno · meter y quitar · si está, y dónde · cambiarlos todos · quitar mientras recorres · una función puede cambiar tu lista · una tupla: devolver dos cosas · cuando no hay respuesta · desde cero: el primer asiento libre |
| **7. Tablas** | Una lista de listas · recorrerla entera · que se vea bien · sacar una columna · las diagonales · la tabla que se cambia sola · copiar una tabla · una tabla en una línea · desde cero: quién gana |
| **8. Letra a letra** | Un texto también se recorre · una letra, un trozo o todo al revés · un texto no se cambia · lo que sabe hacer un texto · construir un texto · el 10 va antes que el 9 · cada letra tiene un número · desde cero: igual al revés |
| **9. Encontrar y contar** | Partir un texto · un diccionario · lo que no está · contar · parejas · con su número, o dos a la vez · conjuntos · cruzar dos conjuntos · desde cero: la que más se repite |
| **10. Diccionarios que guardan más** | Una lista en cada clave · la que se crea sola · un diccionario en una línea · darle la vuelta · uno dentro de otro · qué puede ser una clave · cambiarlo mientras lo recorres · desde cero: el índice de un libro |
| **11. Datos de verdad** | Un archivo · línea a línea · intentarlo · el que se lo traga todo · avisar tú · tu propio archivo de funciones · desde cero: las notas de la clase |
| **12. Funciones que se llaman a sí mismas** | Llamarse a sí misma · ir y volver · la que no para nunca · usar lo que devuelve · dos llamadas · cajas dentro de cajas · desde cero: lo más hondo |
| **13. Funciones que usan funciones** | Una función también es un dato · sin ponerle nombre · ordenar por lo que quieras · ordenar por dos cosas · una función que hace otra · recordar lo ya calculado · de uno en uno · lo que se gasta al usarlo · desde cero: el signo Σ |
| **14. Tus propios objetos** | Ya usabas objetos · tu propia clase · que sepa enseñarse · que se pueda sumar · iguales, pero no para Python · lo mismo, con menos · una cuenta que parece un dato · un objeto hecho de otros · desde cero: un vector |
| **15. Familias de objetos** | Uno que ya lo sabe casi todo · cambiar solo una cosa · contar con lo que hace la madre · da igual cuál sea · la lista que comparten todos · un error con tu nombre · que se pueda recorrer · ¿hace falta una clase? · desde cero: el plano entero |
| **16. Que te puedas fiar** | Qué casos probar · la prueba que no prueba nada · pruebas con nombre · un error que viene de lejos · mirar por dentro · decir qué hace · que se lea de un vistazo · desde cero: que pasen estas pruebas |
| **17. Cosas que verás por ahí** | Números bien colocados · el `if` del final · preguntas en una línea · todos los datos que quieras · lo de la arroba · tu propio `with` · buscar por la forma · según la forma del dato · una lista cerrada de opciones · letras y bytes |

Lo que queda fuera: las librerías, que ya están en Consulta, y los hilos, los entornos y los paquetes, que no se pueden probar en la web.

## Cambios de plan

| Fecha | Cambio | Motivo |
|---|---|---|
| 2 ene 2027 | El tour crece: de la T9 a la T16. Pasa de diez bloques a dieciocho, y de 78 páginas a 158 | Lo pediste: algunos temas quedaban en la superficie. De 78 tareas, 52 eran cambiar un código y 9 escribirlo, y no estaban las tablas, las tuplas, la recursión ni la herencia, que las fichas usan |
| 2 ene 2027 | Las páginas de lo que más se usa pasan de una tarea a tres | Ver una idea una vez no basta para saber usarla. Con la primera la página ya está hecha, así que nadie va más despacio si no quiere |
| 1 ene 2027 | De las sueltas salen `asyncio`, `doctest` e `itertools`. Entran el `if` del final, los formatos y las preguntas en una línea | Lo que entra se ve todos los días. `asyncio` no se puede probar en la web tal como se usa, `doctest` tampoco, e `itertools` ya está en Consulta |
| 1 ene 2027 | «Pruebas con nombre» hace su propio buscador, en lugar de usar `unittest` | Son cuatro líneas que ya se saben leer, y enseñan qué hace pytest por dentro. `unittest` obligaba a una clase y a una llamada que no se entiende |
| 1 ene 2027 | Los archivos vienen con la página, en lugar de crearse en el código | Crear un archivo para leerlo dos líneas después es un rodeo, y ocupaba la mitad del programa |
| 1 ene 2027 | Los bloques pasan de cuatro a nueve, más cortos, y el primero se rehace | El primero era un índice del lenguaje con ejemplos sueltos, y hasta la última página no se conseguía nada |
| 1 ene 2027 | Cada bloque acaba con una página en blanco | Cambiar un código y escribirlo son cosas distintas, y de lo segundo no había nada |
| 1 ene 2027 | Se quita la parada después del primer bloque. En su lugar, se repiensan todos, también el primero | Lo pediste. Quieres más lecciones, pero con un sentido, y no páginas añadidas detrás |
| 1 ene 2027 | El tour pasa a la barra de arriba, y tiene su propia pieza en la portada y en Aprender | Lo pediste. Era una línea gris debajo de un botón, y no se veía |
| 1 ene 2027 | El tour está dentro de Aprender, y no en la barra de arriba | La portada ya tenía cuatro entradas. Es lo que cambia la línea de arriba |
| 1 ene 2027 | Lo que hay que hacer va debajo de la idea, y no debajo del código | Con el código y lo que da encima, en las páginas largas quedaba fuera de la pantalla |
| 1 ene 2027 | La tabla para quien viene de otro lenguaje son dos | Lo que se escribe distinto se ve al momento. Lo que se escribe igual y hace otra cosa es lo que da fallos, y merece la suya |
| 1 ene 2027 | El tour tiene su propia hoja | Para ver su avance sin buscarlo entre las fichas |
| 1 ene 2027 | Después del primer bloque se para | Las 91 fichas ya explican mucho Python. Hay que ver si el tour añade algo antes de escribir otras 27 páginas |
