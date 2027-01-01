"""Los algoritmos de la etapa 14, y lo que se dice de ellos: casi todo, repitiendo y contando."""

import math
import random
import re
from collections import Counter
from functools import cmp_to_key
from itertools import product
from pathlib import Path
from statistics import fmean, median, pstdev

import pytest
from test_cierres import CIERRES, bloque

import algoritmos
from algoritmos import (
    barajar,
    encadenar,
    estimar_pi,
    paseo,
    quickselect,
    quicksort,
    resumir,
)
from algoritmos.variantes import (
    barajar_a_lo_loco,
    distancia_tipica,
    donde_acaba,
    estimar_pi_con_margen,
    estimar_pi_en_rejilla,
    estimar_pi_por_alturas,
    final_de_paseo,
    quickselect_con_el_primero,
    quickselect_en_su_sitio,
    quickselect_seguro,
    repartir_gente,
)

FICHAS = Path(__file__).parent.parent / "fichas/etapa-14"


@pytest.mark.parametrize("largo", range(12))
def test_barajar_es_lo_que_hace_python(largo):
    for semilla in range(40):
        cartas = list(range(largo))
        random.Random(semilla).shuffle(cartas)
        assert barajar(range(largo), semilla) == cartas


def caminos(cuantas, entre):
    """En cuántos caminos acaba cada orden, si la carta `i` se cambia con una de `entre(i)`."""
    salen = Counter()
    for elegidas in product(*(entre(i) for i in range(cuantas))):
        lista = list(range(cuantas))
        for i, j in reversed(list(enumerate(elegidas))):
            lista[i], lista[j] = lista[j], lista[i]
        salen[tuple(lista)] += 1
    return salen


def test_cuantos_caminos_llevan_a_cada_orden():
    # Uno para cada uno si se elige entre las que faltan.
    for cuantas in (3, 4, 5):
        bien = caminos(cuantas, lambda i: range(i + 1))
        assert len(bien) == math.factorial(cuantas) and set(bien.values()) == {1}
    # Con la que empieza por delante y elige entre todas, unos se llevan más que otros.
    mal = Counter()
    for a, b, c in product(range(3), repeat=3):
        lista = list("ABC")
        for i, j in enumerate((a, b, c)):
            lista[i], lista[j] = lista[j], lista[i]
        mal["".join(lista)] += 1
    assert mal == {"ABC": 4, "ACB": 5, "BAC": 5, "BCA": 5, "CAB": 4, "CBA": 4}
    cuatro = Counter()
    for elegidas in product(range(4), repeat=4):
        lista = list("ABCD")
        for i, j in enumerate(elegidas):
            lista[i], lista[j] = lista[j], lista[i]
        cuatro["".join(lista)] += 1
    assert (min(cuatro.values()), max(cuatro.values()), len(cuatro)) == (8, 15, 24)
    # Y es la variante que se enseña, con las mismas tiradas.
    for semilla in range(50):
        suerte, lista = random.Random(semilla), list("ABC")
        for i, j in enumerate([suerte.randrange(3) for _ in range(3)]):
            lista[i], lista[j] = lista[j], lista[i]
        assert barajar_a_lo_loco("ABC", semilla) == lista
    # Si el bucle acaba una vuelta antes, con cinco cartas faltan la mitad de los órdenes.
    corto = caminos(5, lambda i: range(i + 1) if i > 1 else [i])
    assert len(corto) == 60 == math.factorial(5) // 2


def test_ordenar_con_una_moneda_no_baraja():
    """Lo de los navegadores: con cinco, unos sitios salen mucho más que otros."""
    suerte = random.Random(1)
    acaba = Counter()
    for _ in range(6000):
        moneda = cmp_to_key(lambda a, b: suerte.choice([-1, 1]))
        acaba[sorted("ABCDE", key=moneda).index("A")] += 1
    assert max(acaba.values()) > 1.5 * min(acaba.values())


def test_de_media_acierta_una():
    for personas in (2, 10, 1000):
        veces = 20000 // personas if personas < 1000 else 400
        iguales = [
            sum(i == x for i, x in enumerate(barajar(range(personas), s))) for s in range(veces)
        ]
        assert fmean(iguales) == pytest.approx(1, abs=0.15)


