"""Con esto dibuja matplotlib en el laboratorio, en lugar de abrir una ventana.

Cada `plt.show()` guarda la gráfica y empieza otra. Lo que quede sin enseñar al terminar un bloque
se enseña también.
"""

import base64
import io

from matplotlib import pyplot as plt
from matplotlib.backends.backend_agg import FigureCanvasAgg as FigureCanvas

__all__ = ["FigureCanvas", "show", "tomar"]

guardadas = []


def show(*_, **__):
    for n in plt.get_fignums():
        imagen = io.BytesIO()
        plt.figure(n).savefig(imagen, format="png", dpi=160, bbox_inches="tight")
        guardadas.append(base64.b64encode(imagen.getvalue()).decode())
        plt.close(n)


def tomar():
    """Las gráficas del último bloque, como imágenes PNG en base 64."""
    show()
    tomadas = guardadas.copy()
    guardadas.clear()
    return tomadas
