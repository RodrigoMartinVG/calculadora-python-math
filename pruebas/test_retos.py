"""Los retos de «Cambiar» no aceptan soluciones a medias.

Cada solución se estropea a propósito de todas las formas sencillas: un número que cambia en uno,
una comparación por otra parecida, una condición que falta. Los casos del reto tienen que notarlo.
"""

import ast
import re
import signal
import time
from copy import deepcopy

import motor
import pytest
from test_fichas import PROBLEMAS, RUTAS, Ficha, campos

import algoritmos

SIN_POTENCIA = {"(": 0, ")": 1, "+": 2, "-": 2, "*": 3, "/": 3}
FUERZA = SIN_POTENCIA | {"^": 4}

# Cambios que dan siempre lo mismo que la solución, o algo igual de bueno.
IGUALES = {
    # Con más ceros de la cuenta cabe igual, y el resultado es el mismo.
    "transformada-rapida": {"n < largo → n <= largo", "n = 1 → n = 2"},
    # Mil vueltas son un tope: una más o una menos no cambia nada. Ni cambiar justo una millonésima.
    "potencia-iterada": {
        "max((abs(x - y) for x, y in zip(v, antes, strict=True))) < 1e-06"
        " → max((abs(x - y) for x, y in zip(v, antes, strict=True))) <= 1e-06",
        "range(1, 1001) → range(1, 1000)",
        "range(1, 1001) → range(1, 1002)",
    },
    # Que lo que queda mida justo una diezmilmillonésima no pasa nunca.
    "gram-schmidt": {"largo <= 1e-10 → largo < 1e-10"},
    # Con un decimal más o menos en la condición se quedan los mismos.
    "diagrama-de-bifurcacion": {"round(x, 4) → round(x, 5)", "round(x, 4) → round(x, 3)"},
    # Que dos estanques se separen justo 0,1 no pasa nunca.
    "mapa-logistico": {"abs(x - otro) > 0.1 → abs(x - otro) >= 0.1"},
    # Que una gota caiga justo en la curva no pasa nunca: habría que acertar todos los decimales.
    "monte-carlo": {"y <= f(x) → y < f(x)"},
    # Con un solo elemento, él es el pivote, y las otras dos partes quedan vacías.
    "quicksort-y-quickselect": {
        "len(lista) <= 1 → len(lista) < 1",
        "len(lista) <= 1 → len(lista) <= 0",
    },
    # Lo fuerte que es cada signo solo importa comparado con los demás. Los cuatro primeros cambios
    # los dejan en el mismo orden. Con los otros dos, a + (b - c) da lo mismo que (a + b) - c.
    "evaluar-expresiones": {
        f"fuerza = {FUERZA} → fuerza = {FUERZA | cambio}"
        for cambio in ({"(": -1}, {")": 2}, {"^": 3}, {"^": 5}, {"+": 1}, {"/": 4})
    },
    # Se pone una en cada llamada: nunca hay más de n.
    "ocho-reinas": {"len(puestas) == n → len(puestas) >= n"},
    # Solo se pide por dónde se va: salir con un minuto de más o de menos no cambia el camino.
    "dijkstra": {
        "pendientes.poner((0, inicio, None)) → pendientes.poner((-1, inicio, None))",
        "pendientes.poner((0, inicio, None)) → pendientes.poner((1, inicio, None))",
    },
    # El primero se vuelve a colgar, y como ya está, no va a ningún lado. Y si es el que se busca,
    # el bucle ya se ha parado antes de elegir el lado.
    "arbol-de-busqueda": {"1 → 0", "cual < nodo.valor → cual <= nodo.valor"},
    # Los textos que caben en esa clave ocupan cuatro bytes, y ninguno empieza por un byte 1.
    "rsa": {
        "largo = (numero.bit_length() + 7) // 8 → largo = (numero.bit_length() + 6) // 8",
        "largo = (numero.bit_length() + 7) // 8 → largo = (numero.bit_length() + 7) // 9",
    },
    # Ni el 1 ni el último delatan a nadie, y no se conoce un número que solo descubra el 21.
    "miller-rabin": {
        "range(2, min(n - 1, 22)) → range(1, min(n - 1, 22))",
        "min(n - 1, 22) → min(n - 0, 22)",
        "min(n - 1, 22) → min(n - 2, 22)",
        "min(n - 1, 22) → min(n - 1, 21)",
        "min(n - 1, 22) → min(n - 1, 23)",
    },
    # Todas las filas miden lo mismo. Y para saber cuáles quedan libres basta con ceros debajo.
    "forma-escalonada-y-rango": {
        "len(a[0]) → len(a[1])",
        "len(a[0]) → len(a[-1])",
        "i != rango → i > rango",
        # La fila que se pierde ya había dado su columna.
        "rango = 0 → rango = -1",
    },
    # Al limpiar, lo que queda al final de una fila imposible es siempre un 1.
    "sistemas-lineales": {"len(a[0]) → len(a[-1])", "fila[-1] != 0 → fila[-1] > 0"},
    # Solo cambia con una tabla sin inversa, y detenerse no puede ser un caso.
    "inversa-por-gauss-jordan": {
        "[fila[:n] for fila in reducida] != identidad(n)"
        " → [fila[:n] for fila in reducida] > identidad(n)",
        "[fila[:n] for fila in reducida] != identidad(n)"
        " → [fila[:n] for fila in reducida] < identidad(n)",
    },
    # El resto de dividir entre 2 es 0 o 1.
    "potencia-de-matrices": {"n % 2 == 1 → n % 2 >= 1"},
    # Se busca desde `i` hacia abajo, y no se pasa nunca de la última.
    "determinante-por-eliminacion": {"p != i → p > i", "p == len(a) → p >= len(a)"},
    # El `==` viene ya escrito: el reto es restar y dividir.
    "fracciones-exactas": {
        "self.num == otra.num → self.num <= otra.num",
        "self.num == otra.num → self.num >= otra.num",
        "self.den == otra.den → self.den <= otra.den",
        "self.den == otra.den → self.den >= otra.den",
        "self.num == otra.num and self.den == otra.den → self.num == otra.num",
        "self.num == otra.num and self.den == otra.den → self.den == otra.den",
    },
    # Cada pareja se mira en los dos sentidos: basta con una de las dos veces.
    "relaciones": {"x != y → x > y", "x != y → x < y"},
    "euclides": {"b != 0 → b > 0"},
    "multiplicacion-campesina": {"a < 0 → a <= 0", "a < 0 → a < 1", "a % 2 == 1 → a % 2 >= 1"},
    "potencia-rapida": {"exp % 2 == 1 → exp % 2 >= 1"},
    # El enunciado no dice qué hacer con el 1.
    "primalidad-por-tanteo": {"n < 2 → n < 1"},
    # Empezar con un hueco un poco más grande solo cuesta alguna vuelta más.
    "raiz-cuadrada-entera": {"bajo = 0 → bajo = -1", "alto = n + 1 → alto = n + 2"},
    # Que la diferencia sea justo el margen no pasa nunca.
    "raiz-por-el-metodo-de-heron": {
        "abs(lado * lado - x) > 1e-10 * x → abs(lado * lado - x) >= 1e-10 * x"
    },
    "regla-de-simpson": {"i % 2 == 1 → i % 2 >= 1", "n % 2 == 1 → n % 2 >= 1"},
    "metodo-de-newton": {"abs(f(x)) < 1e-10 → abs(f(x)) <= 1e-10"},
    # Lo que queda nunca es negativo.
    "punto-flotante-por-dentro": {"num == 0 → num <= 0"},
    # Una casilla de más.
    "criba-de-eratostenes": {"tachado = [False] * (n + 1) → tachado = [False] * (n + 2)"},
    # Una vuelta de más que no encuentra nada que hacer.
    "triangulo-de-pascal": {"range(1, n + 1) → range(0, n + 1)"},
    "suma-transpuesta-y-traza": {"len(a[0]) → len(a[-1])"},
    "juego-de-la-vida": {
        "tablero[i][j] == 0 → tablero[i][j] <= 0",
        "len(tablero[0]) → len(tablero[1])",
        "len(tablero[0]) → len(tablero[-1])",
    },
    # La segunda acierta siempre, pero mira de uno en uno desde el final.
    "busqueda-binaria": {
        "lista[medio] < x → lista[medio] <= x",
        "medio = (desde + hasta) // 2 → medio = (desde + hasta) // 1",
    },
    "orden-por-insercion": {
        "range(1, len(lista)) → range(0, len(lista))",
        "lista[j - 1] < lista[j] → lista[j - 1] <= lista[j]",
    },
    # Los iguales ya se han mirado antes.
    "mergesort": {"a[i] < b[j] → a[i] <= b[j]"},
    # Con datos que valen, no se baja nunca de 0.
    "factorial-y-conteo": {"medallas == 0 → medallas <= 0"},
    "torres-de-hanoi": {"n == 0 → n <= 0"},
    "generar-permutaciones": {"cuantos == 0 → cuantos <= 0"},
    "generar-subconjuntos": {"cuantos == 0 → cuantos <= 0"},
    # Con una sola fila y una sola columna, la última es también la primera.
    "determinante-por-filas": {
        "len(a) == 1 → len(a) <= 1",
        "return a[0][0] → return a[0][-1]",
        "return a[0][0] → return a[-1][0]",
    },
    # Con un empate, los dos tramos suman lo mismo.
    "subarreglo-maximo": {"actual < 0 → actual <= 0", "actual < 0 → actual < 1"},
    # Con menos gente de la que cabe también se acaba en 0, por un camino más largo.
    "particiones-de-un-entero": {
        "n < 0 or mayor == 0 → mayor == 0",
        "n < 0 → n < -1",
        "n < 0 → n < 1",
        "n < 0 → n <= 0",
        "mayor == 0 → mayor <= 0",
        "mayor == 0 → mayor == -1",
    },
    # A la casilla 0 no se llega con ninguna moneda.
    "cambio-de-monedas": {"range(1, total + 1) → range(0, total + 1)"},
    # Una casilla de más.
    "subsecuencia-comun": {
        "largo = [[0] * (len(b) + 1) for _ in range(len(a) + 1)]"
        " → largo = [[0] * (len(b) + 2) for _ in range(len(a) + 1)]",
        "range(len(a) + 1) → range(len(a) + 2)",
    },
}

