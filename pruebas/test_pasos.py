"""Ver paso a paso: qué se anota al seguir una función o un bloque, y que no deja nada cambiado."""

import random

import pasos
import pytest

from algoritmos import Fraccion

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
    lugar = r["lugares"][0]
    assert (lugar["nombre"], lugar["codigo"]) == ("media", MEDIA.rstrip())
    assert [paso["linea"] for paso, _ in vistos] == [2, 3, 4, 3, 4, 3, 5, 5]
    assert vistos[0][1] == {"xs": "[4, 6]"}
    assert vistos[2][1] == {"xs": "[4, 6]", "total": "0", "i": "0"}
    assert vistos[-1][0]["devuelve"] == r["resultado"] == "5.0"
    assert r["pasos"][3]["cambian"].keys() == {"total"}  # solo lo que cambia
    assert lugar["bucle"] == [3, 4]
    assert lugar["posiciones"] == {"xs": [["i"], []]}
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


def test_lo_de_una_ficha_no_ve_lo_que_hay_en_el_cuaderno(ejecutar, pedir):
    """Un reto se sigue como se comprobó: solo con los algoritmos."""
    ejecutar("sobra = 3\nmcd = 0")
    codigo = "def trozo(a, b):\n    return mcd(a, b)\n"
    r = pedir("seguir", "trozo(84, 60)", "trozo", {}, codigo, None, [], True)
    assert r["pasos"][-1]["devuelve"] == "12"
    r = pedir("seguir", "trozo(1)", "trozo", {}, "def trozo(a):\n    return sobra", None, [], True)
    assert r["error"]["tipo"] == "NameError"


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
        {"llamada": "factorial(2)", "padre": None, "lugar": 0, "da": "2"},
        {"llamada": "factorial(1)", "padre": 0, "lugar": 0, "da": "1"},
        {"llamada": "factorial(0)", "padre": 1, "lugar": 0, "da": "1"},
    ]
    salidas = [(p["marco"], p["devuelve"]) for p in r["pasos"] if "devuelve" in p]
    assert salidas == [(2, "1"), (1, "1"), (0, "2")]
    assert [n["n"] for _, n in recorrer(r)] == list("22110001122")


def test_al_volver_se_ve_lo_que_queda_por_hacer(seguir):
    """Después de `factorial(1)`, en la línea que la llamó queda `2 * 1`."""
    r = seguir(FACTORIAL, "factorial(2)", "factorial")
    vueltas = [(p["marco"], p["vuelve"], p["cuenta"]) for p in r["pasos"] if "vuelve" in p]
    assert vueltas == [(1, 2, "return 1 * 1"), (0, 1, "return 2 * 1")]
    fib = "def fib(n):\n    return n if n < 2 else fib(n - 1) + fib(n - 2)\n"
    pasos = seguir("", f"{fib}s = fib(1) + fib(0) * 5")["pasos"]
    assert [p["cuenta"] for p in pasos if "vuelve" in p] == ["s = 1 + fib(0) * 5", "s = 1 + 0 * 5"]


def test_se_entra_en_todas_las_funciones_propias(seguir):
    codigo = """def doble(x):
    y = 2 * x
    return y

def f(x):
    a = doble(x)
    return sum([a])
"""
    r = seguir(codigo, "f(3)", "f")
    assert [m["llamada"] for m in r["marcos"]] == ["f(3)", "doble(3)"]
    assert [lugar["nombre"] for lugar in r["lugares"]] == ["f", "doble"]
    # En `sum`, que es de Python, no se entra.
    assert [(p["marco"], p["linea"]) for p in r["pasos"]] == [
        (0, 2), (1, 2), (1, 3), (1, 3), (0, 2), (0, 3), (0, 3),
    ]  # fmt: skip
    # Las que calculan los datos de la llamada no son lo que se pidió ver.
    r = seguir(codigo, "f(doble(3))", "f")
    assert [m["llamada"] for m in r["marcos"]] == ["f(6)", "doble(6)"]


