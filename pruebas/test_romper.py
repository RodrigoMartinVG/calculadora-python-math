"""«Rómpelo»: funciones que aciertan en los casos que se enseñan y fallan en otros."""

import itertools
import random
import re

import motor
import pytest
from test_fichas import PROBLEMAS, RUTAS, Ficha, campos

ETAPA_1 = [ruta for ruta in RUTAS if ruta.parent.name == "etapa-1"]


@pytest.fixture(params=RUTAS, ids=lambda ruta: ruta.stem)
def ficha(request):
    return Ficha(request.param)


def romper(ficha, datos):
    vale = campos(ficha.romper["rompe"]).get("vale", "True").split(" | ")[0]
    rota, funcion = ficha.romper["rota"], ficha.datos["funcion"]
    return motor.pedir_romper(rota, ficha.fuente, funcion, datos, vale)


def test_acierta_en_los_casos_que_se_ensenan(ficha):
    datos = campos(ficha.romper["rompe"])
    casos = motor.separar_casos(datos["casos"])
    assert len(casos) >= 3
    for expresion, esperado in casos:
        funcion = ficha.datos["funcion"]
        # De una clase se escribe la expresión entera.
        entera = motor.es_clase(ficha.fuente, funcion)
        dado = romper(ficha, expresion if entera else expresion[len(funcion) + 1 : -1])
        assert dado["bien"], expresion
        # Se enseñan como si ya se hubieran probado: tienen que estar escritos igual.
        assert (dado["expresion"], dado["resultado"]) == (expresion, esperado)


def test_se_rompe_con_los_datos_que_se_dan(ficha):
    datos = campos(ficha.romper["rompe"])
    dado = romper(ficha, datos["rompe"])
    assert dado["mal"] is None and not dado["bien"]
    pistas = re.findall(r"^pista: (.+)$", ficha.romper["rompe"], re.M)
    assert len(pistas) == 2
    assert not any(datos["rompe"] in pista for pista in pistas)


def test_en_la_etapa_1_se_elige_entre_cuatro():
    for ruta in RUTAS:
        datos = campos(Ficha(ruta).romper["rompe"])
        if ruta not in ETAPA_1:
            assert "candidatos" not in datos
            continue
        candidatos = datos["candidatos"].split("; ")
        assert len(candidatos) == 4
        fallan = [c for c in candidatos if not romper(Ficha(ruta), c).get("bien")]
        assert fallan == [datos["rompe"]]


def test_la_que_falla_no_es_siempre_la_ultima():
    """Que no se acierte por el sitio en el que está."""
    lugares = set()
    for ruta in ETAPA_1:
        datos = campos(Ficha(ruta).romper["rompe"])
        lugares.add(datos["candidatos"].split("; ").index(datos["rompe"]))
    assert len(lugares) >= 3


def test_en_la_etapa_1_el_primer_caso_propio_trae_los_datos():
    retos = []
    for ruta in ETAPA_1:
        bloques = Ficha(ruta).bloques
        retos.append((campos(bloques["cambiar"]), bloques["solucion"]))
    de_la_1 = {r["funcion"] for r, _ in retos}
    for problema in PROBLEMAS:
        if "tuyo" in problema.datos:
            retos.append((problema.datos, problema.solucion))
    # Los cinco retos, los veinte problemas, los seis mezclados y el escalón.
    assert len(retos) == 32 and len(de_la_1) == 5
    for datos, solucion in retos:
        casos = motor.separar_casos(datos["casos"])
        funcion = casos[0][0].split("(")[0]
        caso = motor.pedir_caso(solucion, funcion, datos["tuyo"], "None")
        assert caso["mal"] is None, funcion
        assert caso["expresion"] not in [expresion for expresion, _ in casos]
        # Se calcula de cabeza o en un papel.
        assert len(caso["esperado"]) <= 5, caso


def las_dos(nombre):
    """La función de la ficha y la que falla."""
    ruta = next(ruta for ruta in RUTAS if ruta.stem.endswith(nombre))
    una = Ficha(ruta)
    funciones = []
    for fuente in (una.fuente, una.romper["rota"]):
        ambiente = {}
        exec(f"from algoritmos import *\n{fuente}", ambiente)
        funciones.append(ambiente[una.datos["funcion"]])
    return funciones


def fallan(nombre, numeros):
    buena, rota = las_dos(nombre)
    return [n for n in numeros if rota(n) != buena(n)]


