"""Los algoritmos de la etapa 11, y lo que se dice de ellos."""

import heapq
import math
import random
import re
from collections import Counter, deque
from pathlib import Path

import pytest

from algoritmos import (
    ArbolBusqueda,
    Cola,
    Monticulo,
    Nodo,
    Pila,
    Tabla,
    contar,
    desenlazar,
    equilibrados,
    los_menores,
    ordenar_con_arbol,
    ordenar_enlazando,
    poner_en_orden,
    quien_queda,
)
from algoritmos.variantes import (
    ColaQueCrece,
    TablaQueCrece,
    atender_por_llegada,
    contar_a_saltos,
    contar_buscando,
    contar_con_tabla_que_crece,
    contar_ordenando,
    equilibrados_borrando,
    equilibrados_con_lista,
    equilibrados_en_codigo,
    los_menores_de_paso,
    los_menores_ordenando,
    ordenar_con_arbol_bajando,
    ordenar_con_arbol_barajando,
    ordenar_con_dedo,
    ordenar_con_mitades,
    ordenar_con_nodo_falso,
    ordenar_con_posiciones,
    quien_queda_con_lista,
    quien_queda_contando_mucho,
    quien_queda_sin_corro,
)

suerte = random.Random(11)


def al_azar(largo, hasta=50):
    return [suerte.randrange(hasta) for _ in range(largo)]


def test_la_pila_da_siempre_la_ultima():
    pila, lista = Pila(), []
    for _ in range(2000):
        if lista and suerte.random() < 0.5:
            assert pila.quitar() == lista.pop()
        else:
            dato = suerte.random()
            pila.poner(dato)
            lista.append(dato)
        assert len(pila) == len(lista)
    with pytest.raises(IndexError):
        Pila().quitar()


def test_equilibrados_por_todos_los_caminos():
    def bien(texto):
        """Lo mismo, dicho de otra manera: quedarse sin nada al quitar parejas."""
        signos = "".join(letra for letra in texto if letra in "([{}])")
        while (menos := signos.replace("()", "").replace("[]", "").replace("{}", "")) != signos:
            signos = menos
        return not signos

    vistos = Counter()
    for _ in range(4000):
        texto = "".join(suerte.choice("()[]{}a") for _ in range(suerte.randrange(9)))
        buena = bien(texto)
        vistos[buena] += 1
        for metodo in (
            equilibrados,
            equilibrados_con_lista,
            equilibrados_borrando,
            equilibrados_en_codigo,
        ):
            assert metodo(texto) == buena, texto
    assert min(vistos.values()) > 100
    assert equilibrados_en_codigo("print('(')") and not equilibrados("print('(')")


@pytest.mark.parametrize("clase", [Cola, ColaQueCrece])
def test_la_cola_da_siempre_la_primera(clase):
    cola, buena = clase(7), deque()
    for _ in range(3000):
        if buena and (len(buena) == 7 or suerte.random() < 0.5):
            assert cola.quitar() == buena.popleft()
        else:
            dato = suerte.random()
            cola.poner(dato)
            buena.append(dato)
        assert len(cola) == len(buena)


def test_la_cola_llena_avisa_y_la_que_crece_no_se_llena():
    cola, crece = Cola(2), ColaQueCrece()
    cola.poner(1)
    cola.poner(2)
    with pytest.raises(OverflowError):
        cola.poner(3)
    for n in range(500):
        crece.poner(n)
        if n % 3 == 0:
            crece.quitar()
    assert [crece.quitar() for _ in range(len(crece))] == [*range(167, 500)]
    with pytest.raises(IndexError):
        crece.quitar()


def test_en_el_corro_queda_siempre_la_misma():
    for cuantas in range(1, 25):
        personas = [f"p{n}" for n in range(cuantas)]
        for cada in range(1, 12):
            queda = quien_queda(personas, cada)
            assert queda == quien_queda_con_lista(personas, cada)
            assert queda == quien_queda_sin_corro(personas, cada)
            assert queda == quien_queda_contando_mucho(personas, cada)
    assert quien_queda_contando_mucho([*"abcde"], 10**30) == quien_queda_sin_corro(
        [*"abcde"], 10**30
    )


def test_ordenar_enlazando_es_ordenar():
    for largo in range(40):
        numeros = al_azar(largo)
        for metodo in (
            ordenar_enlazando,
            ordenar_con_nodo_falso,
            ordenar_con_posiciones,
            ordenar_con_dedo,
        ):
            assert metodo(numeros) == sorted(numeros), metodo.__name__


def test_al_poner_uno_en_la_cadena_solo_cambia_una_flecha():
    primero = Nodo(1, Nodo(4, Nodo(9, None)))
    antes = [primero, primero.siguiente, primero.siguiente.siguiente]
    flechas = [nodo.siguiente for nodo in antes]
    assert poner_en_orden(primero, 6) is primero
    assert desenlazar(primero) == [1, 4, 6, 9]
    assert [n.siguiente is f for n, f in zip(antes, flechas, strict=True)] == [True, False, True]
    assert desenlazar(poner_en_orden(None, 3)) == [3] and desenlazar(None) == []


