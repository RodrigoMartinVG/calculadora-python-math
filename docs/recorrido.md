# El recorrido, ficha por ficha

Las 91 fichas del recorrido principal, en orden. Es el guion del que sale cada una; el porqué de este orden y la forma de trabajar están en [plan.md](plan.md), y el laboratorio, en [laboratorio.md](laboratorio.md).

De cada ficha se dice:

- **Sabrás explicar por qué…** La idea que tiene que quedar. Si el dibujo no ayuda a explicarla, no sirve.
- **Python nuevo.** Lo que se usa por primera vez. Ninguna ficha usa nada que no se haya explicado antes.
- **Dibujo.** La pieza que usa y qué pide: *pregunta*, deja *tocar*, *compara* o enseña un *fallo*.
- **Cambiar.** El reto de esa ficha.
- **Al límite.** El caso que la rompe o la sorprende.
- **Se resuelve.** Cómo se supera ese límite, o por qué no se puede.
- **Variantes.** Otras formas de hacer lo mismo, para compararlas con la oficial.
- **En la práctica.** Cómo lo resuelve quien programa a diario: con qué librería, y qué cambia.
- **Se mide.** Qué dos cosas se comparan, y qué se descubre.
- **Una costumbre.** Lo que hace fiable un programa, además de su algoritmo.

Cada «A mano» acaba con algo que hacer en papel, **Ahora tú**, y con su respuesta plegada debajo: sin ella no hay manera de saber si se ha hecho bien.

Las cinco últimas están escritas en el bloque 1, en Mergesort, que abre el 2, y en las fichas de la etapa 5 que ya están hechas. En los demás se deciden al llegar a cada etapa.

De cada etapa se dice qué pregunta la abre, cómo se presenta y qué se contesta al terminarla. De cada bloque, qué se sabrá hacer. Esos párrafos salen en la web tal como están aquí.

Hay 14 piezas de dibujo para las 91 fichas: cuadrados, barras, puntos, recta, casillas, comparador, tabla, plano, gráfica, llamadas, nodos, reloj, histograma y mapa.


# Bloque 1. Lo básico

**Al terminar podrás** escribir un programa desde cero, y saber por qué uno tarda mil veces más que otro.

## Etapa 1. Repetir y decidir

**Pregunta de apertura.** ¿Cómo se resuelve con pocas cuentas algo que parece pedir muchas?

**Presentación.** En estas cinco fichas hay siempre una forma torpe, que avanza de uno en uno, y una idea que se salta casi todo el trabajo. Para escribir esa idea bastan dos órdenes: repetir y decidir. Al final escribirás tu primer programa entero.

**Respuesta.** Encontrando una razón para no avanzar de uno en uno. Euclides cambia el suelo por la tira que sobra, que tiene la misma respuesta. La multiplicación campesina, la potencia rápida y la raíz parten un número por la mitad en cada vuelta, y por eso con un millón les bastan 20 vueltas. La primalidad se detiene en la raíz, porque más allá los divisores se repiten.

**Problemas mezclados.** Tres faros (`faros`), cuántas cifras tiene un número (`cuantas_cifras`), el primo número cien (`primo_numero`), un mural casi cuadrado (`lado_corto`), qué día será (`dias_de_mas`) y una torre de latas (`filas_de_latas`).

**Problema de cierre.** Contar cuántos primos hay hasta 1000, usando `es_primo` dentro de un bucle. Son 168.

**El laboratorio gana.** `mcd`, `multiplicar`, `potencia`, `es_primo` y `raiz`, con números de cualquier tamaño.

**La web tiene que aprender.** Ya funciona. Cambian los dibujos, que pasan a preguntar.

### 1.1 Algoritmo de Euclides

`mcd(a, b)`

- **Sabrás explicar por qué** cambiar los dos números por el menor y el resto no altera sus divisores comunes.
- **Python nuevo:** `def`, `=`, `while`, `!=`, `%`, `return`. En los arreglos, `abs()` y `/`. En la práctica, `import`, `assert` y el azar.
- **Dibujo:** cuadrados. *Pregunta:* ¿Cuántos cuadrados caben, y cuánto sobra?
- **Cambiar:** contar las vueltas, con otro nombre: `vueltas_mcd`.
- **Al límite:** Un número negativo devuelve el signo cambiado; los decimales arrastran un error minúsculo.
- **Se resuelve:** quitar el signo al entregar el resultado, y medir en una unidad más pequeña para no tener decimales.
- **Variantes:** escrita más corta (`mcd_corto`) y restando en lugar de dividir (`mcd_restando`). La de Python, `math.gcd`.
- **En la práctica:** `math.gcd`, que admite negativos y más de dos números. Ya está dentro de `Fraction`, que simplifica solo.
- **Se mide:** `mcd` y `math.gcd`, con números cada vez más largos. Es el mismo método, y la ventaja se estanca.
- **Una costumbre:** escribir una prueba. La librería dice qué tendría que dar la tuya.
- **Resolver:** cortar dos cuerdas (`trozo`), cortar tres (`trozo_de_tres`), la forma torpe (`mcd_torpe`) y dos autobuses que coinciden (`coinciden`).
- **Rómpelo:** contar hacia abajo desde el segundo número. Falta un caso: el cero, en cada sitio donde puede ir.

### 1.2 Multiplicación campesina

`multiplicar(a, b)`

- **Sabrás explicar por qué** basta con sumar las filas impares.
- **Python nuevo:** `*`, `if`, `==`, `//`, `>`, `<`.
- **Dibujo:** barras. *Pregunta:* ¿Esta fila se suma o se salta?
- **Cambiar:** admitir negativos, con otro nombre: `multiplicar_con_signo`.
- **Al límite:** Con 2,5 pierde la mitad que descarta `//`.
- **Se resuelve:** cambiar el signo de los dos antes de empezar, y quitar la coma para ponerla al final.
- **Variantes:** sumar una y otra vez (`multiplicar_sumando`) y poner delante el número más chico (`multiplicar_corto_primero`), que pierde los negativos. La de Python, `*`.
- **En la práctica:** `*`, que con números cortos es una orden del procesador y con los de cientos de cifras cambia de método.
- **Se mide:** `multiplicar` y `*`. Después, `*` y `gmpy2`, que gana en un ordenador y pierde en el navegador.
- **Una costumbre:** medir antes de cambiar nada, y donde se va a usar.
- **Resolver:** los autobuses sin bucle (`mcm`), cuántas filas se guardan (`filas_guardadas`), qué número va primero (`vueltas`) y un cuadrado sumando impares (`cuadrado`).
- **Rómpelo:** empezar con uno ya sumado. Falta un caso: cero veces.

### 1.3 Potencia rápida

`potencia(base, exp)`

- **Sabrás explicar por qué** elevar a 13 no pide 12 multiplicaciones.
- **Python nuevo:** `**`. En los arreglos, `raise`. En la práctica, `pow()`, `help()` y los textos entre tres comillas.
- **Dibujo:** barras. *Compara:* multiplicar una y otra vez, o ir elevando al cuadrado.
- **Cambiar:** convertir la multiplicación en potencia con tres cambios.
- **Al límite:** Un exponente negativo devuelve 1 sin avisar.
- **Se resuelve:** dar la vuelta a la base, y negarse a contestar con `raise ValueError`.
- **Variantes:** de una en una (`potencia_de_una_en_una`) y sin el último cuadrado, que no se usa (`potencia_sin_sobras`), que falla con exponente 0. La de Python, `**`.
- **En la práctica:** `**`, y `pow(base, exp, m)` si solo hace falta el resto. Es la cuenta de cada conexión segura.
- **Se mide:** `potencia` y `**`, que se parecen mucho. Después, quedarse con el resto al final o en cada paso, que es otro mundo.
- **Una costumbre:** decir qué recibe y qué da, para que lo enseñe `help`.
- **Resolver:** un papel hasta la Luna (`dobleces`), los granos del ajedrez (`granos`), cuántos productos hace (`productos`) y la última cifra de una potencia enorme (`ultima_cifra`).
- **Rómpelo:** elevar al cuadrado sin mirar los impares. Falta un caso: casos que se parecían demasiado.

### 1.4 Primalidad por tanteo

`es_primo(n)`

- **Sabrás explicar por qué** no hace falta probar más allá de la raíz.
- **Python nuevo:** `True`, `False`, `<=`. En la práctica, `from … import`.
- **Dibujo:** puntos. *Deja tocar:* Cambia el alto del rectángulo: al pasar la raíz, las parejas de divisores se repiten del revés.
- **Cambiar:** devolver el divisor más chico.
- **Al límite:** Un primo de 19 cifras no termina en un tiempo razonable.
- **Se resuelve:** otro método, que a veces se equivoca: `parece_primo`.
- **Variantes:** probar todos los números (`es_primo_probando_todos`) y saltarse los pares (`es_primo_impares`). La de fuera, `sympy.isprime`.
- **En la práctica:** `sympy.isprime`, que contesta al momento con cientos de cifras. Es el límite de esta ficha, resuelto.
- **Se mide:** `es_primo` e `isprime`, con primos cada vez más largos. Con dos cifras gana la tuya, y con doce pierde por miles.
- **Una costumbre:** leer la documentación, y saber qué promete y qué no.
- **Resolver:** el primo que viene después (`siguiente_primo`), primos gemelos (`son_gemelos`), la sospecha de Goldbach (`goldbach`) y saltar en una rueda (`saltos_completos`).
- **Rómpelo:** falta un igual: un `<` donde iba un `<=`. Falta un caso: el dato que iguala los dos lados.

### 1.5 Raíz cuadrada entera

`raiz(n)`

- **Sabrás explicar por qué** cada pregunta descarta la mitad de lo que queda.
- **Python nuevo:** `else`, paréntesis.
- **Dibujo:** recta. *Pregunta:* ¿Con qué mitad te quedas?
- **Cambiar:** raíz cúbica.
- **Al límite:** Los negativos devuelven 0 sin avisar.
- **Se resuelve:** negarse a contestar con un negativo.
- **Variantes:** probar 1, 2, 3… (`raiz_de_uno_en_uno`) y el método de Herón (`raiz_heron`). La de Python, `math.isqrt`.
- **En la práctica:** `math.isqrt`, exacta siempre, y por qué `int(math.sqrt(n))` falla con números largos.
- **Se mide:** `raiz` y `math.isqrt`. Es otro método, y la ventaja crece sin parar.
- **Una costumbre:** comprobar lo que entra. `raiz(0.5)` no termina nunca y `es_primo(2.5)` dice que sí, y ninguna avisa.
- **Resolver:** si sale un cuadrado justo (`es_cuadrado`), dos decimales sin decimales (`raiz_en_centesimas`), adivinar un número (`preguntas`) y una esquina recta (`diagonal`).
- **Rómpelo:** un techo más bajo. Falta un caso: los números más pequeños.


## Etapa 2. Listas

**Pregunta de apertura.** ¿Cómo se guardan muchos resultados, y cómo se aprovechan para no repetir trabajo?

**Presentación.** Hasta aquí cada función daba una sola respuesta. En estas cinco fichas dan muchas: todas las piezas de un número, todos sus divisores, todos los primos hasta un tope. Para guardarlas hacen falta las listas, y otra clase de bucle que las recorre. Y al guardarlas aparece algo mejor: lo que ya está apuntado no hay que volver a calcularlo.

**Respuesta.** Con una lista, que guarda muchos valores con un solo nombre, y cada ficha la aprovecha a su manera. Al factorizar, un divisor que ya se sacó no vuelve a hacer falta. Cada divisor trae apuntada su pareja, y basta con buscar la mitad fácil. La criba tacha en una lista y no pregunta dos veces por el mismo número. Al cambiar de base, lo que sobra en cada vuelta es una cifra, y se guarda. Y Horner descubre que a veces no hace falta guardar nada más que el total.

**Problemas mezclados.** El número que mejor se reparte (`el_mas_repartible`), los días sin camión (`dias_sin_camion`), las cifras que dan un producto (`cifras_que_dan`), la letra del documento (`letra_dni`), una deuda que crece (`meses_para_pagar`) y primos hechos de unos (`primos_de_unos`).

**Problema de cierre.** Encontrar los números perfectos hasta 10 000 sin que tarde. Son 6, 28, 496 y 8128.

**El laboratorio gana.** Factorizar, listar primos, cambiar de base y evaluar polinomios. Las listas se escriben y se guardan con nombre.

**La web tiene que aprender.** Listas como entrada, bucles dentro de bucles, y las frases de cada paso escritas en la ficha.

### 2.1 Factorización por tanteo

`factorizar(n)`

- **Sabrás explicar por qué** los factores que aparecen siempre son primos, aunque nadie lo compruebe.
- **Se empieza por** un campamento de 140 personas que se reparte en grupos, y cada grupo en otros, hasta que no se puede más.
- **Python nuevo:** listas `[]`, `append`. En la práctica, leer un diccionario y dar un dato con su nombre.
- **Dibujo:** la tabla que se hace en papel. *Pregunta:* ¿Qué queda por descomponer? ¿Puede salir un 4?
- **Cambiar:** contar cuántas veces aparece un factor.
- **Al límite:** Con un negativo no encuentra nada; con dos primos grandes no termina.
- **Se resuelve:** apuntar un −1 y seguir sin signo. Y si los dos primos se parecen, empezar a buscar por la raíz. Lo de dos primos grandes cualesquiera no lo quita nadie del todo: en eso se apoya RSA (etapa 10).
- **Variantes:** no parar en la raíz (`factorizar_sin_parar`) y un bucle dentro de otro (`factorizar_de_golpe`), que es como sale en los libros.
- **En la práctica:** `sympy.factorint`: dos primos de 15 cifras, en más o menos un segundo. Con 300 cifras no puede nadie.
- **Se mide:** `factorizar` y `factorint`, con dos primos cada vez más largos. La ventaja se dispara.
- **Una costumbre:** poner un tope a un trabajo que puede no terminar, y decir hasta dónde se llegó.
- **Resolver:** la pieza más grande (`pieza_mas_grande`), si un decimal se acaba (`se_acaba`), cajas de baldosas para un cuadrado (`cajas`) y en cuántos ceros acaba un producto (`ceros_finales`).
- **Rómpelo:** pasar siempre al número siguiente. Falta un caso: los repetidos.

### 2.2 Divisores y números perfectos

`divisores(n)`

- **Sabrás explicar por qué** los divisores van de a pares.
- **Se empieza por** un huerto de 28 plantas en filas iguales: de cuántas maneras se puede.
- **Python nuevo:** `for`, `range`. En los arreglos, unir listas con `+` y `len()`. En la práctica, `print()` y `sum()`.
- **Dibujo:** arcos sobre una recta. *Pregunta:* ¿Qué otro divisor sale gratis? *Compara:* probar hasta n, o solo hasta la raíz.
- **Cambiar:** decir si un número es perfecto.
- **Al límite:** Con n = 0 no encuentra ninguno, aunque todos lo dividen; con diez millones no termina.
- **Se resuelve:** negarse a contestar con 0, y parar en la raíz apuntando cada divisor con su pareja.
- **Variantes:** con `while` (`divisores_con_while`), para ver qué hace `for` solo, y parar en la mitad (`divisores_hasta_la_mitad`), que es la mitad de trabajo y no otra clase de método.
- **En la práctica:** `sympy.divisors`, que los construye con los factores en lugar de ir probando. Con 0 tampoco avisa.
- **Se mide:** `divisores` y `divisors`. La ventaja se dispara.
- **Una costumbre:** devolver el resultado en lugar de escribirlo en la pantalla.
- **Resolver:** huertos sin contar los girados (`huertos`), las taquillas que quedan abiertas (`queda_abierta`), bolsas iguales (`bolsas`) y números amigos (`son_amigos`).
- **Rómpelo:** buscar solo hasta la mitad. Falta un caso: el último, que `range` no da.

### 2.3 Criba de Eratóstenes

`criba(n)`

- **Sabrás explicar por qué** al tachar los múltiplos de 5 se empieza en el 25.
- **Se empieza por** los primos hasta 30, que preguntando de uno en uno obligan a empezar de cero cada vez.
- **Python nuevo:** índices `lista[i]`, repetir una lista con `*`, `range` con salto, bucles anidados, `not`. En los arreglos, recorrer una lista con `for`. En la práctica, leer un tramo `[9::3]`.
- **Dibujo:** casillas. *Pregunta:* Señala el primer múltiplo de 5 que falta tachar.
- **Cambiar:** contar primos sin guardarlos.
- **Al límite:** Hasta mil millones la lista no cabe en la memoria.
- **Se resuelve:** cribar por trozos: para cada uno basta con los primos hasta la raíz, y se olvida al terminar.
- **Variantes:** preguntar a cada número (`criba_preguntando`), que no gasta memoria y sí muchísimo tiempo, y tachar primero y recoger después (`criba_en_dos_partes`), que es la que se pasa a `numpy`.
- **En la práctica:** la misma criba con `numpy`, que tacha un salto entero de una vez. Y `sympy.primerange`, que no prepara una casilla por número y llega a números enormes.
- **Se mide:** `criba` y la de `numpy`: decenas de veces. `primerange` no se mide: recuerda primos de otras cuentas, y tarda más o menos según lo que se haya hecho antes.
- **Una costumbre:** calcular cuánta memoria hace falta antes de pedirla.
- **Resolver:** la suma de los primos (`suma_de_primos`), el hueco más largo (`mayor_hueco`), quién tacha a cada número (`quien_tacha`) y cuántas parejas suman un par (`parejas_de_primos`).
- **Rómpelo:** tachar solo con el 2, el 3 y el 5. Falta un caso: los datos grandes.

### 2.4 Cambio de base numérica

`a_base(n, base)`

- **Sabrás explicar por qué** las cifras salen al revés.
- **Se empieza por** una balanza con pesas de 1, 2, 4, 8 y 16 gramos: cuáles hacen falta para pesar 26.
- **Python nuevo:** textos `""`, unir textos con `+`, pedir una letra. En las variantes, `divmod()`. En la práctica, `format()` e `int()` con base.
- **Dibujo:** casillas. *Pregunta:* ¿Qué cifra sale ahora, y a qué lado se coloca?
- **Cambiar:** pasar de binario a decimal.
- **Al límite:** El 0 y los negativos devuelven un texto vacío; más allá de la base 16 faltan cifras.
- **Se resuelve:** dar `"0"` antes de empezar, poner el signo aparte y decir qué bases valen.
- **Variantes:** empezar por la pesa más grande (`a_base_desde_la_izquierda`), que acierta con el 0, y con una sola división por cifra (`a_base_corta`).
- **En la práctica:** `format(n, "b")`, `hex` y, para volver, `int("11010", 2)`.
- **Se mide:** `a_base` y `format`. En binario, la de Python no divide: lee lo que ya está guardado así.
- **Una costumbre:** ir y volver. Si al deshacer no sale lo del comienzo, algo falla, y así aparece solo el fallo del 0.
- **Resolver:** cuántas pesas hacen falta (`pesas`), un color de la web (`color`), las columnas de una hoja de cálculo (`columna`) y capicúas en dos bases (`doble_capicua`).
- **Rómpelo:** un texto con diez cifras. Falta un caso: el extremo de cada dato, y los dos juntos.

### 2.5 Regla de Horner

`evaluar(coeficientes, x)`

- **Sabrás explicar por qué** leer un número cifra a cifra y evaluar un polinomio son la misma cuenta.
- **Se empieza por** un estanque con plantas que se triplican cada mes, y cada mes se sacan o se ponen algunas.
- **Python nuevo:** recorrer una lista con `for`, `.index()`. En los arreglos, parejas `(2, 2)`. En las variantes, `reversed()`.
- **Dibujo:** tabla y comparador. *Compara:* las multiplicaciones con Horner y sin él.
- **Cambiar:** leer un texto en cualquier base.
- **Al límite:** Olvidar un coeficiente 0 cambia el polinomio; con decimales, lo que debería dar 0 da casi 0.
- **Se resuelve:** dar cada número con su exponente, y preguntar si está muy cerca de 0 en lugar de si es 0.
- **Variantes:** cada potencia por separado (`evaluar_por_separado`) y empezando por el final (`evaluar_desde_el_final`).
- **En la práctica:** `Polynomial`, de `numpy`, que calcula muchos puntos a la vez y recibe los coeficientes al revés. Y `sympy`, que los escribe como en un libro y no redondea.
- **Se mide:** `evaluar` y `Polynomial`, con cada vez más puntos. Con uno solo gana la tuya.
- **Una costumbre:** comparar decimales con un margen.
- **Resolver:** pasar a segundos (`en_segundos`), la casilla de una palabra (`huella`), el mes con más plantas (`record`) y dónde da cero (`donde_da_cero`).
- **Rómpelo:** saltarse los ceros. Falta un caso: un cero en medio.


## Etapa 3. Tablas

**Pregunta de apertura.** ¿Qué se puede hacer cuando los datos tienen filas y columnas?

**Presentación.** Una lista va en una sola dirección. Pero las notas de una clase, los precios de varias tiendas o una foto tienen dos: filas y columnas. En estas cinco fichas los datos son tablas, y una tabla no es más que una lista de listas. Se llenan mirando lo que ya está escrito, se les da la vuelta, se cruzan entre ellas y se dejan crecer solas. Y casi todo se hace con lo mismo: un bucle para las filas y otro para las columnas.

**Respuesta.** Mirarlas en la dirección que convenga, y combinarlas. En el triángulo, cada fila sale de la anterior: una tabla se puede llenar con lo que ya hay en ella. Dos listas se resumen en un número, que dice si van hacia el mismo lado. Al darle la vuelta a una tabla, sus columnas pasan a ser listas, y todo lo que sabes hacer con una lista sirve también para ellas. Multiplicar matrices junta las dos cosas: cada fila con cada columna. Y en el juego de la vida, una tabla entera sale de otra.

**Problemas mezclados.** La bajada que más suma (`mejor_bajada`), un robot que obedece letras (`robot`), los puntos de una liga (`puntos_de_liga`), una foto en gris (`a_grises`), las cumbres de un mapa (`cumbres`) y un mes en semanas (`calendario`).

**Problema de cierre.** Contar los caminos de 4 pasos entre dos puntos de una red, multiplicando su matriz por sí misma.

**El laboratorio gana.** Sumar, trasponer y multiplicar matrices. Se escriben en una cuadrícula que rellena el código por ti.

**La web tiene que aprender.** Matrices como entrada, también al medir variantes, fichas que usan varias funciones y funciones de etapas anteriores.

### 3.1 Triángulo de Pascal

`pascal(filas)`

- **Sabrás explicar por qué** cada número es la suma de los dos que tiene encima.
- **Se empieza por** una bola que cae entre clavos, y en cada uno va a la izquierda o a la derecha: por cuántos caminos llega al centro.
- **Python nuevo:** listas de listas, dos índices `a[i][j]`. En la práctica, `math.comb()`.
- **Dibujo:** tabla. *Pregunta:* ¿Qué número va en esta casilla?
- **Cambiar:** dar solo una fila, sin guardar las demás.
- **Al límite:** Con un número negativo de filas da una tabla vacía; con 2000, la página se detiene antes de acabar.
- **Se resuelve:** negarse con un número negativo. Y si solo hace falta una fila, sacarla sin las demás: cada número sale del que tiene a su izquierda, multiplicando y dividiendo.
- **Variantes:** seguir los caminos de uno en uno (`pascal_camino_a_camino`), que se duplican en cada fila, y rodear cada fila de ceros (`pascal_con_ceros`), que quita los casos especiales y vuelve en el juego de la vida.
- **En la práctica:** `math.comb`, que da una casilla sin calcular las demás.
- **Se mide:** sacar una casilla de `pascal`, o pedírsela a `math.comb`. La ventaja se dispara.
- **Una costumbre:** buscar algo que tenga que cumplirse siempre, y comprobarlo. Aquí, que cada fila sume el doble que la anterior.
- **Resolver:** caminos por una ciudad en cuadrícula (`caminos_a_la_plaza`), los mismos con calles cortadas (`caminos_con_obras`), cuántos impares hay en una fila (`impares_en`) y de cuántas maneras suman unos dados (`sumas_de_dados`).
- **Rómpelo:** las dos primeras filas ya puestas. Falta un caso: pedir menos de lo que se da por hecho.

### 3.2 Vectores

`producto_escalar(u, v)`

