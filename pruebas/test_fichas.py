"""Todo lo que afirma una ficha se ejecuta para comprobar que es cierto."""

import ast
import re
from functools import cache
from itertools import pairwise, product
from pathlib import Path

import motor
import pytest

RAIZ = Path(__file__).parent.parent
PASOS = ["A mano", "Predecir", "Ejecutar", "Entender", "Cambiar", "Llevar al límite", "Resolver"]
MODULOS = sorted((RAIZ / "algoritmos").glob("etapa_*.py"))
RUTAS = sorted(
    (RAIZ / "fichas").glob("etapa-*/[0-9]*.md"),
    key=lambda ruta: [int(n) for n in re.findall(r"\d+", f"{ruta.parent.name} {ruta.name}")],
)


MILES = "\u00a0"  # el espacio que separa los millares


def en_texto(n):
    """Un número como se escribe para leerlo: 2144 y 45 760."""
    return f"{n:,}".replace(",", MILES) if n > 9999 else str(n)


def campos(bloque):
    return dict(re.findall(r"^([\w-]+): (.+)$", bloque, re.M))


def separar_bloques(texto):
    return re.findall(r"```([\w-]+)\n(.*?)\n```", texto, re.S)


class Problema:
    def __init__(self, texto):
        self.texto = texto
        self.titulo = texto.split("\n")[0]
        bloques = dict(separar_bloques(texto))
        self.inicio, self.solucion = bloques["empieza"], bloques["resuelto"]
        self.funcion = re.match(r"def (\w+)", self.inicio)[1]
        self.datos = campos(bloques["problema"])
        self.casos = self.datos["casos"]
        self.pistas = re.findall(r"^pista: ", bloques["problema"], re.M)


def leer_problemas(texto):
    return [Problema(trozo) for trozo in re.split(r"^### ", texto, flags=re.M)[1:]]


MEZCLADOS = {
    ruta.parent.name: ruta.read_text() for ruta in (RAIZ / "fichas").glob("etapa-*/mezclados.md")
}


class Ficha:
    def __init__(self, ruta):
        self.contenido = ruta.read_text()
        self.datos = campos(self.contenido.split("\n## ")[0])
        self.bloques = dict(separar_bloques(self.contenido))
        self.problemas = leer_problemas(self.contenido)
        modulo = RAIZ / "algoritmos" / f"{ruta.parent.name.replace('-', '_')}.py"
        con = self.datos["con"].split(", ") if "con" in self.datos else []
        self.fuente = motor.extraer(modulo.read_text(), *con, self.datos["funcion"])
        self.guion = {
            "invariante": self.datos.get("invariante"),
            "observar": self.datos.get("observar"),
            "frases": self.bloques["frases"],
            "pregunta": self.bloques.get("pregunta"),
            "comparar": self.bloques.get("comparar"),
        }
        entradas = re.findall(r"\w+ = (.+?)(?=, \w+ = |$)", self.datos["entradas"])
        self.ejemplo = f"{self.datos['funcion']}({', '.join(entradas)})"

    def limites(self):
        """Los casos límite: expresión, resultado esperado y comentario."""
        for linea in self.bloques["limite"].split("\n"):
            caso, comentario = linea.split(" | ")
            yield *caso.rsplit(" = ", 1), comentario

    def arreglos(self):
        """Los casos límite que se resuelven: los datos del arreglo y el código que lo aplica."""
        arreglos = []
        for lenguaje, contenido in separar_bloques(self.contenido):
            if lenguaje == "arreglo":
                arreglos.append((campos(contenido), self.fuente))
            elif lenguaje == "arreglado":
                arreglos[-1] = (arreglos[-1][0], contenido)
        return arreglos


@pytest.fixture(params=RUTAS, ids=lambda ruta: ruta.stem)
def ficha(request):
    return Ficha(request.param)


def test_hay_fichas_y_sus_nombres_no_se_repiten():
    nombres = [re.sub(r"^\d+-", "", ruta.stem) for ruta in RUTAS]
    assert nombres and len(nombres) == len(set(nombres))


