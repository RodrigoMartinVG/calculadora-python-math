# Formato de una ficha

Cada ficha es un archivo `etapa-N/M-nombre.md`. El algoritmo está en `algoritmos/etapa_N.py`, en una función sin líneas en blanco y separada de las demás por dos. Puede usar los de fichas anteriores.

## Cabecera

```
# Título
funcion: nombre de la función en Python
con: otras funciones que se enseñan encima, como `vecinos` (opcional)
entradas: a = 48, b = 18. También listas, [3, 1, 2], y matrices, [[1, 2], [3, 4]]
invariante: expresión que no cambia de una vuelta a otra (opcional)
observar: expresión que interesa ver en cada vuelta (opcional)
columnas: variables que salen en la tabla de vueltas; sin esto, todas (opcional)
resumen: una frase para la portada
```

## Los seis pasos

Siempre estos títulos y en este orden. Lo que no es un bloque especial es texto normal.

| Paso | Bloques especiales |
|---|---|
| `## A mano` | |
| `## Predecir` | `predecir` |
| `## Ejecutar` | `frases`, y si hacen falta `pregunta` y `comparar`. El ejecutor se añade solo |
| `## Entender` | `lineas`, `python-nuevo` |
| `## Cambiar` | `cambiar`, `inicio` (opcional), `solucion` |
| `## Llevar al límite` | `limite` |

- **`predecir`**: `pregunta`, `respuesta`, `comprobar` y `explicacion`. `comprobar` puede ser `vueltas f(1)`, `veces 5 f(1)` (cuántas veces se ejecuta la línea 5) o `ultimo d f(1)` (último valor de `d`).
- **`frases`**: qué está por hacer cada línea, con los valores del momento. Se explica abajo.
- **`pregunta`**: lo que el dibujo pregunta antes de seguir. Se explica abajo.
- **`comparar`**: el trabajo de cada método. Se explica abajo.
- **`lineas`**: una explicación por cada línea del código, numeradas. Las que están en blanco no llevan.
- **`cambiar`**: `funcion`, `pista` y `casos`, separados por punto y coma: `f(1) = 2; f(2) = 4`.
- **`limite`**: un caso por línea: `f(1) = 2 | comentario`. Con `LIMITE` como resultado se comprueba que el cálculo se detiene; con `MEMORIA`, que no cabe en la memoria del navegador, y con el nombre de un error, como `IndexError`, que falla con ese error.
- **`datos`**: de dónde sale cada número que se cuenta en el texto. No se ve en la web: solo lo leen las pruebas. `veces(8, "criba(1000)") = 1411` comprueba la cuenta y que el texto diga «1411». También vale `vueltas("es_primo(7)")`.

- **`laboratorio`**: código que se enseña con un botón para abrirlo en el laboratorio. Las pruebas lo ejecutan.

También se comprueban los ejemplos escritos como «`13 // 2` es `6`» y «`range(2, 4)` da 2 y 3».

## Frases, preguntas y comparaciones

Una frase por línea, con expresiones de Python entre llaves. Si hay varias para la misma línea, se dice la primera cuya condición se cumple:

```
5 si tachado[p]: El {p} está tachado: no es primo.
5: El {p} está sin tachar. Es primo.
```

La pregunta se escribe igual. Sale cuando se llega a esa línea y se cumple su condición. `dicha` es lo que se contestó, y `None` es el botón «Ninguno»:

```
7 si p * p <= n: ¿Cuál es el primer múltiplo de {p} que falta tachar?
opciones: {range(2, n + 1)}
respuesta: {p * p}
acierto: El {dicha}, que es {p} × {p}.
fallo si dicha % p: El {dicha} no es múltiplo de {p}.
fallo: El {dicha} falta, pero hay otro antes.
```

Cada respuesta equivocada explica qué tiene de malo. Se comprueba que todas tengan la suya y que la buena sea lo que pasa en el paso siguiente: su valor tiene que aparecer en alguna variable. Si no aparece tal cual, `comprobar: {expresión}` dice cómo se obtiene con las variables de ese paso y su `linea`.

Una ficha puede hacer varias preguntas distintas: van en el mismo bloque, separadas por una línea en blanco. En `comprobar` también están `fin`, con las variables del último paso, y `luego(3)`, con las de la próxima vez que se llegue a la línea 3.

En `comparar`, la primera línea dice qué se cuenta. Las demás son los métodos, y el de la ficha va al final:

```
mide: productos
De uno en uno: {inicio["exp"] - 1}
Elevando al cuadrado: {veces[5] + veces[7]}
```

En los tres bloques, además de las variables, están `inicio`, con lo que recibió la función, y `veces`, con cuántas veces se llegó a cada línea.

## El dibujo

Cada ficha tiene dos en `src/lib/figuras/`, buscados por el nombre de su función:

- **`figuras.ts`**: el dibujo de «Ejecutar», con qué números se puede hacer y el aviso para los demás.
- **`esquemas.ts`**: la versión pequeña de la portada, hecha de trazos que aparecen por fases.

Se hacen con las piezas compartidas: `Casillas.svelte` para una lista y `Tabla.svelte` para una matriz. Si la ficha pregunta, salen botones con las respuestas. Si es mejor señalar en el dibujo, se pone `senala: true` en `figuras.ts` y el dibujo usa `alElegir`, que solo está mientras la pregunta sigue abierta.

Un dibujo también puede dejar cambiar los datos. Llama a `alCambiar` con las entradas nuevas, y se ejecuta otra vez sin que el dibujo pierda el foco.

Cómo deben ser está en `docs/estetica.md`.

## El problema de cierre

Cada etapa termina con uno, en `cierre.md`. Se resuelve en el laboratorio. En la cabecera va `respuesta:`, lo que tiene que valer la variable del mismo nombre, y después cuatro partes:

- **Enunciado.** Si hay datos que dar, van en un bloque `inicio`, que se lleva al laboratorio.
- **Pista** y **Solución**, que se abren al tocarlas. La solución va en un bloque `solucion`, y las pruebas la ejecutan.
- **Después**, que aparece al acertar: qué se acaba de descubrir.

## Cómo escribirlas

- Primero a mano, con números concretos. El código viene después.
- Cada palabra técnica se explica la primera vez que aparece en el recorrido.
- Pocas cosas nuevas de Python por ficha, y siempre en `python-nuevo`. Una prueba avisa si se usa algo sin explicar.
- Los casos límite incluyen alguno en el que el algoritmo falla, y se explica por qué.
- Se tutea y se escribe en frases cortas.
- Los números, sin punto en los millares: 1000 y, desde cinco cifras, con un espacio que no se parte (U+00A0), 10 000. Para Python, 1.000 es uno.
