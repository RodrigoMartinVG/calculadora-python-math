"""Los algoritmos de la etapa 16, contra lo que se sabe de ellos por otro camino."""

import cmath
import math
import random
from fractions import Fraction

import pytest
from test_cierres import CIERRES, bloque

import algoritmos
from algoritmos import (
    ajustar_recta,
    autovalor_dominante,
    dft,
    fft,
    minimos_cuadrados,
    ortogonalizar,
    potencia_matriz,
    producto_escalar,
    resolver_estable,
)
from algoritmos.variantes import (
    ajustar_crecimiento,
    autovalor_con_signo,
    autovalor_desde,
    autovalor_doblando,
    autovalor_si_para,
    cuanto_suena,
    dft_con_senos,
    dft_con_ventana,
    dft_limpia,
    fft_con_tabla,
    fft_de_cualquier_largo,
    fft_sin_llamadas,
    minimos_bajando,
    minimos_con_freno,
    minimos_con_sombras,
    ortogonalizar_dos_veces,
    recta_con_minimos,
    recta_de_una_pasada,
    recta_por_medianas,
    resolver_con_escala,
    resolver_limpiando_todo,
    resolver_repasando,
    resolver_sin_cambiar,
)


def al_azar(filas, columnas, semilla):
    suerte = random.Random(semilla)
    return [[suerte.uniform(-5, 5) for _ in range(columnas)] for _ in range(filas)]


def por(a, x):
    return [producto_escalar(fila, x) for fila in a]


def con_fracciones(a, b):
    """Gauss-Jordan sin ningún redondeo: la respuesta de verdad."""
    t = [[Fraction(x) for x in [*fila, suelto]] for fila, suelto in zip(a, b, strict=True)]
    for i in range(len(t)):
        p = next(f for f in range(i, len(t)) if t[f][i])
        t[i], t[p] = t[p], t[i]
        t[i] = [x / t[i][i] for x in t[i]]
        for f in range(len(t)):
            if f != i:
                t[f] = [x - t[f][i] * y for x, y in zip(t[f], t[i], strict=True)]
    return [float(fila[-1]) for fila in t]


@pytest.mark.parametrize(
    "resolver", [resolver_estable, resolver_limpiando_todo, resolver_con_escala, resolver_repasando]
)
def test_los_sistemas_salen_como_con_fracciones(resolver):
    for n in range(1, 9):
        a, b = al_azar(n, n, n), al_azar(1, n, 50 + n)[0]
        assert resolver(a, b) == pytest.approx(con_fracciones(a, b), rel=1e-7, abs=1e-9)


def test_cambiar_filas_es_lo_que_salva_la_respuesta():
    for cifras in (8, 12, 16):
        a = [[10.0**-cifras, 1], [1, 1]]
        bien = con_fracciones(a, [1, 2])
        assert resolver_estable(a, [1, 2]) == pytest.approx(bien)
    assert resolver_sin_cambiar([[1e-17, 1], [1, 1]], [1, 2]) != pytest.approx([1, 1])


@pytest.mark.parametrize("ortogonal", [ortogonalizar, ortogonalizar_dos_veces])
def test_las_flechas_miden_uno_y_van_a_noventa_grados(ortogonal):
    for n in range(1, 8):
        base = ortogonal(al_azar(n, n + 2, n))
        assert len(base) == n
        for i, u in enumerate(base):
            for j, v in enumerate(base):
                assert producto_escalar(u, v) == pytest.approx(int(i == j), abs=1e-9)


def test_las_flechas_nuevas_llegan_a_los_mismos_sitios():
    """Cada una de las de antes se puede escribir con las nuevas: es la suma de sus sombras."""
    vectores = al_azar(4, 6, 7)
    base = ortogonalizar(vectores)
    for v in vectores:
        sombras = [producto_escalar(v, u) for u in base]
        rehecha = [sum(s * u[k] for s, u in zip(sombras, base, strict=True)) for k in range(6)]
        assert rehecha == pytest.approx(v)


