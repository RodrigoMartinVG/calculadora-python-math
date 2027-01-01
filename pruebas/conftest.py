"""El laboratorio recién encendido, para las pruebas que lo usan."""

import importlib
import json
import os
import sys

import carpeta
import colores
import copias
import cuentas
import lectura
import motor
import pasar
import pasos
import pytest
import que_es
import vistas

AQUI = os.getcwd()
cuaderno = importlib.import_module("cuaderno")  # al encenderse se va a su carpeta
os.chdir(AQUI)


@pytest.fixture
def pedir():
    rutas = list(sys.path)
    importlib.reload(carpeta)
    importlib.reload(cuaderno)
    yield lambda orden, *argumentos: json.loads(cuaderno.atender(orden, json.dumps(argumentos)))
    carpeta.poner({})  # olvida los archivos que se importaron
    # Un archivo propio puede llamarse como uno de estos, y entonces los tapa.
    sys.modules |= {
        modulo.__name__: modulo
        for modulo in (
            carpeta,
            colores,
            copias,
            cuaderno,
            cuentas,
            lectura,
            motor,
            pasar,
            pasos,
            que_es,
            vistas,
        )
    }
    os.chdir(AQUI)
    sys.path[:] = rutas


@pytest.fixture
def ejecutar(pedir):
    numeros = iter(range(1, 100))
    return lambda codigo, archivos=None: pedir("ejecutar", codigo, next(numeros), archivos or {})
