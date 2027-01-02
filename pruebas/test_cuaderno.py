"""El laboratorio: bloques que se ejecutan uno detrás de otro en un mismo Python."""

import sys
import types
from functools import partial

import cuaderno


def nombres(resultado):
    return {n["nombre"]: n["texto"] for n in resultado["nombres"]}


def test_salida_y_valor(ejecutar):
    r = ejecutar("x = 5\nprint('hola')\nmcd(48, 18) + x")
    assert (r["salida"], r["valor"], r["error"]) == ("hola\n", "11", None)
    assert ejecutar("x = 6")["valor"] is None
    assert ejecutar("print(x)")["valor"] is None
    assert ejecutar("'texto'")["valor"] == "'texto'"
    assert ejecutar("")["error"] is None
    assert ejecutar("producto([[1, 2]], [[3], [4]])")["forma"] == "matriz"


def test_los_valores_se_quedan(ejecutar):
    ejecutar("a = 2")
    ejecutar("b = a + 1")
    r = ejecutar("a = 10")
    assert nombres(r) == {"a": "10", "b": "3"}  # b no se recalcula
    ejecutar("p = [1, 2]\nq = p")
    assert nombres(ejecutar("q.append(3)"))["p"] == "[1, 2, 3]"  # es la misma lista
    assert "a" not in nombres(ejecutar("del a"))


def test_un_fallo_deja_hecho_lo_anterior(ejecutar):
    r = ejecutar("print('antes')\nc = 1\n1 / 0\nd = 2")
    assert r["salida"] == "antes\n"
    assert nombres(r) == {"c": "1"}
    assert r["error"] == {
        "tipo": "ZeroDivisionError",
        "mensaje": "division by zero",
        "linea": 3,
        "bloque": 1,
        "archivo": None,
        "dentro": None,
        "tapada": None,
        "reservada": None,
    }


def test_un_nombre_que_no_se_puede_usar(ejecutar):
    """Una variable que tapa una función, y una palabra de Python usada como nombre."""
    ejecutar("sum = 3")
    assert ejecutar("total = sum([1, 2])")["error"]["tapada"] == "sum"
    ejecutar("del sum\nmcd = 5")
    assert ejecutar("mcd(4, 6)")["error"]["tapada"] == "mcd"
    assert ejecutar("v = [1]\nlen(v)\nv(0)")["error"]["tapada"] is None
    assert ejecutar("class = 3")["error"]["reservada"] == "class"
    assert ejecutar("for in in [1]:\n    pass")["error"]["reservada"] == "in"
    assert ejecutar("def from(a):\n    pass")["error"]["reservada"] == "from"
    assert ejecutar("a = = 3")["error"]["reservada"] is None


def test_lo_que_se_imprime_se_ve_mientras_se_ejecuta(ejecutar, monkeypatch):
    dicho = []
    monkeypatch.setattr(cuaderno, "decir", dicho.append)
    ejecutar("for n in range(3):\n    print(n, end=' ')\n    print('listo')")
    assert dicho == ["0 listo\n", "1 listo\n", "2 listo\n"]
    # Si imprime sin parar, no se manda cada línea.
    dicho.clear()
    salida = ejecutar("for n in range(5000):\n    print(n)")["salida"]
    assert len(dicho) < 300 and salida.startswith("".join(dicho))


def test_una_lista_enorme_no_se_describe_entera(ejecutar):
    r = ejecutar("v = [0] * 20_000_000\nlen(v)")
    assert r["valor"] == "20000000" and r["segundos"] < 5
    assert ejecutar("v")["valor"].startswith("[0, 0, 0")


def test_la_curva_de_una_funcion_que_se_llama_a_si_misma(pedir):
    """Con decimales, `factorial` no llega nunca a su caso base: no se insiste 400 veces."""
    codigo = "def fact(n):\n    return 1 if n == 0 else n * fact(n - 1)"
    dada = pedir("curva", codigo, "fact", 0.5, 4.5, 400)
    assert dada["error"]["tipo"] == "RecursionError" and len(dada["puntos"]) == 3


