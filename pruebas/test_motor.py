"""El motor que ejecuta código y anota sus pasos."""

import json

import motor
import pytest

MCD = """def mcd(a, b):
    while b != 0:
        resto = a % b
        a = b
        b = resto
    return a"""


def pedir(orden, *argumentos):
    return json.loads(motor.atender(orden, json.dumps(argumentos)))


def pasos(fuente, funcion, entradas, ejemplos=None, **guion):
    return pedir("pasos", fuente, funcion, entradas, ejemplos or entradas, guion)


def test_anota_pasos_y_vueltas():
    r = pasos(MCD, "mcd", ["48", "18"], observar="a % b")
    assert (r["resultado"], r["total_vueltas"], r["total_pasos"]) == ("6", 3, 15)
    assert (r["columnas"], r["nuevas"]) == (["a", "b"], ["resto"])
    assert [v["nuevas"].get("resto") for v in r["vueltas"]] == ["12", "6", "0", None]
    assert [v["numero"] for v in r["vueltas"]] == [1, 2, 3, None]
    assert r["pasos"][-1]["devuelve"] == "6"


def test_rechaza_lo_que_no_es_como_el_ejemplo():
    for malo in ["0,1", "", "hola", "True", "[1]", "__import__('os')"]:
        r = pedir("pasos", MCD, "mcd", [malo, "2"], ["48", "18"], {})
        assert r == {"entrada_mala": malo, "forma": "numero"}
    for malo in ["3", "[1, 'a']", "[1, 2", "1, 2", "[[1]]"]:
        r = pedir("pasos", "def f(a):\n    return a", "f", [malo], ["[1, 2]"], {})
        assert r == {"entrada_mala": malo, "forma": "lista"}
    assert pasos("def f(a):\n    return a", "f", ["[ ]"], ["[1, 2]"])["resultado"] == "[]"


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
    r = pasos(TABLA, "f", ["4"])
    assert (r["total_vueltas"], r["total_dentro"]) == (4, 6)
    assert [v["dentro"] for v in r["vueltas"]] == [0, 1, 2, 3, None]
    # Lo que recorre un for se ve desde que empieza la vuelta, y no al salir.
    assert [v["valores"].get("i") for v in r["vueltas"]] == ["0", "1", "2", "3", None]
    assert pasos(MCD, "mcd", ["48", "18"])["total_dentro"] is None


def test_las_frases_se_dicen_con_los_valores_del_momento():
    frases = "2 si b == 0: Se acabó.\n2: b vale {b}.\n3: {a // b} veces.\n4 si a / 0: Nunca."
    dichas = [p.get("frase") for p in pasos(MCD, "mcd", ["48", "18"], frases=frases)["pasos"]]
    assert dichas[:4] == ["b vale 18.", "2 veces.", None, None]
    assert dichas[-2] is None and "Se acabó." in dichas


def test_las_preguntas_llevan_lo_que_se_contesta_a_cada_respuesta():
    pregunta = """3 si b > 6: ¿Cuánto sobra al repartir {a} en grupos de {b}?
opciones: {[12, 18, None]}
respuesta: {a % b}
acierto: Sobran {dicha}.
fallo si dicha is None: Algo sobra.
fallo: No sobran {dicha}."""
    r = pasos(MCD, "mcd", ["48", "18"], pregunta=pregunta)
    preguntas = [p["pregunta"] for p in r["pasos"] if p.get("pregunta")]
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


def test_una_ficha_puede_hacer_varias_preguntas():
    una = "opciones: {[a, b]}\nrespuesta: {a}\nacierto: Sí.\nfallo: No."
    pregunta = f"3 si a < 40: ¿Cuál es a?\n{una}\n\n3: ¿Cuál es el primero?\n{una}"
    r = pasos(MCD, "mcd", ["48", "18"], pregunta=pregunta)
    assert [p["pregunta"]["cual"] for p in r["pasos"] if p.get("pregunta")] == [1, 0, 0]


def test_cuenta_el_trabajo_de_cada_metodo():
    comparar = 'mide: restos\nDe uno en uno: {inicio["b"]}\nEuclides: {veces[3]}\nMal: {a / 0}'
    r = pasos(MCD, "mcd", ["48", "18"], comparar=comparar)
    assert r["pasos"][0]["comparar"] == [18, 0, None]
    assert r["pasos"][-1]["comparar"] == [18, 3, None]


