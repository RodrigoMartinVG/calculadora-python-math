"""Los algoritmos de la etapa 13, y lo que se dice de ellos."""

import math
import random
from fractions import Fraction

import pytest
from test_cierres import CIERRES, bloque

from algoritmos import (
    Operacion,
    Producto,
    Suma,
    biseccion,
    calcular,
    derivada,
    derivar,
    leer_formula,
    simplificar,
)
from algoritmos.variantes import (
    calcular_con_aviso,
    calcular_partiendo,
    calcular_por_vueltas,
    calcular_sin_espacios,
    cambio_de_cerca,
    derivar_con_aviso,
    derivar_con_match,
    en_potencias,
    escribir_formula,
    leer_con_restas,
    leer_en_listas,
    leer_partiendo,
    simplificar_con_reglas,
    simplificar_numeros_delante,
    simplificar_por_vueltas,
    valor_y_cambio,
)

suerte = random.Random(13)


def escrita(partes, signos, letras=("x", "x", "y")):
    """Una cuenta al azar, con paréntesis en algunos sitios: unas veces sobran y otras no."""
    if partes == 1:
        return suerte.choice([*letras, str(suerte.randint(0, 5)), str(suerte.randint(0, 5))])
    corte = suerte.randint(1, partes - 1)
    lados = [escrita(corte, signos, letras), escrita(partes - corte, signos, letras)]
    a, b = (f"( {lado} )" if " " in lado and suerte.random() < 0.5 else lado for lado in lados)
    return f"{a} {suerte.choice(signos)} {b}"


def vale(formula, **letras):
    """Lo que dice Python, que lee los mismos signos."""
    return eval(str(formula), {}, letras)


def test_las_cuentas_dan_lo_mismo_que_en_python():
    for _ in range(1000):
        cuenta = escrita(suerte.randint(1, 9), "+-*/", letras=())
        try:
            bien = vale(cuenta)
        except ZeroDivisionError:
            with pytest.raises(ZeroDivisionError):
                calcular(cuenta)
            continue
        for una in (calcular, calcular_por_vueltas, calcular_partiendo, calcular_con_aviso):
            assert una(cuenta) == pytest.approx(bien)
        assert calcular_sin_espacios(cuenta.replace(" ", "")) == pytest.approx(bien)


def test_el_arbol_dice_lo_mismo_que_el_texto():
    for _ in range(1000):
        texto = escrita(suerte.randint(1, 9), "+*")
        x, y = suerte.randint(-4, 4), suerte.randint(-4, 4)
        arbol = leer_formula(texto)
        assert vale(arbol, x=x, y=y) == vale(texto, x=x, y=y)
        # Con todos los paréntesis puestos, al leerlo otra vez sale el mismo árbol.
        assert str(leer_formula(str(arbol))) == str(leer_partiendo(texto)) == str(arbol)
        assert vale(escribir_formula(arbol), x=x, y=y) == vale(arbol, x=x, y=y)
        cambios = {"[": "( ", "]": " )", ", ": " ", "'": ""}
        en_listas = str(leer_en_listas(texto))
        for viejo, nuevo in cambios.items():
            en_listas = en_listas.replace(viejo, nuevo)
        assert en_listas == str(arbol)


def test_una_resta_se_lee_de_izquierda_a_derecha():
    for _ in range(300):
        # Solo números sueltos restando: con paréntesis detrás del menos no promete nada.
        texto = " ".join(
            [str(suerte.randint(0, 9)) + suerte.choice([" +", " -"]) for _ in range(5)]
        )
        texto += " 1"
        assert vale(leer_con_restas(texto)) == vale(texto)


def test_las_tres_maneras_de_derivar():
    for _ in range(1000):
        texto = escrita(suerte.randint(1, 8), "+*")
        x, y = suerte.randint(-4, 4), suerte.randint(-4, 4)
        arbol = leer_formula(texto)
        cambio = derivar(arbol, "x")
        assert (
            str(cambio) == str(derivar_con_match(arbol, "x")) == str(derivar_con_aviso(arbol, "x"))
        )
        # Con fracciones no hay error: se compara con dos puntos muy juntos, sin el resto.
        poco = Fraction(1, 10**9)
        de_cerca = (vale(arbol, x=x + poco, y=y) - vale(arbol, x=x - poco, y=y)) / (2 * poco)
        assert vale(cambio, x=x, y=y) == round(de_cerca)
        assert valor_y_cambio(arbol, "x", {"x": x, "y": y}) == (
            vale(arbol, x=x, y=y),
            vale(cambio, x=x, y=y),
        )
        if "y" not in texto:
            bien = vale(cambio, x=2)
            assert cambio_de_cerca(arbol, "x", 2) == pytest.approx(bien, rel=1e-3, abs=1e-3)


def test_derivar_pasa_una_vez_por_cada_parte():
    """Una fórmula el doble de larga cuesta el doble, aunque lo que sale sea mucho más largo."""
    larga = [len(str(derivar(leer_formula(" * ".join(["x"] * n)), "x"))) for n in (50, 100)]
    assert larga[1] > 3.5 * larga[0]


