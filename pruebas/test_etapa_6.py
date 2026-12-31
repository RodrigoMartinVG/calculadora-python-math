"""Los algoritmos de la etapa 6, y lo que se dice de ellos."""

import math
import random
from itertools import combinations, pairwise, permutations
from pathlib import Path

import motor
import pytest

from algoritmos import (
    determinante,
    factorial,
    hanoi,
    insercion,
    mergesort,
    mezclar,
    permutaciones,
    subconjuntos,
)
from algoritmos.variantes import (
    determinante_comprobando,
    determinante_con_permutaciones,
    determinante_condensando,
    determinante_exacto,
    determinante_saltando_ceros,
    factorial_acumulando,
    factorial_comprobando,
    factorial_con_bucle,
    factorial_por_mitades,
    hanoi_con_pila,
    hanoi_girando,
    hanoi_movimiento,
    hanoi_si_hace_falta,
    mergesort_con_insercion,
    mergesort_de_abajo_arriba,
    mergesort_de_uno_en_uno,
    mergesort_mirando_antes,
    mergesort_segun,
    permutacion_numero,
    permutaciones_insertando,
    permutaciones_sin_repetir,
    permutaciones_una_tras_otra,
    subconjunto_numero,
    subconjuntos_cambiando_una,
    subconjuntos_con_bucle,
    subconjuntos_contando,
    subconjuntos_sin_repetir,
)

azar = random.Random(6)
LISTAS = [[azar.randint(-20, 20) for _ in range(n % 40)] for n in range(400)]
CODIGO = (Path(__file__).parent.parent / "algoritmos" / "etapa_6.py").read_text()
FUENTE = motor.extraer(CODIGO, "mezclar", "mergesort")


def seguir(lista, fuente=FUENTE, funcion="mergesort"):
    return motor.Ejecucion(fuente, f"{funcion}({lista})")


def test_mezclar():
    for a, b in zip(LISTAS, LISTAS[7:], strict=False):
        assert mezclar(sorted(a), sorted(b)) == sorted(a + b)


def test_mergesort_por_todos_los_caminos():
    for lista in LISTAS:
        copia = list(lista)
        for ordenar in (
            mergesort,
            mergesort_de_uno_en_uno,
            mergesort_de_abajo_arriba,
            mergesort_con_insercion,
            mergesort_mirando_antes,
        ):
            assert ordenar(lista) == sorted(lista)
            assert lista == copia  # la que recibe no cambia


def test_los_empates_se_quedan_como_estaban():
    for lista in LISTAS:
        parejas = [[abs(x) % 4, i] for i, x in enumerate(lista)]

        def primero(pareja):
            return pareja[0]

        assert mergesort_segun(parejas, primero) == sorted(parejas, key=primero)


def test_cuantas_llamadas_y_cuantas_comparaciones():
    """El doble de cartas menos una, y en cada piso, como mucho una comparación por carta."""
    for lista in filter(None, LISTAS):
        e = seguir(lista)
        n, pisos = len(lista), (len(lista) - 1).bit_length()
        assert e.veces[15] == 2 * n - 1
        assert max(llamada["nivel"] for llamada in e.llamadas) == pisos
        assert e.veces[6] <= n * pisos
    # «Con diez veces más cartas, unas catorce veces más.»
    assert 13 < seguir(list(range(1000, 0, -1))).veces[6] / 356 < 15
    assert (1_000_000 - 1).bit_length() == 20


def test_de_uno_en_uno_es_la_insercion():
    """Compara todas con todas en el peor caso, muy poco en el mejor, y agota las llamadas."""
    variantes = (Path(__file__).parent.parent / "algoritmos" / "variantes.py").read_text()
    propia = motor.extraer(variantes, "mergesort_de_uno_en_uno")
    fuente = f"{motor.extraer(CODIGO, 'mezclar')}\n\n{propia}"
    for n in (5, 12):
        al_reves = seguir(list(range(n, 0, -1)), fuente, "mergesort_de_uno_en_uno")
        en_orden = seguir(list(range(n)), fuente, "mergesort_de_uno_en_uno")
        assert al_reves.veces[6] == n * (n - 1) // 2 and en_orden.veces[6] == n - 1
    with pytest.raises(RecursionError):
        mergesort_de_uno_en_uno(list(range(1000)))
    assert mergesort(list(range(5000, 0, -1))) == list(range(1, 5001))


def test_sin_su_caso_base_la_lista_vacia_no_acaba():
    rota = FUENTE.replace("len(lista) <= 1", "len(lista) == 1")
    assert seguir([3, 1, 2], rota).valor == [1, 2, 3]
    assert seguir([], rota).error["tipo"] == "RecursionError"


