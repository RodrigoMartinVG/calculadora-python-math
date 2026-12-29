# El laboratorio

El sitio para calcular y para probar ideas. Es Python tal como viene, con los algoritmos del recorrido ya cargados. Sirve desde el primer día aunque no se haya hecho ninguna ficha.

## La pantalla

- **Cuaderno.** Bloques de código, uno debajo de otro. Cada uno muestra debajo lo que imprime y el valor de su última línea.
- **Lo que hay definido.** Una lista con cada nombre, su tipo y un resumen de su valor. Se actualiza al ejecutar. Al elegir un nombre se ve su contenido dibujado.
- **Mandos.** Ejecutar, Detener, y Reiniciar y ejecutar todo.

Junto a cada bloque aparecen un número, el orden en que se ejecutó, y lo que tardó. El orden es la forma de saber de dónde sale un valor cuando se ejecutan salteados.

## Qué pasa en cada caso

Es lo que hace cualquier cuaderno de Python. No se añade ninguna regla propia.

| Si… | Entonces… |
|---|---|
| Se cambia `a` y `b` se calculó con ella | `b` conserva su valor. Para actualizarlo se vuelve a ejecutar su bloque |
| Un bloque falla a la mitad | Queda hecho lo anterior al fallo |
| Se borra un bloque | Lo que definió sigue existiendo hasta reiniciar |
| Se define una función llamada `mcd` | A partir de ahí `mcd` es la tuya. Los algoritmos que la usan por dentro, como las fracciones, siguen con la original |
| Se tapa algo de Python, como `sum = 3` | Deja de funcionar `sum(…)`. Se recupera con `del sum` o reiniciando |
| Dos nombres apuntan a la misma lista | Al cambiar una, cambia la otra |

Los errores se explican con las mismas palabras que en las fichas, y debajo va el mensaje original de Python.

## Los algoritmos

- Forman una librería normal, `algoritmos`, con un módulo por etapa.
- Al encender el laboratorio se ejecuta `from algoritmos import *`. Esa línea se ve al comienzo del cuaderno: no hay nada escondido.
- Entran los que ya tienen su ficha publicada, se hayan estudiado o no. Aprender no abre ni cierra nada.
- Sus nombres no se repiten entre sí ni tapan nada de Python.
- Cuando Python trae su propia versión, como `math.gcd` o `sorted`, la ficha lo dice: primero se construye y después se usa la de la librería.

## Entre las fichas y el laboratorio

| Desde | Se puede |
|---|---|
| Ejecutar, en una ficha | **Abrir en el laboratorio**: añade un bloque con esa misma llamada, `mcd(48, 18)`. Si ya estaba, lleva a él |
| Cambiar, ya resuelto | **Llevar mi versión**: añade un bloque con tu código |
| El problema de cierre de una etapa | Se resuelve en el laboratorio. El enunciado queda a la vista, y se comprueba lo que se guarde en la variable `respuesta` |
| Un algoritmo, en «Lo que hay definido» | **Ver su ficha** |
| Un bloque con una sola llamada a un algoritmo | **Ver paso a paso**: abre «Ejecutar» con esos números y su dibujo |

Dos reglas para que no se estorben:

- **Si un reto de «Cambiar» hace otra cosa, la función lleva otro nombre.** El de Euclides cuenta vueltas y se llama `vueltas_mcd`: con el nombre `mcd` taparía al de verdad.
- **Las fichas y el laboratorio usan dos Python separados.** El de las fichas se reinicia cuando un cálculo tarda más de 10 segundos. Compartido, borraría todo lo definido en el laboratorio.

## Ver los datos

Al elegir un nombre se dibuja con las mismas piezas de las fichas: una lista de números, en barras; una matriz, en tabla, y si es de 2 × 2 también como movimiento del plano; una red, en nodos. Solo se mira: no cambia el valor ni añade nada al lenguaje.

Para gráficas propias se usa `matplotlib`, que se enseña en la etapa 5. Salen debajo del bloque que las dibuja.

Las matrices se pueden escribir en una cuadrícula. Lo que hace es escribir el código por ti, `A = [[2, 1], [1, 3]]`, y ejecutarlo.

## Límites reales

- **Detener borra la memoria.** La única forma de parar un cálculo en esta web es apagar Python, porque GitHub Pages no permite la otra. Los bloques no se pierden, y «Reiniciar y ejecutar todo» lo recupera.
- **Al recargar la página pasa lo mismo:** los bloques siguen ahí, sin ejecutar.
- **No hay límite de tiempo**, a diferencia de las fichas. Se detiene a mano.
- **Las librerías grandes se descargan la primera vez que se importan**, y se avisa: `numpy`, 3 MB; `sympy`, 5 MB; `matplotlib`, 13 MB; `scipy`, 17 MB.
- **Las salidas muy largas se cortan**, con un botón para verlas enteras.

## Qué se guarda

Los bloques, el código de los retos y el avance, en el navegador. Los valores no: se recalculan. Lo guardado lleva un número de formato, para que un cambio en la web no lo estropee.

Se puede bajar un archivo con todo para tener una copia o pasarlo a otro dispositivo, y bajar el cuaderno como `.py`, que funciona en cualquier Python porque lleva dentro los algoritmos que usa. Al abrir un archivo no se ejecuta nada hasta pulsar el botón.

## Qué no va a tener

Recálculo automático, notación propia, avisos sobre variables, cuentas de usuario, sincronización ni enlaces que lleven código dentro.

## Por partes

| Cuándo | Qué se añade |
|---|---|
| Después de la etapa 3 | Cuaderno, lo que hay definido, detener y reiniciar, guardado, algoritmos, cuadrícula de matrices, enlaces con las fichas y los cierres de las etapas 1 a 3 |
| Etapa 4 | Copia de seguridad en un archivo, bajar como `.py`, medir tiempos |
| Etapas 5 a 8 | Gráficas, «Ver paso a paso», dibujar redes, diccionarios y objetos |
| Etapas 13 a 16 | `sympy` y `numpy`, simulaciones animadas y sonido |

Lo que gana en cada etapa está en [recorrido.md](recorrido.md).