# Lo mismo para los problemas, por el nombre de su función.
IGUALES_PROBLEMAS = {
    "la_mejor": {
        f"autovalor_dominante(gana, 200) → autovalor_dominante(gana, {n})" for n in (199, 201)
    },
    # Con unos segundos de medidas los ritmos van de 12 en 12: entre 39 y 40 no cae ninguno. Y la
    # onda de 0 vueltas da 0 por minuto, que ya se queda fuera.
    "pulsaciones": {
        "range(1, len(senal) // 2) → range(0, len(senal) // 2)",
        "40 <= por_minuto[k] <= 200 → 39 <= por_minuto[k] <= 200",
        "40 <= por_minuto[k] <= 200 → 40 <= por_minuto[k] <= 201",
        # El espejo queda siempre por encima de 200.
        "range(1, len(senal) // 2) → range(1, len(senal) // 1)",
    },
    # Otra vez el espejo.
    "melodia": {"range(1, largo // 2 + 1) → range(1, largo // 2 + 2)"},
    # La onda que va después de la mitad es el espejo de otra que ya se ha mirado.
    # Lo que se repite sale dos veces por lo menos: con una sola vuelta no hay nada que mirar.
    "cada_cuantos_dias": {
        "range(1, n // 2 + 1) → range(1, n // 2 + 2)",
        "range(1, n // 2 + 1) → range(2, n // 2 + 1)",
    },
    # Es un margen para el redondeo: nada cae justo en él.
    "cuanto_abrir": {"min(abrir) < -1e-09 → min(abrir) <= -1e-09"},
    "cuanto_tarda_el_eco": {"range(1, len(senal) // 2 + 1) → range(1, len(senal) // 2 + 2)"},
    # Después de tantas vueltas la flecha ya no se mueve: una más o una menos da lo mismo.
    "parte_de_pollos": {
        f"autovalor_dominante(a, 100) → autovalor_dominante(a, {n})" for n in (99, 101)
    },
    "para_que_no_crezca": {
        f"autovalor_dominante(a, 200) → autovalor_dominante(a, {n})" for n in (199, 201)
    },
    "el_menor": {
        f"autovalor_dominante(inversa(a), 100) → autovalor_dominante(inversa(a), {n})"
        for n in (99, 101)
    },
    "importancia": {
        f"autovalor_dominante(tabla, 100) → autovalor_dominante(tabla, {n})" for n in (99, 101)
    },
    # Que sumen 0 se cumple siempre justo, se diga una vez o dos.
    "fuerza_de_cada_uno": {"a, b = ([[1] * equipos], [0]) → a, b = ([[2] * equipos], [0])"},
    # Ese número es el de la altura de la parábola, y la hora no depende de él.
    "hora_de_mas_calor": {
        "a = [[1, h, h * h] for h, _ in medidas] → a = [[2, h, h * h] for h, _ in medidas]"
    },
    # `ortogonalizar` recibe una sola flecha: la primera es también la última.
    "empuje": {
        "direccion = ortogonalizar([carretera])[0] → direccion = ortogonalizar([carretera])[-1]"
    },
    # Es para quedarse con la mayor diferencia, y ninguna es menor que 0.
    "cuanto_tiembla": {"peor = 0 → peor = -1"},
    # Un paso más o menos no mueve la milésima, y hasta las 24 horas sobra sitio.
    "hora_de_llegada": {
        "biseccion(pasado, 0.001, 24) → biseccion(pasado, 0.001, 23)",
        "biseccion(pasado, 0.001, 24) → biseccion(pasado, 0.001, 25)",
        "runge_kutta(ritmo, 0, 0, hora, 100) → runge_kutta(ritmo, 0, 0, hora, 101)",
        "runge_kutta(ritmo, 0, 0, hora, 100) → runge_kutta(ritmo, 0, 0, hora, 99)",
    },
    # Un paso más o menos entre mil no mueve la décima.
    "rumor": {
        (
            "euler(lambda t, y: ritmo * y * (1 - y / personas), saben, 0, 100, 1000) → "
            "euler(lambda t, y: ritmo * y * (1 - y / personas), saben, 0, 100, 999)"
        ),
    },
    # Se pide con dos décimas de margen: un paso más o menos no se nota.
    "hace_cuanto": {
        (
            "euler(lambda t, y: -0.1 * (y - 20), ahora, 0, -100, 1000) → "
            "euler(lambda t, y: -0.1 * (y - 20), ahora, 0, -100, 1001)"
        ),
        (
            "euler(lambda t, y: -0.1 * (y - 20), ahora, 0, -100, 1000) → "
            "euler(lambda t, y: -0.1 * (y - 20), ahora, 0, -100, 999)"
        ),
        (
            "euler(lambda t, y: -0.1 * (y - 20), ahora, 0, -100, 1000) → "
            "euler(lambda t, y: -0.1 * (y - 20), ahora, 0, -101, 1000)"
        ),
        (
            "euler(lambda t, y: -0.1 * (y - 20), ahora, 0, -100, 1000) → "
            "euler(lambda t, y: -0.1 * (y - 20), ahora, 1, -100, 1000)"
        ),
        "y >= servido → y > servido",
    },
    # Se pide con medio grado de margen, y la respuesta está entre 20 y 999.
    "a_cuanto_servirlo": {
        "biseccion(sobra, 19, 1000) → biseccion(sobra, 18, 1000)",
        "biseccion(sobra, 19, 1000) → biseccion(sobra, 19, 1001)",
        "biseccion(sobra, 19, 1000) → biseccion(sobra, 19, 999)",
        "biseccion(sobra, 19, 1000) → biseccion(sobra, 20, 1000)",
        (
            "euler(lambda t, y: -0.1 * (y - 20), servido, 0, minutos, 1000) → "
            "euler(lambda t, y: -0.1 * (y - 20), servido, 0, minutos, 1001)"
        ),
        (
            "euler(lambda t, y: -0.1 * (y - 20), servido, 0, minutos, 1000) → "
            "euler(lambda t, y: -0.1 * (y - 20), servido, 0, minutos, 999)"
        ),
        (
            "return euler(lambda t, y: -0.1 * (y - 20), servido, 0, minutos, 1000)[-1] - quiero "
            "→ "
            "return euler(lambda t, y: -0.1 * (y - 20), servido, 0, minutos, 1000)[-2] - quiero"
        ),
    },
    # Ni medio metro justo, ni una centésima más o menos en diez minutos, cambian nada.
    "lo_alcanza": {
        "distancia <= 0.5 → distancia < 0.5",
        "range(60000) → range(59999)",
        "range(60000) → range(60001)",
    },
    # Un paso más o menos no se nota en un decimal.
    "medicina": {
        (
            "runge_kutta(lambda t, y: -ritmo * y, hay, 0, horas, 100) → "
            "runge_kutta(lambda t, y: -ritmo * y, hay, 0, horas, 101)"
        ),
        (
            "runge_kutta(lambda t, y: -ritmo * y, hay, 0, horas, 100) → "
            "runge_kutta(lambda t, y: -ritmo * y, hay, 0, horas, 99)"
        ),
    },
    # La búsqueda puede empezar un poco más lejos, y el vuelo durar un poco más: cae en el
    # mismo sitio.
    "con_que_fuerza": {
        "donde_toca(media, aire) < metros → donde_toca(media, aire) <= metros",
        "poca, mucha = (0, 60) → poca, mucha = (-1, 60)",
        "poca, mucha = (0, 60) → poca, mucha = (0, 59)",
        "poca, mucha = (0, 60) → poca, mucha = (0, 61)",
        "poca, mucha = (0, 60) → poca, mucha = (1, 60)",
        "range(20) → range(19)",
        "range(20) → range(21)",
        (
            "simular(cambio, [0, 0, lado, lado], 0, 10, 1000) → "
            "simular(cambio, [0, 0, lado, lado], -1, 10, 1000)"
        ),
        (
            "simular(cambio, [0, 0, lado, lado], 0, 10, 1000) → "
            "simular(cambio, [0, 0, lado, lado], 0, 10, 999)"
        ),
        (
            "simular(cambio, [0, 0, lado, lado], 0, 10, 1000) → "
            "simular(cambio, [0, 0, lado, lado], 0, 10, 1001)"
        ),
        (
            "simular(cambio, [0, 0, lado, lado], 0, 10, 1000) → "
            "simular(cambio, [0, 0, lado, lado], 0, 11, 1000)"
        ),
        (
            "simular(cambio, [0, 0, lado, lado], 0, 10, 1000) → "
            "simular(cambio, [0, 0, lado, lado], 0, 9, 1000)"
        ),
        (
            "simular(cambio, [0, 0, lado, lado], 0, 10, 1000) → "
            "simular(cambio, [0, 0, lado, lado], 1, 10, 1000)"
        ),
    },
    # Cualquier otro orden es mayor que el del principio, que va de menos a más.
    "vuelve_a_empezar": {
        "baraja != principio → baraja > principio",
    },
    # Un rato más o menos no cambia si se repite, y una diferencia de una centésima justa no sale.
    "ritmo_del_grifo": {
        "abs(ratos[i] - ratos[i + n]) < 0.01 → abs(ratos[i] - ratos[i + n]) <= 0.01",
        "range(1, len(momentos)) → range(0, len(momentos))",
        "range(1, len(momentos)) → range(2, len(momentos))",
        (
            "ratos = [momentos[i] - momentos[i - 1] for i in range(1, len(momentos))][-24:] → "
            "ratos = [momentos[i] - momentos[i - 1] for i in range(1, len(momentos))][-23:]"
        ),
        (
            "ratos = [momentos[i] - momentos[i - 1] for i in range(1, len(momentos))][-24:] → "
            "ratos = [momentos[i] - momentos[i - 1] for i in range(1, len(momentos))][-25:]"
        ),
    },
    # Basta con saber cuál queda más cerca, así que las soluciones pueden estar escritas con
    # poca puntería.
    "a_que_raiz": {
        "complex(-0.5, -3 ** 0.5 / 2) → complex(-0.5, -2 ** 0.5 / 2)",
        "complex(-0.5, -3 ** 0.5 / 2) → complex(-0.5, -3 ** 0.5 / 1)",
        "complex(-0.5, -3 ** 0.5 / 2) → complex(-0.5, -3 ** 0.5 / 3)",
        "complex(-0.5, -3 ** 0.5 / 2) → complex(-0.5, -4 ** 0.5 / 2)",
        "complex(-0.5, 3 ** 0.5 / 2) → complex(-0.5, 2 ** 0.5 / 2)",
        "complex(-0.5, 3 ** 0.5 / 2) → complex(-0.5, 3 ** 0.5 / 1)",
        "complex(-0.5, 3 ** 0.5 / 2) → complex(-0.5, 3 ** 0.5 / 3)",
        "complex(-0.5, 3 ** 0.5 / 2) → complex(-0.5, 4 ** 0.5 / 2)",
        (
            "raices = [1, complex(-0.5, 3 ** 0.5 / 2), complex(-0.5, -3 ** 0.5 / 2)] → "
            "raices = [0, complex(-0.5, 3 ** 0.5 / 2), complex(-0.5, -3 ** 0.5 / 2)]"
        ),
        (
            "raices = [1, complex(-0.5, 3 ** 0.5 / 2), complex(-0.5, -3 ** 0.5 / 2)] → "
            "raices = [2, complex(-0.5, 3 ** 0.5 / 2), complex(-0.5, -3 ** 0.5 / 2)]"
        ),
        "range(100) → range(101)",
        "range(100) → range(99)",
    },
    # El que más tarda de los casos se escapa mucho antes.
    "pi_escondido": {
        f"se_escapa(complex(-0.75, altura), 100000) → se_escapa(complex(-0.75, altura), {cuantas})"
        for cuantas in (99999, 100001)
    },
    # Nunca da más vueltas de las que se le piden.
    "area_del_mapa": {"se_escapa(c, vueltas) == vueltas → se_escapa(c, vueltas) >= vueltas"},
    # Y empezar un poco antes, o partir una vez más o menos, no mueve lo que se redondea.
    "borde_derecho": {
        "se_escapa(medio, vueltas) == vueltas → se_escapa(medio, vueltas) >= vueltas",
        "desde, hasta = (0, 1) → desde, hasta = (-1, 1)",
        "range(30) → range(29)",
        "range(30) → range(31)",
    },
    # En tantos años, uno más o menos no cambia ni el mayor ni el menor en tres decimales.
    "entre_que_valores": {
        "logistico(r, 0.5, 1000) → logistico(r, 0.5, 999)",
        "logistico(r, 0.5, 1000) → logistico(r, 0.5, 1001)",
        "ultimos = logistico(r, 0.5, 1000)[-400:] → ultimos = logistico(r, 0.5, 1000)[-399:]",
        "ultimos = logistico(r, 0.5, 1000)[-400:] → ultimos = logistico(r, 0.5, 1000)[-401:]",
    },
    # Un año, una vuelta o un decimal más no mueven el corte tanto como se redondea.
    "donde_se_parte": {
        "logistico(medio, 0.5, 5000) → logistico(medio, 0.5, 4999)",
        "logistico(medio, 0.5, 5000) → logistico(medio, 0.5, 5001)",
        "range(20) → range(19)",
        "range(20) → range(21)",
        "round(x, 2) → round(x, 3)",
        *(
            "valores = {round(x, 2) for x in logistico(medio, 0.5, 5000)[-64:]} → "
            f"valores = {{round(x, 2) for x in logistico(medio, 0.5, 5000)[-{cuantos}:]}}"
            for cuantos in (63, 65)
        ),
    },
    # Que el último hueco mida justo eso no pasa.
    "donde_empieza_el_caos": {"hueco > 1e-07 → hueco >= 1e-07"},
    # No hay ciclos de cien años, y mil años o mil uno dan el mismo ciclo, empezado por otro sitio.
    "anos_del_ciclo": {
        "range(1, 101) → range(1, 102)",
        "range(1, 101) → range(1, 100)",
        "logistico(r, 0.5, 1000) → logistico(r, 0.5, 999)",
        "logistico(r, 0.5, 1000) → logistico(r, 0.5, 1001)",
        "abs(camino[-1] - camino[-1 - ciclo]) < 1e-06 → "
        "abs(camino[-1] - camino[-1 - ciclo]) <= 1e-06",
    },
    # Que se separen justo 0,1 no pasa nunca.
    "cifras_para_prever": {"abs(a - b) <= 0.1 → abs(a - b) < 0.1"},
    # Con un año más o menos de doscientos quedan los mismos. Y con menos de 0 tampoco quedan peces.
    "lo_mas_que_se_puede": {
        "quedan(r, 0.5, pesca + 0.01, 200) → quedan(r, 0.5, pesca + 0.01, 199)",
        "quedan(r, 0.5, pesca + 0.01, 200) → quedan(r, 0.5, pesca + 0.01, 201)",
        "max(0, logistico(r, x, 1)[-1] - pesca) → max(-1, logistico(r, x, 1)[-1] - pesca)",
    },
    # Con un paso más o menos de quinientos, el largo cambia en la sexta cifra.
    "largo_del_pendulo": {
        "simular(pendulo, [0.1, 0], 0, segundos / 4, 500) → "
        f"simular(pendulo, [0.1, 0], 0, segundos / 4, {pasos})"
        for pasos in (499, 501)
    },
    # La ventaja cambia de uno en uno. Y que salga justo la probabilidad no pasa nunca.
    "gana_el_juego": {
        "ventaja == 2 → ventaja >= 2",
        "suerte.random() < acierta → suerte.random() <= acierta",
    },
    # Ya se le quita un margen: que la diferencia sea justo esa no pasa.
    "por_casualidad": {
        "abs(resumir(nuevos)[0] - resumir(resto)[0]) >= de_verdad - 1e-09 → "
        "abs(resumir(nuevos)[0] - resumir(resto)[0]) > de_verdad - 1e-09"
    },
    # Con un día más o menos al año, la diferencia es menor que lo que varía una simulación.
    "dos_el_mismo_dia": {
        "suerte.randrange(365) → suerte.randrange(366)",
        "suerte.randrange(365) → suerte.randrange(364)",
    },
    # Aunque se pidan las dos primeras, se mira la primera. Y la última de una lista de una es ella.
    "la_mas_visitada": {
        "Counter(camino).most_common(1) → Counter(camino).most_common(2)",
        "return Counter(camino).most_common(1)[0][0] → "
        "return Counter(camino).most_common(1)[-1][0]",
    },
    # Un camino tiene al menos la salida: los pasos no bajan de 0.
    "en_cabeza": {"pasos == 0 → pasos <= 0"},
    # Al partir entre 2 sobra 0 o 1.
    "cuantas_caras": {"(pasos + final) % 2 == 1 → (pasos + final) % 2 >= 1"},
    # Se mueve de uno en uno, y se para justo en la meta.
    "llega_a_la_meta": {"hay == meta → hay >= meta"},
    # Todas las caras de un dado salen igual de a menudo, y por encima del 6 no hay ninguna.
    "gana_la_apuesta": {
        "suerte.randrange(1, 7) == 6 → suerte.randrange(1, 7) == 5",
        "suerte.randrange(1, 7) == 6 → suerte.randrange(1, 7) >= 6",
    },
    # Al terminar, todos los paréntesis están cerrados y queda un solo montón.
    "cuantos_atomos": {"return montones[0] → return montones[-1]"},
    # Partir por un número deja un lado que no es una cuenta, y de ahí no sale nada.
    "segun_los_parentesis": {
        "range(1, len(trozos), 2) → range(1, len(trozos), 1)",
        "len(trozos) == 1 → len(trozos) <= 1",
    },
    # Un número más de los que hacen falta.
    "valen_lo_mismo": {"range(equis + 1) → range(equis + 2)"},
    "es_su_derivada": {"range(10) → range(9)", "range(10) → range(11)"},
    # Con seis o siete pasos ya no se mueve. Veinte son de sobra.
    "donde_vale_cero": {"range(20) → range(19)", "range(20) → range(21)"},
    # Los signos quedan en el mismo orden, de menos a más fuerte.
    "con_parentesis": {
        f"fuerza = {SIN_POTENCIA} → fuerza = {SIN_POTENCIA | cambio}"
        for cambio in ({"(": -1}, {")": 2})
    },
    # Un litro más de los que caben es una situación a la que no se llega nunca.
    "jarras": {
        "range(chica + 1) → range(chica + 2)",
        "range(grande + 1) → range(grande + 2)",
    },
    # Comparar una palabra consigo misma no une nada, y ninguna está dos veces.
    "una_letra": {"1 → 0", "distintas == 1 → distintas <= 1"},
    "de_palabra_en_palabra": {"1 → 0", "distintas == 1 → distintas <= 1"},
    # Probar con un 0 no sirve: el hueco ya lo es. Y lo último, no mirar una casilla del cuadro, no
    # cambia ninguno de los miles de tableros con una sola solución que se han probado al azar.
    "sudoku": {
        "range(1, 5) → range(0, 5)",
        "tablero[f][c] == 0 → tablero[f][c] <= 0",
        "tablero[f // 2 * 2 + i // 2][c // 2 * 2 + i % 2] == numero → "
        "tablero[f // 2 * 2 + i // 3][c // 2 * 2 + i % 2] == numero",
    },
    # Todas las filas miden lo mismo, y al llegar a la última letra se para.
    "esta_en_la_sopa": {
        "len(sopa[0]) → len(sopa[-1])",
        "len(pisadas) == len(palabra) → len(pisadas) >= len(palabra)",
    },
    # Con dos equipos no hay más restos que 0 y 1.
    "dos_equipos": {"lejos[nombre] % 2 == 1 → lejos[nombre] % 2 >= 1"},
    # Todas las filas miden lo mismo.
    "cuando_arde": {"len(bosque[0]) → len(bosque[-1])"},
    # No acaba nunca, y el 1 no es primo.
    "los_primeros_primos": {
        "numero = 2 → numero = 1",
        "numero > 0 → numero >= 0",
        "numero > 0 → numero > -1",
        "numero > 0 → numero > 1",
    },
    # Sumar de dos en dos, o empezar todos en otro número, no cambia quién tiene más.
    "te_presento": {
        "comunes[otro] = comunes.get(otro, 0) + 1 → comunes[otro] = comunes.get(otro, 0) + 2",
        "comunes.get(otro, 0) → comunes.get(otro, 1)",
        "comunes.get(otro, 0) → comunes.get(otro, -1)",
    },
    # Solo se cogen billetes que no se pasan: nunca se baja de cero.
    "pagar_justo": {"total == 0 → total <= 0"},
    # Se escribe un signo en cada llamada: no se puede pasar de largo.
    "abrir_y_cerrar": {"len(escrito) == 2 * parejas → len(escrito) >= 2 * parejas"},
    # Meter otra vez el primero no cambia el árbol: ya está, y no se guarda dos veces.
    "precios_entre": {"1 → 0"},
    # El trabajo que se busca sale siempre: el bucle no llega a dar una vuelta de más.
    "cuando_se_imprime": {"impresos < len(urgencias) → impresos <= len(urgencias)"},
    # Nunca hay abiertas más de las que caben.
    "recientes": {"len(abiertas) == caben → len(abiertas) >= caben"},
    # De dos iguales se ve lo mismo. Y se mira en cada paso: no da tiempo a quedarse más atrás.
    "el_mas_alto": {
        "alturas[posibles[-1]] <= altura → alturas[posibles[-1]] < altura",
        "posibles[0] <= i - caben → posibles[0] == i - caben",
    },
    # El que es igual al de en medio puede ir a cualquiera de los dos lados.
    "el_de_en_medio": {"numero <= -abajo.datos[0] → numero < -abajo.datos[0]"},
    # Que entre alguien de más no cambia quién fue el primero en coincidir.
    "primer_choque": {"azar(semilla, dias + 1) → azar(semilla, dias + 2)"},
    # Dos valores iguales no se distinguen: da igual cuál se engancha antes.
    "juntar_cadenas": {"una.valor <= otra.valor → una.valor < otra.valor"},
    # Se cuenta también desde el segundo día, y sale menos. O el primero se cuenta en el bucle.
    "mejor_racha": {"dia - 1 not in dias → dia - 2 not in dias", "racha = 1 → racha = 0"},
    # Se quita una antes de poner otra: nunca hay más de las que se piden.
    "las_ultimas": {"len(cola) == cuantas → len(cola) >= cuantas"},
    # Nadie llega antes del minuto 0: lo que queda libre antes, da igual desde cuándo.
    "esperas": {"libres.poner(0) → libres.poner(-1)"},
    # Entre los dos extremos están todas las buenas, y sobra alguna.
    "la_mas_corta": {
        "range(-b, b + litros // a + 1) → range(-b, b + litros // a + 0)",
        "range(-b, b + litros // a + 1) → range(-b, b + litros // a + 2)",
    },
    # Se avanza de uno en uno: no se puede pasar de largo.
    "primo_de_cifras": {
        "numero == 10 * primero → numero >= 10 * primero",
    },
    # Nunca hay más agua de la que cabe ni menos que nada, y de vueltas se pone de sobra.
    "pasos_con_jarras": {
        "en_b == b → en_b >= b",
        "en_a == 0 → en_a <= 0",
        "range(2 * (a + b)) → range(3 * (a + b))",
    },
    # Multiplicar el 0 da 0: la A no cambia. Y el 0 no se puede deshacer nunca.
    "descifrar_multiplicado": {"'A' <= letra <= 'Z' → 'A' < letra <= 'Z'"},
    "cuantos_se_deshacen": {"range(1, m) → range(0, m)"},
    # El 2 y su pareja mienten muy pocas veces, y con números que tienen cientos de mentirosos.
    # Los códigos del 0 al 255 llegan a la «ÿ», y dos números siempre comparten el 1.
    "leer_letras": {"range(256) → range(255)", "range(256) → range(257)"},
    "abrir_con_otra": {"p == 1 → p <= 1"},
    # Un doble es par: nunca es 9.
    "tarjeta_valida": {
        "lugar % 2 == 1 → lugar % 2 >= 1",
        "vale > 9 → vale > 8",
        "vale > 9 → vale >= 9",
    },
    # Empezar uno antes solo da una vuelta más.
    "mensaje_repetido": {"mensaje = 0 → mensaje = -1"},
    "dos_primos": {"p = 2 → p = 1"},
    "mentirosos": {"range(2, n - 1) → range(2, n - 2)", "range(2, n - 1) → range(3, n - 1)"},
    # El 1 da siempre 1, el 4 no engaña a nadie, y un resto que se puede deshacer nunca es 0.
    "enganosos": {
        "mcd(a, n) == 1 → mcd(a, n) <= 1",
        "pow(a, n - 1, n) == 1 → pow(a, n - 1, n) <= 1",
        "range(2, n) → range(1, n)",
        "range(2, n) → range(3, n)",
        "range(4, hasta + 1) → range(3, hasta + 1)",
        "range(4, hasta + 1) → range(5, hasta + 1)",
    },
    # Se restan dos pasos: da igual desde dónde se cuente.
    "largo_del_ciclo": {"pasos = 0 → pasos = 1", "pasos = 0 → pasos = -1"},
    # La primera carta solo se puede cambiar por ella misma.
    "barajar": {"range(len(cartas) - 1, 0, -1) → range(len(cartas) - 1, -1, -1)"},
    # El 3 es primo, y la prueba dice lo mismo que saltárselo.
    "no_es_primo_seguro": {"n > 2 → n > 3"},
    # 0 céntimos se pagan siempre, sin poner ningún sello.
    "no_se_paga": {"range(1, a * b) → range(0, a * b)"},
    # Da igual desde qué punto se mire.
    "en_linea": {
        "primero = puntos[0] → primero = puntos[1]",
        "primero = puntos[0] → primero = puntos[-1]",
    },
    # El de abajo de una fracción es 1 o más.
    "vuelve_con_enteros": {"x.denominator == 1 → x.denominator <= 1"},
    # Todas las columnas suman lo mismo.
    "reparto_final": {
        "sum((fila[0] for fila in a)) → sum((fila[1] for fila in a))",
        "sum((fila[0] for fila in a)) → sum((fila[-1] for fila in a))",
    },
    # Para ver la diferencia haría falta una tabla de más de cien filas.
    "cuantas_para_volver": {
        "range(1, 101) → range(1, 100)",
        "range(1, 101) → range(1, 102)",
    },
    "final_de_fibonacci": {"n % 2 == 1 → n % 2 >= 1"},
    # La última pareja acaba donde acaba la lista, y de las demás solo se cogen dos.
    "descifrar": {"pareja = numeros[i:i + 2] → pareja = numeros[i:i + 3]"},
    # Todas las filas miden lo mismo.
    "sabiendo": {"len(a[0]) → len(a[-1])"},
    "tickets_que_faltan": {"len(tickets[0]) → len(tickets[-1])"},
    # Con uno más, el rango no puede bajar.
    "los_que_sobran": {
        "escalonar(utiles + [ticket])[1] == len(utiles)"
        " → escalonar(utiles + [ticket])[1] <= len(utiles)"
    },
    # Recorrer los lados al revés le da la vuelta a los tres signos.
    "esta_dentro": {
        "a, b = (triangulo[i - 1], triangulo[i]) → a, b = (triangulo[i - 2], triangulo[i])"
    },
    # Solo puede dar 1 o −1.
    "se_puede_ordenar": {"determinante_rapido(tabla) == 1 → determinante_rapido(tabla) >= 1"},
    # No hay coeficientes negativos, ni exponentes, ni letras que vayan antes que nada.
    "como_se_escribe": {
        "exp == 0 → exp <= 0",
        "exp == 1 → exp <= 1",
        "c != 0 → c > 0",
    },
    # Ahí ya se sabe que son distintos, no hay números negativos, y 0/2 es 0/1.
    "Equipo": {
        "self.puntos > otro.puntos → self.puntos >= otro.puntos",
        "self.goles > otro.goles → self.goles >= otro.goles",
    },
    "sudoku_sin_fallos": {"n != 0 → n > 0"},
    "suma_exacta": {"Fraccion(0, 1) → Fraccion(0, 2)"},
    # Lo que sobra al dividir nunca baja de 0, y ningún conjunto cabe dentro del vacío.
    "es_reparto": {
        "grupo == set() → grupo <= set()",
        "vistos & grupo != set() → vistos & grupo > set()",
    },
    # Empezando en 0, la primera vuelta cuenta el propio día, que siempre está.
    "racha_mas_larga": {"largo = 1 → largo = 0"},
    # La casilla de delante siempre tiene una cifra sola: no hay nada que llevar.
    "multiplicar_llevando": {
        "cifras[0] == 0 → cifras[0] <= 0",
        "range(len(cifras) - 1, 0, -1) → range(len(cifras) - 1, -1, -1)",
    },
    # Contar mal los pasos de los impares no cambia cuál es la cuenta más larga.
    "la_mas_larga": {
        "n == 1 → n <= 1",
        "range(2, hasta + 1) → range(1, hasta + 1)",
        "return 0 → return -1",
        "return 0 → return 1",
        "vistos[n] = 1 + pasos(3 * n + 1, vistos) → vistos[n] = 0 + pasos(3 * n + 1, vistos)",
        "vistos[n] = 1 + pasos(3 * n + 1, vistos) → vistos[n] = 2 + pasos(3 * n + 1, vistos)",
        "vistos[n] = 1 + pasos(n // 2, vistos) → vistos[n] = 2 + pasos(n // 2, vistos)",
    },
    # El tope puede ser mayor que el grupo.
    "sin_nadie_solo": {
        "particiones(gente - 1, gente - 1, {}) → particiones(gente - 1, gente - 0, {})"
    },
    # Con menos gente de la que cabe también se acaba en nada, por un camino más largo.
    "que_mesas": {
        "gente < 0 → gente < -1",
        "gente < 0 → gente < 1",
        "gente < 0 → gente <= 0",
        "mayor == 0 → mayor <= 0",
    },
    # Desde fuera de la ciudad no se vuelve a entrar.
    "caminos": {
        "columna < 0 → columna < -1",
        "columna == 0 → columna <= 0",
        "fila < 0 → fila < -1",
        "fila == 0 → fila <= 0",
    },
    # Un mosaico de 0 baldosas no ayuda, y uno que no cabe no se usa.
    "cuadrados": {
        "range(1, raiz(baldosas) + 1) → range(0, raiz(baldosas) + 1)",
        "range(1, raiz(baldosas) + 1) → range(1, raiz(baldosas) + 2)",
    },
    # Solo importa qué casilla tiene menos, y con un empate da igual con cuál quedarse.
    "cuales": {
        "minimo = [0] + [math.inf] * total → minimo = [-1] + [math.inf] * total",
        "minimo = [0] + [math.inf] * total → minimo = [1] + [math.inf] * total",
        "minimo[cantidad - valor] + 1 < minimo[cantidad]"
        " → minimo[cantidad - valor] + 0 < minimo[cantidad]",
        "minimo[cantidad - valor] + 1 < minimo[cantidad]"
        " → minimo[cantidad - valor] + 1 <= minimo[cantidad]",
        "minimo[cantidad] = minimo[cantidad - valor] + 1"
        " → minimo[cantidad] = minimo[cantidad - valor] + 2",
        "minimo[total] == math.inf → minimo[total] >= math.inf",
        "range(1, total + 1) → range(0, total + 1)",
        "ultima = [None] * (total + 1) → ultima = [None] * (total + 2)",
    },
    # La mayor primero nunca usa menos monedas. Y nunca falla por primera vez tan lejos.
    "donde_falla": {
        "mayor_primero(total, valores) != monedas(total, valores)"
        " → mayor_primero(total, valores) > monedas(total, valores)",
        "range(1, 2 * max(valores) + 1) → range(0, 2 * max(valores) + 1)",
        "range(1, 2 * max(valores) + 1) → range(1, 2 * max(valores) + 0)",
        "range(1, 2 * max(valores) + 1) → range(1, 2 * max(valores) + 2)",
        "range(1, 2 * max(valores) + 1) → range(1, 3 * max(valores) + 1)",
        "range(1, 2 * max(valores) + 1) → range(2, 2 * max(valores) + 1)",
    },
    # Una vuelta de más apunta en la casilla de antes una paga que nunca sale a cuenta.
    "una_de_cada": {"range(total, valor - 1, -1) → range(total, valor - 2, -1)"},
    # Contar de dos en dos, o empezar todas en lo mismo, no cambia cuál es la mayor.
    "la_mas_usada": {
        "cuantas[palabra] += 1 → cuantas[palabra] += 2",
        "cuantas[palabra] = 0 → cuantas[palabra] = -1",
        "cuantas[palabra] = 0 → cuantas[palabra] = 1",
    },
    # La primera mira a la última de su fila, que todavía es un 0.
    "paso_mas_barato": {
        "i == 0 → i <= 0",
        "i == 0 → i == -1",
        "j == 0 → j <= 0",
        "j == 0 → j == -1",
        "len(cuesta[0]) → len(cuesta[-1])",
        "mejor = [[0] * len(cuesta[0]) for _ in cuesta]"
        " → mejor = [[-1] * len(cuesta[0]) for _ in cuesta]",
        "mejor = [[0] * len(cuesta[0]) for _ in cuesta]"
        " → mejor = [[1] * len(cuesta[0]) for _ in cuesta]",
    },
    "mejor_carga_grande": {"i == len(pesos) → i >= len(pesos)"},
    # La última casilla es la de hoy o una que todavía vale 0.
    "abonos": {
        "dias == [] → dias <= []",
        "max(0, dia - 30) → max(-1, dia - 30)",
        "max(0, dia - 7) → max(-1, dia - 7)",
        "range(1, dias[-1] + 1) → range(0, dias[-1] + 1)",
    },
    # Con datos que valen, no se baja nunca de 0.
    "saludos": {"personas == 0 → personas <= 0"},
    "pliegues": {"veces == 0 → veces <= 0"},
    "partidos": {"equipos == [] → equipos <= []"},
    "hanoi_de_al_lado": {"n == 0 → n <= 0"},
    "cantidades": {"todas.count(suma) == 0 → todas.count(suma) <= 0"},
    "claves_posibles": {
        "claves.count(numero) == 0 → claves.count(numero) <= 0",
    },
    "veces_que_se_mueve": {"disco == n → disco >= n"},
    # Una torre vacía no es menor que otra, dos discos no miden lo mismo y ninguna pasa de la llena.
    "es_valida": {
        "torres[sale] == [] → torres[sale] <= []",
        "torres[llega] != [] → torres[llega] > []",
        "torres[llega][-1] < torres[sale][-1] → torres[llega][-1] <= torres[sale][-1]",
        "torres[2] == list(range(n, 0, -1)) → torres[2] >= list(range(n, 0, -1))",
    },
    # Con un empate, los dos caminos son igual de cortos. Y pasar otra vez por casa no acorta.
    "ruta_mas_corta": {
        "largo < mejor → largo <= mejor",
        "range(1, len(distancias)) → range(0, len(distancias))",
    },
    "con_que_pagar": {"len(elegidas) < len(mejor) → len(elegidas) <= len(mejor)"},
    # Todas las filas miden lo mismo, y nunca hay más tickets que cosas.
    "hay_precios": {"len(a[0]) → len(a[-1])", "len(a) == len(a[0]) → len(a) >= len(a[0])"},
    # Si las filas y dos columnas suman 15, la tercera también.
    "todo_suma_15": {
        "range(3) → range(2)",
        "filas = [c[0:3], c[3:6], c[6:9]] → filas = [c[0:3], c[3:6], c[6:10]]",
    },
    # Una prenda no va antes que ella misma.
    "maneras_de_vestirse": {
        "orden.index(primera) > orden.index(segunda) → orden.index(primera) >= orden.index(segunda)"
    },
    "mejor_carga": {"gana = 0 → gana = -1"},  # no llevar nada ya da 0
    # Con un empate, los dos repartos cuestan lo mismo. Y con una sola casilla, todas son esa.
    "mas_barato_posible": {
        "cuesta < mejor → cuesta <= mejor",
        "len(a) == 1 → len(a) <= 1",
        "return a[0][0] → return a[0][-1]",
        "return a[0][0] → return a[-1][0]",
    },
    # Si no avanza en las dos, la que falta avanza en la vuelta siguiente.
    "en_las_dos": {
        "i += 1 → i += 0",
        "j += 1 → j += 0",
        "una[i] < otra[j] → una[i] <= otra[j]",
    },
    # Herón llega igual desde cualquier primer intento.
    "dispersion": {"heron(total / len(notas), 1) → heron(total / len(notas), 2)"},
    "cuantas_se_repiten": {"num == 0 → num <= 0"},
    # Con decimales, justo igual no pasa.
    "cuadra": {"abs(sum(precios) - total) < 0.005 → abs(sum(precios) - total) <= 0.005"},
    "cabe": {"tablero < diagonal → tablero <= diagonal"},
    "arista": {
        "abs(lado * lado * lado - x) > 1e-10 * x → abs(lado * lado * lado - x) >= 1e-10 * x"
    },
    # A Newton le sobran vueltas, o no llega con ninguna.
    "cero_exacto": {
        "range(50) → range(49)",
        "range(50) → range(51)",
        "abs(valor) < 1e-10 → abs(valor) <= 1e-10",
    },
    "inverso": {"abs(1 - a * x) > 1e-12 → abs(1 - a * x) >= 1e-12"},
    # El primero se compara consigo mismo.
    "mas_empinado": {"range(1, n + 1) → range(0, n + 1)"},
    "area_del_lago": {"i % 2 == 1 → i % 2 >= 1"},
    # La bisección llega al mismo sitio desde cualquier tramo que lo tenga dentro.
    **{
        funcion: {f"biseccion({f}, {tramo}) → biseccion({f}, {otro})" for otro in otros}
        for funcion, f, tramo, otros in [
            (
                "anos_para_doblar",
                "lambda t: (1 + interes / 100) ** t - 2",
                "0, 100",
                ["-1, 100", "1, 100", "0, 99", "0, 101"],
            ),
            (
                "por_donde_entra",
                "lambda x: derivada(tiempo, x)",
                "0, lado",
                ["-1, lado", "1, lado"],
            ),
            (
                "cuota",
                "falta",
                "0, 2 * prestamo",
                ["-1, 2 * prestamo", "1, 2 * prestamo", "0, 3 * prestamo"],
            ),
        ]
    },
    # Siempre juega alguien, y siempre hay al menos una tienda.
    "rondas": {"personas <= 1 → personas == 1"},
    "juntar_todas": {
        "len(listas) == 1 → len(listas) <= 1",
        "return listas[0] → return listas[-1]",
    },
    # Un resto nunca es negativo.
    "mcd_torpe": {"a % baldosa + b % baldosa != 0 → a % baldosa + b % baldosa > 0"},
    "filas_guardadas": {"a % 2 == 1 → a % 2 >= 1"},
    "productos": {"exp % 2 == 1 → exp % 2 >= 1"},
    "ultima_cifra": {"exp % 2 == 1 → exp % 2 >= 1"},
    # False es lo mismo que 0, y no hay nada menor.
    "siguiente_primo": {"es_primo(n) == False → es_primo(n) <= False"},
    "saltos_completos": {"mcd(casillas, salto) == 1 → mcd(casillas, salto) <= 1"},
    # Ni el 1 ni el 0 son primos: probarlos no cambia nada.
    "goldbach": {"p <= n → p < n", "p = 2 → p = 1"},
    "primo_numero": {"n = 1 → n = 0"},
    # El cuadrado de la raíz entera nunca se pasa.
    "es_cuadrado": {"lado * lado == n → lado * lado >= n"},
    "diagonal": {"lado * lado == suma → lado * lado >= suma"},
    # Empezar con un hueco un poco más grande solo cuesta alguna vuelta más.
    "filas_de_latas": {"bajo = 0 → bajo = -1", "alto = latas + 1 → alto = latas + 2"},
    "se_acaba": {"n == 1 → n <= 1"},
    # Al dividir 1 entre 5 queda 0: no suma nada.
    "ceros_finales": {"n > 0 → n > 1"},
    # La persona que viene después de la taquilla no la toca.
    "queda_abierta": {
        "range(1, taquilla + 1) → range(1, taquilla + 2)",
        "cambios % 2 == 1 → cambios % 2 >= 1",
    },
    # Entre dos primos siempre hay al menos 1.
    "mayor_hueco": {
        "p - anterior > mayor → p - anterior >= mayor",
        "anterior = 2 → anterior = 1",
        "anterior = 2 → anterior = 3",
        "mayor = 0 → mayor = 1",
        "mayor = 0 → mayor = -1",
    },
    "record": {"total > mayor → total >= mayor"},
    # Una casilla de más.
    "dias_sin_camion": {"pasa = [False] * (dias + 1) → pasa = [False] * (dias + 2)"},
    # Si quedara un 2, ya se habría sacado.
    "cifras_que_dan": {"n > 1 → n > 2"},
    # El 1 tiene un divisor, y empezar antes o después de él no cambia nada.
    "el_mas_repartible": {
        "cuantos = 1 → cuantos = 0",
        "range(1, n + 1) → range(2, n + 1)",
        "range(1, n + 1) → range(0, n + 1)",
    },
    # Los múltiplos de un número tachado ya los tachó otro antes.
    "quien_tacha": {
        "quien[p] == 0 → quien[p] <= 0",
        "quien[p] == 0 → quien[p] >= 0",
        "quien[multiplo] == 0 → quien[multiplo] <= 0",
        "range(2, n + 1) → range(2, n + 0)",
    },
    # Una fila de más, que no se mira.
    "caminos_a_la_plaza": {"pascal(calles + 1) → pascal(calles + 2)"},
    "impares_en": {"pascal(n + 1) → pascal(n + 2)"},
    # Una casilla de más. Y todas las filas de un plano miden lo mismo.
    "caminos_con_obras": {
        "arriba = [0] * (ancho + 1) → arriba = [0] * (ancho + 2)",
        "fila = [0] * (ancho + 1) → fila = [0] * (ancho + 2)",
        "len(plano[0]) → len(plano[-1])",
        "calle[j] == 0 → calle[j] <= 0",
    },
    # Ningún dado saca menos de 1.
    "sumas_de_dados": {
        "nueva = [0] * (total + 1) → nueva = [0] * (total + 2)",
        "range(1, total + 1) → range(0, total + 1)",
    },
    # Un resto nunca es negativo. Y a la suma le da igual que sobren pesos.
    "codigo_valido": {
        "pesos = [1, 3] * 6 + [1] → pesos = [1, 3] * 7 + [1]",
    },
    # Todas las filas suman lo mismo que todas las columnas: si unas se pasan, las otras fallan.
    "es_magico": {
        "sum(fila) != suma → sum(fila) < suma",
        "sum(fila) != suma → sum(fila) > suma",
        "sum(columna) != suma → sum(columna) < suma",
        "sum(columna) != suma → sum(columna) > suma",
    },
    # De una tabla de una sola fila, la primera también es la última.
    "ingredientes": {
        "return producto([pedido], recetas)[0] → return producto([pedido], recetas)[-1]"
    },
    "menos_productos": {"derecha < izquierda → derecha <= izquierda"},
    # El borde es de ceros: da igual que sobre alguno. Y no hay casilla que valga más de 1.
    "buscaminas": {
        "len(minas[0]) → len(minas[-1])",
        "rodeado = [[0] * (ancho + 2)] → rodeado = [[0] * (ancho + 1)]",
        "rodeado = [[0] * (ancho + 2)] → rodeado = [[0] * (ancho + 3)]",
        "rodeado.append([0] * (ancho + 2)) → rodeado.append([0] * (ancho + 3))",
        "rodeado[i][j] == 1 → rodeado[i][j] >= 1",
    },
    "difuminar": {"len(foto[0]) → len(foto[1])", "len(foto[0]) → len(foto[-1])"},
    # Una casilla de más, y un empate da igual. Al final solo queda un número.
    "mejor_bajada": {
        "mejor = [0] * (len(puertas) + 1) → mejor = [0] * (len(puertas) + 2)",
        "mejor[k] > mejor[k + 1] → mejor[k] >= mejor[k + 1]",
        "return mejor[0] → return mejor[-1]",
    },
    # El día 0 pondría un 0 donde ya hay un 0.
    "calendario": {"range(1, dias + 1) → range(0, dias + 1)"},
    # Todas las alturas son mayores que 0: vale cualquier borde más bajo, y un borde no es cumbre.
    "cumbres": {
        "la_tapan == 1 → la_tapan <= 1",
        "len(mapa[0]) → len(mapa[-1])",
        "range(1, ancho + 1) → range(0, ancho + 1)",
        "range(1, len(mapa) + 1) → range(0, len(mapa) + 1)",
        "rodeado = [[0] * (ancho + 2)] → rodeado = [[-1] * (ancho + 2)]",
        "rodeado = [[0] * (ancho + 2)] → rodeado = [[0] * (ancho + 3)]",
        "rodeado.append([0] * (ancho + 2)) → rodeado.append([-1] * (ancho + 2))",
        "rodeado.append([0] * (ancho + 2)) → rodeado.append([0] * (ancho + 3))",
        "rodeado.append([0] + fila + [0]) → rodeado.append([-1] + fila + [0])",
        "rodeado.append([0] + fila + [0]) → rodeado.append([0] + fila + [-1])",
    },
    # Ningún edificio mide menos de 0, y en la carrera no hay empates.
    "con_vistas": {"mayor = 0 → mayor = -1"},
    "segundo": {"x > plata → x >= plata", "plata > oro → plata >= oro"},
    # Contar de dos en dos, o empezar todas en lo mismo, no cambia cuál es la mayor.
    "mas_repetida": {
        "veces[nota] += 1 → veces[nota] += 2",
        "veces = [0] * 11 → veces = [0] * 12",
        "veces = [0] * 11 → veces = [1] * 11",
        "veces = [0] * 11 → veces = [-1] * 11",
    },
    # Nada va antes que la primera página. Lo otro acierta, pero mira de uno en uno.
    "pagina": {
        "desde = 0 → desde = 1",
        "medio = (desde + hasta) // 2 → medio = (desde + hasta) // 1",
    },
    # No hay repetidos ni tramos llanos.
    "donde_empieza": {"lista[medio] > lista[hasta] → lista[medio] >= lista[hasta]"},
    "cima": {"alturas[medio] < alturas[medio + 1] → alturas[medio] <= alturas[medio + 1]"},
    # El primero, él solo, no tiene con quién compararse.
    "por_largo": {"range(1, len(lista)) → range(0, len(lista))"},
    "desorden": {"range(1, len(lista)) → range(0, len(lista))"},
    "mas_parecidos": {"range(2, len(orden)) → range(1, len(orden))"},
    # Una casilla de más. Y nadie da menos de 0 pasos.
    "ocupacion": {"cambios = [0] * (noches + 1) → cambios = [0] * (noches + 2)"},
    "mejores_dias": {"mejor = 0 → mejor = -1"},
    # Solo hay unos y ceros.
    "racha": {"dia == 1 → dia >= 1"},
    # Si empatan, da igual con cuál quedarse. Y la ventaja no baja de 0.
    "mejor_venta": {"precio < barato → precio <= barato"},
    "con_mayoria": {"ventaja == 0 → ventaja <= 0"},
    # El bucle no pasa de la raíz: el pequeño nunca es mayor que su pareja.
    # Si hay dos iguales, son la misma fracción. Y en la primera vuelta se compara consigo misma.
    "la_mayor_de": {
        "f.num * mejor.den > mejor.num * f.den → f.num * mejor.den >= mejor.num * f.den",
        "mejor = fracciones[0] → mejor = fracciones[-1]",
    },
    "suma_de_divisores": {"d != n // d → d < n // d"},
}