def test_en_un_bloque_se_entra_en_lo_que_define_y_en_los_algoritmos(seguir):
    r = seguir("", f"{FACTORIAL}\nmcd(factorial(3), 4)")
    assert [m["llamada"] for m in r["marcos"][::4]] == [None, "factorial(0)"]
    assert r["marcos"][-1]["llamada"] == "mcd(6, 4)"
    # Lo del bloque se ve en el propio bloque, y lo de fuera, aparte.
    del_bloque, de_la_funcion, del_algoritmo = r["lugares"]
    assert del_bloque["codigo"] == de_la_funcion["codigo"]
    assert del_algoritmo["codigo"].startswith("def mcd(a, b):")
    assert [p["linea"] for p in r["pasos"] if p["marco"] == 4][:2] == [2, 3]


def test_un_bloque_que_es_una_sola_expresion(seguir):
    r = seguir("", "mcd(48, 18)")
    assert [(p["marco"], p["linea"]) for p in r["pasos"][:2]] == [(0, 1), (1, 2)]
    assert r["lugares"][1]["desde"] == 1  # un algoritmo se cuenta desde su primera línea


def test_los_objetos_dicen_lo_que_guardan(seguir):
    codigo = """class Cuenta:
    def __init__(self, saldo):
        self.saldo = saldo
    def sacar(self, n):
        self.saldo -= n
        return self
c = Cuenta(100)
c.sacar(30)
[c]"""
    r = seguir("", codigo)
    assert [m["llamada"] for m in r["marcos"]] == [None, "Cuenta(100)", "sacar(30)"]
    assert "da" not in r["marcos"][1]  # `__init__` no devuelve nada
    vistos = [v for _, v in recorrer(r)]
    assert vistos[-1] == {"c": "Cuenta(saldo=70)"}
    assert r["resultado"] == "[Cuenta(saldo=70)]"
    assert pasos.describir(Fraccion(2, 4)) == {
        "texto": "1/2",
        "tipo": "Fraccion",
        "claves": [".num", ".den"],
        "casillas": ["1", "2"],
    }
    cuentas = [p.get("cuenta") for p in r["pasos"]]
    assert "self.saldo = 100" in cuentas and "self.saldo = 100 - 30" in cuentas
    nodos = "class N:\n    def __init__(self, v, s):\n        self.v, self.s = v, s\n"
    r = seguir("", f"{nodos}n = N(1, N(2, None))\nn.s.s = n\nn")
    assert r["resultado"].startswith("N(v=1, s=N(v=2, s=N(v=1, ") and "…" in r["resultado"]


def test_se_avisa_de_dos_nombres_para_la_misma_lista(seguir):
    codigo = """def vaciar(lista):
    lista.clear()
a = [1]
b = a
c = [1]
vaciar(b)
b = [2]
b"""
    r = seguir("", codigo)
    juntas = [(p["marco"], p["linea"], p["juntas"]) for p in r["pasos"] if "juntas" in p]
    aqui = {"a": {"aqui": ["b"], "fuera": None}, "b": {"aqui": ["a"], "fuera": None}}
    assert juntas[0] == (0, 5, aqui)
    assert juntas[1] == (1, 2, {"lista": {"aqui": [], "fuera": "b"}})
    assert juntas[2] == (0, 8, {})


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
    assert r["lugares"][0]["codigo"].startswith("@lru_cache\ndef fib(n):")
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
    fallos = [(p["linea"], p["falla"]) for p in r["pasos"] if "falla" in p]
    assert fallos == [(6, "IndexError: list index out of range")]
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
    monkeypatch.setattr(pasos, "MAX_SEGUNDOS", 1)
    r = seguir("def f(n):\n    while n > 0:\n        n = n + 1\n", "f(1)", "f")
    assert r["detenido"] and r["error"] is None and r["resultado"] is None
    assert len(r["pasos"]) == pasos.MAX_PASOS < r["total"]
    assert r["marcos"][0]["cortada"]