def test_simplificar_no_cambia_lo_que_vale():
    for _ in range(1000):
        texto = escrita(suerte.randint(1, 9), "+*")
        x, y = suerte.randint(-4, 4), suerte.randint(-4, 4)
        arbol = leer_formula(texto)
        limpia = simplificar(arbol)
        assert (
            str(limpia) == str(simplificar_por_vueltas(arbol)) == str(simplificar_con_reglas(arbol))
        )
        assert str(simplificar(limpia)) == str(limpia)  # con una pasada basta
        for una in (limpia, simplificar_numeros_delante(arbol)):
            assert vale(una, x=x, y=y) == vale(arbol, x=x, y=y)
        if "y" not in texto:
            numeros = en_potencias(arbol, "x")
            grados = range(len(numeros) - 1, -1, -1)
            suma = sum(c * x**k for c, k in zip(numeros, grados, strict=True))
            assert suma == vale(arbol, x=x)


def sueltos(formula, clase):
    """Lo que junta una misma clase de signo, sin importar los paréntesis."""
    if type(formula) is not clase:
        return [formula]
    return sueltos(formula.a, clase) + sueltos(formula.b, clase)


def test_los_numeros_se_juntan_todos_delante():
    """Aunque uno de ellos solo aparezca al limpiar lo de dentro."""
    for _ in range(3000):
        por_ver = [simplificar_numeros_delante(leer_formula(escrita(suerte.randint(1, 9), "+*")))]
        while len(por_ver) > 0:
            parte = por_ver.pop()
            if isinstance(parte, Operacion):
                trozos = sueltos(parte, type(parte))
                assert not any(isinstance(trozo, int) for trozo in trozos[1:])
                por_ver += [trozo for trozo in trozos if isinstance(trozo, Operacion)]


def test_una_formula_muy_alta_no_se_puede_escribir():
    """Lo que dice la ficha de los árboles: la cuenta sale, y el árbol no se escribe."""
    mil = " + ".join(["1"] * 1001)
    assert calcular(mil) == 1001
    with pytest.raises(RecursionError):
        str(leer_formula(mil))


def test_en_potencias_dos_iguales_dan_la_misma_lista():
    """Si valen lo mismo en más puntos que su grado, son la misma."""
    for _ in range(1000):
        una, otra = (leer_formula(escrita(suerte.randint(1, 5), "+*", ("x",))) for _ in range(2))
        valen = all(vale(una, x=x) == vale(otra, x=x) for x in range(6))
        assert valen == (en_potencias(una, "x") == en_potencias(otra, "x"))


def test_con_formulas_y_de_cerca_sale_lo_mismo():
    """La costumbre de la ficha de derivar: dos caminos que no se parecen."""
    texto = "( x + 1 ) * ( x * x + 2 )"
    cambio = str(derivar(leer_formula(texto), "x"))
    for x in (0, 3, 7.5):
        de_cerca = derivada(lambda v: calcular(texto.replace("x", str(v))), x)
        assert calcular(cambio.replace("x", str(x))) == pytest.approx(de_cerca, abs=1e-4)


def test_lo_que_se_cuenta_del_huerto():
    for corre in (2, 1, 0.5, 0.1, 0.01):
        gana = (10 + corre) * (6 + corre) - 60
        assert gana == pytest.approx(6 * corre + 10 * corre + corre**2)
        assert gana / corre == pytest.approx(16 + corre)


def test_cuantas_maneras_hay_de_poner_los_parentesis():
    def maneras(numeros):
        """Una por cada signo que puede ser el último, con las de sus dos lados."""
        veces = [0, 1]
        for n in range(2, numeros + 1):
            veces.append(sum(veces[k] * veces[n - k] for k in range(1, n)))
        return veces[numeros]

    assert [maneras(n) for n in (3, 4, 10)] == [2, 5, 4862]
    assert maneras(20) > 10**9


def test_lo_que_se_cuenta_de_la_caja():
    texto = next(a for a in CIERRES if a.parent.name == "etapa-13").read_text()
    ambiente = {}
    exec(bloque(texto, "inicio"), ambiente)
    formula = ambiente["cabe_dentro"]

    def cabe(x):
        return calcular(formula.replace("x", str(x)))

    assert [cabe(x) / 1000 for x in (5, 10, 15)] == [14, 18, 15]
    assert max(range(26), key=cabe) == 10 and cabe(0) == 0
    cambio = str(derivar(leer_formula(formula), "x"))

    def pendiente(x):
        return calcular(cambio.replace("x", str(x)))

    assert round(biseccion(pendiente, 25, 40), 1) == 33.3
    assert round(50 - 2 * 100 / 3, 1) == -16.7
    otra = str(derivar(leer_formula(formula.replace("80", "70")), "x"))
    corte = biseccion(lambda x: calcular(otra.replace("x", str(x))), 0, 25)
    assert round(corte, 2) == 9.59


def test_las_letras_son_textos_y_los_numeros_numeros():
    arbol = leer_formula("2 * x + 1")
    assert isinstance(arbol, Suma) and isinstance(arbol.a, Producto)
    assert (arbol.a.a, arbol.a.b, arbol.b) == (2, "x", 1)
    assert math.isclose(calcular("2 + 3 * 4"), 14)
