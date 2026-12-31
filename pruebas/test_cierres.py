"""Los problemas con los que se cierra cada etapa: su solución da la respuesta que se espera."""

import ast
import re
from pathlib import Path

import pytest

import algoritmos
from algoritmos import divisores, es_primo, factorizar, producto

CIERRES = sorted(Path(__file__).parent.parent.glob("fichas/etapa-*/cierre.md"))


def bloque(texto, nombre):
    encontrado = re.search(rf"```{nombre}\n(.*?)\n```", texto, re.DOTALL)
    return encontrado and encontrado[1]


@pytest.mark.parametrize("archivo", CIERRES, ids=lambda archivo: archivo.parent.name)
def test_la_solucion_da_la_respuesta(archivo):
    texto = archivo.read_text()
    respuesta = ast.literal_eval(re.search(r"^respuesta: (.+)$", texto, re.MULTILINE)[1])
    ambiente = {nombre: getattr(algoritmos, nombre) for nombre in algoritmos.__all__}
    exec(bloque(texto, "solucion"), ambiente)
    assert ambiente["respuesta"] == respuesta
    if inicio := bloque(texto, "inicio"):
        assert bloque(texto, "solucion").startswith(inicio)
    for titulo in ("Enunciado", "Escalón", "Pista", "Solución", "Después"):
        assert f"\n## {titulo}\n" in texto


def test_lo_que_cuentan_los_perfectos():
    assert 1 + 2 + 3 == 6 and divisores(6) == [1, 2, 3, 6]
    assert sum(range(1, 10001)) == 50_005_000  # las pruebas que hace `divisores` en total
    assert factorizar(8128) == [2] * 6 + [127] and 127 == 2**7 - 1
    for n in (6, 28, 496, 8128, 33_550_336):
        *doses, primo = factorizar(n)
        assert set(doses) == {2} and es_primo(primo) and primo == 2 ** (len(doses) + 1) - 1
        assert n == 2 ** len(doses) * primo


def test_lo_que_cuentan_los_caminos():
    texto = next(a for a in CIERRES if a.parent.name == "etapa-3").read_text()
    ambiente = {}
    exec(bloque(texto, "inicio"), ambiente)
    red = ambiente["red"]
    # Contados de verdad, siguiendo las líneas del dibujo.
    lineas = {(0, 1), (0, 2), (1, 2), (1, 3), (2, 4), (3, 4)}
    unidos = {n: [m for m in range(5) if tuple(sorted((n, m))) in lineas] for n in range(5)}

    def caminos(desde, hasta, pasos):
        if pasos == 0:
            return int(desde == hasta)
        return sum(caminos(otro, hasta, pasos - 1) for otro in unidos[desde])

    assert red == [[int(j in unidos[i]) for j in range(5)] for i in range(5)]
    assert caminos(0, 4, 4) == 6
    assert producto(red, red)[0][3] == caminos(0, 3, 2) == 1