def test_el_que_ocupa_cada_puesto():
    suerte = random.Random(14)
    for largo in range(1, 30):
        lista = [suerte.randint(-9, 9) for _ in range(largo)]
        en_orden = sorted(lista)
        assert quicksort(lista) == en_orden
        for k in range(largo):
            for elige in (quickselect, quickselect_con_el_primero, quickselect_seguro):
                assert elige(list(lista), k) == en_orden[k], elige.__name__
            assert quickselect_en_su_sitio(list(lista), k) == en_orden[k]
    for fuera in (-1, 3, 7):
        if fuera >= 0:
            with pytest.raises(IndexError):
                quickselect([3, 1, 2], fuera)


def miradas(lista, k, elige):
    """Cuántos números quedan en juego en cada vuelta, sumados, y cuántas vueltas son."""
    quedan, total, vueltas = list(lista), 0, 0
    while True:
        pivote = elige(quedan)
        total, vueltas = total + len(quedan), vueltas + 1
        menores = [x for x in quedan if x < pivote]
        if k < len(menores):
            quedan = menores
        elif k < len(menores) + quedan.count(pivote):
            return total, vueltas
        else:
            k -= len(menores) + quedan.count(pivote)
            quedan = [x for x in quedan if x > pivote]


def test_lo_que_trabaja_quickselect():
    suerte = random.Random(3)
    medias = [miradas(range(1000), 500, suerte.choice)[0] for _ in range(400)]
    assert fmean(medias) == pytest.approx(3400, rel=0.05)
    assert miradas(range(1000), 500, lambda quedan: quedan[0]) == (375_750, 501)


