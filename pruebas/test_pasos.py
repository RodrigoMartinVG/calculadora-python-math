"""Ver paso a paso: qué se anota al seguir una función o un bloque, y que no deja nada cambiado."""

import random

import pasos
import pytest

MEDIA = """def media(xs):
    total = 0
    for i in range(len(xs)):
        total = total + xs[i]
    return total / len(xs)
"""
FACTORIAL = """def factorial(n):
    if n == 0:
        return 1
    return n * factorial(n - 1)
"""


@pytest.fixture
def seguir(ejecutar, pedir):
    """Sigue algo después de ejecutar un bloque con lo que necesita."""

    def hacer(antes, codigo, nombre=None, archivos=None):
        if antes:
            assert ejecutar(antes, archivos)["error"] is None
        return pedir("seguir", codigo, nombre, archivos or {})

    return hacer


def recorrer(r):
    """Cada paso con todo lo que valen sus variables, y no solo lo que cambia."""
    valores = {}
    for paso in r["pasos"]:
        suyos = valores.setdefault(paso["marco"], {})
        suyos.update({k: v["texto"] for k, v in paso.get("cambian", {}).items()})
        for nombre in paso.get("quitan", []):
            del suyos[nombre]
        yield paso, dict(suyos)


def pruebas_de(r):
    """Cada condición y si se cumplió. En un `for`, su letra y si le quedaba algún valor."""
    pruebas = (paso["prueba"] for paso in r["pasos"] if "prueba" in paso)
    return [(p.get("condicion") or p["recorre"], p["si"]) for p in pruebas]


def test_una_funcion_linea_a_linea(seguir):
    r = seguir(MEDIA, "media([4, 6])", "media")
    vistos = list(recorrer(r))
    assert r["codigo"] == MEDIA.rstrip()
    assert [paso["linea"] for paso, _ in vistos] == [2, 3, 4, 3, 4, 3, 5, 5]
    assert vistos[0][1] == {"xs": "[4, 6]"}
    assert vistos[2][1] == {"xs": "[4, 6]", "total": "0", "i": "0"}
    assert vistos[-1][0]["devuelve"] == r["resultado"] == "5.0"
    assert r["pasos"][3]["cambian"].keys() == {"total"}  # solo lo que cambia
    assert r["bucle"] == [3, 4]
    assert r["posiciones"] == {"xs": [["i"], []]}
    assert pruebas_de(r) == [("i", True), ("i", True), ("i", False)]
    assert r["pasos"][0]["cambian"]["xs"]["casillas"] == ["4", "6"]


def test_los_datos_pueden_salir_de_la_memoria(seguir):
    r = seguir(MEDIA + "\nnotas = [1, 2, 3]", "media(notas) + 1", "media")
    assert r["resultado"] == "3.0"


def test_los_datos_son_los_que_escribe_el_bloque_aunque_ya_cambiaran(seguir, pedir):
    codigo = "def ordenar(lista):\n    lista.sort()\n    return lista\n"
    datos = "print('no se ve')\nxs = [3, 1]"
    seguir(f"{codigo}{datos}\nordenar(xs)", "ordenar(xs)", "ordenar")
    r = pedir("seguir", "ordenar(xs)", "ordenar", {}, datos)
    assert r["pasos"][0]["cambian"]["lista"]["texto"] == "[3, 1]"
    assert "escribe" not in r["pasos"][0]
    assert pedir("mirar", "", "xs")["valor"] == "[1, 3]"  # la memoria, como la dejó el bloque
    fallo = pedir("seguir", "ordenar(xs)", "ordenar", {}, "xs = nada")["error"]
    assert fallo["tipo"] == "NameError"


def test_las_condiciones_dicen_si_se_cumplen(seguir):
    codigo = """def signo(n):
    if n > 0:
        return 'mas'
    elif n < 0:
        return 'menos'
    else:
        return 'cero'
"""
    assert pruebas_de(seguir(codigo, "signo(3)", "signo")) == [("n > 0", True)]
    assert pruebas_de(seguir(codigo, "signo(-3)", "signo")) == [("n > 0", False), ("n < 0", True)]
    assert pruebas_de(seguir(codigo, "signo(0)", "signo")) == [("n > 0", False), ("n < 0", False)]