- **Sabrás explicar por qué** da 0 cuando las flechas son perpendiculares.
- **Se empieza por** ir en bici con viento: si empuja, frena o viene de lado, sin medir ningún ángulo.
- **Python nuevo:** `len`, `+=`. En las variantes, `zip()`. En la práctica, `@` y un diccionario escrito a mano.
- **Dibujo:** plano. *Deja tocar:* Gira una flecha hasta que el producto valga 0.
- **Cambiar:** la distancia al cuadrado entre dos puntos.
- **Al límite:** Si las listas tienen distinto largo, falla o ignora datos según cuál va primero; diez veces 0,1 no suman 1.
- **Se resuelve:** comparar los largos antes de empezar, y negarse si no coinciden. Y guardar aparte lo que se pierde en cada suma, para devolverlo en la siguiente.
- **Variantes:** recorrer las dos listas emparejadas (`producto_escalar_emparejando`), que es como se escribe de verdad, y sacarlo solo con distancias (`producto_con_distancias`), que es la regla del 3, 4 y 5 de los albañiles.
- **En la práctica:** `u @ v`, en `numpy`, y `math.sumprod`. Las dos avisan si los largos no coinciden.
- **Se mide:** `producto_escalar` y `@`. Con listas cortas gana la tuya.
- **Una costumbre:** guardar cada dato con su nombre, y no por el lugar que ocupa.
- **Resolver:** un balancín (`en_equilibrio`), el código de barras (`codigo_valido`), si una esquina es recta (`esquina_recta`) y quién tiene tus gustos (`quien_se_parece`).
- **Rómpelo:** el primer producto ya sumado. Falta un caso: la lista vacía.

### 3.3 Suma, transpuesta y traza

`transpuesta(a)`

- **Sabrás explicar por qué** la casilla (i, j) va a parar a la (j, i).
- **Se empieza por** los puntos de dos equipos en tres partidas: los de un equipo son una lista, y los de una partida, no.
- **Python nuevo:** nada, solo lo ya visto. En las variantes, `zip(*a)`. En la práctica, `.T`, `.copy()` y `t[0, 0]`.
- **Dibujo:** tabla. *Pregunta:* ¿A qué casilla va a parar esta?
- **Cambiar:** sumar dos matrices.
- **Al límite:** Una matriz con filas de distinto largo pierde números; la vacía falla.
- **Se resuelve:** comprobar que todas las filas miden lo mismo, y contestar algo con la matriz vacía.
- **Variantes:** con `zip` (`transpuesta_corta`), y preparar antes la tabla para dejar cada número en su sitio (`transpuesta_colocando`).
- **En la práctica:** `A.T`, en `numpy`. No copia nada: es la misma tabla, leída de otra forma.
- **Se mide:** `transpuesta` y `.T`. La ventaja se dispara, porque la de `numpy` no hace nada.
- **Una costumbre:** saber si lo que tienes es una copia o el original.
- **Resolver:** las entradas de cada día (`por_dia`), girar una foto (`girar`), si una tabla es igual a su transpuesta (`es_simetrica`) y el cuadrado mágico (`es_magico`).
- **Rómpelo:** dos bucles casi iguales: cuentan las filas dos veces. Falta un caso: una matriz que no es cuadrada.

### 3.4 Producto de matrices

`producto(a, b)`

- **Sabrás explicar por qué** el orden importa, y las medidas tienen que encajar.
- **Se empieza por** dos personas y dos tiendas: cuánto gastaría cada una en cada una.
- **Python nuevo:** una función que usa otras. En los arreglos, `f"…"`. En la práctica, `.shape`.
- **Dibujo:** tabla. *Pregunta:* ¿Qué fila y qué columna forman esta casilla? Se contesta señalándolas.
- **Cambiar:** multiplicar una matriz por un vector.
- **Al límite:** Medidas que no encajan: a veces falla lejos de la causa, y a veces calla. Y con tres matrices, según qué se multiplique antes, se llega al final o la página se detiene.
- **Se resuelve:** comprobar las medidas al entrar, con un mensaje que diga las dos. Y mover los paréntesis, que no cambia el resultado y sí el trabajo.
- **Variantes:** con los tres bucles a la vista (`producto_con_tres_bucles`), que es como sale en los libros, y mezclando filas enteras (`producto_por_filas`), que se salta los ceros.
- **En la práctica:** `A @ B`, en `numpy`, que dice qué medidas no encajan. Y `multi_dot`, que elige los paréntesis.
- **Se mide:** `producto` y `@`. La ventaja crece hasta unas cien veces, y ahí se detiene.
- **Una costumbre:** escribir las medidas al lado de cada matriz.
- **Resolver:** los ingredientes de un pedido (`ingredientes`), girar una figura (`girar_figura`), la matriz que no cambia nada (`identidad`) y el orden que menos trabaja (`menos_productos`).
- **Rómpelo:** los factores al revés. Falta un caso: números cualesquiera, y no los cómodos.

### 3.5 Juego de la vida

`vida(tablero)`

- **Sabrás explicar por qué** hay que calcular todo el tablero nuevo antes de cambiar el viejo.
- **Se empieza por** tres células en fila, y por qué sale mal si se borra y se escribe en la misma hoja.
- **Python nuevo:** `or`, `and`. En las variantes, `lista[1:]`. En la práctica, `|`, `&` y `.astype()`.
- **Dibujo:** tabla. *Deja tocar:* Dibuja unas células, marca cuáles crees que viven y avanza.
- **Cambiar:** cambiar las reglas, con el juego Semillas.
- **Al límite:** Los bordes se conectan entre sí: una figura sale por un lado y entra por el otro, y en un tablero chico, todas son vecinas de todas. Con un tablero grande y vacío, la página se detiene antes de acabar.
- **Se resuelve:** rodear el tablero de células muertas. Y que sean las vivas las que avisen a sus vecinas, y no cada casilla la que pregunte.
- **Variantes:** nombrar a las ocho vecinas (`vida_con_ocho_vecinas`), y sumar tableros enteros corridos (`vida_por_sumas`), con las funciones de las otras fichas.
- **En la práctica:** `convolve2d`, de `scipy`, que cuenta todas las vecinas a la vez. Con `boundary` se elige qué pasa en los bordes.
- **Se mide:** `vida` y la de `scipy`. Con un tablero de 3 por 3 van igual, y con uno de 100 por 100 gana por decenas de veces.
- **Una costumbre:** dibujar los datos para verlos.
- **Resolver:** difuminar una foto (`difuminar`), los números del buscaminas (`buscaminas`), cada cuánto se repite una figura (`cada_cuanto`) y una vida en una sola fila, que dibuja los impares del triángulo de Pascal (`historia`).
- **Rómpelo:** cambiar el tablero mientras se lee. Falta un caso: una figura en la que algo nace.


## Etapa 4. Buscar y ordenar

**Pregunta de apertura.** ¿Cuánto cambia el tiempo cuando los datos crecen?

**Presentación.** Hasta aquí has aprendido a recorrer datos. Ahora toca que no cueste tanto. Con diez números, cualquier método va bien; con un millón, uno contesta al momento y otro no acaba nunca. En estas cinco fichas la pregunta es siempre la misma: si los datos se multiplican por diez, ¿por cuánto se multiplica el trabajo? Buscarás en una lista, la ordenarás, sumarás trozos de ella y encontrarás el mejor. Y en todas verás dos formas de hacerlo, para comparar cómo crecen.

**Respuesta.** Depende de la idea, y muy poco del ordenador. Con diez veces más datos, buscar por mitades da tres o cuatro vueltas más. Recorrer la lista una sola vez, como al buscar el máximo o al acumular, cuesta diez veces más. Ordenar por inserción, unas cien. Y sumar todos los tramos desde cero, unas mil. Lo que hace buena una idea es no repetir: recordar lo mejor hasta ahora, descartar lo que ya no puede ser, y dejar preparado lo que se va a preguntar muchas veces.

**Problemas mezclados.** Comprar un día y vender otro (`mejor_venta`), el sueldo de en medio (`mediana`), cuántas veces está un número en una lista ordenada (`cuantas_veces`), cuánta gente coincide en una sala (`a_la_vez`), dónde cortar para que los dos lados pesen lo mismo (`por_la_mitad`) y quién tiene más de la mitad de los votos (`con_mayoria`).

**Problema de cierre.** Encontrar en una lista de 2000 números dos que sumen 1000 sin comparar todos con todos.

**El laboratorio gana.** Buscar, ordenar y medir cuánto tarda cada método con tus propios datos.

**La web tiene que aprender.** Contar operaciones de varios algoritmos a la vez y compararlos a medida que crecen los datos.

### 4.1 Búsqueda lineal y máximo

`buscar_maximo(lista)`

- **Sabrás explicar por qué** en cada vuelta ya está resuelto todo lo que quedó atrás.
- **Se empieza por** un termómetro que apunta los grados cada hora: a qué hora hizo más calor. Por eso se busca la posición, y no el número.
- **Python nuevo:** `None`. En los arreglos, `is` y pasar una función a otra. En la práctica, `key=`, `default=` y `np.argmax()`.
- **Dibujo:** casillas. *Pregunta:* ¿Cambia el mejor hasta ahora?
- **Cambiar:** buscar la posición de un valor.
- **Al límite:** La lista vacía no tiene máximo: devuelve `None`. Con números escritos como texto se equivoca sin avisar, y con un hueco, falla.
- **Se resuelve:** decir con qué se compara: el número que hay en un texto, o su largo. Y saltarse los huecos, empezando sin ningún mejor.
- **Variantes:** comparar cada uno con todos (`maximo_comparando_todos`), y por eliminatorias (`maximo_por_eliminatorias`), que enseña por qué no se puede con menos comparaciones.
- **En la práctica:** `max`, con `key` para decir qué se compara y `default` para la lista vacía. Y `np.argmax`, que da la posición.
- **Se mide:** `buscar_maximo` y `np.argmax`.
- **Una costumbre:** distinguir el 0 de la nada. `if lugar` falla justo cuando está el primero.
- **Resolver:** el más barato de los que quedan (`mas_barato`), qué edificios ven el mar (`con_vistas`), el segundo mejor (`segundo`) y la nota que más se repite (`mas_repetida`).
- **Rómpelo:** el mayor, empezando por el 0. Falta un caso: los números negativos.

### 4.2 Búsqueda binaria

`buscar_ordenada(lista, x)`

- **Sabrás explicar por qué** con un millón de datos bastan 20 preguntas.
- **Se empieza por** un estante de cómics ordenados por número, en el que hay que sacar uno para ver cuál es.
- **Python nuevo:** `elif`. En la práctica, `bisect_left()` y `bisect_right()`.
- **Dibujo:** casillas. *Compara:* buscar uno a uno, o descartando la mitad.
- **Cambiar:** encontrar dónde habría que insertar un valor.
- **Al límite:** Si la lista no está ordenada, puede no encontrar lo que sí está. Con repetidos, da uno cualquiera.
- **Se resuelve:** ordenar antes, y cuándo compensa. Seguir buscando a la izquierda para dar el primero de los repetidos.
- **Variantes:** con una sola pregunta por vuelta (`buscar_con_una_pregunta`), que es como la escribe Python, y calculando por dónde estará (`buscar_a_ojo`), como quien abre el diccionario por el final para buscar la Z.
- **En la práctica:** `bisect_left`, que da el primero de los repetidos. Con millones de datos, el índice de una base de datos.
- **Se mide:** `buscar_ordenada` y `bisect_left`. Se detiene pronto: el método ya era bueno.
- **Una costumbre:** probar los bordes. Es donde fallan casi todas las búsquedas binarias mal escritas.
- **Resolver:** en qué página del diccionario está una palabra (`pagina`), dónde empieza una lista girada (`donde_empieza`), la cima de una montaña (`cima`) y el camión más chico que hace el reparto (`camion`).
- **Rómpelo:** dejar de mirar cuando solo queda uno. Falta un caso: el último de la lista.

### 4.3 Orden por inserción

`insercion(lista)`

- **Sabrás explicar por qué** la parte izquierda está siempre ordenada.
- **Se empieza por** seis cartas, que se pueden poner de 720 maneras: una sola es la buena.
- **Python nuevo:** intercambiar dos casillas, copiar con `list()`. En los arreglos y las variantes, `.lower()`, `.replace()` e `.insert()`. En la práctica, `sorted()`, `.sort()` y `reverse=`.
- **Dibujo:** casillas. *Pregunta:* ¿Hasta dónde retrocede este número?
- **Cambiar:** ordenar de mayor a menor.
- **Al límite:** Una lista al revés obliga a hacer todas las comparaciones. Y con palabras, las mayúsculas y las tildes se van a otro sitio.
- **Se resuelve:** comparar sin mayúsculas ni tildes, y con la ñ en su lugar. Para la lista al revés, dar primero saltos largos: es el orden de Shell. No alcanza a Mergesort (etapa 6), pero cabe en tres líneas más.
- **Variantes:** buscar cada vez el menor de los que quedan (`seleccion`), y encontrar el sitio de cada carta por mitades (`insercion_a_mitades`).
- **En la práctica:** `sorted`, con `key`. Aprovecha los trozos que ya venían en orden y usa la inserción en los cortos.
- **Se mide:** `insercion` y `sorted`. La ventaja se dispara.
- **Una costumbre:** saber qué pasa con los empates. Sirve para ordenar por dos cosas.
- **Resolver:** ordenar palabras por su largo (`por_largo`), si dos palabras tienen las mismas letras (`son_anagramas`), cuánto desorden hay en una lista (`desorden`) y los dos valores que más se parecen (`mas_parecidos`).
- **Rómpelo:** el primero no se toca. Falta un caso: una lista desordenada de otra manera.

### 4.4 Sumas acumuladas

`acumular(lista)`

- **Sabrás explicar por qué** la suma de cualquier tramo es una resta.
- **Se empieza por** el cuentakilómetros de una bici, que solo sabe el total. Con dos lecturas se sabe lo de en medio.
- **Python nuevo:** último elemento `lista[-1]`. En los arreglos, `round()`. En la práctica, `accumulate()`, `initial=`, `np.cumsum()`, `.loc` y `.iloc`.
- **Dibujo:** casillas. *Deja tocar:* Estira un tramo y mira qué dos acumulados se restan.
- **Cambiar:** sumar un tramo sin recorrerlo.
- **Al límite:** Si cambia un dato, hay que rehacer todo lo que viene después. Con decimales, el error se arrastra.
- **Se resuelve:** sumar en céntimos, sin decimales. Si los datos cambian a menudo hace falta otra estructura, y se dice cuál.
- **Variantes:** sumar cada vez desde el principio (`acumular_desde_cero`), y por rondas (`acumular_por_rondas`), que trabaja más y espera menos: es como lo hace una tarjeta gráfica.
- **En la práctica:** `accumulate`, de `itertools`, y `cumsum`, en `numpy` y `pandas`.
- **Se mide:** `acumular` y `accumulate`. Gana poco, sin llegar al doble, y ahí se queda.
- **Una costumbre:** decir si el último cuenta. En `pandas`, `.loc` lo incluye y `.iloc`, no.
- **Resolver:** la lluvia entre dos fechas (`lluvia`), lo gastado cada día según el contador (`gasto_por_dia`), cuánta gente duerme cada noche en un hotel (`ocupacion`) y los días seguidos en los que más se anduvo (`mejores_dias`).
- **Rómpelo:** sumar siempre desde la mayor. Falta un caso: algo que baja, y otro detrás.

### 4.5 Subarreglo máximo

`mejor_tramo(lista)`

- **Sabrás explicar por qué** cuando lo acumulado es negativo conviene empezar de cero.
- **Se empieza por** lo que ganó y perdió un puesto del mercado cada día: qué días seguidos fueron los mejores.
- **Python nuevo:** `max(…, 0)`, para no bajar de cero. En la práctica, dar una función a `accumulate`, y `np.minimum.accumulate()`.
- **Dibujo:** comparador. *Compara:* tres métodos para la misma pregunta mientras la lista crece.
- **Cambiar:** devolver también dónde empieza y termina.
- **Al límite:** Si todos son negativos responde 0, el tramo vacío. Si todos son positivos, la lista entera.
- **Se resuelve:** empezar por el primer número y no por 0, si hay que elegir al menos un día. Y restar a cada número lo normal, para que destaque lo que se sale.
- **Variantes:** los otros métodos de la ficha, escritos: cada tramo desde cero (`mejor_tramo_probando_todos`) y con los totales (`mejor_tramo_con_totales`). Y uno más, también de una pasada: al total de ahora se le resta el menor de los anteriores (`mejor_tramo_con_el_menor`).
- **En la práctica:** no la trae nadie. Se arma con dos piezas, `accumulate` y `max`, o con `numpy`.
- **Se mide:** `mejor_tramo` y la de `numpy`, que usa la idea del menor total.
- **Una costumbre:** comparar con la forma torpe, con mil listas al azar.
- **Resolver:** la racha más larga (`racha`), un trozo de ADN (`zona_rica`), los trabajos que no se pueden hacer seguidos (`trabajos`) y una pista que da la vuelta (`en_circulo`).
- **Rómpelo:** cortar en cada número negativo. Falta un caso: un negativo pequeño entre dos grandes.


# Bloque 2. Técnicas

**Al terminar podrás** resolver ecuaciones para las que no hay fórmula, y partir un problema en otros más chicos.

## Etapa 5. Acercarse

**Pregunta de apertura.** ¿Cómo se calcula algo que no tiene una fórmula exacta?

**Presentación.** Hasta aquí las respuestas eran exactas. Pero la raíz de 20 tiene infinitas cifras, y para muchas ecuaciones no hay ninguna fórmula. En estas siete fichas se empieza por una respuesta mala y se mejora, una vuelta tras otra, hasta que el error ya no importa. Verás por qué un decimal casi nunca es exacto, cómo se busca el punto en el que una función vale 0, y cómo se mide lo que sube una curva y el área que encierra. Y las funciones pasan a ser un dato más, que se le da a otra función.

**Respuesta.** Con un intento, una forma de mejorarlo y una forma de saber cuándo parar. Lo que cambia es lo que se aprovecha de la función. Si solo se miran signos, como en la bisección, se gana una cifra cada tres o cuatro vueltas, y se llega siempre que haya un cambio de signo. Si se mira también hacia dónde va, como hacen Newton y Herón, las cifras se duplican, y con Newton a veces no se llega. Y con las áreas pasa igual: una recta por trozo está bien, y un arco, mucho mejor. Siempre hay un error, pero se puede calcular más o menos cuánto es, y se decide cuánto importa. Acercarse más de la cuenta también es un error: los decimales se acaban.

**Problemas mezclados.** Repartir una cuenta sin perder céntimos (`repartir`), cuánto se tarda en llegar al doble (`anos_para_doblar`), la mitad del camino (`mitad_del_camino`), por dónde entra un socorrista en el agua (`por_donde_entra`), una suma que no se acaba (`exponencial`) y lo que mide un lago (`area_del_lago`).

**Problema de cierre.** Hallar el interés de un préstamo sabiendo solo la cuota: no hay fórmula, pero sí bisección. Pides 12 000 euros y pagas 300 al mes durante 48 meses.

**El laboratorio gana.** Resolver ecuaciones, derivar, integrar y dibujar funciones con `matplotlib`.

**La web tiene que aprender.** Funciones como entrada, decimales con error a la vista y gráficas.

### 5.1 Raíz por el método de Herón

`heron(x, lado)`

- **Sabrás explicar por qué** el promedio de un número demasiado grande y otro demasiado chico se acerca a la raíz.
- **Se empieza por** un huerto que tiene que ser cuadrado y medir 20 metros cuadrados. El primer intento es un rectángulo de 10 por 2, que mide lo mismo.
- **Python nuevo:** decimales, `1e-10`. En la práctica, `math.hypot()` y elevar a `0.5`.
- **Dibujo:** cuadrados. *Deja tocar:* Elige el primer intento y mira cómo el rectángulo se vuelve cuadrado. Debajo, las cifras que ya son buenas, en azul: en cada vuelta hay más o menos el doble.
- **Cambiar:** contar cuántas vueltas ahorra empezar cerca.
- **Al límite:** Un negativo no termina nunca, y con un lado 0 no hay rectángulo. Con un lado negativo sale la otra raíz. Y del 0 da un número que casi es 0, después de 538 vueltas.
- **Se resuelve:** negarse con los negativos, y contestar el 0 aparte.
- **Variantes:** cifra a cifra (`raiz_cifra_a_cifra`), que es como se haría probando. Por mitades (`raiz_por_mitades`), la búsqueda de la etapa 1 con decimales. Y sin elegir ningún margen (`heron_sin_margen`): se para cuando ya no mejora.
- **En la práctica:** `math.sqrt`, que es una operación del procesador.
- **Se mide:** `heron` y `math.sqrt`. La ventaja se dispara si se empieza lejos.
- **Una costumbre:** pedir el margen en proporción. Con uno fijo, la raíz de un número muy chico sale mal sin avisar.
- **Resolver:** si un tablero pasa por una puerta (`cabe`), el crecimiento medio de dos años (`crecimiento_medio`), el lado de un cubo (`arista`) y cuánto se separan unas notas de su media (`dispersion`).
- **Rómpelo:** comparar sin quitar el signo. Falta un caso: empezar por debajo.

### 5.2 Punto flotante por dentro

`cifras_binarias(num, den, cuantas)`

- **Sabrás explicar por qué** 0,1 + 0,2 no da 0,3.
- **Se empieza por** una balanza con pesas de medio kilo, de un cuarto, de un octavo… Con ellas no se puede pesar una décima justa, por muchas que se usen.
- **Python nuevo:** `str()`, repetir sin contador con `_`. En la práctica, `Decimal`, `round()` con dos datos y `:.2f`.
- **Dibujo:** casillas. *Enseña el fallo:* 1/10 en binario se repite sin fin, y hay que cortarlo en algún sitio. Se añaden cifras y el error baja, pero no llega a 0.
- **Cambiar:** decir si una fracción se puede guardar sin error.
- **Al límite:** Con una fracción mayor que 1 sale un 2, que no es una cifra del binario. Y en Python, en un ejemplo que se ejecuta: comparar decimales con `==` engaña, y desde 2⁵³ sumar 1 no cambia nada.
- **Se resuelve:** comparar dejando un margen. Y separar antes la parte entera.
- **Variantes:** con el decimal que guarda Python (`cifras_de_un_decimal`), donde se ve en qué cifra lo corta. Y todas de una vez (`cifras_de_una_vez`): un entero entre una potencia de 2, que es como se guarda.
- **En la práctica:** `math.isclose` para comparar, y `Decimal` para el dinero.
- **Se mide:** sumar con `Decimal` y con decimales normales. Lo exacto cuesta unas cuantas veces más.
- **Una costumbre:** redondear solo al enseñar el resultado, y no en medio de las cuentas.
- **Resolver:** las cifras de siempre, en base 10 (`decimales`), si un tique cuadra (`cuadra`), de las cifras al número (`valor_de`) y cuántas se repiten (`cuantas_se_repiten`).
- **Rómpelo:** un `>` donde va un `>=`. Falta un caso: una fracción que se acaba.

### 5.3 Bisección

`biseccion(f, a, b)`

- **Sabrás explicar por qué** si la función cambia de signo, hay un cero en medio.
- **Se empieza por** un termómetro que a medianoche marcaba 4 grados y a las 8, 6 bajo cero. ¿A qué hora empezó a helar?
- **Python nuevo:** funciones como datos, `lambda`. En la práctica, `brentq()`, de `scipy`.
- **Dibujo:** gráfica. *Pregunta:* ¿Qué mitad conserva el cambio de signo? Debajo, el tramo visto de cerca: cada vez se parece más a una recta.
- **Cambiar:** parar por número de vueltas.
- **Al límite:** Sin cambio de signo devuelve un extremo que no es solución; con 1/x encuentra un falso cero. Desde medio millón no termina: entre dos decimales seguidos ya hay más distancia que el margen. Y con los extremos al revés contesta sin mirar nada.
- **Se resuelve:** comprobar los signos al empezar, comprobar al final que de verdad vale casi 0, parar cuando ya no quede ningún decimal en medio, y ordenar los extremos.
- **Variantes:** partir en diez (`biseccion_en_diez`), que parece mejor y no lo es. Sin repetir cuentas (`biseccion_guardando`). Y por donde corta la recta (`regla_falsa`), que suele ir más deprisa y a veces se atasca.
- **En la práctica:** `brentq`, de `scipy`, que junta las dos ideas: la recta cuando va bien, y las mitades cuando no. Con 1/x da un error, pero por casualidad: mira justo en 0.
- **Se mide:** `biseccion` y `brentq`. La ventaja se queda quieta aunque la función cueste más.
- **Una costumbre:** ponerle nombre a la función con `def` en cuanto no quepa en una línea, y darla sin paréntesis.
- **Resolver:** cuánto se hunde una bola que flota (`hundida`), cuándo cuestan lo mismo dos tarifas (`se_cruzan`), todos los ceros de una función (`ceros`) y el cero de un polinomio (`cero_del_polinomio`).
- **Rómpelo:** dar por hecho que la función baja. Falta un caso: una que sube.

### 5.4 Derivada numérica

`derivada(f, x, h)`