def test_tiene_todos_los_pasos(ficha):
    """Las etapas que no se han rehecho todavía no traen problemas."""
    pasos = re.findall(r"^## (.+)$", ficha.contenido, re.M)
    assert pasos == (PASOS if ficha.problemas else PASOS[:-1])


def test_explica_todas_las_lineas(ficha):
    explicadas = [int(n) for n in re.findall(r"^(\d+): ", ficha.bloques["lineas"], re.M)]
    escritas = [n for n, linea in enumerate(ficha.fuente.split("\n"), 1) if linea]
    assert explicadas == escritas


def test_la_prediccion_es_correcta(ficha):
    prediccion = campos(ficha.bloques["predecir"])
    assert str(motor.medir(ficha.fuente, prediccion["comprobar"])) == prediccion["respuesta"]


def test_las_pistas_son_para_quien_falla(ficha):
    bloque = ficha.bloques["predecir"]
    errores = re.findall(r"^si (.+?): .+$", bloque, re.M)
    assert campos(bloque)["respuesta"] not in errores
    assert "pista" in campos(bloque) or not errores


def test_las_partes_nombran_el_codigo_en_orden(ficha):
    if "partes" not in ficha.bloques:
        pytest.skip("esta ficha no nombra las partes")
    partes = re.findall(r"^(\d+)(?:-(\d+))?: .+$", ficha.bloques["partes"], re.M)
    lineas = [n for desde, hasta in partes for n in range(int(desde), int(hasta or desde) + 1)]
    assert len(partes) == ficha.bloques["partes"].count("\n") + 1
    assert lineas == sorted(set(lineas)) and lineas[-1] <= ficha.fuente.count("\n") + 1


def test_dice_que_se_aprende(ficha):
    if "aprendes" in ficha.datos:
        assert ficha.datos["aprendes"].startswith("a ")


def test_el_ejemplo_funciona_y_el_invariante_no_cambia(ficha):
    e = motor.Ejecucion(ficha.fuente, ficha.ejemplo, **ficha.guion)
    assert e.error is None and not e.detenido
    if e.invariante:
        assert len({vuelta["extra"] for vuelta in e.vueltas}) == 1
    if "columnas" in ficha.datos:
        assert set(ficha.datos["columnas"].split(", ")) <= {*e.columnas, *e.nuevas}


def test_cada_paso_tiene_su_frase(ficha):
    limites = [e for e, esperado, _ in ficha.limites() if esperado != "MEMORIA"]
    for expresion in [ficha.ejemplo, *limites]:
        for paso in motor.Ejecucion(ficha.fuente, expresion, **ficha.guion).pasos:
            assert "devuelve" in paso or paso["frase"], (expresion, paso["linea"])
            if "devuelve" in paso and paso["frase"]:
                assert paso["frase"].startswith(f"Devuelve {paso['devuelve']}.")


def test_las_preguntas_se_contestan_con_lo_que_pasa_despues(ficha):
    if not ficha.guion["pregunta"]:
        pytest.skip("esta ficha no pregunta")
    bloques = ficha.guion["pregunta"].split("\n\n")
    comprobar = [re.search(r"^comprobar: \{(.+)\}$", bloque, re.M) for bloque in bloques]
    pasos = motor.Ejecucion(ficha.fuente, ficha.ejemplo, **ficha.guion).pasos
    preguntas = [(p["pregunta"], despues) for p, despues in pairwise(pasos) if p["pregunta"]]
    assert {pregunta["cual"] for pregunta, _ in preguntas} == set(range(len(bloques)))

    def valores(paso):
        return {k: ast.literal_eval(v) for k, v in paso["variables"].items()}

    def luego(linea):
        """Las variables la próxima vez que se llega a esa línea."""
        return valores(next(p for p in pasos[pasos.index(despues) :] if p["linea"] == linea))

    for pregunta, despues in preguntas:
        assert all(pregunta["contesta"].values())
        assert pregunta["respuesta"] in pregunta["contesta"]
        if como := comprobar[pregunta["cual"]]:
            fin = valores(pasos[-1])
            pasa = eval(
                como[1], {**valores(despues), "linea": despues["linea"], "fin": fin, "luego": luego}
            )
            assert pregunta["respuesta"] == str(pasa)
        elif pregunta["respuesta"] != "None":
            assert pregunta["respuesta"] in despues["variables"].values()