def test_guarda_un_numero_limitado_de_pasos():
    contar = "def f(n):\n    while n > 0:\n        n = n - 1\n    return n"
    r = pasos(contar, "f", ["5000"])
    assert (len(r["pasos"]), len(r["vueltas"])) == (motor.MAX_PASOS, motor.MAX_VUELTAS)
    assert (r["resultado"], r["total_vueltas"]) == ("0", 5000)


def test_compara_dos_metodos_con_los_mismos_datos():
    contar = "def f(a, b):\n    while a > 0:\n        a = a - 1\n    return a"
    metodos = [(MCD, "mcd", [3]), (contar, "f", [])]
    r = motor.pedir_comparar(metodos, ["48", " 18 "], ["1", "1"])
    assert r["datos"] == "48, 18"
    assert [(m["resultado"], m["cuenta"]) for m in r["medidas"]] == [("6", 3), ("0", 48)]
    assert motor.pedir_comparar(metodos, ["48", "[1]"], ["1", "1"])["entrada_mala"] == "[1]"
    sin_fin = motor.pedir_comparar([(contar, "f", [])], ["10**9", "1"], ["1", "1"])
    assert "entrada_mala" in sin_fin
    largo = motor.pedir_comparar([(contar, "f", [])], ["1000000000", "1"], ["1", "1"])["medidas"][0]
    assert largo["detenido"] and largo["cuenta"] > 100_000


def test_mide_tambien_lo_que_da():
    assert motor.medir(MCD, "da mcd(48, 18)") == 6


DOBLE = "def doble(n):\n    return n + n"
A_MEDIAS = """def doble(n):
    if n == 0:
        return 1
    while n < 0:
        n = n
    return n * 2"""
ENTRE = "def entre(a, b=2):\n    return a / b"


def test_un_caso_propio_se_compara_con_lo_que_pide_el_enunciado():
    bien = {"mal": None, "expresion": "doble(4)", "esperado": "8"}
    assert motor.pedir_caso(DOBLE, "doble", " 4 ", "8") == {**bien, "bien": True}
    assert motor.pedir_caso(DOBLE, "doble", "4", " 9") == {**bien, "bien": False}
    listas = motor.pedir_caso(DOBLE, "doble", '["a",2]', "['a', 2, 'a', 2]")
    assert listas["bien"] and listas["expresion"] == 'doble(["a",2])'
    assert motor.pedir_caso(ENTRE, "entre", "1, 3", "0.3333333333")["bien"]
    assert motor.pedir_caso(ENTRE, "entre", "8", "4")["bien"]


@pytest.mark.parametrize(
    "datos, esperado, mal",
    [
        ("", "8", "datos"),
        ("4, 5, 6", "8", "datos"),
        ("hola", "8", "datos"),
        ("4) + entre(3", "8", "datos"),
        ("a=4", "8", "datos"),
        ("4,", "", "esperado"),
        ("4", "ocho", "esperado"),
        ("4, 0", "8", "falla"),
    ],
)
def test_dice_por_que_no_sirve_un_caso(datos, esperado, mal):
    assert motor.pedir_caso(ENTRE, "entre", datos, esperado) == {"mal": mal}


def test_los_casos_propios_van_detras_de_los_del_reto():
    casos = motor.pedir_casos(A_MEDIAS, "doble(2) = 4", None, [["doble(0)", "0"]])
    assert [(caso["expresion"], caso["bien"]) for caso in casos] == [
        ("doble(2)", True),
        ("doble(0)", False),
    ]


def test_una_funcion_con_un_fallo_se_rompe_con_los_datos_que_lo_sacan():
    romper = lambda datos, vale="n >= 0": motor.pedir_romper(A_MEDIAS, DOBLE, "doble", datos, vale)  # noqa: E731
    assert romper("3")["bien"] and romper("3")["resultado"] == "6"
    assert not romper("0")["bien"] and romper("0")["esperado"] == "0"
    assert romper("-1") == {"mal": "vale"}
    # Si no termina, también está rota.
    sin_fin = romper("-1", "True")
    assert sin_fin["detenido"] and not sin_fin["bien"]
    assert romper("'a'") == romper("") == {"mal": "datos"}