def lineas(fuente, funcion, lista):
    e = seguir(lista, fuente, funcion)
    escritas = [n for n, linea in enumerate(fuente.split("\n"), 1) if linea.startswith(" ")]
    return sum(e.veces[n] for n in escritas)


def test_con_pocas_cartas_gana_la_insercion_y_juntas_ganan_a_las_dos():
    raiz = Path(__file__).parent.parent / "algoritmos"
    sola = motor.extraer((raiz / "etapa_4.py").read_text(), "insercion")
    variante = motor.extraer((raiz / "variantes.py").read_text(), "mergesort_con_insercion")
    juntas = f"{motor.extraer(CODIGO, 'mezclar')}\n\n{sola}\n\n{variante}"
    assert lineas(FUENTE, "mergesort", [2, 1]) == 18 and lineas(sola, "insercion", [2, 1]) == 9
    assert insercion([2, 1]) == [1, 2]
    for n in (32, 100, 200):
        lista = azar.sample(range(n), n)
        una, otra = lineas(FUENTE, "mergesort", lista), lineas(sola, "insercion", lista)
        assert lineas(juntas, "mergesort_con_insercion", lista) < min(una, otra)


def test_mirar_antes_no_salva_a_una_lista_larga_y_revuelta():
    variantes = (Path(__file__).parent.parent / "algoritmos" / "variantes.py").read_text()
    propia = motor.extraer(variantes, "mergesort_mirando_antes")
    fuente = f"{motor.extraer(CODIGO, 'mezclar')}\n\n{propia}"
    revuelta = azar.sample(range(30_000), 30_000)
    assert not seguir(list(range(30_000)), fuente, "mergesort_mirando_antes").detenido
    assert seguir(revuelta, fuente, "mergesort_mirando_antes").detenido


def test_factorial_por_todos_los_caminos():
    for n in range(40):
        for otra in (
            factorial,
            factorial_acumulando,
            factorial_por_mitades,
            factorial_con_bucle,
            factorial_comprobando,
        ):
            assert otra(n) == math.factorial(n)


def jugar(movimientos, n):
    """Mueve los discos de verdad, mirando que ninguno caiga encima de uno más chico."""
    palos = {"A": list(range(n, 0, -1)), "B": [], "C": []}
    movidos = []
    for sale, llega in movimientos:
        disco = palos[sale].pop()
        assert not palos[llega] or palos[llega][-1] > disco
        palos[llega].append(disco)
        movidos.append(disco)
    assert palos == {"A": [], "B": [], "C": list(range(n, 0, -1))}
    return movidos


def pocos_movimientos(n):
    """Lo menos que se puede tardar, probándolo todo: en `estado[d]` está el palo del disco `d`."""
    vistos, ahora, pasos = {(0,) * n}, [(0,) * n], 0
    while (2,) * n not in vistos:
        luego = []
        for estado in ahora:
            for disco, palo in enumerate(estado):
                for otro in {0, 1, 2} - set(estado[: disco + 1]):
                    nuevo = (*estado[:disco], otro, *estado[disco + 1 :])
                    if palo not in estado[:disco] and nuevo not in vistos:
                        vistos.add(nuevo)
                        luego.append(nuevo)
        ahora, pasos = luego, pasos + 1
    return pasos


def test_hanoi_llega_sin_saltarse_las_reglas_y_por_el_camino_mas_corto():
    for n in range(9):
        movimientos = hanoi(n, "A", "C", "B")
        for otra in (hanoi_con_pila, hanoi_girando, hanoi_si_hace_falta):
            assert otra(n, "A", "C", "B") == movimientos
        uno_a_uno = [hanoi_movimiento(k, n, "A", "C", "B") for k in range(1, 2**n)]
        assert uno_a_uno == movimientos
        movidos = jugar(movimientos, n)
        # El grande se mueve una vez; el siguiente, 2; el siguiente, 4.
        assert [movidos.count(n - k) for k in range(n)] == [2**k for k in range(n)]
        # Y las cintas de las copias: el 1 cada 2 días, el 2 cada 4 y el 3 cada 8.
        for disco in range(1, n):
            dias = [dia for dia, movido in enumerate(movidos, 1) if movido == disco]
            assert {b - a for a, b in pairwise(dias)} == {2**disco}
    assert [pocos_movimientos(n) for n in range(1, 7)] == [2**n - 1 for n in range(1, 7)]
    # Con 64, solo las direcciones de la lista llenan más de cien millones de discos de un terabyte.
    assert 8 * (2**64 - 1) > 100_000_000 * 10**12