@pytest.mark.parametrize("minimos", [minimos_cuadrados, minimos_con_sombras])
def test_lo_que_sobra_sale_a_noventa_grados(minimos):
    """Así se sabe que es la mejor: lo que falta no se parece nada a ninguna columna."""
    for columnas in range(1, 5):
        a, b = al_azar(9, columnas, columnas), al_azar(1, 9, 90 + columnas)[0]
        x = minimos(a, b)
        sobra = [medido - sale for medido, sale in zip(b, por(a, x), strict=True)]
        for j in range(columnas):
            assert producto_escalar([fila[j] for fila in a], sobra) == pytest.approx(0, abs=1e-9)
        # Y moverla un poco, hacia donde sea, lo empeora.
        mejor = producto_escalar(sobra, sobra)
        for j in range(columnas):
            for cuanto in (-0.01, 0.01):
                otra = [v + cuanto * (k == j) for k, v in enumerate(x)]
                falla = [m - s for m, s in zip(b, por(a, otra), strict=True)]
                assert producto_escalar(falla, falla) > mejor


def test_bajando_se_llega_al_mismo_sitio_y_con_freno_se_acorta():
    a, b = [[1, 0], [0, 1], [1, 1]], [2.1, 3.2, 5.0]
    buena = minimos_cuadrados(a, b)
    assert minimos_bajando(a, b, 400) == pytest.approx(buena)
    largos = [math.hypot(*minimos_con_freno(a, b, freno)) for freno in (0, 0.1, 1, 10)]
    assert largos == sorted(largos, reverse=True)
    assert minimos_con_freno(a, b, 0) == pytest.approx(buena)


def test_las_rectas_pasan_por_el_centro_y_coinciden():
    for semilla in range(20):
        x, y = al_azar(2, 12, semilla)
        empieza, sube = ajustar_recta(x, y)
        assert empieza + sube * sum(x) / 12 == pytest.approx(sum(y) / 12)
        for otra in (recta_de_una_pasada, recta_con_minimos):
            assert otra(x, y) == pytest.approx((empieza, sube))


def test_las_medianas_aguantan_un_disparate_y_los_cuadrados_no():
    x = list(range(11))
    y = [3 + 2 * v for v in x]
    y[10] = 1000
    assert recta_por_medianas(x, y) == pytest.approx((3, 2))
    assert ajustar_recta(x, y)[1] > 20


def test_lo_que_se_multiplica_por_lo_mismo_se_ajusta_exacto():
    empieza, veces = ajustar_crecimiento([0, 1, 2, 5], [3 * 1.5**t for t in (0, 1, 2, 5)])
    assert (empieza, veces) == pytest.approx((3, 1.5))


def simetrica(n, semilla):
    a = al_azar(n, n, semilla)
    return [[a[i][j] + a[j][i] for j in range(n)] for i in range(n)]


def test_la_flecha_que_sale_no_gira():
    for semilla in range(12):
        a = simetrica(4, semilla)
        # Una destaca, y es negativa. Si dos se parecieran mucho, harían falta muchas más vueltas.
        a[0][0] -= 60
        cuanto, v = autovalor_con_signo(a, 300)
        assert cuanto < 0
        assert por(a, v) == pytest.approx([cuanto * x for x in v], abs=1e-6)
        assert autovalor_dominante(a, 300)[0] == pytest.approx(abs(cuanto))
        # Ninguna flecha se estira más que esa.
        for flecha in al_azar(50, 4, semilla):
            assert math.hypot(*por(a, flecha)) <= abs(cuanto) * math.hypot(*flecha) + 1e-6


def test_fibonacci_crece_lo_que_dice_su_tabla():
    oro = (1 + math.sqrt(5)) / 2
    assert autovalor_dominante([[1, 1], [1, 0]], 60)[0] == pytest.approx(oro)
    grande = potencia_matriz([[1, 1], [1, 0]], 60)
    assert grande[0][0] / grande[0][1] == pytest.approx(oro)
    assert autovalor_doblando([[1, 1], [1, 0]], 6)[0] == pytest.approx(oro)