def test_si_no_cabe_todo_se_pierde_antes_lo_de_mas_adentro(seguir):
    """El bloque se ve entero, y de las funciones quedan las primeras llamadas."""
    codigo = """def es_primo(n):
    for d in range(2, n):
        if n % d == 0:
            return False
    return True
cuantos = 0
for n in range(2, 300):
    if es_primo(n):
        cuantos += 1
        print(n)
cuantos"""
    r = seguir("", codigo)
    raiz = [p for p in r["pasos"] if p["marco"] == 0]
    assert raiz[-1]["fin"] and r["total"] > 10_000 and len(r["pasos"]) <= pasos.MAX_PASOS
    assert len([p for p in raiz if p["linea"] == 7 and "vuelve" not in p]) == 299
    dentro = {p["marco"] for p in r["pasos"]} - {0}
    assert dentro == set(range(1, len(dentro) + 1))  # las primeras, seguidas y enteras
    assert not any(r["marcos"][n].get("cortada") for n in dentro)
    # Lo que se escribió en lo que ya no está no se pierde.
    primos = [int(x) for p in r["pasos"] for x in p.get("escribe", "").split()]
    assert len(primos) == int(r["resultado"]) and primos == sorted(primos)


def test_lo_que_escribe_una_llamada_que_no_se_guarda(seguir):
    codigo = "def f(n):\n    print(n)\n    for _ in range(50):\n        n += 1\n"
    r = seguir("", codigo + "for i in range(200):\n    f(i)")
    escrito = "".join(p.get("escribe", "") for p in r["pasos"])
    assert escrito == "".join(f"{n}\n" for n in range(200))


def test_una_funcion_que_no_termina_deja_ver_como_empieza(seguir, monkeypatch):
    monkeypatch.setattr(pasos, "MAX_SEGUNDOS", 1)
    r = seguir("", "def f(n):\n    while n:\n        n += 1\nx = f(1)")
    assert r["detenido"] and not r["marcos"][0].get("cortada")
    assert len([p for p in r["pasos"] if p["marco"] == 1]) >= pasos.RESERVA
    assert r["marcos"][1]["cortada"]


def test_en_una_recursion_quedan_enteros_los_primeros_niveles(seguir):
    r = seguir("", FACTORIAL.replace("n * factorial(n - 1)", "factorial(n - 1) + factorial(n - 1)")
               + "factorial(12)")  # fmt: skip
    assert r["resultado"] == "4096"
    marcos, guardados = r["marcos"], {p["marco"] for p in r["pasos"]}
    de_la_primera = [n for n, m in enumerate(marcos) if m["padre"] == 1]
    assert len(de_la_primera) == 2 and guardados >= {0, 1, *de_la_primera}
    assert not marcos[1].get("cortada")


def test_una_recursion_sin_final_dice_por_que_falla(seguir):
    r = seguir("", "def cae(n):\n    return cae(n + 1)\ncae(1)")
    assert r["error"]["tipo"] == "RecursionError" and r["pasos"][-1]["falla"]


def test_tambien_se_para_si_no_termina_otra_funcion(seguir, monkeypatch):
    monkeypatch.setattr(pasos, "MAX_SEGUNDOS", 0.3)
    codigo = "def g():\n    while True:\n        x = 1\n\ndef f():\n    try:\n        g()\n"
    assert seguir(codigo + "    except Exception:\n        pass\n", "f()", "f")["detenido"]


def test_los_dos_topes_que_se_dicen_en_los_documentos():
    assert (pasos.MAX_PASOS, pasos.MAX_SEGUNDOS) == (4000, 5)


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


def test_un_bloque_sin_bucles_ni_funciones(seguir):
    r = seguir("", "x = 5\ny = x * 2\nprint(x, y)\nx + y")
    assert [p.get("cuenta") for p in r["pasos"]] == [
        None,
        "y = 5 * 2",
        "print(5, 10)",
        "5 + 10",
        None,
    ]
    assert [p.get("escribe") for p in r["pasos"]][3] == "5 10\n"
    assert r["resultado"] == "15"
    assert seguir("", "x = (")["error"]["linea"] == 1


def test_lo_que_ocupa_varias_lineas_es_un_paso(seguir):
    codigo = """xs = [
    1,
    2,
]
if (xs[0] == 1
        and xs[1] == 2):
    y = sum(
        xs
    )
y"""
    r = seguir("", codigo)
    assert [p["linea"] for p in r["pasos"]] == [1, 5, 7, 10, 10]
    assert r["pasos"][2]["prueba"]["si"]


