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
from .etapa_6 import (
    determinante,
    factorial,
    hanoi,
    mergesort,
    mezclar,
    permutaciones,
    subconjuntos,
)
from .etapa_7 import distancia, fibonacci, monedas, particiones, subsecuencia
from .etapa_8 import Fraccion, Polinomio, clases, dividir, es_equivalencia, interseccion
from .etapa_9 import (
    determinante_rapido,
    escalonar,
    identidad,
    inversa,
    potencia_matriz,
    resolver,
)

__all__ = [
    "Fraccion",
    "Polinomio",
    "a_base",
    "acumular",
    "biseccion",
    "buscar",
    "buscar_maximo",
    "buscar_ordenada",
    "cifras_binarias",
    "clases",
    "criba",
    "derivada",
    "determinante",
    "determinante_rapido",
    "distancia",
    "dividir",
    "divisores",
    "es_equivalencia",
    "es_perfecto",
    "es_primo",
    "escalonar",
    "evaluar",
    "factorial",
    "factorizar",
    "fibonacci",
    "hanoi",
    "heron",
    "identidad",
    "insercion",
    "interseccion",
    "inversa",
    "mcd",
    "mejor_tramo",
    "mergesort",
    "mezclar",
    "monedas",
    "multiplicar",
    "newton",
    "particiones",
    "pascal",
    "permutaciones",
    "potencia",
    "potencia_matriz",
    "producto",
    "producto_escalar",
    "punto_medio",
    "raiz",
    "resolver",
    "simpson",
    "subconjuntos",
    "subsecuencia",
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