- **Sabrás explicar por qué** acercar demasiado los puntos empeora el resultado.
- **Se empieza por** un tren que arranca: a los `t` segundos lleva recorridos 0,2 · t³ metros. ¿A qué velocidad va justo a los 2 segundos? En un instante no se mueve nada, así que hay que mirar un poco antes y un poco después.
- **Python nuevo:** valores por defecto, `h=1e-6`, y nombrar un dato al llamar. En la práctica, `np.gradient()` y `sp.diff()`.
- **Dibujo:** gráfica. *Deja tocar:* Acerca los dos puntos y mira cuántas cifras buenas hay: suben hasta diez y vuelven a bajar a ninguna. De cerca, la curva se vuelve recta, y más cerca todavía, una escalera: son los decimales que existen.
- **Cambiar:** derivada con un solo lado (`derivada_hacia_delante`), y comparar el error.
- **Al límite:** En un pico, como el de `abs`, responde 0 aunque no hay derivada. En un salto da un número enorme. Con x muy grande, sumarle una millonésima no lo mueve, y da 0. Y con `h` igual a 0 no hay nada que dividir.
- **Se resuelve:** comparar lo que sube a cada lado, y elegir `h` en proporción a `x`.
- **Variantes:** acercarse hasta que deje de mejorar (`derivada_acercando`), que encuentra `h` sola. Y juntar dos malas para hacer una buena (`derivada_afinada`), la idea que después da Simpson.
- **En la práctica:** `np.gradient` cuando hay medidas y no una función, y `sympy` cuando hay fórmula y se quiere otra.
- **Se mide:** las diferencias de una lista larga, con un bucle y con `np.gradient`.
- **Una costumbre:** un valor por defecto para lo que casi nadie cambia.
- **Resolver:** la velocidad con una medida por segundo (`velocidades`), cuánto importa medir mal (`margen_de`), dónde sube más deprisa (`mas_empinado`) y el punto más alto (`mas_alto`), con bisección.
- **Rómpelo:** no mirar nunca por debajo de 0, porque «antes de salir no hay nada». Falta un caso: medir en el 0.

### 5.5 Método de Newton

`newton(f, x)`

- **Sabrás explicar por qué** cerca de la solución, las cifras correctas se duplican en cada vuelta.
- **Se empieza por** la batería de un móvil. A las 0 horas marca 100 y baja 20 por hora, así que dice que quedan 5 horas. Pero cada vez gasta menos: cuando se mira otra vez, la cuenta cambia. ¿Cuándo se apaga?
- **Python nuevo:** nada, solo lo ya visto. En la práctica, `optimize.newton()`.
- **Dibujo:** gráfica. *Enseña el fallo:* La recta que sigue el ritmo de ahora, y dónde llega a 0. Con otra curva da vueltas entre dos puntos sin llegar nunca, y hay que mover el comienzo hasta encontrar uno desde el que sí llegue.
- **Cambiar:** devolver todo el camino (`camino`).
- **Al límite:** Sin solución real salta sin parar, y se detiene a las 50 vueltas. Con solución también puede quedarse dando vueltas. Si empieza donde la curva está plana, divide entre 0. Si la curva toca el 0 sin cruzarlo, va despacio. Y con números muy grandes encuentra la solución y no se da cuenta, porque el margen es fijo.
- **Se resuelve:** no dejarle salir de un tramo con cambio de signo (`newton_sin_salirse`), apartarse un poco si está plano (`newton_con_empujon`), y parar cuando el punto deja de moverse (`newton_hasta_pararse`).
- **Variantes:** con la recta de los dos últimos puntos (`secante`), que gasta más vueltas y menos cuentas. Y sin repetir ninguna (`newton_guardando`).
- **En la práctica:** `newton`, de `scipy`. Si no se le da la pendiente, usa la secante.
- **Se mide:** diez mil ecuaciones a la vez, una por una y con una lista de `numpy`.
- **Una costumbre:** un tope de vueltas en todo bucle que podría no acabar, y decir que no se ha llegado.
- **Resolver:** una raíz cualquiera (`raiz_n`), dividir sin dividir (`inverso`), a cuántos sitios distintos llega (`destinos`) y el cero de un polinomio con Horner (`cero_exacto`).
- **Rómpelo:** preguntar si vale 0 justo. Falta un caso: una solución que no se pueda guardar.

### 5.6 Punto medio y trapecio

`trapecio(f, a, b, n)`

- **Sabrás explicar por qué** con el doble de trozos, el error se divide entre cuatro.
- **Se empieza por** el mismo tren, al revés: solo se ve el velocímetro, que marca 0,6 · t². ¿Cuántos metros ha recorrido en 4 segundos? Lo que se recorre es el área que queda debajo de la curva.
- **Python nuevo:** en la práctica, `np.trapezoid()`, y colorear debajo de una curva con `plt.fill_between()`.
- **Dibujo:** gráfica. *Deja tocar:* Añade trozos y mira el área que sobra, y cuánto baja el error cada vez.
- **Cambiar:** regla del punto medio (`punto_medio`), que se equivoca la mitad y hacia el otro lado.
- **Al límite:** Con muy pocos trozos puede saltarse un pico entero. Si la función se dispara en un extremo, falla o no tiene respuesta. Y con 0 trozos, tampoco.
- **Se resuelve:** partir en el doble hasta que dos resultados seguidos coincidan (`trapecio_afinando`).
- **Variantes:** con rectángulos (`area_con_rectangulos`), donde el error solo baja a la mitad. Y mirando una sola vez cada altura (`trapecio_sin_repetir`).
- **En la práctica:** `np.trapezoid`, que trabaja con medidas, y la gráfica con el área pintada.
- **Se mide:** un millón de trozos, con un bucle y con `numpy`.
- **Una costumbre:** probar primero con algo de lo que se sepa la respuesta.
- **Resolver:** los litros que salieron de un grifo (`litros`), el área entre dos curvas (`area_entre`), cuándo se llega (`cuando_llega`) y lo que mide un camino (`largo`).
- **Rómpelo:** avanzar sumando el ancho hasta llegar al final. Falta un caso: unos trozos que no se guarden justos.

### 5.7 Regla de Simpson

`simpson(f, a, b, n)`

- **Sabrás explicar por qué** con los mismos puntos acierta mucho más.
- **Se empieza por** un tonel. En 1615, Kepler publicó cómo calcular cuánto cabe en uno con tres medidas: arriba, en medio y abajo. La de en medio cuenta cuatro veces.
- **Python nuevo:** nada, solo lo ya visto. En la práctica, `quad()`, de `scipy`.
- **Dibujo:** gráfica. *Compara:* trapecio y Simpson con los mismos puntos: rectas contra arcos. Encima de cada punto, cuántas veces cuenta, y debajo, lo que se equivoca cada uno con 2, 4, 8 y 16 trozos.
- **Cambiar:** avisar si n es impar (`simpson_avisando`).
- **Al límite:** Con un número impar de trozos da un resultado malo sin avisar. Y con una función que da saltos casi no gana nada a las rectas.
- **Se resuelve:** poner un trozo más si son impares (`simpson_par`). Para los saltos, cortar en ellos y no mirar en el borde, como `gauss_de_tres`.
- **Variantes:** con dos trapecios (`simpson_con_trapecios`): el mismo número por otro camino. Y eligiendo dónde mirar (`gauss_de_tres`): tres puntos por trozo, y ninguno en el borde.
- **En la práctica:** `quad`, de `scipy`, que se esfuerza más donde hace falta, da también el error y llega hasta el infinito.
- **Se mide:** `simpson` con más y más trozos, y `quad`.
- **Una costumbre:** devolver también cuánto te puedes equivocar.
- **Resolver:** un tonel con tres medidas (`tonel`), la temperatura media de un día (`media_de`), cuánta gente mide entre dos alturas (`entre`) y cuántos trozos hacen falta (`trozos_para`).
- **Rómpelo:** dividir el tramo sin decimales. Falta un caso: uno que no se reparta justo.


## Etapa 6. Recursión

**Pregunta de apertura.** ¿Cómo se resuelve un problema usando el mismo problema, pero más chico?

**Presentación.** Para ordenar cien fichas de una biblioteca puedes repartirlas entre dos personas, y juntar después los dos montones. ¿Y qué hace cada una con sus cincuenta? Lo mismo: repartirlas. Hay muchos problemas así, que por dentro llevan otro igual y más chico. En Python se escriben con una función que se llama a sí misma, y con un caso tan fácil que ya no hace falta llamar a nadie.

**Problema de cierre.** Encontrar los 8 cuadrados mágicos de 3 × 3 probando ordenaciones.

**El laboratorio gana.** Enumerar permutaciones y subconjuntos, y calcular determinantes.

**La web tiene que aprender.** Seguir las llamadas de una función a sí misma, y las listas que devuelve cada una. Dibujar esas llamadas como una pila, como un árbol y como una rejilla. Y aceptar un texto como dato: los palos de Hanoi se llaman con letras.

**Respuesta.** Con una función que se llama a sí misma. Hace falta un caso tan fácil que se contesta sin llamar a nadie, y que cada llamada esté más cerca de él. No hay que seguir las llamadas por dentro: basta con fiarse de lo que promete cada una. Lo que cambia de un problema a otro es cuánto cuesta, y se sabe antes de ejecutar nada. Si se quita un elemento y se pregunta una vez, como en el factorial, va deprisa. Si se pregunta dos o más veces, el trabajo se dobla con cada elemento, o crece todavía más, y con unas decenas ya no termina. Y si se parte por la mitad, como en Mergesort, vuelve a ir deprisa.

**Problemas mezclados.** Lo que ocupa una carpeta con carpetas dentro (`ocupa`), los pliegues de una tira de papel (`pliegues`), en qué orden puedes vestirte (`maneras_de_vestirse`), qué cajas llevar en la furgoneta (`mejor_carga`), quién hace cada trabajo (`mas_barato_posible`) y qué clientes están en dos tiendas (`en_las_dos`).

### 6.1 Factorial y conteo

`factorial(n)`

- **Sabrás explicar por qué** una función puede usarse a sí misma si hay un caso que la detiene.
- **Se empieza por** una lista de 4 canciones en modo aleatorio: ¿en cuántos órdenes pueden sonar? Suena una, y quedan 3, con la misma pregunta.
- **Python nuevo:** recursión. En la práctica, `math.factorial()`, `math.perm()` y `math.comb()`, que ya salió con Pascal.
- **Dibujo:** llamadas. *Pregunta:* ¿Qué número recibe la llamada nueva? ¿Cuál sigue cuando esta termina? Una fila por llamada, con la cuenta a medias, «4 × ▢», que se rellena al volver. Al lado, los órdenes como puntos: los de la fila de abajo, repetidos.
- **Cambiar:** repartir tres medallas entre ocho personas. Solo cambia cuándo se para. Elegir `k` cosas entre `n`, que era lo previsto, necesita dos llamadas, y pasa a los subconjuntos.
- **Al límite:** El 0 da 1. Con -1 Python se queda sin espacio para más llamadas. Y con 1000 también, aunque ese sí tiene factorial.
- **Se resuelve:** negarse con los negativos y los decimales, y hacerlo con un bucle.
- **Variantes:** multiplicar al bajar (`factorial_acumulando`), que enseña dónde se hacen las cuentas. Y partir por la mitad (`factorial_por_mitades`), que tiene 11 llamadas abiertas donde la oficial tiene 1001.
- **En la práctica:** `math.factorial`, `math.perm` y `math.comb`.
- **Se mide:** `factorial` y `math.factorial`.
- **Una costumbre:** probar desde el caso más chico.
- **Resolver:** equipos de tres (`equipos`), saludos en una reunión (`saludos`), un orden de canciones para cada persona del mundo (`canciones_para`) y las letras de una palabra (`ordenes_de_letras`).
- **Rómpelo:** un caso base que se come el 0. Falta un caso: el más chico.

### 6.2 Torres de Hanoi

`hanoi(n, desde, hasta, libre)`

- **Sabrás explicar por qué** mover n discos es mover dos veces n − 1.
- **Se empieza por** el juguete, que se puede jugar en la misma página. El truco es mirar el disco grande y no los chicos.
- **Python nuevo:** unir listas con `+`. En las variantes, `.pop()`. En la práctica, `yield`.
- **Dibujo:** los palos y, debajo, las llamadas que esperan. *Pregunta:* ¿A qué palo se apartan los de encima? ¿Qué disco mueve esta llamada?
- **Cambiar:** contar movimientos sin listarlos.
- **Al límite:** Si ya está donde se pide, la mueve igual. Con 64 discos la lista no cabría en ningún ordenador.
- **Se resuelve:** otro caso base, y preguntar solo por el movimiento número `k`.
- **Variantes:** con una lista de lo pendiente (`hanoi_con_pila`), que es lo que guarda Python. Y mirando los palos (`hanoi_girando`), que es como se hace a mano.
- **En la práctica:** un generador, que da los movimientos de uno en uno.
- **Se mide:** cuánto se tarda en tener el primero.
- **Una costumbre:** llamar por su nombre a los datos que se confunden.
- **Resolver:** las veces que se mueve cada disco (`veces_que_se_mueve`), un botón de deshacer (`deshacer`), un árbitro (`es_valida`) y otra regla: solo al palo de al lado (`hanoi_de_al_lado`).
- **Rómpelo:** se apartan los de encima al palo que no es. Falta un caso: dos discos.

### 6.3 Generar permutaciones

`permutaciones(lista)`

- **Sabrás explicar por qué** hay n! ordenaciones.
- **Se empieza por** tres recados, y el camino más corto para hacerlos. Hay que mirar todos los órdenes sin olvidar ninguno.
- **Python nuevo:** partes de una lista `lista[:i]`. En la práctica, `permutations` y las tuplas.
- **Dibujo:** un árbol, de izquierda a derecha. *Pregunta:* ¿Cuántos órdenes le van a devolver? ¿Qué número pone delante?
- **Cambiar:** solo da tiempo a hacer dos de los recados. Quedarse con los que empiezan por uno dado, que era lo previsto, se resuelve con una línea y no enseña nada nuevo.
- **Al límite:** Una lista vacía tiene un orden. Con dos elementos iguales, los repite. Con 10 ya son 3 628 800.
- **Se resuelve:** no abrir la rama de un número que ya fue delante, y saltar directamente al orden número `k`.
- **Variantes:** meter el primero en todos los huecos (`permutaciones_insertando`), y sacar cada orden del anterior, sin recursión (`permutaciones_una_tras_otra`).
- **En la práctica:** `permutations`, de `itertools`.
- **Se mide:** `permutaciones` y `permutations`.
- **Una costumbre:** mirar de uno en uno, sin guardar.
- **Resolver:** el camino más corto (`ruta_mas_corta`), una mesa redonda (`en_mesa_redonda`), una clave de la que solo se saben las cifras (`claves_posibles`) y damas que no se atacan (`damas`).
- **Rómpelo:** quitar al elegido por su valor. Falta un caso: los repetidos.

### 6.4 Generar subconjuntos

`subconjuntos(lista)`

- **Sabrás explicar por qué** cada elemento duplica el total.
- **Se empieza por** las monedas del bolsillo, y qué cantidades se pueden pagar justas. Con cada moneda hay dos opciones: entra o no entra.
- **Python nuevo:** comprensiones `[… for …]`. En la práctica, `combinations`.
- **Dibujo:** una rejilla que se copia a sí misma. *Pregunta:* ¿Qué monedas llevará la última fila que salga? Leída con unos y ceros, es contar en binario.
- **Cambiar:** solo los de tamaño k, sin hacer los demás.
- **Al límite:** Una lista vacía tiene un subconjunto. Con dos monedas iguales, los repite. Con 40 harían falta más de doscientos discos de un terabyte.
- **Se resuelve:** preguntar cuántas de las iguales entran, y sacar uno solo por su número.
- **Variantes:** con un bucle (`subconjuntos_con_bucle`), contando en binario (`subconjuntos_contando`) y cambiando una sola cosa cada vez (`subconjuntos_cambiando_una`), que es el orden en que se mueven los discos de Hanoi.
- **En la práctica:** `combinations`, de `itertools`.
- **Se mide:** elegir a 3 entre 15, haciéndolos todos o solo esos.
- **Una costumbre:** saber cuántos tienen que salir.
- **Resolver:** lo que se puede pagar (`cantidades`), los partidos de una liguilla (`partidos`), con qué monedas (`con_que_pagar`) y dos maletas que pesen parecido (`diferencia_menor`).
- **Rómpelo:** poner el primero solo, y no con los demás. Falta un caso: dos elementos.

### 6.5 Determinante por filas

`determinante(a)`

- **Sabrás explicar por qué** nadie lo calcula así con matrices grandes.
- **Se empieza por** los tickets de un bar, en los que solo pone el total. ¿Se puede saber lo que vale cada cosa? Hay un número que lo dice.
- **Python nuevo:** nada, solo lo ya visto. En la práctica, `numpy.linalg.det` y `sympy.Matrix`.
- **Dibujo:** la tabla tapada y su árbol. *Pregunta:* ¿Cuál es el determinante de lo que queda? ¿Se suma o se resta? *Deja tocar:* Agranda la matriz y mira crecer el árbol.
- **Cambiar:** contar de cuántas maneras se reparten unos turnos. Es la misma función sin restar. Desarrollar por la primera columna, que era lo previsto, da siempre el mismo resultado, y no hay nada que comprobar.
- **Al límite:** Con una tabla que no es cuadrada da un número cualquiera. Con decimales no llega a 0. Una matriz de 12 × 12 ya es demasiado.
- **Se resuelve:** mirar antes si es cuadrada, pasar los decimales a enteros, y restar filas para que haya una sola llamada (`determinante_condensando`).
- **Variantes:** saltarse los ceros (`determinante_saltando_ceros`), y sumar una multiplicación por cada permutación (`determinante_con_permutaciones`).
- **En la práctica:** `det`, de NumPy y de SymPy.
- **Se mide:** `determinante` y `numpy.linalg.det`. La ventaja se dispara.
- **Una costumbre:** calcular cuánto va a tardar algo antes de lanzarlo.
- **Resolver:** si bastan unos tickets (`hay_precios`), lo que ocupa un triángulo (`area_del_triangulo`), el número que lo estropea (`valor_que_estropea`) y los precios (`precios`).
- **Rómpelo:** al saltar los ceros se olvida cambiar el signo. Falta un caso: un 0 que no está al final.

### 6.6 Mergesort

`mergesort(lista)`

- **Sabrás explicar por qué** partir y unir cuesta menos que comparar todos con todos.
- **Se empieza por** dos montones de cartas que ya vienen en orden: para juntarlos basta con mirar el de arriba de cada uno.
- **Python nuevo:** nada, solo lo ya visto. En la práctica, `merge()`, de `heapq`. Se hizo la primera de su etapa, y explicaba ella la recursión. Ahora la explica el factorial, y aquí se cuenta por qué partir por la mitad cuesta tan poco.
- **Dibujo:** llamadas. *Compara:* inserción y mergesort con los mismos datos. Las cartas bajan al partir y suben al juntar. *Pregunta:* ¿Cuáles serán las dos primeras cartas que se comparen? ¿Con cuántas comparaciones se juntan estos dos montones?
- **Cambiar:** quedarse con cada número una sola vez. Contar comparaciones pide devolver dos cosas a la vez, y pasa a los problemas.
- **Al límite:** Con listas muy cortas gana la inserción. Una lista que ya venía en orden se parte entera igual. Y los números leídos de un archivo son textos: «10» va antes que «9».
- **Se resuelve:** mirar, antes de juntar, si la segunda mitad empieza donde acaba la primera. Y dar una función que diga qué se compara, que es el `key` de `sorted`.
- **Variantes:** partir en uno y los demás (`mergesort_de_uno_en_uno`), que es la inserción otra vez, y enseña que lo que ahorra es partir por la mitad. Sin recursión, de abajo arriba (`mergesort_de_abajo_arriba`). Y con la inserción en los trozos cortos (`mergesort_con_insercion`), como hace Python.
- **En la práctica:** `sorted` para ordenar, y `merge`, de `heapq`, para juntar lo que ya está en orden, aunque no quepa en la memoria.
- **Se mide:** `mergesort` y `sorted`. Al revés que con la inserción, la ventaja casi no crece: la idea es la misma.
- **Una costumbre:** partir un programa en piezas que se prueban por separado.
- **Resolver:** dos colas que se juntan en una (`una_sola_fila`), las rondas de un torneo (`rondas`), los diarios de varias tiendas (`juntar_todas`) y cuánto desorden hay en una lista muy larga (`desorden_rapido`).
- **Rómpelo:** se pierde lo que queda en el segundo montón. Falta un caso: una lista que ya venía en orden.


## Etapa 7. Recordar

**Pregunta de apertura.** ¿Cuánto se ahorra guardando lo que ya se calculó?

**Presentación.** Alguien te pregunta cuánto es 17 × 23. Haces la cuenta y contestas. Al rato te lo pregunta otra vez. ¿La haces de nuevo? Las funciones de la etapa anterior sí: no se acuerdan de nada, y algunas repiten la misma pregunta millones de veces. En esta apuntan cada respuesta, y antes de calcular miran si ya la tienen. Con eso, cuentas que tardarían siglos salen al momento.

**Problema de cierre.** Un corrector que propone la palabra más parecida de una lista.

**El laboratorio gana.** Contar particiones, optimizar y comparar textos. Los diccionarios se ven en «Lo que hay definido».

**La web tiene que aprender.** Diccionarios como dato y como variable, también con parejas como clave. Dibujar las llamadas que ya no se repiten, y tablas que se rellenan casilla a casilla. Seguir una función con `@cache`, que cuando ya sabe la respuesta no llega a llamarse.

**Respuesta.** Casi todo, si las preguntas se repiten, y nada, si no se repiten. El trabajo deja de ser cuántas veces se pregunta y pasa a ser cuántas preguntas distintas hay. Hay dos maneras de recordar. De arriba abajo, con una función que se llama a sí misma y un cuaderno donde apunta: solo se calcula lo que hace falta, pero las llamadas se acumulan. Y de abajo arriba, con una tabla que se rellena desde lo más chico: no hay llamadas, pero se calcula todo. En las dos hay que saber lo mismo: con qué respuestas más chicas se contesta la grande, y qué hace que dos preguntas sean la misma.

**Problemas mezclados.** La palabra que más se repite (`la_mas_usada`), el camino más barato por una cuadrícula (`paso_mas_barato`), trabajar sin dos días seguidos (`mejor_paga`), la furgoneta de la etapa anterior con cuarenta cajas (`mejor_carga_grande`), un texto sin espacios (`maneras_de_separar`) y los billetes del tren (`abonos`).

### 7.1 Fibonacci

`fibonacci(n, vistos)`

- **Sabrás explicar por qué** la versión directa repite los mismos cálculos miles de veces.
- **Se empieza por** una escalera que se sube de uno en uno o de dos en dos. Estás en el primer peldaño: ¿de cuántas maneras llegas al sexto? Contado desde el primer peldaño y no desde el suelo, sale justo el número de Fibonacci.
- **Python nuevo:** diccionarios `{}`, `in`, `not in`. En la práctica, `@cache`.
- **Dibujo:** el árbol de todas las preguntas. *Compara:* se encienden las que se hacen, y quedan en gris las que se ahorran. Debajo, el cuaderno. *Pregunta:* ¿Esta ya está apuntada?
- **Cambiar:** con peldaños rotos, que no se pueden pisar. La versión con un bucle, que era lo previsto, da lo mismo, no hay nada que comprobar, y pasa a las variantes.
- **Al límite:** Con un número negativo contesta un disparate. Con 1000, la recursión se queda sin espacio aunque recuerde. Y se fía de un cuaderno que venía escrito.
- **Se resuelve:** negarse con los negativos, preguntar antes por los de en medio para que el cuaderno ya esté medio lleno, y no dejar que el cuaderno venga de fuera.
- **Variantes:** sin apuntar nada (`fibonacci_sin_apuntar`), de abajo arriba con dos variables (`fibonacci_de_abajo_arriba`) y a saltos, doblando (`fibonacci_doblando`), que es la potencia rápida otra vez.
- **En la práctica:** `@cache`, de `functools`: una línea encima de la función torpe.
- **Se mide:** la misma función con `@cache` y sin él.
- **Una costumbre:** no poner un diccionario como valor por defecto.
- **Resolver:** los antepasados de un zángano (`antepasados`), cruzar perdiendo pocas vidas (`menos_vidas`), dos números que suman (`dos_que_suman`) y la cuenta más larga que acaba en 1 (`la_mas_larga`).
- **Rómpelo:** la fórmula con la raíz de 5. Falta un caso: los números grandes.

### 7.2 Particiones de un entero

`particiones(n, mayor, vistos)`

