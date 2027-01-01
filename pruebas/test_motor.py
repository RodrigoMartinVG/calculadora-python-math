"""El motor que ejecuta código y anota sus pasos."""

import gc
import json
import sys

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


def llamada(funcion, entradas):
    return f"{funcion}({', '.join(f'{{{i}}}' for i in range(len(entradas)))})"


def pasos(fuente, funcion, entradas, ejemplos=None, **guion):
    return pedir("pasos", fuente, llamada(funcion, entradas), entradas, ejemplos or entradas, guion)


def test_anota_pasos_y_vueltas():
    r = pasos(MCD, "mcd", ["48", "18"], observar="a % b")
    assert (r["resultado"], r["total_vueltas"], r["total_pasos"]) == ("6", 3, 15)
    assert (r["columnas"], r["nuevas"]) == (["a", "b"], ["resto"])
    assert [v["nuevas"].get("resto") for v in r["vueltas"]] == ["12", "6", "0", None]
    assert [v["numero"] for v in r["vueltas"]] == [1, 2, 3, None]
    assert r["pasos"][-1]["devuelve"] == "6"


def test_rechaza_lo_que_no_es_como_el_ejemplo():
    for malo in ["0,1", "", "hola", "True", "[1]", "__import__('os')"]:
        r = pasos(MCD, "mcd", [malo, "2"], ["48", "18"])
        assert r == {"entrada_mala": malo, "forma": "numero"}
    for malo in ["3", "[1, 'a']", "[1, 2", "1, 2", "[[1]]"]:
        r = pasos("def f(a):\n    return a", "f", [malo], ["[1, 2]"])
        assert r == {"entrada_mala": malo, "forma": "lista"}
    assert pasos("def f(a):\n    return a", "f", ["[ ]"], ["[1, 2]"])["resultado"] == "[]"


MITAD = """def mitad(f, a, b):
    while b - a > 1:
        medio = (a + b) / 2
        if f(a) * f(medio) <= 0:
            b = medio
        else:
            a = medio
    return a"""


def test_una_funcion_puede_ser_un_dato():
    funcion = "lambda x: 5.5 - x"
    r = pasos(MITAD, "mitad", [f" {funcion} ", "0", "8"], ["lambda x: x", "0", "1"])
    assert (r["resultado"], r["total_vueltas"]) == ("5.0", 3)
    assert r["expresion"] == f"mitad({funcion}, 0, 8)"
    assert {paso["variables"]["f"] for paso in r["pasos"]} == {funcion}
    # Lo que se hace dentro de ella no es un paso del algoritmo, pero su error sí se cuenta.
    assert {paso["linea"] for paso in r["pasos"]} == {2, 3, 4, 5, 7, 8}
    r = pasos(MITAD, "mitad", ["lambda x: 1 / x", "0", "8"], ["lambda x: x", "0", "1"])
    assert (r["error"]["tipo"], r["error"]["linea"]) == ("ZeroDivisionError", 4)


def test_los_datos_pueden_usar_math_y_el_codigo_tiene_que_traerlo():
    r = pasos(MITAD, "mitad", ["lambda x: math.cos(x)", "0", "3"], ["lambda x: x", "0", "1"])
    assert r["resultado"] == "1.5"
    r = pasos("def f(x):\n    return math.sqrt(x)", "f", ["4"], ["1"])
    assert r["error"]["tipo"] == "NameError"


def test_un_numero_complejo_puede_ser_un_dato():
    codigo = "def f(c):\n    return abs(c)"
    assert pasos(codigo, "f", ["3+4j"], ["1+1j"])["resultado"] == "5.0"
    assert pasos(codigo, "f", ["-2"], ["1+1j"])["resultado"] == "2"
    for malo in ["3+4i", "j", "[1j]", ""]:
        assert pasos(codigo, "f", [malo], ["1+1j"]) == {"entrada_mala": malo, "forma": "complejo"}
    assert pasos(codigo, "f", ["1j"], ["1"]) == {"entrada_mala": "1j", "forma": "numero"}