def test_lo_que_se_compara_crece_hasta_el_final(ficha):
    if not ficha.guion["comparar"]:
        pytest.skip("esta ficha no compara")
    pasos = motor.Ejecucion(ficha.fuente, ficha.ejemplo, **ficha.guion).pasos
    for metodo in zip(*(paso["comparar"] for paso in pasos), strict=True):
        assert None not in metodo and list(metodo) == sorted(metodo)
    otros, propio = pasos[-1]["comparar"][:-1], pasos[-1]["comparar"][-1]
    assert otros and all(propio < otro for otro in otros)


def test_la_solucion_pasa_y_el_inicio_no(ficha):
    casos = campos(ficha.bloques["cambiar"])["casos"]
    solucion = motor.pedir_casos(ficha.bloques["solucion"], casos)
    assert len(solucion) == len(motor.separar_casos(casos))
    assert all(caso["bien"] for caso in solucion)
    inicio = ficha.bloques.get("inicio", ficha.fuente)
    assert not all(caso["bien"] for caso in motor.pedir_casos(inicio, casos))


def test_lo_que_se_lleva_al_laboratorio_funciona(ficha, capsys):
    if "laboratorio" not in ficha.bloques:
        pytest.skip("esta ficha no trae código para el laboratorio")
    exec("from algoritmos import *\n" + ficha.bloques["laboratorio"], {})
    assert capsys.readouterr().out


def test_los_casos_limite_son_ciertos(ficha):
    for expresion, esperado, comentario in ficha.limites():
        if esperado == "MEMORIA":
            continue  # depende de la memoria que da el navegador: se comprueba en e2e
        e = motor.Ejecucion(ficha.fuente, expresion)
        if esperado == "LIMITE":
            assert e.detenido, expresion
            continue
        if esperado.endswith("Error"):
            assert e.error["tipo"] == esperado, expresion
            continue
        assert repr(e.valor) == repr(eval(esperado)), expresion
        dicho = re.search(rf"([\d{MILES}]+|Dos) vueltas", comentario)
        if dicho:
            vueltas = 2 if dicho[1] == "Dos" else int(dicho[1].replace(MILES, ""))
            assert e.total_vueltas == vueltas, expresion


def test_los_limites_se_resuelven(ficha):
    if not ficha.problemas:
        pytest.skip("esta etapa no se ha rehecho todavía")
    fallan = [
        expresion
        for expresion, esperado, comentario in ficha.limites()
        if comentario.startswith("Falla") or esperado in ("LIMITE", "MEMORIA")
    ]
    assert [datos["caso"] for datos, _ in ficha.arreglos()] == fallan
    for datos, fuente in ficha.arreglos():
        assert datos["pista"] and datos["idea"]
        for expresion, esperado in motor.separar_casos(datos["prueba"]):
            e = motor.Ejecucion(fuente, expresion)
            if esperado.endswith("Error"):
                assert e.error["tipo"] == esperado, expresion
            else:
                assert repr(e.valor) == repr(eval(esperado)), expresion


def test_la_otra_forma_hace_lo_mismo(ficha):
    if "otra" not in ficha.bloques:
        pytest.skip("esta ficha no enseña otra forma de escribirlo")
    funcion = ficha.datos["funcion"]
    una, otra = {}, {}
    exec(ficha.fuente, una)
    exec(ficha.bloques["otra"], otra)
    for datos in product(range(12), repeat=ficha.datos["entradas"].count(" = ")):
        assert una[funcion](*datos) == otra[funcion](*datos), datos


