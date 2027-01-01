# Hoja de ruta: el tour de Python

Un paseo corto por el lenguaje, y por dónde va. Las demás hojas están en la [general](hoja-de-ruta.md).

**Última actualización:** 1 de enero de 2027

**Avance: 3 de 7**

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
│ El tour de Python · Lo mínimo para empezar   3 de 13 ▓▓▓░░░░ │   dónde estás
├──────────────────────────────┬───────────────────────────────┤
│ Nombres                      │ n = 5                         │
│ Un valor se guarda con un    │ n = n + 1                     │   a la izquierda, una idea;
│ nombre, y después se usa     │ n = n * 2                     │   a la derecha, un código
│ por su nombre.               │ print(n)                      │   corto que se cambia
│ …                            ├───────────────────────────────┤
│                              │ ▶ Ejecutar                    │
│ ┌ Ahora tú ────────────────┐ ├───────────────────────────────┤
│ │ ¿Qué va a salir?         │ │ 12                            │   una sola cosa que hacer,
│ │ [5] [11] [12]            │ │                               │   y lo que da
│ └──────────────────────────┘ │                               │
├──────────────────────────────┴───────────────────────────────┤
│ ← Números y cuentas                                 Textos → │
└──────────────────────────────────────────────────────────────┘
```

- **Una pantalla, una idea, una cosa que hacer.** Sin bajar la página en un ordenador.
- **Se pasa con el teclado,** y se puede saltar cualquier página.
- **Cada bloque se cierra solo,** con un programa hecho con lo que se ha visto. Al terminarlo hay dos caminos, y ninguno es abandonar. Hoy son Aprender y el laboratorio. Cuando haya otro bloque, también él.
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
- [ ] **T4. Repensar los bloques, desde el primero.** Qué sentido tiene cada uno y qué se sabe hacer al acabarlo. Antes de escribir más páginas
- [ ] **T5. El segundo bloque,** «Lo de cada día»: 16 páginas
- [ ] **T6. El tercer bloque,** «Programas que crecen»: 11 páginas
- [ ] **T7. Las páginas extra,** sueltas y en cualquier orden. Quince como mucho: si entra una, sale otra

## Las páginas

| Bloque | La pregunta | Páginas | Cómo se cierra |
|---|---|---|---|
| **1. Lo mínimo para empezar** | ¿Puedo leer y escribir un programa pequeño? | Ejecutar · números y división · nombres · textos · tipos · leer un error · verdadero y falso · `if` · `for` · `while` · `def` y `return` · dentro y fuera | Los primos menores que 10 |
| **2. Lo de cada día** | ¿Puedo hacer algo útil con datos? | Listas · dos nombres y una lista · tuplas · diccionarios · conjuntos · `enumerate` y `zip` · listas en una línea · separar y unir textos · valores por defecto · `assert` · `try` · `raise` · archivos · tus archivos · funciones como datos | Leer las notas de un archivo que trae un error |
| **3. Programas que crecen** | ¿Cómo se organiza algo más grande? | Ya usabas objetos · clases · `+` y `==` · `@property` · heredar o tener · `@dataclass` · comportarse como una lista · `unittest` · qué casos probar · anotar tipos | Una cuenta que no deja sacar de más, con su prueba |
| **Extra** | ¿Qué más sabe hacer Python? | `*args` · decoradores · `@cache` · `for` por dentro · `yield` · `itertools` · tu propio `with` · `match` · `Enum` · buscar por la forma del texto · letras y bytes · `doctest` · `timeit` · `asyncio` · una lista que no se acaba | |

Lo que queda fuera: las librerías, que ya están en Consulta, y los hilos, los entornos y los paquetes, que no se pueden probar en la web.

## Cambios de plan

| Fecha | Cambio | Motivo |
|---|---|---|
| 1 ene 2027 | Se quita la parada después del primer bloque. En su lugar, se repiensan todos, también el primero | Lo pediste. Quieres más lecciones, pero con un sentido, y no páginas añadidas detrás |
| 1 ene 2027 | El tour pasa a la barra de arriba, y tiene su propia pieza en la portada y en Aprender | Lo pediste. Era una línea gris debajo de un botón, y no se veía |
| 1 ene 2027 | El tour está dentro de Aprender, y no en la barra de arriba | La portada ya tenía cuatro entradas. Es lo que cambia la línea de arriba |
| 1 ene 2027 | Lo que hay que hacer va debajo de la idea, y no debajo del código | Con el código y lo que da encima, en las páginas largas quedaba fuera de la pantalla |
| 1 ene 2027 | La tabla para quien viene de otro lenguaje son dos | Lo que se escribe distinto se ve al momento. Lo que se escribe igual y hace otra cosa es lo que da fallos, y merece la suya |
| 1 ene 2027 | El tour tiene su propia hoja | Para ver su avance sin buscarlo entre las fichas |
| 1 ene 2027 | Después del primer bloque se para | Las 91 fichas ya explican mucho Python. Hay que ver si el tour añade algo antes de escribir otras 27 páginas |