def test_pide_una_funcion_de_un_dato():
    for mala in ["x - 1", "3", "lambda: 3", "lambda x, y: x", "lambda x:", "abs"]:
        r = pasos(MITAD, "mitad", [mala, "0", "8"], ["lambda x: x", "0", "1"])
        assert r == {"entrada_mala": mala, "forma": "funcion"}
    r = pasos(MCD, "mcd", ["lambda x: x", "2"], ["48", "18"])
    assert r == {"entrada_mala": "lambda x: x", "forma": "numero"}


def test_la_curva_se_calcula_entre_los_extremos_de_cada_paso():
    r = pasos(MITAD, "mitad", ["lambda x: 5.5 - x", "0", "8"], curva="f, a, b")
    assert [(c["desde"], c["hasta"]) for c in r["curvas"]] == [
        (0, 8),
        (4.0, 8),
        (4.0, 6.0),
        (5.0, 6.0),
    ]
    entera, *_ = r["curvas"]
    assert len(entera["valores"]) == motor.TRAMOS + 1
    assert (entera["valores"][0], entera["valores"][-1]) == (5.5, -2.5)
    # Cada paso dice cuál es la suya, y la última es la del tramo que queda.
    curvas = [paso["curva"] for paso in r["pasos"]]
    assert curvas == sorted(curvas) and curvas[-1] == 3
    # Donde la función no existe, se corta.
    r = pasos(MITAD, "mitad", ["lambda x: 1 / x", "-1", "1"], curva="f, a, b")
    assert r["curvas"][0]["valores"][motor.TRAMOS // 2] is None


def test_el_dibujo_puede_pedir_algo_que_el_programa_no_calcula():
    r = pasos(
        MITAD,
        "mitad",
        ["lambda x: 5.5 - x", "0", "8"],
        entera='f, min(visto["medio"]), max(visto["b"])',
        ademas='{"doble": [b * 2, 1 / 3], "nada": float("inf")}',
    )
    assert (r["entera"]["desde"], r["entera"]["hasta"]) == (4, 8)
    assert r["ademas"] == {"doble": [16, 1 / 3], "nada": None}
    r = pasos(MITAD, "mitad", ["lambda x: 5.5 - x", "0", "8"], ademas="b / a", entera="f, a")
    assert (r["ademas"], r["entera"]) == (None, None)


def test_se_distingue_un_salto_de_un_cero():
    def huecos(funcion, desde=-1.1, hasta=2):
        return motor.trazar_curva(funcion, desde, hasta)["huecos"]

    assert huecos(lambda x: x**3 - x) == huecos(lambda x: x**2 + 1) == []
    assert huecos(lambda x: 1000 * x) == huecos(lambda x: 1e-9 * x) == []
    assert huecos(lambda x: x**10 - 1) == huecos(lambda x: 5) == []
    assert len(huecos(lambda x: 1 / x)) == len(huecos(lambda x: 1 if x > 0.3 else -1)) == 1
    assert len(huecos(lambda x: x // 1 + 7)) == 4  # un salto sin cruzar el 0 también lo es


def test_con_decimales_no_se_pide_la_misma_ultima_cifra():
    casos = pedir("casos", "def f(a):\n    return a * 3", "f(0.1) = 0.3; f(0.1) = 0.301")
    assert [caso["bien"] for caso in casos] == [True, False]
    casos = pedir("casos", "def f(a):\n    return [a * 3, 1]", "f(0.1) = [0.3, 1]; f(0.1) = [0.3]")
    assert [caso["bien"] for caso in casos] == [True, False]


def test_mide_una_variable_despues_de_unas_vueltas():
    llamada = "mitad(lambda x: 5.5 - x, 0, 8)"
    assert motor.medir(MITAD, f"tras 0 a {llamada}") == 0
    assert repr(motor.medir(MITAD, f"tras 2 a {llamada}")) == "4"
    assert motor.medir(MITAD, f"tras 3 b {llamada}") == 6


def test_se_detiene_en_un_bucle_infinito():
    (caso,) = pedir("casos", "def f(a):\n    while a > 0:\n        a = a\n    return a", "f(1) = 0")
    assert caso["detenido"] and not caso["bien"]


def test_la_ventana_es_redonda_y_caben_todos():
    def f(x):
        return x**3 - 2 * x + 2

    assert motor.ventana(lambda t: 100 - 20 * t + 0.8 * t * t, {0, 5.0, 6.9}, 0) == (0, 8)
    assert motor.ventana(f, {0, 1.0, 2.5e-10}, 0) == (-1.5, 1.5)
    assert motor.ventana(f, {0.5, -1.0, 900.0, 0.3, 0.1, 2.5}, 0.5) == (-3, 3)
    assert motor.ventana(lambda x: x * x - 4, {0}, 0) == (0, 4)


def test_la_misma_cuenta_en_varias_lineas_y_sin_restos_de_los_decimales():
    fuente = "def f(a):\n    b = a - 0.9\n    b = b * 10\n    return b"
    assert motor.medir(fuente, "veces 2+3 f(1)") == 2
    assert motor.medir(fuente, "da f(1)") == 1


def test_con_un_error_no_se_dice_que_devuelve_algo():
    frases = "fin: Devuelve {a}."
    fuente = "def f(a):\n    b = 6 / a\n    return b"
    assert pasos(fuente, "f", ["2"], frases=frases)["pasos"][-1]["frase"] == "Devuelve 2."
    ultimo = pasos(fuente, "f", ["0"], frases=frases)["pasos"][-1]
    assert (ultimo["devuelve"], ultimo["frase"]) == (
        "None",
        "Falla en la línea 2, y no devuelve nada.",
    )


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


SUMA = """def primera(lista):
    return lista[0]


def suma(lista):
    if len(lista) == 0:
        return 0
    return primera(lista) + suma(lista[1:])"""


def test_sigue_las_llamadas_de_una_funcion_a_si_misma():
    r = pasos(SUMA, "suma", ["[4, 2]"], frases="6 si len(lista) == 0: No queda nada.")
    llamadas = [(c["madre"], c["nivel"], c["datos"], c["devuelve"]) for c in r["llamadas"]]
    assert llamadas == [
        (None, 0, {"lista": "[4, 2]"}, "6"),
        (0, 1, {"lista": "[2]"}, "2"),
        (1, 2, {"lista": "[]"}, "0"),
    ]
    assert (r["total_llamadas"], r["total_vueltas"], r["vueltas"]) == (3, 0, [])
    for cual, llamada in enumerate(r["llamadas"]):
        paso = r["pasos"][llamada["entra"]]
        assert (paso["llamada"], paso["variables"]) == (cual, llamada["datos"])
    # Lo que devuelve una de dentro no es un paso, y la función sin frases se pasa por alto.
    assert [paso["linea"] for paso in r["pasos"]] == [6, 8, 6, 8, 6, 7, 8]
    assert [paso["llamada"] for paso in r["pasos"]] == [0, 0, 1, 1, 2, 2, 0]
    assert pasos(MCD, "mcd", ["48", "18"])["llamadas"] is None


def test_con_demasiadas_llamadas_se_dice_quien_hizo_la_ultima():
    hondo = "def f(n):\n    if n == 0:\n        return 0\n    return 1 + f(n - 1)"
    cabian = sys.getrecursionlimit()
    for _ in range(3):  # el sitio que se deja para la frase se devuelve siempre
        r = pasos(hondo, "f", ["5000"], frases="2: Quedan {n}.")
        assert (r["error"]["tipo"], r["error"]["linea"]) == ("RecursionError", 4)
        assert "maximum recursion depth exceeded" in r["error"]["mensaje"]
        assert all(paso["frase"] for paso in r["pasos"] if paso["linea"] == 2)
    assert sys.getrecursionlimit() == cabian
    # Safari no aguanta que se suelten todas las llamadas a la vez: el error ya no guarda ninguna.
    try:
        exec("def f(n):\n    return f(n + 1)\nf(0)", {})
    except RecursionError as error:
        motor.explicar_error(error)
        assert error.__traceback__ is None
    assert pasos(hondo, "f", ["500"], frases="2: Quedan {n}.")["resultado"] == "500"


def test_una_lista_hecha_de_golpe_es_un_solo_paso():
    dobles = "def f(lista):\n    dobles = [2 * x for x in lista]\n    return dobles"
    r = pasos(dobles, "f", ["[1, 2, 3, 4]"])
    assert [paso["linea"] for paso in r["pasos"]] == [2, 3, 3]
    # Pero lo que se tarda en hacerla sí cuenta para detenerse.
    sumas = "def f(n):\n    return sum([x for x in range(n)])"
    assert pasos(sumas, "f", ["2000000"])["detenido"]


def test_un_conjunto_hecho_de_golpe_tambien():
    fuente = "def f(a):\n    b = {x % 2 for x in a}\n    return b"
    r = pasos(fuente, "f", ["[1, 2, 3, 4]"])
    assert [paso["linea"] for paso in r["pasos"]] == [2, 3, 3]


def test_se_sigue_la_que_esta_escrita():
    """Aunque en la llamada haya antes otra, de la librería: esa se usa, y no se sigue."""
    doble = "def doble(a):\n    return [[2 * x for x in fila] for fila in a]"
    assert motor.medir(doble, "da producto([[1]], doble([[3]]))[0][0]") == 6
    assert motor.medir(doble, "veces 2 producto([[1]], doble([[3]]))") == 1


def test_un_texto_puede_ser_un_dato():
    lema = "def f(n, de):\n    return de * n"
    assert pasos(lema, "f", ["3", "'A'"], ["2", '"B"'])["resultado"] == "'AAA'"
    r = pasos(lema, "f", ["3", "A"], ["2", '"B"'])
    assert r == {"entrada_mala": "A", "forma": "texto"}
    # Y también una lista de textos.
    junta = "def f(nombres):\n    return nombres"
    assert pasos(junta, "f", ["['Ana']"], ['["Leo", "Eva"]'])["resultado"] == "['Ana']"
    assert pasos(junta, "f", ["[]"], ['["Leo", "Eva"]'])["resultado"] == "[]"
    for mala in ("[Ana, Leo]", "[1, 2]", "'Ana'", '["Ana", 3]'):
        r = pasos(junta, "f", [mala], ['["Leo", "Eva"]'])
        assert r == {"entrada_mala": mala, "forma": "textos"}


def test_un_diccionario_puede_ser_un_dato():
    fuente = "def apunta(n, vistos):\n    vistos[n] = n\n    return vistos"
    r = motor.pedir_pasos(fuente, "apunta({0}, {1})", ["2", "{1: 1}"], ["3", "{}"], {})
    assert r["expresion"] == "apunta(2, {1: 1})" and r["resultado"] == "{1: 1, 2: 2}"
    # Cada paso guarda lo que había entonces, aunque el diccionario sea siempre el mismo.
    assert [paso["variables"]["vistos"] for paso in r["pasos"]] == ["{1: 1}"] + ["{1: 1, 2: 2}"] * 2
    r = motor.pedir_pasos(fuente, "apunta({0}, {1})", ["2", "[]"], ["3", "{}"], {})
    assert r == {"entrada_mala": "[]", "forma": "diccionario"}
    largo = motor.escribir({n: "a" * 50 for n in range(200)})
    assert largo.startswith("{0: 'aaaa") and largo.endswith("} (200 parejas)")


def test_entra_en_la_funcion_que_ayuda_si_hay_algo_que_decir():
    r = pasos(SUMA, "suma", ["[4]"], frases="2: La primera es {lista[0]}.")
    dentro = [paso for paso in r["pasos"] if paso.get("dentro")]
    assert [(p["dentro"], p["linea"], p["frase"]) for p in dentro] == [
        ("primera", 2, "La primera es 4.")
    ]


def test_cuenta_todas_las_llamadas_aunque_guarde_solo_las_primeras():
    doble = "def f(n):\n    if n == 0:\n        return 0\n    return f(n - 1) + f(n - 1)"
    r = pasos(doble, "f", ["10"])
    assert r["total_llamadas"] == 2**11 - 1 > len(r["llamadas"])
    assert len(r["pasos"]) == motor.MAX_PASOS


def test_compara_dos_metodos_con_los_mismos_datos():
    contar = "def f(a, b):\n    while a > 0:\n        a = a - 1\n    return a"
    metodos = [(MCD, "mcd({0}, {1})", [3]), (contar, "f({0}, {1})", [])]
    r = motor.pedir_comparar(metodos, ["48", " 18 "], ["1", "1"])
    assert r["datos"] == ["48", "18"]
    assert [(m["resultado"], m["cuenta"]) for m in r["medidas"]] == [("6", 3), ("0", 48)]
    assert motor.pedir_comparar(metodos, ["48", "[1]"], ["1", "1"])["entrada_mala"] == "[1]"
    sin_fin = motor.pedir_comparar([(contar, "f({0}, {1})", [])], ["10**9", "1"], ["1", "1"])
    assert "entrada_mala" in sin_fin
    largo = motor.pedir_comparar([(contar, "f({0}, {1})", [])], ["1000000000", "1"], ["1", "1"])[
        "medidas"
    ][0]
    assert largo["detenido"] and largo["cuenta"] > 100_000


def test_a_cada_metodo_se_le_dan_los_datos_que_pide():
    con = "def con(n, vistos):\n    vistos[n] = n\n    return n"
    sin = "def sin(n):\n    return n"
    r = motor.pedir_comparar(
        [[con, "con({0}, {1})", [2]], [sin, "sin({0})", [2]]], ["7", "{}"], ["3", "{}"]
    )
    assert r["datos"] == ["7", "{}"]
    assert [(una["resultado"], una["cuenta"]) for una in r["medidas"]] == [("7", 1), ("7", 1)]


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
    "datos, esperado, bien",
    [
        ("1, 3", "0.33", True),
        ("1, 3", "0.34", False),
        ("2, 3", "0.7", True),
        ("1, 30", "0.0", False),
    ],
)
def test_un_caso_propio_se_puede_escribir_redondeado(datos, esperado, bien):
    assert motor.pedir_caso(ENTRE, "entre", datos, esperado)["bien"] == bien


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


CAJA = """class Caja:
    def __init__(self, lista):
        if not lista:
            raise ValueError("vacía")
        self.lista = lista
        self.total = sum(lista)

    def __add__(self, otra):
        juntas = []
        for x in otra.lista:
            juntas.append(x)
        return Caja(self.lista + juntas)

    def cabe(self, x):
        return self.total + x < 10

    def __repr__(self):
        return f"caja de {self.total}\""""


def test_sigue_el_metodo_que_usa_la_expresion():
    frases = "9: Empieza con {self.total}.\n5: Guarda {lista}.\nfin: Devuelve {self.total}."
    r = pedir(
        "pasos",
        CAJA,
        "Caja({0}) + Caja({1})",
        ["[1]", "[2, 3]"],
        ["[1]", "[1]"],
        {"frases": frases},
    )
    assert (r["expresion"], r["resultado"]) == ("Caja([1]) + Caja([2, 3])", "caja de 6")
    assert r["total_vueltas"] == 2
    # Crear las dos cajas no se cuenta. Sí se para en la tercera, porque la ficha dice algo de ella.
    lineas = [(p["linea"], p.get("dentro")) for p in r["pasos"]]
    assert lineas == [
        *((n, None) for n in (9, 10, 11, 10, 11, 10, 12)),
        (5, "__init__"),
        (12, None),
    ]
    assert r["pasos"][0]["variables"] == {
        "self.lista": "[1]",
        "self.total": "1",
        "otra.lista": "[2, 3]",
        "otra.total": "5",
    }
    assert r["columnas"][0] == "x" and "self.lista" in r["columnas"]
    # A medio hacer, un objeto solo tiene lo que ya se le ha dado.
    assert r["pasos"][-2]["variables"] == {"lista": "[1, 2, 3]"}
    assert motor.medir(CAJA, "da Caja([1, 2]).cabe(3)") is True
    assert motor.Ejecucion(CAJA, "Caja([1, 2]).cabe(3)").funcion == "cabe"
    assert motor.Ejecucion(CAJA, "Caja([])").error["tipo"] == "ValueError"


def test_un_objeto_se_compara_por_como_se_escribe():
    casos = "Caja([1]) + Caja([2]) = caja de 3; Caja([4]).cabe(5) = True; Caja([1]) = caja de 2"
    assert [caso["bien"] for caso in motor.pedir_casos(CAJA, casos)] == [True, True, False]
    suyo = motor.pedir_caso(CAJA, "Caja", "Caja([1]) + Caja([5])", "caja de 6")
    assert suyo == {
        "mal": None,
        "expresion": "Caja([1]) + Caja([5])",
        "esperado": "caja de 6",
        "bien": True,
    }
    for escrita in ("[1]", "mcd(1, 2)", "Caja(["):
        assert motor.pedir_caso(CAJA, "Caja", escrita, "caja de 6") == {"mal": "datos"}
    assert motor.pedir_caso(CAJA, "Caja", "Caja([])", "1") == {"mal": "falla"}
    rota = CAJA.replace("self.lista + juntas", "juntas")
    for escrita, bien in (("Caja([0]) + Caja([5])", True), ("Caja([1]) + Caja([5])", False)):
        assert motor.pedir_romper(rota, CAJA, "Caja", escrita, "True")["bien"] is bien


def test_los_conjuntos_se_ensenan_en_orden():
    assert motor.texto({3, 100, 20}) == "{3, 20, 100}"
    assert motor.texto({"b", "a"}) == "{'a', 'b'}"
    assert (motor.texto(set()), motor.texto((1,)), motor.texto((1, [2]))) == (
        "set()",
        "(1,)",
        "(1, [2])",
    )
    assert motor.texto(set(range(200))) == "{0, 1, 2, 3, 4, …, 197, 198, 199} (200 elementos)"
    assert motor.leer_entrada("lambda x, y: x < y") == ("lambda x, y: x < y", "relacion")


CADENA = """class Nodo:
    def __init__(self, valor, siguiente):
        self.valor = valor
        self.siguiente = siguiente


def colar(n):
    primero = Nodo(1, None)
    otro = Nodo(n, primero)
    primero = None
    return otro.valor"""


def test_los_objetos_se_dibujan_con_sus_flechas():
    r = pasos(CADENA, "colar", ["7"])
    vistos = [paso.get("objetos") for paso in r["pasos"]]
    assert vistos[0] is None  # todavía no hay ninguno
    uno = {"clase": "Nodo", "datos": {"valor": "1", "siguiente": "None"}}
    assert vistos[1] == {"todos": [uno], "variables": {"primero": 0}}
    # Cada uno es siempre el mismo número, aunque ninguna variable apunte ya a él.
    dos = {"clase": "Nodo", "datos": {"valor": "7", "siguiente": 1}}
    assert vistos[2] == {
        "todos": [uno, {**dos, "datos": {"valor": "7", "siguiente": 0}}],
        "variables": {"primero": 0, "otro": 1},
    }
    assert vistos[3] == {"todos": vistos[2]["todos"], "variables": {"otro": 1}}
    # En la tabla de variables, uno dentro de otro se nombra por lo primero que guarda.
    assert r["pasos"][2]["variables"]["otro.siguiente"] == "Nodo(1)"


def test_un_objeto_que_dice_como_se_escribe_no_lleva_flechas():
    fuente = "def f(a):\n    mitad = Fraccion(a, 2)\n    return mitad"
    assert all("objetos" not in paso for paso in pasos(fuente, "f", ["1"])["pasos"])


CUEVA = """def recorrer(red, inicio):
    for cruce in red:
        yield cruce
    yield inicio"""


def test_una_funcion_que_entrega_de_una_en_una_es_una_sola_llamada():
    r = pedir(
        "pasos",
        CUEVA,
        "list(recorrer({0}, {1}))",
        ['["A", "B"]', '"C"'],
        ['["A"]', '"C"'],
        {"frases": "3: Entrega {cruce}.\nfin: Ya no queda nada."},
    )
    assert r["resultado"] == "['A', 'B', 'C']"
    assert [p["linea"] for p in r["pasos"]] == [2, 3, 2, 3, 2, 4, 4]
    assert [p.get("entregado") for p in r["pasos"]] == [
        *[None] * 2,
        *[["'A'"]] * 2,
        *[["'A'", "'B'"]] * 2,
        ["'A'", "'B'", "'C'"],
    ]
    assert r["pasos"][1]["frase"] == "Entrega A." and r["pasos"][-1]["frase"] == "Ya no queda nada."
    assert ["devuelve" in p for p in r["pasos"]] == [*[False] * 6, True]
    assert r["total_vueltas"] == 2


@pytest.mark.parametrize(
    "escrita, clase",
    [
        ('[["Ana", "Leo"], ["Leo", "Eva"]]', "parejas"),
        ('[["A", "B", 5], ["B", "C", 2.5]]', "tramos"),
        ('["Ana", "Leo"]', "textos"),
        ("[]", "lista"),
        ("[[1, 2]]", "matriz"),
        ('[["Ana", "Leo"], ["Eva"]]', None),
        ('[["A", "B", 5], ["B", "C"]]', None),
        ('[["Ana", 5]]', None),
        ('{"A": []}', "diccionario"),
    ],
)
def test_que_clase_de_dato_es(escrita, clase):
    assert motor.leer_entrada(escrita)[1] == clase


def test_a_secas_da_lo_mismo_sin_anotar_nada():
    """Para comprobar basta con lo que da. Apuntar cada paso tarda varias veces más."""
    fuente = (
        "def f(n):\n    t = 0\n    for i in range(n):\n        t += 10 // (5 - i)\n    return t"
    )
    for expresion in ("f(0)", "f(5)", "f(6)"):
        entera = motor.Ejecucion(fuente, expresion)
        a_secas = motor.Ejecucion(fuente, expresion, a_secas=True)
        assert a_secas.resumen() == entera.resumen()
        assert entera.pasos and not a_secas.pasos
    assert motor.Ejecucion("def f():\n    while True:\n        pass", "f()", a_secas=True).detenido


@pytest.mark.parametrize("a_secas", [False, True])
def test_los_objetos_se_sueltan_de_uno_en_uno(a_secas):
    """Al de la web no le queda sitio para soltar mil seguidos. Lo que se devuelve no se toca."""
    fuente = """
class Nodo:
    def __init__(self, valor, siguiente):
        self.valor, self.siguiente = valor, siguiente

def cadena(n):
    primero = None
    for i in range(n):
        primero = Nodo(i, primero)
    return {}
"""
    ejecucion = motor.Ejecucion(fuente.format("primero.valor"), "cadena(3)", a_secas=a_secas)
    nodo = ejecucion.marco.f_locals["primero"]
    segundo = nodo.siguiente
    del ejecucion
    gc.collect()
    assert vars(nodo) == vars(segundo) == {}

    devuelto = motor.Ejecucion(fuente.format("primero"), "cadena(3)", a_secas=a_secas).valor
    gc.collect()
    assert devuelto.siguiente.siguiente.valor == 0