def test_cada_ficha_trae_cuatro_problemas_de_menos_a_mas(ficha):
    if not ficha.problemas:
        pytest.skip("esta etapa no se ha rehecho todavía")
    orden = ["Usarlo", "Darle la vuelta", "Combinarlo"]
    clases = [orden.index(problema.datos["clase"]) for problema in ficha.problemas]
    assert len(clases) == 4 and clases == sorted(clases) and {*clases} == {0, 1, 2}


PROBLEMAS = [
    problema
    for texto in [*(ruta.read_text() for ruta in RUTAS), *MEZCLADOS.values()]
    for problema in leer_problemas(texto)
]


@pytest.mark.parametrize("problema", PROBLEMAS, ids=lambda problema: problema.funcion)
def test_cada_problema_tiene_solucion(problema):
    assert len(problema.pistas) == 2
    solucion = motor.pedir_casos(problema.solucion, problema.casos)
    assert len(solucion) == len(motor.separar_casos(problema.casos)) >= 4
    assert all(caso["bien"] for caso in solucion)


def test_los_problemas_no_se_repiten():
    nombres = [problema.funcion for problema in PROBLEMAS]
    assert len(nombres) == len(set(nombres))


def test_los_numeros_de_los_mezclados_son_ciertos():
    for texto in MEZCLADOS.values():
        for bloque in re.findall(r"```datos\n(.*?)\n```", texto, re.S):
            for linea in bloque.split("\n"):
                expresion, valor = linea.rsplit(" = ", 1)
                assert eval(expresion) == int(valor), expresion
                assert re.search(rf"(?<![\d.]){en_texto(int(valor))}(?!\d)", texto), valor


def test_los_numeros_del_texto_son_ciertos(ficha):
    """El bloque `datos` dice cómo se calcula cada número que se cuenta en el texto."""
    fuente = "\n\n\n".join(modulo.read_text() for modulo in MODULOS)
    solo = cache(lambda expresion: motor.extraer(fuente, expresion))
    ambiente = {
        "vueltas": lambda e: motor.Ejecucion(solo(e.split("(")[0]), e).total_vueltas,
        "veces": lambda linea, e: motor.Ejecucion(ficha.fuente, e).veces[linea],
    }
    exec(fuente, ambiente)
    texto = re.sub(r"```datos\n.*?\n```", "", ficha.contenido, flags=re.S)
    for bloque in re.findall(r"```datos\n(.*?)\n```", ficha.contenido, re.S):
        for linea in bloque.split("\n"):
            expresion, valor = linea.rsplit(" = ", 1)
            assert eval(expresion, ambiente) == int(valor), expresion
            assert re.search(rf"(?<![\d.]){en_texto(int(valor))}(?!\d)", texto), valor


def test_ningun_numero_lleva_punto_en_los_millares():
    """Para Python 1.000 es uno: quien lo copiara obtendría un resultado falso."""
    for ruta in (RAIZ / "fichas").glob("etapa-*/*.md"):
        texto = ruta.read_text()
        assert not re.findall(r"(?<![\d.])[1-9]\d{0,2}(?:\.\d{3})+(?![\d.])", texto), ruta.name
        assert not re.findall(rf"(?<![\d{MILES}])\d{MILES}\d{{3}}(?![\d{MILES}])", texto), ruta.name


def test_los_ejemplos_de_python_son_ciertos(ficha):
    """Lo que se escribe como «`13 // 2` es `6`» o «`range(2, 4)` da 2 y 3»."""
    for expresion, valor in re.findall(r"`([^`]+)` es `([^`]+)`", ficha.contenido):
        assert eval(expresion) == eval(valor), expresion
    for expresion, valores in re.findall(r"`(range\([^`]+)` da ([\d, y]+)", ficha.contenido):
        assert list(eval(expresion)) == [int(n) for n in re.findall(r"\d+", valores)], expresion
