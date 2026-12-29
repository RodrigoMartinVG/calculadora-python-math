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
    r = pedir("pasos", MCD, "mcd", ["48", "18"], {"observar": "a % b"})
    assert (r["resultado"], r["total_vueltas"], r["total_pasos"]) == ("6", 3, 15)
    assert (r["columnas"], r["nuevas"]) == (["a", "b"], ["resto"])
    assert [v["nuevas"].get("resto") for v in r["vueltas"]] == ["12", "6", "0", None]
    assert [v["numero"] for v in r["vueltas"]] == [1, 2, 3, None]
    assert r["pasos"][-1]["devuelve"] == "6"


def test_rechaza_lo_que_no_es_un_numero():
    for malo in ["0,1", "", "hola", "True", "[1]", "__import__('os')"]:
        assert pedir("pasos", MCD, "mcd", [malo, "2"], {}) == {"entrada_mala": malo}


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
    assert motor.texto([10**5000]) == "[un número de unas 5001 cifras]"


def test_abrevia_las_listas_largas():
    assert motor.texto([2, [True, None], "a"]) == "[2, [True, None], 'a']"
    assert motor.texto(list(range(500))) == "[0, 1, 2, 3, 4, …, 497, 498, 499] (500 elementos)"
    lista = []
    lista.append(lista)
    assert motor.texto(lista) == "un valor demasiado largo para mostrarlo"


TABLA = """def f(n):
    total = 0
    for i in range(n):
        for j in range(i):
            total = total + 1
    return total"""


def test_cuenta_por_separado_el_bucle_de_dentro():
    r = pedir("pasos", TABLA, "f", ["4"], {})
    assert (r["total_vueltas"], r["total_dentro"]) == (4, 6)
    assert [v["dentro"] for v in r["vueltas"]] == [0, 1, 2, 3, None]
    # Lo que recorre un for se ve desde que empieza la vuelta, y no al salir.
    assert [v["valores"].get("i") for v in r["vueltas"]] == ["0", "1", "2", "3", None]
    assert pedir("pasos", MCD, "mcd", ["48", "18"], {})["total_dentro"] is None


def test_las_frases_se_dicen_con_los_valores_del_momento():
    frases = "2 si b == 0: Se acabó.\n2: b vale {b}.\n3: {a // b} veces.\n4 si a / 0: Nunca."
    pasos = pedir("pasos", MCD, "mcd", ["48", "18"], {"frases": frases})["pasos"]
    assert [p.get("frase") for p in pasos[:4]] == ["b vale 18.", "2 veces.", None, None]
    assert pasos[-2]["frase"] is None and "Se acabó." in [p.get("frase") for p in pasos]


def test_las_preguntas_llevan_lo_que_se_contesta_a_cada_respuesta():
    pregunta = """3 si b > 6: ¿Cuánto sobra al repartir {a} en grupos de {b}?
opciones: {[12, 18, None]}
respuesta: {a % b}
acierto: Sobran {dicha}.
fallo si dicha is None: Algo sobra.
fallo: No sobran {dicha}."""
    pasos = pedir("pasos", MCD, "mcd", ["48", "18"], {"pregunta": pregunta})["pasos"]
    preguntas = [p["pregunta"] for p in pasos if p.get("pregunta")]
    assert [p["frase"] for p in preguntas] == [
        "¿Cuánto sobra al repartir 48 en grupos de 18?",
        "¿Cuánto sobra al repartir 18 en grupos de 12?",
    ]
    assert preguntas[0]["respuesta"] == "12"
    assert preguntas[0]["contesta"] == {
        "12": "Sobran 12.",
        "18": "No sobran 18.",
        "None": "Algo sobra.",
    }


def test_guarda_un_numero_limitado_de_pasos():
    contar = "def f(n):\n    while n > 0:\n        n = n - 1\n    return n"
    r = pedir("pasos", contar, "f", ["5000"], {})
    assert (len(r["pasos"]), len(r["vueltas"])) == (motor.MAX_PASOS, motor.MAX_VUELTAS)
    assert (r["resultado"], r["total_vueltas"]) == ("0", 5000)
