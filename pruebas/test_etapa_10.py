"""Los algoritmos de la etapa 10, y lo que se dice de ellos."""

import random
from itertools import combinations
from math import gcd, lcm

import pytest

from algoritmos import (
    azar,
    cesar,
    cifrar,
    crear_claves,
    delata,
    descifrar,
    desde_restos,
    es_primo,
    es_primo_probable,
    euclides_extendido,
    inverso,
    potencia_modular,
)
from algoritmos.variantes import (
    azar_del_centro,
    azar_mezclando,
    azar_por_arriba,
    cesar_buscando,
    cesar_con_alfabeto,
    cesar_con_tabla,
    cifrar_por_trozos,
    crear_claves_estandar,
    crear_claves_probando,
    descifrar_por_trozos,
    desde_restos_a_saltos,
    desde_restos_cualquiera,
    desde_restos_por_piezas,
    es_primo_al_azar,
    es_primo_fermat,
    es_primo_seguro,
    euclides_extendido_recursivo,
    euclides_ordenado,
    euclides_probando,
    inverso_a_saltos,
    potencia_modular_completa,
    potencia_por_bits,
    potencia_y_resto,
    todas_las_que_valen,
    todos_los_inversos,
)

suerte = random.Random(10)
PRIMOS = [n for n in range(2, 100) if es_primo(n)]


def test_cesar_va_y_vuelve_con_cualquier_clave():
    for clave in range(-60, 60):
        cerrado = cesar("ATACAMOS A LAS 6, ¿VALE?", clave)
        assert cesar(cerrado, -clave) == "ATACAMOS A LAS 6, ¿VALE?"
        assert cerrado == cesar_buscando("ATACAMOS A LAS 6, ¿VALE?", clave)
        assert cerrado == cesar_con_tabla("ATACAMOS A LAS 6, ¿VALE?", clave)
        con_eñe = cesar_con_alfabeto("AÑO NUEVO", clave)
        assert cesar_con_alfabeto(con_eñe, -clave) == "AÑO NUEVO"


def test_euclides_extendido_demuestra_su_respuesta():
    for a in range(60):
        for b in range(60):
            for metodo in (euclides_extendido, euclides_extendido_recursivo, euclides_ordenado):
                divisor, x, y = metodo(a, b)
                assert divisor == gcd(a, b) == a * x + b * y
    for a, b in combinations(range(1, 25), 2):
        divisor, x, y = euclides_probando(a, b)
        assert divisor == gcd(a, b) == a * x + b * y


def test_el_inverso_existe_justo_cuando_no_comparten_divisor():
    for m in range(2, 60):
        todos = todos_los_inversos(m) if es_primo(m) else None
        for a in range(m):
            b = inverso(a, m)
            assert (b is None) == (gcd(a, m) != 1)
            assert b is None or (0 <= b < m and a * b % m == 1)
            assert b == inverso_a_saltos(a, m)
            assert todos is None or a == 0 or todos[a] == b
            for c in range(0, m, 5):
                assert todas_las_que_valen(a, c, m) == [x for x in range(m) if a * x % m == c]


def test_la_potencia_modular_por_todos_los_caminos():
    for _ in range(400):
        base, exp, m = suerte.randrange(200), suerte.randrange(90), suerte.randrange(1, 300)
        buena = base**exp % m
        for metodo in (potencia_modular, potencia_y_resto, potencia_por_bits):
            assert metodo(base, exp, m) == buena
        assert potencia_modular_completa(base, exp, m) == buena
    grandes = 3**200, 7**180, 11**150
    assert potencia_modular(*grandes) == pow(*grandes)


def test_desde_los_restos_se_encuentra_el_numero():
    for modulos in ([3, 5, 7], [2, 9, 11], [4, 25], [13]):
        producto = lcm(*modulos)
        for x in range(0, producto, 7):
            restos = [x % m for m in modulos]
            assert desde_restos(restos, modulos) == x
            assert desde_restos_a_saltos(restos, modulos) == x
            assert desde_restos_por_piezas(restos, modulos) == x
            assert desde_restos_cualquiera(restos, modulos) == x