PARECIDAS = {
    ast.Lt: (ast.LtE, ast.Gt),
    ast.LtE: (ast.Lt, ast.Eq),
    ast.Gt: (ast.GtE, ast.Lt),
    ast.GtE: (ast.Gt, ast.Eq),
    ast.Eq: (ast.LtE, ast.GtE),
    ast.NotEq: (ast.Gt, ast.Lt),
}


def con_un_texto(nodo):
    """`letra == "a"`: nadie escribe `<=` por error cuando pregunta si dos textos son iguales."""
    return isinstance(nodo.ops[0], (ast.Eq, ast.NotEq)) and any(
        isinstance(lado, ast.Constant) and type(lado.value) is str
        for lado in (nodo.left, *nodo.comparators)
    )


def estropear(nodo):
    """Los cambios que admite un trozo del código. Cada uno lo deja modificado."""
    if isinstance(nodo, ast.BoolOp):
        for i in range(len(nodo.values)):
            yield lambda x, i=i: x.values.pop(i)
    if isinstance(nodo, ast.Compare) and not con_un_texto(nodo):
        for otra in PARECIDAS.get(type(nodo.ops[0]), ()):
            yield lambda x, otra=otra: x.ops.__setitem__(0, otra())
    if isinstance(nodo, ast.Constant) and type(nodo.value) is int:
        for otro in (nodo.value + 1, nodo.value - 1):
            yield lambda x, otro=otro: setattr(x, "value", otro)