def test_un_while_que_es_lo_ultimo(seguir):
    codigo = "def baja(n):\n    while n > 0:\n        n = n - 1\n"
    r = seguir(codigo, "baja(1)", "baja")
    assert pruebas_de(r) == [("n > 0", True), ("n > 0", False)]
    assert r["pasos"][-1]["devuelve"] == "None"


def test_un_if_en_una_sola_linea(seguir):
    codigo = "def f(n):\n    if n == 0: return 1\n    if n > 5: n = 5\n    return n\n"
    assert pruebas_de(seguir(codigo, "f(0)", "f")) == [("n == 0", True)]
    # Del segundo no se sabe por dónde fue, y no se dice.
    assert pruebas_de(seguir(codigo, "f(9)", "f")) == [("n == 0", False)]


def test_una_funcion_que_se_llama_a_si_misma(seguir):
    r = seguir(FACTORIAL, "factorial(2)", "factorial")
    assert r["marcos"] == [
        {"llamada": "factorial(2)", "padre": None},
        {"llamada": "factorial(1)", "padre": 0},
        {"llamada": "factorial(0)", "padre": 1},
    ]
    vueltas = [(p["marco"], p["devuelve"]) for p in r["pasos"] if "devuelve" in p]
    assert vueltas == [(2, "1"), (1, "1"), (0, "2")]
    assert [n["n"] for _, n in recorrer(r)] == list("221100012")


def test_lo_que_llama_por_dentro_cuenta_como_un_paso(seguir):
    codigo = (
        "def doble(x):\n    y = 2 * x\n    return y\n\ndef f(x):\n    a = doble(x)\n    return a\n"
    )
    r = seguir(codigo, "f(3)", "f")
    assert [p["linea"] for p in r["pasos"]] == [2, 3, 3]
    assert len(r["marcos"]) == 1


def test_lo_que_cambia_con_global_tambien_se_ve(seguir, pedir):
    codigo = "veces = 0\ndef sumar():\n    global veces\n    veces += 1\n    return veces\n"
    r = seguir(codigo, "sumar()", "sumar")
    assert [v["veces"] for _, v in recorrer(r)] == ["0", "1", "1"]
    assert pedir("mirar", "", "veces")["valor"] == "0"


def test_con_lru_cache_entra_aunque_ya_se_hubiera_calculado(seguir):
    codigo = """from functools import lru_cache

@lru_cache
def fib(n):
    if n < 2:
        return n
    return fib(n - 1) + fib(n - 2)

fib(6)"""
    r = seguir(codigo, "fib(3)", "fib")
    assert r["resultado"] == "2"
    assert r["codigo"].startswith("@lru_cache\ndef fib(n):")
    assert [m["llamada"] for m in r["marcos"]] == ["fib(3)", "fib(2)", "fib(1)", "fib(0)"]


def test_una_funcion_con_yield(seguir):
    codigo = "def baja(n):\n    while n:\n        yield n\n        n -= 1\n"
    r = seguir(codigo, "list(baja(2))", "baja")
    assert [p["entrega"] for p in r["pasos"] if "entrega" in p] == ["2", "1"]
    assert (r["resultado"], r["perezosa"], len(r["marcos"])) == ("[2, 1]", False, 1)
    r = seguir("", "baja(2)", "baja")
    assert (r["pasos"], r["perezosa"]) == ([], True)


def test_dice_donde_falla(seguir):
    codigo = """def ultimo(xs):
    try:
        xs[9]
    except IndexError:
        pass
    return xs[5]
"""
    r = seguir(codigo, "ultimo([1])", "ultimo")
    assert [(p["linea"], p["falla"]) for p in r["pasos"] if "falla" in p] == [(6, True)]
    assert (r["error"]["tipo"], r["resultado"]) == ("IndexError", None)


def test_lo_que_falla_antes_de_entrar(seguir):
    assert seguir(MEDIA, "media(nada)", "media")["error"]["tipo"] == "NameError"
    assert seguir("", "media()", "media")["error"]["tipo"] == "TypeError"
    assert seguir("", "media([1", "media")["error"]["tipo"] == "SyntaxError"
    assert seguir("", "nada(1)", "nada") == {"no": "falta"}
    r = seguir("", "1 + 1", "media")
    assert (r["pasos"], r["resultado"]) == ([], "2")


def test_lo_que_escribe_se_anota_en_su_paso(seguir):
    r = seguir("def f():\n    print('uno')\n    print('dos')\n", "f()", "f")
    assert [p.get("escribe") for p in r["pasos"]] == [None, "uno\n", "dos\n"]


