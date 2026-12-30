"""Los colores de las gráficas."""

import re
from pathlib import Path

import colores
import pytest

ESTILO = Path("src/lib/estilo.css").read_text(encoding="utf-8")


@pytest.mark.parametrize("tema, lugar", [(colores.CLARO, 1), (colores.OSCURO, 2)])
@pytest.mark.parametrize(
    "color, nombre", [("fondo", "resultado"), ("texto", "texto"), ("gris", "gris")]
)
def test_son_los_de_la_pantalla(tema, lugar, color, nombre):
    de_la_web = re.search(rf"--{nombre}: light-dark\(#(\w+), #(\w+)\)", ESTILO)
    assert tema[color] == de_la_web[lugar]


def test_se_dejan_donde_los_lee_matplotlib(ejecutar):
    ejecutar("1")
    escrito = Path(colores.RUTA).read_text(encoding="utf-8")
    assert "figure.facecolor: f4f5f8" in escrito
    # La almohadilla empieza un comentario: con ella, matplotlib no leería ningún color.
    assert "#" not in escrito


def test_solo_se_tocan_al_cambiar_de_tema(ejecutar):
    ejecutar("1")
    Path(colores.RUTA).write_text("", encoding="utf-8")
    ejecutar("2")
    assert not Path(colores.RUTA).read_text(encoding="utf-8")


def luz(color):
    partes = [int(color[i : i + 2], 16) / 255 for i in (0, 2, 4)]
    partes = [p / 12.92 if p <= 0.04045 else ((p + 0.055) / 1.055) ** 2.4 for p in partes]
    return sum(peso * p for peso, p in zip((0.2126, 0.7152, 0.0722), partes, strict=True))


@pytest.mark.parametrize("tema", [0, 1])
@pytest.mark.parametrize("fondo", ["lado", "fondo", "pieza", "resultado", "sutil", "tinte"])
@pytest.mark.parametrize(
    "letra",
    ["texto", "gris", "acento", "bien", "ojo", "mal", "palabra", "numero", "cadena"],
)
def test_todo_se_lee_sobre_cualquier_fondo(tema, fondo, letra):
    """4,5 es lo que piden las normas de accesibilidad para un texto normal."""
    colores_web = dict(re.findall(r"--([\w-]+): light-dark\((#\w+, #\w+)\)", ESTILO))
    claro, oscuro = sorted(
        (luz(colores_web[c].split(", ")[tema][1:]) for c in (letra, fondo)), reverse=True
    )
    assert (claro + 0.05) / (oscuro + 0.05) >= 4.5