def test_donde_fallo(ejecutar):
    assert ejecutar("x = (1")["error"]["linea"] == 1
    ejecutar("def dividir(n):\n    return 1 / n")
    error = ejecutar("a = 1\ndividir(0)")["error"]
    assert (error["bloque"], error["linea"]) == (2, 2)  # donde está escrita la división
    error = ejecutar("a = 1\nb = 0\nmcd('a', 'b')")["error"]
    assert (error["bloque"], error["linea"], error["dentro"]) == (4, 3, "mcd")
    assert ejecutar("def f():\n    return f()\nf()")["error"]["tipo"] == "RecursionError"
    assert ejecutar("exit()")["error"]["tipo"] == "SystemExit"
    assert ejecutar("1 + 1")["valor"] == "2"


def test_se_puede_tapar_un_algoritmo_sin_estropear_los_demas(ejecutar):
    assert "mcd" in ejecutar("")["algoritmos"]
    r = ejecutar("def mcd(a, b):\n    return 0")
    assert "mcd" not in r["algoritmos"]
    assert nombres(r) == {"mcd": "mcd(a, b)"}
    # potencia_rapida y producto siguen usando los suyos
    ejecutar("def producto_escalar(u, v):\n    return 0")
    assert ejecutar("producto([[1, 2]], [[3], [4]])")["valor"] == "[[11]]"
    ejecutar("sum = 3")
    assert ejecutar("sum([1])")["error"]["tipo"] == "TypeError"
    assert ejecutar("del sum\nsum([1])")["valor"] == "1"


def test_lo_enorme_se_corta(ejecutar):
    r = ejecutar("for n in range(200):\n    print('x' * 1000)")
    assert len(r["salida"]) == cuaderno.MAX_SALIDA
    assert "cifras" in ejecutar("10 ** 5000")["valor"]
    r = ejecutar("largo = list(range(100000))\nlargo")
    assert len(r["valor"]) == cuaderno.MAX_SALIDA
    assert len(nombres(r)["largo"]) < 100


def test_describe_lo_definido(ejecutar):
    r = ejecutar(
        "import math\nf = 0.5\nA = [[1, 2], [3, 4]]\nd = {'a': 1}\n"
        "class Raro:\n    def __repr__(self): return 1 / 0\nr = Raro()\n_oculto = 1"
    )
    tipos = {n["nombre"]: (n["tipo"], n["texto"], n["forma"]) for n in r["nombres"]}
    assert tipos["math"] == ("module", "una librería", None)
    assert tipos["f"] == ("float", "0.5", "numero")
    assert tipos["A"] == ("list", "[[1, 2], [3, 4]]", "matriz")
    assert tipos["d"] == ("dict", "{'a': 1}", "diccionario")
    assert tipos["r"] == ("Raro", "un objeto Raro que no se puede escribir", None)
    assert "_oculto" not in tipos


def test_un_objeto_se_ve_por_dentro(ejecutar):
    r = ejecutar(
        "from fractions import Fraction\nm = Fraccion(2, 4)\np = Fraction(1, 2)\n"
        "class Cuenta:\n    def __init__(self, saldo):\n        self.saldo = saldo\n"
        "c = Cuenta(70)\nf = len\nx = 3"
    )
    dentro = {n["nombre"]: (n["texto"], n["guarda"]) for n in r["nombres"]}
    assert dentro["Cuenta"][0] == "una clase"
    assert dentro["m"] == ("1/2", {"num": "1", "den": "2"})
    assert dentro["c"] == ("Cuenta(saldo=70)", {"saldo": "70"})  # sin __repr__
    # De los de otras librerías no se enseña cómo están hechos, ni de una clase, lo que lleva.
    assert dentro["p"][1] is dentro["Cuenta"][1] is dentro["f"][1] is dentro["x"][1] is None


def test_comprobar_la_respuesta(ejecutar, pedir):
    assert pedir("comprobar", "168") == {"valor": None, "bien": False}
    ejecutar("respuesta = 167")
    assert pedir("comprobar", "168") == {"valor": "167", "bien": False}
    ejecutar("respuesta = 168")
    assert pedir("comprobar", "168")["bien"]
    ejecutar("respuesta = [6, 28]")
    assert pedir("comprobar", "[6, 28]")["bien"]
    # Una fracción vale igual con la tuya que con la de Python, y un decimal no.
    ejecutar("from fractions import Fraction\nrespuesta = Fraccion(25, 24)")
    assert pedir("comprobar", "25/24") == {"valor": "25/24", "bien": True}
    ejecutar("respuesta = Fraction(25, 24)")
    assert pedir("comprobar", "25/24")["bien"]
    ejecutar("respuesta = 25 / 24")
    assert not pedir("comprobar", "25/24")["bien"]


