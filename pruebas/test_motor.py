"""El motor que ejecuta código y anota sus pasos."""

import json

import motor

MCD = """def mcd(a, b):
    while b != 0:
        resto = a % b
        a = b
        b = resto
    return a"""


def pedir(orden, *argumentos):
    return json.loads(motor.atender(orden, json.dumps(argumentos)))


def test_anota_pasos_y_vueltas():
    r = pedir("pasos", MCD, "mcd", ["48", "18"], None, "a % b")
    assert (r["resultado"], r["total_vueltas"], r["total_pasos"]) == ("6", 3, 15)
    assert (r["columnas"], r["nuevas"]) == (["a", "b"], ["resto"])
    assert [v["nuevas"].get("resto") for v in r["vueltas"]] == ["12", "6", "0", None]
    assert [v["numero"] for v in r["vueltas"]] == [1, 2, 3, None]
    assert r["pasos"][-1]["devuelve"] == "6"


def test_rechaza_lo_que_no_es_un_numero():
    for malo in ["0,1", "", "hola", "True", "[1]", "__import__('os')"]:
        assert pedir("pasos", MCD, "mcd", [malo, "2"], None, None) == {"entrada_mala": malo}


def test_se_detiene_en_un_bucle_infinito():
    (caso,) = pedir("casos", "def f(a):\n    while a > 0:\n        a = a\n    return a", "f(1) = 0")
    assert caso["detenido"] and not caso["bien"]


def test_explica_los_errores_con_su_linea():
    def error(fuente):
        e = pedir("una", fuente, "f(1)")["error"]
        return e["tipo"], e["linea"]

    assert error("def f(a)\n    return a") == ("SyntaxError", 1)
    assert error("def f(a):\nreturn a") == ("IndentationError", 2)
    assert error("def f(a):\n    return b") == ("NameError", 2)
    assert error("def g(a):\n    return a") == ("NameError", None)
    assert error("def f(a):\n    return a // 0") == ("ZeroDivisionError", 2)


def test_abrevia_los_numeros_largos():
    assert motor.texto(10**44) == str(10**44)
    assert motor.texto(2**1000) == "107150860718…205668069376 (302 cifras)"
    assert motor.texto(2**100000) == "un número de unas 30104 cifras"
    assert motor.texto([10**5000]) == "un valor demasiado largo para mostrarlo"


def test_guarda_un_numero_limitado_de_pasos():
    contar = "def f(n):\n    while n > 0:\n        n = n - 1\n    return n"
    r = pedir("pasos", contar, "f", ["5000"], None, None)
    assert (len(r["pasos"]), len(r["vueltas"])) == (motor.MAX_PASOS, motor.MAX_VUELTAS)
    assert (r["resultado"], r["total_vueltas"]) == ("0", 5000)
