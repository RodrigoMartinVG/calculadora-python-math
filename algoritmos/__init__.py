"""Los algoritmos del recorrido que ya tienen su ficha, listos para usar."""

from .ayuda import AYUDA
from .etapa_1 import es_primo, mcd, multiplicar, potencia, raiz
from .etapa_2 import a_base, criba, divisores, es_perfecto, evaluar, factorizar
from .etapa_3 import (
    pascal,
    producto,
    producto_escalar,
    sumar,
    transpuesta,
    traza,
    vecinos,
    vida,
)
from .etapa_4 import acumular, buscar, buscar_maximo, buscar_ordenada, insercion, mejor_tramo
from .etapa_5 import (
    biseccion,
    cifras_binarias,
    derivada,
    heron,
    newton,
    punto_medio,
    simpson,
    trapecio,
)
from .etapa_6 import mergesort, mezclar

__all__ = [
    "a_base",
    "acumular",
    "biseccion",
    "buscar",
    "buscar_maximo",
    "buscar_ordenada",
    "cifras_binarias",
    "criba",
    "derivada",
    "divisores",
    "es_perfecto",
    "es_primo",
    "evaluar",
    "factorizar",
    "heron",
    "insercion",
    "mcd",
    "mejor_tramo",
    "mergesort",
    "mezclar",
    "multiplicar",
    "newton",
    "pascal",
    "potencia",
    "producto",
    "producto_escalar",
    "punto_medio",
    "raiz",
    "simpson",
    "sumar",
    "transpuesta",
    "trapecio",
    "traza",
    "vecinos",
    "vida",
]

for nombre in __all__:
    globals()[nombre].__doc__ = AYUDA[nombre]
del nombre
