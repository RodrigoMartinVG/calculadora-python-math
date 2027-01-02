"""Las preguntas de repaso: otros números cada vez, y nunca los que ya salieron en la ficha."""

import re

import pytest
from motor import medir, texto
from test_fichas import RUTAS, Ficha, campos, separar_datos


@pytest.fixture(params=RUTAS, ids=lambda ruta: ruta.stem)
def ficha(request):
    return Ficha(request.param)


def con_datos(plantilla, ficha, juego):
    """Pone un juego de datos en los huecos de un texto, como hace la web."""
    nombres = re.findall(r"(\w+) = ", ficha.datos["entradas"])
    for nombre, dato in zip(nombres, separar_datos(juego), strict=True):
        plantilla = plantilla.replace(f"{{{nombre}}}", dato)
    return plantilla


def test_pregunta_con_otros_numeros(ficha):
    repaso = campos(ficha.bloques["repaso"])
    vistas = {campos(una)["comprobar"] for una in ficha.predicciones}
    juegos = repaso["con"].split("; ")
    assert len(juegos) >= 6 and len(set(juegos)) == len(juegos)
    respuestas = []
    for juego in juegos:
        orden = con_datos(repaso["comprobar"], ficha, juego)
        assert orden not in vistas
        respuestas.append(texto(medir(ficha.fuente, orden)))
        for parte in ("pregunta", "pista", "explicacion"):
            assert not re.search(r"\{\w+\}", con_datos(repaso[parte], ficha, juego))
    # Se escriben en un momento, y no se aciertan diciendo siempre lo mismo.
    assert all(re.fullmatch(r"\d{1,4}", respuesta) for respuesta in respuestas), respuestas
    assert len(set(respuestas)) >= 4, respuestas


def test_lo_que_dicen_las_explicaciones():
    """Las reglas que se dan para contestar sin ejecutar, comprobadas con cada juego de datos."""
    reglas = {
        "multiplicacion-campesina": lambda a, b: bin(a).count("1"),
        "potencia-rapida": lambda base, exp: exp.bit_length(),
        "raiz-por-el-metodo-de-heron": lambda x, lado: (lado + x // lado) // 2,
        "punto-flotante-por-dentro": lambda num, den, cuantas: num * 2**3 % den,
        "biseccion": lambda f, a, b: max(k for k in range(a, b, 2) if f(a) * f(k) > 0),
        "derivada-numerica": lambda f, x, h: (f(x + h) - f(x - h)) // (2 * h),
        "raiz-cuadrada-entera": lambda n: (n + 1).bit_length() - 1,
        "divisores-y-numeros-perfectos": lambda n: sum(n % d == 0 for d in range(1, n + 1)),
        "triangulo-de-pascal": lambda filas: sum(range(1, filas - 1)),
        "suma-transpuesta-y-traza": lambda a: len(a[0]),
        "producto-de-matrices": lambda a, b: len(a) * len(b[0]),
        "orden-por-insercion": lambda lista: sum(
            antes > x for i, x in enumerate(lista) for antes in lista[:i]
        ),
        "sumas-acumuladas": lambda lista: sum(lista[1:4]),
        "mergesort": lambda lista: 2 * len(lista) - 1,
    }
    for ruta in RUTAS:
        ficha = Ficha(ruta)
        if not (regla := reglas.pop(re.sub(r"^\d+-", "", ruta.stem), None)):
            continue
        repaso = campos(ficha.bloques["repaso"])
        for juego in repaso["con"].split("; "):
            datos = [eval(dato) for dato in separar_datos(juego)]
            orden = con_datos(repaso["comprobar"], ficha, juego)
            assert medir(ficha.fuente, orden) == regla(*datos), orden
    assert not reglas
