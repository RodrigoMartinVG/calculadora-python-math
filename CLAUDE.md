# Reglas del proyecto

App personal para aprender programación con algoritmos matemáticos y usarlos como calculadora. El foco es la programación; la teoría entra solo para entender el algoritmo. Todo está en español, también los nombres en el código.

## Principios

- **Nada por encima de Python.** Se usa tal como viene en Pyodide: sin notación propia, recálculo automático ni avisos sobre variables.
- **La solución más simple que ya exista.** Cada dependencia nueva necesita un motivo en `docs/decisiones.md`.
- **Toda afirmación de una ficha se ejecuta** en `pruebas/test_fichas.py`. Si una ficha afirma algo que la prueba no mira, se amplía la prueba.
- Las pantallas y los dibujos siguen `docs/estetica.md`. Los dibujos existen para aprender, no para adornar.
- Se trabaja en la versión real, sin demos ni maquetas. Cuándo algo está terminado, en `docs/plan.md`.
- `hoja-de-ruta.md`, `hoja-de-ruta-calculadora.md` y `hoja-de-ruta-tour.md` están siempre al día: se actualizan al empezar una entrega, con cada parte terminada y cuando cambia el plan, con el motivo.
- Cada ficha sale de `docs/recorrido.md`; el laboratorio, de `docs/laboratorio.md`; Consulta, de `docs/consulta.md`, y el tour, de `docs/tour.md`. Si algo cambia, cambia ahí primero.
- Las fichas siguen `fichas/README.md`, y el orden de los temas, `temario.md`. Los comentarios se recogen al terminar cada bloque de cuatro etapas.

## Flujo

- `main` siempre se puede publicar: al unir un cambio, la web se actualiza sola.
- Un issue por idea o problema; una rama y un pull request por cambio, con «Cómo probarlo» escrito para alguien que no va a leer el código.
- El dueño del proyecto prueba y decide si se une. No unir sin que lo pida.
- El repositorio es público: nada personal en archivos, issues ni commits.

## Comandos

- `npm run dev` abre la web; `npm run check` revisa tipos; `npm run format` da formato.
- `uv run pytest` comprueba algoritmos, fichas y motor; `uv run ruff format .` y `uv run ruff check .`, el estilo.
- `npm run ejemplos` ejecuta los ejemplos de Consulta con el Python de la web. Con `-- --escribir` pone en cada uno lo que da.
- `npm run operaciones` pulsa todos los botones de la memoria con el Python de la web.
- `npm run calculadora` hace cuentas con cada operación de la Calculadora y el Python de la web. Con `-- inversa`, solo esa; con `VER=2` delante, también enseña lo que responde y su código.
- `npm run nombres` mira si lo que propone el editor sigue siendo verdad. Con `-- --escribir` lo pone al día, también tras cambiar `ayuda/nombres.md` o un algoritmo.
- `npm run completar` comprueba qué se propone al escribir lo de cada día.
- `npm run errores` hace los errores de cada día con el Python de la web y mira cómo se explican. Con `VER=1` delante, los enseña.
- `npm run e2e` construye la web y la usa en Chrome.

## Detalles que no se ven a simple vista

- SvelteKit 3 se configura en `vite.config.ts` y usa `#lib/archivo.ts`, no `$lib`. Ante la duda, su documentación actual: https://svelte.dev/docs/kit
- GitHub Pages sirve la web desde una subruta: los enlaces internos pasan siempre por `resolve()`.
- `src/lib/python/motor.py` se ejecuta en el navegador y en las pruebas: solo biblioteca estándar y la librería `algoritmos`. Cada función nueva se añade en `algoritmos/__init__.py`.
