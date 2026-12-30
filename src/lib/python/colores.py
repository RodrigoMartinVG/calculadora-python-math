"""Los colores con los que dibuja matplotlib: los de la pantalla, en claro o en oscuro.

Se dejan en un `matplotlibrc`, el archivo que matplotlib lee al importarlo. Así lo que cambie
después quien escribe, como `plt.style.use("ggplot")`, manda sobre esto.
"""

import os
import sys
import tempfile

# Los de src/lib/estilo.css: --resultado, --texto, --gris y --linea. Las series, en orden, se
# distinguen también con daltonismo.
CLARO = {
    "fondo": "f4f5f8",
    "texto": "14171c",
    "gris": "59626e",
    "linea": "d9dde4",
    "series": "257de0 f47230 00b894 f2a600 ee7fac 008a17 6a4ce2 ec4647",
}
OSCURO = {
    "fondo": "1d212c",
    "texto": "e7eaf0",
    "gris": "9ca6b5",
    "linea": "3a4252",
    "series": "338ced e76624 00a888 d28e05 e24d8b 0aac23 9887ef eb6263",
}
RUTA = os.path.join(tempfile.gettempdir(), "matplotlibrc")
os.environ["MATPLOTLIBRC"] = RUTA

puesto = None


def reglas(tema):
    fondo, texto, gris, linea = (tema[c] for c in ("fondo", "texto", "gris", "linea"))
    series = ", ".join(f"'{color}'" for color in tema["series"].split())
    return {
        "figure.facecolor": fondo,
        "axes.facecolor": fondo,
        "savefig.facecolor": fondo,
        "legend.facecolor": fondo,
        "legend.edgecolor": linea,
        "text.color": texto,
        "axes.titlecolor": texto,
        "axes.labelcolor": texto,
        "axes.edgecolor": gris,
        "xtick.color": gris,
        "ytick.color": gris,
        "grid.color": linea,
        "axes.prop_cycle": f"cycler('color', [{series}])",
    }


def vestir(oscuro):
    """Pone un tema. Si ya estaba puesto no toca nada: puede haberlo cambiado quien escribe."""
    global puesto
    if oscuro == puesto:
        return
    puesto = oscuro
    with open(RUTA, "w", encoding="utf-8") as archivo:
        for clave, valor in reglas(OSCURO if oscuro else CLARO).items():
            print(f"{clave}: {valor}", file=archivo)
    if "matplotlib" in sys.modules:
        import matplotlib

        matplotlib.rcParams.update(matplotlib.rc_params_from_file(RUTA, use_default_template=False))
