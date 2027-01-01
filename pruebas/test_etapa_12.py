"""Los algoritmos de la etapa 12, y lo que se dice de ellos."""

import math
import os
import random
import subprocess
import sys
import timeit
from itertools import permutations
from pathlib import Path

import pytest

from algoritmos import (
    cabe,
    componentes,
    dijkstra,
    distancias,
    grafo,
    mapa,
    recorrer,
    reinas,
)
from algoritmos.variantes import (
    ataques,
    componentes_ida_y_vuelta,
    componentes_pintando,
    componentes_uniendo,
    dijkstra_corrigiendo,
    dijkstra_hacia,
    dijkstra_minuto_a_minuto,
    dijkstra_sin_monton,
    distancia_por_los_dos_lados,
    distancias_corrigiendo,
    distancias_de_ida,
    distancias_por_dias,
    grafo_buscando,
    grafo_con_todos,
    grafo_en_tabla,
    grafo_sin_repetir,
    recorrer_en_anchura,
    recorrer_en_lista,
    recorrer_llamandose,
    reinas_apuntando,
    reinas_arreglando,
    reinas_probando,
    reinas_revisando,
)

suerte = random.Random(12)


def conexiones(puntos, cuantas):
    return [suerte.sample(range(puntos), 2) for _ in range(cuantas)]


def red_suelta():
    """Una red al azar, casi siempre partida en trozos, con todos sus puntos aunque estén solos."""
    puntos = suerte.randrange(2, 12)
    return grafo_con_todos(range(puntos), conexiones(puntos, suerte.randrange(14)))


def red_con_minutos():
    puntos = suerte.randrange(2, 10)
    return mapa(
        [[k, suerte.randrange(k), suerte.randint(1, 9)] for k in range(1, puntos)]
        + [[*suerte.sample(range(puntos), 2), suerte.randint(1, 9)] for _ in range(8)]
    )


def probando(red, inicio):
    """Los minutos hasta cada punto, mirando todos los caminos que no repiten ninguno."""
    mejor = {}

    def seguir(camino, total):
        actual = camino[-1]
        mejor[actual] = min(total, mejor.get(actual, total))
        for vecino, minutos in red[actual].items():
            if vecino not in camino:
                seguir([*camino, vecino], total + minutos)

    seguir([inicio], 0)
    return mejor


def test_las_reinas_son_las_primeras_que_valen():
    def valen(puestas):
        return all(
            a != b and abs(a - b) != j - i
            for i, a in enumerate(puestas)
            for j, b in enumerate(puestas[i + 1 :], i + 1)
        )

    for n in range(1, 8):
        todas = [list(una) for una in permutations(range(n)) if valen(una)]
        primera = todas[0] if todas else None
        assert reinas(n, []) == reinas_probando(n) == reinas_apuntando(n, [], set()) == primera
        for una in todas:
            assert reinas(n, una[:2]) is not None and all(cabe(una[:i], una[i]) for i in range(n))
    assert reinas_revisando(4, [0, 1]) is None and reinas_revisando(4, [1]) == [1, 3, 0, 2]
    # Con ocho, tres de estas sesenta semillas se quedaban dando vueltas para siempre.
    for n, semillas in ((6, 30), (8, 60), (12, 15)):
        for semilla in range(semillas):
            puestas = reinas_arreglando(n, semilla)
            assert all(ataques(puestas, fila, puestas[fila]) == 0 for fila in range(n))


def test_las_tres_formas_de_guardar_una_red_dicen_lo_mismo():
    for _ in range(300):
        parejas = conexiones(8, suerte.randrange(1, 15))
        red = grafo(parejas)
        assert red == grafo_buscando(parejas)
        nombres, tabla = grafo_en_tabla(parejas)
        sin_repetir = grafo_sin_repetir(parejas)
        assert set(nombres) == set(red) == set(sin_repetir)
        for i, uno in enumerate(nombres):
            suyos = {otro for j, otro in enumerate(nombres) if tabla[i][j]}
            assert suyos == set(red[uno]) == sin_repetir[uno]