def variantes(solucion):
    """Cada versión estropeada de la solución, con el nombre de lo que cambia."""
    arbol = ast.parse(solucion)
    for k, nodo in enumerate(ast.walk(arbol)):
        for cambio in estropear(nodo):
            otro = deepcopy(arbol)
            nodos = list(ast.walk(otro))
            cambio(nodos[k])
            yield nombrar(arbol, otro, k), ast.unparse(otro)


def nombrar(antes, despues, k):
    """El trozo más pequeño que se entiende solo: una comparación, una llamada o una línea."""
    enteros = (ast.Compare, ast.Call, ast.Assign, ast.AugAssign, ast.Return)
    viejos, nuevos = list(ast.walk(antes)), list(ast.walk(despues))
    if isinstance(viejos[k], ast.BoolOp):
        return f"{ast.unparse(viejos[k])} → {ast.unparse(nuevos[k])}"
    rodean = [
        i
        for i, nodo in enumerate(viejos)
        if isinstance(nodo, enteros) and any(hijo is viejos[k] for hijo in ast.walk(nodo))
    ]
    cual = rodean[-1] if rodean else k
    return f"{ast.unparse(viejos[cual])} → {ast.unparse(nuevos[cual])}"


def se_acepta(codigo, casos, tope=0.3):
    ambiente = dict(vars(algoritmos))
    # Cuenta lo que trabaja este programa, y no el reloj: con el ordenador ocupado da lo mismo.
    signal.signal(signal.SIGVTALRM, demasiado)
    signal.setitimer(signal.ITIMER_VIRTUAL, tope)
    try:
        exec(codigo, ambiente)
        return all(motor.coincide(eval(caso, ambiente), esperado) for caso, esperado in casos)
    except Exception:
        return False
    finally:
        signal.setitimer(signal.ITIMER_VIRTUAL, 0)


