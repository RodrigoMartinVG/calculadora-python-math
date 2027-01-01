"""Los problemas con los que se cierra cada etapa: su solución da la respuesta que se espera."""

import ast
import math
import re
from pathlib import Path

import pytest

import algoritmos
from algoritmos import divisores, es_primo, factorizar, permutaciones, producto

CIERRES = sorted(Path(__file__).parent.parent.glob("fichas/etapa-*/cierre.md"))


def bloque(texto, nombre):
    encontrado = re.search(rf"```{nombre}\n(.*?)\n```", texto, re.DOTALL)
    return encontrado and encontrado[1]


@pytest.mark.parametrize("archivo", CIERRES, ids=lambda archivo: archivo.parent.name)
def test_la_solucion_da_la_respuesta(archivo):
    texto = archivo.read_text()
    escrita = re.search(r"^respuesta: (.+)$", texto, re.MULTILINE)[1]
    ambiente = {nombre: getattr(algoritmos, nombre) for nombre in algoritmos.__all__}
    exec(bloque(texto, "solucion"), ambiente)
    try:
        assert ambiente["respuesta"] == ast.literal_eval(escrita)
    except ValueError:  # un objeto, como una fracción, va como se escribe
        assert str(ambiente["respuesta"]) == escrita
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


def test_lo_que_cuentan_los_cuadrados_magicos():
    texto = next(a for a in CIERRES if a.parent.name == "etapa-6").read_text()
    ambiente = {"permutaciones": permutaciones}
    exec(bloque(texto, "solucion"), ambiente)
    magicos = ambiente["magicos"]
    assert {c[4] for c in magicos} == {5}
    giro, espejo = [6, 3, 0, 7, 4, 1, 8, 5, 2], [2, 1, 0, 5, 4, 3, 8, 7, 6]
    iguales = [magicos[0]]
    for c in iguales:  # girado o en un espejo, y otra vez
        iguales += [d for d in ([c[i] for i in giro], [c[i] for i in espejo]) if d not in iguales]
    assert sorted(iguales) == sorted(magicos)

    def llamadas(faltan, puestos, recorta):
        fila = puestos[-3:]
        if recorta and puestos and len(puestos) % 3 == 0 and sum(fila) != 15:
            return 1
        if not recorta and len(faltan) == 1:
            return 1
        return 1 + sum(llamadas(faltan - {x}, [*puestos, x], recorta) for x in faltan)

    todos = frozenset(range(1, 10))
    assert 14_000 < llamadas(todos, [], True) < 15_000 and llamadas(todos, [], False) > 600_000
    assert math.factorial(16) > 20 * 10**12  # los órdenes de un cuadrado de cuatro por cuatro


def test_lo_que_cuenta_el_laberinto():
    texto = next(a for a in CIERRES if a.parent.name == "etapa-12").read_text()
    ambiente = {"distancias": algoritmos.distancias}
    exec(bloque(texto, "solucion"), ambiente)
    red, entrada, pasos, huecos = (ambiente[n] for n in ("red", "entrada", "pasos", "huecos"))
    arriba, abajo = sorted(casilla for casilla in huecos if huecos[casilla] == "S")
    assert pasos[abajo] == 37 and pasos[arriba] == 75 and len(huecos) == len(pasos) == 282
    recta = [math.dist(entrada, salida) for salida in (arriba, abajo)]
    assert recta[0] < recta[1]

    def rutas(hasta):
        """Todas las que no repiten casilla."""
        quedan, cuantas = [[entrada]], 0
        while quedan:
            camino = quedan.pop()
            if camino[-1] == hasta:
                cuantas += 1
            else:
                quedan += [[*camino, otra] for otra in red[camino[-1]] if otra not in camino]
        return cuantas

    assert rutas(abajo) == 4 and rutas(arriba) == 68

    # Con la pila: cada nota lleva de dónde viene, como en `camino`.
    viene, notas = {}, [(entrada, None)]
    while notas:
        casilla, desde = notas.pop()
        if casilla not in viene:
            viene[casilla] = desde
            notas += [(otra, casilla) for otra in red[casilla]]
    camino = [abajo]
    while viene[camino[-1]]:
        camino.append(viene[camino[-1]])
    assert len(camino) - 1 == 45
