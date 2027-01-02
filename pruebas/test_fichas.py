"""Todo lo que afirma una ficha se ejecuta para comprobar que es cierto."""

import ast
import math
import random
import re
from copy import deepcopy
from fractions import Fraction
from functools import cache
from itertools import pairwise, product
from pathlib import Path
from types import SimpleNamespace

import motor
import pytest

import algoritmos

RAIZ = Path(__file__).parent.parent
PASOS = ["A mano", "Predecir", "Ejecutar", "Entender", "Cambiar", "Llevar al límite"]
PASOS_NUEVOS = [*PASOS, "Variantes", "En la práctica", "Resolver"]
PARTES_DE_PRACTICA = [
    "Lo que se usa",
    "Qué hace distinto",
    "Cuánto se gana",
    "Qué límites quita",
    "Una costumbre",
    "Cuándo escribir la tuya",
]
MODULOS = sorted((RAIZ / "algoritmos").glob("etapa_*.py"))
TODOS = "\n\n\n".join(modulo.read_text() for modulo in MODULOS)
VARIANTES = (RAIZ / "algoritmos" / "variantes.py").read_text()
TIPOS = ["Punto de partida", "Escrita de otra forma", "Otra idea", "Para casos difíciles"]
RUTAS = sorted(
    (RAIZ / "fichas").glob("etapa-*/[0-9]*.md"),
    key=lambda ruta: [int(n) for n in re.findall(r"\d+", f"{ruta.parent.name} {ruta.name}")],
)


MILES = "\u00a0"  # el espacio que separa los millares


def en_texto(n):
    """Un número como se escribe para leerlo: 2144 y 45 760."""
    escrito = f"{n:,}".replace(",", MILES) if n > 9999 else str(n)
    return escrito.replace("-", "−")


def campos(bloque):
    return dict(re.findall(r"^([\w-]+): (.+)$", bloque, re.M))


def separar_datos(datos):
    """«[2, 5], 3» son dos datos: las comas de una lista, un lambda o un texto no separan."""
    lista = r"\[(?:[^\[\]]|\[[^\[\]]*\])*\]"
    diccionario = r"\{[^{}]*\}"
    trozos = re.findall(rf"""(?:"[^"]*"|lambda [\w, ]+:|{lista}|{diccionario}|[^,\[\]])+""", datos)
    return [trozo.strip() for trozo in trozos]


def con_huecos(expresion, nombres):
    """Como en la web: `mcd(a, b)` pasa a `mcd({0}, {1})`."""
    datos = rf"(?<![\w.])({'|'.join(nombres)})(?!\w)"
    return re.sub(datos, lambda uno: f"{{{nombres.index(uno[1])}}}", expresion)


def da_lo_que_dice(valor, escrito):
    """Un objeto se compara por cómo se escribe."""
    if motor.lleva_objetos(valor):
        return motor.texto(valor) == escrito
    # Una fracción de Python se lee `1/2`, y un conjunto no tiene orden.
    return motor.en_corto(valor) == escrito or motor.texto(valor) == motor.texto(eval(escrito))


def separar_bloques(texto):
    marcas = re.findall(r"^```(.*)$", texto, re.M)
    assert all(marcas[::2]), "hay un bloque sin nombre, y la web no lo acepta"
    return re.findall(r"```([\w-]+)\n(.*?)\n```", texto, re.S)


class Problema:
    def __init__(self, texto):
        self.texto = texto
        self.titulo = texto.split("\n")[0]
        bloques = dict(separar_bloques(texto))
        self.inicio, self.solucion = bloques["empieza"], bloques["resuelto"]
        self.datos = campos(bloques["problema"])
        self.casos = self.datos["casos"]
        # Puede llevar otra que la ayuda: la suya es la que se llama en los casos.
        escritas = re.findall(r"^(?:def|class) (\w+)", self.inicio, re.M)
        usadas = [una for una in escritas if re.search(rf"\b{una}\(", self.casos)]
        self.funcion = usadas[0] if usadas else escritas[0]
        self.pistas = re.findall(r"^pista: ", bloques["problema"], re.M)


def leer_problemas(texto):
    trozos = re.split(r"^### ", texto, flags=re.M)[1:]
    return [Problema(trozo) for trozo in trozos if "\n```problema\n" in trozo]


