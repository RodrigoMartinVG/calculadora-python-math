"""Todo lo que afirma una ficha se ejecuta para comprobar que es cierto."""

import re
from pathlib import Path

import motor
import pytest

RAIZ = Path(__file__).parent.parent
PASOS = ["A mano", "Predecir", "Ejecutar", "Entender", "Cambiar", "Llevar al límite"]
RUTAS = sorted((RAIZ / "fichas").glob("etapa-*/*.md"))


def campos(bloque):
    return dict(re.findall(r"^([\w-]+): (.+)$", bloque, re.M))


class Ficha:
    def __init__(self, ruta):
        self.contenido = ruta.read_text()
        self.datos = campos(self.contenido.split("\n## ")[0])
        self.bloques = dict(re.findall(r"```([\w-]+)\n(.*?)\n```", self.contenido, re.S))
        modulo = RAIZ / "algoritmos" / f"{ruta.parent.name.replace('-', '_')}.py"
        self.fuente = motor.extraer(modulo.read_text(), self.datos["funcion"])


@pytest.fixture(params=RUTAS, ids=lambda ruta: ruta.stem)
def ficha(request):
    return Ficha(request.param)


def test_hay_fichas_y_sus_nombres_no_se_repiten():
    nombres = [re.sub(r"^\d+-", "", ruta.stem) for ruta in RUTAS]
    assert nombres and len(nombres) == len(set(nombres))


def test_tiene_los_seis_pasos(ficha):
    assert re.findall(r"^## (.+)$", ficha.contenido, re.M) == PASOS


def test_explica_todas_las_lineas(ficha):
    explicadas = [int(n) for n in re.findall(r"^(\d+): ", ficha.bloques["lineas"], re.M)]
    assert explicadas == list(range(1, len(ficha.fuente.split("\n")) + 1))


def test_la_prediccion_es_correcta(ficha):
    prediccion = campos(ficha.bloques["predecir"])
    assert str(motor.medir(ficha.fuente, prediccion["comprobar"])) == prediccion["respuesta"]


def test_el_ejemplo_funciona_y_el_invariante_no_cambia(ficha):
    entradas = [entrada.split(" = ")[1] for entrada in ficha.datos["entradas"].split(", ")]
    invariante = ficha.datos.get("invariante")
    r = motor.pedir_pasos(
        ficha.fuente, ficha.datos["funcion"], entradas, invariante, ficha.datos.get("observar")
    )
    assert r["resultado"] is not None
    if invariante:
        assert len({vuelta["extra"] for vuelta in r["vueltas"]}) == 1


def test_la_solucion_pasa_y_el_inicio_no(ficha):
    casos = campos(ficha.bloques["cambiar"])["casos"]
    solucion = motor.pedir_casos(ficha.bloques["solucion"], casos)
    assert len(solucion) == len(motor.separar_casos(casos))
    assert all(caso["bien"] for caso in solucion)
    inicio = ficha.bloques.get("inicio", ficha.fuente)
    assert not all(caso["bien"] for caso in motor.pedir_casos(inicio, casos))


def test_los_casos_limite_son_ciertos(ficha):
    for linea in ficha.bloques["limite"].split("\n"):
        caso, comentario = linea.split(" | ")
        expresion, esperado = caso.rsplit(" = ", 1)
        e = motor.Ejecucion(ficha.fuente, expresion)
        if esperado == "LIMITE":
            assert e.detenido, expresion
            continue
        assert repr(e.valor) == repr(eval(esperado)), expresion
        dicho = re.search(r"([\d.]+|Dos) vueltas", comentario)
        if dicho:
            vueltas = 2 if dicho[1] == "Dos" else int(dicho[1].replace(".", ""))
            assert e.total_vueltas == vueltas, expresion
