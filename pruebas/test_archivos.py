"""Los archivos de quien escribe: se importan, se ejecutan y reciben funciones."""

import base64
import io
import json
import subprocess
import sys
import zipfile

import motor
import pytest
from test_cuaderno import nombres

AREAS = "def area(lado):\n    return lado * lado\n"


def test_un_bloque_importa_un_archivo(ejecutar):
    r = ejecutar("from areas import area\narea(3)", {"areas.py": AREAS})
    assert (r["valor"], r["archivos"]) == ("9", {})
    # Al cambiarlo, lo ya importado sigue igual hasta que se repite el import.
    otra = {"areas.py": AREAS.replace("lado * lado", "lado + 1000")}
    assert ejecutar("area(3)", otra)["valor"] == "9"
    assert ejecutar("from areas import area\narea(3)", otra)["valor"] == "1003"
    # Y al borrarlo ya no se puede importar.
    assert ejecutar("import areas", {})["error"]["tipo"] == "ModuleNotFoundError"


def test_un_cambio_del_mismo_tamano_y_en_el_mismo_segundo_se_nota(ejecutar):
    """Python solo compara el tamaño y la hora para saber si vale lo que tenía preparado."""
    for n in range(1, 9):
        r = ejecutar("from uno import x\nx", {"uno.py": f"x = {n}\n"})
        assert r["valor"] == str(n)


def test_un_archivo_usa_otro(ejecutar):
    cubos = "from areas import area\ndef cubo(lado):\n    return lado * area(lado)\n"
    archivos = {"areas.py": AREAS, "cubos.py": cubos}
    assert ejecutar("from cubos import cubo\ncubo(2)", archivos)["valor"] == "8"
    archivos["areas.py"] = "def area(lado):\n    return 10\n"
    assert ejecutar("from cubos import cubo\ncubo(2)", archivos)["valor"] == "20"


def test_un_archivo_puede_llamarse_como_uno_de_dentro(ejecutar):
    for nombre in ("motor", "cuaderno", "pasar", "pasos", "carpeta", "colores"):
        r = ejecutar(f"import {nombre}\n{nombre}.x", {f"{nombre}.py": "x = 5\n"})
        assert r["valor"] == "5"


def test_ejecutar_un_archivo_entero(pedir):
    pedir("ejecutar", "x = 1", 1, {})
    archivo = "y = 2\nif __name__ == '__main__':\n    print('hola', 'x' in globals())\ny"
    r = pedir("ejecutar_archivo", "hola.py", {"hola.py": archivo})
    assert (r["salida"], r["valor"], r["error"]) == ("hola False\n", None, None)
    assert nombres(r) == {"x": "1"}  # lo suyo no llega al cuaderno
    codigo = "import runpy\ndatos = runpy.run_path('hola.py')\ndatos['y']"
    assert pedir("ejecutar", codigo, 2, {"hola.py": archivo})["valor"] == "2"


def test_donde_falla_un_archivo(ejecutar, pedir):
    def lugar(error):
        return error["archivo"], error["linea"], error["bloque"], error["dentro"]

    archivos = {"mal.py": "def f(x):\n    y = 1\n    return y / x\n", "roto.py": "x = 1\ny = (\n"}
    assert lugar(ejecutar("from mal import f\nf(0)", archivos)["error"]) == (
        "mal.py",
        3,
        None,
        None,
    )
    assert lugar(ejecutar("import roto", archivos)["error"]) == ("roto.py", 2, None, None)
    r = pedir("ejecutar_archivo", "a.py", {"a.py": "from algoritmos import mcd\nmcd('a', 2)"})
    assert lugar(r["error"]) == ("a.py", 2, None, "mcd")
    assert lugar(ejecutar("x = 1\neval('1 +')")["error"]) == (None, 2, 3, None)


def test_lo_que_escribe_un_programa_es_un_archivo_mas(ejecutar):
    datos = {"datos.txt": "3\r\n4\n"}
    r = ejecutar("open('datos.txt').read().split()", datos)
    assert (r["valor"], r["archivos"]) == ("['3', '4']", {})
    r = ejecutar("with open('nuevo.txt', 'w') as f:\n    n = f.write('hola')", datos)
    assert r["archivos"] == {"nuevo.txt": "hola"}
    datos["nuevo.txt"] = "hola"
    r = ejecutar("import os\nos.remove('datos.txt')\nopen('nuevo.txt', 'a').write('!')", datos)
    assert r["archivos"] == {"nuevo.txt": "hola!", "datos.txt": None}
    # Ni lo que no es texto ni lo enorme se guardan.
    datos = {"nuevo.txt": "hola!"}
    for nombre, escribe in (("foto", "bytes([255, 254])"), ("foto.txt", "b'a' * 2_000_000")):
        r = ejecutar(f"n = open('{nombre}', 'wb').write({escribe})", datos)
        # Se dice una vez, y no en cada bloque que venga detrás.
        assert (r["archivos"], r["sin_guardar"]) == ({}, [nombre])
    r = ejecutar("open('foto', 'rb').read()", datos)
    assert (r["valor"], r["sin_guardar"]) == ("b'\\xff\\xfe'", [])