- **Sabrás explicar por qué** cada forma usa la parte más grande, o no la usa.
- **Se empieza por** cinco personas que se reparten en mesas. Solo importa cuántas hay en cada una. Con una mesa grande o sin ella: cada camino deja otro reparto más chico.
- **Python nuevo:** una pareja `(n, mayor)` como clave.
- **Dibujo:** el cuaderno, puesto como una tabla: una fila por tamaño y una columna por personas. Las llamadas van saltando por ella, y solo se rellenan las casillas que hacen falta. *Pregunta:* ¿Esta llamada ya se calculó?
- **Cambiar:** solo con mesas de tamaños distintos.
- **Al límite:** Un negativo cuenta como 0 formas, y eso hace que todo encaje. Con una mesa de tamaño negativo no termina. Con 600 personas son demasiadas casillas, y la página se detiene.
- **Se resuelve:** cambiar `==` por `<=` (`particiones_comprobando`), y llenar la tabla de abajo arriba, con una sola fila (`particiones_por_tamanos`).
- **Variantes:** sin apuntar (`particiones_sin_apuntar`) y con la cuenta de Euler (`particiones_de_euler`).
- **En la práctica:** `partition` y `partitions`, de SymPy.
- **Se mide:** `particiones` y `partition`.
- **Una costumbre:** comprobar que las preguntas se repiten antes de apuntarlas.
- **Resolver:** cajas de botellas (`maneras_de_embalar`), que nadie se siente solo (`sin_nadie_solo`), decir cuáles son (`que_mesas`) y caminos con esquinas cortadas (`caminos`).
- **Rómpelo:** en la clave falta el tamaño. Falta un caso: dos preguntas distintas con la misma clave.

### 7.3 Cambio de monedas

`monedas(total, valores)`

- **Sabrás explicar por qué** tomar siempre la moneda mayor puede salir mal.
- **Se empieza por** una máquina que tiene que devolver 6 con monedas de 1, 3 y 4.
- **Python nuevo:** `import math`, `math.inf` y `min`. Ya salieron en «En la práctica», que se puede saltar: aquí se explican otra vez.
- **Dibujo:** casillas del 0 al total. En cada una, las monedas con las que se llega. *Pregunta:* ¿Desde qué casilla conviene llegar? *Enseña el fallo:* la mayor primero usa tres, y bastan dos.
- **Cambiar:** contar de cuántas maneras se puede pagar, si importa el orden. Con monedas de 1 y 2 vuelve a salir Fibonacci. Decir qué monedas se usan, que era lo previsto, puede tener varias respuestas buenas, y pasa a los problemas con datos en los que solo hay una.
- **Al límite:** Si no se puede formar, responde infinito. Con decimales falla. Con un millón no termina.
- **Se resuelve:** contar en céntimos, y dar de una vez las monedas grandes que seguro hacen falta.
- **Variantes:** la mayor primero (`monedas_la_mayor_primero`), que falla con algunas monedas, y por rondas (`monedas_por_rondas`).
- **En la práctica:** `milp`, de SciPy: se dice qué se quiere, y no cómo buscarlo.
- **Se mide:** `monedas` y `milp`, con cantidades cada vez más grandes.
- **Una costumbre:** buscar un caso que lleve la contraria.
- **Resolver:** sumar cuadrados (`cuadrados`), decir qué monedas (`cuales`), una sola de cada (`una_de_cada`) y la primera cantidad en la que falla la mayor primero (`donde_falla`).
- **Rómpelo:** poner un número grande en lugar de infinito. Falta un caso: que no se pueda.

### 7.4 Subsecuencia común

`subsecuencia(a, b)`

- **Sabrás explicar por qué** cada casilla solo necesita a sus tres vecinas.
- **Se empieza por** dos versiones de un archivo de cinco líneas. ¿Cuáles siguen estando, y en el mismo orden? Es lo que calcula un programa que enseña los cambios.
- **Python nuevo:** una tabla de ceros hecha de una vez, y `-=`.
- **Dibujo:** tabla, con una letra por fila y otra por columna. *Pregunta:* ¿De qué vecina sale esta casilla? Al final, el camino de vuelta y las líneas con su `-` y su `+`.
- **Cambiar:** el trozo seguido más largo que comparten, que sirve para encontrar copias. Devolver solo el largo, que era lo previsto, es borrar líneas.
- **Al límite:** Puede haber varias respuestas igual de largas: devuelve una. Una mayúscula ya es otra letra. Con dos textos largos no termina.
- **Se resuelve:** pasar a minúsculas, y quitar antes el comienzo y el final que son iguales, que es lo que hacen los programas de verdad.
- **Variantes:** sin apuntar (`subsecuencia_sin_apuntar`) y guardando los textos y no los largos (`subsecuencia_en_dos_filas`).
- **En la práctica:** `difflib`, que viene con Python.
- **Se mide:** `subsecuencia` y `SequenceMatcher`.
- **Una costumbre:** comparar por trozos con sentido.
- **Resolver:** si una palabra está escondida en otra (`se_esconde`), las letras que sobran para que se lea igual al revés (`sobran`), los libros que hay que mover (`libros_que_mover`) y la lista de cambios (`cambios`).
- **Rómpelo:** quedarse con las letras que están en los dos. Falta un caso: las mismas letras en otro orden. Ir cogiendo la primera que coincide, que era lo previsto, puede dar otra respuesta igual de buena, y no se sabría si es un fallo. Se cuenta en «Entender».

### 7.5 Distancia de edición

`distancia(a, b)`

- **Sabrás explicar por qué** quitar, poner y cambiar son las tres vecinas de la tabla.
- **Se empieza por** una palabra mal escrita. Alguien ha puesto «cero». ¿Quería decir «pero», «cerro» o «perro»? Hay que medir cuál está más cerca, en toques de teclado.
- **Python nuevo:** `from … import`, `@cache`.
- **Dibujo:** tabla. *Deja tocar:* Escribe dos palabras y sigue el camino de cambios. Las casillas a las que se llega otra vez se encienden sin volver a calcularse.
- **Cambiar:** que dos letras cruzadas cuenten como un solo error, porque es fácil cometerlo al teclear deprisa. Que cambiar cueste 2, que era lo previsto, pasa a los problemas (`sin_cambiar`): es la ficha anterior con otras palabras.
- **Al límite:** Dos textos largos agotan las llamadas. Una mayúscula o una tilde ya es un error.
- **Se resuelve:** la tabla, de abajo arriba (`distancia_con_tabla`), y pasar antes a minúsculas y sin tildes (`distancia_sin_tildes`).
- **Variantes:** sin recordar (`distancia_sin_apuntar`) y con un tope (`distancia_con_tope`), que no recuerda nada y no le hace falta.
- **En la práctica:** `get_close_matches`, de `difflib`.
- **Se mide:** buscar una palabra en una lista, con la tuya y con `get_close_matches`. No miden lo mismo, y con palabras muy parecidas pueden proponer otra.
- **Una costumbre:** poner un límite a lo que se recuerda.
- **Resolver:** solo quitar y poner (`sin_cambiar`), una palabra a medio escribir (`mientras_escribe`), nombres que pueden ser el mismo (`posibles_repetidos`) y decir qué cambios son (`que_cambiar`).
- **Rómpelo:** comparar letra con letra. Falta un caso: que algo se corra de sitio.

## Etapa 8. Construir objetos

**Pregunta de apertura.** ¿Cómo se enseña a Python una clase de número o de objeto que no conoce?

**Presentación.** Escribe `1/2 + 1/3 + 1/6 == 1` y Python contesta `False`. No es un fallo: calcula cada división por separado, en decimales, y los decimales se cortan. Lo que trae puesto son los números, los textos y las listas. Las fracciones, los polinomios o las cartas de una baraja no los conoce hasta que alguien se los enseña. En esta etapa lo haces tú: dices qué lleva dentro cada cosa, cómo se escribe y qué quiere decir `+` entre dos. Las dos últimas fichas van de juntar cosas: primero con el conjunto, un objeto que Python trae hecho, y después con los grupos que salen al decidir cuándo dos cosas cuentan como la misma.

**Problema de cierre.** Una torre de libros que sobresale de la mesa: cuánto se puede asomar con veinte. Es la mitad de 1 + 1/2 + 1/3 + … + 1/20, que hay que sumar de forma exacta para ver cuánto se equivocan los decimales.

**El laboratorio gana.** Operar con fracciones y polinomios escribiendo `+` y `*`, y con conjuntos. «Lo que hay definido» enseña un objeto por dentro.

**La web tiene que aprender.** Enseñar una clase entera y seguir uno de sus métodos. Ver un objeto por dentro, con los nombres que se escriben en el código: `self.num`. Una ficha cuyo algoritmo es una expresión, como `Fraccion(1, 3) + Fraccion(1, 6)`, y no una llamada. Conjuntos y funciones de dos datos como entrada.

**Respuesta.** Con una clase: se dice qué guarda cada objeto y qué sabe hacer. Lo que guarda se prepara una vez, al crearlo, y ahí se rechaza el que esté mal hecho. Lo que sabe hacer son funciones que reciben el objeto, y algunas tienen nombres que Python reconoce: `__add__` es lo que ejecuta cuando encuentra un `+`. A partir de ahí el resto del programa no necesita saber cómo está hecho. Es la misma idea de siempre, dar nombre a algo para no tener que pensarlo dos veces. Una función le da nombre a unos pasos, y una clase, a unos datos con sus pasos. También se decide cuándo dos cosas son iguales, y no es un detalle: de ahí sale qué cabe en un conjunto y qué grupos se forman.

**Problemas mezclados.** Una hora que da la vuelta a medianoche (`Hora`), quién no ha contestado (`sin_contestar`), lo que comparten dos polinomios (`mcd_polinomios`), palabras con las mismas letras (`anagramas`), quién va primero en una liga (`Equipo`) y una hoja de sudoku (`sudoku_sin_fallos`).

### 8.1 Fracciones exactas

`Fraccion(num, den)`

- **Sabrás explicar por qué** 1/3 + 1/6 da exactamente 1/2.
- **Se empieza por** un reparto: la mitad, un tercio y un sexto de una herencia. Son justo el total, y Python dice que no llega: 0,9999999999999999. Las piezas de un tercio y las de un sexto no miden lo mismo, y hay que partirlas hasta que sí.
- **Python nuevo:** `class`, `self`, `__init__`, `__add__`, `__mul__`, `__eq__` y `__repr__`.
- **Dibujo:** dos barras del mismo largo, partidas en trozos. Se parten las dos hasta que las piezas miden lo mismo, se juntan, y al final se agrupan las que se pueden. *Deja tocar:* más o menos piezas en cada barra. *Pregunta:* ¿En cuántas piezas hay que partir las dos?
- **Cambiar:** restar y dividir (`__sub__` y `__truediv__`).
- **Al límite:** El denominador 0 se rechaza. Uno negativo se arregla solo, gracias al signo que devuelve `mcd`. Sumarle un número entero falla, y con decimales sale un disparate.
- **Se resuelve:** convertir el entero en fracción (`FraccionConEnteros`) y no dejar que se cree con decimales (`FraccionDeEnteros`).
- **Variantes:** sin clase, con los cuatro números sueltos (`sumar_fracciones`), y simplificando solo cuando se le pide (`FraccionPerezosa`).
- **En la práctica:** `Fraction`, de `fractions`.
- **Se mide:** sumar muchas fracciones con la tuya y con `Fraction`.
- **Una costumbre:** que un objeto no pueda existir mal hecho.
- **Resolver:** qué falta para el total (`que_sobra`), un decimal escrito como fracción (`desde_decimal`), cuál es mayor sin dividir (`la_mayor_de`) y las fracciones de los egipcios (`egipcia`).
- **Rómpelo:** el divisor común, siempre positivo. Falta un caso: el denominador negativo.

### 8.2 Suma y producto de polinomios

`Polinomio(coeficientes)`

- **Sabrás explicar por qué** multiplicar polinomios es multiplicar números sin llevar.
- **Se empieza por** un huerto cuadrado al que se le añaden 2 metros de largo y 3 de ancho. Su lado no se sabe, y aun así se puede decir cuántos metros cuadrados tiene. 12 × 13 da 156, y (x + 2)(x + 3), 1, 5 y 6.
- **Python nuevo:** `__call__`, `enumerate`.
- **Dibujo:** los productos, uno por fila, como en una multiplicación a mano. Los que van a la misma potencia caen en la misma columna, y debajo se van sumando. *Pregunta:* ¿En qué casilla se suma este producto?
- **Cambiar:** sumar polinomios de distinto grado (`__add__`).
- **Al límite:** Los ceros de delante hacen parecer mayor el grado. Con mil coeficientes en cada uno son más de un millón de productos.
- **Se resuelve:** quitar los ceros de delante (`PolinomioLimpio`) y multiplicar dos números enormes en lugar de dos listas (`multiplicar_de_golpe`).
- **Variantes:** cada coeficiente de una vez (`multiplicar_por_columnas`) y con tres productos en lugar de cuatro (`karatsuba`).
- **En la práctica:** `polymul`, de NumPy, y las expresiones de SymPy.
- **Se mide:** multiplicar dos polinomios largos con la tuya y con NumPy.
- **Una costumbre:** `__repr__` que se pueda copiar y pegar.
- **Resolver:** el que vale 0 donde le digas (`desde_raices`), de cuántas maneras salen los dados (`dados`), escribirlo como en un libro (`como_se_escribe`) y ahora sí, llevando (`multiplicar_llevando`).
- **Rómpelo:** guardar en lugar de sumar. Falta un caso: dos productos que van al mismo sitio.

### 8.3 División de polinomios

`dividir(p, q)`

- **Sabrás explicar por qué** es la división larga del papel.
- **Se empieza por** el huerto de antes, al revés: se sabe cuánto mide todo y cuánto un lado. ¿Y el otro?
- **Python nuevo:** devolver dos cosas, y recogerlas; `try` y `except`.
- **Dibujo:** la división larga, con una fila por resta. *Pregunta:* ¿Por cuánto hay que multiplicar ahora?
- **Cambiar:** dividir entre x − a con una sola fila (`dividir_entre`), y ver que el resto es lo que da Horner.
- **Al límite:** Con decimales el resto no llega a 0: con fracciones sí. Un 0 delante en el divisor lo rompe. Entre uno más largo no hay nada que dividir.
- **Se resuelve:** quitar los ceros de delante (`dividir_sin_ceros`) y dividir con fracciones (`dividir_exacto`).
- **Variantes:** llamándose a sí misma (`dividir_recursivo`) y escribiendo el cociente encima del dividendo (`dividir_en_su_sitio`).
- **En la práctica:** `polydiv`, de NumPy, y `div`, de SymPy.
- **Se mide:** dividir con la tuya y con NumPy, que aquí apenas gana.
- **Una costumbre:** recoger solo el error que esperas.
- **Resolver:** quitar una solución que ya se conoce (`las_que_quedan`), probar varias sin que se pare (`cuales_dividen`), pasar un polinomio a otro punto de partida (`desde_otro_momento`) y el código que descubre un mensaje estropeado (`codigo_de_control`).
- **Rómpelo:** divide lo de dentro entre el primer número del divisor, y olvida hacer lo mismo con el divisor. Falta un caso: que el divisor no empiece por 1.

### 8.4 Operaciones con conjuntos

`interseccion(a, b)`

- **Sabrás explicar por qué** un conjunto responde si algo está sin mirarlo todo.
- **Se empieza por** un cambio de cromos: los que te faltan y los que a otra persona le sobran. Con dos listas se mira cada cromo contra todos los demás.
- **Python nuevo:** `set`, `add`, y las operaciones `|`, `&` y `-`.
- **Dibujo:** una cajonera con diez cajones: a cada cromo le toca el de su última cifra. Debajo, dos barras. *Compara:* cuánto se mira con los cajones y cuánto buscando en la lista. *Pregunta:* ¿En qué cajón hay que mirar?
- **Cambiar:** los que están en una sola de las dos listas (`en_una_sola`).
- **Al límite:** Una lista no puede ser elemento de un conjunto. Se pierden el orden y las veces.
- **Se resuelve:** con parejas en lugar de listas (`interseccion_de_filas`), y con una lista que conserva el orden (`interseccion_en_orden`).
- **Variantes:** con listas (`interseccion_con_listas`) y con las dos ordenadas, avanzando con dos dedos (`interseccion_ordenada`).
- **En la práctica:** `&`, y `intersection`.
- **Se mide:** buscar en una lista y en un conjunto.
- **Una costumbre:** elegir dónde se guarda algo por lo que se le va a preguntar.
- **Resolver:** si hay repetidos (`hay_repetidos`), la racha más larga (`racha_mas_larga`), a quién puedes conocer (`amigos_de_amigos`) y las letras que faltan (`letras_que_faltan`).
- **Rómpelo:** junta las dos listas y se queda con lo que sale dos veces. Falta un caso: uno repetido en la misma lista.

### 8.5 Relaciones

`clases(elementos, relacion)`

- **Sabrás explicar por qué** una equivalencia reparte todo en grupos que no se pisan.
- **Se empieza por** una cena para seis personas de distintas edades, repartidas en mesas. Con la regla «son de la misma década» sale un reparto. Con «se llevan 5 años o menos», no hay ninguno bueno.
- **Python nuevo:** `lambda` con dos datos, `all`, `any` y, en una variante, `break`.
- **Dibujo:** las personas en círculo, con una línea entre las que van juntas, y las mesas debajo. *Deja tocar:* cambia la regla y mira quién acaba en dos mesas, o en ninguna. *Pregunta:* ¿Cuántos se sientan en esta mesa?
- **Cambiar:** decir si una relación sirve para ordenar (`es_orden`).
- **Al límite:** Si la relación no es transitiva, los grupos se pisan y el resultado engaña. Con muchos elementos y muchos grupos se compara demasiado.
- **Se resuelve:** comprobarlo antes (`clases_revisadas`) y juntar a los que se relacionan a través de otros (`clases_en_cadena`).
- **Variantes:** comparando con uno de cada grupo (`clases_con_ejemplo`) y con una etiqueta en lugar de una relación (`clases_por_etiqueta`).
- **En la práctica:** `groupby`, de pandas, y `defaultdict`.
- **Se mide:** comparar por parejas y agrupar por etiqueta.
- **Una costumbre:** comprobar lo que un algoritmo da por hecho.
- **Resolver:** agrupar por lo que tú digas (`agrupar_por`), los que nadie relaciona (`sueltos`), si está bien repartido (`es_reparto`) y las horas del reloj (`misma_hora`).
- **Rómpelo:** compara cada uno solo con el anterior. Falta un caso: que los del mismo grupo no estén seguidos.


# Bloque 3. Herramientas

**Al terminar podrás** cifrar un mensaje, romper el cifrado y encontrar el camino más corto.

## Etapa 9. Transformar

**Pregunta de apertura.** ¿Cómo se resuelven muchas ecuaciones a la vez sin equivocarse?

**Presentación.** Tienes dos tickets de un bar y quieres saber lo que cuesta un café. Con dos se hace a ojo. Con treinta precios y treinta tickets, no: hay que saber por dónde empezar, y no equivocarse en ninguna de las cuentas. El truco de esta etapa es no atacar el problema, sino **cambiarlo por otro más fácil que tiene la misma respuesta**. Se le quita a una fila otra, las veces que haga falta para que aparezca un 0. Se repite, y cuando hay bastantes ceros la respuesta se lee sola. Con eso, una y otra vez, se mide un terreno, se sabe cuántos datos sobran, se resuelve un sistema y se endereza una foto. La última ficha es distinta: una tabla que se aplica muchas noches seguidas, sin pasar por todas.

**Problema de cierre.** Una pelota lanzada desde una ventana, y tres fotos con la altura a la que estaba. Con las tres sale la curva entera, y con la curva, cuándo llega al suelo. Une esta etapa con la bisección de la 5.

**El laboratorio gana.** Sistemas, inversas, determinantes grandes y potencias de matrices, con fracciones exactas.

**La web tiene que aprender.** Tablas con fracciones que se lean: `3/2`, y no `Fraction(3, 2)`. Una tabla en la que se ve qué fila cambia, cuál se le quita y cuántas veces. Y ver una tabla como un movimiento: una foto que se tuerce y vuelve.

**Respuesta.** Sin resolverlas. Se cambian por otras que dicen lo mismo, y casi siempre el cambio es el mismo: quitarle a una fila otra, las veces justas para que salga un 0. Una máquina lo hace sin pensar, y por eso no se equivoca. Lo que hay que demostrar es una sola cosa, que ese cambio no toca la respuesta, y se demuestra una vez. Es una de las ideas más usadas de la programación: **no resolver un problema difícil, sino convertirlo, paso a paso, en uno fácil**, y estar seguro de que cada paso conserva lo que importa. De regalo, el mismo proceso avisa cuando no hay respuesta, cuando hay infinitas y cuando un dato sobra.

**Problemas mezclados.** Cuánto poner de cada alimento (`raciones`), si unos puntos están en línea (`en_linea`), el ticket mal copiado (`ticket_equivocado`), cuántos conejos habrá (`parejas`), dónde está algo visto desde un robot (`desde_el_robot`) y si unos movimientos llegan a todas las casillas (`llega_a_todas`).

### 9.1 Determinante por eliminación

`determinante_rapido(a)`

- **Sabrás explicar por qué** quitarle a una fila otra no cambia el determinante.
- **Se empieza por** un terreno de cuatro lados, torcido. Si se desliza un lado en la dirección del otro, mide lo mismo, como una baraja que se inclina. Cuando va recto al norte, se mide con una multiplicación.
- **Python nuevo:** en la ficha, nada: `zip` y `Fraction` ya se han visto. En la costumbre, una lista de funciones y `__name__`.
- **Dibujo:** la tabla y, al lado, el terreno. Al quitar una fila, el lado se desliza y el terreno mide lo mismo. *Deja tocar:* los números de la tabla, y tablas de 2, 3 y 4 filas. *Pregunta:* ¿Cuántas veces hay que quitar la fila de arriba para que aquí quede un 0?
- **Cambiar:** contar cuántas multiplicaciones hace (`multiplicaciones`).
- **Al límite:** La tabla de 12 por 12 que no terminaba en la etapa 6 sale al momento. Con decimales da casi 0 en lugar de 0, aunque use fracciones. Si le faltan columnas, falla sin explicarlo; si le sobran, devuelve un número falso.
- **Se resuelve:** leer cada decimal como está escrito (`determinante_de_lo_escrito`), y mirar antes que sea cuadrada (`determinante_rapido_comprobando`).
- **Variantes:** restando como Euclides, sin una sola fracción (`determinante_con_euclides`), y con decimales, eligiendo en cada columna el número más grande (`determinante_con_decimales`).
- **En la práctica:** `np.linalg.det`, y `det`, de SymPy.
- **Se mide:** una tabla de 60 por 60 con la tuya y con NumPy.
- **Una costumbre:** pruebas que se ejecutan solas.
- **Resolver:** un terreno con más lados (`superficie`), si has tocado dentro de un triángulo (`esta_dentro`), el número que lo estropea (`el_que_anula`) y el juego de las quince fichas, que a veces no tiene solución (`se_puede_ordenar`).
- **Rómpelo:** no da la vuelta al signo al cambiar dos filas de sitio.

### 9.2 Forma escalonada y rango

`escalonar(a)`

- **Sabrás explicar por qué** el rango cuenta las filas que dicen algo.
- **Se empieza por** cuatro tickets y tres precios. Parece que sobra uno, y en realidad falta: dos de los cuatro repiten lo que ya decían los otros.
- **Python nuevo:** nada, solo lo ya visto.
- **Dibujo:** la tabla, con los tickets al lado. El que se queda en ceros se tacha. *Deja tocar:* los números de los tickets. *Pregunta:* ¿Qué fila sirve ahora? Se contesta tocándola.
- **Cambiar:** decir qué columnas se quedan sin fila (`columnas_libres`).
- **Al límite:** Una tabla de ceros tiene rango 0. Con decimales, dos filas que dicen lo mismo parecen distintas.
- **Se resuelve:** con un margen (`rango_con_margen`).
- **Variantes:** solo hacia abajo, con la mitad de trabajo (`rango_hacia_abajo`), y de uno en uno, según llegan (`rango_de_una_en_una`).
- **En la práctica:** `np.linalg.matrix_rank`, y `rref`, de SymPy.
- **Se mide:** una tabla de 60 por 60 con la tuya y con NumPy.
- **Una costumbre:** que cada función haga una cosa.
- **Resolver:** cuántos tickets faltan (`tickets_que_faltan`), cuáles se pueden tirar (`los_que_sobran`), si dos tablas dicen lo mismo (`dicen_lo_mismo`) y ajustar una reacción química (`ajustar`).
- **Rómpelo:** una fila por columna. Falta un caso: una columna sin fila en medio de la tabla.

### 9.3 Sistemas lineales

`resolver(a, b)`

