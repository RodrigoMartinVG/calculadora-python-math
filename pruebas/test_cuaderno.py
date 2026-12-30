"""El laboratorio: bloques que se ejecutan uno detrás de otro en un mismo Python."""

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
    }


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
    assert tipos["d"] == ("dict", "{'a': 1}", None)
    assert tipos["r"] == ("Raro", "no se puede mostrar", None)
    assert "_oculto" not in tipos


def test_comprobar_la_respuesta(ejecutar, pedir):
    assert pedir("comprobar", "168") == {"valor": None, "bien": False}
    ejecutar("respuesta = 167")
    assert pedir("comprobar", "168") == {"valor": "167", "bien": False}
    ejecutar("respuesta = 168")
    assert pedir("comprobar", "168")["bien"]
    ejecutar("respuesta = [6, 28]")
    assert pedir("comprobar", "[6, 28]")["bien"]


def test_mirar_no_deja_nada_definido(pedir, ejecutar):
    ejecutar("k = 3")
    r = pedir("mirar", "import random", "[[k * i for j in range(2)] for i in range(2)]")
    assert (r["valor"], r["forma"], r["error"]) == ("[[0, 0], [3, 3]]", "matriz", None)
    assert nombres(ejecutar("")) == {"k": "3"}
    assert pedir("mirar", "", "falta")["error"]["tipo"] == "NameError"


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