def test_el_cuerpo_de_una_clase_y_una_lambda_cuentan_como_un_paso(seguir):
    r = seguir("", "class P:\n    a = 1\n    b = 2\nf = lambda x: x + 1\nf(P.a)")
    assert [(p["marco"], p["linea"]) for p in r["pasos"]] == [(0, 1), (0, 4), (0, 5), (0, 5)]


def test_un_bloque_que_solo_define_una_funcion_no_hace_falta_ejecutarlo(seguir, pedir):
    r = pedir("seguir", "factorial(1)", "factorial", {}, FACTORIAL)
    assert r["resultado"] == "1"
    assert not pedir("definido")["nombres"]
    assert pedir("seguir", "f(1)", "f", {}, "def f(x) return")["error"]["tipo"] == "SyntaxError"


# Vigilar


def test_una_expresion_en_cada_paso(pedir):
    codigo = "def f(xs):\n    s = 0\n    for x in xs:\n        s += x\n    return s\nf([1, 2])"
    r = pedir("seguir", codigo, None, {}, "", None, ["s + 1", "s > 0", "xs[5]"])
    valen = [(p["linea"], *p["vigila"]) for p in r["pasos"] if "vigila" in p]
    assert valen == [
        (1, None, None, None),  # en el bloque no hay ninguna `s`
        (2, None, None, "IndexError"),
        (3, "1", "False", "IndexError"),
        (3, "2", "True", "IndexError"),
        (3, "4", "True", "IndexError"),
    ]
    assert pedir("seguir", codigo, None, {}, "", None, ["s = 1"]) == {"no": "expresion"}


def test_vigilar_no_cambia_nada(pedir, ejecutar):
    ejecutar(
        "veces = 0\ndef cuenta():\n    global veces\n    veces += 1\n"
        "    print('eh')\n    return veces"
    )
    codigo = "import random\nrandom.seed(1)\nxs = [3, 2, 1]\nxs.append(random.random())\nxs, veces"
    solo = pedir("seguir", codigo, None, {})
    con = pedir("seguir", codigo, None, {}, "", None, ["xs.pop()", "cuenta()", "random.random()"])
    assert solo["resultado"] == con["resultado"]
    assert con["pasos"][3]["vigila"][:2] == ["1", "1"]
    assert not any("escribe" in p for p in con["pasos"])
    assert pedir("mirar", "", "veces")["valor"] == "0"


def test_lo_vigilado_no_usa_lo_que_dejo_otra_vez(pedir, ejecutar):
    ejecutar("n = 99")
    r = pedir("seguir", "n = 1\nn = 2", None, {}, "", None, ["n"])
    assert [p["vigila"] for p in r["pasos"] if "vigila" in p] == [[None], ["1"], ["2"]]


# Los archivos

OPS = """veces = 0

def mas(a):
    global veces
    veces += 1
    return a + 1

if __name__ == '__main__':
    print(mas(3))
"""


def test_un_archivo_entero(pedir, ejecutar):
    ejecutar("veces = 7", {"ops.py": OPS})
    r = pedir("seguir", OPS, None, {"ops.py": OPS}, "", "ops.py")
    assert [m["llamada"] for m in r["marcos"]] == [None, "mas(3)"]
    assert {lugar["codigo"] for lugar in r["lugares"]} == {OPS}
    assert [p["linea"] for p in r["pasos"]] == [1, 3, 8, 9, 5, 6, 6, 9, 9]
    assert r["pasos"][-1]["escribe"] == "4\n"
    # No ve lo del cuaderno, ni le deja nada.
    assert next(recorrer(r))[1] == {}
    assert pedir("mirar", "", "veces")["valor"] == "7"


def test_una_funcion_de_un_archivo_sin_importarla(pedir):
    r = pedir("seguir", "mas(4)", "mas", {"ops.py": OPS}, OPS, "ops.py")
    assert (r["resultado"], r["lugares"][0]["codigo"].count("\n")) == ("5", 3)
    # Se ve ella sola, con los números que tiene en el archivo.
    assert r["lugares"][0]["desde"] == 3
    assert "escribe" not in r["pasos"][0]  # se importa: no se ejecuta como programa
    assert pedir("seguir", "nada(4)", "nada", {"ops.py": OPS}, OPS, "ops.py") == {"no": "falta"}