def test_avisa_de_un_archivo_que_cambio_despues_de_importarlo(ejecutar):
    antes, ahora = {"areas.py": "def f():\n    return 2"}, {"areas.py": "def f():\n    return 9"}
    assert ejecutar("import areas\nfrom areas import f\nf()", antes)["atrasados"] == []
    for usa in ("areas.f()", "f()"):
        r = ejecutar(usa, ahora)
        assert (r["valor"], r["atrasados"]) == ("2", ["areas.py"]), usa
    assert ejecutar("1 + 1", ahora)["atrasados"] == []
    r = ejecutar("from areas import f\nf()", ahora)
    assert (r["valor"], r["atrasados"]) == ("9", [])


def guardar(contenido, codigo):
    return json.loads(motor.atender("guardar", json.dumps([contenido, codigo])))


def test_guardar_una_funcion_de_una_ficha():
    mcm = "def mcm(a, b):\n    return a // mcd(a, b) * b"
    r = guardar("", mcm)
    assert r["contenido"] == f"from algoritmos import mcd\n\n\n{mcm}\n"
    assert (r["nombres"], r["cambiadas"], r["faltan"]) == (["mcm"], [], [])
    r = guardar(r["contenido"], "def raiz_cubica(n):\n    return raiz(n)")
    assert r["contenido"].startswith(
        "from algoritmos import mcd\nfrom algoritmos import raiz\n\n\n"
    )
    # La que ya estaba se cambia en su sitio, y lo demás no se toca.
    otra = "# la mía\ndef mcm(a, b):\n    return a * b"
    r = guardar(r["contenido"], otra)
    assert r["cambiadas"] == ["mcm"]
    assert r["contenido"].count("def mcm") == 1
    assert r["contenido"].index("# la mía") < r["contenido"].index("def raiz_cubica")
    assert guardar("x = (\n", mcm) == {"linea": 1}
    r = guardar('"""Mis funciones."""\n', "CIFRAS = '01'\n\n\ndef f(n):\n    return CIFRAS[n]")
    assert r["faltan"] == []
    espacio = {}
    exec(r["contenido"], espacio)
    assert espacio["f"](1) == "1"


def test_pasar_un_bloque_a_un_archivo(ejecutar, pedir):
    ejecutar("import math as m\nfrom fractions import Fraction\ntasa = 3")
    area = "def area(r):\n    return m.pi * r ** 2 * tasa"
    mitad = "def mitad(x):\n    return Fraction(x, 2)"
    bloque = f"{area}\n\narea(2)\n\n{mitad}"
    assert pedir("separar", bloque) == {"linea": None, "nombres": ["area", "mitad"]}
    r = pedir("pasar_a", bloque, "geometria.py", "")
    assert r["bloque"] == "from geometria import area, mitad\n\narea(2)"
    assert r["contenido"].startswith(
        "from fractions import Fraction\nimport math as m\n\n\ndef area"
    )
    assert r["faltan"] == ["tasa"]
    assert pedir("separar", "area(2)")["nombres"] == []
    assert pedir("separar", "x = (")["linea"] == 1
    # Con lo que falta puesto, el archivo y el bloque funcionan.
    archivos = {"geometria.py": r["contenido"] + "\ntasa = 0\n"}
    assert ejecutar(r["bloque"], archivos)["valor"] == "0.0"


@pytest.mark.parametrize("trae", ["from algoritmos import *", "from algoritmos import mcd"])
def test_no_repite_lo_que_ya_se_importa(trae):
    r = guardar(f"{trae}\n", "def mcm(a, b):\n    return a // mcd(a, b) * b")
    assert r["contenido"].count("import") == 1


def test_el_cuaderno_se_baja_con_sus_archivos(pedir, tmp_path):
    codigo = "from algoritmos import *\nfrom areas import area\nprint(area(3), mcd(48, 18))"
    zip = pedir("empaquetar", codigo, {"areas.py": AREAS})
    zipfile.ZipFile(io.BytesIO(base64.b64decode(zip))).extractall(tmp_path)
    orden = [sys.executable, "cuaderno.py"]
    assert subprocess.run(orden, cwd=tmp_path, capture_output=True).stdout.split() == [b"9", b"6"]


def test_lo_que_se_escribe_en_una_ficha_puede_usar_archivos_propios(pedir):
    archivos = {"mis_funciones.py": "def doble(a):\n    return 2 * a\n"}
    codigo = "from mis_funciones import doble\n\ndef cuatro_veces(a):\n    return doble(doble(a))"
    casos = "cuatro_veces(3) = 12; cuatro_veces(0) = 0"
    assert all(caso["bien"] for caso in motor.pedir_casos(codigo, casos, archivos))
    archivos["mis_funciones.py"] = "def doble(a):\n    return 3 * a\n"
    assert not motor.pedir_casos(codigo, casos, archivos)[0]["bien"]
    assert motor.pedir_casos(codigo, casos, {})[0]["error"]["tipo"] == "ModuleNotFoundError"
