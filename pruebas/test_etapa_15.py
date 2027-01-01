"""Los algoritmos de la etapa 15, contra lo que se sabe de ellos por otro camino."""

import math
import random

import pytest
from test_cierres import CIERRES, bloque

import algoritmos
from algoritmos import (
    bifurcacion,
    euler,
    logistico,
    mandelbrot,
    runge_kutta,
    se_escapa,
    simpson,
    simular,
)
from algoritmos.variantes import (
    adams,
    bifurcacion_con_paciencia,
    bifurcacion_desde,
    bifurcacion_por_anos,
    desorden,
    donde_se_queda,
    euler_afinado,
    euler_hacia_atras,
    logistico_con_cifras,
    runge_kutta_con_cuidado,
    runge_kutta_tres_octavos,
    se_escapa_con_atajo,
    se_escapa_o_se_repite,
    se_escapa_sin_complejos,
    se_escapa_suave,
    simular_fino,
    simular_por_turnos,
)


def cafe(t, y):
    return -0.1 * (y - 20)


def de_verdad(t):
    """A cuánto está el café, con su fórmula."""
    return 20 + 70 * math.exp(-0.1 * t)


@pytest.mark.parametrize(
    "metodo, mejora",
    [
        (euler, 2),
        (euler_hacia_atras, 2),
        (euler_afinado, 4),
        (adams, 4),
        (runge_kutta, 16),
        (runge_kutta_tres_octavos, 16),
    ],
    ids=lambda x: getattr(x, "__name__", x),
)
def test_con_el_doble_de_pasos_el_error_baja_lo_que_se_dice(metodo, mejora):
    errores = [abs(metodo(cafe, 90, 0, 20, n)[-1] - de_verdad(20)) for n in (40, 80, 160)]
    for antes, despues in zip(errores, errores[1:], strict=False):
        assert antes / despues == pytest.approx(mejora, rel=0.12)


def test_si_solo_depende_del_tiempo_es_la_regla_de_simpson():
    for f in (math.sin, math.exp, lambda t: 1 / (1 + t * t)):
        recorrido = runge_kutta(lambda t, y, f=f: f(t), 0, 0, 3, 6)[-1]
        # Cada paso mira también a medio camino: son el doble de trozos.
        assert recorrido == pytest.approx(simpson(f, 0, 3, 12), rel=1e-12)


def test_hacia_atras_no_explota_y_el_de_siempre_si():
    def deprisa(t, y):
        return -15 * y

    assert abs(euler(deprisa, 1, 0, 10, 50)[-1]) > 1e9
    assert abs(euler_hacia_atras(deprisa, 1, 0, 10, 50)[-1]) < 1e-9


def test_con_cuidado_llega_justo_al_final_y_cumple_el_margen():
    for margen in (1e-3, 1e-6):
        camino = runge_kutta_con_cuidado(cafe, 90, 0, 20, margen)
        assert camino[-1][0] == pytest.approx(20)
        assert abs(camino[-1][1] - de_verdad(20)) < margen * len(camino)


def pendulo(t, estado):
    return [estado[1], -9.8 * math.sin(estado[0])]


def energia(angulo, velocidad):
    return velocidad**2 / 2 + 9.8 * (1 - math.cos(angulo))


def test_el_columpio_gana_energia_solo_con_el_de_siempre():
    salida = energia(1, 0)
    assert energia(*simular(pendulo, [1, 0], 0, 20, 2000)[-1]) > 1.5 * salida
    assert energia(*simular_fino(pendulo, [1, 0], 0, 20, 2000)[-1]) == pytest.approx(salida, 1e-5)
    # Por turnos se equivoca, pero no siempre hacia el mismo lado: nunca sube más de lo que salió.
    camino = simular_por_turnos(lambda t, x: [-9.8 * math.sin(x[0])], [1], [0], 0, 200, 20_000)
    assert max(abs(angulo) for [angulo] in camino) < 1.01


def test_el_estanque_acaba_donde_dice_la_cuenta():
    for centesimas in range(120, 295, 5):
        r = centesimas / 100
        assert logistico(r, 0.3, 3000)[-1] == pytest.approx(donde_se_queda(r), abs=1e-6)
    # Con dos valores, los dos salen de una ecuación de segundo grado.
    for r in (3.1, 3.2, 3.4):
        raiz = math.sqrt((r + 1) * (r - 3))
        esperados = [(r + 1 - raiz) / (2 * r), (r + 1 + raiz) / (2 * r)]
        assert sorted(logistico(r, 0.5, 5000)[-2:]) == pytest.approx(esperados)


def test_en_el_caos_los_decimales_de_siempre_dejan_de_valer():
    bueno = logistico_con_cifras(3.9, 0.2, 100, 80)
    malo = logistico(3.9, 0.2, 100)
    assert all(abs(a - b) < 1e-3 for a, b in zip(bueno[:51], malo, strict=False))
    assert max(abs(a - b) for a, b in zip(bueno[80:], malo[80:], strict=True)) > 0.3