def test_lo_que_guarda_un_archivo_importado_tampoco_cambia(seguir, pedir, ejecutar):
    archivos = {"ops.py": OPS + "vistos = []\ndef ver(x):\n    vistos.append(x)\n"}
    ejecutar("import ops\nops.mas(1)\nops.ver(1)", archivos)
    r = seguir("", "ops.ver(2)\nops.mas(1)\nops.veces, ops.vistos", archivos=archivos)
    assert r["resultado"] == "(2, [1, 2])"
    assert ejecutar("ops.veces, ops.vistos", archivos)["valor"] == "(1, [1])"


def test_lo_que_se_importa_al_seguir_se_olvida(seguir, ejecutar):
    archivos = {"ops.py": OPS}
    assert seguir("", "import ops\nops.mas(1)\nops.veces", archivos=archivos)["resultado"] == "1"
    assert ejecutar("import ops\nops.veces", archivos)["valor"] == "0"


def test_ni_lo_que_guarda_una_clase(seguir, ejecutar):
    codigo = """class C:
    cuantas, todas = 0, []
    def __init__(self):
        C.cuantas += 1
        C.todas.append(1)
C()"""
    ejecutar(codigo)
    assert seguir("", "C()\nC.cuantas, C.todas")["resultado"] == "(2, [1, 1])"
    assert ejecutar("C.cuantas, C.todas")["valor"] == "(1, [1])"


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
    suyo = r["lugares"][0]["codigo"]
    assert (suyo, r["resultado"]) == ("def mas(a):\n    b = a + 1\n    return b", "3")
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
    assert r["lugares"][0]["codigo"] == "def veces(x):\n    r = k * x\n    return r"
    assert ([p["linea"] for p in r["pasos"]], r["resultado"]) == ([2, 3, 3], "12")
    assert seguir("", "f()", "f")["lugares"][0]["codigo"] == "def f(): return 2"


def test_los_algoritmos_de_la_libreria(seguir):
    r = seguir("", "mcd(48, 18)", "mcd")
    assert r["lugares"][0]["codigo"].startswith("def mcd(a, b):") and r["resultado"] == "6"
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
    assert r["lugares"][0]["posiciones"] == {"A": [["i"], ["j"]], "xs": [["i", "j"], []]}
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


def test_un_diccionario_y_un_texto_en_casillas(seguir):
    r = seguir("", "p = 'ab'\nc = {}\nfor i in range(2):\n    c[p[i]] = i\nq = 'zz'")
    cambian = [p.get("cambian", {}) for p in r["pasos"]]
    assert cambian[1]["p"] == {"texto": "'ab'", "tipo": "str", "casillas": ["a", "b"]}
    assert cambian[-3]["c"] | {"texto": ""} == {
        "texto": "", "tipo": "dict", "claves": ["'a'", "'b'"], "casillas": ["0", "1"],
    }  # fmt: skip
    assert cambian[-1]["q"] == {"texto": "'zz'", "tipo": "str"}  # sus letras no se usan


def test_una_lista_por_comprension_es_un_paso(seguir):
    r = seguir("def f(xs):\n    ys = [x * 2 for x in xs]\n    return ys\n", "f([1, 2, 3])", "f")
    assert [p["linea"] for p in r["pasos"]] == [2, 3, 3]
    assert list(recorrer(r))[1][1] == {"xs": "[1, 2, 3]", "ys": "[2, 4, 6]"}


def test_un_error_que_el_codigo_atrapa(seguir):
    codigo = """def parte(x):
    return 1 / x

try:
    if parte(0) > 1:
        x = 1
except ZeroDivisionError:
    x = 0
for n in iter([1]):
    x = n"""
    r = seguir("", codigo)
    (salta,) = [p for p in r["pasos"] if "atrapa" in p]
    assert (salta["linea"], salta["atrapa"]) == (7, "ZeroDivisionError: division by zero")
    assert "prueba" not in salta  # la condición no llegó a saberse
    assert [p["falla"] for p in r["pasos"] if "falla" in p] == [salta["atrapa"]]
