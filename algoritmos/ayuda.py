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

    Va probando divisores hasta la raíz. Con primos de más de 15 cifras tarda demasiado.
    Solo con enteros: de 2.5 dice que es primo, sin avisar.""",
    "raiz": """La raíz cuadrada, sin los decimales.

    >>> raiz(30)
    5

    Es exacta con enteros de cualquier tamaño. Con un negativo da 0, que es falso.
    Con decimales no sirve: con 0.5 no termina nunca.""",
    "factorizar": """Los números primos que, multiplicados, dan n.

    >>> factorizar(140)
    [2, 2, 5, 7]

    Solo con enteros positivos. Si n es el producto de dos primos muy grandes, tarda demasiado.""",
    "divisores": """Todos los números que dividen a n, de menor a mayor.

    >>> divisores(12)
    [1, 2, 3, 4, 6, 12]

    Los prueba todos hasta n: con más de 8 cifras se hace largo.""",
    "es_perfecto": """Dice si un número es perfecto: si es la suma de sus divisores, sin él.

    >>> es_perfecto(28)
    True
    >>> es_perfecto(12)
    False

    Prueba todos los menores que n: con más de 8 cifras se hace largo. Con 0 dice que sí, y no
    lo es.""",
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
    "sumar": """La suma de dos matrices, casilla a casilla.

    >>> sumar([[1, 2], [3, 4]], [[10, 20], [30, 40]])
    [[11, 22], [33, 44]]

    Las dos tienen que medir lo mismo, y no lo comprueba.
    Para sumar los números de una lista, usa sum.""",
    "traza": """La suma de la diagonal de una matriz: la casilla 0 de la fila 0, la 1 de la 1…

    >>> traza([[2, 1], [1, 3]])
    5

    La matriz tiene que ser cuadrada. Si sobran columnas, las ignora.""",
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
    "buscar": """En qué posición está x en una lista cualquiera, o None si no está.

    >>> buscar([5, 3, 8], 8)
    2

    Mira de una en una hasta encontrarlo. Si hay varios iguales, da el primero.
    Si la lista está ordenada, buscar_ordenada es mucho más rápida.""",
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
    "heron": """La raíz cuadrada con decimales, mejorando un primer intento.

    >>> round(heron(20, 10), 6)
    4.472136

    El segundo dato es el primer intento: cuanto más cerca, menos vueltas. Con el doble de cifras
    buenas en cada una, casi siempre bastan cinco o seis.
    Con un número negativo no termina nunca, y con un primer intento 0 falla.""",
    "cifras_binarias": """Las primeras cifras en binario de una fracción menor que 1.

    >>> cifras_binarias(1, 8, 4)
    '0010'
    >>> cifras_binarias(1, 10, 12)
    '000110011001'

    Para ver por qué 0.1 no se puede guardar exacto. Todo son enteros, así que no hay errores.
    Si la fracción es 1 o más, o negativa, lo que da no son cifras binarias.""",
    "biseccion": """Un número en el que una función vale 0, entre otros dos.

    >>> round(biseccion(lambda x: x**2 - 2, 0, 2), 6)
    1.414214

    Para resolver ecuaciones que no tienen fórmula. La función tiene que cambiar de signo entre los
    dos extremos: si no, da un número falso sin avisar.
    El error es menor que 0.0000000001. Con números de más de seis cifras puede no terminar.""",
    "derivada": """Lo deprisa que cambia una función en un punto.

    >>> round(derivada(lambda x: x**2, 3), 6)
    6.0

    Mira un poco antes y un poco después, a una millonésima. Da unas diez cifras buenas.
    Se puede cambiar cuánto se aparta: derivada(f, 3, h=0.01). Muy cerca sale peor, no mejor.
    En un pico o en un salto da un número que no significa nada.""",
    "newton": """Un número en el que una función vale 0, siguiendo la cuesta de la curva.

    >>> round(newton(lambda x: x**2 - 2, 1), 6)
    1.414214

    El segundo dato es el primer intento. Cerca de la solución, dobla las cifras en cada vuelta.
    Si en 50 vueltas no ha llegado, da None. Si la curva está plana, da un ZeroDivisionError.
    No necesita que cambie de signo, pero no asegura que se llegue. Para eso está biseccion.""",
    "trapecio": """El área que queda debajo de una curva, entre dos puntos, con trapecios.

    >>> trapecio(lambda x: 2 * x, 0, 3, 6)
    9.0

    El último dato es en cuántos trozos se parte. Con el doble, el error es cuatro veces menor.
    Lo que queda por debajo del 0 se resta. Con pocos trozos se puede saltar un pico entero.""",
    "punto_medio": """El área debajo de una curva, con la altura del centro de cada trozo.

    >>> punto_medio(lambda x: 2 * x, 0, 3, 6)
    9.0

    Se equivoca más o menos la mitad que trapecio, y hacia el otro lado. No mira los extremos.""",
    "simpson": """El área debajo de una curva, con arcos en lugar de rectas.

    >>> simpson(lambda x: x**2, 0, 3, 2)
    9.0

    Con el doble de trozos, el error es dieciséis veces menor.
    El número de trozos tiene que ser par. Si es impar, da un número falso sin avisar.""",
    "factorial": """En cuántos órdenes se pueden poner n cosas distintas.

    >>> factorial(4)
    24

    Se llama a sí misma n veces: con unos mil da un RecursionError, y con un negativo también.
    En un programa tuyo usa math.factorial(n).""",
    "hanoi": """Los movimientos para pasar una torre de n discos de un palo a otro.

    >>> hanoi(2, "A", "C", "B")
    ['AB', 'AC', 'BC']

    Los palos son textos: de dónde sale, a dónde llega y cuál queda libre. "AB" es de A a B.
    Con cada disco más hay el doble de movimientos, y uno. Con 20 ya pasan del millón.""",
    "permutaciones": """Todos los órdenes de una lista.

    >>> permutaciones([1, 2, 3])
    [[1, 2, 3], [1, 3, 2], [2, 1, 3], [2, 3, 1], [3, 1, 2], [3, 2, 1]]

    Los hace todos antes de entregarlos: con 10 cosas son más de tres millones.
    itertools.permutations los da de uno en uno, en el mismo orden.""",
    "subconjuntos": """Todas las maneras de elegir cosas de una lista, desde ninguna a todas.

    >>> subconjuntos([1, 2, 5])
    [[], [5], [2], [2, 5], [1], [1, 5], [1, 2], [1, 2, 5]]

    Con cada cosa más hay el doble. Con 20 son más de un millón.
    Si solo hacen falta las de un tamaño, itertools.combinations va directa a ellas.""",
    "determinante": """El determinante de una matriz cuadrada.

    >>> determinante([[2, 1], [1, 3]])
    5

    Si es 0, las ecuaciones con esos números no tienen una solución única. Con enteros es exacto.
    Solo sirve con matrices chicas. Desde 10 filas usa numpy.linalg.det, que redondea.""",
    "mezclar": """Una lista ordenada, con los elementos de otras dos que ya lo están.

    >>> mezclar([2, 5, 8], [1, 6])
    [1, 2, 5, 6, 8]

    Compara solo el primero de cada una. Si no vienen en orden, el resultado tampoco lo está.""",
    "mergesort": """Una lista con lo mismo, ordenado de menor a mayor.

    >>> mergesort([5, 2, 4])
    [2, 4, 5]

    La parte en dos, ordena cada mitad igual y las mezcla. Aguanta listas de miles de elementos.
    Solo con listas: un array de NumPy se pasa antes con .tolist(), o sale vacío. En un programa
    tuyo usa sorted(lista), que parte de la misma idea y es más rápida.""",
    "fibonacci": """De cuántas maneras se llega al peldaño n subiendo de uno en uno o de dos en dos.

    >>> fibonacci(6, {})
    8

    vistos es un diccionario, donde apunta lo que ya sabe. Se le da vacío: {}.
    Desde unos 1000, se queda sin espacio. fibonacci_por_tramos llega más lejos.""",
    "particiones": """De cuántas maneras se reparte un grupo en mesas de `mayor` o menos.

    >>> particiones(5, 5, {})
    7

    Es también de cuántas maneras se escribe n como una suma. vistos se da vacío: {}.
    Para números grandes y sin tope, sympy.partition.""",
    "monedas": """Con cuántas monedas se paga una cantidad, como mínimo.

    >>> monedas(6, [1, 3, 4])
    2

    Hay tantas de cada como hagan falta. Si no se puede pagar, da infinito.
    Solo con enteros: los precios con decimales, en céntimos.""",
    "subsecuencia": """Lo más largo que comparten dos textos en el mismo orden, seguido o no.

    >>> subsecuencia("ABCD", "BXDA")
    'BD'

    Para ver qué ha cambiado entre dos versiones. Si hay varias igual de largas, da una.
    Con textos de mil letras tarda. En un programa tuyo usa difflib.""",
    "distancia": """Cuántas letras hay que quitar, poner o cambiar para pasar de una palabra a otra.

    >>> distancia("cero", "perro")
    2

    Recuerda lo que ya ha calculado. distancia.cache_clear() lo borra.
    Con textos largos se queda sin espacio: aquí, desde unas 500 letras entre los dos.
    Para esos, distancia_con_tabla.""",
    "Fraccion": """Una fracción exacta, siempre simplificada: Fraccion(numerador, denominador).

    >>> Fraccion(1, 3) + Fraccion(1, 6)
    1/2
    >>> Fraccion(2, 4) == Fraccion(1, 2)
    True

    Sabe sumar, multiplicar y comparar. Por dentro lleva .num y .den.
    Solo con enteros. Para calcular, Fraction, de fractions, que además resta y divide.""",
    "Polinomio": """Un polinomio: la lista de sus coeficientes, empezando por el de mayor grado.

    >>> Polinomio([1, 2]) * Polinomio([1, 3])
    Polinomio([1, 5, 6])
    >>> Polinomio([1, 5, 6])(10)
    156

    Se multiplica con * y se evalúa como una función. Los coeficientes están en .coeficientes.
    Con más de mil coeficientes, multiplicar tarda: para eso, multiplicar_de_golpe.""",
    "dividir": """El cociente y el resto de dividir dos polinomios, dados como listas.

    >>> dividir([1, 5, 6], [1, 2])
    ([1.0, 3.0], [0.0])

    Se recogen los dos a la vez: cociente, resto = dividir(p, q).
    Con decimales el resto puede quedar en 1e-17 y no en 0: para eso, dividir_exacto.
    El primer coeficiente de q no puede ser 0.""",
    "interseccion": """Lo que está en las dos listas, en un conjunto.

    >>> interseccion([3, 1, 2], [2, 3, 5]) == {2, 3}
    True

    No se repite nada ni se guarda el orden. Con dos conjuntos, lo mismo es a & b.
    Los elementos pueden ser números, textos o tuplas, pero no listas.""",
    "clases": """Reparte los elementos en grupos: van juntos los que se relacionan.

    >>> clases([1, 2, 3, 4], lambda x, y: x % 2 == y % 2)
    [{1, 3}, {2, 4}]

    Solo sale un reparto si la relación es de equivalencia: se mira con es_equivalencia.
    Compara muchas parejas. Si hay una etiqueta por la que agrupar, clases_por_etiqueta.""",
    "es_equivalencia": """Dice si una relación sirve para repartir los elementos en grupos.

    >>> es_equivalencia([1, 2, 3], lambda x, y: x % 2 == y % 2)
    True
    >>> es_equivalencia([1, 2, 3], lambda x, y: abs(x - y) <= 1)
    False

    Mira que cada uno se relacione consigo mismo, que valga igual al revés, y que si x va
    con y, e y con z, x vaya con z. Solo lo comprueba con los elementos que le das.""",
    "determinante_rapido": """El determinante de una tabla cuadrada, haciendo ceros. Es exacto.

    >>> int(determinante_rapido([[4, 2], [2, 3]]))
    8

    Da una fracción, aunque sea un número entero, o un 0. Solo con tablas cuadradas: si sobran
    columnas, no avisa. Con decimales, lo que tendría que ser 0 puede quedar en casi 0: para eso,
    determinante_de_lo_escrito.""",
    "escalonar": """La tabla limpia, con un 1 en cada escalón, y cuántas filas dicen algo nuevo.

    >>> reducida, rango = escalonar([[1, 2], [2, 4]])
    >>> rango
    1

    Se recogen las dos cosas a la vez. Por dentro todo son fracciones. Con medidas, que nunca
    son exactas, usa rango_con_margen.""",
    "resolver": """Los números que cumplen todas las filas: resolver(tabla, totales).

    >>> resolver([[2, 1], [1, 3]], [7, 11]) == [2, 3]
    True

    Da ValueError si no hay ninguna solución, y también si hay infinitas. Con medidas que casi
    encajan, usa mejor_solucion.""",
    "identidad": """La tabla que no cambia nada: un 1 en la diagonal y ceros en lo demás.

    >>> identidad(2)
    [[1, 0], [0, 1]]

    Multiplicar por ella es como multiplicar por 1.""",
    "inversa": """La tabla que deshace lo que hace otra.

    >>> inversa([[2, 1], [1, 1]]) == [[1, -1], [-1, 2]]
    True

    Da ValueError si no la hay. La tabla tiene que ser cuadrada: si no lo sabes,
    inversa_comprobando.""",
    "potencia_matriz": """Una tabla multiplicada por sí misma n veces.

    >>> potencia_matriz([[1, 1], [1, 0]], 10)
    [[89, 55], [55, 34]]

    Con 0 da la identidad. Con un número negativo, también, y no avisa: para ir hacia atrás,
    potencia_con_vuelta.""",
    "cesar": """Cambia cada letra por la que va unos lugares más allá en el alfabeto.

    >>> cesar("VOY YA", 3)
    'YRB BD'
    >>> cesar("YRB BD", -3)
    'VOY YA'

    Con la clave en negativo se descifra. Solo cambia de la A a la Z, en mayúsculas.
    No protege nada: solo hay 26 claves.""",
    "euclides_extendido": """El máximo común divisor, y cuántas veces hay que coger cada uno.

    >>> euclides_extendido(7, 5)
    (1, -2, 3)

    Son el divisor, x e y, y se cumple que a * x + b * y es el divisor: 7 * -2 + 5 * 3 es 1.
    Hay más parejas que lo cumplen, y devuelve una.""",
    "inverso": """El número que deshace una multiplicación en un reloj de m horas.

    >>> inverso(7, 26)
    15
    >>> print(inverso(4, 26))
    None

    7 * 15 deja resto 1 al dividirlo entre 26. Si a y m comparten un divisor, no hay ninguno.""",
    "potencia_modular": """El resto de dividir base ** exp entre m, sin calcular la potencia.

    >>> potencia_modular(3, 13, 100)
    23

    Para exponentes de cientos de cifras. Para calcular, usa pow(base, exp, m), que hace lo mismo.
    El exponente no puede ser negativo: no avisa.""",
    "desde_restos": """El número más chico que deja esos restos al dividirlo entre esos módulos.

    >>> desde_restos([2, 3, 2], [3, 5, 7])
    23

    23 deja 2 entre 3, 3 entre 5 y 2 entre 7. Los módulos no pueden compartir divisores.""",
    "azar": """Números que parecen al azar, y salen de una cuenta que empieza en la semilla.

    >>> azar(1, 3)
    [1103527590, 377401575, 662824084]

    Con la misma semilla salen siempre los mismos. Sirve para juegos y para probar.
    Para secretos no: se adivina el siguiente. Ahí se usa secrets.""",
    "delata": """Dice si un testigo demuestra que n no es primo.

    >>> delata(2, 561)
    True
    >>> delata(2, 2047)
    False

    Si es True, n no es primo, seguro. Si es False, no se sabe: 2047 es 23 * 89.""",
    "es_primo_probable": """Dice si un número es primo, también si tiene cientos de cifras.

    >>> es_primo_probable(2**127 - 1)
    True
    >>> es_primo_probable(561)
    False

    Si dice que no, es seguro. Si dice que sí, casi: el primero que la engaña tiene 15 cifras.""",
    "crear_claves": """Las dos claves de RSA: la que se da a todos y la que se guarda.

    >>> crear_claves(1000003, 1000033)
    ((1000036000099, 5), (1000036000099, 200006800013))

    Recibe dos primos distintos, que se tiran después. Con primos tan chicos, se rompe.""",
    "cifrar": """Cifra un mensaje con la clave pública de otra persona.

    >>> cifrar("HOY", (1000036000099, 5))
    647913377002

    Se lee con la clave privada, con descifrar. Es para aprender: no para secretos de verdad.
    El mensaje tiene que caber en la clave. Si es más largo, se pierde y no avisa.""",
    "descifrar": """Lee un mensaje cifrado con tu clave pública.

    >>> descifrar(647913377002, (1000036000099, 200006800013))
    'HOY'

    Hace falta la clave privada, la segunda de las que da crear_claves.""",
    "Pila": """Guarda cosas y devuelve siempre la última: poner(dato) y quitar().

    >>> pila = Pila()
    >>> pila.poner("azul")
    >>> pila.poner("rojo")
    >>> pila.quitar()
    'rojo'

    len(pila) dice cuántas hay. Vacía, quitar da IndexError. Una lista de Python hace lo mismo,
    con append y pop.""",
    "equilibrados": """Dice si cada paréntesis, corchete o llave se cierra con su pareja y en orden.

    >>> equilibrados("[2 * (3 + 4)]")
    True
    >>> equilibrados("[(])")
    False

    También mira los que van entre comillas. Para no contarlos, equilibrados_en_codigo.""",
    "Cola": """Guarda cosas y devuelve siempre la primera que entró: Cola(sitios).

    >>> cola = Cola(10)
    >>> cola.poner("Ana")
    >>> cola.poner("Leo")
    >>> cola.quitar()
    'Ana'

    Llena, poner da OverflowError. Vacía, quitar devuelve algo viejo sin avisar. Para que crezca y
    avise, ColaQueCrece. En Python se usa deque.""",
    "quien_queda": """Quién queda en un corro al ir quitando a uno de cada tantos.

    >>> quien_queda(["Ana", "Leo", "Eva", "Hugo"], 3)
    'Ana'

    Hace falta alguien en el corro. Si se cuenta hasta un número enorme, no acaba: para eso,
    quien_queda_contando_mucho.""",
    "Nodo": """Un eslabón de una cadena: Nodo(valor, siguiente). El último lleva None.

    >>> cadena = Nodo(1, Nodo(2, None))
    >>> cadena.siguiente.valor
    2

    Para ver la cadena entera, desenlazar.""",
    "poner_en_orden": """Pone un valor en su sitio de una cadena ordenada. Devuelve el primer nodo.

    >>> desenlazar(poner_en_orden(Nodo(1, Nodo(5, None)), 3))
    [1, 3, 5]

    Hay que recoger lo que devuelve: el primero puede ser otro. Cambia la cadena que recibe.""",
    "desenlazar": """Los valores de una cadena de nodos, en una lista.

    >>> desenlazar(Nodo("a", Nodo("b", None)))
    ['a', 'b']

    Si la cadena se muerde la cola, no acaba nunca.""",
    "ordenar_enlazando": """Ordena poniendo cada número en su sitio de una cadena.

    >>> ordenar_enlazando([5, 2, 8])
    [2, 5, 8]

    Con miles tarda mucho, sobre todo si ya vienen en orden. Para ordenar, mergesort o sorted.""",
    "Tabla": """Guarda un valor para cada palabra: poner(palabra, valor) y buscar(palabra).

    >>> edades = Tabla(20)
    >>> edades.poner("Ana", 34)
    >>> edades.buscar("Ana")
    34

    Si no está, buscar da None, o lo que se le diga: buscar("Leo", 0). Solo con textos. En Python se
    usa un diccionario, que es esto mismo.""",
    "contar": """Cuántas veces sale cada palabra: contar(palabras, casillas).

    >>> sorted(contar(["sol", "mar", "sol"], 10))
    [['mar', 1], ['sol', 2]]

    El orden depende de las casillas. Pon tantas como palabras distintas esperes. En Python,
    Counter.""",
    "ArbolBusqueda": """Un árbol que guarda en orden: insertar(valor) y en_orden().

    >>> arbol = ArbolBusqueda(5)
    >>> arbol.insertar(2)
    >>> arbol.insertar(8)
    >>> arbol.en_orden()
    [2, 5, 8]

    Los repetidos no se guardan. Si llegan ya ordenados se vuelve una lista, y con más de mil da
    RecursionError.""",
    "ordenar_con_arbol": """Ordena sin repetidos, metiendo los números en un árbol.

    >>> ordenar_con_arbol([5, 2, 8, 2])
    [2, 5, 8]

    Con números que ya vienen en orden falla si son más de mil. Para no perder los repetidos ni
    fallar, ordenar_con_arbol_barajando.""",
    "Monticulo": """Guarda cosas y devuelve siempre la menor: poner(dato) y quitar().

    >>> monticulo = Monticulo()
    >>> monticulo.poner(5)
    >>> monticulo.poner(2)
    >>> monticulo.quitar()
    2

    Vacío, quitar da IndexError. Con parejas compara lo primero: (urgencia, nombre). En Python,
    heapq.""",
    "los_menores": """Los más pequeños, en orden: los_menores(numeros, cuantos).

    >>> los_menores([9, 4, 7, 1, 8], 2)
    [1, 4]

    Si hay menos de los que pides, da los que hay. Con muchísimos números, los_menores_de_paso ocupa
    menos.""",
    "cabe": """Si una reina puede ir en esa columna de la fila siguiente: cabe(puestas, columna).

    >>> cabe([1], 3)
    True
    >>> cabe([1], 2)
    False

    puestas dice en qué columna está la reina de cada fila. Las columnas empiezan en 0.""",
    "reinas": """Coloca n reinas sin que se ataquen: reinas(n, puestas).

    >>> reinas(4, [])
    [1, 3, 0, 2]

    Da la columna de cada fila. Con puestas se dice dónde van las primeras. Si no se puede, None.
    Con más de 18 tarda demasiado: reinas_arreglando.""",
    "grafo": """Una red, a partir de quién está unido con quién: grafo(conexiones).

    >>> grafo([["Ana", "Leo"], ["Leo", "Eva"]])
    {'Ana': ['Leo'], 'Leo': ['Ana', 'Eva'], 'Eva': ['Leo']}

    Cada uno, con la lista de sus vecinos. Quien no está en ninguna pareja no sale.""",
    "distancias": """A cuántos pasos está cada punto de una red: distancias(red, inicio).

    >>> distancias({"A": ["B"], "B": ["A", "C"], "C": ["B"]}, "A")
    {'A': 0, 'B': 1, 'C': 2}

    Los puntos a los que no se llega no salen. Si cada tramo cuesta distinto, dijkstra.""",
    "recorrer": """Visita una red hasta el fondo antes de volver: recorrer(red, inicio).

    >>> list(recorrer({"A": ["B", "C"], "B": ["A"], "C": ["A"]}, "A"))
    ['A', 'C', 'B']

    Entrega los puntos de uno en uno: con list() se tienen todos, y con for se puede parar antes.
    No va por el camino más corto.""",
    "componentes": """Los grupos de una red que no están unidos entre sí: componentes(red).

    >>> componentes({1: [2], 2: [1], 3: []})
    [{1, 2}, {3}]

    Las uniones tienen que ir en los dos sentidos. Si no, componentes_ida_y_vuelta.""",
    "mapa": """Una red en la que cada tramo cuesta algo: mapa(carreteras).

    >>> mapa([["A", "B", 5], ["B", "C", 3]])
    {'A': {'B': 5}, 'B': {'A': 5, 'C': 3}, 'C': {'B': 3}}

    Es lo que recibe dijkstra.""",
    "dijkstra": """Lo que cuesta llegar a cada punto por el mejor camino: dijkstra(red, inicio).

    >>> dijkstra({"A": {"B": 5, "C": 9}, "B": {"C": 3}, "C": {}}, "A")
    {'A': 0, 'B': 5, 'C': 8}

    Con tramos negativos se equivoca: dijkstra_corrigiendo. Para ir a un solo sitio en un mapa
    grande, dijkstra_hacia.""",
    "operar": """Hace una cuenta cuando el signo es un texto: operar(a, signo, b).

    >>> operar(7, "-", 4)
    3

    Conoce +, -, * y /. Cualquier otro lo toma por una división.""",
    "calcular": """Lo que vale una cuenta escrita en un texto: calcular(texto).

    >>> calcular("2 + 3 * 4")
    14.0
    >>> calcular("( 2 + 3 ) * 4")
    20.0

    Cada cosa va separada por espacios, también los paréntesis. Si está todo pegado,
    calcular_sin_espacios. Si está mal escrita puede contestar igual: calcular_con_aviso.""",
    "Operacion": """Lo que tienen en común Suma y Producto: dos lados, y cómo se escriben.

    >>> Suma(2, Producto(3, "x"))
    ( 2 + ( 3 * x ) )

    No se usa sola, porque no tiene signo. Sirve para preguntar si algo es una cuenta:
    isinstance(e, Operacion).""",
    "Suma": """Una suma que no se calcula, solo se guarda: Suma(a, b).

    >>> Suma("x", 3)
    ( x + 3 )
    >>> Suma("x", 3).a
    'x'

    Cada lado es un número, una letra entre comillas u otra cuenta. No comprueba lo que recibe.""",
    "Producto": """Un producto que no se calcula, solo se guarda: Producto(a, b).

    >>> Producto(2, Suma("x", 3))
    ( 2 * ( x + 3 ) )

    Cada lado es un número, una letra entre comillas u otra cuenta. No comprueba lo que recibe.""",
    "leer_formula": """Una fórmula escrita en un texto, guardada como un árbol: leer_formula(texto).

    >>> leer_formula("2 * x + 3")
    ( ( 2 * x ) + 3 )
    >>> leer_formula("2 * x + 3").signo
    '+'

    Con espacios entre cada cosa. Conoce la suma, el producto, las letras y los números enteros. Con
    restas, leer_con_restas.""",
    "derivar": """La derivada de una fórmula, también como fórmula: derivar(e, x).

    >>> derivar(leer_formula("x * x"), "x")
    ( ( 1 * x ) + ( x * 1 ) )

    Sale sin simplificar: simplificar. Recibe un árbol, y no un texto: con un texto contesta 0 sin
    avisar.""",
    "simplificar": """La misma fórmula sin lo que sobra: simplificar(e).

    >>> simplificar(leer_formula("1 * x + 0 * 5"))
    'x'

    Quita los 0 y los 1, y hace las cuentas entre números. No junta x + x. Llegan más
    lejos simplificar_numeros_delante y en_potencias.""",
    "barajar": """La lista en otro orden, con todos los órdenes igual de posibles: barajar(lista).

    >>> barajar(["A", "B", "C", "D"], 7)
    ['D', 'B', 'A', 'C']

    La lista que le das no cambia. El último dato es la semilla: con la misma, sale siempre igual.
    Si nadie debe adivinarlo, barajar_en_secreto.""",
    "quickselect": """El valor que ocupa un puesto, sin ordenar la lista: quickselect(lista, k).

    >>> quickselect([52, 47, 61, 39, 58], 0)
    39
    >>> quickselect([52, 47, 61, 39, 58], 2)
    52

    Los puestos se cuentan desde 0. En Python, sorted(lista)[k] suele tardar menos.""",
    "quicksort": """La lista ordenada, partiéndola por un valor elegido al azar: quicksort(lista).

    >>> quicksort([5, 2, 8, 2, 9])
    [2, 2, 5, 8, 9]

    La lista que le das no cambia. En Python, sorted.""",
    "estimar_pi": """Cuánto vale π, más o menos, tirando puntos al azar: estimar_pi(puntos).

    >>> estimar_pi(1000, 1)
    3.112

    Para una cifra más hacen falta cien veces más puntos. El valor bueno está en math.pi.""",
    "resumir": """La media, la desviación y la mediana de unos datos: resumir(datos).

    >>> resumir([12, 13, 15, 16, 19])
    (15.0, 2.449489742783178, 15)

    Un solo dato muy grande mueve la media y la desviación, pero no la mediana.""",
    "paseo": """Por dónde pasa alguien que en cada paso va a un lado o al otro: paseo(pasos).

    >>> paseo(6, 1)
    [0, -1, -2, -1, -2, -1, 0]

    Da todo el camino, con el 0 del comienzo. Si solo quieres el final, final_de_paseo.""",
    "encadenar": """Ir de un sitio a otro, eligiendo al azar entre los que pueden venir después.

    >>> encadenar({"sol": ["sol", "nube"], "nube": ["sol"]}, "sol", 5, 1)
    ['sol', 'sol', 'sol', 'nube', 'sol', 'nube']

    encadenar(sigue, estado, pasos). Lo que esté repetido en una lista sale más. Si detrás de algo
    no viene nada, falla: para eso, encadenar_sin_atascarse.""",
    "euler": """Cómo cambia algo, paso a paso, si sabes a qué ritmo lo hace.

    >>> euler(lambda t, y: -0.1 * (y - 20), 90, 0, 20, 5)
    [90, 62.0, 45.2, 35.120000000000005, 29.072000000000003, 25.4432]

    euler(f, y, t0, t1, pasos). f(t, y) dice a qué ritmo cambia y en ese momento. Con el doble de
    pasos se equivoca la mitad. Para afinar mucho más, runge_kutta.""",
    "runge_kutta": """Lo mismo que euler, mucho más fino: mira cuatro veces en cada paso.

    >>> runge_kutta(lambda t, y: -0.1 * (y - 20), 90, 0, 20, 2)[-1]
    29.84375

    runge_kutta(f, y, t0, t1, pasos). Con el doble de pasos se equivoca dieciséis veces menos.""",
    "simular": """Varias cosas que cambian a la vez, paso a paso: simular(f, estado, t0, t1, pasos).

    >>> simular(lambda t, estado: [estado[1], -10], [20, 0], 0, 1, 2)
    [[20, 0], [20.0, -5.0], [17.5, -10.0]]

    El estado es una lista, y f(t, estado) da otra igual de larga, con el ritmo de cada número. Si
    se mueve mucho rato, mejor simular_fino.""",
    "logistico": """Una población que crece y se estorba, año a año: logistico(r, x, pasos).

    >>> logistico(2, 0.1, 4)
    [0.1, 0.18000000000000002, 0.2952, 0.41611392, 0.4859262511644672]

    x es la parte que hay de lo que cabe, de 0 a 1, y r, cuánto crían. Con r mayor que 3,57 casi
    siempre es imprevisible.""",
    "bifurcacion": """Entre qué valores acaba moviéndose logistico, para muchas r.

    >>> bifurcacion(2, 3.2, 3)
    [(2.0, [0.5]), (2.6, [0.6154]), (3.2, [0.513, 0.7995])]

    bifurcacion(desde, hasta, columnas). Da parejas: la r, y sus valores en orden.""",
    "se_escapa": """En qué vuelta se pasa de 2 la cuenta z * z + c, si empieza en 0.

    >>> se_escapa(0.5 + 0.5j, 50)
    5
    >>> se_escapa(-1, 50)
    50

    se_escapa(c, vueltas). Si da todas las vueltas, es que no se ha escapado todavía.""",
    "mandelbrot": """El mapa de Mandelbrot: lo que da se_escapa en cada punto, fila a fila.

    >>> mandelbrot(5, 3, 20)
    [[1, 2, 3, 3, 2], [20, 20, 20, 20, 4], [1, 2, 3, 3, 2]]

    mandelbrot(ancho, alto, vueltas). Para verlo, plt.imshow.""",
    "resolver_estable": """Resuelve un sistema de ecuaciones con decimales: resolver_estable(a, b).

    >>> resolver_estable([[2, 1], [1, 3]], [7, 11])
    [2.0, 3.0]

    a son las filas y b, los totales. Aguanta bien el redondeo. Si los datos son exactos y quieres
    fracciones, resolver.""",
    "ortogonalizar": """Flechas perpendiculares y de largo 1, que llegan a los mismos sitios.

    >>> ortogonalizar([[4, 3], [1, 7]])
    [[0.8, 0.6], [-0.6, 0.8]]

    La que se podía formar con las de antes no sale. Con flechas casi iguales, mejor
    ortogonalizar_dos_veces.""",
    "minimos_cuadrados": """La respuesta que menos se equivoca, si hay más medidas que incógnitas.

    >>> minimos_cuadrados([[1, 0], [0, 1], [1, 1]], [2, 3, 6])
    [2.333333333333333, 3.3333333333333335]

    minimos_cuadrados(a, b). Cada fila de a es una medida, y b, lo que salió. Lo que hace pequeño es
    la suma de los errores al cuadrado.""",
    "ajustar_recta": """La recta que mejor pasa entre unos puntos: ajustar_recta(x, y).

    >>> ajustar_recta([1, 2, 3], [5, 6, 10])
    (2.0, 2.5)

    Da dos números: a qué altura empieza, con x = 0, y cuánto sube por cada 1 de x. Un solo dato muy
    equivocado la tuerce: para eso, recta_por_medianas.""",
    "autovalor_dominante": """Hacia dónde empuja una transformación que se repite, y con qué fuerza.

    >>> autovalor_dominante([[0, 4], [0.5, 1]], 60)
    (2.0, [0.894427190999916, 0.447213595499958])

    autovalor_dominante(a, vueltas). La dirección es una flecha de largo 1. No dice si el número es
    negativo: para eso, autovalor_con_signo.""",
    "dft": """Cuánto hay de cada onda en una señal: dft(senal).

    >>> [round(abs(x), 6) for x in dft([6, 1, 0, 1])]
    [8.0, 6.0, 4.0, 6.0]

    El número k es la onda que da k vueltas en toda la señal. Da números complejos: abs dice cuánto
    hay. Con más de unas cientas medidas, fft.""",
    "fft": """Lo mismo que dft, muchísimo más deprisa: fft(senal).

    >>> [round(abs(x), 6) for x in fft([6, 1, 0, 1])]
    [8.0, 6.0, 4.0, 6.0]

    El largo tiene que ser 1, 2, 4, 8, 16… Con otro da mal el resultado y no avisa: para eso,
    fft_de_cualquier_largo.""",
}

# Las de `algoritmos/variantes.py`.
DE_VARIANTES = {
    "mcd_corto": """El máximo común divisor, escrito como lo suele escribir quien programa a diario.

    >>> mcd_corto(48, 18)
    6

    Hace lo mismo que mcd, en las mismas vueltas y con los mismos fallos.""",
    "mcd_restando": """El máximo común divisor, restando en lugar de dividir.

    >>> mcd_restando(48, 18)
    6

    Para ver qué hace % por dentro. Con 1000 y 1 son 1000 restas en lugar de una división.
    Con un número negativo puede no terminar nunca.""",
    "mcd_con_negativos": """El máximo común divisor, siempre sin signo.

    >>> mcd_con_negativos(48, -18)
    6

    La misma que mcd, con el signo quitado al final. Conviene si puede haber negativos.""",
    "multiplicar_sumando": """El producto de dos números, sumando el segundo una y otra vez.

    >>> multiplicar_sumando(13, 24)
    312

    Da una vuelta por cada unidad del primero: con un millón, un millón de vueltas.""",
    "multiplicar_corto_primero": """El producto de dos números, partiendo siempre el más chico.

    >>> multiplicar_corto_primero(1000000, 3)
    3000000

    Ahorra vueltas cuando el primero es el más grande. Con un negativo da 0, que es falso.""",
    "multiplicar_con_signo": """El producto de dos enteros, también si son negativos.

    >>> multiplicar_con_signo(-3, 5)
    -15

    La misma que multiplicar, con los signos cambiados antes de empezar.""",
    "potencia_de_una_en_una": """La base multiplicada por sí misma, exp veces y de una en una.

    >>> potencia_de_una_en_una(3, 13)
    1594323

    Un producto por cada unidad del exponente. La rápida hace 7 aquí, y esta, 13.""",
    "potencia_sin_sobras": """La potencia rápida sin el último cuadrado, que no servía para nada.

    >>> potencia_sin_sobras(3, 13)
    1594323

    Ahorra un producto, el más grande. A cambio, con exponente 0 da la base, que es falso.""",
    "potencia_con_negativos": """La potencia rápida, también con exponentes negativos.

    >>> potencia_con_negativos(2, -1)
    0.5

    Con un exponente negativo el resultado tiene decimales, con su error minúsculo.""",
    "potencia_segura": """La potencia rápida, que se niega si el exponente no es entero.

    >>> potencia_segura(2, -1)
    0.5

    Admite negativos. Con 0.5 da un ValueError en lugar de un número falso.""",
    "es_primo_probando_todos": """Dice si un número es primo probando todos los que son menores.

    >>> es_primo_probando_todos(97)
    True

    Con un primo no se salta ninguno: para 1000003 son un millón de vueltas en lugar de 999.""",
    "es_primo_impares": """Dice si un número es primo probando el 2 y después solo los impares.

    >>> es_primo_impares(97)
    True

    La mitad de vueltas que es_primo. Con primos de más de 15 cifras también tarda demasiado.""",
    "parece_primo": """Dice si un número parece primo, sin buscar ningún divisor.

    >>> parece_primo(2305843009213693951)
    True

    Contesta enseguida con cientos de cifras. Pero a veces se equivoca: con 341 dice que sí, y es
    11 × 31. Cuando dice que no, es seguro que no.""",
    "raiz_de_uno_en_uno": """La raíz cuadrada sin decimales, probando 1, 2, 3…

    >>> raiz_de_uno_en_uno(30)
    5

    Una vuelta por cada número hasta la raíz: con un número de 20 cifras no termina.""",
    "raiz_heron": """La raíz cuadrada sin decimales, con el método de Herón.

    >>> raiz_heron(30)
    5

    Con números grandes da la mitad de vueltas que raiz. Con un negativo falla.""",
    "raiz_segura": """La raíz cuadrada sin decimales, que se niega si el número es negativo.

    >>> raiz_segura(30)
    5

    La misma que raiz. Con −4 da un ValueError en lugar de un 0 falso.""",
    "factorizar_sin_parar": """Los primos que forman un número, probando hasta que no quede nada.

    >>> factorizar_sin_parar(140)
    [2, 2, 5, 7]

    Es más corta que factorizar. Con un primo da una vuelta por cada número hasta llegar a él.""",
    "factorizar_de_golpe": """Los primos que forman un número, con un bucle dentro de otro.

    >>> factorizar_de_golpe(140)
    [2, 2, 5, 7]

    Es como se encuentra en muchos libros. Cuesta más o menos lo mismo que factorizar.""",
    "factorizar_con_signo": """Los primos que forman un entero, con un −1 delante si es negativo.

    >>> factorizar_con_signo(-12)
    [-1, 2, 2, 3]

    Al multiplicar la lista vuelve a salir el número, también con negativos.""",
    "factores_cercanos": """Dos factores de un número impar, empezando a buscar por su raíz.

    >>> factores_cercanos(1000036000099)
    [1000003, 1000033]

    Muy rápida si los dos se parecen, y muy lenta si no. Con un primo da el 1 y él mismo. Con un
    par puede no terminar nunca.""",
    "divisores_con_while": """Los divisores de un número, con while en lugar de for.

    >>> divisores_con_while(28)
    [1, 2, 4, 7, 14, 28]

    Hace el mismo trabajo que divisores. Sirve para ver qué hace for por su cuenta.""",
    "divisores_hasta_la_mitad": """Los divisores de un número, probando solo hasta su mitad.

    >>> divisores_hasta_la_mitad(28)
    [1, 2, 4, 7, 14, 28]

    La mitad de pruebas que divisores. Para números grandes, mejor divisores_en_parejas.""",
    "divisores_segura": """Los divisores de un número, que se niega si no es mayor que 0.

    >>> divisores_segura(28)
    [1, 2, 4, 7, 14, 28]

    Con 0 da un ValueError: a 0 lo dividen todos los números, y no caben en una lista.""",
    "divisores_en_parejas": """Los divisores de un número, probando solo hasta su raíz.

    >>> divisores_en_parejas(28)
    [1, 2, 4, 7, 14, 28]

    Apunta cada divisor con su pareja. Para diez millones le bastan 3162 pruebas.""",
    "criba_preguntando": """Los primos hasta n, preguntando a cada número y sin guardar nada.

    >>> criba_preguntando(20)
    [2, 3, 5, 7, 11, 13, 17, 19]

    No gasta memoria, y es muchísimo más lenta que criba.""",
    "criba_en_dos_partes": """Los primos hasta n: primero se tacha y después se recogen.

    >>> criba_en_dos_partes(20)
    [2, 3, 5, 7, 11, 13, 17, 19]

    Tacha lo mismo que criba. Es la forma que se suele pasar a numpy.""",
    "primos_entre": """Los primos que hay entre dos números, sin guardar los anteriores.

    >>> primos_entre(1000000000, 1000000030)
    [1000000007, 1000000009, 1000000021]

    Para llegar lejos sin quedarse sin memoria. El primer número tiene que ser 2 o más.""",
    "a_base_desde_la_izquierda": """Un número en otra base, empezando por la cifra que más vale.

    >>> a_base_desde_la_izquierda(26, 2)
    '11010'

    Da el doble de vueltas que a_base. A cambio, el 0 le sale bien.""",
    "a_base_corta": """Un número en otra base, con una sola división por cifra.

    >>> a_base_corta(26, 2)
    '11010'

    Como la escribiría quien programa a diario. Con un negativo no termina nunca.""",
    "a_base_con_cero": """Un número en otra base, también si es el 0.

    >>> a_base_con_cero(0, 2)
    '0'

    La misma que a_base, con el 0 contestado antes de empezar.""",
    "a_base_con_signo": """Un número en otra base, también si es el 0 o es negativo.

    >>> a_base_con_signo(-5, 2)
    '-101'

    El signo se guarda aparte y se pone al final, delante de las cifras.""",
    "a_base_segura": """Un número en otra base, que se niega si la base no está entre 2 y 16.

    >>> a_base_segura(-255, 16)
    '-FF'

    Admite el 0 y los negativos. Con base 40 da un ValueError que explica por qué no puede.""",
    "evaluar_por_separado": """Lo que vale un polinomio en x, calculando aparte cada potencia.

    >>> evaluar_por_separado([2, -5, 4, -1], 3)
    20

    Con 20 coeficientes multiplica 190 veces, y evaluar, 20.""",
    "evaluar_desde_el_final": """Lo que vale un polinomio en x, empezando por el que va suelto.

    >>> evaluar_desde_el_final([2, -5, 4, -1], 3)
    20

    El doble de multiplicaciones que evaluar. Conviene si los datos llegan en ese orden.""",
    "evaluar_con_exponentes": """Lo que vale un polinomio dado con parejas: coeficiente y exponente.

    >>> evaluar_con_exponentes([(2, 2), (1, 0)], 10)
    201

    No hay huecos que olvidar. Compensa cuando casi todos los coeficientes son 0.""",
    "pascal_camino_a_camino": """El triángulo de Pascal, siguiendo los caminos de uno en uno.

    >>> pascal_camino_a_camino(4)
    [[1], [1, 1], [1, 2, 1], [1, 3, 3, 1]]

    Para ver qué cuenta el triángulo. Cada fila tiene el doble de caminos que la anterior.""",
    "pascal_con_ceros": """El triángulo de Pascal, con un 0 a cada lado de la fila de arriba.

    >>> pascal_con_ceros(4)
    [[1], [1, 1], [1, 2, 1], [1, 3, 3, 1]]

    Así todas las casillas se calculan igual, también las de los bordes.""",
    "pascal_segura": """El triángulo de Pascal, que se niega con un número negativo de filas.

    >>> pascal_segura(3)
    [[1], [1, 1], [1, 2, 1]]

    Con -3 da un ValueError que explica por qué no puede. Con 0, una tabla vacía.""",
    "fila_sola": """Una fila del triángulo de Pascal, sin calcular las de arriba.

    >>> fila_sola(4)
    [1, 4, 6, 4, 1]

    Las filas se cuentan desde 0. Cada número sale del que tiene a su izquierda.""",
    "producto_escalar_emparejando": """El producto escalar, recorriendo las dos listas a la vez.

    >>> producto_escalar_emparejando([4, 2], [1, 3])
    10

    Como se suele escribir. Si una lista es más larga que la otra, da un ValueError.""",
    "producto_con_distancias": """El producto escalar, solo con distancias al cuadrado.

    >>> producto_con_distancias([4, 2], [1, 3])
    10

    Con números enteros. Da lo mismo porque una distancia ya lleva dentro el producto.""",
    "producto_escalar_seguro": """El producto escalar, que se niega si las listas no miden lo mismo.

    >>> producto_escalar_seguro([4, 2], [1, 3])
    10

    Si una es más larga que la otra, da un ValueError.""",
    "producto_escalar_sin_perder": """El producto escalar, sin acumular error con los decimales.

    >>> producto_escalar_sin_perder([0.1] * 10, [1] * 10)
    1.0

    En cada suma guarda lo que se ha perdido, y lo devuelve en la siguiente.""",
    "transpuesta_corta": """La transpuesta, con zip.

    >>> transpuesta_corta([[1, 2, 3], [4, 5, 6]])
    [[1, 4], [2, 5], [3, 6]]

    Como se suele escribir. Admite la matriz vacía, y avisa si las filas no miden lo mismo.""",
    "transpuesta_colocando": """La transpuesta, con la tabla nueva preparada de antemano.

    >>> transpuesta_colocando([[1, 2, 3], [4, 5, 6]])
    [[1, 4], [2, 5], [3, 6]]

    Recorre la tabla en su orden y deja cada número en su sitio.""",
    "transpuesta_revisada": """La transpuesta, que se niega si las filas no miden lo mismo.

    >>> transpuesta_revisada([[1, 2, 3], [4, 5, 6]])
    [[1, 4], [2, 5], [3, 6]]

    Con la matriz vacía sigue fallando.""",
    "transpuesta_segura": """La transpuesta, también de una matriz vacía.

    >>> transpuesta_segura([])
    []

    Si las filas no miden lo mismo, da un ValueError.""",
    "producto_con_tres_bucles": """El producto de matrices, con todas las cuentas a la vista.

    >>> producto_con_tres_bucles([[2, 1], [1, 3]], [[3, 4], [5, 2]])
    [[11, 10], [18, 10]]

    Como sale en los libros. Hace las mismas multiplicaciones que producto.""",
    "producto_por_filas": """El producto de matrices, mezclando filas enteras de la segunda.

    >>> producto_por_filas([[2, 1], [1, 3]], [[3, 4], [5, 2]])
    [[11, 10], [18, 10]]

    Se salta los ceros de la primera. Conviene cuando hay muchos.""",
    "producto_con_medidas": """El producto de matrices, que se niega si las medidas no encajan.

    >>> producto_con_medidas([[1, 2]], [[3], [4]])
    [[11]]

    Si no encajan, da un ValueError que dice las dos medidas.""",
    "vida_con_ocho_vecinas": """La generación siguiente, nombrando a las ocho vecinas.

    >>> vida_con_ocho_vecinas([[0, 1, 1, 0], [0, 1, 1, 0], [0, 0, 0, 0], [0, 0, 0, 0]])
    [[0, 1, 1, 0], [0, 1, 1, 0], [0, 0, 0, 0], [0, 0, 0, 0]]

    Los bordes se tocan, como en vida. Para otras vecinas basta con cambiar la lista.""",
    "vida_por_sumas": """La generación siguiente, sumando tableros enteros corridos.

    >>> vida_por_sumas([[0, 1, 1, 0], [0, 1, 1, 0], [0, 0, 0, 0], [0, 0, 0, 0]])
    [[0, 1, 1, 0], [0, 1, 1, 0], [0, 0, 0, 0], [0, 0, 0, 0]]

    La misma idea que usan las librerías: contar todas las vecinas a la vez.""",
    "vida_con_borde": """La generación siguiente, en un tablero que se acaba en los bordes.

    >>> vida_con_borde([[1, 1, 1], [0, 0, 0], [0, 0, 0]])
    [[0, 1, 0], [0, 1, 0], [0, 0, 0]]

    Rodea el tablero de células muertas. Lo que sale por un lado no vuelve a entrar.""",
    "vida_repartiendo": """La generación siguiente, avisando desde las células vivas.

    >>> vida_repartiendo([[0, 1, 1, 0], [0, 1, 1, 0], [0, 0, 0, 0], [0, 0, 0, 0]])
    [[0, 1, 1, 0], [0, 1, 1, 0], [0, 0, 0, 0], [0, 0, 0, 0]]

    Da lo mismo que vida. Conviene en tableros grandes y casi vacíos.""",
    "maximo_comparando_todos": """La posición del mayor, comparando cada número con todos los demás.

    >>> maximo_comparando_todos([6, 3, 9])
    2

    Para ver qué ahorra recordar el mejor. Con el doble de números, cuatro veces más trabajo.""",
    "maximo_por_eliminatorias": """La posición del mayor, por parejas y por rondas: un torneo.

    >>> maximo_por_eliminatorias([6, 3, 9])
    2

    Hace las mismas comparaciones que buscar_maximo. Con una lista vacía da un IndexError.""",
    "buscar_maximo_segun": """La posición del mayor, midiendo cada uno con una función.

    >>> buscar_maximo_segun(["sol", "estrella", "luna"], len)
    1
    >>> buscar_maximo_segun(["9", "10"], int)
    1

    La función va sin paréntesis. Si hay empate, da el primero.""",
    "buscar_maximo_con_huecos": """La posición del mayor, sin contar los None.

    >>> buscar_maximo_con_huecos([3, None, 5])
    2

    Si no hay ningún número, da None.""",
    "buscar_con_una_pregunta": """En qué posición está x en una lista ordenada, o None.

    >>> buscar_con_una_pregunta([10, 20, 20, 30], 20)
    1

    Solo pregunta si es menor, como bisect_left. Si hay varios iguales, da el primero.""",
    "buscar_a_ojo": """En qué posición está x en una lista ordenada, calculando por dónde caerá.

    >>> buscar_a_ojo([10, 20, 30, 40], 30)
    2

    Muy rápida si los números van a pasos parecidos, y muy lenta si no. Solo con enteros.""",
    "buscar_la_primera": """En qué posición está el primer x de una lista ordenada, o None.

    >>> buscar_la_primera([4, 4, 4, 7], 4)
    0

    Como buscar_ordenada, para cuando hay repetidos. Siempre da todas las vueltas.""",
    "seleccion": """Una lista nueva y ordenada, buscando cada vez el menor de los que quedan.

    >>> seleccion([5, 2, 4])
    [2, 4, 5]

    Mueve muy poco, y compara siempre todo, aunque la lista ya venga ordenada.""",
    "insercion_a_mitades": """Una lista nueva y ordenada, buscando cada sitio por mitades.

    >>> insercion_a_mitades([5, 2, 4])
    [2, 4, 5]

    Compara mucho menos que insercion. Es lo que hace sorted con los trozos cortos.""",
    "insercion_a_saltos": """Una lista nueva y ordenada, con saltos cada vez más cortos.

    >>> insercion_a_saltos([5, 2, 4])
    [2, 4, 5]

    Aguanta listas largas y al revés. A cambio, los empates pueden cambiar de orden.""",
    "insercion_alfabetica": """Una lista nueva de palabras, en el orden de un diccionario español.

    >>> insercion_alfabetica(["uva", "Zorro", "árbol"])
    ['árbol', 'uva', 'Zorro']

    No distingue mayúsculas ni tildes, y pone la ñ detrás de la n.""",
    "acumular_desde_cero": """Lo que llevan sumado los números, sumando cada vez desde el primero.

    >>> acumular_desde_cero([4, 2, 7])
    [0, 4, 6, 13]

    Para ver qué ahorra acumular. Con el doble de números, cuatro veces más sumas.""",
    "acumular_por_rondas": """Lo que llevan sumado los números, en unas pocas rondas.

    >>> acumular_por_rondas([4, 2, 7])
    [0, 4, 6, 13]

    Hace más sumas, y las de una ronda no dependen unas de otras: se pueden hacer a la vez.""",
    "acumular_en_centimos": """Lo que llevan sumado unos precios, en céntimos y sin error.

    >>> acumular_en_centimos([0.1, 0.2, 0.3])
    [0, 10, 30, 60]

    Para enseñar un total se divide entre 100, al final.""",
    "mejor_tramo_probando_todos": """La mayor suma de números seguidos, probando todos los tramos.

    >>> mejor_tramo_probando_todos([2, -5, 4, -1, 3])
    6

    Para comprobar otra con listas cortas. Con el doble de números, ocho veces más sumas.""",
    "mejor_tramo_con_totales": """La mayor suma de números seguidos, con una resta por tramo.

    >>> mejor_tramo_con_totales([2, -5, 4, -1, 3])
    6

    Usa acumular. Con el doble de números, cuatro veces más restas.""",
    "mejor_tramo_con_el_menor": """La mayor suma de números seguidos, restando el menor total.

    >>> mejor_tramo_con_el_menor([2, -5, 4, -1, 3])
    6

    Una sola pasada, como mejor_tramo. Es la que mejor se escribe con numpy.""",
    "mejor_tramo_con_alguno": """La mayor suma de números seguidos, eligiendo al menos uno.

    >>> mejor_tramo_con_alguno([-3, -1, -2])
    -1

    Con una lista vacía da un ValueError.""",
    "mejor_racha": """Cuánto se pasa de lo normal la mejor racha de una lista.

    >>> mejor_racha([12, 9, 15, 20, 18, 7], 13)
    14

    A cada número le resta lo normal, y busca el mejor tramo de lo que queda.""",
    "raiz_cifra_a_cifra": """La raíz cuadrada, buscando una cifra detrás de otra.

    >>> round(raiz_cifra_a_cifra(20, 10), 6)
    4.472136

    Lo que se haría probando. Cada cifra cuesta hasta diez pruebas, y con heron salen varias a la
    vez.""",
    "raiz_por_mitades": """La raíz cuadrada, partiendo por la mitad el tramo en el que está.

    >>> round(raiz_por_mitades(20, 10), 6)
    4.472136

    Va más despacio que heron, pero no hay que inventar ninguna fórmula.
    El segundo dato tiene que ser mayor que la raíz.""",
    "heron_sin_margen": """La raíz cuadrada, mejorando hasta que ya no se puede.

    >>> heron_sin_margen(16, 1)
    4.0

    Para no tener que elegir un margen: se para cuando el siguiente intento no es menor.""",
    "heron_seguro": """La raíz cuadrada, con el 0 y los negativos resueltos.

    >>> heron_seguro(0, 1)
    0

    Con un negativo da un error, en lugar de no terminar nunca.""",
    "cifras_de_un_decimal": """Las cifras en binario que guarda un decimal de Python.

    >>> cifras_de_un_decimal(1, 10, 12)
    '000110011001'

    Para ver en cuál lo corta. Hasta ahí, las mismas que cifras_binarias.""",
    "cifras_de_una_vez": """Las cifras en binario de una fracción, con una sola división.

    >>> cifras_de_una_vez(1, 10, 12)
    '000110011001'

    Convierte la fracción en un entero y escribe ese entero en binario.""",
    "cifras_con_entero": """Una fracción en binario, con su parte entera y su signo.

    >>> cifras_con_entero(5, 4, 4)
    '1.0100'

    Para fracciones mayores que 1 y para las negativas.""",
    "biseccion_en_diez": """Un número en el que una función vale 0, partiendo el tramo en diez.

    >>> round(biseccion_en_diez(lambda x: x**2 - 2, 0, 2), 6)
    1.414214

    Cada ronda da una cifra, pero mira la función más veces que biseccion.""",
    "biseccion_guardando": """Un número en el que una función vale 0, sin repetir cuentas.

    >>> round(biseccion_guardando(lambda x: x**2 - 2, 0, 2), 6)
    1.414214

    Lo mismo que biseccion, y llama a la función la mitad de veces. Para funciones que tardan.""",
    "regla_falsa": """Un número en el que una función vale 0, siguiendo una recta.

    >>> round(regla_falsa(lambda x: x**2 - 2, 0, 2), 6)
    1.414214

    Suele dar menos vueltas que biseccion. Con curvas que suben de golpe puede dar muchas más.""",
    "biseccion_con_signos": """Un número en el que una función vale 0, si de verdad cambia de signo.

    >>> round(biseccion_con_signos(lambda x: x**2 - 2, 0, 2), 6)
    1.414214

    Si en los dos extremos tiene el mismo signo, da un error en lugar de un número falso.""",
    "biseccion_que_comprueba": """Un número en el que una función vale 0, comprobado al final.

    >>> round(biseccion_que_comprueba(lambda x: x**2 - 2, 0, 2), 6)
    1.414214

    Si donde cambia de signo no pasa por 0, sino que salta, como 1/x, da un error.""",
    "biseccion_sin_margen": """Un número en el que una función vale 0, con todas sus cifras.

    >>> round(biseccion_sin_margen(lambda x: x**2 - 2, 0, 2), 6)
    1.414214

    Se para cuando no queda ningún decimal en medio. Termina también con números muy grandes.""",
    "derivada_acercando": """Lo deprisa que cambia una función, buscando sola cuánto acercarse.

    >>> round(derivada_acercando(lambda x: x**2, 3), 6)
    6.0

    Junta los puntos mientras mejora. Llama a la función unas cuarenta veces, y derivada, dos.""",
    "derivada_afinada": """Lo deprisa que cambia una función, con dos medidas que se corrigen.

    >>> round(derivada_afinada(lambda x: x**2, 3), 6)
    6.0

    Muchas cifras sin tener que acercarse tanto. Con x**3 sale justa.""",
    "derivada_con_lados": """Lo deprisa que cambia una función, si a los dos lados es igual.

    >>> round(derivada_con_lados(lambda x: x**2, 3), 6)
    6.0

    En un pico o en un salto da un error, en lugar de un número que no significa nada.""",
    "derivada_en_proporcion": """Lo deprisa que cambia una función, también en números enormes.

    >>> round(derivada_en_proporcion(lambda x: x**2, 3), 6)
    6.0

    Se aparta una millonésima parte del punto, y no una millonésima.""",
    "secante": """Un número en el que una función vale 0, con la recta de los dos últimos puntos.

    >>> round(secante(lambda x: x**2 - 2, 1), 6)
    1.414214

    Como newton, pero llama a la función una vez por vuelta y no tres.""",
    "newton_guardando": """Un número en el que una función vale 0, sin repetir cuentas.

    >>> round(newton_guardando(lambda x: x**2 - 2, 1), 6)
    1.414214

    Lo mismo que newton, con una llamada menos por vuelta.""",
    "newton_sin_salirse": """Un número en el que una función vale 0, dentro de un tramo.

    >>> round(newton_sin_salirse(lambda x: x**2 - 2, 0, 2), 6)
    1.414214

    Va como newton, y si se sale del tramo parte por la mitad. No se escapa nunca, si la
    función cambia de signo entre los extremos. Por encima de medio millón puede no acabar.""",
    "newton_con_empujon": """Un número en el que una función vale 0, aunque se empiece en llano.

    >>> round(newton_con_empujon(lambda x: x**2 - 4, 0), 6)
    2.0

    Donde la curva está plana no hay cuesta que seguir: se aparta una décima y sigue.""",
    "newton_hasta_pararse": """Un número en el que una función vale 0, también con números grandes.

    >>> round(newton_hasta_pararse(lambda x: x**2 - 1000003, 1000), 6)
    1000.0015

    Para cuando el punto deja de moverse, y no cuando la función baja de un margen. Si en 50 vueltas
    no ha parado, da None.""",
    "area_con_rectangulos": """El área debajo de una curva, con la altura al empezar cada trozo.

    >>> area_con_rectangulos(lambda x: 2 * x, 0, 3, 6)
    7.5

    La forma torpe: con el doble de trozos, el error solo baja a la mitad.""",
    "trapecio_sin_repetir": """El área debajo de una curva, mirando una sola vez cada altura.

    >>> trapecio_sin_repetir(lambda x: 2 * x, 0, 3, 6)
    9.0

    Lo mismo que trapecio, con la mitad de llamadas.""",
    "trapecio_afinando": """El área debajo de una curva, con los trozos que hagan falta.

    >>> round(trapecio_afinando(lambda x: x**2, 0, 3, 1), 3)
    9.0

    Dobla los trozos hasta que dos resultados seguidos coincidan en seis cifras.""",
    "simpson_con_trapecios": """El área debajo de una curva, juntando dos resultados de trapecio.

    >>> simpson_con_trapecios(lambda x: x**2, 0, 3, 2)
    9.0

    Da lo mismo que simpson. El número de trozos también tiene que ser par.""",
    "gauss_de_tres": """El área debajo de una curva, mirando en tres puntos bien elegidos.

    >>> round(gauss_de_tres(lambda x: x**4, 0, 5, 1), 6)
    625.0

    Con un solo trozo ya sale justa para x**5. No mira los extremos, y vale con cualquier número
    de trozos.""",
    "simpson_par": """El área debajo de una curva, con arcos, y siempre con un número par de trozos.

    >>> simpson_par(lambda x: x**2, 0, 3, 1)
    9.0

    Si se pide un número impar, pone un trozo más.""",
    "factorial_acumulando": """El factorial, multiplicando al bajar en lugar de al volver.

    >>> factorial_acumulando(4)
    24

    El segundo dato es lo que ya está multiplicado. Falla con los mismos números que factorial.""",
    "factorial_por_mitades": """El factorial, partiendo la multiplicación en dos mitades.

    >>> factorial_por_mitades(5)
    120

    La mejor de estas con números de miles: gasta pocas llamadas a la vez y multiplica deprisa.""",
    "factorial_con_bucle": """El factorial, con un bucle.

    >>> factorial_con_bucle(5)
    120

    No se llama a sí misma, así que no le afecta el límite de llamadas de Python.""",
    "factorial_comprobando": """El factorial, que se niega si el número no es entero o es negativo.

    >>> factorial_comprobando(5)
    120

    Con -1 o con 2.5 da un ValueError que dice qué hace falta.""",
    "hanoi_con_pila": """Los movimientos de Hanoi, con una lista de lo que queda pendiente.

    >>> hanoi_con_pila(2, "A", "C", "B")
    ['AB', 'AC', 'BC']

    Para ver qué guarda Python cuando una función se llama a sí misma.""",
    "hanoi_si_hace_falta": """Los movimientos de Hanoi, o ninguno si la torre ya está en su sitio.

    >>> hanoi_si_hace_falta(2, "A", "A", "B")
    []

    Con dos palos distintos da lo mismo que hanoi.""",
    "hanoi_girando": """Los movimientos de Hanoi, decididos mirando los palos.

    >>> hanoi_girando(2, "A", "C", "B")
    ['AB', 'AC', 'BC']

    Un turno mueve el disco más chico, siempre hacia el mismo lado, y el siguiente, el único que
    se puede mover. Así se hace a mano.""",
    "hanoi_movimiento": """Qué toca en el movimiento número k, contando desde 1.

    >>> hanoi_movimiento(1000000, 64, "A", "C", "B")
    'AB'

    No calcula los anteriores, y por eso vale para torres enormes.""",
    "permutaciones_insertando": """Todos los órdenes, metiendo el primero en cada hueco.

    >>> permutaciones_insertando([1, 2, 3])[:4]
    [[1, 2, 3], [2, 1, 3], [2, 3, 1], [1, 3, 2]]

    Da los mismos que permutaciones, en otro orden.""",
    "permutaciones_una_tras_otra": """Todos los órdenes, sacando cada uno del anterior.

    >>> permutaciones_una_tras_otra([2, 1, 1])
    [[1, 1, 2], [1, 2, 1], [2, 1, 1]]

    Si hay elementos iguales, no repite órdenes. Empieza por la lista ordenada.""",
    "permutaciones_sin_repetir": """Los órdenes distintos de una lista con elementos iguales.

    >>> permutaciones_sin_repetir([1, 1, 2])
    [[1, 1, 2], [1, 2, 1], [2, 1, 1]]

    No abre las ramas repetidas. Si son todos distintos, es igual que permutaciones.""",
    "permutacion_numero": """El orden que hace el número k, contando desde 0, sin hacer los demás.

    >>> permutacion_numero(5, [1, 2, 3])
    [3, 2, 1]

    Con k al azar entre 0 y factorial(n) - 1, sirve para barajar.""",
    "subconjuntos_con_bucle": """Todas las maneras de elegir, con un bucle.

    >>> subconjuntos_con_bucle([1, 2])
    [[], [2], [1], [1, 2]]

    Da las mismas que subconjuntos y en el mismo orden.""",
    "subconjuntos_contando": """Todas las maneras de elegir, contando en binario.

    >>> subconjuntos_contando([1, 2])
    [[], [2], [1], [1, 2]]

    Cada una sale de su número, sin mirar las demás.""",
    "subconjuntos_cambiando_una": """Todas las maneras de elegir, cambiando una sola cosa cada vez.

    >>> subconjuntos_cambiando_una([1, 2])
    [[], [2], [1, 2], [1]]

    Es el código Gray. Conviene cuando meter o sacar algo cuesta trabajo.""",
    "subconjuntos_sin_repetir": """Las maneras distintas de elegir, si hay elementos iguales.

    >>> subconjuntos_sin_repetir([2, 2])
    [[], [2], [2, 2]]

    En lugar de preguntar cuál de los iguales entra, pregunta cuántos.""",
    "subconjunto_numero": """La manera de elegir que hace ese número, contando desde 0.

    >>> subconjunto_numero(5, [1, 2, 5])
    [1, 5]

    No hace las demás, y por eso vale para listas largas. Van de la 0 a la 2**n - 1.""",
    "determinante_comprobando": """El determinante, que se niega si la matriz no es cuadrada.

    >>> determinante_comprobando([[2, 1], [1, 3]])
    5

    Si las filas no miden lo mismo que el número de filas, da un ValueError.""",
    "determinante_exacto": """El determinante de una matriz con decimales, sin errores de redondeo.

    >>> determinante_exacto([[0.1, 0.7], [0.3, 2.1]], 1)
    0.0

    El segundo dato es cuántos decimales llevan los números, como mucho.""",
    "determinante_condensando": """El determinante de una matriz de enteros, en pocas llamadas.

    >>> determinante_condensando([[2, 1, 1], [1, 3, 2], [1, 0, 4]])
    19

    Mucho más rápido que determinante. Solo con enteros: divide con //.""",
    "determinante_saltando_ceros": """El determinante, sin mirar lo que se va a multiplicar por 0.

    >>> determinante_saltando_ceros([[2, 0], [1, 3]])
    6

    Conviene si la matriz tiene muchos ceros. Si no los tiene, tarda lo mismo.""",
    "determinante_con_permutaciones": """El determinante, sumando un producto por cada orden.

    >>> determinante_con_permutaciones([[2, 1], [1, 3]])
    5

    Para ver qué se está sumando. Es la más lenta de todas.""",
    "mergesort_de_uno_en_uno": """Una lista ordenada, separando cada vez un solo elemento.

    >>> mergesort_de_uno_en_uno([5, 2, 4])
    [2, 4, 5]

    Para ver por qué hay que partir por la mitad. Con unos mil elementos da un RecursionError.""",
    "mergesort_de_abajo_arriba": """Una lista ordenada, juntando trozos cada vez más largos.

    >>> mergesort_de_abajo_arriba([5, 2, 4])
    [2, 4, 5]

    Lo mismo que mergesort, con bucles y sin que la función se llame a sí misma.""",
    "mergesort_con_insercion": """Una lista ordenada, con la inserción en los trozos cortos.

    >>> mergesort_con_insercion([5, 2, 4])
    [2, 4, 5]

    La más rápida de estas. Hasta 8 elementos no parte: los ordena insercion.""",
    "mergesort_mirando_antes": """Una lista ordenada, que solo mezcla si hace falta.

    >>> mergesort_mirando_antes([1, 2, 4, 3])
    [1, 2, 3, 4]

    Conviene si la lista puede venir ya en orden, o casi.""",
    "mergesort_segun": """Una lista ordenada por lo que diga una función.

    >>> mergesort_segun(["10", "9", "100"], int)
    ['9', '10', '100']

    Es el key de sorted. Los que empatan se quedan en el orden en que estaban.""",
    "fibonacci_sin_apuntar": """De cuántas maneras se sube una escalera, sin apuntar nada.

    >>> fibonacci_sin_apuntar(6)
    8

    Para ver lo que cuesta repetir. Desde 30 tarda demasiado.""",
    "fibonacci_de_abajo_arriba": """De cuántas maneras se sube una escalera, desde el comienzo.

    >>> fibonacci_de_abajo_arriba(6)
    8

    La que conviene casi siempre: no se llama a sí misma y solo guarda dos números.""",
    "fibonacci_doblando": """De cuántas maneras se sube una escalera, saltando de la mitad al final.

    >>> fibonacci_doblando(100, {})
    354224848179261915075

    Con números enormes hace muy pocas llamadas. vistos se da vacío: {}.""",
    "fibonacci_comprobando": """De cuántas maneras se sube una escalera. Con negativos, avisa.

    >>> fibonacci_comprobando(6, {})
    8

    Con menos de 0 da un ValueError.""",
    "fibonacci_por_tramos": """De cuántas maneras se sube una escalera de miles de peldaños.

    >>> fibonacci_por_tramos(6, {})
    8

    Usa fibonacci, y le llena el cuaderno poco a poco para que no se quede sin espacio.""",
    "fibonacci_con_su_cuaderno": """De cuántas maneras se sube una escalera, con su cuaderno.

    >>> fibonacci_con_su_cuaderno(6)
    8

    La que conviene dar a otra persona: no hay nada que pueda llegar mal escrito.""",
    "particiones_sin_apuntar": """De cuántas maneras se reparte un grupo en mesas, sin apuntar nada.

    >>> particiones_sin_apuntar(5, 5)
    7

    Encuentra cada reparto uno a uno. Desde unas 50 personas no termina.""",
    "particiones_por_tamanos": """De cuántas maneras se reparte un grupo, tamaño a tamaño.

    >>> particiones_por_tamanos(5, 5)
    7

    Sin llamadas y con una sola fila. Aguanta grupos de cientos de personas.""",
    "particiones_de_euler": """De cuántas maneras se reparte un grupo en mesas de cualquier tamaño.

    >>> particiones_de_euler(5)
    7

    Cada número sale de unos pocos anteriores, sumando y restando. No admite un tope.""",
    "particiones_comprobando": """De cuántas maneras se reparte un grupo, con cualquier tope.

    >>> particiones_comprobando(5, -1, {})
    0

    Lo mismo que particiones, que con un tope negativo no termina.""",
    "monedas_la_mayor_primero": """Con cuántas monedas se paga, cogiendo siempre la mayor que cabe.

    >>> monedas_la_mayor_primero(6, [1, 3, 4])
    3

    No siempre es lo mínimo: aquí bastan dos. Con las monedas de euro sí acierta.""",
    "monedas_por_rondas": """Con cuántas monedas se paga: hasta dónde se llega con una, con dos…

    >>> monedas_por_rondas(6, [1, 3, 4])
    2

    Conviene cuando hacen falta pocas monedas y son grandes.""",
    "monedas_en_centimos": """Con cuántas monedas se paga un precio con decimales.

    >>> monedas_en_centimos(0.3, [0.1, 0.2])
    2

    Lo pasa todo a céntimos. Lo que no llega a un céntimo se redondea.""",
    "monedas_de_una_vez": """Con cuántas monedas se paga una cantidad muy grande.

    >>> monedas_de_una_vez(1000000, [1, 5, 10, 25])
    40000

    Da de una vez las mayores que seguro hacen falta, y usa monedas para el resto.""",
    "subsecuencia_sin_apuntar": """Lo más largo que comparten dos textos en orden, sin apuntar nada.

    >>> subsecuencia_sin_apuntar("ABCD", "BXDA")
    'BD'

    Si los dos acaban igual, va deprisa. Si no, con veinte letras ya son demasiadas cuentas.""",
    "subsecuencia_en_dos_filas": """Lo más largo que comparten dos textos, con solo dos filas.

    >>> subsecuencia_en_dos_filas("ABCD", "BXDA")
    'BD'

    No tiene que volver por la tabla: en cada casilla lleva el texto.""",
    "subsecuencia_sin_mayusculas": """Lo que comparten dos textos, sin mirar las mayúsculas.

    >>> subsecuencia_sin_mayusculas("Casa", "casa")
    'casa'

    La respuesta sale en minúsculas.""",
    "subsecuencia_recortando": """Lo que comparten dos textos largos y casi iguales.

    >>> subsecuencia_recortando("ABCD", "ABXD")
    'ABD'

    Quita antes el comienzo y el final que coinciden, como hacen diff y git.""",
    "distancia_sin_apuntar": """Cuántos toques hay de una palabra a otra, sin recordar nada.

    >>> distancia_sin_apuntar("cero", "perro")
    2

    Para ver lo que ahorra @cache. Con palabras de diez letras puede no terminar.""",
    "distancia_sin_tildes": """Cuántos toques hay entre dos palabras, sin contar las tildes.

    >>> distancia_sin_tildes("Árbol", "arbol")
    0

    Para buscar un nombre en una lista. La ñ no es una n.""",
    "distancia_con_tabla": """Cuántos toques hay de un texto a otro, rellenando una tabla.

    >>> distancia_con_tabla("cero", "perro")
    2

    Aguanta textos largos: no se llama a sí misma.""",
    "distancia_con_tope": """Cuántos toques hay de una palabra a otra. Si pasan del tope, infinito.

    >>> distancia_con_tope("cero", "perro")
    2
    >>> distancia_con_tope("sol", "mar")
    inf

    La que conviene para buscar en una lista larga: con las que están lejos se rinde enseguida.""",
    "sumar_fracciones": """La suma de a/b y c/d, simplificada: el numerador y el denominador.

    >>> sumar_fracciones(1, 3, 1, 6)
    [1, 2]

    Sin clase: los cuatro números van sueltos. Para una sola suma, basta.""",
    "FraccionPerezosa": """Una fracción que solo se simplifica cuando se le pide.

    >>> FraccionPerezosa(1, 3) + FraccionPerezosa(1, 6)
    9/18
    >>> (FraccionPerezosa(1, 3) + FraccionPerezosa(1, 6)).simplificada()
    1/2

    Hace menos divisiones, pero los números crecen con cada suma.""",
    "FraccionConEnteros": """Una fracción a la que también se le puede sumar un entero.

    >>> FraccionConEnteros(1, 2) + 1
    3/2

    Solo suma. El entero tiene que ir detrás: 1 + FraccionConEnteros(1, 2) falla.""",
    "FraccionDeEnteros": """Una fracción que no se deja crear con decimales.

    >>> FraccionDeEnteros(1, 3) + FraccionDeEnteros(1, 6)
    1/2

    Con FraccionDeEnteros(0.1, 1) da TypeError, en lugar de números sin sentido. Solo suma.""",
    "PolinomioLimpio": """Un polinomio sin los ceros que le sobran delante.

    >>> PolinomioLimpio([0, 0, 3, 1])
    PolinomioLimpio([3, 1])

    Se multiplica, pero no se usa como función. Guarda su propia copia de la lista.""",
    "multiplicar_de_golpe": """El producto de dos polinomios largos, con una sola multiplicación.

    >>> multiplicar_de_golpe([1, 2], [1, 3])
    [1, 5, 6]

    Escribe cada lista como un número enorme. Solo con enteros que no sean negativos.""",
    "multiplicar_por_columnas": """El producto de dos polinomios, coeficiente a coeficiente.

    >>> multiplicar_por_columnas([1, 2], [1, 3])
    [1, 5, 6]

    Los mismos productos que la oficial, en otro orden.""",
    "karatsuba": """El producto de dos polinomios, con tres productos donde harían falta cuatro.

    >>> karatsuba([1, 2], [1, 3])
    [1, 5, 6]

    Las dos listas tienen que medir lo mismo: 1, 2, 4, 8… Conviene con listas largas.""",
    "dividir_recursivo": """El cociente y el resto de dos polinomios, llamándose a sí misma.

    >>> dividir_recursivo([1, 5, 6], [1, 2])
    ([1.0, 3.0], [0.0])

    Hace un paso de la división y le deja el resto a la siguiente llamada.""",
    "dividir_en_su_sitio": """El cociente y el resto de dos polinomios, en una sola lista.

    >>> dividir_en_su_sitio([1, 5, 6], [1, 2])
    ([1.0, 3.0], [0.0])

    Hace menos restas. El divisor no puede ser más largo que el dividendo.""",
    "dividir_sin_ceros": """Como dividir, quitando antes los ceros que le sobran delante al divisor.

    >>> dividir_sin_ceros([1, 5, 6], [0, 1, 2])
    ([1.0, 3.0], [0.0])

    Entre un divisor que es todo ceros da ZeroDivisionError, como debe ser.""",
    "dividir_exacto": """Como dividir, con fracciones en lugar de decimales.

    >>> dividir_exacto([1, 5, 6], [1, 2])
    ([Fraction(1, 1), Fraction(3, 1)], [Fraction(0, 1)])

    El resto es 0 si de verdad es 0. Tarda bastante más.""",
    "interseccion_con_listas": """Lo que está en las dos listas, comparando cada uno con todos.

    >>> interseccion_con_listas([3, 1, 2], [2, 3, 5])
    [3, 2]

    Con listas largas tarda muchísimo. Vale para lo que no se puede guardar en un conjunto.""",
    "interseccion_ordenada": """Lo que está en las dos listas, si las dos vienen ordenadas.

    >>> interseccion_ordenada([1, 2, 3], [2, 3, 5])
    [2, 3]

    Las recorre una sola vez y no guarda nada más. Sin repetidos.""",
    "interseccion_de_filas": """Las filas que están en las dos tablas, como tuplas.

    >>> interseccion_de_filas([[1, 2], [3, 4]], [[3, 4]])
    {(3, 4)}

    Una lista no puede estar en un conjunto. Una tupla, sí.""",
    "interseccion_en_orden": """Lo de la primera lista que está en la segunda, en su orden.

    >>> interseccion_en_orden([3, 1, 2, 3], [2, 3, 5])
    [3, 2, 3]

    Devuelve una lista, y conserva también las veces que se repite.""",
    "clases_con_ejemplo": """Reparte en grupos comparando con uno solo de cada grupo.

    >>> clases_con_ejemplo([1, 2, 3, 4], lambda x, y: x % 2 == y % 2)
    [{1, 3}, {2, 4}]

    Con pocos grupos compara mucho menos. La relación tiene que ser de equivalencia.""",
    "clases_por_etiqueta": """Reparte en grupos por una etiqueta: la que da la función.

    >>> clases_por_etiqueta([1, 2, 3, 4], lambda x: x % 2)
    [{1, 3}, {2, 4}]

    Mira cada elemento una sola vez. Es lo que conviene cuando hay una etiqueta.""",
    "clases_revisadas": """Como clases, pero se niega si la relación no sirve para repartir.

    >>> clases_revisadas([1, 2, 3, 4], lambda x, y: x % 2 == y % 2)
    [{1, 3}, {2, 4}]

    Comprobarlo mira todos los tríos: con cien elementos ya se nota.""",
    "clases_en_cadena": """Reparte en grupos: van juntos también los unidos a través de otros.

    >>> clases_en_cadena([1, 2, 3, 5], lambda x, y: abs(x - y) <= 1)
    [{1, 2, 3}, {5}]

    Siempre sale un reparto, y no depende del orden. La relación tiene que valer al revés.""",
    "determinante_de_lo_escrito": """El determinante, leyendo 0.1 como una décima justa.

    >>> determinante_de_lo_escrito([[0.1, 0.7], [0.3, 2.1]]) == 0
    True

    Para números escritos a mano. Si salen de una cuenta, ya no son justos.""",
    "determinante_rapido_comprobando": """El determinante, mirando antes que la tabla sea cuadrada.

    >>> determinante_rapido_comprobando([[4, 2], [2, 3]]) == 8
    True

    Si no lo es, da ValueError en lugar de un número sin sentido.""",
    "determinante_con_euclides": """El determinante de una tabla de enteros, sin una sola fracción.

    >>> determinante_con_euclides([[4, 2], [2, 3]])
    8

    Resta filas como el algoritmo de Euclides. Solo con enteros.""",
    "determinante_con_decimales": """El determinante, con decimales y eligiendo el número mayor.

    >>> round(determinante_con_decimales([[4, 2], [2, 3]]), 9)
    8.0

    Es como lo hacen las librerías. Muy rápido, y casi exacto.""",
    "rango_con_margen": """Cuántas filas dicen algo nuevo, si las diferencias pequeñas no cuentan.

    >>> rango_con_margen([[1.0, 2.001], [2.0, 4.0]], 0.01)
    1

    El margen lo pones tú: lo que puede fallar una medida.""",
    "rango_hacia_abajo": """Cuántas filas dicen algo nuevo, haciendo ceros solo por debajo.

    >>> rango_hacia_abajo([[1, 2], [2, 4]])
    1

    Menos trabajo que escalonar, pero no da la tabla limpia.""",
    "rango_de_una_en_una": """Cuántas filas dicen algo nuevo, mirándolas según llegan.

    >>> rango_de_una_en_una([[1, 2], [2, 4]])
    1

    Sirve cuando las filas no están todas desde el principio.""",
    "mejor_solucion": """La que menos falla, cuando ninguna cumple todas las condiciones.

    >>> mejor_solucion([[1], [1], [1]], [4, 5, 9]) == [6]
    True

    Son los mínimos cuadrados. Da algo aunque falle mucho: mira después cuánto.""",
    "resolver_hacia_atras": """Resuelve un sistema haciendo ceros solo hacia abajo.

    >>> resolver_hacia_atras([[2, 1], [1, 3]], [7, 11]) == [2, 3]
    True

    Menos trabajo que resolver, pero pide que haya una solución y solo una.""",
    "resolver_por_vueltas": """Se acerca a la solución de un sistema, corrigiendo una y otra vez.

    >>> [round(x, 6) for x in resolver_por_vueltas([[2, 1], [1, 3]], [7, 11])]
    [2.0, 3.0]

    En cada fila, el de la diagonal tiene que pesar más que los demás juntos. Si no, puede
    alejarse en lugar de acercarse.""",
    "inversa_comprobando": """La inversa, mirando antes que la tabla sea cuadrada.

    >>> inversa_comprobando([[2, 1], [1, 1]]) == [[1, -1], [-1, 2]]
    True

    Si no lo es, da ValueError en lugar de una tabla sin sentido.""",
    "inversa_por_columnas": """La inversa, con un sistema por cada columna.

    >>> inversa_por_columnas([[2, 1], [1, 1]]) == [[1, -1], [-1, 2]]
    True

    Se entiende mejor, y repite las mismas restas una vez por columna.""",
    "inversa_con_determinantes": """La inversa, tapando una fila y una columna cada vez.

    >>> inversa_con_determinantes([[2, 1], [1, 1]]) == [[1, -1], [-1, 2]]
    True

    La mejor para tablas de 2 por 2. Con las grandes, demasiado trabajo.""",
    "potencia_con_vuelta": """Como potencia_matriz, y con un número negativo va hacia atrás.

    >>> potencia_con_vuelta([[1, 1], [1, 0]], -1) == [[0, 1], [1, -1]]
    True

    Para ir hacia atrás la tabla tiene que tener inversa. Si no, da ValueError.""",
    "potencia_matriz_de_una_en_una": """La potencia de una tabla, un producto detrás de otro.

    >>> potencia_matriz_de_una_en_una([[1, 1], [1, 0]], 10)
    [[89, 55], [55, 34]]

    Lenta con números grandes, pero pasa por todos los pasos.""",
    "potencia_matriz_recursiva": """La potencia de una tabla, preguntando por la mitad.

    >>> potencia_matriz_recursiva([[1, 1], [1, 0]], 10)
    [[89, 55], [55, 34]]

    Los mismos productos que la oficial, escritos de otra manera.""",
    "cesar_con_alfabeto": """Como cesar, con la Ñ, y también con minúsculas y tildes.

    >>> cesar_con_alfabeto("mañana", 3)
    'ODQDPD'

    Pasa todo a mayúsculas y quita las tildes. El alfabeto se puede cambiar.""",
    "cesar_buscando": """Como cesar, buscando cada letra en el alfabeto escrito.

    >>> cesar_buscando("VOY YA", 3)
    'YRB BD'

    El alfabeto está a la vista, y se puede cambiar por otro.""",
    "cesar_con_tabla": """Como cesar, preparando antes en qué se convierte cada letra.

    >>> cesar_con_tabla("VOY YA", 3)
    'YRB BD'

    Con textos largos conviene: la cuenta se hace una sola vez.""",
    "euclides_ordenado": """Como euclides_extendido, sin negativos en el divisor ni en x.

    >>> euclides_ordenado(7, 5)
    (1, 3, -4)
    >>> euclides_ordenado(-6, 4)
    (2, 1, 2)

    La x es siempre la más chica que vale sin ser negativa.""",
    "euclides_extendido_recursivo": """Como euclides_extendido, contestando a la vuelta.

    >>> euclides_extendido_recursivo(7, 5)
    (1, -2, 3)

    Lleva la misma cuenta, pero la hace al volver de cada llamada.""",
    "euclides_probando": """Lo mismo que euclides_ordenado, probando con x = 0, 1, 2…

    >>> euclides_probando(7, 5)
    (1, 3, -4)

    Se entiende enseguida, y con números grandes no termina.""",
    "inverso_a_saltos": """El inverso, dando saltos por el reloj hasta caer en el 1.

    >>> inverso_a_saltos(7, 26)
    15

    Es lo que significa, hecho tal cual. Con relojes grandes tarda demasiado.""",
    "todos_los_inversos": """Los inversos de todas las horas de un reloj, si tiene un número primo.

    >>> todos_los_inversos(7)
    [None, 1, 4, 5, 2, 3, 6]

    Cada uno sale de otro que ya está. El 0 no tiene.""",
    "todas_las_que_valen": """Todas las horas x de un reloj de m en las que a * x cae en b.

    >>> todas_las_que_valen(4, 2, 26)
    [7, 20]
    >>> todas_las_que_valen(4, 1, 26)
    []

    Para cuando a no se puede deshacer: puede haber varias, o ninguna.""",
    "potencia_modular_completa": """Como potencia_modular, con exponentes negativos y con m = 1.

    >>> potencia_modular_completa(7, -1, 26)
    15
    >>> potencia_modular_completa(5, 0, 1)
    0

    Si hay que deshacer y no se puede, da ValueError.""",
    "potencia_y_resto": """El resto de una potencia, calculándola entera antes.

    >>> potencia_y_resto(3, 13, 100)
    23

    Con exponentes de unas pocas cifras funciona. Con más, los números no caben.""",
    "potencia_por_bits": """Como potencia_modular, leyendo el exponente en binario.

    >>> potencia_por_bits(3, 13, 100)
    23

    Hace los mismos cuadrados, y siempre multiplica por la base del principio.""",
    "desde_restos_cualquiera": """Como desde_restos, también si los módulos comparten divisores.

    >>> desde_restos_cualquiera([2, 4], [4, 6])
    10
    >>> print(desde_restos_cualquiera([1, 2], [4, 6]))
    None

    Si las condiciones se contradicen, no devuelve nada.""",
    "desde_restos_a_saltos": """Como desde_restos, probando a saltos en lugar de calcularlos.

    >>> desde_restos_a_saltos([2, 3, 2], [3, 5, 7])
    23

    No necesita inversos. Con módulos grandes tarda demasiado.""",
    "desde_restos_por_piezas": """Como desde_restos, sumando una pieza por cada condición.

    >>> desde_restos_por_piezas([2, 3, 2], [3, 5, 7])
    23

    Las piezas se pueden guardar: sirven para otros restos con los mismos módulos.""",
    "azar_por_arriba": """Números al azar desde 0 hasta el que digas, sin llegar a él.

    >>> azar_por_arriba(1, 6, 6)
    [3, 1, 1, 3, 5, 1]

    Usa la parte alta de cada número, que se repite mucho menos que la última cifra.""",
    "azar_del_centro": """Números de cuatro cifras: se eleva al cuadrado y se coge el centro.

    >>> azar_del_centro(1234, 4)
    [5227, 3215, 3362, 3030]

    El primero que se inventó. Se atasca enseguida en 0 o en un ciclo corto.""",
    "azar_mezclando": """Números al azar moviendo y cruzando las cifras binarias.

    >>> azar_mezclando(1, 3)
    [270369, 67634689, 2647435461]

    La última cifra ya no se repite. La semilla no puede ser 0. Tampoco sirve para secretos.""",
    "es_primo_fermat": """Dice si un número parece primo, con la prueba de Fermat.

    >>> es_primo_fermat(97)
    True
    >>> es_primo_fermat(29341)
    True

    Hay números que la engañan: 29341 es 13 * 37 * 61.""",
    "es_primo_al_azar": """Dice si un número es primo, con testigos que nadie conoce de antemano.

    >>> es_primo_al_azar(341550071728321)
    False

    Llama a 20 testigos. Falla menos de una vez en un billón.""",
    "es_primo_seguro": """Dice si un número es primo, sin ninguna duda, hasta 24 cifras.

    >>> es_primo_seguro(2**61 - 1)
    True

    Usa trece testigos que nunca se equivocan juntos. Con más cifras da ValueError.""",
    "crear_claves_probando": """Las dos claves de RSA, buscando la que abre uno por uno.

    >>> crear_claves_probando(5, 11)
    ((55, 3), (55, 27))

    Con primos de cuatro cifras ya tarda demasiado. Úsala solo para ver por qué.""",
    "crear_claves_estandar": """Las dos claves de RSA, como las crean los programas de verdad.

    >>> crear_claves_estandar(1000003, 1000033)
    ((1000036000099, 65537), (1000036000099, 149902609889))

    Comprueba que los dos sean primos y distintos. Si no, da ValueError.""",
    "cifrar_por_trozos": """Cifra un mensaje de cualquier largo, partiéndolo en trozos que quepan.

    >>> trozos = cifrar_por_trozos("HOY A LAS SEIS", (1000036000099, 5))
    >>> len(trozos)
    5

    Cada trozo lleva delante un byte al azar, y por eso da números distintos cada vez.
    Se lee con descifrar_por_trozos.""",
    "descifrar_por_trozos": """Lee un mensaje cifrado con cifrar_por_trozos.

    >>> trozos = cifrar_por_trozos("HOY A LAS SEIS", (1000036000099, 5))
    >>> descifrar_por_trozos(trozos, (1000036000099, 200006800013))
    'HOY A LAS SEIS'

    Hace falta la clave privada.""",
    "equilibrados_con_lista": """Dice si los paréntesis se cierran bien, con una lista por pila.

    >>> equilibrados_con_lista("(a[b]c)")
    True

    Es la oficial sin la clase Pila.""",
    "equilibrados_borrando": """Dice si los paréntesis se cierran bien, borrando parejas juntas.

    >>> equilibrados_borrando("(a[b]c)")
    True

    Muy lenta si hay muchos unos dentro de otros.""",
    "equilibrados_en_codigo": """Dice si los paréntesis se cierran bien, sin mirar entre comillas.

    >>> equilibrados_en_codigo('print(":)")')
    True

    También da False si unas comillas se quedan abiertas. No entiende las comillas triples ni los
    comentarios.""",
    "quien_queda_con_lista": """Quién queda en el corro, con una lista normal.

    >>> quien_queda_con_lista(["Ana", "Leo", "Eva", "Hugo"], 3)
    'Ana'

    Cada pop(0) mueve a todos los demás. Con miles de personas se nota.""",
    "quien_queda_sin_corro": """Quién queda en el corro, con una cuenta y sin corro.

    >>> quien_queda_sin_corro(["Ana", "Leo", "Eva", "Hugo"], 3)
    'Ana'

    La más rápida. Solo dice quién queda, y no en qué orden se van.""",
    "quien_queda_contando_mucho": """Quién queda en el corro, aunque se cuente hasta un millón.

    >>> quien_queda_contando_mucho(["Ana", "Leo", "Eva", "Hugo"], 1000000000)
    'Leo'

    No da vueltas enteras: solo lo que sobra.""",
    "ColaQueCrece": """Una cola que se hace más grande cuando se llena, y avisa si está vacía.

    >>> cola = ColaQueCrece()
    >>> for persona in ["Ana", "Leo", "Eva"]:
    ...     cola.poner(persona)
    >>> cola.quitar()
    'Ana'

    Al crecer lo copia todo, pero cada vez hace falta la mitad de veces. Vacía, quitar da
    IndexError.""",
    "ordenar_con_nodo_falso": """Ordena enlazando, con un nodo de mentira delante.

    >>> ordenar_con_nodo_falso([5, 2, 8])
    [2, 5, 8]

    Con él no hace falta mirar aparte si uno va el primero.""",
    "ordenar_con_posiciones": """Ordena enlazando, con las flechas apuntadas en una lista.

    >>> ordenar_con_posiciones([5, 2, 8])
    [2, 5, 8]

    No crea ningún objeto: una flecha es la posición del siguiente.""",
    "ordenar_con_dedo": """Ordena enlazando, y empieza a buscar donde puso el último.

    >>> ordenar_con_dedo([5, 2, 8])
    [2, 5, 8]

    Con números que ya vienen casi en orden es muy rápida. Desordenados, igual de lenta.""",
    "contar_buscando": """Cuántas veces sale cada palabra, buscándola en una lista.

    >>> contar_buscando(["sol", "mar", "sol"])
    [['sol', 2], ['mar', 1]]

    Las da en el orden en que salieron. Con muchas palabras distintas tarda mucho.""",
    "contar_ordenando": """Cuántas veces sale cada palabra, ordenándolas primero.

    >>> contar_ordenando(["sol", "mar", "sol"])
    [['mar', 1], ['sol', 2]]

    Las da por orden alfabético.""",
    "contar_a_saltos": """Cuántas veces sale cada palabra, con una sola en cada casilla.

    >>> sorted(contar_a_saltos(["sol", "mar", "sol"], 10))
    [['mar', 1], ['sol', 2]]

    Hacen falta, por lo menos, tantas casillas como palabras distintas. Si no, no acaba nunca.""",
    "TablaQueCrece": """Una tabla que se hace más grande al llenarse, y sirve también con números.

    >>> edades = TablaQueCrece()
    >>> edades.poner("Ana", 34)
    >>> edades.buscar("Ana")
    34

    Elige la casilla con hash, como los diccionarios de Python.""",
    "contar_con_tabla_que_crece": """Cuántas veces sale cada cosa, sin decir cuántas casillas.

    >>> sorted(contar_con_tabla_que_crece(["sol", "mar", "sol"]))
    [['mar', 1], ['sol', 2]]

    El orden cambia cada vez que se abre Python. Sirve con todo lo que pueda ser clave de un
    diccionario.""",
    "ordenar_con_arbol_bajando": """Ordena con un árbol, bajando con un bucle.

    >>> ordenar_con_arbol_bajando([5, 2, 8, 2])
    [2, 5, 8]

    Insertar no se llama a sí misma. Recorrerlo, sí: con mil en orden falla igual.""",
    "ordenar_con_mitades": """Ordena sin repetidos, buscando el sitio por mitades en una lista.

    >>> ordenar_con_mitades([5, 2, 8, 2])
    [2, 5, 8]

    Pregunta lo mismo que un árbol. Meter uno obliga a mover los de detrás.""",
    "ordenar_con_arbol_barajando": """Ordena con un árbol, lleguen como lleguen y con repetidos.

    >>> ordenar_con_arbol_barajando([5, 2, 8, 2])
    [2, 2, 5, 8]

    Los baraja antes de meterlos, para que el árbol no salga torcido.""",
    "los_menores_ordenando": """Los más pequeños, ordenándolo todo.

    >>> los_menores_ordenando([9, 4, 7, 1, 8], 2)
    [1, 4]

    La más corta. Si los números caben en la memoria, suele bastar.""",
    "los_menores_de_paso": """Los más pequeños, guardando solo los que hacen falta.

    >>> los_menores_de_paso([9, 4, 7, 1, 8], 2)
    [1, 4]

    Sirve aunque los números lleguen de uno en uno y no quepan todos. Solo con números.""",
    "atender_por_llegada": """En qué orden se atiende: lo más urgente y, en empate, por llegada.

    >>> atender_por_llegada([(2, "Leo"), (1, "Zoe"), (2, "Ana")])
    ['Zoe', 'Leo', 'Ana']

    Cada persona es una pareja: urgencia y nombre. El 1 es lo más urgente.""",
    "reinas_probando": """Las reinas, poniéndolas todas y mirando al final si vale.

    >>> reinas_probando(4)
    [1, 3, 0, 2]

    A partir de nueve ya se nota la espera.""",
    "reinas_apuntando": """Las reinas, apuntando las columnas y las diagonales ocupadas.

    >>> reinas_apuntando(4, [], set())
    [1, 3, 0, 2]

    El último dato es lo que ya está ocupado: al empezar, nada.""",
    "reinas_revisando": """Las reinas, mirando antes si las que le dan ya se atacan.

    >>> print(reinas_revisando(5, [0, 1]))
    None

    Si se sabe que las que le dan valen, reinas hace lo mismo.""",
    "ataques": """Cuántas reinas atacan a la de esa fila si se pone en esa columna.

    >>> ataques([0, 1, 3], 0, 0)
    1

    Recibe dónde está la de cada fila: ataques(puestas, fila, columna).""",
    "reinas_arreglando": """Las reinas, todas al azar, moviendo una atacada cada vez.

    >>> reinas_arreglando(1, 7)
    [0]

    Sirve con cien. El segundo dato es la semilla. Con dos o tres no hay solución y no termina.""",
    "grafo_buscando": """Una red, releyendo todas las parejas para cada uno.

    >>> grafo_buscando([["Ana", "Leo"], ["Leo", "Eva"]])
    {'Ana': ['Leo'], 'Leo': ['Ana', 'Eva'], 'Eva': ['Leo']}

    Con miles de parejas tarda mucho más que grafo, y da lo mismo.""",
    "grafo_en_tabla": """Una red en una tabla de unos y ceros, con los nombres aparte.

    >>> grafo_en_tabla([["Ana", "Leo"], ["Leo", "Eva"]])
    (['Ana', 'Leo', 'Eva'], [[0, 1, 0], [1, 0, 1], [0, 1, 0]])

    Dice al momento si dos están unidos. Con miles de puntos ocupa muchísimo.""",
    "grafo_sin_repetir": """Una red en la que no importa que una pareja esté dos veces.

    >>> grafo_sin_repetir([["Ana", "Leo"], ["Leo", "Ana"]])
    {'Ana': {'Leo'}, 'Leo': {'Ana'}}

    Los vecinos van en un conjunto: no tienen orden.""",
    "grafo_con_todos": """Una red en la que también salen los que no están unidos a nadie.

    >>> grafo_con_todos(["Ana", "Leo", "Eva"], [["Ana", "Leo"]])
    {'Ana': ['Leo'], 'Leo': ['Ana'], 'Eva': []}

    Si en las parejas hay un nombre que no está en la lista, da KeyError.""",
    "distancias_corrigiendo": """A cuántos pasos está cada punto, repasando hasta que nada cambie.

    >>> distancias_corrigiendo({"A": ["B"], "B": ["A", "C"], "C": ["B"]}, "A")
    {'A': 0, 'B': 1, 'C': 2}

    Repasa la red entera muchas veces. distancias mira a cada uno una vez.""",
    "distancias_por_dias": """A cuántos pasos está cada punto, paso a paso y sin cola.

    >>> distancias_por_dias({"A": ["B"], "B": ["A", "C"], "C": ["B"]}, "A")
    {'A': 0, 'B': 1, 'C': 2}

    Como distancias, no da a quien no se llega.""",
    "distancia_por_los_dos_lados": """Los pasos entre dos puntos, saliendo de los dos a la vez.

    >>> distancia_por_los_dos_lados({"A": ["B"], "B": ["A", "C"], "C": ["B"]}, "A", "C")
    2

    Solo para dos puntos, y con uniones en los dos sentidos. Si no se llega, None.""",
    "distancias_de_ida": """A cuántos pasos está cada punto, aunque a alguno le falte su lista.

    >>> distancias_de_ida({"A": ["B"]}, "A")
    {'A': 0, 'B': 1}

    Para redes de un solo sentido, como los enlaces de una página a otra.""",
    "recorrer_en_lista": """Lo mismo que recorrer, ya guardado en una lista.

    >>> recorrer_en_lista({"A": ["B", "C"], "B": ["A"], "C": ["A"]}, "A")
    ['A', 'C', 'B']

    Se puede usar las veces que haga falta. Hasta que no acaba con la red entera, no da nada.""",
    "recorrer_en_anchura": """Visita una red por cercanía: primero los vecinos, después los suyos.

    >>> list(recorrer_en_anchura({"A": ["B", "C"], "B": ["A"], "C": ["A"]}, "A"))
    ['A', 'B', 'C']

    Entrega de uno en uno, y se gasta: para usarlo dos veces, list.""",
    "recorrer_llamandose": """Visita una red hasta el fondo, llamándose a sí misma.

    >>> list(recorrer_llamandose({"A": ["B", "C"], "B": ["A"], "C": ["A"]}, "A", set()))
    ['A', 'B', 'C']

    El último dato son los visitados: al empezar, ninguno. Con un camino de mil puntos, falla.""",
    "componentes_pintando": """Los grupos de una red, pintando cada uno como su vecino.

    >>> componentes_pintando({1: [2], 2: [1], 3: []})
    [{1, 2}, {3}]

    En una red larga repasa muchas veces lo mismo. componentes, no.""",
    "componentes_uniendo": """Los grupos de una red, uniendo los de cada dos vecinos.

    >>> componentes_uniendo({1: [2], 2: [1], 3: []})
    [{1, 2}, {3}]

    La idea sirve también si las uniones van llegando de una en una.""",
    "componentes_ida_y_vuelta": """Los grupos en los que se puede ir y volver, con flechas.

    >>> componentes_ida_y_vuelta({1: [2], 2: [1, 3], 3: []})
    [{1, 2}, {3}]

    Todos los puntos tienen que estar en el diccionario, aunque su lista
    esté vacía. Si no, KeyError.""",
    "dijkstra_sin_monton": """Lo que cuesta llegar a cada punto, buscando el menor cada vez.

    >>> dijkstra_sin_monton({"A": {"B": 5, "C": 9}, "B": {"C": 3}, "C": {}}, "A")
    {'A': 0, 'B': 5, 'C': 8}

    Es como se publicó en 1959. Con pocos puntos, o con casi todos unidos, va incluso mejor.""",
    "dijkstra_minuto_a_minuto": """Lo que cuesta llegar a cada punto, con un reloj.

    >>> dijkstra_minuto_a_minuto({"A": {"B": 5, "C": 9}, "B": {"C": 3}, "C": {}}, "A")
    {'A': 0, 'B': 5, 'C': 8}

    Solo con números enteros, de 1 en adelante, y no muy grandes.""",
    "dijkstra_corrigiendo": """Lo que cuesta llegar a cada punto, aunque haya tramos negativos.

    >>> dijkstra_corrigiendo({"A": {"B": 4, "C": 3}, "B": {"C": -2}, "C": {}}, "A")
    {'A': 0, 'B': 4, 'C': 2}

    Si dando vueltas se gasta cada vez menos, no hay respuesta: ValueError.""",
    "dijkstra_hacia": """Lo que cuesta ir de un punto a otro, mirando primero hacia allí.

    >>> dijkstra_hacia({"A": {"B": 5}, "B": {"A": 5}}, "A", "B", lambda punto: 0)
    5

    El último dato es una función que dice lo que falta desde un punto, sin pasarse nunca. Si no se
    llega, None.""",
    "calcular_por_vueltas": """Lo que vale una cuenta, por vueltas, como en el papel.

    >>> calcular_por_vueltas("2 + 3 * 4")
    14.0

    Lee la cuenta entera muchas veces. Con una muy larga tarda mucho más que calcular.""",
    "calcular_partiendo": """Lo que vale una cuenta, partiéndola por el signo que se hace el último.

    >>> calcular_partiendo("2 + 3 * 4")
    14.0

    Se llama a sí misma por cada signo. Con unos mil signos seguidos no llega al final.""",
    "calcular_sin_espacios": """Lo que vale una cuenta, aunque esté todo pegado.

    >>> calcular_sin_espacios("2+3*4")
    14.0

    Separa todos los signos, también el de un número negativo: con -3 falla.""",
    "calcular_con_aviso": """Lo que vale una cuenta, si está bien escrita. Si no, ValueError.

    >>> calcular_con_aviso("( 2 + 3 ) * 4")
    20.0

    Dice qué es lo que no esperaba. Las cosas van separadas por espacios.""",
    "leer_partiendo": """Una fórmula como árbol, partiéndola por el signo que se hace el último.

    >>> leer_partiendo("2 * x + 3")
    ( ( 2 * x ) + 3 )

    Empieza por arriba. Con unos mil signos seguidos no llega al final.""",
    "leer_en_listas": """Una fórmula como listas dentro de listas, sin clases.

    >>> leer_en_listas("2 * x + 3")
    [[2, '*', 'x'], '+', 3]

    derivar y simplificar no entienden estas listas.""",
    "escribir_formula": """El texto de una fórmula, solo con los paréntesis que hacen falta.

    >>> escribir_formula(Producto(2, Suma("x", 3)))
    '2 * ( x + 3 )'

    Al volver a leerlo, el árbol puede tener otra forma, pero vale lo mismo.""",
    "leer_con_restas": """Una fórmula con restas: las guarda como sumas de algo por -1.

    >>> leer_con_restas("x - 3")
    ( x + ( -1 * 3 ) )

    El signo tiene que llevar un espacio a cada lado.""",
    "derivar_con_match": """La derivada de una fórmula, con un caso por cada regla.

    >>> derivar_con_match(leer_formula("x * x"), "x")
    ( ( 1 * x ) + ( x * 1 ) )

    Da lo mismo que derivar. match existe desde Python 3.10.""",
    "cambio_de_cerca": """Cuánto cambia una fórmula en un punto, mirándola muy de cerca.

    >>> round(cambio_de_cerca(leer_formula("x * x"), "x", 5), 6)
    10.0

    Es casi exacto, y no del todo. La fórmula no puede tener otras letras.""",
    "valor_y_cambio": """Lo que vale una fórmula en un punto y cuánto cambia, a la vez.

    >>> valor_y_cambio(leer_formula("x * x + y"), "x", {"x": 5, "y": 1})
    (26, 10)

    Hay que decir lo que vale cada letra. No da la fórmula de la derivada, solo su valor ahí.""",
    "derivar_con_aviso": """La derivada de una fórmula. Si llega un texto sin leer, ValueError.

    >>> derivar_con_aviso(leer_formula("3 * x"), "x")
    ( ( 0 * x ) + ( 3 * 1 ) )

    Solo mira lo que recibe, y no cada parte.""",
    "simplificar_por_vueltas": """La fórmula sin lo que sobra, repitiendo hasta que nada cambie.

    >>> simplificar_por_vueltas(leer_formula("1 * x + 0 * 5"))
    'x'

    Mira muchas veces lo mismo. Da lo mismo que simplificar.""",
    "simplificar_con_reglas": """La fórmula sin lo que sobra, con las reglas en una tabla.

    >>> simplificar_con_reglas(leer_formula("1 * x + 0 * 5"))
    'x'

    Para añadir una regla se añade una fila. Da lo mismo que simplificar.""",
    "simplificar_numeros_delante": """La fórmula más corta, con los números juntos y delante.

    >>> simplificar_numeros_delante(leer_formula("2 * x * 3"))
    ( 6 * x )

    Cambia el orden: los números van primero. No junta x + x.""",
    "en_potencias": """Los números de una fórmula con una letra, como los de un polinomio.

    >>> en_potencias(leer_formula("( x + 1 ) * ( x + 1 )"), "x")
    [1, 2, 1]

    El primero es el de la potencia mayor. Dos fórmulas que valen siempre lo mismo dan la misma
    lista. Con más letras no sirve.""",
    "barajar_a_lo_loco": """La lista en otro orden, cambiando cada una por una cualquiera.

    >>> barajar_a_lo_loco(["A", "B", "C", "D"], 7)
    ['A', 'B', 'D', 'C']

    No la uses: unos órdenes salen casi el doble que otros.""",
    "barajar_ordenando": """La lista en otro orden, dando un número al azar a cada una y ordenando.

    >>> barajar_ordenando(["A", "B", "C", "D"], 7)
    ['D', 'B', 'A', 'C']

    Es lo que se hace en una hoja de cálculo.""",
    "barajar_en_secreto": """Una baraja que nadie puede repetir ni adivinar.

    >>> sorted(barajar_en_secreto(["A", "B", "C", "D"]))
    ['A', 'B', 'C', 'D']

    No admite semilla. Para juegos con dinero.""",
    "barajar_repartiendo": """La lista en otro orden, con los iguales bien repartidos por toda ella.

    >>> barajar_repartiendo(["a", "a", "a", "b", "b", "b"], 4)
    ['b', 'a', 'b', 'a', 'b', 'a']

    Ya no todos los órdenes son posibles. Es lo que se espera de una lista de canciones.""",
    "quickselect_con_el_primero": """El valor de un puesto, partiendo siempre por el primero.

    >>> quickselect_con_el_primero([52, 47, 61], 0)
    47

    Con una lista ya ordenada es lentísimo.""",
    "quickselect_en_su_sitio": """El valor de un puesto, moviendo los datos en una sola lista.

    >>> quickselect_en_su_sitio([52, 47, 61], 0)
    47

    No hace listas nuevas en cada vuelta. Con muchos datos iguales es lento.""",
    "quickselect_seguro": """El valor de un puesto, partiendo siempre por un sitio que no es malo.

    >>> quickselect_seguro([52, 47, 61, 39, 58, 44, 70], 2)
    47

    No usa el azar. Casi siempre tarda más que quickselect.""",
    "quickselect_por": """Quién ocupa un puesto, según la medida que le des.

    >>> quickselect_por(["pera", "uva", "melón"], 0, len)
    'uva'

    quickselect_por(lista, k, medida). Si hay empate, devuelve uno cualquiera de ellos.""",
    "quickselect_sin_huecos": """El valor de un puesto, sin contar los huecos (nan).

    >>> quickselect_sin_huecos([3.0, float("nan"), 1.0], 0)
    1.0

    Solo con números.""",
    "estimar_pi_con_margen": """Cuánto vale π, y cuánto se puede equivocar.

    >>> estimar_pi_con_margen(1000, 1)
    (3.112, 0.10513716754792284)

    Acierta 95 de cada 100 veces. Con muy pocos puntos, el margen tampoco es de fiar.""",
    "estimar_pi_repartiendo": """Cuánto vale π, con un punto al azar en cada casilla de una rejilla.

    >>> estimar_pi_repartiendo(1000, 1)
    3.1550468262226845

    Se equivoca mucho menos. Usa el mayor cuadrado que quepa: con 1000, son 31 por 31.""",
    "estimar_pi_en_rejilla": """Cuánto vale π, mirando el centro de cada casilla de una rejilla.

    >>> estimar_pi_en_rejilla(1000)
    3.1467221644120706

    Sin azar. Usa el mayor cuadrado que quepa: con 1000, son 31 por 31.""",
    "estimar_pi_por_alturas": """Cuánto vale π, con la altura media de un cuarto de círculo.

    >>> estimar_pi_por_alturas(1000, 1)
    3.099122100733299

    Hay que saber la altura en cada sitio. Con un dibujo cualquiera no se puede.""",
    "resumir_con_cuadrados": """La media, la desviación y la mediana, en una sola pasada.

    >>> resumir_con_cuadrados([12, 13, 15, 16, 19])
    (15.0, 2.449489742783178, 15)

    Si los números son muy grandes y se parecen mucho, la desviación sale mal.""",
    "resumir_al_vuelo": """La media y la desviación, dato a dato, sin tener que guardarlos.

    >>> resumir_al_vuelo([12, 13, 15, 16, 19])
    (15.0, 2.449489742783178)

    La mediana no se puede así. Sirve con un archivo que no cabe en la memoria.""",
    "resumir_con_pares": """Como resumir, con la mediana entre los dos de en medio si los hay.

    >>> resumir_con_pares([1, 2, 3, 4])
    (2.5, 1.118033988749895, 2.5)

    La mediana puede ser un número que no está entre los datos.""",
    "media_recortada": """La media sin los extremos: media_recortada(datos, fuera).

    >>> media_recortada([170, 172, 168, 1.71], 1)
    169.0

    Quita tantos por abajo como por arriba. Tienen que quedar datos.""",
    "paseo_de_golpe": """El mismo paseo, con todas las monedas echadas antes de andar.

    >>> paseo_de_golpe(6, 1)
    [0, -1, -2, -1, -2, -1, 0]

    Da lo mismo que paseo.""",
    "donde_acaba": """De cuántas maneras se llega a cada sitio en un paseo: donde_acaba(pasos).

    >>> donde_acaba(2)
    {-2: 1, 0: 2, 2: 1}

    Sin azar. Dividiendo entre 2 ** pasos salen las probabilidades.""",
    "distancia_tipica": """A cuánto del comienzo se acaba, repitiendo el paseo muchas veces.

    >>> distancia_tipica(100, 500, 1)
    10.259824559903546

    distancia_tipica(pasos, veces). Sale casi la raíz de los pasos.""",
    "final_de_paseo": """Dónde acaba un paseo, sin guardar por dónde pasa: final_de_paseo(pasos).

    >>> final_de_paseo(10000000, 1)
    1352

    Solo da el final. El camino no se puede recuperar.""",
    "encadenar_con_pesos": """Como encadenar, con cuántas veces viene cada cosa, sin repetirla.

    >>> encadenar_con_pesos({"sol": {"sol": 3, "nube": 1}, "nube": {"sol": 1}}, "sol", 5, 1)
    ['sol', 'sol', 'nube', 'sol', 'sol', 'sol']

    También sirve con probabilidades, como 0.75 y 0.25.""",
    "repartir_gente": """Qué parte de mucha gente está en cada sitio después de unos pasos.

    >>> repartir_gente({"sol": ["sol", "nube"], "nube": ["sol"]}, "sol", 3)
    {'sol': 0.625, 'nube': 0.375}

    Sin azar. Es lo que da encadenar, si se repite muchísimas veces.""",
    "encadenar_sin_atascarse": """Como encadenar. Si no hay por dónde seguir, salta a otro.

    >>> encadenar_sin_atascarse({"hola": ["mundo"]}, "hola", 3)
    ['hola', 'mundo', 'hola', 'mundo']

    El salto es inventado: en los datos no estaba.""",
    "encadenar_con_saltos": """Como encadenar, con un salto a cualquier sitio de vez en cuando.

    >>> len(encadenar_con_saltos({"ping": ["pong"], "pong": ["ping"]}, "ping", 10))
    11

    Salta 15 de cada 100 veces. Así se olvida siempre por dónde se empezó.""",
    "euler_sumando": """Como euler, diciendo cuánto mide el paso: euler_sumando(f, y, t0, t1, h).

    >>> len(euler_sumando(lambda t, y: 1, 0, 0, 1, 0.1))
    12

    A veces da un paso de más: con 0.1 salen once, y no diez. Con euler no pasa.""",
    "euler_de_golpe": """Lo mismo que euler, con accumulate en lugar de un bucle.

    >>> euler_de_golpe(lambda t, y: 2 * t, 0, 0, 3, 3)
    [0, 0.0, 2.0, 6.0]

    Da exactamente lo mismo que euler.""",
    "euler_hacia_atras": """Como euler, con el ritmo que hay al final de cada paso. No explota.

    >>> [round(y, 4) for y in euler_hacia_atras(lambda t, y: -3 * y, 1, 0, 3, 3)]
    [1, 0.25, 0.0625, 0.0156]

    En cada paso tiene que averiguar cuánto vale con newton, y por eso es más lento.""",
    "euler_afinado": """Como euler, juntando dos respuestas: con los pasos que pides y con el doble.

    >>> euler_afinado(lambda t, y: -0.1 * (y - 20), 90, 0, 20, 5)[-1]
    29.589185536000006

    Con el doble de pasos se equivoca cuatro veces menos.""",
    "runge_kutta_tres_octavos": """Como runge_kutta, mirando en otros sitios y con otros pesos.

    >>> runge_kutta_tres_octavos(lambda t, y: t, 0, 0, 2, 2)
    [0, 0.5, 2.0]

    Se equivoca igual de poco que la otra.""",
    "adams": """Como euler, pero aprovecha el ritmo del paso anterior: adams(f, y, t0, t1, pasos).

    >>> adams(lambda t, y: -0.1 * (y - 20), 90, 0, 20, 20)[-1]
    29.504843417794323

    Mira una sola vez por paso, y con el doble de pasos se equivoca cuatro veces menos.""",
    "runge_kutta_con_cuidado": """Como runge_kutta, eligiendo el tamaño de cada paso.

    >>> len(runge_kutta_con_cuidado(lambda t, y: -0.1 * (y - 20), 90, 0, 20, 0.0001))
    14

    runge_kutta_con_cuidado(f, y, t0, t1, margen). Da parejas: el momento, y cuánto vale.""",
    "runge_kutta_por_tramos": """Como runge_kutta, cuando el ritmo cambia de golpe.

    >>> abierto, cerrado = lambda t, y: 10, lambda t, y: 0
    >>> runge_kutta_por_tramos([(cerrado, 3), (abierto, 3.5)], 0, 0, 2)
    [0, 0.0, 0.0, 2.5, 5.0]

    Recibe parejas: cada función, y hasta cuándo vale.""",
    "soltar_pendulo": """Un péndulo de un metro: soltar_pendulo(angulo, velocidad, segundos, pasos).

    >>> [angulo for angulo, velocidad in soltar_pendulo(1, 0, 0.3, 3)]
    [1, 1.0, 0.9175358434888261, 0.7526075304664784]

    El ángulo va en radianes. Da parejas de ángulo y velocidad.""",
    "Numeros": """Una lista de números que se puede sumar a otra y multiplicar por un número.

    >>> (Numeros([1, 2]) + 10 * Numeros([3, 4])).valores
    [31, 42]

    Con ella, euler y runge_kutta valen también para varias cosas a la vez.""",
    "simular_con_euler": """Lo mismo que simular, usando euler sin cambiarle nada.

    >>> simular_con_euler(lambda t, estado: [estado[1], -10], [20, 0], 0, 1, 2)
    [[20, 0], [20.0, -5.0], [17.5, -10.0]]

    Por dentro, el estado es un objeto que sabe sumarse: Numeros.""",
    "simular_fino": """Como simular, mirando cuatro veces en cada paso: mucho más fino.

    >>> simular_fino(lambda t, estado: [estado[1], -10], [20, 0], 0, 1, 1)
    [[20, 0], [15.0, -10.0]]

    simular_fino(f, estado, t0, t1, pasos). Hace con varias cosas lo que runge_kutta con una.""",
    "simular_por_turnos": """Algo que se mueve, cambiando primero la velocidad y después el sitio.

    >>> simular_por_turnos(lambda t, sitio: [-10], [20], [0], 0, 1, 2)
    [[20], [17.5], [12.5]]

    simular_por_turnos(fuerza, sitio, velocidad, t0, t1, pasos). No gana ni pierde energía, así que
    sirve para mucho tiempo.""",
    "logistico_restando": """La misma cuenta que logistico, con los paréntesis quitados.

    >>> logistico_restando(2, 0.25, 2)
    [0.25, 0.375, 0.46875]

    Da lo mismo, hasta que los decimales se notan.""",
    "donde_se_queda": """Dónde se queda quieta la población de logistico, sin simular nada.

    >>> donde_se_queda(2.5)
    0.6

    Solo es cierto hasta r = 3. Después va y viene.""",
    "ricker": """Una población que crece y se estorba, y nunca baja de cero: ricker(r, x, pasos).

    >>> [round(x, 3) for x in ricker(2, 0.5, 3)]
    [0.5, 1.359, 0.663, 1.301]

    Aquí el 1 es donde se queda, y puede pasarse. Es la que se usa con peces de verdad.""",
    "logistico_con_cifras": """Como logistico, calculando con las cifras que pidas.

    >>> logistico_con_cifras(3.9, 0.2, 100, 60)[-1]
    0.4462483640256702

    logistico_con_cifras(r, x, pasos, cifras). Para el doble de años, el doble de cifras.""",
    "bifurcacion_por_anos": """Lo mismo que bifurcacion, con todas las r a la vez y año a año.

    >>> bifurcacion_por_anos(2, 3.2, 3)
    [(2.0, [0.5]), (2.6, [0.6154]), (3.2, [0.513, 0.7995])]

    Es la forma que se pasa a NumPy sin pensar.""",
    "desorden": """Cuánto se separan dos poblaciones casi iguales de logistico, de media cada año.

    >>> round(desorden(3.9), 2), round(desorden(3.2), 2)
    (0.47, -0.92)

    Si sale más de 0, hay caos. Si sale menos, se van juntando.""",
    "bifurcacion_con_paciencia": """Como bifurcacion, esperando más donde tarda en calmarse.

    >>> bifurcacion_con_paciencia(2.99, 3.2, 2)
    [(2.99, [0.6656]), (3.2, [0.513, 0.7995])]

    Espera cuatro veces más mientras salgan menos valores que antes.""",
    "bifurcacion_desde": """Como bifurcacion, empezando con la población que digas.

    >>> [len(valores) for r, valores in bifurcacion_desde(3.2, 4, 2, 0.3)]
    [2, 64]

    bifurcacion_desde(desde, hasta, columnas, x). Con r = 4, el 0.5 lleva justo al 0.""",
    "se_escapa_sin_complejos": """Lo mismo que se_escapa, con las dos partes de c por separado.

    >>> se_escapa_sin_complejos(0.5, 0.5, 50)
    5

    se_escapa_sin_complejos(a, b, vueltas). No hace falta ninguna raíz.""",
    "se_escapa_con_atajo": """Como se_escapa, sin dar vueltas donde ya se sabe que se queda.

    >>> se_escapa_con_atajo(-0.1 + 0.2j, 1000000)
    1000000

    Lo sabe en las dos manchas más grandes del mapa. En lo demás, hace lo mismo.""",
    "se_escapa_o_se_repite": """Como se_escapa, y para en cuanto un valor se repite.

    >>> se_escapa_o_se_repite(-1, 10**12)
    1000000000000

    Si se repite, no se va a escapar nunca. Así se pueden pedir muchísimas vueltas.""",
    "se_escapa_suave": """Como se_escapa, con decimales: cuánto de la última vuelta hacía falta.

    >>> round(se_escapa_suave(1, 50), 2), round(se_escapa_suave(1.2, 50), 2)
    (5.08, 4.71)

    Sirve para que los colores del mapa no salgan a escalones.""",
    "resolver_sin_cambiar": """Como resolver_estable, sin cambiar nunca el orden de las filas.

    >>> resolver_sin_cambiar([[1e-20, 1], [1, 1]], [1, 2])
    [0.0, 1.0]

    Ahí debería dar 1 y 1. Está para compararla, y no para usarla.""",
    "resolver_limpiando_todo": """Lo mismo que resolver_estable, haciendo ceros abajo y arriba.

    >>> resolver_limpiando_todo([[2, 1], [1, 3]], [7, 11])
    [2.0, 3.0]

    Al final cada fila tiene un solo número, y no hay que ir hacia atrás. Trabaja más.""",
    "resolver_con_escala": """Como resolver_estable, poniendo antes las filas a la misma escala.

    >>> resolver_con_escala([[1, 1e20], [1, 1]], [1e20, 2])
    [1.0, 1.0]

    Hace falta cuando una fila está en milímetros y otra en kilómetros.""",
    "resolver_repasando": """Como resolver_estable, y después mira cuánto falta y lo corrige.

    >>> resolver_repasando([[641, 640], [640, 639]], [1281, 1279])
    [1.0, 1.0]

    Lo que falta lo calcula con fracciones, sin redondear. Sirve cuando las filas son casi
    iguales.""",
    "ortogonalizar_de_golpe": """Como ortogonalizar, midiendo las sombras antes de restarlas.

    >>> ortogonalizar_de_golpe([[4, 3], [1, 7]])
    [[0.8, 0.6], [-0.6, 0.8]]

    Da lo mismo con flechas bien separadas. Con flechas casi iguales, sale peor.""",
    "ortogonalizar_sin_raices": """Flechas perpendiculares exactas, con fracciones.

    >>> [[str(x) for x in v] for v in ortogonalizar_sin_raices([[1, 2], [1, 1]])]
    [['1', '2'], ['2/5', '-1/5']]

    No las deja de largo 1. Sus ceros son ceros de verdad. Con muchas
    flechas las fracciones se hacen larguísimas.""",
    "ortogonalizar_dos_veces": """Como ortogonalizar, quitando las sombras dos veces.

    >>> ortogonalizar_dos_veces([[4, 3], [1, 7]])
    [[0.8, 0.6], [-0.5999999999999999, 0.8]]

    Con flechas casi iguales, lo que da sí es perpendicular. Cuesta el doble.""",
    "ortogonalizar_en_proporcion": """Como ortogonalizar, comparando lo que queda con lo que había.

    >>> ortogonalizar_en_proporcion([[1e-11, 0], [0, 1e-11]])
    [[1.0, 0.0], [0.0, 1.0]]

    Sirve aunque todas sean diminutas, o enormes.""",
    "minimos_tanteando": """Lo mismo que minimos_cuadrados, a tientas: mueve algo y mira si mejora.

    >>> [round(x, 6) for x in minimos_tanteando([[1, 0], [0, 1], [1, 1]], [2, 3, 6])]
    [2.333333, 3.333333]

    No sabe nada de matrices. Tarda mucho más.""",
    "minimos_bajando": """Lo mismo que minimos_cuadrados, dando pasos cuesta abajo.

    >>> [round(x, 6) for x in minimos_bajando([[1, 0], [0, 1], [1, 1]], [2, 3, 6], 100)]
    [2.333333, 3.333333]

    minimos_bajando(a, b, vueltas). Cuantas más vueltas, más cerca. Así aprenden las redes
    neuronales.""",
    "minimos_con_sombras": """Como minimos_cuadrados, sacando antes las sombras de cada columna.

    >>> [round(x, 9) for x in minimos_con_sombras([[1, 1], [1e-8, 0], [0, 1e-8]], [2, 1e-8, 1e-8])]
    [1.0, 1.0]

    Aguanta columnas casi iguales. Si una sobra, o es diminuta, lo dice con un ValueError.""",
    "minimos_con_freno": """Como minimos_cuadrados, pero prefiere las respuestas pequeñas.

    >>> [round(x, 3) for x in minimos_con_freno([[1, 1], [1, 1]], [2, 2], 0.01)]
    [1.0, 1.0]

    minimos_con_freno(a, b, freno). Con un freno mayor hace menos caso de los datos.""",
    "recta_de_una_pasada": """Lo mismo que ajustar_recta, apuntando solo cinco sumas.

    >>> recta_de_una_pasada([1, 2, 3], [5, 6, 10])
    (2.0, 2.5)

    No hace falta guardar los puntos. Con números muy grandes pierde cifras.""",
    "recta_con_minimos": """Lo mismo que ajustar_recta, con minimos_cuadrados.

    >>> [round(x, 9) for x in recta_con_minimos([1, 2, 3], [5, 6, 10])]
    [2.0, 2.5]

    Con una columna más, serviría para una parábola.""",
    "recta_por_medianas": """Una recta entre puntos a la que no tuercen unos pocos datos malos.

    >>> recta_por_medianas([1, 2, 3, 4, 5], [2, 4, 6, 8, 1000])
    (0.0, 2.0)

    Es la cuesta del medio de todas las parejas. Con muchos puntos tarda.""",
    "ajustar_crecimiento": """Dónde empieza y por cuánto se multiplica cada vez algo que se dispara.

    >>> [round(x, 9) for x in ajustar_crecimiento([0, 1, 2, 3], [5, 10, 20, 40])]
    [5.0, 2.0]

    ajustar_crecimiento(x, y). Todas las y tienen que ser mayores que 0.""",
    "autovalor_sin_encoger": """Lo mismo que autovalor_dominante, encogiendo solo al final.

    >>> autovalor_sin_encoger([[0, 4], [0.5, 1]], 60)[0]
    2.0

    Con cientos de vueltas los números no caben.""",
    "autovalor_doblando": """Lo mismo que autovalor_dominante, elevando la tabla al cuadrado.

    >>> round(autovalor_doblando([[0, 4], [0.5, 1]], 6)[0], 9)
    2.0

    autovalor_doblando(a, veces). 6 veces valen por 64 vueltas.""",
    "autovalor_con_signo": """Como autovalor_dominante, y dice si el número es negativo.

    >>> autovalor_con_signo([[-3, 0], [0, 1]], 50)[0]
    -3.0

    Lo sabe porque la flecha se da la vuelta cada vez.""",
    "autovalor_desde": """Como autovalor_dominante, empezando con la flecha que digas.

    >>> [round(x, 9) for x in autovalor_desde([[2, -1], [-1, 2]], 50, [1, 0])[1]]
    [0.707106781, -0.707106781]

    autovalor_desde(a, vueltas, v). Una que no tenga nada de especial suele ir bien.""",
    "autovalor_si_para": """Como autovalor_dominante, y da None si la flecha no se queda quieta.

    >>> autovalor_si_para([[0, -1], [1, 0]], 1000) is None
    True

    En cuanto se para, termina. Las vueltas son un tope.""",
    "dft_con_senos": """Lo mismo que dft, con senos y cosenos.

    >>> [round(abs(x), 6) for x in dft_con_senos([6, 1, 0, 1])]
    [8.0, 6.0, 4.0, 6.0]

    Cada número lleva en la parte real lo que hay de coseno, y en la otra, de seno.""",
    "cuanto_suena": """Cuánto hay de una sola onda en una señal: cuanto_suena(senal, k).

    >>> round(cuanto_suena([6, 1, 0, 1], 2), 6)
    4.0

    Es abs(dft(senal)[k]), sin calcular las demás.""",
    "dft_con_ventana": """Como dft, apagando poco a poco el principio y el final de la señal.

    >>> [round(abs(x), 6) for x in dft_con_ventana([4, -4, 4, -4, 4, -4, 4, -4])]
    [0.0, 0.0, 0.0, 16.0, 32.0, 16.0, 0.0, 0.0]

    Una nota que no da vueltas enteras se reparte menos. A cambio, cada una ocupa tres sitios.""",
    "dft_limpia": """Como dft, con ceros de verdad donde no hay nada.

    >>> dft_limpia([1, 1, 1, 1])
    [(4+0j), 0, 0, 0]

    Llama nada a lo que es un billón de veces menor que la señal.""",
    "fft_de_cualquier_largo": """Como fft, con cualquier cantidad de medidas.

    >>> [round(abs(x), 6) for x in fft_de_cualquier_largo([1, 2, 3])]
    [6.0, 1.732051, 1.732051]

    Parte por la mitad mientras puede. Si el largo es impar, va igual de despacio que dft.""",
    "fft_con_tabla": """Lo mismo que fft, con los giros calculados una sola vez.

    >>> [round(abs(x), 6) for x in fft_con_tabla([6, 1, 0, 1])]
    [8.0, 6.0, 4.0, 6.0]

    El largo tiene que ser 1, 2, 4, 8, 16…""",
    "fft_sin_llamadas": """Lo mismo que fft, sin que la función se llame a sí misma.

    >>> [round(abs(x), 6) for x in fft_sin_llamadas([6, 1, 0, 1])]
    [8.0, 6.0, 4.0, 6.0]

    Empieza con grupos de uno y los junta de dos en dos. El largo tiene que ser 1, 2, 4, 8, 16…""",
}