def test_permutaciones_por_todos_los_caminos():
    for n in range(7):
        lista = azar.sample(range(20), n)
        todas = [list(orden) for orden in permutations(lista)]
        assert permutaciones(lista) == permutaciones_sin_repetir(lista) == todas
        assert [permutacion_numero(k, lista) for k in range(len(todas))] == todas
        assert permutaciones_una_tras_otra(lista) == sorted(todas)
        assert sorted(permutaciones_insertando(lista)) == sorted(todas)
    for lista in ([1, 1, 2, 2], [3, 1, 3], [5] * 5):
        distintas = sorted(list(orden) for orden in set(permutations(lista)))
        assert sorted(permutaciones_sin_repetir(lista)) == distintas
        assert permutaciones_una_tras_otra(lista) == distintas


def test_subconjuntos_por_todos_los_caminos():
    for n in range(8):
        lista = azar.sample(range(20), n)
        todos = subconjuntos(lista)
        a_mano = [list(c) for k in range(n + 1) for c in combinations(lista, k)]
        assert sorted(todos) == sorted(a_mano) and len(todos) == 2**n
        assert subconjuntos_con_bucle(lista) == subconjuntos_contando(lista) == todos
        assert [subconjunto_numero(k, lista) for k in range(2**n)] == todos
        # «Salen en orden, del 000 al 111.»
        assert [int("0" + "".join(str(int(x in s)) for x in lista), 2) for s in todos] == list(
            range(2**n)
        )
        cambiando = subconjuntos_cambiando_una(lista)
        assert sorted(cambiando) == sorted(todos)
        assert all(len(set(a) ^ set(b)) == 1 for a, b in pairwise(cambiando))
    for lista in ([2, 2], [1, 1, 2, 5, 5], [3] * 5):
        distintos = {tuple(sorted(s)) for s in subconjuntos(lista)}
        sin_repetir = [tuple(sorted(s)) for s in subconjuntos_sin_repetir(lista)]
        assert len(sin_repetir) == len(distintos) and set(sin_repetir) == distintos


def al_azar(n):
    return [[azar.randint(-6, 6) for _ in range(n)] for _ in range(n)]


def test_determinante_por_todos_los_caminos():
    for n in [1, 2, 3, 4, 5] * 12:
        a = al_azar(n)
        bueno = determinante(a)
        for otra in (
            determinante_comprobando,
            determinante_condensando,
            determinante_con_permutaciones,
            determinante_saltando_ceros,
        ):
            assert otra(a) == bueno
        assert determinante_exacto([[x / 10 for x in fila] for fila in a], 1) == bueno / 10**n
        if n > 2:  # un ticket que es la suma de otros dos no dice nada nuevo
            assert determinante([*a[:-1], [x + y for x, y in zip(a[0], a[1], strict=True)]]) == 0


def test_el_determinante_condensando_aguanta_tablas_grandes():
    """Con una tabla hecha multiplicando dos con ceros a un lado, se sabe cuánto tiene que dar."""
    for n in (12, 40):
        baja = [[azar.randint(-3, 3) if j < i else int(i == j) for j in range(n)] for i in range(n)]
        sube = [[azar.randint(-3, 3) if j > i else 0 for j in range(n)] for i in range(n)]
        for i in range(n):
            sube[i][i] = azar.choice([-2, -1, 1, 2])
        tabla = [[sum(fila[k] * sube[k][j] for k in range(n)) for j in range(n)] for fila in baja]
        assert determinante_condensando(tabla) == math.prod(sube[i][i] for i in range(n))


def test_las_llamadas_abiertas_a_la_vez():
    fuente = motor.extraer(CODIGO, "factorial")
    assert motor.medir(fuente, "abiertas factorial(8)") == 9
    assert motor.medir(fuente, "abiertas factorial(0)") == 1


def test_cuanto_tarda_un_determinante():
    llamadas = [0, 1]
    for n in range(2, 21):
        llamadas.append(1 + n * llamadas[-1])
    fuente = motor.extraer(CODIGO, "determinante")
    for n in range(1, 6):
        assert seguir(al_azar(n), fuente, "determinante").veces[2] == llamadas[n]
    assert llamadas[5] == 206 and llamadas[7] == 8660 and llamadas[10] > 6_000_000
    assert llamadas[12] > 800_000_000
    assert llamadas[20] / 1e6 / (365.25 * 24 * 3600) > 100_000
    assert round(llamadas[12] / 1e6 / 60) == 14 and round(llamadas[13] / 1e6 / 3600) == 3