def demasiado(*_):
    raise TimeoutError


def separar(casos):
    return [caso.rsplit(" = ", 1) for caso in casos.split("; ")]


def compara_un_resto(que):
    """Si solo cambia `x % n == 0` por `x % n <= 0`: un resto nunca es negativo, y da lo mismo.

    Y lo que mide algo, `len(x)`, tampoco.
    """
    try:
        antes, despues = (ast.parse(lado, mode="eval").body for lado in que.split(" → "))
    except SyntaxError:
        return False
    if not (isinstance(antes, ast.Compare) and isinstance(despues, ast.Compare)):
        return False
    es_resto = isinstance(antes.left, ast.BinOp) and isinstance(antes.left.op, ast.Mod)
    es_resto = es_resto or ast.unparse(antes.left).startswith("len(")
    cambios = {(ast.Eq, ast.LtE), (ast.NotEq, ast.Gt)}
    mismo = ast.unparse(antes.left) == ast.unparse(despues.left)
    con_cero = ast.unparse(antes.comparators[0]) == ast.unparse(despues.comparators[0]) == "0"
    return es_resto and mismo and con_cero and (type(antes.ops[0]), type(despues.ops[0])) in cambios


def a_medias(solucion, escritos):
    casos = separar(escritos)
    # Hay soluciones que tardan casi el tope, y un procesador lento no llegaba.
    antes = time.process_time()
    assert se_acepta(solucion, casos, 10)
    tope = max(0.3, 5 * (time.process_time() - antes))
    return {
        que
        for que, codigo in variantes(solucion)
        if not compara_un_resto(que) and se_acepta(codigo, casos, tope)
    }