- **Sabrás explicar por qué** hay una solución, ninguna o infinitas, y nunca dos.
- **Se empieza por** dos tickets con lo que se pagó. El total se pone como una columna más, y al limpiar la tabla la respuesta estaba esperando ahí.
- **Python nuevo:** `print(*lista)`, y en la costumbre, `except … as error`.
- **Dibujo:** dos rectas. Al quitar una fila de otra, la recta gira, y sigue pasando por el mismo punto. Se va de un cambio a otro con dos flechas. *Deja tocar:* los totales y los números, hasta que no se crucen. *Pregunta:* ¿Cuánto vale el segundo número?
- **Cambiar:** decir cuántas soluciones hay (`cuantas_soluciones`).
- **Al límite:** Si no hay solución, o si hay infinitas, se detiene y dice cuál de las dos. Con medidas de verdad y condiciones de más, casi nunca hay solución.
- **Se resuelve:** buscar la que menos falla (`mejor_solucion`).
- **Variantes:** solo hacia abajo, y volver subiendo (`resolver_hacia_atras`), y acercarse a vueltas (`resolver_por_vueltas`).
- **En la práctica:** `np.linalg.solve`, y `lstsq` si las condiciones no encajan del todo.
- **Se mide:** 60 condiciones con la tuya y con NumPy.
- **Una costumbre:** que el error diga qué ha pasado.
- **Resolver:** una leche con la grasa justa (`mezcla_justa`), cuándo cuestan lo mismo dos tarifas (`donde_se_cruzan`), si supieras uno (`sabiendo`) y una barra que se calienta por las puntas (`calor_en_la_barra`).
- **Rómpelo:** no mira si queda una fila imposible.

### 9.4 Inversa por Gauss-Jordan

`inversa(a)`

- **Sabrás explicar por qué** los pasos que convierten la tabla en la identidad convierten la identidad en la inversa.
- **Se empieza por** una foto que ha salido torcida. Hay que saber de dónde venía cada uno de sus puntos, y son doce millones. En lugar de resolver doce millones de sistemas se resuelven dos.
- **Python nuevo:** en la ficha, nada. En la costumbre, `timeit` y `200_000`.
- **Dibujo:** la foto, y la tabla con la identidad pegada a la derecha. Con cada paso la foto se endereza un poco. *Deja tocar:* cuatro fotos, Torcida, Girada, De lado y Aplastada, y los números. *Enseña el fallo:* una tabla que la aplasta en una línea, y de ahí no se vuelve. *Pregunta:* ¿De dónde venía este punto?
- **Cambiar:** resolver varios sistemas de una vez (`resolver_varios`).
- **Al límite:** Sin inversa, se detiene. Si casi no la tiene, los errores se multiplican. Si la tabla no es cuadrada, da un resultado sin sentido.
- **Se resuelve:** comprobar antes que sea cuadrada (`inversa_comprobando`).
- **Variantes:** columna a columna (`inversa_por_columnas`) y con determinantes (`inversa_con_determinantes`).
- **En la práctica:** `np.linalg.inv`, y por qué casi nunca hace falta.
- **Se mide:** una tabla de 60 por 60 con la tuya y con NumPy.
- **Una costumbre:** pedir lo que quieres, y no un paso de en medio.
- **Resolver:** enderezar unos puntos (`enderezar`), las que no estropean la foto (`vuelve_con_enteros`), qué le hiciste a la foto (`que_la_torcio`) y un mensaje en clave (`descifrar`).
- **Rómpelo:** lleva las dos tablas por separado. Falta un caso: que haya que cambiar dos filas de sitio.

### 9.5 Potencia de matrices

`potencia_matriz(a, n)`

- **Sabrás explicar por qué** es la potencia rápida de la etapa 1 con otro producto.
- **Se empieza por** unas bicis de alquiler que cada noche cambian de sitio: del centro a la playa y de la playa al centro. La tabla de dos noches es la de una multiplicada por sí misma.
- **Python nuevo:** nada, solo lo ya visto.
- **Dibujo:** dos barras con el reparto que guarda cada tabla, y una línea de noches que se recorre a saltos. *Deja tocar:* el número de noches. *Pregunta:* ¿Cuántas noches llevará ahora?
- **Cambiar:** quedarse solo con las últimas cifras (`potencia_con_resto`).
- **Al límite:** Con 0 pasos da la identidad. Con un número negativo también, y eso es mentira.
- **Se resuelve:** hacia atrás, con la inversa (`potencia_con_vuelta`).
- **Variantes:** de una en una (`potencia_matriz_de_una_en_una`) y preguntando por la mitad (`potencia_matriz_recursiva`).
- **En la práctica:** `np.linalg.matrix_power`, que con enteros grandes se da la vuelta sin avisar.
- **Se mide:** una tabla de 40 por 40 y 100 pasos, con la tuya y con NumPy.
- **Una costumbre:** no escribir dos veces lo mismo.
- **Resolver:** las bicis de la playa (`en_la_playa`), las últimas cifras de un Fibonacci enorme (`final_de_fibonacci`), cuántas veces hasta volver (`cuantas_para_volver`) y las páginas más importantes (`reparto_final`).
- **Rómpelo:** eleva cada número por su cuenta.


## Etapa 10. Restos y secretos

**Pregunta de apertura.** ¿Cómo se manda un secreto por un canal que todos escuchan?

**Presentación.** Escribes la contraseña del banco en el móvil, y el mensaje viaja por el aire. Lo oye el vecino, lo oye la cafetería y lo oye cualquiera que ponga la oreja. Y aun así, no pasa nada. Lo raro no es que vaya cifrado: es que tu móvil y el banco **no se habían visto nunca**, y han tenido que acordar la clave a gritos, delante de todos. Eso se hace con una cuenta muy humilde, la del reloj: después de las 12 viene la 1. Al dar la vuelta se pierde cuántas vueltas has dado, y ahí se esconde el secreto. La etapa va de lo más viejo a lo que usa hoy tu móvil: girar el alfabeto, deshacer una multiplicación, elevar a un número enorme, inventar números que parecen al azar y encontrar primos de cientos de cifras. Al final se juntan todas.

**Problema de cierre.** Interceptas un mensaje cifrado con una clave pública de 14 cifras. Se rompe con `factorizar`, de la etapa 2, y se lee. Después se ve qué pasa con una clave de verdad. El escalón es una función que saca la llave de la clave pública (`llave_de`).

**El laboratorio gana.** Calcular con restos, cifrar y descifrar mensajes, y comprobar primos enormes.

**La web tiene que aprender.** El reloj, una pieza común: una rueda con sus casillas, saltos que dan la vuelta y dos ruedas a la vez. Y números de cientos de cifras que no se corten ni ocupen la pantalla: se ven las primeras cifras, las últimas y cuántas hay.

**Respuesta.** Con una cuenta fácil de hacer y muy difícil de deshacer. Multiplicar dos primos es un momento; separarlos, no. Elevar un número y quedarse con el resto, también; adivinar a cuánto se había elevado, no. Quien escucha tiene todos los datos menos uno, y sin ese le haría falta más tiempo del que hay. La idea para llevarse no es que el método sea secreto: **el método lo conoce todo el mundo, y lo único que se guarda es un número**. Así lo pueden revisar miles de personas, y por eso te puedes fiar.

**Problemas mezclados.** El dígito que comprueba una tarjeta (`tarjeta_valida`), la cifra borrada de un código (`cifra_borrada`), en qué día cae una fecha (`dia_de_la_semana`), cuándo se vuelven a ver tres cometas (`tres_cometas`), si un número es la suma de dos primos enormes (`dos_primos`) y un mensaje para tres personas con la misma clave corta (`mensaje_repetido`).

### 10.1 Cifrado César y Vigenère

`cesar(texto, clave)`

- **Sabrás explicar por qué** los restos hacen que después de la Z venga la A.
- **Se empieza por** una nota que pasa por toda la clase. Cada letra se cambia por la que va tres más allá.
- **Python nuevo:** `ord`, `chr`, y comparar letras con `<=`.
- **Dibujo:** dos ruedas de letras, una dentro de otra. *Deja tocar:* girar la de dentro hasta que el mensaje se entienda. *Pregunta:* ¿En qué letra se convierte esta?
- **Cambiar:** Vigenère, una clave distinta para cada letra (`vigenere`).
- **Al límite:** La Ñ y las tildes quedan sin cifrar, y las minúsculas también. Con la clave 26 no cambia nada. Con la contraria se descifra.
- **Se resuelve:** quitar tildes y usar un alfabeto con Ñ (`cesar_con_alfabeto`).
- **Variantes:** con una tabla hecha una sola vez (`cesar_con_tabla`), y buscando cada letra en el alfabeto escrito (`cesar_buscando`).
- **En la práctica:** `str.maketrans` y `translate`. Y lo más importante: no inventar un cifrado propio.
- **Se mide:** un libro de un millón de letras con la tuya y con `translate`.
- **Una costumbre:** poner nombre a los números que se repiten.
- **Resolver:** adivinar la clave por la letra que más sale (`adivinar_clave`), el alfabeto del revés (`al_espejo`), escribir por filas y leer por columnas (`por_columnas`) y descifrar Vigenère (`quitar_vigenere`).
- **Rómpelo:** da la vuelta restando 26 una sola vez.

### 10.2 Euclides extendido

`euclides_extendido(a, b)`

- **Sabrás explicar por qué** con una jarra de 7 litros y otra de 5 se puede medir 1 litro justo, y con una de 6 y otra de 4, no.
- **Se empieza por** las dos jarras y una fuente. Llenar una, pasarla a la otra y vaciar.
- **Python nuevo:** varias variables que cambian a la vez.
- **Dibujo:** una fila por cantidad que se puede medir. Arriba, las jarras que se llenan; debajo, las que se vacían, y lo que sobresale es lo que mide. *Pregunta:* ¿Qué va en la fila siguiente? *Deja tocar:* las dos jarras.
- **Cambiar:** medir los litros que te pidan, o decir que no se puede (`medir`).
- **Al límite:** Hay infinitas parejas y devuelve una. Con 0 y 0 da 0. Con negativos puede dar un divisor negativo.
- **Se resuelve:** el divisor siempre positivo (`euclides_ordenado`).
- **Variantes:** recursiva (`euclides_extendido_recursivo`), y probando cuántas jarras llenar (`euclides_probando`).
- **En la práctica:** `gcdex`, de SymPy.
- **Se mide:** números de hasta 300 cifras, con la tuya y con SymPy.
- **Una costumbre:** devolver algo que demuestre la respuesta. Con las dos cuentas de jarras se comprueba el divisor sin volver a buscarlo.
- **Resolver:** dos reglas mal divididas, con las que se marca una medida mucho más pequeña (`con_dos_reglas`), lo que no se puede pagar con dos sellos (`no_se_paga`), la pareja con menos jarras (`la_mas_corta`) y cuántos pasos hay que dar con una bomba y dos garrafas (`pasos_con_jarras`).
- **Rómpelo:** cambia `x` y `otra_x` una detrás de otra, y no a la vez.

### 10.3 Inverso modular

`inverso(a, m)`

- **Sabrás explicar por qué** en un reloj a veces se puede dividir entre 5 y no entre 4.
- **Se empieza por** un mensaje cifrado multiplicando: cada letra, por 7. ¿Entre qué se divide para volver?
- **Python nuevo:** nada, solo lo ya visto.
- **Dibujo:** el reloj. Se dan saltos de tamaño `a` hasta caer en el 1, y cada fila de Euclides es un atajo: «con tantos saltos se cae en tal casilla». *Deja tocar:* el salto y las horas del reloj. *Enseña el fallo:* si comparten un divisor, los saltos pasan siempre por las mismas y nunca por el 1.
- **Cambiar:** resolver `a·x = b` en el reloj (`dividir_en_el_reloj`).
- **Al límite:** Si `a` y `m` comparten un divisor, no hay. Con un reloj de una hora da 0, y es correcto.
- **Se resuelve:** todas las soluciones cuando hay varias (`todas_las_que_valen`).
- **Variantes:** dando los saltos de uno en uno (`inverso_a_saltos`), y de una vez para todos los números de un reloj primo (`todos_los_inversos`).
- **En la práctica:** `pow(a, -1, m)`.
- **Se mide:** números de hasta 300 cifras, con la tuya y con `pow`.
- **Una costumbre:** si caben todos, probarlos todos.
- **Resolver:** descifrar el mensaje de la apertura (`descifrar_multiplicado`), cuántos se pueden deshacer (`cuantos_se_deshacen`), la clave de un cifrado que multiplica y suma, con dos letras que se conozcan (`clave_doble`), y la tabla que descifra lo que cifra otra (`tabla_que_descifra`).
- **Rómpelo:** no se queda con el resto al final, y da la respuesta en negativo.

### 10.4 Potencia modular

`potencia_modular(base, exp, m)`

- **Sabrás explicar por qué** se puede quedar con el resto en cada paso y no solo al final.
- **Se empieza por** dos personas que acuerdan un número secreto a gritos, en una plaza llena. Cada una eleva, grita el resto, y vuelve a elevar lo que ha oído.
- **Python nuevo:** `pow` con tres datos, que ya se vio en la etapa 1, y ahora se sabe cómo funciona.
- **Dibujo:** las cifras que ocupan los números con y sin reducir. *Compara:* las dos barras en cada vuelta. *Pregunta:* ¿Con cuánto se queda ahora? *Deja tocar:* el exponente, hasta 1000.
- **Cambiar:** lo que grita cada una y lo que acaban sabiendo las dos (`acordar`).
- **Al límite:** Con un reloj de una hora y exponente 0 da 1, y tendría que ser 0. Con un exponente negativo da 1 sin avisar.
- **Se resuelve:** los dos, cada uno en su sitio: el exponente negativo, con el inverso, y el reloj de una hora, empezando en `1 % m` (`potencia_modular_completa`).
- **Variantes:** reduciendo solo al final (`potencia_y_resto`), y leyendo el exponente en binario desde la izquierda (`potencia_por_bits`).
- **En la práctica:** `pow(base, exp, m)`.
- **Se mide:** exponentes de cientos de cifras.
- **Una costumbre:** no enseñar los secretos: ni en un mensaje de error ni en un `print`.
- **Resolver:** quien escucha prueba todos los números (`espiar`), las últimas cifras de una torre de potencias (`torre_de_potencias`), una prueba rápida de que un número no es primo (`no_es_primo_seguro`) y en qué se convierte una contraseña antes de guardarla (`huella_de`).
- **Rómpelo:** se queda también con el resto del exponente, que no es una hora. De ahí sale la idea con la que se abre el candado de la 10.8.

### 10.5 Teorema chino del resto

`desde_restos(restos, modulos)`

- **Sabrás explicar por qué** dos relojes distintos señalan un solo número.
- **Se empieza por** una excursión: de tres en tres sobran 2, de cinco en cinco sobran 3 y de siete en siete, 2. ¿Cuántos van?
- **Python nuevo:** nada, solo lo ya visto.
- **Dibujo:** un reloj por condición. Todos avanzan a la vez, y cada vuelta arregla uno sin estropear los anteriores. *Pregunta:* ¿De cuánto en cuánto hay que saltar ahora? *Deja tocar:* los restos.
- **Cambiar:** los primeros números que cumplen todo (`los_que_cumplen`).
- **Al límite:** Si dos relojes comparten un divisor, falla con un error que no se entiende. Un resto más grande que su reloj no molesta.
- **Se resuelve:** relojes que comparten un divisor, y decir si se contradicen (`desde_restos_cualquiera`).
- **Variantes:** saltando hasta que cuadre, sin inversos (`desde_restos_a_saltos`), y sumando una pieza por reloj (`desde_restos_por_piezas`).
- **En la práctica:** `crt`, de SymPy.
- **Se mide:** cada vez más relojes, con la tuya y con el `crt` de SymPy.
- **Una costumbre:** hacer una sola vez lo que no cambia.
- **Resolver:** cuándo se encienden dos faros a la vez (`los_dos_encendidos`), los días sin nadie de guardia (`sin_guardia`), números seguidos con un divisor a medida (`seguidos`) y multiplicar números enormes por trozos (`multiplicar_por_relojes`).
- **Rómpelo:** salta tanto como el último reloj, y estropea los de antes. Con el ejemplo de la excursión acierta por casualidad.

### 10.6 Generador pseudoaleatorio

`azar(semilla, cuantos)`

- **Sabrás explicar por qué** la misma semilla da siempre los mismos números, y por qué eso es útil.
- **Se empieza por** un juego que hace un mundo entero a partir de una palabra. Le das la palabra a otra persona y ve el mismo mundo.
- **Python nuevo:** nada, solo lo ya visto.
- **Dibujo:** el reloj. De cada hora se salta a otra, y al final se vuelve a empezar. *Deja tocar:* el multiplicador, y mira ciclos que se acaban enseguida. *Enseña el fallo:* un multiplicador que deja horas sin visitar.
- **Cambiar:** tirar un dado (`dados`).
- **Al límite:** La última cifra va par, impar, par. Con la misma semilla sale siempre lo mismo. Y con tres números seguidos se adivina el siguiente.
- **Se resuelve:** quedarse con la parte alta de cada número (`azar_por_arriba`).
- **Variantes:** elevar al cuadrado y coger el centro, que se atasca (`azar_del_centro`), y mezclar bits (`azar_mezclando`).
- **En la práctica:** `random`, `secrets` y `np.random.default_rng`.
- **Se mide:** un millón de números con la tuya y con NumPy.
- **Una costumbre:** fijar la semilla al probar, y decir cuál es.
- **Resolver:** barajar sin trampa (`barajar`), cuánto tarda en repetirse (`largo_del_ciclo`), adivinar el número que viene (`el_siguiente`) y un mundo que sale de una palabra (`mundo`).
- **Rómpelo:** suma después de quedarse con el resto, y una vez de cada muchas se sale del reloj.

### 10.7 Miller-Rabin

`es_primo_probable(n)`, que llama a `delata(testigo, n)`

- **Sabrás explicar por qué** basta un testigo para saber que un número no es primo.
- **Se empieza por** un número de 40 cifras. Dividiendo no se acaba nunca, y aun así se sabe en un instante si es primo.
- **Python nuevo:** nada, solo lo ya visto.
- **Dibujo:** la cadena de cuadrados de cada testigo, hasta que llega a `n − 1` o lo delata. *Compara:* las cuentas de dividir y las de los testigos. *Pregunta:* Si fuera primo, ¿por qué hora pasaría justo antes del 1?
- **Cambiar:** decir qué testigo delató al número (`quien_lo_delata`).
- **Al límite:** Un primo de 39 cifras, al instante. Con decimales se detiene. Y 341 550 071 728 321 no es primo y engaña a los veinte testigos.
- **Se resuelve:** con trece testigos bien elegidos, sin ninguna duda hasta 24 cifras (`es_primo_seguro`).
- **Variantes:** la prueba de Fermat, que tiene mentirosos (`es_primo_fermat`), y con testigos al azar, que nadie puede preparar de antemano (`es_primo_al_azar`).
- **En la práctica:** `isprime`, de SymPy, e `is_prime`, de gmpy2.
- **Se mide:** números de 10, 100 y 300 cifras.
- **Una costumbre:** decir de qué estás seguro y de qué no.
- **Resolver:** el siguiente primo de 30 cifras (`primo_desde`), los que engañan a Fermat (`enganosos`), cuántos testigos mienten (`mentirosos`) y un primo a medida para una clave (`primo_de_cifras`).
- **Rómpelo:** llama solo al 2, y el 2047 lo engaña.

### 10.8 RSA

`crear_claves(p, q)`, con `cifrar(mensaje, publica)` y `descifrar(cifrado, privada)`

- **Sabrás explicar por qué** conocer la clave que cierra no alcanza para abrir.
- **Se empieza por** un candado abierto. Lo repartes a todo el mundo, cualquiera cierra una caja con él, y solo tú tienes la llave.
- **Python nuevo:** bytes, `encode`, `decode`, `int.from_bytes` y `to_bytes`.
- **Dibujo:** dos relojes, el que cierra y el que abre. El número da vueltas con la clave pública y vuelve a su sitio con la privada. *Deja tocar:* los dos primos, el número que se cierra y con qué clave se abre. *Pregunta:* ¿Cuál hay que guardar en secreto?
- **Cambiar:** abrir un mensaje, que es la vuelta de cerrarlo (`descifrar`).
- **Al límite:** Con un número que no es primo hace unas claves que no abren. Un mensaje más largo que la clave se pierde sin avisar. El mismo mensaje da siempre lo mismo, y eso también cuenta algo.
- **Se resuelve:** mirar los primos antes de hacer las claves (`crear_claves_estandar`), y partir el mensaje en trozos que quepan, con un poco de azar en cada uno (`cifrar_por_trozos`, `descifrar_por_trozos`).
- **Variantes:** buscar la llave una por una (`crear_claves_probando`), y como en los programas de verdad, con 65 537 y la vuelta más corta (`crear_claves_estandar`).
- **En la práctica:** qué hace tu navegador, y por qué no se usa nunca esta versión tal cual. `hashlib`, `hmac` y `secrets`, que vienen con Python.
- **Se mide:** abrir con la clave privada y abrir con los dos primos.
- **Una costumbre:** no inventar tu propio cifrado.
- **Resolver:** comprobar quién firma, que es usar las claves al revés (`quien_firma`), leer un mensaje cifrado letra a letra (`leer_letras`), primos demasiado parecidos (`primos_parecidos`) y dos claves con un primo repetido (`abrir_con_otra`).
- **Rómpelo:** mira si `vuelta` se puede dividir entre `e`, y no si comparten algo. El 9 lo engaña.


## Etapa 11. Estructuras por dentro

**Pregunta de apertura.** ¿Por qué guardar los mismos datos de otra forma cambia tanto la velocidad?

**Presentación.** Escribes tres letras en el móvil y sale el contacto que buscabas, entre miles. En un montón de tarjetas tardarías una tarde. El móvil no mira más deprisa: es que **casi no mira**. Sabe dónde está cada cosa por cómo la guardó. Hasta ahora todo iba en listas, y una lista sabe hacer muy bien una cosa: ir a la posición 7. Si le preguntas otra, como «¿está Ana?» o «¿quién es la más urgente?», tiene que mirarlo todo. En esta etapa se construyen seis maneras de guardar, y cada una contesta al instante una pregunta distinta. Tres de ellas saben hacer lo mismo, `poner` y `quitar`, y solo cambia quién sale: la última que entró, la primera o la más pequeña.

**Problema de cierre.** Las diez palabras más repetidas del principio del *Quijote*, sin ordenarlas todas. Hacen falta dos estructuras: una para contar y otra para elegir.

**El laboratorio gana.** Construir y usar estructuras propias, y las de Python: `deque`, `dict` y `heapq`.

**La web tiene que aprender.** Objetos que apuntan a otros objetos: se ven con sus flechas, y uno al que ya nadie apunta se queda suelto, sin desaparecer.

**Respuesta.** Porque guardar es adelantar trabajo. Una lista lo deja todo para cuando preguntas; una tabla o un árbol hacen un poco cada vez que entra algo, y luego contestan casi sin mirar. No hay una mejor: cada una contesta bien **una** pregunta y mal las demás. Por eso se elige al revés de como parece: primero qué le vas a preguntar, y después cómo guardarlo.

**Problemas mezclados.** Lo que se ha usado hace poco (`recientes`), el tramo más largo sin letras repetidas (`tramo_sin_repetir`), el más alto que se ve en cada momento desde un tren (`el_mas_alto`), quitar cifras para que quede el número más pequeño (`quitar_cifras`), qué se imprime y cuándo (`cuando_se_imprime`) y cuánto separa a las dos citas más cercanas de una agenda (`lo_mas_cerca`).

### 11.1 Pila

`equilibrados(texto)`, con `Pila()`

- **Sabrás explicar por qué** para cerrar un paréntesis hay que recordar el último que se abrió.
- **Se empieza por** cajas dentro de cajas. La última que abres es la primera que hay que cerrar.
- **Python nuevo:** `pop`, `__len__`.
- **Dibujo:** la pila, de abajo arriba, y el texto con lo que ya se ha leído. *Pregunta:* si ahora se cierra uno, ¿cuál tiene que ser? *Deja tocar:* el texto.
- **Cambiar:** decir en qué lugar está el fallo (`donde_falla`).
- **Al límite:** Diez mil paréntesis abiertos a la vez no son un problema. Uno que va entre comillas lo confunde. Quitar de una pila vacía es un error.
- **Se resuelve:** saltarse lo que va entre comillas (`equilibrados_en_codigo`).
- **Variantes:** con una lista suelta, sin clase (`equilibrados_con_lista`), y borrando parejas hasta que no quede nada (`equilibrados_borrando`).
- **En la práctica:** una lista de Python ya es una pila. Y para leer datos de verdad, `json`.
- **Se mide:** listas de hasta diez mil frases en JSON, con la tuya y con `json.loads`.
- **Una costumbre:** poner nombre a lo que se hace, y no a cómo está hecho.
- **Resolver:** una calculadora que recibe la operación al final (`calcular_al_reves`), una ruta de carpetas con idas y vueltas (`ruta_corta`), deshacer y rehacer (`deshacer_y_rehacer`) y cuántos días faltan para que haga más calor (`hasta_que_suba`).
- **Rómpelo:** cierra lo que haya arriba, sin mirar si es su pareja.