def test_mirar_no_deja_nada_definido(pedir, ejecutar):
    ejecutar("k = 3")
    r = pedir("mirar", "import random", "[[k * i for j in range(2)] for i in range(2)]")
    assert (r["valor"], r["forma"], r["error"]) == ("[[0, 0], [3, 3]]", "matriz", None)
    assert nombres(ejecutar("")) == {"k": "3"}
    assert pedir("mirar", "", "falta")["error"]["tipo"] == "NameError"


def test_mirar_no_cambia_los_numeros_al_azar_del_cuaderno(pedir, ejecutar):
    ejecutar("import random\nrandom.seed(5)")
    antes = pedir("mirar", "import random\nrandom.seed(1)", "random.random()")["valor"]
    assert antes == "0.13436424411240122"
    assert ejecutar("random.random()")["valor"] == "0.6229016948897019"


def test_mirar_no_deja_graficas_para_el_siguiente(pedir, ejecutar, monkeypatch):
    cerradas = []
    plt = types.SimpleNamespace(close=cerradas.append)
    monkeypatch.setitem(sys.modules, "_dibujar", types.SimpleNamespace(plt=plt))
    pedir("mirar", "", "1")
    assert cerradas == ["all"]


def test_resuelve_un_sistema(pedir):
    def resolver(filas, resultados):
        r = pedir("resolver", filas, resultados)
        return r["cuantas"], r["valores"]

    assert resolver([["2", "1"], ["1", "3"]], ["5", "10"]) == ("una", ["1", "3"])
    assert resolver([["0", "2"], ["3", "0"]], ["1", "1"]) == ("una", ["1/3", "1/2"])
    assert resolver([["0.1", "1/3"], ["1", "0"]], ["1", "0"]) == ("una", ["0", "3"])
    assert resolver([["1", "1"], ["2", "2"]], ["1", "3"]) == ("ninguna", [])
    assert resolver([["1", "1"], ["2", "2"]], ["1", "2"]) == ("infinitas", [])
    assert resolver([["1", "1"]], ["1"]) == ("infinitas", [])
    # Con más ecuaciones que incógnitas, puede haber una o ninguna.
    assert resolver([["1"], ["2"]], ["3", "6"]) == ("una", ["3"])
    assert resolver([["1"], ["2"]], ["3", "7"]) == ("ninguna", [])


def test_compara_dos_funciones(pedir, ejecutar):
    AZAR = "[random.random() for _ in range(n)]"
    r = pedir("comparar", "import random", AZAR, ["insercion(datos)", "sorted(datos)"], [20, 40])
    assert r["n"] == 40 and [fila[0] for fila in r["tiempos"]] == [20, 40]
    assert all(len(fila) == 3 and min(fila[1:]) >= 0 for fila in r["tiempos"])

    # La primera ordena la suya, y la segunda no se la encuentra ordenada.
    ejecutar("def primero(xs):\n    return xs[0]\ndef menor(xs):\n    xs.sort()\n    return xs[0]")
    r = pedir("comparar", "", "list(range(n, 0, -1))", ["menor(datos)", "primero(datos)"], [20])
    assert r == {"distintos": ["1", "4"], "n": 4}
    assert "TypeError" == pedir("comparar", "", "n", ["sum(datos)", "n"], [5])["error"]["tipo"]
    # Sumar en otro orden cambia la última cifra, y no por eso dan cosas distintas.
    r = pedir("comparar", "", "[0.1, 0.2, 0.3]", ["sum(datos)", "sum(datos[::-1])"], [5])
    assert r["n"] == 5


def test_comparar_se_para_antes_de_tardar_demasiado(pedir, ejecutar):
    ejecutar("def lenta(n):\n    return 1 if n < 2 else lenta(n - 1) + lenta(n - 2)")
    r = pedir("comparar", "", "n", ["lenta(n)", "lenta(n)"], [200, 400])
    assert r["tiempos"] == [] and 8 <= r["n"] <= 32


