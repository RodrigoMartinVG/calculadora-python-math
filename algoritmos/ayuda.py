"""Lo que responde help() sobre cada algoritmo.

Primero, qué hace. Después, ejemplos, que las pruebas ejecutan. Al final, para qué sirve y de qué
no fiarse. Va aparte para que el código de cada algoritmo se lea igual que en su ficha.
"""

AYUDA = {
    "mcd": """El número más grande que divide a los dos: el máximo común divisor.

    >>> mcd(48, 18)
    6

    Para simplificar fracciones o repartir en partes iguales.
    Solo con enteros. Si alguno es negativo, puede salir con el signo cambiado.""",
    "multiplicar": """El producto de dos números, sin usar tablas: con mitades, dobles y sumas.

    >>> multiplicar(13, 24)
    312

    Para ver cómo se multiplica con sumas. Para calcular, usa a * b.
    El primero tiene que ser un entero que no sea negativo.""",
    "potencia": """La base multiplicada por sí misma, exp veces.

    >>> potencia(3, 13)
    1594323

    Para ver cómo se llega con pocas multiplicaciones. Para calcular, usa base ** exp.
    Con un exponente negativo o con decimales da un resultado falso.""",
    "es_primo": """Dice si un número es primo: si solo lo dividen él y el 1.

    >>> es_primo(97)
    True
    >>> es_primo(91)
    False

    Va probando divisores hasta la raíz. Con primos de más de 15 cifras tarda demasiado.""",
    "raiz": """La raíz cuadrada, sin los decimales.

    >>> raiz(30)
    5

    Es exacta con enteros de cualquier tamaño. Con un negativo da 0, que es falso.""",
    "factorizar": """Los números primos que, multiplicados, dan n.

    >>> factorizar(140)
    [2, 2, 5, 7]

    Solo con enteros positivos. Si n es el producto de dos primos muy grandes, tarda demasiado.""",
    "divisores": """Todos los números que dividen a n, de menor a mayor.

    >>> divisores(12)
    [1, 2, 3, 4, 6, 12]

    Los prueba todos hasta n: con más de 8 cifras se hace largo.""",
    "criba": """Todos los números primos hasta n.

    >>> criba(20)
    [2, 3, 5, 7, 11, 13, 17, 19]

    Una forma muy rápida de tener muchos primos. Guarda una casilla por número: hasta unos
    millones va bien, y hasta mil millones no cabe en la memoria.""",
    "a_base": """El número n escrito en otra base, como un texto.

    >>> a_base(13, 2)
    '1101'
    >>> a_base(255, 16)
    'FF'

    Desde base 2 hasta base 16, y con n mayor que 0. Con 0 da un texto vacío.""",
    "evaluar": """Lo que vale un polinomio en x.

    >>> evaluar([2, 0, 1], 10)
    201

    Eso es 2x² + 1. Los coeficientes van del exponente más alto al más bajo, y los que no están
    se escriben con un 0.""",
    "pascal": """Las primeras filas del triángulo de Pascal, como una lista de listas.

    >>> pascal(4)
    [[1], [1, 1], [1, 2, 1], [1, 3, 3, 1]]

    La casilla [n][k] dice de cuántas formas se eligen k cosas entre n.""",
    "producto_escalar": """Multiplica dos listas casilla a casilla y suma los resultados.

    >>> producto_escalar([3, 2, 5], [4, 10, 1])
    37

    Para precios por cantidades, o para saber si dos flechas son perpendiculares: da 0.
    No comprueba que midan lo mismo: si la segunda es más larga, lo que sobra se ignora.""",
    "transpuesta": """La matriz con las filas puestas como columnas.

    >>> transpuesta([[1, 2, 3], [4, 5, 6]])
    [[1, 4], [2, 5], [3, 6]]

    Todas las filas tienen que medir lo mismo. Si no, falla o pierde números.""",
    "producto": """El producto de dos matrices.

    >>> producto([[2, 1], [1, 3]], [[1, 0], [0, 1]])
    [[2, 1], [1, 3]]

    Las columnas de la primera tienen que ser tantas como las filas de la segunda.
    No lo comprueba: si no encajan, falla o da un resultado falso.""",
    "vecinos": """Cuántas casillas vivas rodean a la de la fila i y la columna j.

    >>> vecinos([[0, 1, 0, 0], [0, 1, 0, 0], [0, 1, 0, 0], [0, 0, 0, 0]], 1, 2)
    3

    Los bordes se unen: lo que sale por un lado entra por el otro.""",
    "vida": """El tablero del Juego de la vida un paso después. 1 es viva y 0, muerta.

    >>> vida([[0, 0, 0, 0], [0, 1, 1, 0], [0, 1, 1, 0], [0, 0, 0, 0]])
    [[0, 0, 0, 0], [0, 1, 1, 0], [0, 1, 1, 0], [0, 0, 0, 0]]

    Los bordes se unen: lo que sale por un lado entra por el otro.""",
    "buscar_maximo": """En qué posición está el número más grande de una lista.

    >>> buscar_maximo([6, 3, 9])
    2

    Da la posición, y no el número. Si hay varios iguales, la primera. Sin nada, None.""",
    "buscar_ordenada": """En qué posición está x en una lista ordenada, o None si no está.

    >>> buscar_ordenada([10, 20, 30, 40], 30)
    2

    Muy rápida: con un millón de números le bastan 20 vueltas.
    Solo sirve si la lista ya está ordenada, y no lo comprueba.""",
    "insercion": """Una lista nueva con lo mismo, ordenado de menor a mayor.

    >>> insercion([5, 2, 4])
    [2, 4, 5]

    Para ver cómo se ordena. Con listas largas usa sorted(lista), que es mucho más rápida.""",
    "acumular": """Lo que llevan sumado los números de una lista, empezando en 0.

    >>> acumular([4, 2, 7])
    [0, 4, 6, 13]

    Con esos totales, la suma de cualquier tramo es una resta.""",
    "mejor_tramo": """La mayor suma que se consigue con números seguidos de una lista.

    >>> mejor_tramo([2, -5, 4, -1, 3])
    6

    Si todos son negativos da 0, que es no elegir ninguno.""",
}
