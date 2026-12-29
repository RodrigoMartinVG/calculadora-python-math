# Decisiones técnicas

| Decisión | Motivo |
|---|---|
| **Python tal como viene en Pyodide** | Nada de notación propia, recálculo automático ni capas sobre el lenguaje: lo que se aprende aquí vale en cualquier archivo de Python. |
| **SvelteKit con páginas estáticas** | No hace falta servidor, y Python sigue encendido al pasar de una página a otra. Reiniciarlo cuesta unos dos segundos. |
| **Fichas en Markdown** | Se leen y corrigen sin tocar la web. |
| **Toda afirmación se ejecuta** | Si una ficha dice «4 vueltas», `pruebas/test_fichas.py` lo comprueba. |
| **La misma versión de Python en todas partes** | Los mensajes de error cambian de una a otra. Una prueba compara la del navegador con `.python-version`. |
| **CodeMirror, donde se escribe código** | Colorea y sangra Python. Se descarga aparte, solo en «Cambiar» y en el laboratorio, porque pesa más que el resto de la web. |
| **Un Python para las fichas y otro para el laboratorio** | Una ficha detiene los cálculos que tardan más de 10 segundos, y eso borraría lo que haya definido en el laboratorio. |
| **El cuaderno es un archivo propio, `cuaderno.py`** | Usa solo `ast`, `exec` y `eval`, que ya vienen con Python. Son unas cien líneas, y se prueban sin navegador. |
| **Letra Geist, servida por la propia web** | Distingue bien `0` de `O` y `1` de `l`, y tiene la misma versión para texto y para código. Es libre y así no se pide nada a Google. |
| **Dibujos en SVG con Svelte, sin librería** | Cada algoritmo necesita el suyo, y se mueve con los pasos que anota Python. Una librería de gráficos no los trae hechos. |
| **axe para la accesibilidad** | Encuentra solo los fallos de contraste, nombres y teclado que se escapan a la vista. Se usa en las pruebas y no se publica con la web. |
| **El avance vive en el navegador** | Sin cuentas ni base de datos. Va todo en una sola clave de `localStorage`, con un número de formato para poder cambiarlo. Pasarlo a otro dispositivo será exportar e importar un archivo. |
| **Repositorio público** | Con el plan gratuito, publicar la web y proteger `main` solo es posible así. |

## Alternativas descartadas

- **JupyterLite:** un cuaderno ya hecho, pero sería otra aplicación dentro de esta, con su propia interfaz y almacenamiento.
- **Astro:** excelente para contenido; el laboratorio será más aplicación que contenido.
- **React:** sirve, pero pide más código para lo mismo.