def test_la_tabla_guarda_como_un_diccionario():
    for cuantas in (1, 2, 7, 100):
        for tabla in (Tabla(cuantas), TablaQueCrece(cuantas)):
            bueno = {}
            for _ in range(600):
                clave = "".join(suerte.choice("abc") for _ in range(suerte.randrange(5)))
                if suerte.random() < 0.5:
                    valor = suerte.random()
                    tabla.poner(clave, valor)
                    bueno[clave] = valor
                assert tabla.buscar(clave) == bueno.get(clave)
                assert tabla.buscar(clave, "no") == bueno.get(clave, "no")
            assert sum(map(len, tabla.casillas)) == len(bueno)
    crece = TablaQueCrece()
    for n in range(1000):
        crece.poner(n, n)
    assert len(crece.casillas) >= 1000 and all(crece.buscar(n) == n for n in range(1000))


def test_contar_por_todos_los_caminos():
    for largo in range(1, 60, 3):
        palabras = [suerte.choice(["sol", "mar", "pan", "luz", "ajo", "ola"]) for _ in range(largo)]
        buena = dict(Counter(palabras))
        for cuantas in (1, 3, 6, 40):
            assert dict(contar(palabras, cuantas)) == buena
        for cuantas in (6, 40):  # a saltos hace falta sitio para todas
            assert dict(contar_a_saltos(palabras, cuantas)) == buena
        assert dict(contar_buscando(palabras)) == buena == dict(contar_ordenando(palabras))
        assert dict(contar_con_tabla_que_crece(palabras)) == buena
    assert contar_con_tabla_que_crece([(1, 2), 3, (1, 2)]) in (
        [[(1, 2), 2], [3, 1]],
        [[3, 1], [(1, 2), 2]],
    )


def test_el_arbol_guarda_en_orden():
    for largo in range(1, 60):
        numeros = al_azar(largo)
        buena = sorted(set(numeros))
        assert ordenar_con_arbol(numeros) == buena
        assert ordenar_con_arbol_bajando(numeros) == buena
        assert ordenar_con_mitades(numeros) == buena
        assert ordenar_con_arbol_barajando(numeros) == sorted(numeros)
    assert ordenar_con_arbol_barajando([]) == []
    assert ordenar_con_arbol_barajando([*range(5000)]) == [*range(5000)]


def test_en_el_arbol_los_menores_quedan_a_la_izquierda():
    numeros = al_azar(200, 10_000)
    arbol = ArbolBusqueda(numeros[0])
    for numero in numeros[1:]:
        arbol.insertar(numero)

    def revisar(rama, desde, hasta):
        if rama is not None:
            assert desde < rama.valor < hasta
            revisar(rama.menor, desde, rama.valor)
            revisar(rama.mayor, rama.valor, hasta)

    revisar(arbol, -1, 10_000)


def test_el_monticulo_hace_lo_mismo_que_heapq():
    monticulo, lista = Monticulo(), []
    for _ in range(3000):
        if lista and suerte.random() < 0.45:
            assert monticulo.quitar() == heapq.heappop(lista)
        else:
            dato = suerte.randrange(100)
            monticulo.poner(dato)
            heapq.heappush(lista, dato)
        datos = monticulo.datos
        assert len(monticulo) == len(lista)
        assert all(datos[(i - 1) // 2] <= datos[i] for i in range(1, len(datos)))


def test_los_menores_por_todos_los_caminos():
    for largo in range(30):
        numeros = al_azar(largo)
        for cuantos in range(0, 12):
            buena = sorted(numeros)[:cuantos]
            assert los_menores(numeros, cuantos) == buena
            assert los_menores_ordenando(numeros, cuantos) == buena
            assert los_menores_de_paso(numeros, cuantos) == buena


def test_a_igual_urgencia_pasa_quien_llego_antes():
    personas = [(suerte.randrange(4), f"p{n}") for n in range(100)]
    por_urgencia = sorted(personas, key=lambda persona: persona[0])  # `sorted` no cambia empates
    assert atender_por_llegada(personas) == [nombre for _, nombre in por_urgencia]


def test_lo_que_dicen_las_fichas():
    """Lo que se afirma de la altura del árbol, de los cumpleaños y de los empates del cierre."""

    def pisos(nodo):
        return 0 if nodo is None else 1 + max(pisos(nodo.menor), pisos(nodo.mayor))

    def altura(numeros):
        arbol = ArbolBusqueda(numeros[0])
        for numero in numeros[1:]:
            arbol.insertar(numero)
        return pisos(arbol)

    alturas = [altura(random.Random(s).sample(range(5000), 500)) for s in range(100)]
    assert 18 < sum(alturas) / len(alturas) < 21
    assert altura(list(range(500))) == 500

    def coinciden(personas):
        return 1 - math.prod((365 - k) / 365 for k in range(personas))

    assert coinciden(22) < 0.5 < coinciden(23)
    assert coinciden(60) > 0.99

    cierre = Path("fichas/etapa-11/cierre.md").read_text()
    espacio = {}
    exec(re.search(r"```inicio\n(.*?)```", cierre, re.S)[1], espacio)
    veces = Counter(espacio["palabras"])
    con_python = {palabra for palabra, _ in veces.most_common(10)}
    bien = set(sorted(veces, key=lambda p: (-veces[p], p))[:10])
    assert bien - con_python == {"con", "las"}
    assert con_python - bien == {"un", "una"}
    assert sum(n == 3 for n in veces.values()) == 8
    assert sum(n > 3 for n in veces.values()) == 5