def test_las_distancias_por_todos_los_caminos():
    for _ in range(300):
        red = red_suelta()
        lejos = distancias(red, 0)
        todos_a_uno = {punto: dict.fromkeys(red[punto], 1) for punto in red}
        assert lejos == distancias_por_dias(red, 0) == distancias_corrigiendo(red, 0)
        # Cuando todo cuesta lo mismo, el montículo y la cola dan lo mismo.
        assert lejos == dijkstra(todos_a_uno, 0)
        for fin in red:
            assert distancia_por_los_dos_lados(red, 0, fin) == lejos.get(fin)
    assert distancias_de_ida({"A": ["B"]}, "A") == {"A": 0, "B": 1}


def test_desde_los_dos_lados_se_leen_menos_listas():
    """Quien busca a alguien a seis pasos, con diez conocidos nuevos cada vez, lee muchas menos."""
    leidas = []

    class Apunta(dict):
        def __getitem__(self, quien):
            leidas.append(quien)
            return super().__getitem__(quien)

    red = Apunta(grafo([[(n - 1) // 10, n] for n in range(1, 11111)]))
    fin = 11110
    assert distancia_por_los_dos_lados(red, 1111, fin) == distancias(dict(red), 1111)[fin]
    ahora = len(leidas)
    leidas.clear()
    distancias(red, 1111)
    assert ahora * 20 < len(leidas)


def test_los_recorridos_pasan_una_vez_por_cada_sitio():
    for _ in range(300):
        red = red_suelta()
        a_los_que_se_llega = sorted(distancias(red, 0))
        for camino in (
            list(recorrer(red, 0)),
            recorrer_en_lista(red, 0),
            list(recorrer_en_anchura(red, 0)),
            list(recorrer_llamandose(red, 0, set())),
        ):
            assert camino[0] == 0 and sorted(camino) == a_los_que_se_llega
        lejos = distancias(red, 0)
        pasos = [lejos[punto] for punto in recorrer_en_anchura(red, 0)]
        assert pasos == sorted(pasos)


def test_la_que_se_llama_no_llega_al_fondo_de_una_cueva_larga():
    cueva = grafo([[n, n + 1] for n in range(999)])
    assert len(list(recorrer(cueva, 0))) == 1000
    with pytest.raises(RecursionError):
        list(recorrer_llamandose(cueva, 0, set()))


def test_los_grupos_por_todos_los_caminos():
    for _ in range(300):
        red = red_suelta()
        grupos = componentes(red)
        assert grupos == componentes_uniendo(red) == componentes_pintando(red)
        assert grupos == componentes_ida_y_vuelta(red)
        assert sorted(punto for grupo in grupos for punto in grupo) == sorted(red)
        assert all(grupo == set(distancias(red, min(grupo))) for grupo in grupos)
    # De un solo sentido, van juntos los que pueden ir y volver.
    ida = {"A": ["B"], "B": ["C"], "C": ["A", "D"], "D": []}
    assert componentes_ida_y_vuelta(ida) == [{"A", "B", "C"}, {"D"}]


def test_un_conjunto_de_textos_no_sale_siempre_igual():
    """Los textos se colocan en la tabla con un número que Python cambia cada vez que arranca."""
    programa = "print({'Alba', 'Brea', 'Cima', 'Duna', 'Eras', 'Faro'})"
    salidas = {
        subprocess.run(
            [sys.executable, "-c", programa],
            env={**os.environ, "PYTHONHASHSEED": str(semilla)},
            capture_output=True,
            text=True,
            check=True,
        ).stdout
        for semilla in range(1, 5)
    }
    assert len(salidas) > 1


def test_el_que_menos_tarda_por_todos_los_caminos():
    for _ in range(300):
        red = red_con_minutos()
        lejos = dijkstra(red, 0)
        assert lejos == probando(red, 0)
        assert lejos == dijkstra_sin_monton(red, 0) == dijkstra_minuto_a_minuto(red, 0)
        assert lejos == dijkstra_corrigiendo(red, 0)
        # Cada uno que se decide está igual de lejos que el anterior, o más.
        assert list(lejos.values()) == sorted(lejos.values())
        for fin in red:
            assert dijkstra_hacia(red, 0, fin, lambda punto: 0) == lejos[fin]
            # Con lo que falta de verdad, o con menos, también acierta.
            faltan = dijkstra(red, fin)
            assert dijkstra_hacia(red, 0, fin, faltan.get) == lejos[fin]
            assert dijkstra_hacia(red, 0, fin, lambda p, f=faltan: f[p] // 2) == lejos[fin]
            # Y con cualquier número que no se pase, aunque cambie mucho de un punto al de al lado.
            sueltos = {punto: suerte.randint(0, faltan[punto]) for punto in red}
            assert dijkstra_hacia(red, 0, fin, sueltos.get) == lejos[fin]
    assert dijkstra_hacia({"A": {}, "B": {}}, "A", "B", lambda punto: 0) is None


def test_cuando_gana_mirarlos_todos_y_cuando_el_monticulo():
    """Depende de cuántos hay apuntados a la vez, como dice la ficha."""
    lado, muchos = 50, range(1, 4000)
    calles = [
        [(f, c), (f + baja, c + 1 - baja), suerte.randint(1, 9)]
        for f in range(lado)
        for c in range(lado)
        for baja in (0, 1)
        if f + baja < lado and c + 1 - baja < lado
    ]
    todos = [[a, b, suerte.randint(1, 99)] for a in range(150) for b in range(a)]
    vuelos = [[k, suerte.randrange(k), suerte.randint(1, 60)] for k in muchos for _ in range(3)]

    def cuanto_mas_tarda(carreteras, inicio):
        red = mapa(carreteras)
        con, sin = (
            min(timeit.repeat(lambda f=f: f(red, inicio), number=1, repeat=4))
            for f in (dijkstra, dijkstra_sin_monton)
        )
        return con / sin

    assert cuanto_mas_tarda(calles, (0, 0)) > 1
    assert cuanto_mas_tarda(todos, 0) > 5
    assert cuanto_mas_tarda(vuelos, 0) < 0.6


def test_cuando_un_tramo_resta():
    subiendo = {"Puerto": {"Valle": 4, "Lago": 6}, "Lago": {"Valle": -3}, "Valle": {}}
    assert dijkstra(subiendo, "Puerto")["Valle"] == 4
    assert dijkstra_corrigiendo(subiendo, "Puerto")["Valle"] == 3
    with pytest.raises(ValueError):
        dijkstra_corrigiendo({"A": {"B": -1}, "B": {"A": -1}}, "A")
    # A B no le han puesto su lista, y no por eso hay una vuelta que mejore siempre.
    assert dijkstra_corrigiendo({"A": {"B": 4}}, "A") == {"A": 0, "B": 4}


def test_lo_que_se_puede_medir_con_dos_jarras():
    """Los litros que salen son los múltiplos del mayor divisor que comparten."""
    texto = (Path(__file__).parent.parent / "fichas/etapa-12/mezclados.md").read_text()
    resueltos = [trozo.split("\n```")[0] for trozo in texto.split("```resuelto\n")]
    codigo = next(trozo for trozo in resueltos if trozo.startswith("def jarras"))
    sitio = {"distancias": distancias}
    exec(codigo, sitio)
    for chica in range(1, 8):
        for grande in range(chica, 9):
            for litros in range(grande + 1):
                seguro = litros % math.gcd(chica, grande) == 0
                assert (sitio["jarras"](chica, grande, litros) is not None) == seguro


def test_lo_que_dice_la_presentacion():
    assert 2**20 > 10**6  # con dos salidas nuevas en cada uno de los veinte cruces