def test_cuando_no_hay_respuesta_se_dice():
    giro = [[0, -1], [1, 0]]
    assert autovalor_dominante(giro, 50)[0] == 1
    assert autovalor_si_para(giro, 500) is None
    assert autovalor_desde([[2, -1], [-1, 2]], 60, [1, 0])[0] == pytest.approx(3)


def onda(n, k, alto=1, antes=0.0):
    return [alto * math.cos(2 * math.pi * k * i / n + antes) for i in range(n)]


@pytest.mark.parametrize("n", [1, 2, 3, 5, 8, 12, 16])
def test_cada_onda_va_a_su_sitio(n):
    for k in range(n):
        notas = [abs(nota) for nota in dft(onda(n, k, 3))]
        espejo = {k, -k % n}
        esperadas = [(3 * n / len(espejo)) * (j in espejo) for j in range(n)]
        assert notas == pytest.approx(esperadas, abs=1e-9)


def test_da_igual_en_que_momento_empiece_la_onda():
    fuerzas = [abs(dft(onda(16, 3, 5, antes))[3]) for antes in (0, 0.5, 1, 2, 3)]
    assert fuerzas == pytest.approx([40] * 5)


def test_la_fuerza_de_la_senal_es_la_de_sus_notas():
    [senal] = al_azar(1, 24, 3)
    notas = [abs(nota) ** 2 for nota in dft(senal)]
    assert sum(notas) / 24 == pytest.approx(producto_escalar(senal, senal))


@pytest.mark.parametrize("n", [1, 2, 4, 8, 16, 64])
def test_todas_las_maneras_de_sacar_las_notas(n):
    [senal] = al_azar(1, n, n)
    directa = [
        sum(x * cmath.exp(-2j * cmath.pi * k * i / n) for i, x in enumerate(senal))
        for k in range(n)
    ]
    for otra in (dft, dft_con_senos, dft_limpia, fft, fft_con_tabla, fft_sin_llamadas):
        assert otra(senal) == pytest.approx(directa, abs=1e-9)
    for k in range(n):
        assert cuanto_suena(senal, k) == pytest.approx(abs(directa[k]), abs=1e-5)


def test_con_cualquier_largo():
    for n in range(40):
        [senal] = al_azar(1, n, n)
        assert fft_de_cualquier_largo(senal) == pytest.approx(dft(senal), abs=1e-9)


def test_la_ventana_junta_lo_que_se_habia_repartido():
    senal = onda(64, 10.5)
    lejos = [abs(nota) for nota in dft(senal)[20:32]]
    con_ventana = [abs(nota) for nota in dft_con_ventana(senal)[20:32]]
    assert max(con_ventana) < min(lejos) / 20


def test_la_grabacion_del_cierre():
    """Las tres que suenan destacan, y no por poco: se ve igual mirando las notas de otra forma."""
    texto = next(c for c in CIERRES if c.parent.name == "etapa-16").read_text()
    ambiente = {nombre: getattr(algoritmos, nombre) for nombre in algoritmos.__all__}
    exec(bloque(texto, "solucion"), ambiente)
    senal, teclas = ambiente["grabacion"], ambiente["teclas"]
    assert len(senal) == 256

    def en_directo(ritmo):
        """Sin redondear a ningún lugar: con las vueltas justas que da esa nota."""
        return abs(
            sum(x * cmath.exp(-2j * cmath.pi * ritmo * i / 2048) for i, x in enumerate(senal))
        )

    fuerzas = {tecla: en_directo(ritmo) for tecla, ritmo in teclas.items()}
    suenan = {"do", "mi", "la"}
    assert min(fuerzas[t] for t in suenan) > 1200
    assert all(valor > 1200 for t, valor in ambiente["fuerzas"].items() if t in suenan)
    assert all(valor < 100 for t, valor in ambiente["fuerzas"].items() if t not in suenan)
    assert en_directo(50) > 1.5 * max(fuerzas.values())