def test_un_bucle_que_no_termina_se_para_y_deja_ver_sus_pasos(seguir, monkeypatch):
    monkeypatch.setattr(pasos, "MAX_SEGUNDOS", 0.3)
    r = seguir("def f(n):\n    while n > 0:\n        n = n + 1\n", "f(1)", "f")
    assert r["detenido"] and r["error"] is None and r["resultado"] is None
    assert len(r["pasos"]) == pasos.MAX_PASOS < r["total"]


def test_tambien_se_para_si_no_termina_otra_funcion(seguir, monkeypatch):
    monkeypatch.setattr(pasos, "MAX_SEGUNDOS", 0.3)
    codigo = "def g():\n    while True:\n        x = 1\n\ndef f():\n    try:\n        g()\n"
    assert seguir(codigo + "    except Exception:\n        pass\n", "f()", "f")["detenido"]


def test_los_dos_topes_que_se_dicen_en_los_documentos():
    assert (pasos.MAX_PASOS, pasos.MAX_SEGUNDOS) == (2000, 5)


# Un bloque suelto

SUMA = "total = 0\nfor n in datos:\n    if n > 1:\n        total += n\ntotal"


def test_un_bloque_suelto(seguir):
    r = seguir("datos = [1, 2]", SUMA)
    vistos = list(recorrer(r))
    assert [p["linea"] for p, _ in vistos] == [1, 2, 3, 2, 3, 4, 2, 5, 5]
    assert vistos[0][1] == {"datos": "[1, 2]"}
    assert vistos[-1][1] == {"datos": "[1, 2]", "total": "2", "n": "2"}
    assert (vistos[-1][0]["fin"], vistos[-1][0]["devuelve"]) == (True, "2")
    vueltas = [("n", True), ("n > 1", False), ("n", True), ("n > 1", True), ("n", False)]
    assert pruebas_de(r) == vueltas


def test_un_bloque_ya_ejecutado_no_empieza_con_los_valores_del_final(seguir):
    r = seguir("datos = [1, 2]\n" + SUMA, SUMA)
    vistos = list(recorrer(r))
    assert vistos[0][1] == {"datos": "[1, 2]"}
    assert vistos[1][1] == {"datos": "[1, 2]", "total": "0"}
    # Pero lo que se usa antes de darle valor sí se ve: es el de la memoria.
    r = seguir("k = 7", "for _ in range(2):\n    k += 1")
    assert next(recorrer(r))[1] == {"k": "7"}
    r = seguir("k = 7", "if True:\n    k = k * 2")
    assert next(recorrer(r))[1] == {"k": "7"}


def test_un_bloque_usa_las_funciones_de_la_memoria_con_sus_valores(seguir):
    r = seguir(
        "tope = 1\ndef cabe(n):\n    return n < tope", "tope = 9\nfor n in [5]:\n    r = cabe(n)\nr"
    )
    assert r["resultado"] == "True"
    assert "cabe" not in list(recorrer(r))[-1][1]


def test_un_bloque_que_falla(seguir):
    r = seguir("", "for n in [1, 0]:\n    x = 1 / n")
    assert [p["linea"] for p in r["pasos"] if p.get("falla")] == [2]
    assert r["error"]["tipo"] == "ZeroDivisionError"
    assert not any(p.get("fin") for p in r["pasos"])


# No deja nada cambiado


def test_la_memoria_queda_como_estaba(seguir, pedir):
    antes = """xs = [3, 1]
otra = xs
visto = {}
def ordenar(lista):
    global veces
    veces = 1
    apuntar(lista)
    lista.sort()
    return lista
def apuntar(lista):
    visto[len(lista)] = True
"""
    r = seguir(antes, "ordenar(xs) is otra", "ordenar")
    assert r["resultado"] == "True"  # en la copia siguen siendo la misma
    datos = {n["nombre"]: n["texto"] for n in pedir("definido")["nombres"]}
    assert (datos["xs"], datos["otra"], datos["visto"]) == ("[3, 1]", "[3, 1]", "{}")
    assert "veces" not in datos
    seguir("", "for i in range(2):\n    xs[i] = 0\n    nueva = 1")
    datos = {n["nombre"]: n["texto"] for n in pedir("definido")["nombres"]}
    assert datos["xs"] == "[3, 1]" and not {"i", "nueva"} & datos.keys()
    assert pedir("mirar", "", "xs is otra")["valor"] == "True"


