# Algoritmos

Una web para aprender programación con algoritmos matemáticos, y para usarlos. Python se enseña desde cero, a medida que hace falta, y todo el código se ejecuta de verdad dentro del navegador.

**[Abrir la web](https://rodrigomartinvg.github.io/calculadora-python-math/)**

Cada algoritmo tiene una ficha: hacerlo a mano, predecir, ejecutar, entender, cambiar, llevar al límite, comparar variantes, ver cómo se hace en la práctica y resolver problemas con él. También hay un tour de Python desde cero, una calculadora, un laboratorio con cuadernos y una consulta. Los temas están en el [temario](temario.md), cómo se construye, en el [plan de trabajo](docs/plan.md), y por dónde va, en la [hoja de ruta](hoja-de-ruta.md). Tienen la suya [la calculadora](hoja-de-ruta-calculadora.md) y [el tour de Python](hoja-de-ruta-tour.md).

## Qué hay en cada carpeta

| Carpeta | Contenido |
|---|---|
| `algoritmos/` | Los algoritmos en Python, uno por función |
| `fichas/` | Las fichas en Markdown ([formato](fichas/README.md)) |
| `tour/` | El tour de Python, un archivo por bloque |
| `ayuda/` | Lo que enseña Consulta: temas, librerías y algoritmos |
| `src/` | La web, en SvelteKit y TypeScript |
| `src/lib/python/` | El motor que ejecuta Python y anota cada paso |
| `pruebas/` | Comprueba los algoritmos, las fichas y el motor |
| `e2e/` | Usa la web en un navegador real |

## Trabajar en ella

Las versiones de Node y `uv` están en `mise.toml`. Con [mise](https://mise.jdx.dev) instalado:

```bash
mise install && npm install
```

```bash
npm run dev
```

Antes de subir un cambio:

```bash
uv run ruff format . && uv run ruff check . && uv run pytest
```

```bash
npm run format && npm run check && npm run e2e
```

Las decisiones técnicas y sus motivos están en [docs/decisiones.md](docs/decisiones.md).