@pytest.mark.parametrize("ruta", RUTAS, ids=lambda ruta: ruta.stem)
def test_el_reto_no_acepta_soluciones_a_medias(ruta):
    bloques = Ficha(ruta).bloques
    aceptadas = a_medias(bloques["solucion"], campos(bloques["cambiar"])["casos"])
    assert aceptadas == IGUALES.get(re.sub(r"^\d+-", "", ruta.stem), set())


def test_el_primer_caso_de_cada_reto_llama_a_su_funcion():
    # De ahí saca la web a quién se llama con los datos de un caso propio.
    cambiar = [Ficha(ruta).bloques for ruta in RUTAS]
    retos = [(bloques["solucion"], campos(bloques["cambiar"])["casos"]) for bloques in cambiar]
    for codigo, casos in [*retos, *((p.inicio, p.casos) for p in PROBLEMAS)]:
        escritas = re.findall(r"^(?:def|class) (\w+)", codigo, re.M)
        primero = casos.split(" = ")[0]
        assert any(re.search(rf"\b{una}\b", primero) for una in escritas), casos


@pytest.mark.parametrize("problema", PROBLEMAS, ids=lambda problema: problema.funcion)
def test_un_problema_no_viene_resuelto_ni_acepta_soluciones_a_medias(problema):
    # Un ordenador rápido puede acabar lo que la web detiene por contar demasiadas líneas.
    if se_acepta(problema.inicio, separar(problema.casos)):
        assert not all(caso["bien"] for caso in motor.pedir_casos(problema.inicio, problema.casos))
    aceptadas = a_medias(problema.solucion, problema.casos)
    assert aceptadas == IGUALES_PROBLEMAS.get(problema.funcion, set())
