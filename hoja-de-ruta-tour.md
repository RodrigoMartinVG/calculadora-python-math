# Hoja de ruta: el tour de Python

Un paseo corto por el lenguaje, y por dónde va. Las demás hojas están en la [general](hoja-de-ruta.md).

**Última actualización:** 1 de enero de 2027

**Avance: 1 de 6**

## Para qué

Para pasar revista a Python, de menos a más, y llegar a Aprender sabiendo qué es cada cosa. Aprender lo explica cuando hace falta, en medio de un algoritmo. El tour lo explica en orden y sin algoritmos.

| Si… | Te sirve para |
|---|---|
| Nunca has programado | Empezar por lo más pequeño: ejecutar una línea |
| Vienes de otro lenguaje | Ver de un vistazo en qué se diferencia del tuyo |
| Ya lo sabes y dudas de algo | Repasar una página suelta |

Ninguna ficha da por hecho que lo hiciste. No es la primera puerta: es una ayuda para quien la quiera.

## Cómo es una página

```text
┌────────────────────────────────────────────┐
│ Lo mínimo para empezar         3 de 13 ▓▓░ │   dónde estás
├────────────────────────────────────────────┤
│ Nombres                                    │
│ `=` guarda un valor. No es una ecuación.   │   una idea, en unas 90 palabras
├────────────────────────────────────────────┤
│ n = 5                                      │
│ n = n + 1                        Ejecutar  │   un código corto, que se cambia
├────────────────────────────────────────────┤
│ 6                                          │
├────────────────────────────────────────────┤
│ Cámbialo para que dé 10.                   │   una sola cosa que hacer
│ ← Anterior                     Siguiente → │
└────────────────────────────────────────────┘
```

- **Una pantalla, una idea, una cosa que hacer.** Sin bajar la página en un ordenador.
- **Se pasa con el teclado,** y se puede saltar cualquier página.
- **Cada bloque se cierra solo,** con un programa hecho con lo que se ha visto. Al terminarlo hay dos caminos: el bloque siguiente o Aprender. Ninguno es abandonar.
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
- [ ] **T2. La pantalla y el primer bloque,** «Lo mínimo para empezar»: 13 páginas
- [ ] **T3. Parar y mirar.** Lo haces tú y, si puede ser, alguien que no programe. Si con él no se entra mejor en la primera ficha, no se sigue
- [ ] **T4. El segundo bloque,** «Lo de cada día»: 16 páginas
- [ ] **T5. El tercer bloque,** «Programas que crecen»: 11 páginas
- [ ] **T6. Las páginas extra,** sueltas y en cualquier orden. Quince como mucho: si entra una, sale otra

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
| 1 ene 2027 | La tabla para quien viene de otro lenguaje son dos | Lo que se escribe distinto se ve al momento. Lo que se escribe igual y hace otra cosa es lo que da fallos, y merece la suya |
| 1 ene 2027 | El tour tiene su propia hoja | Para ver su avance sin buscarlo entre las fichas |
| 1 ene 2027 | Después del primer bloque se para | Las 91 fichas ya explican mucho Python. Hay que ver si el tour añade algo antes de escribir otras 27 páginas |
