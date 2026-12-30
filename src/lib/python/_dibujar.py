"""Con esto dibuja matplotlib en el laboratorio, en lugar de abrir una ventana.

Cada `plt.show()` guarda la gráfica y empieza otra. Lo que quede sin enseñar al terminar un bloque
se enseña también.
"""

import base64
import io
from uuid import uuid4

from matplotlib import pyplot as plt
from matplotlib.backends.backend_agg import FigureCanvasAgg as FigureCanvas

__all__ = ["FigureCanvas", "show", "svg", "tomar"]

MAX_FIGURAS = 30

guardadas = []
# Las últimas figuras, por si se quieren bajar como SVG. Dibujarlo siempre costaría el doble.
figuras = {}


def show(*_, **__):
    for n in plt.get_fignums():
        figura, clave, imagen = plt.figure(n), uuid4().hex, io.BytesIO()
        figura.savefig(imagen, format="png", dpi=160, bbox_inches="tight")
        guardadas.append({"clave": clave, "png": base64.b64encode(imagen.getvalue()).decode()})
        figuras[clave] = figura
        if len(figuras) > MAX_FIGURAS:
            del figuras[next(iter(figuras))]
        plt.close(n)


def tomar():
    """Las gráficas del último bloque: su clave y su imagen PNG en base 64."""
    show()
    tomadas = guardadas.copy()
    guardadas.clear()
    return tomadas


def svg(clave):
    if clave not in figuras:
        return None
    figura, dibujo = figuras[clave], io.StringIO()
    # Con su fondo, aunque desde entonces haya cambiado el tema de la pantalla.
    figura.savefig(dibujo, format="svg", bbox_inches="tight", facecolor=figura.get_facecolor())
    return dibujo.getvalue()