### 11.2 Cola

`quien_queda(personas, cada)`, con `Cola(sitios)`

- **Sabrás explicar por qué** quitar del principio de una lista normal obliga a mover todo, y cómo se evita sin mover a nadie.
- **Se empieza por** un corro que echa a suertes: se cuenta hasta tres, y a quien le toca, se va. ¿Quién queda?
- **Python nuevo:** `deque`.
- **Dibujo:** los sitios en círculo, y una aguja que dice quién va primero. Quien se cuenta y no se va se sienta detrás del último; a los demás no se les toca. *Compara:* lo que se mueve con una lista normal y con la cola. *Pregunta:* ¿Quién se va ahora? *Deja tocar:* cuántas personas y hasta cuánto se cuenta.
- **Cambiar:** en qué orden se van (`orden_de_salida`).
- **Al límite:** Contar hasta mil millones no termina. Quitar cuando está vacía devuelve un dato viejo sin avisar, y quien llega después se pierde.
- **Se resuelve:** no dar vueltas enteras (`quien_queda_contando_mucho`), y una cola que crece al llenarse y avisa si está vacía (`ColaQueCrece`).
- **Variantes:** con una lista y `pop(0)` (`quien_queda_con_lista`), y sin corro, con una cuenta (`quien_queda_sin_corro`).
- **En la práctica:** `deque`, con `rotate` y `maxlen`.
- **Se mide:** un corro de hasta veinte mil, con la tuya y con `deque`. Con pocas personas gana la lista con `pop(0)`, y se dice.
- **Una costumbre:** no guardar dos veces lo mismo.
- **Resolver:** repartir el procesador a ratos (`turnos`), las últimas líneas de un archivo (`las_ultimas`), cuánto se espera en una ventanilla (`esperas`) y la primera letra que no se repite (`primera_sola`).
- **Rómpelo:** guarda dónde acaba en lugar de cuántos hay, y una cola llena parece vacía.

### 11.3 Lista enlazada

`ordenar_enlazando(numeros)`, con `Nodo(valor, siguiente)`, `poner_en_orden(primero, valor)` y `desenlazar(primero)`

- **Sabrás explicar por qué** insertar no mueve nada, pero buscar el sitio obliga a recorrer.
- **Se empieza por** una sala de espera sin números: cada persona solo sabe quién va detrás de ella. Llega otra, y hay que colarla en su hora.
- **Python nuevo:** objetos que apuntan a otros, `is`, `is not`.
- **Dibujo:** los nodos con sus flechas. *Enseña el fallo:* cambia las flechas en el orden equivocado y pierdes el resto. *Pregunta:* ¿Detrás de quién va? *Deja tocar:* los números.
- **Cambiar:** quitar un elemento (`sin_el`).
- **Al límite:** Con tres mil números que ya vienen en orden no acaba: cada uno recorre toda la cadena. Al revés, es instantáneo. Los repetidos no se pierden.
- **Se resuelve:** recordar dónde se puso el último (`ordenar_con_dedo`).
- **Variantes:** con un nodo de mentira delante, que quita un `if` (`ordenar_con_nodo_falso`), y con las flechas guardadas como posiciones en una lista (`ordenar_con_posiciones`).
- **En la práctica:** casi nunca en Python. `insort` mueve todo, y aun así gana.
- **Se mide:** meter números en orden, enlazando y con `insort`.
- **Una costumbre:** guardar lo que vas a perder antes de soltarlo.
- **Resolver:** dar la vuelta a las flechas (`dar_la_vuelta`), juntar dos cadenas ordenadas sin crear ningún nodo (`juntar_cadenas`), el tercero por el final en una sola pasada (`por_el_final`) y saber si una cadena se muerde la cola (`da_vueltas`).
- **Rómpelo:** no mira si va delante de todos.

### 11.4 Tabla hash

`contar(palabras, cuantas)`, con `Tabla(cuantas)`

- **Sabrás explicar por qué** encontrar un dato no depende de cuántos haya.
- **Se empieza por** una oficina de paquetes con estanterías por la inicial. Va muy bien hasta que llegan veinte García.
- **Python nuevo:** `hash`, y qué puede ser clave de un diccionario.
- **Dibujo:** las casillas, con lo que ha caído en cada una. *Deja tocar:* cuántas casillas hay, y mira cuándo empiezan los choques. *Compara:* las palabras que se miran con la tabla y con una lista. *Pregunta:* ¿En qué casilla cae?
- **Cambiar:** la primera palabra que se repite (`primera_repetida`).
- **Al límite:** Con una sola casilla vuelve a ser una lista. Hay palabras hechas a propósito para caer todas en la misma. Con números no sabe qué hacer.
- **Se resuelve:** agrandarla cuando se llena y elegir la casilla con `hash`, que nadie puede preparar de antemano (`TablaQueCrece`).
- **Variantes:** buscando en una lista (`contar_buscando`), ordenando primero (`contar_ordenando`), y sin cadenas: si la casilla está ocupada, a la siguiente (`contar_a_saltos`).
- **En la práctica:** `dict`, `set` y `Counter`, que por dentro son esto.
- **Se mide:** contar un texto largo, con la tuya y con `Counter`.
- **Una costumbre:** antes de elegir cómo guardar, escribir qué le vas a preguntar.
- **Resolver:** unos días seguidos que sumen lo que se pide (`dias_que_suman`), una canción que suena demasiado pronto (`demasiado_pronto`), los días seguidos sin fallar (`mejor_racha`) y cuántas personas hacen falta para que dos cumplan el mismo día (`primer_choque`).
- **Rómpelo:** mira solo si la casilla está ocupada, y no por quién.

### 11.5 Árbol binario de búsqueda

`ordenar_con_arbol(numeros)`, con `ArbolBusqueda(valor)`

- **Sabrás explicar por qué** el orden de llegada decide si es rápido.
- **Se empieza por** adivinar un número preguntando «¿es más alto?». Cada respuesta quita la mitad. El árbol son las preguntas ya puestas.
- **Python nuevo:** recursión con objetos.
- **Dibujo:** el árbol, y por dónde baja cada número. *Enseña el fallo:* con datos ya ordenados se vuelve una lista. *Pregunta:* ¿Debajo de quién se queda? *Deja tocar:* el orden de llegada.
- **Cambiar:** en cuántas preguntas se encuentra un número (`preguntas_hasta`).
- **Al límite:** 500 datos al azar caben en unos 20 pisos; ordenados, ocupan 500 (esto, en «Entender»). Con más de mil ya en orden se queda sin sitio. Los repetidos se pierden. Sin números, falla.
- **Se resuelve:** barajar antes y contar los repetidos (`ordenar_con_arbol_barajando`).
- **Variantes:** bajando con un bucle (`ordenar_con_arbol_bajando`), y partiendo por la mitad una lista ordenada (`ordenar_con_mitades`).
- **En la práctica:** `bisect`, y los índices de las bases de datos, que son árboles más anchos.
- **Se mide:** ordenar, con el árbol y con `sorted`.
- **Una costumbre:** dibujar un caso muy pequeño antes de escribir.
- **Resolver:** todo lo que hay entre dos precios sin mirar el resto (`precios_entre`), en qué puesto va cada persona según llega a la meta (`puesto_al_llegar`), saber si un árbol está bien hecho (`bien_puesto`) y en qué orden colgar los números para que quede lo más bajo posible (`en_que_orden`).
- **Rómpelo:** al bajar por un lado compara siempre con el de arriba del todo.

### 11.6 Montículo

`los_menores(numeros, cuantos)`, con `Monticulo()`

- **Sabrás explicar por qué** tener a mano el menor no exige ordenarlo todo.
- **Se empieza por** una sala de urgencias. No importa el orden de los demás: solo quién entra ahora.
- **Python nuevo:** `heapq`.
- **Dibujo:** el árbol y, debajo, la misma lista. Son la misma cosa. *Pregunta:* ¿Con quién se cambia? *Deja tocar:* los números.
- **Cambiar:** los mayores, sin tocar el montículo (`los_mayores`).
- **Al límite:** Pedir más de los que hay da los que hay. Con dos igual de urgentes entra antes quien va antes en el abecedario. Vacío, se detiene.
- **Se resuelve:** apuntar en qué orden llegó cada uno (`atender_por_llegada`).
- **Variantes:** ordenando todo (`los_menores_ordenando`), y guardando solo los que hacen falta (`los_menores_de_paso`).
- **En la práctica:** `heapq`, con `nsmallest` y `merge`.
- **Se mide:** los diez menores de hasta cien mil, con la tuya y con `heapq`. Y se dice que `sorted`, si ya están todos, le gana a la tuya.
- **Una costumbre:** no hacer más de lo que te han pedido.
- **Resolver:** juntar muchas listas ordenadas (`juntar_listas`), cuántas salas hacen falta (`salas`), unir tablones pagando lo menos posible (`unir_tablones`) y el de en medio según van llegando (`el_de_en_medio`).
- **Rómpelo:** al bajar se cambia siempre con el de la izquierda.


## Etapa 12. Explorar

**Pregunta de apertura.** ¿Cómo se busca una salida cuando hay demasiados caminos?

**Presentación.** Pides al móvil el camino más rápido a casa de un amigo y contesta al instante. Con veinte cruces, y dos salidas nuevas en cada uno, ya hay más de un millón de rutas, y en una ciudad los cruces son miles. **No las prueba todas.** Sabe dos cosas: darse la vuelta en cuanto un camino no puede acabar bien, y no mirar dos veces el mismo sitio. En la primera ficha se aprende la primera, colocando reinas en un tablero. En las otras cinco, la segunda, con redes: gente que se conoce, cruces de una cueva, pueblos con carreteras. Y pasa algo curioso: tres de ellas son **casi el mismo programa**. Solo cambia dónde se guarda lo que falta por mirar. Con tu cola, tu pila y tu montículo.

**Problema de cierre.** El camino más corto para salir de un laberinto dibujado con letras. Nadie da la red: hay que verla en el dibujo.

**El laboratorio gana.** Crear redes, recorrerlas y hallar caminos cortos.

**La web tiene que aprender.** Una lista de parejas como dato, `[["Ana", "Leo"], ["Leo", "Eva"]]`; el dibujo de una red, que se cambia tocándola; un tablero, y una función que entrega de uno en uno.

**Respuesta.** Guardando por dónde falta mirar, y apuntando por dónde se ha pasado. Lo segundo evita las vueltas: con una red de mil puntos se mira cada uno una vez, aunque haya más caminos que granos de arena. Lo primero decide el orden. Con una cola se avanza por igual en todas direcciones, y se llega por el camino con menos pasos. Con una pila se va hasta el fondo y se vuelve. Con un montículo se sigue siempre por lo más cercano. Y si hay reglas que cumplir, como en el tablero, se comprueban cuanto antes: cada vez que te das la vuelta a tiempo, te ahorras todo lo que venía detrás.

**Problemas mezclados.** Colorear un mapa sin que dos países vecinos tengan el mismo color (`colorear`), medir cuatro litros con una jarra de tres y otra de cinco (`jarras`), por quién empezar un aviso para que llegue antes a todos (`quien_empieza`), en qué orden vestirse (`como_vestirse`), cuántas islas quedan según sube el agua (`cuando_sube_el_agua`) y la ruta más segura, cuando cada tramo puede fallar (`la_mas_segura`).

### 12.1 Ocho reinas

`reinas(n, puestas)`, con `cabe(puestas, columna)`

- **Sabrás explicar por qué** retroceder pronto ahorra casi todo el trabajo.
- **Se empieza por** cuatro reinas en un tablero de cuatro por cuatro, colocadas a mano. La web dice quién ataca a quién.
- **Python nuevo:** `|` para juntar dos diccionarios, en la costumbre.
- **Dibujo:** el tablero, con las casillas atacadas en gris, y las reinas que se quitan al volver atrás. *Pregunta:* ¿Dónde cabe la siguiente? Se contesta tocando la casilla. *Compara:* los tableros que habría que mirar poniéndolas todas antes de comprobar. *Deja tocar:* dónde van las primeras.
- **Cambiar:** contar todas las soluciones (`cuantas_formas`).
- **Al límite:** Con dos y con tres no hay ninguna, y lo sabe porque ha probado todo lo que podía valer. Con treinta se detiene. Y si le das dos que ya se atacan, sigue como si nada.
- **Se resuelve:** mirar primero las que le dan (`reinas_revisando`), y no construir, sino arreglar: se ponen todas al azar y se mueve una que esté atacada (`reinas_arreglando`).
- **Variantes:** ponerlas todas y mirar al final (`reinas_probando`), y apuntar las columnas y las diagonales ocupadas (`reinas_apuntando`).
- **En la práctica:** se escriben las reglas y las resuelve un programa hecho para eso. Aquí, `milp`, la de las monedas.
- **Se mide:** de 8 a 18 reinas. Empieza ganando la tuya.
- **Una costumbre:** preguntar primero lo que más descarta.
- **Resolver:** pagar justo con los billetes que llevas (`pagar_justo`), un sudoku de cuatro por cuatro (`sudoku`), todas las formas de abrir y cerrar paréntesis (`abrir_y_cerrar`) y una sopa de letras (`esta_en_la_sopa`).
- **Rómpelo:** se fía de la primera casilla que sirve, y no vuelve atrás.

### 12.2 Representar un grafo

`grafo(conexiones)`

- **Sabrás explicar por qué** la misma red se puede guardar de tres formas, y cada una es buena para una pregunta.
- **Se empieza por** un grupo de gente en el que no todos se conocen. ¿A quién avisa Hugo?
- **Python nuevo:** diccionario de listas, `setdefault`.
- **Dibujo:** la red y, debajo, sus tres versiones: la lista de parejas, el diccionario y la tabla. *Deja tocar:* une y separa a dos personas, y mira qué cambia en cada una. *Pregunta:* ¿En la lista de quién se apunta ahora? *Compara:* cuánto hay que leer en cada una para saber con quién se lleva alguien.
- **Cambiar:** que sea de un solo sentido, como seguir a alguien (`grafo_de_ida`).
- **Al límite:** Si una pareja está dos veces, cada uno sale dos veces en la lista del otro. Y quien no conoce a nadie no aparece.
- **Se resuelve:** con conjuntos (`grafo_sin_repetir`), y dando también los nombres (`grafo_con_todos`).
- **Variantes:** releer todas las parejas para cada persona (`grafo_buscando`), y la tabla de unos y ceros (`grafo_en_tabla`).
- **En la práctica:** `networkx`.
- **Se mide:** hacer la red con la tuya y con `networkx`. Gana la tuya: lo que se gana con la librería es lo que trae hecho.
- **Una costumbre:** dar forma a los datos al entrar, una sola vez.
- **Resolver:** quién conoce a más gente (`la_mas_conocida`), qué páginas enlazan a cada una (`quien_enlaza`), una red que sale de una regla: palabras que cambian en una letra (`una_letra`), y a quién presentarle a alguien (`te_presento`).
- **Rómpelo:** al ver a alguien por primera vez, borra lo que ya había del otro.

### 12.3 Recorrido en anchura

`distancias(red, inicio)`

- **Sabrás explicar por qué** la cola garantiza el camino con menos pasos.
- **Se empieza por** un rumor. Ana lo sabe hoy. Cada persona se lo cuenta al día siguiente a toda la gente que conoce. ¿Qué día se entera Nico? Se juega tocando a quien se entera cada día.
- **Python nuevo:** nada, solo lo ya visto.
- **Dibujo:** la red, con el día de cada uno, y la cola debajo. *Pregunta:* ¿A quién le toca contarlo? *Deja tocar:* quién empieza, y quién conoce a quién.
- **Cambiar:** por quién le ha llegado a cada uno: el camino, y no solo los días (`camino`).
- **Al límite:** Quien no está unido a nadie del grupo no sale. Si alguien solo aparece en la lista de otros, falla.
- **Se resuelve:** apuntar también a los que no tienen a nadie detrás (`distancias_de_ida`).
- **Variantes:** repasar todas las amistades hasta que nada cambie (`distancias_corrigiendo`), por días, sin cola (`distancias_por_dias`), y desde los dos lados a la vez (`distancia_por_los_dos_lados`).
- **En la práctica:** `networkx`, que por dentro hace la de los días.
- **Se mide:** la tuya y la suya. Tardan casi lo mismo: las dos son Python.
- **Una costumbre:** apuntar de dónde viene cada dato.
- **Resolver:** de una palabra a otra cambiando una letra cada vez (`de_palabra_en_palabra`), los saltos de un caballo (`saltos_de_caballo`), si se pueden hacer dos equipos sin que nadie juegue con quien conoce (`dos_equipos`) y cuándo arde cada árbol de un bosque (`cuando_arde`).
- **Rómpelo:** apunta a la gente al salir de la cola, y no al entrar.

### 12.4 Recorrido en profundidad

`recorrer(red, inicio)`

- **Sabrás explicar por qué** cambiar la cola por una pila cambia todo el recorrido.
- **Se empieza por** una cueva a oscuras, con un taco de notas: en cada cruce se apuntan las salidas, y se coge siempre la nota de arriba.
- **Python nuevo:** nada. Vuelve `yield`, que salió con las torres, y ahora se ve para qué sirve.
- **Dibujo:** la cueva, con lo recorrido y la pila de notas. *Compara:* lo que habría que andar de verdad por la cueva, con la pila y con la cola. *Pregunta:* ¿A qué cruce se va ahora? *Deja tocar:* los pasillos.
- **Cambiar:** parar al encontrar la salida (`hasta_la_salida`).
- **Al límite:** Con vueltas no se pierde. No da el camino más corto. Y lo que entrega se gasta: la segunda vez que se recorre, está vacío.
- **Se resuelve:** guardarlo en una lista (`recorrer_en_lista`), y usar la anchura cuando lo que importa es lo cerca que está.
- **Variantes:** la misma línea por línea, con una cola (`recorrer_en_anchura`), y llamándose a sí misma (`recorrer_llamandose`).
- **En la práctica:** `os.walk`, que recorre las carpetas de un disco y también entrega de una en una, y `networkx`.
- **Se mide:** la tuya y `scipy`, que lo hace sin Python por medio.
- **Una costumbre:** no cambiar lo que estás recorriendo.
- **Resolver:** cuánto ocupa una carpeta con otras dentro (`cuanto_ocupa`), qué se para si se para una pieza (`que_se_para`), si se puede volver por otro sitio (`hay_otra_vuelta`) y una lista que no se acaba nunca (`los_primeros_primos`).
- **Rómpelo:** apunta el cruce al ver la salida, y no al llegar.

### 12.5 Componentes conexas

`componentes(red)`, con `recorrer(red, inicio)`

- **Sabrás explicar por qué** basta un recorrido por cada grupo.
- **Se empieza por** pueblos después de una nevada. Con algunas carreteras cortadas, ¿cuántas quitanieves hacen falta, si ninguna puede saltar?
- **Python nuevo:** `|=` con conjuntos.
- **Dibujo:** los pueblos, con un color y un número por grupo. *Deja tocar:* corta una carretera y mira si se parte. *Pregunta:* ¿Desde qué pueblo se sale otra vez? *Compara:* recorridos que se hacen saliendo de cada pueblo y saliendo solo de los que faltan.
- **Cambiar:** el grupo más grande (`el_mas_grande`).
- **Al límite:** Una red vacía no tiene grupos. Con calles de un solo sentido, un pueblo puede salir en dos grupos.
- **Se resuelve:** quedarse con quien va y vuelve (`componentes_ida_y_vuelta`).
- **Variantes:** pintar y repintar hasta que nada cambie (`componentes_pintando`), y unir grupos, que sirve aunque las carreteras lleguen de una en una (`componentes_uniendo`).
- **En la práctica:** `networkx`, y `scipy.ndimage.label`, que cuenta cosas en una foto.
- **Se mide:** contar las manchas de una imagen.
- **Una costumbre:** ordenar antes de enseñar.
- **Resolver:** cuántas islas hay en un mapa (`islas`), qué cuentas son de la misma persona (`misma_persona`), qué carreteras no se pueden cortar (`imprescindibles`) y unirlo todo gastando lo menos posible (`unir_gastando_poco`).
- **Rómpelo:** mete en el grupo a los vecinos, y no a los vecinos de los vecinos.

### 12.6 Dijkstra

`dijkstra(red, inicio)`, con `mapa(carreteras)`

- **Sabrás explicar por qué** al sacar el más cercano, su distancia ya es definitiva.
- **Se empieza por** los mismos pueblos, ya sin nieve, con los minutos de cada carretera. El camino con menos pueblos no es el más rápido.
- **Python nuevo:** un diccionario con otros dentro. Y en una variante, `.pop(clave)`.
- **Dibujo:** el mapa con los minutos, lo decidido y lo que espera en el montículo. *Pregunta:* ¿Qué pueblo queda decidido ahora? *Deja tocar:* los minutos de cada carretera.
- **Cambiar:** por dónde se va (`por_donde`).
- **Al límite:** A donde no se llega, no sale. Con un tramo que resta, como la batería de un coche eléctrico cuesta abajo, se equivoca y no avisa. En una ciudad entera se detiene, aunque solo quieras ir a la vuelta de la esquina.
- **Se resuelve:** corregir hasta que nada cambie (`dijkstra_corrigiendo`), y mirar primero lo que va en la dirección buena (`dijkstra_hacia`).
- **Variantes:** buscar el más cercano mirándolos todos, como en 1959 (`dijkstra_sin_monton`), y un reloj que avanza minuto a minuto (`dijkstra_minuto_a_minuto`).
- **En la práctica:** `networkx` y `scipy.sparse.csgraph`.
- **Se mide:** la tuya y `scipy`, con miles de pueblos.
- **Una costumbre:** decir en qué se mide.
- **Resolver:** el viaje más barato con escalas (`viaje_barato`), dónde quedar para que nadie tarde mucho (`donde_quedamos`), la ruta con la cuesta más suave (`la_mas_suave`) y un vale para una carretera gratis (`con_un_vale`).
- **Rómpelo:** decide al ver un pueblo, y no al sacarlo.


# Bloque 4. Simular y analizar

**Al terminar podrás** hacer que un programa derive fórmulas, imite el azar y descomponga un sonido.

## Etapa 13. Símbolos y árboles

**Pregunta de apertura.** ¿Cómo trabaja un programa con fórmulas en lugar de números?

**Presentación.** Escribes `2 + 3 × 4` en una calculadora barata y da 20. En el teléfono da 14. Ninguna está rota: una hace las cuentas según llegan, y la otra espera. Hasta ahora los programas de esta web recibían números y devolvían números. En esta etapa reciben **una fórmula**, escrita como texto, y trabajan con ella. Primero la calculan. Después la guardan entera, con su forma, y eso cambia todo: una fórmula guardada se puede mirar por partes, derivar y volver a escribir más corta. Es lo que hacen por dentro una hoja de cálculo, un buscador y el propio Python cada vez que lee tu código.

**Problema de cierre.** Una plancha de cartón de 80 por 50, y una caja que se hace cortando las esquinas. ¿Cuánto hay que cortar para que quepa lo más posible? Tu programa deriva la fórmula que escribas, y la bisección de la etapa 5 encuentra dónde vale 0.

**El laboratorio gana.** Derivar y simplificar fórmulas propias, y las de `sympy`.

**La web tiene que aprender.** Dibujar una fórmula como un árbol, que crece al leerla, se recorre al derivarla y se encoge al simplificarla.

**Respuesta.** Igual que trabaja con una lista: guardándola por partes. Una fórmula es un signo con dos lados, y cada lado es otra fórmula, más pequeña. Por eso una función que se llama a sí misma la recorre entera en seis líneas, y cada regla de las matemáticas acaba siendo una línea del programa. Lo que no sabe es qué significa. Aplica las reglas sin cansarse y sin entender nada, y a veces el resultado, siendo correcto, no hay quien lo lea.

**Problemas mezclados.** Cuántos átomos hay en una fórmula química (`cuantos_atomos`), un texto comprimido que se despliega (`desplegar`), lo mejor que puedes sacar si el rival juega bien (`lo_mejor`), todo lo que puede salir poniendo paréntesis (`segun_los_parentesis`), una frase con «y», «o» y «no» (`es_cierto`) y la recta que toca una curva (`la_que_toca`).

Los números de una fórmula son números, y las letras, textos. Solo las cuentas son objetos. Con una clase también para cada número y para cada letra, el código era el doble de largo y no enseñaba nada más.

### 13.1 Evaluar expresiones

`calcular(texto)`, con `operar(a, signo, b)`