def test_las_tres_maneras_de_hacer_el_mapa():
    assert bifurcacion_por_anos(2.8, 3.92, 29) == bifurcacion(2.8, 3.92, 29)
    assert bifurcacion_desde(2.8, 3.92, 29, 0.5) == bifurcacion(2.8, 3.92, 29)
    # Lejos de los cortes, esperar más no cambia nada.
    for r, cuantos in [(2.5, 1), (3.2, 2), (3.5, 4), (3.55, 8), (3.84, 3)]:
        [(_, valores), _] = bifurcacion_con_paciencia(r, 4, 2)
        assert len(valores) == cuantos


@pytest.mark.parametrize("r", [2.5, 2.8, 3.2, 3.5, 3.55, 3.7, 3.8, 3.84, 3.9, 3.95])
def test_hay_caos_cuando_el_desorden_es_positivo(r):
    distintos = {round(x, 6) for x in logistico(r, 0.3, 9000)[-400:]}
    assert (desorden(r) > 0) == (len(distintos) > 100)


def test_con_r_4_el_desorden_es_el_logaritmo_de_2():
    """Ahí cada diferencia se dobla, de media, cada año. Es de los pocos casos con fórmula."""
    assert desorden(4) == pytest.approx(math.log(2), abs=0.02)


REJILLA = [complex(a / 20, b / 20) for a in range(-44, 20) for b in range(-26, 27)]


def test_el_mapa_es_igual_por_arriba_que_por_abajo():
    for c in REJILLA:
        assert se_escapa(c, 60) == se_escapa(c.conjugate(), 60)
    mapa = mandelbrot(27, 13, 40)
    assert mapa == mapa[::-1]
    assert [len(mapa), {len(fila) for fila in mapa}] == [13, {27}]


def test_una_vez_pasado_el_2_no_vuelve_nunca():
    """Lo que dice «Entender»: desde ahí, cada vuelta lo aleja."""
    for c in REJILLA:
        z = 0
        for _ in range(60):
            if abs(z) > 2 and abs(z) >= abs(c):
                assert abs(z * z + c) > abs(z)
            if abs(z) > 1e6:
                break
            z = z * z + c


def test_las_otras_maneras_de_saber_si_se_escapa():
    for c in REJILLA:
        vueltas = se_escapa(c, 300)
        assert se_escapa_con_atajo(c, 300) == vueltas
        assert se_escapa_o_se_repite(c, 300) == vueltas
        # Justo en 2, los redondeos pueden contar una vuelta de más o de menos.
        assert abs(se_escapa_sin_complejos(c.real, c.imag, 300) - vueltas) <= 1
        suave = se_escapa_suave(c, 320)
        assert suave == 320 if vueltas == 300 else vueltas < suave < vueltas + 6


def test_el_color_suave_no_da_saltos():
    """Entre dos puntos pegados la diferencia es pequeña, también donde cambia la vuelta."""
    finos = [se_escapa_suave(0.3 + i / 10_000, 200) for i in range(3000)]
    saltos = [abs(a - b) for a, b in zip(finos, finos[1:], strict=False)]
    assert max(saltos) < 0.02
    assert len({se_escapa(0.3 + i / 10_000, 200) for i in range(3000)}) < 12


def test_pi_sale_en_el_cuello_del_mapa():
    for cifras in range(1, 5):
        altura = 10**-cifras
        assert se_escapa(complex(-0.75, altura), 10**5) * altura == pytest.approx(
            math.pi, abs=2 * altura
        )


def test_lo_que_mide_la_mancha():
    """Con 300 vueltas todavía sobra un poco: el valor bueno es 1,5066."""
    azar = random.Random(15)
    gotas = [complex(azar.uniform(-2, 0.5), azar.uniform(-1.2, 1.2)) for _ in range(40_000)]
    dentro = sum(se_escapa_con_atajo(c, 300) == 300 for c in gotas)
    assert 6 * dentro / len(gotas) == pytest.approx(1.5066, abs=0.04)


def test_la_isla_del_cierre():
    """Sale lo mismo con un método mucho más fino, y el motivo que se da es el que es."""

    def cambio(t, estado):
        conejos, zorros = estado
        return [0.6 * conejos - 0.03 * conejos * zorros, 0.01 * conejos * zorros - 0.5 * zorros]

    def mas_conejos(zorros):
        return max(uno[0] for uno in simular_fino(cambio, [80, zorros], 0, 40, 1000))

    topes = {zorros: mas_conejos(zorros) for zorros in range(1, 60)}
    assert min(topes, key=topes.get) == 20 == round(0.6 / 0.03)
    assert topes[20] == pytest.approx(80, abs=0.1)
    assert 145 < topes[5] < 160 and 115 < topes[40] < 120
    assert cambio(0, [50, 20]) == pytest.approx([0, 0])
    texto = next(c for c in CIERRES if c.parent.name == "etapa-15").read_text()
    for pasos in ("2000", "8000"):
        ambiente = {nombre: getattr(algoritmos, nombre) for nombre in algoritmos.__all__}
        exec(bloque(texto, "solucion").replace("4000", pasos), ambiente)
        assert ambiente["respuesta"] == 20
