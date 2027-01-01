"""El temario y el recorrido dicen lo mismo, y el orden de los temas tiene sentido."""

import builtins
import keyword
import re
import sys
from pathlib import Path

import pytest

import algoritmos

RAIZ = Path(__file__).parent.parent
TEMARIO = (RAIZ / "temario.md").read_text()
RECORRIDO = (RAIZ / "docs/recorrido.md").read_text()

AREAS = {
    nombre: (bool(punto), [] if apoyo == "—" else apoyo.split(" · "))
    for punto, nombre, apoyo in re.findall(
        r"^\| (?:Base|Medio|Avanzado) \| (● )?(.+?) \| .+ \| (.+?) \|$", TEMARIO, re.M
    )
}
CAMINO = [
    (int(etapa), algoritmo)
    for etapa, lista in re.findall(r"^\| (\d+) \| \*\*.+?\*\* \| (.+?) \|", TEMARIO, re.M)
    for algoritmo in lista.split(" · ")
]
LUGAR = {algoritmo: lugar for lugar, (_, algoritmo) in enumerate(CAMINO)}
FICHAS = re.split(r"^### ", RECORRIDO, flags=re.M)[1:]


def test_el_recorrido_tiene_las_fichas_del_temario_y_en_su_orden():
    titulos = [re.match(r"(\d+)\.\d+ (.+)", ficha).groups() for ficha in FICHAS]
    assert [(int(etapa), titulo) for etapa, titulo in titulos] == CAMINO


def test_los_puntos_marcan_el_recorrido():
    assert {nombre for nombre, (punto, _) in AREAS.items() if punto} == set(LUGAR)


@pytest.mark.parametrize("nombre", AREAS)
def test_solo_se_apoya_en_algo_anterior(nombre):
    for apoyo in AREAS[nombre][1]:
        assert apoyo in AREAS
        if nombre in LUGAR:
            assert LUGAR.get(apoyo, len(LUGAR)) < LUGAR[nombre], apoyo


@pytest.mark.parametrize("ficha", FICHAS, ids=lambda ficha: ficha.split("\n")[0])
def test_cada_ficha_esta_completa(ficha):
    for campo in ("Sabrás explicar por qué", "Python nuevo:", "Dibujo:", "Cambiar:", "Al límite:"):
        assert ficha.count(f"- **{campo}** ") == 1, campo
    assert re.search(r"\*(Pregunta|Deja tocar|Compara|Enseña el fallo):\*", ficha)


def test_cada_bloque_dice_que_se_podra_hacer():
    bloques = re.split(r"^# Bloque \d\. ", RECORRIDO, flags=re.M)[1:]
    hoja = (RAIZ / "hoja-de-ruta.md").read_text()
    assert len(bloques) == 4
    for bloque in bloques:
        assert bloque.count("**Al terminar podrás** ") == 1
        etapas = re.findall(r"^## Etapa (\d+)\.", bloque, re.M)
        titulo = bloque.split("\n")[0]
        assert re.search(rf"\*\*\d\. {titulo}\*\* \| {etapas[0]} a {etapas[-1]} \|", hoja), titulo


def test_las_cuentas_son_ciertas():
    total, camino, etapas = len(AREAS), len(CAMINO), CAMINO[-1][0]
    assert f"**{total} algoritmos en 16 áreas**" in TEMARIO
    assert (
        f"{camino} forman un recorrido" in TEMARIO
        and f"**Recorrido principal:** {etapas}" in TEMARIO
    )
    assert f"Las {camino} fichas del recorrido" in RECORRIDO
    assert f"Los otros {total - camino}" in (RAIZ / "docs/plan.md").read_text().replace(
        "los", "Los"
    )


def test_las_fichas_anuncian_cosas_que_estan_en_el_recorrido():
    """«En el cifrado RSA (etapa 10)»: alguna de esas palabras tiene que estar en esa etapa."""
    etapas = re.split(r"^## etapa \d+\. ", RECORRIDO.lower(), flags=re.M)
    for ruta in (RAIZ / "fichas").glob("etapa-*/[0-9]*.md"):
        for frase, etapa in re.findall(r"([^.()]+)\(etapa (\d+)\)", ruta.read_text()):
            palabras = re.findall(r"\w{5,}", frase.lower())[-6:]
            assert any(palabra in etapas[int(etapa)] for palabra in palabras), (ruta.stem, frase)


def test_la_libreria_tiene_los_algoritmos_y_no_tapa_nada_de_python():
    nombres = algoritmos.__all__
    assert nombres == sorted(set(nombres))
    assert not set(nombres) & {*dir(builtins), *keyword.kwlist, *sys.stdlib_module_names}
    for modulo in (RAIZ / "algoritmos").glob("etapa_*.py"):
        assert set(re.findall(r"^def (\w+)", modulo.read_text(), re.M)) <= set(nombres)


def test_la_hoja_de_ruta_cuenta_bien_las_fichas():
    hoja = (RAIZ / "hoja-de-ruta.md").read_text()
    dicho = re.findall(r"^\| (\d+)\. (.+?) \| (\d+) de (\d+)", hoja, re.M)
    nombres = re.findall(r"^\| (\d+) \| \*\*(.+?)\*\* \|", TEMARIO, re.M)
    assert [(n, nombre) for n, nombre, _, _ in dicho] == nombres
    for n, _, publicadas, total in dicho:
        assert int(publicadas) == len(list((RAIZ / "fichas").glob(f"etapa-{n}/[0-9]*.md")))
        assert int(total) == sum(etapa == int(n) for etapa, _ in CAMINO)
    assert hoja.count("| En curso |") <= 1


def test_cada_hoja_de_ruta_dice_por_donde_va():
    """El avance se cuenta con las entregas tachadas, y la general dice lo mismo."""
    general = (RAIZ / "hoja-de-ruta.md").read_text()
    for nombre in ("calculadora", "tour"):
        hoja = (RAIZ / f"hoja-de-ruta-{nombre}.md").read_text()
        entregas = re.findall(r"^- \[(.)\] \*\*\w\d+\. .*((?:\n  - .*)*)", hoja, re.M)
        hechas = f"{sum(hecha == 'x' for hecha, _ in entregas)} de {len(entregas)}"
        assert f"**Avance: {hechas}**" in hoja
        assert re.search(rf"\]\(hoja-de-ruta-{nombre}\.md\) \|.*\| {hechas} \|", general)
        for hecha, partes in entregas:
            assert hecha == " " or "[ ]" not in partes


def test_ningun_boton_promete_una_etapa_que_ya_esta():
    acciones = (RAIZ / "src/lib/crear/hacer.ts").read_text()
    for etapa in re.findall(r"etapa: (\d+)", acciones):
        assert not (RAIZ / f"fichas/etapa-{etapa}").exists(), etapa