class Variante:
    def __init__(self, texto):
        self.titulo = texto.split("\n")[0]
        bloques = dict(separar_bloques(texto))
        self.datos, self.prediccion = campos(bloques["variante"]), bloques["predecir"]
        self.funcion = self.datos["funcion"]
        # Con las que usa y cuyo trabajo también se cuenta, encima.
        con = self.datos["con"].split(", ") if "con" in self.datos else []
        # Las que no son de ninguna ficha, como una clase suya, se enseñan con ella.
        propias = [x for x in con if re.search(rf"^(def|class) {x}\b", VARIANTES, re.M)]
        oficiales = [x for x in con if x not in propias]
        codigos = [motor.extraer(TODOS, *oficiales)] if oficiales else []
        self.fuente = "\n\n".join([*codigos, motor.extraer(VARIANTES, *propias, self.funcion)])
        usa = self.datos.get("la-oficial-usa")
        self.usa_la_oficial = [motor.extraer(TODOS, *usa.split(", "))] if usa else []

    def oficial(self, ficha):
        """El código de la ficha, con lo que usa y cuyo trabajo también se cuenta, encima."""
        return "\n\n".join([*self.usa_la_oficial, ficha.fuente])

    def llamada(self, nombres):
        """Cómo se escribe, con los nombres de los datos. La que no pide alguno no lo recibe."""
        if "llama" in self.datos:
            return self.datos["llama"]
        pide = len(motor.parametros(self.fuente, self.funcion).args)
        return f"{self.funcion}({', '.join(nombres[:pide])})"

    def valen(self, datos):
        """Si con esos datos tiene que dar lo mismo que la oficial."""
        return eval(self.datos["iguales"], vars(algoritmos) | datos)

    def iguales(self, una, otra):
        """Las que se acercan por caminos distintos dicen cuánto se pueden separar.

        Las que no devuelven lo mismo que la oficial, cómo se comparan.
        """
        if "compara" in self.datos:
            return eval(self.datos["compara"], vars(algoritmos) | {"una": una, "otra": otra})
        if "margen" in self.datos and una is not None and otra is not None:
            margen = float(self.datos["margen"])
            if isinstance(una, list):
                parejas = zip(una, otra, strict=True)
                return all(math.isclose(x, y, rel_tol=margen, abs_tol=margen) for x, y in parejas)
            return math.isclose(una, otra, rel_tol=margen, abs_tol=margen)
        return motor.iguales(una, otra)


MEZCLADOS = {
    ruta.parent.name: ruta.read_text() for ruta in (RAIZ / "fichas").glob("etapa-*/mezclados.md")
}


class Ficha:
    def __init__(self, ruta):
        self.contenido = ruta.read_text()
        cabecera, *secciones = re.split(r"^## ", self.contenido, flags=re.M)
        pasos = dict(seccion.split("\n", 1) for seccion in secciones)
        self.datos = campos(cabecera)
        resolver = pasos.pop("Resolver", "")
        self.problemas = leer_problemas(resolver)
        self.romper = dict(separar_bloques(resolver))
        # La última parte de «Variantes» es la tabla que dice cuál usar.
        *variantes, self.cual = re.split(r"^### ", pasos.pop("Variantes", ""), flags=re.M)
        self.variantes = [Variante(texto) for texto in variantes[1:]]
        self.practica = pasos.pop("En la práctica", "")
        bloques = separar_bloques("\n".join(pasos.values()))
        self.bloques = dict(bloques)
        # Puede haber varias, y todas se comprueban.
        self.predicciones = [suyo for nombre, suyo in bloques if nombre == "predecir"]
        modulo = RAIZ / "algoritmos" / f"{ruta.parent.name.replace('-', '_')}.py"
        con = self.datos["con"].split(", ") if "con" in self.datos else []
        self.fuente = motor.extraer(modulo.read_text(), *con, self.datos["funcion"])
        acompanan = [x for x in self.datos.get("acompañan", "").split(", ") if x]
        self.suyas = {x: motor.extraer(modulo.read_text(), x) for x in acompanan}
        self.guion = {
            "invariante": self.datos.get("invariante"),
            "observar": self.datos.get("observar"),
            "frases": self.bloques["frases"],
            "pregunta": self.bloques.get("pregunta"),
            "comparar": self.bloques.get("comparar"),
            "curva": self.datos.get("curva"),
            "entera": self.datos.get("entera"),
            "ademas": self.datos.get("ademas"),
        }
        entradas = re.findall(r"(\w+) = (.+?)(?=, \w+ = |$)", self.datos["entradas"])
        self.nombres = [nombre for nombre, _ in entradas]
        self.valores = [valor for _, valor in entradas]
        por_defecto = f"{self.datos['funcion']}({', '.join(self.nombres)})"
        self.llamada = self.datos.get("llamada", por_defecto)
        self.ejemplo = motor.llenar(con_huecos(self.llamada, self.nombres), self.valores)

    def fuente_de(self, expresion):
        """El código de la función que nombra un caso: la oficial, o una de las que la acompañan."""
        return self.suyas.get(re.search(r"\w+(?=\()", expresion)[0], self.fuente)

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
                fuente = motor.extraer(VARIANTES, *contenido.split(", "))
                arreglos[-1] = (arreglos[-1][0], fuente)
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
    assert pasos == (PASOS_NUEVOS if ficha.problemas else PASOS)


