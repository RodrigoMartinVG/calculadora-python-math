"""Cómo se ven los valores que se leen mejor de otra manera. Aquí, sin librerías de fuera."""

import csv
import io
import json
import subprocess
from pathlib import Path

import pytest
import vistas

FILAS = [{"dia": "lunes", "total": 20}, {"dia": "martes", "total": 5.5}]


def ver(valor):
    return vistas.vista(valor, repr(valor))


def test_lo_corriente_no_necesita_vista():
    for valor in (5, "hola", [1, 2], [[1, 2], [3, 4]], {"a": 1}, [], [{}], None, object()):
        assert ver(valor) is None


def test_una_lista_de_diccionarios_es_una_tabla(ejecutar):
    esperada = {
        "columnas": [{"nombre": "dia", "numero": False}, {"nombre": "total", "numero": True}],
        "filas": [["lunes", "20"], ["martes", "5.5"]],
        "indice": None,
        "medida": [2, 2],
    }
    assert ver(FILAS) == {"tabla": esperada}
    r = ejecutar(f"filas = {FILAS}\nfilas")
    assert (r["valor"], r["vista"]) == (str(FILAS), {"tabla": esperada})
    assert ejecutar("filas = 3")["vista"] is None


def test_si_las_claves_cambian_no_es_una_tabla():
    assert ver([{"a": 1}, {"b": 2}]) is None
    assert ver([{"a": 1}, {"a": 2, "b": 3}]) is None
    assert ver([{"a": 1}, 5]) is None


def test_de_una_tabla_grande_se_trae_un_trozo():
    grande = [{f"c{j}": "x" * 1000 for j in range(80)} for _ in range(500)]
    tabla = ver(grande)["tabla"]
    assert tabla["medida"] == [500, 80]
    assert (len(tabla["filas"]), len(tabla["filas"][0])) == (200, 50)
    assert len(tabla["columnas"]) == 50
    assert len(tabla["filas"][0][0]) == 200


def test_un_valor_que_no_se_deja_mirar_no_estropea_nada(ejecutar):
    codigo = "class Rara:\n    def __str__(self):\n        return 1 / 0\n[{'a': Rara()}]"
    r = ejecutar(codigo)
    assert r["error"] is None and r["valor"] and r["vista"] is None


def test_import_con_asterisco_no_llena_la_memoria(ejecutar):
    def de(codigo, archivos=None):
        nombres = ejecutar(codigo, archivos)["nombres"]
        return {n["nombre"]: n["traido"] for n in nombres}

    definido = de("from math import *\nx = sqrt(4)\ndef f(x):\n    return x")
    assert definido["sqrt"] == definido["pi"] == "math"
    assert definido["x"] is definido["f"] is None
    assert de("pi = 3")["pi"] is None  # ahora es suyo
    # Un archivo propio es de quien escribe, se traiga como se traiga.
    assert de("from areas import *", {"areas.py": "def area(x):\n    return x"})["area"] is None
    assert de("from math import floor")["floor"] == "math"  # ya estaba, con las demás


def test_sin_matplotlib_no_hay_svg(pedir):
    assert pedir("svg", "nada") is None


CSV = {
    "comas": "a,b\n1,2\n3,4\n",
    "puntos y coma": "día;precio\nlunes;1,5\nmartes;2,75\n",
    "tabuladores": "a\tb\n1\t2",
    "comillas": 'a,b\n"uno, dos","dijo ""hola"""\n"varias\nlíneas",x\n',
    "casillas vacías": "a,b,c\n1,,3\n,,\n",
    "final de Windows": "a,b\r\n1,2\r\n",
    "líneas en blanco": "a,b\n\n1,2\n\n",
    "comilla suelta": 'a,b\n5" de largo,2\n',
    "sin cerrar": 'a,b\n"uno,2\n',
    "filas desiguales": "a,b\n1\n1,2,3\n",
    "de pandas": ",a,b\n0,1,2\n",
}


@pytest.mark.parametrize("nombre", CSV)
def test_la_web_lee_un_csv_igual_que_python(nombre):
    """`src/lib/csv.ts` dibuja la tabla sin encender Python: tiene que ver lo mismo."""
    raiz = Path(__file__).parent.parent
    texto = CSV[nombre]
    programa = (
        "const { leerCsv } = await import(process.argv[1]);"
        "const { separador, conNombres, columnas, filas } = leerCsv(process.argv[2]);"
        "console.log(JSON.stringify([separador, conNombres, columnas.map(c => c.nombre), filas]))"
    )
    ruta = str(raiz / "src/lib/csv.ts")
    orden = ["node", "--input-type=module", "-e", programa, ruta, texto]
    salida = subprocess.run(orden, capture_output=True, text=True, check=True).stdout
    separador, con_nombres, columnas, filas = json.loads(salida)
    suyas = list(csv.reader(io.StringIO(texto, newline=""), delimiter=separador))
    suyas = [fila for fila in suyas if len(fila) > 1 or fila and fila[0]]
    assert con_nombres
    assert columnas[: len(suyas[0])] == suyas[0]
    assert filas == suyas[1:]