def test_el_azar_se_repite_con_la_misma_semilla():
    for metodo in (azar, azar_mezclando):
        assert metodo(7, 50) == metodo(7, 50) != metodo(8, 50)
    assert {x % 2 for x in azar(1, 100)[::2]} == {1} or {x % 2 for x in azar(1, 100)[::2]} == {0}
    assert all(0 <= x < 6 for x in azar_por_arriba(3, 500, 6))
    assert len({*azar_por_arriba(3, 500, 6)}) == 6
    assert len(azar_del_centro(5, 20)) == 20


def test_los_primos_enormes_no_se_escapan():
    for n in range(-5, 6000):
        buena = es_primo(n) if n > 1 else False
        assert es_primo_probable(n) == es_primo_seguro(n) == es_primo_al_azar(n) == buena, n
    for exponente in (61, 89, 107, 127, 521):
        assert es_primo_probable(2**exponente - 1)
    assert not es_primo_probable(2**67 - 1)
    assert [n for n in range(2, 30000) if es_primo_fermat(n) != es_primo(n)] == [29341]


def test_como_mucho_mienten_uno_de_cada_cuatro():
    for n in range(9, 1500, 2):
        if not es_primo(n):
            mienten = sum(not delata(testigo, n) for testigo in range(1, n))
            assert 4 * mienten <= n - 1, n


def test_lo_que_se_cierra_se_abre():
    for p, q in combinations(PRIMOS[:14], 2):
        publica, privada = crear_claves(p, q)
        (n, e), (_, d) = publica, privada
        assert gcd(e, (p - 1) * (q - 1)) == 1
        assert all(pow(pow(x, e, n), d, n) == x for x in range(n))
        assert crear_claves_probando(p, q) == (publica, privada)
        (n, e), (_, d) = crear_claves_estandar(p, q)
        assert all(pow(pow(x, e, n), d, n) == x for x in range(n))


@pytest.mark.parametrize("mensaje", ["", "HOY", "AÑO", "ñu", "6€", "\0a"])
def test_un_mensaje_que_cabe_va_y_vuelve(mensaje):
    for crear in (crear_claves, crear_claves_estandar):
        publica, privada = crear(1000003, 1000033)
        if mensaje[:1] != "\0":  # un byte 0 delante no cuenta, como un cero a la izquierda
            assert descifrar(cifrar(mensaje, publica), privada) == mensaje
        assert descifrar_por_trozos(cifrar_por_trozos(mensaje, publica), privada) == mensaje


def test_con_trozos_cabe_cualquier_mensaje():
    mensaje = "Mañana, a las 6 de la tarde, en el puente 🌉. ¡No faltes!" * 5
    for p, q in ((1000003, 1000033), (2**127 - 1, 2**521 - 1)):
        publica, privada = crear_claves(p, q)
        trozos = cifrar_por_trozos(mensaje, publica)
        assert descifrar_por_trozos(trozos, privada) == mensaje
        assert trozos != cifrar_por_trozos(mensaje, publica)


def test_lo_que_se_dice_de_rsa():
    # «Rómpelo»: a doce parejas de primos de menos de cien les hace falta `gcd`.
    impares = PRIMOS[1:]
    assert len([*combinations(impares, 2)]) == 276
    fallan = 0
    for p, q in combinations(impares, 2):
        e, vuelta = 3, (p - 1) * (q - 1)
        while vuelta % e == 0:
            e += 2
        fallan += gcd(e, vuelta) != 1
    assert fallan == 12
    # El cierre: con el candado se pueden cerrar todas las horas, y solo una coincide.
    publica, privada = crear_claves(3000017, 7000003)
    assert publica == (21000128000051, 5) and descifrar(5721144605097, privada) == "17:45"
    horas = [f"{h:02}:{m:02}" for h in range(24) for m in range(60)]
    assert [hora for hora in horas if cifrar(hora, publica) == 5721144605097] == ["17:45"]