def test_lo_que_se_pide_en_papel_tiene_su_respuesta(ficha):
    a_mano = re.search(r"^## A mano\n(.*?)^## ", ficha.contenido, re.M | re.S)[1]
    piden = [x.start() for x in re.finditer(r"^\*\*Ahora tú\.?\*\*", a_mano, re.M)]
    contestan = [x.start() for x in re.finditer(r"^```respuesta$", a_mano, re.M)]
    assert len(piden) == len(contestan) == 1 and piden < contestan


def test_ninguna_ficha_se_cita_por_su_numero():
    """El número no se ve en la web: «la 10.4» no dice a dónde ir."""
    for ruta in (RAIZ / "fichas").glob("etapa-*/*.md"):
        assert not re.search(r"\b(?:la|de|en) (?:1\d|[1-9])\.[1-9]\b(?![\d.])", ruta.read_text()), (
            ruta
        )


def test_explica_todas_las_lineas(ficha):
    explicadas = [int(n) for n in re.findall(r"^(\d+): ", ficha.bloques["lineas"], re.M)]
    escritas = [n for n, linea in enumerate(ficha.fuente.split("\n"), 1) if linea]
    assert explicadas == escritas


def test_las_predicciones_son_correctas(ficha):
    for prediccion in map(campos, ficha.predicciones):
        assert str(motor.medir(ficha.fuente, prediccion["comprobar"])) == prediccion["respuesta"]


def test_las_pistas_son_para_quien_falla(ficha):
    for bloque in ficha.predicciones:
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
    # La última no puede faltar en el ejemplo, ni en ningún caso si la hay para todos.
    siempre = re.search("^fin: ", ficha.guion["frases"], re.M)
    for expresion in [ficha.ejemplo, *limites]:
        fuente = ficha.fuente_de(expresion)
        if fuente != ficha.fuente or f"{ficha.datos['funcion']}(" not in expresion:
            continue  # las frases son de la oficial
        e = motor.Ejecucion(fuente, expresion, **ficha.guion)
        for paso in e.pasos:
            assert "devuelve" in paso or paso["frase"], (expresion, paso["linea"])
            if "devuelve" in paso and e.error:
                assert paso["frase"].startswith("Falla en la línea")
            elif "devuelve" in paso and (paso["frase"] or siempre or expresion == ficha.ejemplo):
                assert paso["frase"], (expresion, "la última")
                valor = paso["devuelve"]
                if motor.entrega(fuente, ficha.datos["funcion"]):  # no devuelve: va entregando
                    assert paso["frase"].startswith("Ha terminado. ")
                    continue
                if valor.startswith("{") and "[" in valor:  # una red, tampoco
                    valor = f"un diccionario con {valor.count('[')} listas"
                if valor.startswith("[["):  # una tabla no se lee en una frase: se dice cuánto mide
                    filas = valor.count("]") - 1
                    valor = f"{filas} {'fila' if filas == 1 else 'filas'}"
                    assert re.match(rf"Devuelve {valor}( de \d+)?\. \S", paso["frase"])
                else:
                    assert paso["frase"].startswith(f"Devuelve {valor}.")