def test_lo_que_no_se_puede_copiar_no_estorba(seguir, pedir):
    r = seguir("g = (n for n in [1, 2])\nxs = [1]", "for n in g:\n    xs.append(n)")
    assert r["error"] is None
    assert pedir("mirar", "", "xs")["valor"] == "[1]"


def test_ni_los_archivos_ni_el_azar(seguir, ejecutar):
    codigo = """for n in [1]:
    with open('a.txt', 'w') as f:
        f.write('x')
    random.random()"""
    random.seed(4)
    esperado = repr(random.random())
    ejecutar("import random\nrandom.seed(4)", {"a.txt": "mio"})
    assert seguir("", codigo, archivos={"a.txt": "mio"})["error"] is None
    r = ejecutar("open('a.txt').read(), random.random()", {"a.txt": "mio"})
    assert (r["valor"], r["archivos"]) == (f"('mio', {esperado})", {})


# De dónde sale el código


def test_se_sabe_que_funciones_se_pueden_seguir(ejecutar):
    codigo = """f = lambda x: x
async def g(): pass
from statistics import mean
from ops import mas
n = 1"""
    r = ejecutar(MEDIA + codigo, {"ops.py": "def mas(a):\n    return a + 1\n"})
    propias = {n["nombre"]: n["propia"] for n in r["nombres"]}
    assert propias == {
        "media": True,
        "f": False,
        "g": False,
        "mean": False,
        "mas": True,
        "n": False,
    }


def test_una_funcion_de_un_archivo(seguir):
    archivos = {"ops.py": "import math\n\n\ndef mas(a):\n    b = a + 1\n    return b\n"}
    r = seguir("from ops import mas", "mas(2)", "mas", archivos)
    assert (r["codigo"], r["resultado"]) == ("def mas(a):\n    b = a + 1\n    return b", "3")
    archivos["ops.py"] = "def mas(a):\n    return a + 1\n"
    assert seguir("", "mas(2)", "mas", archivos) == {"no": "cambio"}


def test_una_funcion_dentro_de_otra_y_dos_con_el_mismo_nombre(seguir):
    codigo = """def crear(k):
    def veces(x):
        r = k * x
        return r
    return veces
triple = crear(3)
def f(): return 1
def f(): return 2"""
    r = seguir(codigo, "triple(4)", "triple")
    assert r["codigo"] == "def veces(x):\n    r = k * x\n    return r"
    assert ([p["linea"] for p in r["pasos"]], r["resultado"]) == ([2, 3, 3], "12")
    assert seguir("", "f()", "f")["codigo"] == "def f(): return 2"


def test_los_algoritmos_de_la_libreria(seguir):
    r = seguir("", "mcd(48, 18)", "mcd")
    assert r["codigo"].startswith("def mcd(a, b):") and r["resultado"] == "6"
    assert all(p["linea"] > 1 for p in r["pasos"])


# Cómo se ve cada valor


def test_las_posiciones_salen_del_codigo(seguir):
    codigo = """def f(A, xs):
    for i, x in enumerate(xs):
        for j in range(2):
            A[i][j] = xs[j]
    return A
"""
    r = seguir(codigo, "f([[0, 0], [0, 0]], [1, 2])", "f")
    assert r["posiciones"] == {"A": [["i"], ["j"]], "xs": [["i", "j"], []]}
    assert r["pasos"][0]["cambian"]["A"]["filas"] == [["0", "0"], ["0", "0"]]


def test_lo_muy_largo_se_abrevia():
    assert (
        pasos.breve({n: n for n in range(500)})
        == "{0: 0, 1: 1, 2: 2, 3: 3, 4: 4, …} (500 elementos)"
    )
    assert pasos.breve("a" * 500) == f"'{'a' * 40}'… (500 caracteres)"
    assert pasos.breve(tuple(range(500))) == "(0, 1, 2, 3, 4, …) (500 elementos)"
    assert "casillas" not in pasos.describir(list(range(41)))
    assert "filas" not in pasos.describir([[0] * 13])


def test_una_lista_por_comprension_es_un_paso(seguir):
    r = seguir("def f(xs):\n    ys = [x * 2 for x in xs]\n    return ys\n", "f([1, 2, 3])", "f")
    assert [p["linea"] for p in r["pasos"]] == [2, 3, 3]
    assert list(recorrer(r))[1][1] == {"xs": "[1, 2, 3]", "ys": "[2, 4, 6]"}