def test_el_pivote_seguro_deja_gente_a_los_dos_lados():
    """De cada cinco se coge la del medio, y de esas, otra vez: unas tres de cada diez, al menos."""
    suerte = random.Random(5)
    for largo in (50, 200, 1000):
        for _ in range(20):
            lista = suerte.sample(range(10 * largo), largo)
            medios = [
                sorted(lista[i : i + 5])[len(lista[i : i + 5]) // 2] for i in range(0, largo, 5)
            ]
            pivote = sorted(medios)[len(medios) // 2]
            menos = sum(x < pivote for x in lista)
            assert min(menos, largo - menos - 1) >= 0.3 * largo - 6


def error_medio(estima, puntos, veces):
    return fmean(abs(estima(puntos, s) - math.pi) for s in range(veces))


def error_exacto(puntos):
    """Lo que se equivoca de media, sumando todas las lluvias posibles con su probabilidad."""
    dentro = math.pi / 4

    def probabilidad(k):
        formas = math.lgamma(puntos + 1) - math.lgamma(k + 1) - math.lgamma(puntos - k + 1)
        return math.exp(formas + k * math.log(dentro) + (puntos - k) * math.log(1 - dentro))

    return sum(probabilidad(k) * abs(4 * k / puntos - math.pi) for k in range(puntos + 1))


def test_cuanto_se_equivoca_la_lluvia():
    """La tabla de «Cuánto fiarse», y lo que se dice de las variantes."""
    texto = next(FICHAS.glob("3-*.md")).read_text()
    gotas, errores = (
        [celda.strip() for celda in re.search(rf"^\| {fila} \|(.+)\|$", texto, re.M)[1].split("|")]
        for fila in ("Gotas", "Error")
    )
    for cuantas, error in zip(gotas, errores, strict=True):
        cifras = len(error.split(",")[1])
        exacto = error_exacto(int(cuantas.replace("\u00a0", "")))
        assert abs(exacto - float(error.replace(",", "."))) <= 0.51 * 10**-cifras, cuantas
    lluvia = error_medio(estimar_pi, 1000, 600)
    assert lluvia == pytest.approx(error_exacto(1000), rel=0.1)
    assert 0.45 < error_medio(estimar_pi_por_alturas, 1000, 600) / lluvia < 0.65
    assert abs(estimar_pi_en_rejilla(1000) - math.pi) == pytest.approx(0.005, abs=0.001)


def test_el_margen_acierta_95_de_cada_100():
    dentro = 0
    for semilla in range(1000):
        sale, margen = estimar_pi_con_margen(1000, semilla)
        dentro += abs(sale - math.pi) <= margen
    assert 930 <= dentro <= 970


def test_resumir_dice_lo_que_dice_la_libreria():
    suerte = random.Random(8)
    for largo in range(1, 25):
        datos = [suerte.randint(0, 50) for _ in range(largo)]
        media, desviacion, del_medio = resumir(datos)
        assert media == pytest.approx(fmean(datos)) and desviacion == pytest.approx(pstdev(datos))
        assert del_medio == sorted(datos)[largo // 2]
        if largo % 2:
            assert del_medio == median(datos)


def test_cuanto_se_aleja_un_paseo():
    assert abs(fmean(paseo(400, s)[-1] for s in range(500))) < 2
    for pasos in (25, 100, 400):
        assert distancia_tipica(pasos, 2000, 1) == pytest.approx(math.sqrt(pasos), rel=0.06)
    suma = Counter(paseo(4, s)[-1] for s in range(8000))
    for lugar, maneras in donde_acaba(4).items():
        assert suma[lugar] / 500 == pytest.approx(maneras, rel=0.15)
    assert {final_de_paseo(5, s) % 2 for s in range(60)} == {1}


def rachas(camino):
    larga = ahora = 0
    antes = None
    for a, b in zip(camino, camino[1:], strict=False):
        ahora = ahora + 1 if b - a == antes else 1
        larga, antes = max(larga, ahora), b - a
    return larga


def test_lo_que_se_cuenta_de_las_rachas_y_de_ir_en_cabeza():
    caminos_de_cien = [paseo(100, s) for s in range(4000)]
    assert fmean(rachas(c) >= 5 for c in caminos_de_cien) == pytest.approx(0.97, abs=0.01)
    delante = [sum(x > 0 for x in c[1:]) / 100 for c in caminos_de_cien]
    assert fmean(not 0.1 <= d <= 0.9 for d in delante) == pytest.approx(0.41, abs=0.03)
    assert fmean(0.45 < d < 0.55 for d in delante) == pytest.approx(0.06, abs=0.02)


TEXTO = "el gato ve al ratón . el ratón ve al gato . el gato duerme ."


def test_la_cadena_se_parece_al_texto_y_olvida_el_comienzo():
    palabras = TEXTO.split()
    sigue = {}
    for una, otra in zip(palabras, [*palabras[1:], "el"], strict=True):
        sigue.setdefault(una, []).append(otra)
    veces = {una: cuantas / len(palabras) for una, cuantas in Counter(palabras).items()}
    camino = encadenar(sigue, "el", 40_000, 1)
    for una, otra in zip(camino, camino[1:], strict=False):
        assert otra in sigue[una]
    for desde in sigue:
        for palabra, parte in repartir_gente(sigue, desde, 60).items():
            assert parte == pytest.approx(veces[palabra], abs=1e-3)
    for palabra, cuantas in Counter(camino).items():
        assert cuantas / len(camino) == pytest.approx(veces[palabra], abs=0.01)


def igual_dia(gente, cuantos):
    """La probabilidad de que `cuantos` o más compartan día, contando los repartos uno a uno."""
    # Repartos de gente en días sin que ninguno llegue, por el número de personas ya puestas.
    formas = [1.0] + [0.0] * gente
    for _ in range(365):
        formas = [
            sum(formas[n - k] / math.factorial(k) for k in range(min(cuantos, n + 1)))
            for n in range(gente + 1)
        ]
    return 1 - formas[gente] * math.factorial(gente) / 365**gente


def test_los_cumpleanos_del_cierre():
    assert igual_dia(23, 2) == pytest.approx(0.507, abs=0.001)
    assert igual_dia(30, 2) == pytest.approx(0.706, abs=0.001)
    assert round(10 * igual_dia(116, 3), 1) == 8.0
    texto = next(c for c in CIERRES if c.parent.name == "etapa-14").read_text()
    # No es casualidad de una semilla: con otras sale lo mismo.
    solucion = bloque(texto, "solucion")
    for semilla in (1, 2, 3):
        ambiente = {nombre: getattr(algoritmos, nombre) for nombre in algoritmos.__all__}
        exec(solucion.replace("2027", str(semilla)), ambiente)
        assert ambiente["respuesta"] == 8


def test_el_amigo_invisible_baraja_unas_tres_veces_de_media():
    """Da igual el tamaño del grupo, y una de cada cuatro veces hacen falta más de tres."""
    for gente in (4, 10, 30):
        suerte = random.Random(gente)
        veces = []
        for _ in range(4000):
            nombres, cuantas = list(range(gente)), 1
            while any(a == b for a, b in enumerate(barajar(nombres, suerte.random()))):
                cuantas += 1
            veces.append(cuantas)
        assert 2.4 < sum(veces) / len(veces) < 3


def test_con_veinte_paginas_casi_dos_de_cada_tres_personas_ven_una_lenta():
    assert 0.6 < 1 - 0.95**20 < 2 / 3