def test_las_preguntas_se_contestan_con_lo_que_pasa_despues(ficha):
    if not ficha.guion["pregunta"]:
        pytest.skip("esta ficha no pregunta")
    bloques = ficha.guion["pregunta"].split("\n\n")
    comprobar = [re.search(r"^comprobar: \{(.+)\}$", bloque, re.M) for bloque in bloques]
    ejecucion = motor.Ejecucion(ficha.fuente, ficha.ejemplo, **ficha.guion)
    pasos = ejecucion.pasos
    preguntas = [(p["pregunta"], despues) for p, despues in pairwise(pasos) if p["pregunta"]]
    assert {pregunta["cual"] for pregunta, _ in preguntas} == set(range(len(bloques)))

    def valores(paso):
        """Los valores de las variables. Una función está escrita con su `lambda`."""
        sabe = {"inf": math.inf, "Fraction": Fraction}
        # Una fracción se lee `1/2`.
        exacto = {
            k: re.sub(r"(-?\d+)/(\d+)", r"Fraction(\1, \2)", v)
            for k, v in paso["variables"].items()
            if "." not in k  # lo que guarda un objeto se mira en él
        }
        dibujo = paso.get("objetos") or {"todos": [], "variables": {}}
        objetos = [SimpleNamespace() for _ in dibujo["todos"]]
        for objeto, uno in zip(objetos, dibujo["todos"], strict=True):
            for suyo, v in uno["datos"].items():
                setattr(objeto, suyo, objetos[v] if isinstance(v, int) else eval(v, sabe))
        señalados = {k: objetos[cual] for k, cual in dibujo["variables"].items()}
        return {k: valer(v, sabe) for k, v in exacto.items()} | señalados

    def valer(escrito, sabe):
        """Una fórmula, como `( x + 3 )`, se queda como está: no se calcula. Y el dado, también."""
        if escrito.startswith("( ") or escrito == "un generador de azar":
            return escrito
        try:
            return eval(escrito, sabe)
        except NameError:  # una lista con fórmulas dentro
            return escrito

    def luego(linea):
        """Las variables la próxima vez que se llega a esa línea."""
        return valores(next(p for p in pasos[pasos.index(despues) :] if p["linea"] == linea))

    for pregunta, despues in preguntas:
        assert all(pregunta["contesta"].values())
        assert pregunta["respuesta"] in pregunta["contesta"]
        if como := comprobar[pregunta["cual"]]:
            fin = valores(pasos[-1])
            sabe = {"linea": despues["linea"], "devuelve": despues.get("devuelve")}
            sabe |= {"fin": fin, "luego": luego, "inicio": ejecucion.inicio}
            pasa = eval(como[1], vars(algoritmos) | valores(despues) | sabe)
            assert pregunta["respuesta"] == str(pasa)  # también una fracción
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
        e = motor.Ejecucion(ficha.fuente_de(expresion), expresion)
        if esperado == "LIMITE":
            assert e.detenido, expresion
            continue
        if esperado.endswith("Error"):
            assert e.error["tipo"] == esperado, expresion
            continue
        assert da_lo_que_dice(e.valor, esperado), expresion
        dicho = re.search(rf"([\d{MILES}]+|Dos) vueltas", comentario)
        if dicho:
            vueltas = 2 if dicho[1] == "Dos" else int(dicho[1].replace(MILES, ""))
            assert e.total_vueltas == vueltas, expresion


def test_los_limites_se_resuelven(ficha):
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
                assert da_lo_que_dice(e.valor, esperado), expresion


def test_ningun_otro_codigo_se_llama_como_el_oficial(ficha):
    nombres = r"^(?:def|class) (\w+)"
    oficial = re.findall(nombres, ficha.fuente, re.M)
    # Menos la de «Rómpelo»: se hace pasar por ella, y se comparan las dos.
    demas = ficha.contenido.replace(ficha.romper["rota"], "")
    assert not {*re.findall(nombres, demas, re.M)} & {*oficial}


VARIANTES_Y_FICHAS = [(v, f) for f in map(Ficha, RUTAS) for v in f.variantes]


@pytest.fixture(params=VARIANTES_Y_FICHAS, ids=lambda par: par[0].funcion)
def par(request):
    return request.param


def nombres_de(red):
    return list(dict.fromkeys(re.findall(r'"([^"]+)"', red)))


def formula(azar, partes, signos, largo=4):
    """Una cuenta cualquiera escrita con espacios, con paréntesis unos dentro de otros."""
    trozos = []
    for _ in range(azar.randint(1, largo)):
        signo = azar.choice(signos)
        # Lo que hay en un paréntesis puede valer 0, y no se divide entre él.
        dentro = largo > 1 and signo != "/" and azar.random() < 0.3
        suya = f"( {formula(azar, partes, signos, largo - 1)} )" if dentro else azar.choice(partes)
        trozos += [signo, suya]
    return " ".join(trozos[1:])