def test_lo_que_no_termina_se_para(pedir, ejecutar, monkeypatch):
    monkeypatch.setattr("pasos.MAX_SEGUNDOS", 0.2)
    ejecutar("def eterna(x):\n    while True:\n        x += 1")
    assert pedir("mirar", "", "[eterna(n) for n in range(3)]")["error"]["tipo"] == "Basta"
    curva = pedir("curva", "def f(x):\n    return eterna(x)", "f", 0, 1, 2)
    assert curva["puntos"] == [] and curva["error"]["tipo"] == "Basta"
    r = pedir("comparar", "", "n", ["abs(n)", "eterna(n)"], [100])
    assert r["error"]["tipo"] == "Basta"
    assert sys.gettrace() is None
    assert ejecutar("1 + 1")["valor"] == "2"


def test_una_curva(pedir, ejecutar):
    ejecutar("def doble(x):\n    return 2 * x")
    r = pedir("curva", "def f(x):\n    return doble(x) + 1", "f", -1, 1, 4)
    assert r == {"puntos": [[-1, -1], [-0.5, 0], [0, 1], [0.5, 2], [1, 3]], "error": None}
    # Donde no existe hay un hueco, y los demás puntos se dibujan igual.
    puntos = pedir("curva", "def f(x):\n    return 1 / x", "f", -1, 1, 2)["puntos"]
    assert puntos == [[-1, -1], [0, None], [1, 1]]
    assert pedir("curva", "def f(x):\n    return y", "f", 0, 1, 2)["error"]["tipo"] == "NameError"
    assert pedir("curva", "def f(x):\n    return 'a'", "f", 0, 1, 2)["error"]
    assert "f" not in nombres(ejecutar(""))


def test_cronometrar_mide_dos_llamadas_y_dice_si_dan_lo_mismo(pedir):
    cronometrar = partial(pedir, "cronometrar")
    r = cronometrar("import math", "a = 10**n\nb = 6", ["mcd(a, b)", "math.gcd(a, b)"], 20)
    assert r["iguales"] and len(r["tiempos"]) == 2 and min(r["tiempos"]) > 0
    assert cronometrar("", "", ["n / 3 * 3", "n"], 7)["iguales"]
    assert not cronometrar("", "", ["n + 1", "n"], 3)["iguales"]
    assert cronometrar("", "", ["raiz('30')", "5"], 1)["error"]["tipo"] == "TypeError"
    assert cronometrar("import no_hay", "", ["1", "1"], 1)["error"]["tipo"] == "ModuleNotFoundError"
    # La primera vez puede tardar mucho. Aun así, se repite hasta que haya algo que medir.
    lenta = """import time
veces = []
def una_vez():
    veces or time.sleep(0.03)
    veces.append(1)
    return True"""
    assert cronometrar(lenta, "", ["una_vez()", "len(veces) > 1000"], 1)["iguales"]
    # Los datos con los que se mide no quedan en la memoria.
    assert "a" not in nombres(pedir("ejecutar", "", 1, {}))


def test_lo_importado_se_distingue_de_lo_propio(ejecutar):
    codigo = """import math
import os.path as rutas
from math import pi, sqrt as raiz
from areas import lado
x = 5"""
    r = ejecutar(codigo, {"areas.py": "def lado(a):\n    return a"})
    suyos = {n["nombre"]: n["importado"] for n in r["nombres"]}
    assert suyos == {
        "math": True,
        "rutas": True,
        "pi": True,
        "raiz": True,
        "lado": False,  # es de un archivo propio
        "x": False,
    }
    # Si después se llama así otra cosa, ya es de quien escribe.
    r = ejecutar("pi = 3")
    assert {n["nombre"]: n["importado"] for n in r["nombres"]}["pi"] is False


def test_una_clase_sin_modulo_no_rompe_el_laboratorio(ejecutar):
    """Como `Function("y")` de sympy, con la que se escriben las ecuaciones diferenciales."""
    r = ejecutar('clase = type("y", (), {})\nclase.__module__ = None\nuna = clase()')
    assert r["error"] is None
    assert next(n for n in r["nombres"] if n["nombre"] == "una")["clases"] == [".y"]
