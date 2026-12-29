# Formato de una ficha

Cada ficha es un archivo `etapa-N/M-nombre.md`. El algoritmo está en `algoritmos/etapa_N.py`, en una función sin líneas en blanco y separada de las demás por dos.

## Cabecera

```
# Título
funcion: nombre de la función en Python
entradas: a = 48, b = 18
invariante: expresión que no cambia de una vuelta a otra (opcional)
observar: expresión que interesa ver en cada vuelta (opcional)
resumen: una frase para la portada
```

## Los seis pasos

Siempre estos títulos y en este orden. Lo que no es un bloque especial es texto normal.

| Paso | Bloques especiales |
|---|---|
| `## A mano` | |
| `## Predecir` | `predecir` |
| `## Ejecutar` | el ejecutor se añade solo |
| `## Entender` | `lineas`, `python-nuevo` |
| `## Cambiar` | `cambiar`, `inicio` (opcional), `solucion` |
| `## Llevar al límite` | `limite` |

- **`predecir`**: `pregunta`, `respuesta`, `comprobar` y `explicacion`. `comprobar` puede ser `vueltas f(1)`, `veces 5 f(1)` (cuántas veces se ejecuta la línea 5) o `ultimo d f(1)` (último valor de `d`).
- **`lineas`**: una explicación por cada línea del código, numeradas.
- **`cambiar`**: `funcion`, `pista` y `casos`, separados por punto y coma: `f(1) = 2; f(2) = 4`.
- **`limite`**: un caso por línea: `f(1) = 2 | comentario`. Con `LIMITE` como resultado se comprueba que el cálculo se detiene.

## El dibujo

Cada ficha tiene tres piezas en `src/lib/figuras/`, buscadas por el nombre de su función:

- **`figuras.ts`**: el dibujo de «Ejecutar», con qué números se puede hacer y el aviso para los demás.
- **`frases.ts`**: qué está por hacer cada línea, con los valores del momento. Va por número de línea: si cambia el código, cambia la frase.
- **`Esquema.svelte`**: la versión pequeña de la portada.

Cómo deben ser está en `docs/estetica.md`.

## Cómo escribirlas

- Primero a mano, con números concretos. El código viene después.
- Cada palabra técnica se explica la primera vez que aparece en el recorrido.
- Pocas cosas nuevas de Python por ficha, y siempre en `python-nuevo`.
- Los casos límite incluyen alguno en el que el algoritmo falla, y se explica por qué.
- Se tutea y se escribe en frases cortas.