- **Sabrás explicar por qué** la suma espera a que pase la multiplicación, y dónde espera.
- **Se empieza por** la calculadora barata y el teléfono. Se hace la cuenta con dos montones de papeles, leyendo de izquierda a derecha y sin mirar lo que viene.
- **Python nuevo:** nada, solo lo ya visto. Una lista hace de pila, con `append` y `pop`.
- **Dibujo:** lo que se ha leído, el montón de los números y el de los signos. *Pregunta:* ¿se opera ya, o se espera? *Deja tocar:* los signos de la cuenta.
- **Cambiar:** añadir potencias, que se hacen de derecha a izquierda (`calcular_con_potencias`).
- **Al límite:** Dividir entre cero avisa. Cinco mil paréntesis seguidos no son un problema. Con todo pegado no sabe leer, y con `2 3 +` contesta 5 sin avisar.
- **Se resuelve:** separar los signos antes de empezar (`calcular_sin_espacios`), y saber en cada momento si toca un número o un signo (`calcular_con_aviso`).
- **Variantes:** por vueltas, como en el papel: los paréntesis, las multiplicaciones y las sumas (`calcular_por_vueltas`), y partir por el signo que se hace el último (`calcular_partiendo`).
- **En la práctica:** `eval`, y por qué no se usa con lo que escribe otra persona.
- **Se mide:** sumas y multiplicaciones cada vez más largas, con la tuya y con `eval`.
- **Una costumbre:** no ejecutar lo que escribe otra persona.
- **Resolver:** una cuenta con letras (`con_letras`), enseñar en qué orden se hace (`con_parentesis`), poner los signos que faltan (`llegar_a`) y una hoja de cálculo (`hoja`).
- **Rómpelo:** opera solo si el que espera es más fuerte, y no si es igual.

### 13.2 Árboles de expresiones

`leer_formula(texto)`, con `Operacion`, `Suma(a, b)` y `Producto(a, b)`

- **Sabrás explicar por qué** en un árbol no hacen falta paréntesis.
- **Se empieza por** el cuadro de un torneo: se ve quién juega con quién, y la final está arriba. Una cuenta es igual, y la final es la última que se hace.
- **Python nuevo:** herencia, y un dato de la clase entera: `signo = "+"`.
- **Dibujo:** los trozos ya leídos, cada uno con su árbol, y los signos que esperan. *Pregunta:* ¿Cuál de los dos signos quedará más abajo? *Deja tocar:* los signos, y el árbol cambia de forma.
- **Cambiar:** calcular lo que vale para una x dada (`cuanto_vale`).
- **Al límite:** Los paréntesis de más no dejan rastro. Al escribirlo vuelven, y algunos sobran. La resta no la conoce.
- **Se resuelve:** poner solo los que hacen falta (`escribir_formula`), y leer una resta como una suma (`leer_con_restas`).
- **Variantes:** de arriba abajo, partiendo por el último signo (`leer_partiendo`), y con listas dentro de listas, sin clases (`leer_en_listas`).
- **En la práctica:** `ast`, con el que Python lee tu código.
- **Se mide:** fórmulas cada vez más largas, con la tuya y con `ast.parse`.
- **Una costumbre:** dejar que Python escriba lo de siempre, con `@dataclass`.
- **Resolver:** cuántas rondas hacen falta si se calcula a la vez todo lo que se puede (`cuantos_minutos`), escribirla con el signo al final (`al_final`), cambiar una letra por otra fórmula (`poner_en_lugar`) y si dos fórmulas valen siempre lo mismo (`valen_lo_mismo`).
- **Rómpelo:** al llegar un signo junta solo una vez.

### 13.3 Derivación simbólica

`derivar(e, x)`

- **Sabrás explicar por qué** cada regla de derivar es una línea de código.
- **Se empieza por** un huerto que crece por dos lados a la vez. Lo que gana son dos tiras: es la regla del producto.
- **Python nuevo:** nada. Vuelve `isinstance`. En las variantes, `match`.
- **Dibujo:** el árbol, con el camino hasta donde está, y debajo lo que sale de cada parte. *Pregunta:* ¿Qué sale de derivar este producto? *Deja tocar:* los signos.
- **Cambiar:** añadir la regla de la potencia (`derivar_con_potencias`).
- **Al límite:** El resultado es correcto, pero larguísimo. Y si se le da el texto en lugar del árbol, dice 0 tan tranquila.
- **Se resuelve:** llevar a la vez lo que vale y lo que cambia, sin escribir la fórmula (`valor_y_cambio`), y avisar si llega algo que no es una letra (`derivar_con_aviso`).
- **Variantes:** con `match` (`derivar_con_match`), y mirando muy de cerca, como en la etapa 5 (`cambio_de_cerca`). Con el arreglo, son las tres maneras de derivar que se usan.
- **En la práctica:** `sympy`, con `diff` y `lambdify`.
- **Se mide:** aquí la tuya gana siempre, y se dice por qué.
- **Una costumbre:** probar con números lo que has hecho con letras.
- **Resolver:** dónde está y a qué velocidad va (`como_se_mueve`), si una fórmula es la derivada de otra (`es_su_derivada`), cuánto cambia con cada letra (`pendientes`) y dónde vale 0 (`donde_vale_cero`).
- **Rómpelo:** se olvida de que puede haber otras letras.

### 13.4 Simplificación de expresiones

`simplificar(e)`

- **Sabrás explicar por qué** no hay una única forma «más simple».
- **Se empieza por** una receta que alguien ha copiado de un programa: 0 huevos, 1 vez la harina, y 2 por 3 cucharadas.
- **Python nuevo:** `type(e)`, que es la clase de un objeto.
- **Dibujo:** el árbol, que se encoge desde abajo. *Pregunta:* ¿En qué se queda esto? *Deja tocar:* los signos.
- **Cambiar:** que dos iguales que se suman sean el doble (`simplificar_dobles`).
- **Al límite:** Los números separados por una letra no se juntan. Y no sabe que (x + 1)·(x + 1) es lo mismo que x·x + 2·x + 1.
- **Se resuelve:** llevar los números delante (`simplificar_numeros_delante`), y pasar a una forma en la que dos iguales se escriben igual (`en_potencias`).
- **Variantes:** una regla cada vez, hasta que no cambie nada (`simplificar_por_vueltas`), y las reglas en una tabla, en lugar de en el código (`simplificar_con_reglas`).
- **En la práctica:** `simplify`, `expand` y `factor`, de `sympy`. Cada una tiene su idea de lo que es más simple.
- **Se mide:** lo que se tarda en calcular la misma fórmula, desarrollada y con paréntesis.
- **Una costumbre:** pasar a limpio el código que ya funciona.
- **Resolver:** cuánto se ahorra (`lo_que_sobra`), una fórmula a la que se le dan solo algunos datos (`con_lo_que_se_sabe`), complicarla sin que cambie (`disfrazar`) y escribirla como en un libro (`como_en_un_libro`).
- **Rómpelo:** mira si sobra algo antes de simplificar lo de dentro.


## Etapa 14. Azar

**Pregunta de apertura.** ¿Cómo se responde con dados a una pregunta que no se sabe calcular?

**Presentación.** En 1946, un matemático que se recuperaba de una enfermedad hacía solitarios, y quiso saber cuántos se ganan. Intentó calcularlo, y era larguísimo. Entonces pensó: ¿y si juego cien y cuento? Un ordenador juega cien mil en lo que tardas en leer esta frase. Hasta ahora, los programas de esta web daban siempre lo mismo con los mismos datos. En esta etapa **tiran dados**. Uno solo no dice nada. Muchos juntos, sí: dicen el área de un lago, cuánto se aleja alguien que camina sin rumbo o qué palabra viene después. Y como aquí lo que sale cambia, hay que aprender otra cosa: cuánto fiarse.

**Problema de cierre.** Una empresa tiene 116 personas. ¿En cuántas de cada 10 empresas así hay tres que cumplen años el mismo día? Salen 8. Con dos personas hay una fórmula corta; con tres, ya no. En la simulación solo cambia un 2 por un 3.

**El laboratorio gana.** Barajar, simular, resumir datos y dibujar cómo se reparten.

**La web tiene que aprender.** Repetir un algoritmo miles de veces y mostrar el conjunto. Y pedir otra tirada con un botón.

**Respuesta.** Jugando muchas veces y contando. Una tirada no dice nada, pero el conjunto es muy terco: con la misma pregunta sale casi lo mismo, y se sabe cuánto es ese «casi». Para tener una cifra más hacen falta cien veces más tiradas, así que nunca da un resultado muy fino. A cambio contesta preguntas para las que no hay fórmula, y casi sin cambiar el programa. Con una condición: que el azar esté bien hecho. Un fallo pequeño al barajar no da ningún error. Solo da, para siempre, resultados un poco torcidos.

**Problemas mezclados.** El concurso de las tres puertas (`cambiar_de_puerta`), lo que tarda una web para casi todos (`para_casi_todos`), un juego de tenis que se gana por dos (`gana_el_juego`), dos hospitales y una media que engaña (`el_mejor`), una moneda trucada que se vuelve justa (`moneda_justa`) y cuántas tiradas dura el juego de la oca (`tiradas_hasta`).

**La semilla es un dato más.** Todas las funciones con azar llevan al final `semilla=None`. Sin ella, cada vez sale algo distinto; con ella, siempre lo mismo. Es como lo hacen `numpy` y `scikit-learn`, se puede comprobar, y es la costumbre que ya se aprendió en la 10.6.

### 14.1 Barajar bien

`barajar(lista, semilla=None)`

- **Sabrás explicar por qué** el método que parece natural favorece unos órdenes.
- **Se empieza por** tres cartas y un dado. Si cada carta se cambia con una cualquiera, hay 27 caminos para 6 órdenes, y 27 no se reparte entre 6.
- **Python nuevo:** nada. Vuelven `random.Random` y `.randrange()`, de la 10.6.
- **Dibujo:** las cartas, con las que ya están fijas, y debajo lo que sale al barajar miles de veces, bien y mal. *Pregunta:* ¿Entre cuántas se elige ahora? *Deja tocar:* barajar otra vez.
- **Cambiar:** sacar k cartas sin barajarlas todas (`repartir_cartas`).
- **Al límite:** Con la misma semilla, la baraja sale igual: sirve para repetir una prueba. Pero viendo ocho cartas se puede averiguar la semilla, como pasó en una web de póker en 1999. Y con canciones, tres seguidas de la misma persona son azar de verdad, y a nadie se lo parece.
- **Se resuelve:** azar que no se puede repetir (`barajar_en_secreto`), y repartir las de cada cual por toda la lista (`barajar_repartiendo`), que es lo que acabó haciendo Spotify.
- **Variantes:** cambiar cada carta por una cualquiera (`barajar_a_lo_loco`), y darle un número a cada una y ordenar (`barajar_ordenando`).
- **En la práctica:** `random.shuffle`, `random.sample` y `permutation`, de NumPy.
- **Se mide:** listas cada vez más largas, con la tuya y con NumPy.
- **Una costumbre:** probar el azar contando.
- **Resolver:** el amigo invisible (`amigo_invisible`), deshacer una baraja si sabes la semilla (`desbarajar`), hacer equipos (`repartir_equipos`) y cuánta gente se lleva su propio abrigo (`con_su_abrigo`).
- **Rómpelo:** deja de barajar cuando quedan dos.

### 14.2 Quicksort y quickselect

`quickselect(lista, k, semilla=None)`. En la librería está también `quicksort(lista)`

- **Sabrás explicar por qué** elegir al azar evita el peor caso.
- **Se empieza por** una carrera sin clasificación. Para saber quién fue el tercero no hace falta ordenarlos a todos: se coge uno, se mira quién llegó antes, y la mitad que sobra se olvida.
- **Python nuevo:** nada, solo lo ya visto.
- **Dibujo:** la lista partida en tres: los menores, los iguales y los mayores. Lo que se descarta se apaga. *Pregunta:* ¿Con qué parte se sigue? *Deja tocar:* el puesto que se busca.
- **Cambiar:** seguir con las dos partes, en lugar de con una: es quicksort (`ordenar_partiendo`).
- **Al límite:** Si se pide un puesto que no hay, avisa. Con todos los datos iguales acaba en una vuelta. Da el valor, pero no de quién es. Y con un hueco (`nan`) entre los datos, a veces dice que no hay nadie en ese puesto.
- **Se resuelve:** decir con qué se mide (`quickselect_por`), y apartar los huecos antes de empezar (`quickselect_sin_huecos`).
- **Variantes:** elegir siempre el primero, que con una lista ya ordenada es lentísimo (`quickselect_con_el_primero`); en una sola lista (`quickselect_en_su_sitio`), y elegir con cuidado para que nunca salga mal (`quickselect_seguro`).
- **En la práctica:** `sorted`, `statistics.median` y `np.partition`.
- **Se mide:** con listas cortas, `sorted` gana aunque haga más trabajo, y se dice por qué. Con las muy largas se igualan.
- **Una costumbre:** mirar en qué se va el tiempo, con `cProfile`.
- **Resolver:** la nota de corte (`nota_de_corte`), los que más cerca están de un número (`los_mas_cercanos`), dónde poner la parada del autobús (`donde_poner`) y cuánta gente junta la mitad del dinero (`la_mitad_del_dinero`).
- **Rómpelo:** se olvida de que puede haber varios iguales.

### 14.3 Monte Carlo

`estimar_pi(puntos, semilla=None)`

- **Sabrás explicar por qué** una cifra más cuesta cien veces más puntos.
- **Se empieza por** un patio cuadrado con una fuente redonda. Empieza a llover. Contando gotas se sabe qué parte del patio ocupa la fuente, sin medir nada.
- **Python nuevo:** `.random()`.
- **Dibujo:** el patio con sus gotas, y debajo cómo se va acercando. *Pregunta:* ¿Esta gota cae dentro? *Deja tocar:* más gotas, y otra lluvia.
- **Cambiar:** el área que hay debajo de una curva (`area_al_azar`).
- **Al límite:** Sin gotas avisa. Con diez da 3,6, y lo dice igual de convencida que con un millón. Con cien mil solo acierta dos decimales.
- **Se resuelve:** decir también cuánto se puede equivocar (`estimar_pi_con_margen`), y una gota en cada baldosa (`estimar_pi_repartiendo`).
- **Variantes:** sin azar, mirando el centro de cada baldosa (`estimar_pi_en_rejilla`), y medir alturas en lugar de contar (`estimar_pi_por_alturas`).
- **En la práctica:** NumPy, con todas las gotas a la vez.
- **Se mide:** cada vez más gotas, con la tuya y con NumPy.
- **Una costumbre:** decidir antes cuántas tiradas vas a hacer. (Probar con algo que ya sepas es la de la 5.6.)
- **Resolver:** las apuestas del caballero de Méré (`gana_la_apuesta`), a cuánta gente hay que preguntar en una encuesta (`a_cuantos_preguntar`), cuánta tierra hay en una isla (`isla`) y cuántos sobres hacen falta para llenar un álbum (`sobres`).
- **Rómpelo:** pasa a porcentaje a medio camino, y pierde los decimales.

### 14.4 Media, varianza y mediana

`resumir(datos)`, que da la media, la desviación y la mediana

- **Sabrás explicar por qué** un solo dato muy grande mueve la media, pero no la mediana.
- **Se empieza por** cinco personas en un bar y lo que gana cada una. Entra una estrella del fútbol, y de media son todos ricos.
- **Python nuevo:** nada, solo lo ya visto.
- **Dibujo:** los datos en una recta que se apoya en la media, como un balancín. *Pregunta:* ¿A qué lado de la media hay más gente? *Deja tocar:* arrastrar cada dato.
- **Cambiar:** entre qué dos números está la mitad de en medio (`cuartiles`).
- **Al límite:** Con una lista vacía avisa. Con un solo dato, la desviación es 0. Si los datos son pares, la mediana se queda con uno de los dos de en medio. Un dato mal escrito, 1,71 entre centímetros, lo estropea todo sin avisar.
- **Se resuelve:** la mitad entre los dos (`resumir_con_pares`), y quitar los extremos antes de hacer la media (`media_recortada`).
- **Variantes:** de una pasada, con los cuadrados, que falla con números enormes (`resumir_con_cuadrados`), y dato a dato, sin guardarlos (`resumir_al_vuelo`).
- **En la práctica:** `statistics`, NumPy y el `describe` de `pandas`.
- **Se mide:** cada vez más datos, con la tuya y con NumPy.
- **Una costumbre:** decir de cuántos es la media.
- **Resolver:** en qué examen te fue mejor (`en_cual_mejor`), qué nota hace falta en el último (`nota_necesaria`), quién es más regular (`el_mas_regular`) y si una diferencia puede ser casualidad (`por_casualidad`).
- **Rómpelo:** coge el de en medio sin ordenar.

### 14.5 Paseos aleatorios

`paseo(pasos, semilla=None)`

- **Sabrás explicar por qué** tras 400 pasos se está a unos 20 del comienzo.
- **Se empieza por** alguien que sale de una puerta y echa una moneda a cada paso: cara, a la derecha; cruz, a la izquierda. ¿Dónde estará después de cien?
- **Python nuevo:** nada. Vuelve `Counter`.
- **Dibujo:** el camino, que baja paso a paso, y debajo dónde acaban mil como él. *Pregunta:* ¿Dónde no puede estar dentro de dos pasos? *Deja tocar:* otro paseo.
- **Cambiar:** por una plaza, en cuatro direcciones (`paseo_en_plano`).
- **Al límite:** Con 0 pasos no se mueve. La media de quinientos paseos es casi 0, y parece decir que nadie se aleja. Con diez millones de pasos no termina, y solo se quería saber el final.
- **Se resuelve:** medir la distancia y no el sitio (`distancia_tipica`), y echar todas las monedas a la vez (`final_de_paseo`).
- **Variantes:** con `accumulate` (`paseo_de_golpe`), y sin azar: de cuántas maneras se llega a cada sitio, que es el triángulo de Pascal (`donde_acaba`).
- **En la práctica:** NumPy, con mil paseos en una tabla.
- **Se mide:** paseos cada vez más largos, con la tuya y con NumPy.
- **Una costumbre:** probar con varias semillas antes de creerse algo.
- **Resolver:** la racha más larga (`misma_direccion`), cuánto tiempo va ganando una persona (`en_cabeza`), cuántas caras salieron si solo se sabe dónde acabó (`cuantas_caras`) y jugar hasta arruinarse (`llega_a_la_meta`).
- **Rómpelo:** rebota en la puerta, y nunca pasa al otro lado.

### 14.6 Cadenas de Markov

`encadenar(sigue, estado, pasos, semilla=None)`

- **Sabrás explicar por qué** con el tiempo, el comienzo se olvida.
- **Se empieza por** el teclado del móvil, que propone la palabra siguiente. Se hace con un texto muy corto: se apunta qué ha venido detrás de cada palabra y se saca un papel al azar.
- **Python nuevo:** nada. Un diccionario de listas, como las redes de la etapa 12.
- **Dibujo:** las palabras unidas por flechas, con la de ahora marcada, y debajo cuántas veces se ha pasado por cada una. *Pregunta:* ¿Cuál puede venir ahora? *Deja tocar:* por qué palabra se empieza.
- **Cambiar:** aprender la tabla de un texto (`aprender`).
- **Al límite:** Si detrás de una palabra nunca vino nada, falla. Si solo va y viene entre dos, el comienzo no se olvida nunca.
- **Se resuelve:** empezar otra vez cuando no hay por dónde seguir (`encadenar_sin_atascarse`), y saltar de vez en cuando a cualquier sitio (`encadenar_con_saltos`), como hacía Google con las páginas.
- **Variantes:** con probabilidades en lugar de papeles repetidos (`encadenar_con_pesos`), y repartir a mucha gente a la vez, sin azar (`repartir_gente`), que es la potencia de matrices de la 9.5.
- **En la práctica:** NumPy, con la tabla y `matrix_power`.
- **Se mide:** repartir a la gente con la tuya y con NumPy.
- **Una costumbre:** guardar lo aprendido en un archivo.
- **Resolver:** inventar nombres letra a letra (`inventar`), en qué idioma está escrito algo (`que_idioma`), la página a la que más gente llega (`la_mas_visitada`) y mirar dos palabras atrás en lugar de una (`aprender_de_dos`).
- **Rómpelo:** quita los papeles repetidos.


## Etapa 15. Movimiento

**Pregunta de apertura.** ¿Cómo se predice el futuro de algo conociendo solo cómo cambia?

**Presentación.** En 1758, tres personas pasaron medio año haciendo cuentas a mano, desde la mañana hasta la noche. Sabían dónde había estado un cometa y qué fuerza tiraba de él en cada sitio. Lo movieron un poco, volvieron a mirar la fuerza, lo movieron otro poco… y dijeron en qué mes volvería. Se equivocaron en uno. De eso va esta etapa: de un café que se enfría, un péndulo, una epidemia o unos conejos no se sabe qué va a pasar, pero sí **qué está cambiando ahora**. Con eso basta para dar un paso, y después otro. Hasta ahora, un programa daba una respuesta. Estos dan una película.

**Problema de cierre.** En una isla hay 80 conejos. Se van a soltar zorros. ¿Cuántos, para que ninguna de las dos especies se dispare? Salen 20. Con menos, los conejos llegan a ser el doble; con más, también se disparan, un poco más tarde.

**El laboratorio gana.** Simular sistemas que cambian y dibujar su recorrido.

**La web tiene que aprender.** Animar una simulación larga sin frenar la página, mapas de miles de puntos y números complejos como dato.

**Respuesta.** Dando pasos pequeños: se mira cómo cambia ahora, se avanza un poco y se vuelve a mirar. Da igual que sea un número o una lista de ellos. Cuánto te equivocas depende del tamaño del paso y de cuántas veces mires en cada uno. Pero hay cosas que no se dejan: si dos comienzos casi iguales acaban en sitios distintos, no hay paso que lo arregle. Lo que falta no es calcular mejor, sino saber con más cifras cómo empezó. Por eso se sabe cuándo será cada eclipse de este siglo, y no si lloverá dentro de veinte días.

**Problemas mezclados.** Una pastilla cada ocho horas (`medicina`), un perro que corre hacia quien pasea (`lo_alcanza`), con qué fuerza lanzar (`con_que_fuerza`), cuántas veces hay que mezclar una baraja para que vuelva a estar como al principio (`vuelve_a_empezar`), a qué solución lleva cada punto (`a_que_raiz`) y un grifo que gotea (`ritmo_del_grifo`).

**Lo oficial va sin NumPy.** Las funciones reciben números y listas, como todas las de la librería, y no hay que esperar a que se cargue nada. Pero están escritas para que también valgan con arreglos: `euler` y `runge_kutta` no cambian ni una letra. Se ve en «En la práctica» de la 15.1 y de la 15.3.

### 15.1 Método de Euler

`euler(f, y, t0, t1, pasos)`

- **Sabrás explicar por qué** con el doble de pasos, el error baja a la mitad.
- **Se empieza por** un café a 90 grados en una cocina a 20. Cada minuto pierde la décima parte de lo que le sobra. Con 7 grados por minuto estaría frío en diez minutos, pero no es así: según se enfría, pierde menos.
- **Python nuevo:** nada. Vuelve la función con dos datos, `lambda t, y:`.
- **Dibujo:** la curva de verdad y los tramos rectos de Euler, cada uno con la cuesta que había al empezarlo. *Pregunta:* ¿A cuánto estará al acabar el paso? *Deja tocar:* cuántos pasos se dan y por dónde se empieza.
- **Cambiar:** parar cuando llega a una temperatura, y decir cuánto ha tardado (`hasta_que_baje`).
- **Al límite:** Con 0 pasos avisa. Con pasos grandes, algo que debería apagarse explota. Y con cinco pasos se equivoca en cuatro grados, y no dice nada.
- **Se resuelve:** usar la cuesta del final del paso, que hay que averiguar con Newton (`euler_hacia_atras`), y juntar dos respuestas malas para hacer una buena (`euler_afinado`).
- **Variantes:** sumar el tiempo en lugar de contarlo, que a veces da un paso de más (`euler_sumando`), y con `accumulate` (`euler_de_golpe`).
- **En la práctica:** NumPy, con mil tazas a la vez y la misma función.
- **Se mide:** muchas tazas, una a una y todas juntas.
- **Una costumbre:** que una función no mire fuera.
- **Resolver:** una bañera con el grifo abierto y sin tapón (`banera`), cuándo se ha enterado la mitad del instituto (`rumor`), hace cuánto que se sirvió el café (`hace_cuanto`) y a cuánto hay que servirlo (`a_cuanto_servirlo`).
- **Rómpelo:** solo va bien si se empieza en la hora 0.

### 15.2 Runge-Kutta 4

`runge_kutta(f, y, t0, t1, pasos)`