def de_ejemplo(ejemplo, azar, todos=()):
    """Datos parecidos a uno de ejemplo: funciones, matrices de cualquier medida, listas…"""
    if ejemplo.startswith("lambda x, y"):
        # Las tres reparten en grupos: la década, el resto y ser iguales.
        return [lambda x, y: x // 10 == y // 10, lambda x, y: x % 3 == y % 3, lambda x, y: x == y]
    if ejemplo.startswith("lambda t, y"):
        # A qué ritmo cambia algo: según cuánto hay, según la hora y según las dos cosas.
        return [lambda t, y: -0.1 * (y - 20), lambda t, y: 2 * t - 3, lambda t, y: t - 0.05 * y]
    if ejemplo.startswith("lambda t, estado"):
        # Lo mismo con dos cosas: una que cae, un muelle, una que pasa a la otra y un columpio.
        return [
            lambda t, estado: [estado[1], -10],
            lambda t, estado: [estado[1], -2 * estado[0]],
            lambda t, estado: [-0.1 * estado[0], 0.1 * estado[0] + t],
            lambda t, estado: [estado[1], -9.8 * math.sin(estado[0])],
        ]
    if ejemplo.startswith("lambda"):
        # Cruzan el 0 una sola vez, en un número que no es entero.
        return [lambda x: 7.3 - x, lambda x: x**3 - 100, lambda x: 41 - 0.1 * x * x]
    if ejemplo == "{}":
        return [{}]
    if ejemplo.startswith("{"):
        # De cada sitio se puede ir a uno o a varios de los otros.
        sitios = list(ast.literal_eval(ejemplo))
        return [
            {sitio: azar.choices(sitios, k=azar.randint(1, 4)) for sitio in sitios}
            for _ in range(160)
        ]
    if ejemplo.startswith('"') and re.search(r" [+*] ", ejemplo):
        # Con letras, solo sumas y productos. Sin ellas, las cuatro operaciones.
        partes, signos = ("01234xy", "+*") if re.search("[a-z]", ejemplo) else ("123456789", "+-*/")
        return [formula(azar, partes, signos) for _ in range(160)]
    if ejemplo.startswith('"'):
        for otro in todos:
            if otro.startswith('[["') and ejemplo in otro:
                return nombres_de(otro)
            if otro.startswith('{"') and ejemplo in otro:
                return list(ast.literal_eval(otro))
        if len(ejemplo) == 3:
            return ["A", "B", "C"]
        return ["".join(azar.choices("abc", k=largo % 7)) for largo in range(70)]
    if ejemplo.startswith('[["'):
        # Redes con los mismos nombres, todos unidos a alguien. Las carreteras llevan los minutos.
        con_minutos, nombres = type(ast.literal_eval(ejemplo)[0][-1]) is int, nombres_de(ejemplo)
        redes = [[azar.sample(nombres, 2) for _ in range(cuantas % 8)] for cuantas in range(160)]
        for red in redes:
            unidos = {nombre for pareja in red for nombre in pareja}
            for nombre in [nombre for nombre in nombres if nombre not in unidos]:
                red.append([nombre, azar.choice([otro for otro in nombres if otro != nombre])])
        return [
            [[*dos, azar.randint(1, 9)] if con_minutos else dos for dos in red] for red in redes
        ]
    if ejemplo.startswith("[["):
        # Donde la ficha solo pone unos y ceros, como en un tablero, van unos y ceros.
        menor, mayor = (-9, 9) if re.search(r"[2-9]", ejemplo) else (0, 1)
        return [
            [[azar.randint(menor, mayor) for _ in range(ancho)] for _ in range(alto)]
            for alto, ancho in product(range(1, 6), repeat=2)
            for _ in range(12)
        ]
    if ejemplo.startswith('["'):
        palabras = ["".join(azar.choices("abc", k=largo)) for largo in (1, 1, 2, 2, 3, 3)]
        return [azar.choices(palabras, k=largo % 8) for largo in range(160)]
    if ejemplo.startswith("["):
        return [[azar.randint(-9, 9) for _ in range(largo % 8)] for largo in range(160)]
    if ejemplo.endswith("j"):
        return [complex(x / 8, y / 8) for x in range(-18, 10) for y in range(-10, 11)]
    if "." in ejemplo:
        # Entre 0 y el entero siguiente: una parte, o cuánto se cría.
        return [math.ceil(float(ejemplo)) * parte / 40 for parte in range(41)]
    return range(-5, 50)


def sin_los_que_sobran(llamada, sobran):
    return llamada.replace(f", {', '.join(sobran)})", ")") if sobran else llamada


def test_una_variante_hace_lo_mismo_con_los_datos_que_dice(par):
    variante, ficha = par
    funcion, ambiente = ficha.datos["funcion"], dict(vars(algoritmos))
    exec(f"{ficha.fuente}\n\n{variante.fuente}", ambiente)
    nombres, ejemplos = ficha.nombres, ficha.valores
    # Lo que tiene un valor por defecto se deja como está: es con el que se comparan.
    pide = len(ejemplos)
    if "llamada" not in ficha.datos:
        pide -= len(motor.parametros(ficha.fuente, funcion).defaults)
    llama, llama_otra = (
        eval(f"lambda {', '.join(nombres[:pide])}: {cual}", ambiente)
        for cual in (
            sin_los_que_sobran(ficha.llamada, nombres[pide:]),
            variante.llamada(nombres[:pide]),
        )
    )
    azar, probados = random.Random(1), 0
    al_azar = [de_ejemplo(ejemplo, azar, ejemplos) for ejemplo in ejemplos[:pide]]
    # Casi ninguna lista al azar son monedas de verdad: después, las listas que se enseñan.
    ensenan = zip(*map(separar_datos, variante.datos["datos"].split("; ")), strict=True)
    ensenadas = [
        [eval(x) for x in suyos] if suyos[0].startswith("[") else posibles
        for posibles, suyos in zip(al_azar, ensenan, strict=False)
    ]
    # Si solo recibe un número y crece muy deprisa, no hay cuarenta que probar.
    solo_uno = type(al_azar[0]) is range and all(p == [{}] for p in al_azar[1:])
    hacen_falta = 15 if solo_uno else 40
    for posibles in (al_azar, ensenadas):
        if probados >= hacen_falta:
            break
        juegos = product(*posibles)
        if math.prod(map(len, posibles)) > 20_000:  # con tantos, unos cuantos al azar
            juegos = ([azar.choice(p) for p in posibles] for _ in range(8000))
        for datos in juegos:
            if variante.valen(dict(zip(nombres, datos, strict=False))):
                una, otra = llama(*deepcopy(datos)), llama_otra(*deepcopy(datos))
                assert variante.iguales(una, otra), (datos, una, otra)
                probados += 1
    assert probados >= hacen_falta


def test_lo_que_se_predice_de_una_variante_es_correcto(par):
    variante, _ = par
    prediccion = campos(variante.prediccion)
    assert variante.funcion in prediccion["comprobar"]
    assert str(motor.medir(variante.fuente, prediccion["comprobar"])) == prediccion["respuesta"]
    errores = re.findall(r"^si (.+?): .+$", variante.prediccion, re.M)
    assert prediccion["respuesta"] not in errores and prediccion["pista"]


def test_una_variante_se_puede_medir(par):
    variante, ficha = par
    assert variante.datos["tipo"] in TIPOS
    nombres = ["vueltas", "vueltas"]
    lineas = [[], []]
    if "mide" in variante.datos:
        partes = [parte.split(" = ") for parte in variante.datos["mide"].split("; ")]
        nombres = [nombre for nombre, _ in partes]
        lineas = [
            [n for n, linea in enumerate(fuente.split("\n"), 1) if linea.startswith(" ")]
            if cuales == "todas"
            else [int(n) for n in cuales.split(" + ")]
            for fuente, (_, cuales) in zip(
                (variante.oficial(ficha), variante.fuente), partes, strict=True
            )
        ]
    assert len(nombres) == 2
    metodos = [
        (variante.oficial(ficha), con_huecos(ficha.llamada, ficha.nombres), lineas[0]),
        (variante.fuente, con_huecos(variante.llamada(ficha.nombres), ficha.nombres), lineas[1]),
    ]
    for datos in variante.datos["datos"].split("; "):
        una, otra = motor.pedir_comparar(metodos, separar_datos(datos), ficha.valores)["medidas"]
        assert una["resultado"] and otra["resultado"]
        if una["resultado"] != otra["resultado"] and "compara" not in variante.datos:
            valores = [eval(dato) for dato in separar_datos(datos)]
            if not variante.valen(dict(zip(ficha.nombres, valores, strict=False))):
                continue  # la ficha ya dice que con esos datos no dan lo mismo
            # Con decimales, la última cifra puede cambiar.
            assert variante.iguales(eval(una["resultado"]), eval(otra["resultado"]))
        assert una["cuenta"] and otra["cuenta"]


def test_el_paso_de_variantes_termina_diciendo_cual_usar(ficha):
    assert 2 <= len(ficha.variantes) <= 3
    assert ficha.cual.startswith("Cuál usar\n")
    nombradas = set(re.findall(r"^\|.+?\| [^`|]*`(\w+)`", ficha.cual, re.M))
    assert ficha.datos["funcion"] in nombradas
    assert {variante.funcion for variante in ficha.variantes} <= nombradas
    bloques = separar_bloques(ficha.contenido)
    assert {x.split(", ")[0] for lenguaje, x in bloques if lenguaje == "arreglado"} <= nombradas


def test_todas_las_variantes_se_ensenan():
    """Las del módulo salen en alguna ficha: comparadas, como arreglo o dentro de otra."""
    ensenadas = {variante.funcion for variante, _ in VARIANTES_Y_FICHAS}
    escritas = {*re.findall(r"^(?:def|class) (\w+)", VARIANTES, re.M)}
    for variante, _ in VARIANTES_Y_FICHAS:
        ensenadas |= escritas & {*variante.datos.get("con", "").split(", ")}
    for ruta in RUTAS:
        bloques = separar_bloques(ruta.read_text())
        for lenguaje, contenido in bloques:
            if lenguaje == "arreglado":  # a veces son dos que van juntas
                ensenadas |= {*contenido.split(", ")}
    assert ensenadas == escritas


def test_en_la_practica_tiene_todas_sus_partes(ficha):
    """Lo que da cada librería, y cuánto gana, lo comprueba `npm run ejemplos`."""
    titulos = re.findall(r"^### ([^:\n]+)", ficha.practica, re.M)
    assert titulos == PARTES_DE_PRACTICA
    partes = [separar_bloques(parte) for parte in re.split(r"^### ", ficha.practica, flags=re.M)]
    lenguajes = [{lenguaje for lenguaje, _ in parte} for parte in partes]
    assert "python" in lenguajes[1] and "ventaja" in lenguajes[3] and "destinos" in lenguajes[4]
    assert lenguajes[5] & {"python", "ventaja"}


def test_se_dice_que_pasa_con_cada_limite(ficha):
    fuentes = "\n\n\n".join([ficha.fuente, VARIANTES])
    antes = []
    for linea in dict(separar_bloques(ficha.practica))["destinos"].split("\n"):
        casos, tipo, comentario = linea.split(" | ")
        *previo, ahora = casos.split(" → ")
        assert tipo in ("Desaparece", "Avisa", "Sigue", "Aparece") and comentario
        # Avisar es dar un error en lugar de un número falso.
        falso = previo and not previo[0].endswith("Error")
        assert (tipo == "Avisa") == bool(ahora.endswith("Error") and falso), linea
        assert bool(previo) if tipo in ("Desaparece", "Avisa") else tipo == "Sigue" or not previo
        for caso in previo:
            expresion, daba = caso.rsplit(" = ", 1)
            antes.append(expresion)
            if daba == "MEMORIA":
                continue  # depende de la memoria que da el navegador: se comprueba en e2e
            nombre = expresion.split("(")[0]
            if (
                not re.search(
                    rf"^(def {re.escape(nombre)}\(|class {re.escape(nombre)}:)", fuentes, re.M
                )
                and nombre not in ficha.suyas
            ):  # una cuenta de Python, como `0.1 + 0.2 == 0.3`
                assert repr(eval(expresion, vars(algoritmos) | {"math": math})) == daba, expresion
                continue
            es_la_oficial = nombre == ficha.datos["funcion"]  # con las que se enseñan encima
            suya = ficha.suyas.get(nombre) or motor.extraer(fuentes, nombre)
            fuente = ficha.fuente if es_la_oficial else suya
            e = motor.Ejecucion(fuente, expresion)
            if daba == "LIMITE":
                assert e.detenido, expresion
            elif daba.endswith("Error"):
                assert e.error["tipo"] == daba, expresion
            else:
                assert da_lo_que_dice(e.valor, daba), expresion
    fallan = {datos["caso"] for datos, _ in ficha.arreglos()}
    assert fallan <= {*antes}


def test_cada_ficha_trae_cuatro_problemas_de_menos_a_mas(ficha):
    orden = ["Usarlo", "Darle la vuelta", "Combinarlo"]
    clases = [orden.index(problema.datos["clase"]) for problema in ficha.problemas]
    assert len(clases) == 4 and clases == sorted(clases) and {*clases} == {0, 1, 2}


# El de los huecos, antes del problema con el que se cierra cada etapa.
ESCALONES = [
    leer_problemas(re.split(r"^## ", ruta.read_text(), flags=re.M)[2])[0]
    for ruta in (RAIZ / "fichas").glob("etapa-*/cierre.md")
]
PROBLEMAS = [
    *(problema for ruta in RUTAS for problema in Ficha(ruta).problemas),
    *(problema for texto in MEZCLADOS.values() for problema in leer_problemas(texto)),
    *ESCALONES,
]


def test_cada_escalon_tiene_dos_huecos():
    for problema in ESCALONES:
        inicio, solucion = problema.inicio.split("\n"), problema.solucion.split("\n")
        cambian = [(a, b) for a, b in zip(inicio, solucion, strict=True) if a != b]
        assert problema.inicio.count("___") == 2
        for con_hueco, entera in cambian:
            # Los dos pueden ir en la misma línea.
            assert re.fullmatch(".+".join(map(re.escape, con_hueco.split("___"))), entera)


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
    variantes = motor.extraer(VARIANTES, *re.findall(r"^(?:def|class) (\w+)", VARIANTES, re.M))
    fuente = "\n\n\n".join([*(modulo.read_text() for modulo in MODULOS), variantes])
    fuente = re.sub(r"^from \..+$", "", fuente, flags=re.M)  # ya van todas juntas
    solo = cache(lambda expresion: motor.extraer(fuente, expresion))
    ambiente = {
        "vueltas": lambda e: motor.Ejecucion(solo(e.split("(")[0]), e).total_vueltas,
        "veces": lambda linea, e: motor.Ejecucion(
            ficha.fuente if e.startswith(ficha.datos["funcion"] + "(") else solo(e.split("(")[0]), e
        ).veces[linea],
    }
    exec(fuente, ambiente)
    texto = re.sub(r"```datos\n.*?\n```", "", ficha.contenido, flags=re.S)
    for bloque in re.findall(r"```datos\n(.*?)\n```", ficha.contenido, re.S):
        for linea in bloque.split("\n"):
            expresion, valor = linea.rsplit(" = ", 1)
            valor = ast.literal_eval(valor)
            assert eval(expresion, ambiente) == valor, expresion
            if valor is True:
                continue  # algo que se dice sin dar el número, como «más de 70»
            escrito = valor if isinstance(valor, str) else en_texto(valor)
            assert re.search(rf"(?<![\d.]){escrito}(?!\d)", texto), valor


def test_ningun_numero_lleva_punto_en_los_millares():
    """Para Python 1.000 es uno: quien lo copiara obtendría un resultado falso."""
    for ruta in (RAIZ / "fichas").glob("etapa-*/*.md"):
        # Lo que se ejecuta es de Python, y ahí 6.905 es un decimal como otro cualquiera.
        bloques = r"```(?:datos|problema|cambiar|rompe|variante|salida)\n.*?\n```"
        # Y en las demás, la expresión y lo que da, que van delante de la explicación.
        ejecutado = rf"{bloques}|(?<=\n)(?:prueba: [^\n]*|[^|\n]+ = [^|\n]+ \|)"
        texto = re.sub(ejecutado, "", ruta.read_text(), flags=re.S)
        assert not re.findall(r"(?<![\d.])[1-9]\d{0,2}(?:\.\d{3})+(?![\d.])", texto), ruta.name
        assert not re.findall(rf"(?<![\d{MILES}])\d{MILES}\d{{3}}(?![\d{MILES}])", texto), ruta.name


def test_los_espacios_que_no_parten_son_solo_para_leer():
    """Separan las cifras de un número. En un dibujo o en un código lo estropean sin avisar."""
    for carpeta in ("fichas", "tour", "ayuda"):
        for ruta in (RAIZ / carpeta).rglob("*.md"):
            de_maquina = re.findall(r"<[a-z][^>]*>|`[^`\n]+`", ruta.read_text())
            assert not [uno for uno in de_maquina if MILES in uno], ruta.name


def test_los_ejemplos_de_python_son_ciertos(ficha):
    """Lo que se escribe como «`13 // 2` es `6`» o «`range(2, 4)` da 2 y 3»."""
    for expresion, valor in re.findall(r"`([^`]+)` es `([^`]+)`", ficha.contenido):
        assert eval(expresion) == eval(valor), expresion
    for expresion, valores in re.findall(r"`(range\([^`]+)` da ([\d, y]+)", ficha.contenido):
        assert list(eval(expresion)) == [int(n) for n in re.findall(r"\d+", valores)], expresion