def test_lo_que_dice_la_explicacion_de_los_numeros():
    assert las_dos("potencia-rapida")[1](2, 6) == 2**4
    assert fallan("raiz-cuadrada-entera", range(2000)) == [1]

    factorizar = las_dos("factorizacion-por-tanteo")[0]
    repiten = [n for n in range(1, 500) if len(set(factorizar(n))) < len(factorizar(n))]
    assert fallan("factorizacion-por-tanteo", range(1, 500)) == repiten
    assert fallan("divisores-y-numeros-perfectos", range(1, 500)) == [1, *range(4, 500, 2)]
    assert fallan("criba-de-eratostenes", range(300)) == list(range(49, 300))

    buena, rota = las_dos("cambio-de-base-numerica")
    assert buena(255, 16) == "FF" and buena(100, 16) == rota(100, 16) == "64"
    buena, rota = las_dos("regla-de-horner")
    assert rota([1, 0, 2], 10) == 12 and buena([1, 0, 2], 10) == 102
    assert rota([0, 1, 2], 10) == buena([0, 1, 2], 10)


def test_lo_que_dice_la_explicacion_de_acercarse():
    buena, rota = las_dos("heron")
    for intento in (0.5, 1, 3, 4.4):  # si se queda corto, ni empieza
        assert rota(20, intento) == intento and round(buena(20, intento), 6) == 4.472136
    for intento in (4.5, 7, 300):
        assert rota(20, intento) == buena(20, intento)

    buena, rota = las_dos("flotante-por-dentro")
    assert (buena(1, 2, 4), rota(1, 2, 4)) == ("1000", "0111")
    for den in range(2, 40):
        for num in range(den):
            se_acaba = num > 0 and "1" not in buena(num, den, 60)[20:]
            assert (rota(num, den, 60) != buena(num, den, 60)) == se_acaba

    buena, rota = las_dos("biseccion")
    for cero in (0.3, 3, 7.9):

        def baja(x, cero=cero):
            return cero - x

        def sube(x, cero=cero):
            return x - cero

        assert rota(baja, 0, 8) == buena(baja, 0, 8)
        assert min(rota(sube, 0, 8), 8 - rota(sube, 0, 8)) < 1e-9  # acaba en un extremo


def test_lo_que_dice_la_explicacion_de_las_tablas():
    buena, rota = las_dos("triangulo-de-pascal")
    assert [len(rota(n)) for n in range(4)] == [2, 2, 2, 3]
    assert [len(buena(n)) for n in range(4)] == [0, 1, 2, 3]

    buena, rota = las_dos("vectores")
    assert buena([], []) == 0
    with pytest.raises(IndexError):
        rota([], [])

    rota = las_dos("suma-transpuesta-y-traza")[1]
    assert rota([[1, 2, 3], [4, 5, 6]]) == [[1, 4], [2, 5]]
    with pytest.raises(IndexError):
        rota([[1, 2], [3, 4], [5, 6]])

    # «Casi cualquier par de matrices la rompe.»
    buena, rota = las_dos("producto-de-matrices")
    azar = random.Random(1)
    pares = [
        [[[azar.randint(-9, 9) for _ in range(2)] for _ in range(2)] for _ in range(2)]
        for _ in range(500)
    ]
    assert sum(rota(a, b) != buena(a, b) for a, b in pares) > 490


def test_lo_que_dice_la_explicacion_de_las_listas():
    assert las_dos("busqueda-lineal-y-maximo")[1]([-5, -2, -8]) is None
    buena, rota = las_dos("busqueda-binaria")
    assert buena([7], 7) == 0 and rota([7], 7) is None
    for n in range(1, 300):  # «falla con más de la tercera parte»
        lista = list(range(n))
        assert sum(rota(lista, x) is None for x in lista) > n / 3

    rota = las_dos("orden-por-insercion")[1]
    for lista in itertools.permutations(range(5)):
        assert rota(lista)[0] == lista[0]
        assert (rota(lista) == sorted(lista)) == (lista[0] == 0)

    buena, rota = las_dos("sumas-acumuladas")
    for lista in itertools.product(range(4), repeat=4):
        assert rota(lista) == buena(lista)  # sin negativos siempre acierta
        assert rota([*lista, -2]) == buena([*lista, -2])  # y si es el último, también
    buena, rota = las_dos("subarreglo-maximo")
    assert (buena([4, -1, 5]), rota([4, -1, 5])) == (8, 5)
    assert rota([3, 0, 4]) == buena([3, 0, 4]) == 7  # solo corta en los negativos

    buena, rota = las_dos("mergesort")
    for lista in itertools.permutations(range(5)):
        lista = list(lista)
        assert set(rota(lista)) <= set(buena(lista))
        if lista == sorted(lista):
            assert rota(lista) == lista[:1]  # «solo queda la primera carta»
        assert (rota(lista) == sorted(lista)) == (len(rota(lista)) == len(lista))