- **Sabrás explicar por qué** mirar la cuesta cuatro veces compensa.
- **Se empieza por** el mismo café. En un paso de cuatro minutos, la prisa con que se enfría no es la misma al empezar que al acabar. ¿Y si se mira también a medio camino?
- **Python nuevo:** nada, solo lo ya visto.
- **Dibujo:** un paso, de cerca: las cuatro miradas, cada una con su cuesta, y el paso que sale. Debajo, el error de Euler y el de este con el mismo trabajo. *Pregunta:* ¿La cuesta será más o menos empinada que la anterior? *Deja tocar:* cuántos pasos se dan.
- **Cambiar:** la que la mira dos veces (`dos_miradas`).
- **Al límite:** Si solo depende del tiempo, es la regla de Simpson. Si algo cambia muy deprisa, también explota. Y de un grifo que se abre medio minuto no se entera.
- **Se resuelve:** que el programa elija el tamaño del paso (`runge_kutta_con_cuidado`), y partir el camino donde algo se abre o se cierra (`runge_kutta_por_tramos`).
- **Variantes:** con otros pesos (`runge_kutta_tres_octavos`), y aprovechar la cuesta de antes en lugar de mirar más (`adams`).
- **En la práctica:** `solve_ivp`, de SciPy.
- **Se mide:** la tuya y `solve_ivp`, con ocho cifras buenas en las dos.
- **Una costumbre:** comprobar que el error baja como tiene que bajar.
- **Resolver:** la velocidad de quien se tira en paracaídas (`velocidad_cayendo`), el área de una curva (`area_debajo`), cuántos pasos hacen falta (`pasos_que_hacen_falta`) y a qué hora se llega con el viento en contra (`hora_de_llegada`).
- **Rómpelo:** hace la media de las cuatro miradas como si valieran lo mismo.

### 15.3 Sistemas de ecuaciones diferenciales

`simular(f, estado, t0, t1, pasos)`

- **Sabrás explicar por qué** la misma función sirve para una cosa que cambia o para muchas.
- **Se empieza por** la foto de un columpio. ¿Va o viene? Con la foto no se sabe: hace falta otro número, la velocidad. El estado son los dos juntos.
- **Python nuevo:** `math.sin()`, `math.pi`, `__rmul__` y los saltos en una lista, `lista[::8]`. En la práctica, arreglos de NumPy que se operan enteros.
- **Dibujo:** el péndulo, y al lado su ángulo y su velocidad en un plano. *Pregunta:* ¿Va a ir más deprisa o se va a frenar? *Deja tocar:* desde dónde se suelta.
- **Cambiar:** añadir rozamiento (`pendulo_que_para`).
- **Al límite:** Con un solo número es Euler. El péndulo gana energía de la nada, y acaba dando vueltas. Y un planeta se aleja de su estrella.
- **Se resuelve:** mirar cuatro veces también aquí (`simular_fino`), y mover primero la velocidad y después el sitio (`simular_por_turnos`), que es lo que hacen los videojuegos.
- **Variantes:** el péndulo, con cada variable por su nombre (`soltar_pendulo`), y una lista que sabe sumarse, para usar `euler` sin tocarlo (`simular_con_euler`).
- **En la práctica:** `euler` y `runge_kutta` con arreglos, y `solve_ivp`.
- **Se mide:** muchas bolas que caen, con listas y con NumPy.
- **Una costumbre:** calcular por un lado y dibujar por otro.
- **Resolver:** dónde cae una pelota con aire (`donde_cae`), el peor día de una epidemia (`peor_dia`), cuánto tiene que medir un péndulo (`largo_del_pendulo`) y a cuánta gente hay que vacunar (`a_cuantos_vacunar`).
- **Rómpelo:** usa el número nuevo antes de tiempo.

### 15.4 Mapa logístico

`logistico(r, x, pasos)`

- **Sabrás explicar por qué** una fórmula sin azar puede ser imprevisible.
- **Se empieza por** los peces de un estanque, año tras año. Si hay pocos, crían mucho. Si hay muchos, no hay comida, y al año siguiente quedan pocos.
- **Python nuevo:** `math.exp()`, y cuentas con más cifras, `localcontext`.
- **Dibujo:** los años, y debajo la curva que lleva de un año al siguiente, con el recorrido rebotando en ella. Al lado, otro estanque que empieza casi igual. *Pregunta:* ¿El año que viene habrá más o menos? *Deja tocar:* cuánto crían.
- **Cambiar:** medir cuándo se separan dos estanques casi iguales (`cuando_se_separan`).
- **Al límite:** Sin peces no hay peces. Con `r` mayor que 4, la población se vuelve negativa. Y a partir de unos setenta años, el resultado depende de en qué orden se hagan las cuentas.
- **Se resuelve:** una fórmula que nunca baja de cero (`ricker`), y calcular con más cifras (`logistico_con_cifras`).
- **Variantes:** con la misma cuenta escrita de otra manera (`logistico_restando`), y dónde se queda, sin simular (`donde_se_queda`).
- **En la práctica:** NumPy, con mil comienzos a la vez, como en el tiempo que va a hacer.
- **Se mide:** muchos estanques, uno a uno y todos juntos.
- **Una costumbre:** guardar todas las cifras, y no las que se ven.
- **Resolver:** cuántos peces quedan si se pesca (`pescando`), cada cuántos años se repite (`anos_del_ciclo`), con cuántas cifras hay que medir (`cifras_para_prever`) y cuánto se puede pescar sin acabar con todo (`lo_mas_que_se_puede`).
- **Rómpelo:** si un número ya había salido, da por hecho que se ha quedado quieto.

### 15.5 Diagrama de bifurcación

`bifurcacion(desde, hasta, columnas)`

- **Sabrás explicar por qué** el caos llega duplicando: 1, 2, 4, 8….
- **Se empieza por** un grifo que gotea. Poco abierto: tic, tic, tic. Un poco más: tic-tac, tic-tac. Y más todavía, sin ningún ritmo.
- **Python nuevo:** `math.log()`. En la práctica, `np.linspace()` y `np.unique()`.
- **Dibujo:** el mapa, columna a columna. *Pregunta:* ¿En cuántos valores acaba esta? *Deja tocar:* una columna, para ver su recorrido.
- **Cambiar:** mirar con lupa una zona (`lupa`).
- **Al límite:** Con una sola columna avisa. Cerca de donde se parte salen líneas que no existen, porque no ha dado tiempo. Y con `r = 4` sale un solo punto, cuando debería salir el caos entero.
- **Se resuelve:** esperar hasta que se repita (`bifurcacion_con_paciencia`), y empezar por un sitio menos redondo (`bifurcacion_desde`).
- **Variantes:** todas las columnas a la vez, año a año (`bifurcacion_por_anos`), y un solo número que dice si hay caos (`desorden`).
- **En la práctica:** NumPy, con `linspace` y todas las columnas a la vez.
- **Se mide:** columnas, una a una y todas juntas.
- **Una costumbre:** primero, en pequeño.
- **Resolver:** los sitios tranquilos en medio del caos (`zonas_tranquilas`), entre qué valores se mueve (`entre_que_valores`), dónde se parte (`donde_se_parte`) y dónde se amontonan todos los cortes (`donde_empieza_el_caos`), con un número que sale también en grifos y circuitos.
- **Rómpelo:** espera cien años en lugar de seiscientos.

### 15.6 Mandelbrot y Julia

`se_escapa(c, vueltas)`. En la librería está también `mandelbrot(ancho, alto, vueltas)`

- **Sabrás explicar por qué** basta con pasar de 2 para saber que se escapa.
- **Se empieza por** una cuenta que se repite: multiplica por sí mismo y suma el de partida. Con 1 sale 1, 2, 5, 26… y se escapa. Con −1 sale −1, 0, −1, 0… y se queda.
- **Python nuevo:** números complejos, `1j` y `complex()`, y `math.log2()`. En la práctica, `meshgrid`, elegir con una condición y los colores de Matplotlib.
- **Dibujo:** el mapa, y encima el recorrido de un punto. Al terminar, su conjunto de Julia. *Pregunta:* ¿Ya se sabe que se escapa? *Deja tocar:* cualquier punto del mapa.
- **Cambiar:** el mismo `c` para todos, y que cambie el comienzo: un conjunto de Julia (`julia`).
- **Al límite:** El 0 no se mueve. Cerca del borde, con pocas vueltas dice que se queda, y se escapa. Y los colores salen a escalones.
- **Se resuelve:** parar en cuanto se repita, para poder dar muchas más vueltas (`se_escapa_o_se_repite`), y contar también la parte de vuelta que sobra (`se_escapa_suave`).
- **Variantes:** sin complejos, con dos números (`se_escapa_sin_complejos`), y con un atajo, sin dar vueltas en los dos trozos que tienen fórmula (`se_escapa_con_atajo`).
- **En la práctica:** NumPy y `plt.imshow`.
- **Se mide:** mapas cada vez más grandes, con la tuya y con NumPy.
- **Una costumbre:** elegir colores que no engañen.
- **Resolver:** π escondido en el borde (`pi_escondido`), hasta dónde llega por la derecha (`borde_derecho`), cuánto mide su área, tirando gotas (`area_del_mapa`) y qué comienzos no se escapan con un `c` (`cuantos_se_quedan`).
- **Rómpelo:** mira solo la parte real.


## Etapa 16. Grandes datos

**Pregunta de apertura.** ¿Cómo se saca una respuesta fiable de datos con ruido y redondeo?

**Presentación.** El 1 de enero de 1801, desde un observatorio de Palermo, se vio un punto de luz que no estaba en ningún mapa. Se movía: era un planeta pequeño, Ceres. Se pudo seguir 41 días, y se perdió detrás del Sol. ¿Dónde buscarlo cuando volviera a verse? Solo había unas pocas medidas, hechas a mano y ninguna exacta. Carl Friedrich Gauss, con 24 años, partió de tres de ellas y fue corrigiendo la órbita hasta que encajó lo mejor posible con todas. En diciembre, Ceres estaba donde había dicho. Hasta ahora los datos de las fichas eran exactos. Los de verdad no lo son, y los decimales del ordenador, tampoco. Aquí se aprende a sacar algo en claro de los dos.

**Problema de cierre.** En una grabación de un octavo de segundo suenan tres notas a la vez. ¿Cuáles?

**El laboratorio gana.** Ajustar datos, hallar autovalores y analizar frecuencias, y comparar con las librerías.

**La web tiene que aprender.** Sonido: un botón para escuchar lo que se está mirando. Y comparar dos formas de hacer lo mismo con datos demasiado grandes para dibujarlos, solo con sus cuentas.

**Respuesta.** Aceptando que ninguna respuesta va a cuadrar del todo, y buscando la que menos se equivoca con todos los datos a la vez. Esa es siempre una sombra: lo más cerca que se puede llegar. Con ella se ajusta una recta, se reparte un error entre tres pesadas o se sabe cuánto hay de una nota en un ruido. El redondeo es otra cosa: no viene de fuera, lo pone el ordenador en cada cuenta. Con un orden o con otro se queda en la última cifra o se lo come todo. Y a veces ni eso basta, porque la pregunta está mal hecha: si dos datos dicen casi lo mismo, un cambio pequeño da una respuesta muy distinta. Por eso una respuesta fiable son dos números: el resultado y cuánto te puedes fiar.

**Problemas mezclados.** La órbita que pasa cerca de unos puntos (`orbita`), cada cuánto se doblan unas bacterias (`cada_cuanto_se_dobla`), quién es la mejor de un torneo sin empates ni puntos (`la_mejor`), cuántas personas hablan en una sala con varios micrófonos (`cuantos_hablan`), las pulsaciones por minuto de una señal con ruido (`pulsaciones`) y cuánto hay que abrir cada radiador (`cuanto_abrir`).

**Lo oficial va sin NumPy**, como en la etapa 15: números y listas. Lo que gana NumPy se ve en «En la práctica» de cada una.

### 16.1 Pivoteo parcial

`resolver_estable(a, b)`

- **Sabrás explicar por qué** dividir entre un número casi 0 arruina todo lo demás.
- **Se empieza por** una calculadora que solo guarda tres cifras, y dos condiciones: 0,0001x + y = 1 y x + y = 2. Salen casi 1 y 1. La calculadora dice 0 y 1. Con las dos mismas líneas en el otro orden, acierta.
- **Python nuevo:** nada. Vuelve `max` con `key`.
- **Dibujo:** la tabla, con la fila que se elige y por cuánto se multiplica. Debajo, el mismo sistema en una calculadora de pocas cifras, cambiando filas y sin cambiarlas. *Pregunta:* ¿Qué fila va primero? *Deja tocar:* cuántas cifras guarda la calculadora.
- **Cambiar:** devolver también cuánto falla la respuesta al ponerla en su sitio (`resolver_y_comprobar`).
- **Al límite:** Con 1e-20 acierta. Si una fila entera está multiplicada por algo enorme, se confunde de fila. Y con dos condiciones casi iguales da 0,67 y 1,33 donde tenía que dar 1 y 1.
- **Se resuelve:** poner antes todas las filas a la misma escala (`resolver_con_escala`), y mirar cuánto falta, con fracciones, para volver a resolver solo eso (`resolver_repasando`).
- **Variantes:** sin cambiar filas (`resolver_sin_cambiar`), y haciendo ceros también hacia arriba (`resolver_limpiando_todo`).
- **En la práctica:** `np.linalg.solve`, `np.linalg.cond`, que dice cuántas cifras se van a perder, y `lu_factor`, que guarda el trabajo para otros totales.
- **Se mide:** la tuya y `np.linalg.solve`, hasta 100 por 100.
- **Una costumbre:** mover un poco los datos y ver cuánto se mueve la respuesta.
- **Resolver:** cuánto poner de cada comida (`gramos_de_cada`), la curva que pasa por unos puntos (`curva_por`), cuánto tiembla la respuesta (`cuanto_tiembla`) y si quien juega llegará a doblar lo que lleva o lo perderá todo (`llegar_a_la_meta`).
- **Rómpelo:** elige el número más grande, y se olvida de los negativos.

### 16.2 Gram-Schmidt

`ortogonalizar(vectores)`

- **Sabrás explicar por qué** restar la sombra deja solo lo perpendicular.
- **Se empieza por** una bici y el viento. La carretera va en una dirección y el viento en otra. ¿Cuánto empuja, y cuánto solo molesta de lado? Con la carretera (8, 6) y el viento (0, 5), empuja 3 y molesta 4.
- **Python nuevo:** nada, solo lo ya visto.
- **Dibujo:** el plano, con cada flecha, su sombra sobre las de antes y lo que queda. *Pregunta:* ¿Cuánto mide la sombra? *Deja tocar:* se mueve la punta de una flecha.
- **Cambiar:** decir si unos vectores son independientes, parando en cuanto uno se queda en nada (`son_independientes`).
- **Al límite:** Uno que ya se podía formar con los otros se descarta. Si todos son diminutos, los descarta todos. Y con dos casi iguales, lo que tenía que salir a 90 grados sale a 117.
- **Se resuelve:** comparar con lo que medía cada uno (`ortogonalizar_en_proporcion`), y restar las sombras dos veces (`ortogonalizar_dos_veces`).
- **Variantes:** medir todas las sombras antes de restar ninguna (`ortogonalizar_de_golpe`), y sin raíces, con fracciones (`ortogonalizar_sin_raices`).
- **En la práctica:** `np.linalg.qr`.
- **Se mide:** la tuya y `np.linalg.qr`.
- **Una costumbre:** comprobar lo que prometes, y no cómo lo has hecho.
- **Resolver:** cuánto empuja el viento (`empuje`), a qué distancia pasa una carretera (`a_que_distancia`), una flecha que salga de la mesa (`perpendicular_a`) y qué medidas aportan algo nuevo (`las_que_aportan`).
- **Rómpelo:** no las deja de largo 1.

### 16.3 Mínimos cuadrados

`minimos_cuadrados(a, b)`

- **Sabrás explicar por qué** la mejor respuesta posible es una sombra.
- **Se empieza por** dos paquetes, pesados uno a uno y juntos: 2,1, 3,2 y 5,0. No cuadran. Sobran 0,3, y lo más justo es repartirlos: 2,0 y 3,1.
- **Python nuevo:** nada, solo lo ya visto.
- **Dibujo:** cada medida al lado de lo que tendría que haber salido, con un cuadrado en lo que se equivoca. *Pregunta:* ¿Qué se hace con lo que sobra? *Deja tocar:* se mueven las respuestas a mano para intentar ganarle. En «Entender», dos pesadas de lo mismo y el punto de la recta que queda más cerca.
- **Cambiar:** fiarse más de unas medidas que de otras (`minimos_con_pesos`).
- **Al límite:** Con dos columnas casi iguales se para, o da −998 y 1000. Con menos medidas que incógnitas, avisa.
- **Se resuelve:** sacar antes las sombras, sin multiplicar la tabla por sí misma (`minimos_con_sombras`), y preferir las respuestas pequeñas (`minimos_con_freno`).
- **Variantes:** a tientas, moviendo una cosa cada vez (`minimos_tanteando`), y cuesta abajo (`minimos_bajando`), que es como aprenden las redes neuronales.
- **En la práctica:** `np.linalg.lstsq`, y `curve_fit` cuando no es una recta ni nada parecido.
- **Se mide:** la tuya y `np.linalg.lstsq`, con muchas medidas.
- **Una costumbre:** guardar unos datos para el final, y comprobar con ellos.
- **Resolver:** cuánto pedir por un piso (`precio_de_un_piso`), la medida que no cuadra (`la_mas_rara`), a qué hora hace más calor (`hora_de_mas_calor`) y un torneo en el que no han jugado todos contra todos (`fuerza_de_cada_uno`).
- **Rómpelo:** usa solo las primeras medidas.

### 16.4 Regresión lineal

`ajustar_recta(x, y)`

- **Sabrás explicar por qué** se minimizan cuadrados, y por eso pesan tanto los datos extremos.
- **Se empieza por** un ascensor: cinco viajes, cuántos pisos y cuántos segundos. ¿Cuánto tarda por piso, y cuánto se va en abrir y cerrar las puertas? 2,1 segundos y 1,7.
- **Python nuevo:** nada, solo lo ya visto.
- **Dibujo:** los viajes y la recta, con un cuadrado en lo que se equivoca cada uno. *Pregunta:* ¿Hacia qué lado tira este viaje? *Deja tocar:* en «A mano», se mueve la recta para intentar ganarle al método, y en «Ejecutar», los viajes.
- **Cambiar:** una recta que tiene que empezar en 0 (`cuesta_desde_cero`).
- **Al límite:** Un cero de más en el último viaje tuerce toda la recta. Con algo que se dobla cada hora, dice que al empezar había menos que nada. Y con todas las x iguales, avisa.
- **Se resuelve:** la cuesta del medio de todas las parejas (`recta_por_medianas`), y buscar la recta en los logaritmos (`ajustar_crecimiento`).
- **Variantes:** de una sola pasada, sin guardar nada (`recta_de_una_pasada`), y con la ficha anterior (`recta_con_minimos`).
- **En la práctica:** `np.polyfit`, y `linregress`, que dice también cuánto se puede equivocar la cuesta.
- **Se mide:** la tuya y `np.polyfit`.
- **Una costumbre:** mirar lo que sobra.
- **Resolver:** cuánto se tarda de un piso a otro (`cuanto_tarda_entre`), cuándo se queda sin batería (`se_acaba_a_las`), qué parte explica la recta (`cuanto_explica`) y el viaje que más la tuerce (`el_que_mas_tuerce`).
- **Rómpelo:** divide entre lo que se separan las `y`.

### 16.5 Potencia iterada

`autovalor_dominante(a, vueltas)`

- **Sabrás explicar por qué** repetir una transformación empuja casi todo en la misma dirección.
- **Se empieza por** un gallinero. Cada año, una gallina saca adelante 4 pollos, y de cada dos pollos, uno llega a gallina. Se empiece como se empiece, al cabo de unos años hay el doble de pollos que de gallinas, y cada año hay el doble de todo.
- **Python nuevo:** nada, solo lo ya visto.
- **Dibujo:** el plano, con muchas flechas a las que se hace lo mismo. *Pregunta:* ¿Hacia dónde acabarán apuntando? *Deja tocar:* la tabla. En «A mano», el gallinero, año a año.
- **Cambiar:** parar cuando ya no se mueve, y decir cuántas vueltas ha dado (`vueltas_hasta_parar`).
- **Al límite:** No dice si el número es negativo. Si empieza justo en la dirección equivocada, se queda en ella. Y con un giro no hay dirección que valga, y contesta igual.
- **Se resuelve:** mirar si se ha dado la vuelta (`autovalor_con_signo`), empezar por otra flecha (`autovalor_desde`) y negarse si no se para (`autovalor_si_para`).
- **Variantes:** sin encoger en cada vuelta (`autovalor_sin_encoger`), y elevando la tabla al cuadrado una y otra vez (`autovalor_doblando`).
- **En la práctica:** `np.linalg.eig`, que los da todos.
- **Se mide:** la tuya y la misma cuenta con `@`.
- **Una costumbre:** enseñar cómo va, mientras va.
- **Resolver:** qué parte de un gallinero son pollos (`parte_de_pollos`), qué web es la más importante sin lanzar ningún dado (`importancia`), el más pequeño (`el_menor`) y cuántos huevos hay que dejar para que no crezca (`para_que_no_crezca`).
- **Rómpelo:** encoge dividiendo entre la suma.

### 16.6 Transformada discreta de Fourier

`dft(senal)`

- **Sabrás explicar por qué** comparar con cada onda dice cuánto hay de ella.
- **Se empieza por** un teléfono. Cada tecla toca dos notas a la vez, y al otro lado saben cuál has pulsado. ¿Cómo se separan dos notas que ya están sumadas?
- **Python nuevo:** `math.cos()` y `cmath.exp()`, un punto que da vueltas.
- **Dibujo:** un paseo: cada medida es un paso, en una dirección que gira cada vez más deprisa. Cuando da tantas vueltas como una de sus ondas, todos los pasos van al mismo lado. *Pregunta:* ¿Acabará lejos o volverá al principio? *Deja tocar:* cuánto hay de cada onda. En «A mano», las teclas de un teléfono, que se ven y se escuchan. En «Llevar al límite», las medidas que engañan.
- **Cambiar:** recuperar la señal a partir de las notas (`volver_a_sonar`).
- **Al límite:** Una onda que da siete vueltas en ocho medidas es idéntica a otra que da una. Si una nota no da un número entero de vueltas, se reparte por todas. Y donde no hay nada sale polvo, y no un cero.
- **Se resuelve:** apagar poco a poco los bordes (`dft_con_ventana`), y llamar cero a lo que lo es (`dft_limpia`).
- **Variantes:** con senos y cosenos, sin complejos (`dft_con_senos`), y solo una nota (`cuanto_suena`), que es lo que hace el teléfono.
- **En la práctica:** `np.fft.rfft` y `np.fft.rfftfreq`.
- **Se mide:** la tuya y `np.fft.fft`.
- **Una costumbre:** probar con algo que hayas fabricado tú.
- **Resolver:** cada cuántos días se repite algo (`cada_cuantos_dias`), qué tecla se ha pulsado (`que_tecla`), quitar un zumbido (`quitar_zumbido`) y cuánto se retrasa el eco (`cuanto_tarda_el_eco`).
- **Rómpelo:** da media vuelta donde tenía que dar una.

### 16.7 Transformada rápida (FFT)

`fft(senal)`

- **Sabrás explicar por qué** separar pares e impares evita casi todo el trabajo.
- **Se empieza por** un segundo de música: 44 100 medidas. Con la ficha anterior, casi dos mil millones de cuentas para un segundo. Un teléfono lo hace muchas veces por segundo sin calentarse.
- **Python nuevo:** nada. Vuelven los saltos en una lista, `senal[::2]` y `senal[1::2]`.
- **Dibujo:** las llamadas, que se parten por la mitad y se vuelven a juntar de dos en dos. *Pregunta:* ¿Qué medidas le tocan? *Compara:* las multiplicaciones de la directa y de la rápida. En «A mano» se cambia el largo, hasta un millón, solo con las cuentas.
- **Cambiar:** multiplicar polinomios con ella (`multiplicar_con_fft`).
- **Al límite:** Con una lista vacía, nada. Con tres medidas da otra cosa, y no avisa.
- **Se resuelve:** partir mientras se pueda, y lo que quede impar, con la directa (`fft_de_cualquier_largo`).
- **Variantes:** con los giros apuntados en una tabla (`fft_con_tabla`), y sin que se llame a sí misma (`fft_sin_llamadas`).
- **En la práctica:** `scipy.fft`, y `fftconvolve`.
- **Se mide:** la tuya y la de NumPy.
- **Una costumbre:** probar todos los tamaños, y no solo los cómodos.
- **Resolver:** qué nota suena en cada momento (`melodia`), las barras que saltan en un programa de música (`barras`), volver atrás deprisa (`recuperar_deprisa`) y cuánto hay que correr una grabación para que encaje con otra (`cuanto_correr`).
- **Rómpelo:** se olvida de que la segunda mitad resta.
