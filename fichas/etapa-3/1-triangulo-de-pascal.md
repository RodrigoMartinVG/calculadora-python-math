# Triángulo de Pascal
funcion: pascal
entradas: filas = 5
columnas: n, fila
resumen: Construye una tabla de números en la que cada fila sale de la anterior.
aprendes: a guardar una **tabla**, que es una lista de listas, y a llenarla mirando lo que ya tiene escrito.
siguiente: Cada fila de una tabla es una lista. Antes de cruzar tablas enteras, toca cruzar dos listas.

## A mano

Una bola cae por un tablero de clavos. En cada clavo va a la izquierda o a la derecha. Después de 4 clavos cae en una de 5 casillas. ¿Por cuántos caminos puede llegar a la **del centro**?

La forma torpe es escribir todos los caminos, con I y D, y quedarse con los que tienen dos de cada: IIDD, IDID, IDDI, DIID, DIDI y DDII. Son 6, pero hay que repasar 16 para no dejarse ninguno. Con 20 clavos son 1 048 576.

**Mira desde dónde llega la bola.** A un sitio solo se llega desde los dos que tiene encima. Sus caminos son los de uno más los del otro. Así que cada número es **la suma de los dos de arriba**, y en las puntas siempre hay un 1:

| Fila | Caminos | De dónde sale lo de en medio |
|---|---|---|
| 0 | 1 | |
| 1 | 1 1 | |
| 2 | 1 2 1 | 1 + 1 |
| 3 | 1 3 3 1 | 1 + 2 y 2 + 1 |
| 4 | 1 4 **6** 4 1 | 1 + 3, 3 + 3 y 3 + 1 |

El mismo **6**, con seis sumas. Se llama triángulo de Pascal, aunque en China ya se conocía seis siglos antes que él.

**Ahora tú**, en papel, la fila 5. Para saber si está bien, súmala: tiene que dar 32.

```respuesta
**1 5 10 10 5 1**. Suman 32, el doble que la fila 4: cada camino se convierte en dos, uno a cada lado.
```

```datos
2**4 = 16
2**20 = 1048576
veces(6, "pascal(5)") = 6
sum(pascal(6)[5]) = 32
pascal(6)[5] == [1, 5, 10, 10, 5, 1] = True
2 * sum(pascal(6)[4]) = 32
```

## Predecir

Lo nuevo es la **tabla**: una lista en la que cada elemento es otra lista. Para pedir un número hacen falta dos índices. `triangulo[3][1]` es la fila 3, casilla 1.

```partes
2: Empezar sin ninguna fila
3: Hacer las filas, de una en una
4: Poner los unos de las puntas
5-6: Llenar lo de en medio, mirando la fila de arriba
7: Guardar la fila
8: Entregar la tabla
```

```predecir
pregunta: Al calcular `pascal(6)`, ¿cuántas veces se ejecuta la línea 6, la que suma?
respuesta: 10
comprobar: veces 6 pascal(6)
si 21: Esas son todas las casillas. Las puntas no se suman: ya tienen su 1.
si 15: Con `pascal(6)`, la última fila es la 5, y la primera, la 0.
pista: ¿Cuántas casillas hay entre las puntas en cada fila? Las filas 0 y 1 no tienen ninguna.
explicacion: Las filas 0 y 1 no tienen nada en medio. Las siguientes tienen 1, 2, 3 y 4 números que calcular: 10 en total.
```

```repaso
pregunta: Al calcular `pascal({filas})`, ¿cuántas veces se suman dos números de la fila de arriba?
comprobar: veces 6 pascal({filas})
con: 5; 7; 4; 8; 3; 9
pista: Las dos primeras filas son solo puntas. La tercera tiene un número en medio, y cada una de las siguientes, uno más.
explicacion: Las puntas ya son unos. En medio hay 1 número en la tercera fila, 2 en la cuarta, 3 en la quinta… y así hasta llegar a las {filas} filas.
```

## Ejecutar

En papel el triángulo va centrado. En una lista de listas, todas las filas empiezan a la izquierda. Por eso los dos números «de encima» son el de arriba y el de arriba a la izquierda.

```frases
2: Se prepara una lista vacía. Aquí irán las filas.
3 si filas < 1: No hay ninguna fila que hacer: el bucle no empieza.
3 si veces[3] == 1: Se empieza por la fila 0.
3 si veces[3] > filas: No quedan filas por hacer: el bucle termina.
3: Se pasa a la fila {n + 1}.
4 si n == 0: La fila 0 tiene una sola casilla, con un 1.
4: La fila {n} se prepara con {n + 1} casillas, todas con un 1.
5 si n < 2: Entre las puntas no hay nada que calcular.
5 si veces[5] == 1 + sum(max(1, m) for m in range(n)): Las puntas ya están. Se empieza por la casilla 1.
5 si k == n - 1: Solo queda la punta, que ya tiene su 1.
5: Se pasa a la casilla {k + 1}.
6: Arriba están el {triangulo[n - 1][k - 1]} y el {triangulo[n - 1][k]}, que suman {triangulo[n - 1][k - 1] + triangulo[n - 1][k]}.
7: La fila {n} está completa y se guarda en la tabla.
8: La tabla está completa.
fin si filas > 2 and filas % 2: Devuelve {filas} filas. Al centro de la última se llega por {triangulo[filas - 1][filas // 2]} caminos.
fin si filas > 1: Devuelve {filas} filas. Con {filas - 1} clavos, la bola puede hacer {sum(triangulo[filas - 1])} caminos.
```

```pregunta
6 si veces[6] in (1, 2, 5): ¿Qué número va en la fila {n}, casilla {k}?
opciones: {sorted({triangulo[n - 1][k - 1] + triangulo[n - 1][k], max(triangulo[n - 1]), triangulo[n - 1][k - 1] + triangulo[n - 1][k] + 1})}
respuesta: {triangulo[n - 1][k - 1] + triangulo[n - 1][k]}
comprobar: {fila[k]}
acierto: {triangulo[n - 1][k - 1]} + {triangulo[n - 1][k]} = {dicha}. Los dos están en la fila {n - 1}, casillas {k - 1} y {k}.
fallo: Mira las dos casillas marcadas en la fila de arriba. ¿Cuánto suman?
```

## Entender

**Por qué basta con la fila de arriba.** Para saber cuántos caminos llegan a un sitio no hace falta saber cuáles son. Basta con cuántos llegaban a los dos de encima, y eso ya está escrito. Guardar ese número evita seguir otra vez todos los caminos.

**Por qué la fila empieza llena de unos.** A las puntas solo se llega por un camino: siempre a la izquierda, o siempre a la derecha. Como las puntas ya están bien, el bucle de dentro solo calcula lo de en medio.

**Cuánto cuesta.** Una suma por cada número de en medio. Llegar a la fila 20 son 190 sumas, en lugar de más de un millón de caminos. Con 100 filas son 4851. Al doblar las filas, el trabajo se multiplica por cuatro. Los caminos, en cambio, se doblan con cada fila que añades.

```datos
veces(6, "pascal(21)") = 190
veces(6, "pascal(100)") = 4851
```

```lineas
1: Define la función `pascal`, que recibe cuántas filas hacer.
2: Prepara una lista vacía. Va a guardar filas, no números.
3: Repite una vez por fila, empezando por la 0.
4: Prepara la fila llena de unos. La fila `n` tiene `n + 1` casillas.
5: Recorre las casillas de en medio: de la 1 a la `n - 1`. Las puntas no se tocan.
6: Suma las dos de la fila anterior. El primer índice elige la fila, y el segundo, la casilla.
7: Guarda la fila completa al final de la tabla.
8: Devuelve la tabla: una lista de listas.
```

```python-nuevo
Una lista de listas: Sirve para guardar tablas. Cada elemento es una fila: `[[1], [1, 1], [1, 2, 1]]`.
`tabla[2][1]`: Con dos índices se pide un número de una tabla. El primero elige la fila, y el segundo, la casilla: `[[1], [1, 1], [1, 2, 1]][2][1]` es `2`.
```

## Cambiar

Para hacer una fila basta con la anterior: no hace falta guardar todas. Haz que devuelva **solo la fila `n`**. A este código le falta el bucle de dentro.

```cambiar
funcion: fila_pascal
pista: La fila de arriba ya no es `triangulo[n - 1]`: ahora se llama `fila`. Suma `fila[k - 1]` y `fila[k]` para cada casilla de en medio.
casos: fila_pascal(4) = [1, 4, 6, 4, 1]; fila_pascal(0) = [1]; fila_pascal(1) = [1, 1]; fila_pascal(10) = [1, 10, 45, 120, 210, 252, 210, 120, 45, 10, 1]
```

```inicio
def fila_pascal(n):
    fila = [1]
    for m in range(1, n + 1):
        nueva = [1] * (m + 1)
        fila = nueva
    return fila
```

```solucion
def fila_pascal(n):
    fila = [1]
    for m in range(1, n + 1):
        nueva = [1] * (m + 1)
        for k in range(1, m):
            nueva[k] = fila[k - 1] + fila[k]
        fila = nueva
    return fila
```

Hace las mismas sumas, pero solo recuerda dos filas a la vez.

## Llevar al límite

En los dos que fallan, el problema está en lo que se pide: algo que no existe, o mucho más de lo que hace falta.

```limite
pascal(1) = [[1]] | Correcto. Una tabla con una sola fila, y esa fila con un solo número.
pascal(0) = [] | Correcto. Sin filas, la tabla queda vacía.
pascal(-3) = [] | Falla sin avisar. No existe una tabla de −3 filas, y el programa responde como si nada.
pascal(2000) = LIMITE | La página se detiene antes de acabar. Son casi dos millones de sumas, con números de cientos de cifras. Si solo quieres la última fila, sobran las demás.
```

```arreglo
caso: pascal(-3)
pista: Una tabla de 0 filas existe: está vacía. Una de −3, no. ¿Dónde se nota la diferencia, y qué se contesta?
idea: No hay respuesta buena que dar. Lo correcto es negarse antes de empezar, y decir por qué.
prueba: pascal_segura(-3) = ValueError; pascal_segura(0) = []; pascal_segura(3) = [[1], [1, 1], [1, 2, 1]]
```

```arreglado
pascal_segura
```

```arreglo
caso: pascal(2000)
pista: En `fila_pascal`, la del reto, se olvidaban las filas de arriba, pero se calculaban todas. ¿Se puede sacar cada número del que tiene al lado?
idea: Un camino con un giro a la derecha se convierte en uno con dos si cambias otro. En la fila 4 hay 4 caminos con un giro, y en cada uno quedan 3 sitios donde poner el segundo: 4 × 3 = 12. Pero cada camino sale dos veces, según cuál pusiste antes. 12 ÷ 2 = 6. Lo mismo vale para todos: multiplicar por los sitios que quedan, y dividir entre los giros que lleva.
prueba: fila_sola(4) = [1, 4, 6, 4, 1]; fila_sola(0) = [1]; fila_sola(1999)[3] = 1329336999; len(fila_sola(1999)) = 2000
cuesta: Solo da una fila. Si quieres la tabla entera, `pascal` hace menos trabajo que pedirlas de una en una.
```

```arreglado
fila_sola
```

**Ya sabes** guardar una tabla y llenarla con lo que ya tiene escrito. Es la idea con la que se comparan dos textos: vuelve en la subsecuencia común y en la distancia de edición (etapa 7).

**Hoy** estos números están en las fotos. OpenCV, una librería de imágenes, tiene una función que deja una foto en la mitad: `pyrDown`. Para que no se vea rota, antes la suaviza. Mezcla cada punto con sus vecinos, y les da de peso 1, 4, 6, 4 y 1. Es la fila 4. El del centro pesa más, igual que la bola cae más veces en el centro.

## Variantes

La oficial suma los dos de arriba. Compárala con la que sigue a la bola de verdad, y con otra que no necesita tratar aparte las puntas.

### Seguir los caminos de uno en uno

Es la forma torpe del comienzo. Para no dejarse ninguno, los numera: con 4 clavos son 16 caminos, del 0 al 15. Escrito en base 2, cada número es un camino: el 1 es ir a la derecha, y el 0, a la izquierda.

```variante
funcion: pascal_camino_a_camino
tipo: Punto de partida
mide: sumas = 6; caminos = 11
datos: 5; 8; 12
iguales: filas < 11
```

```predecir
pregunta: Con `pascal_camino_a_camino(5)`, ¿cuántos caminos sigue en total, contando las cinco filas?
respuesta: 31
comprobar: veces 11 pascal_camino_a_camino(5)
si 16: Esos son solo los de la fila 4. Las de arriba también tienen los suyos.
si 32: Casi. Las filas tienen 1, 2, 4, 8 y 16 caminos. Súmalos: se quedan a uno del 32.
pista: Con cada clavo hay el doble de caminos. La fila 0 tiene 1, la fila 1 tiene 2, la 2 tiene 4…
explicacion: 1 + 2 + 4 + 8 + 16. La oficial llena las mismas cinco filas con 6 sumas. Y con cada fila que añades, esta trabaja el doble.
```

Con 12 filas ya son 4095 caminos contra 55 sumas. No es para usarla. Sirve para comprobar que el triángulo cuenta lo que dice.

### Un cero a cada lado

La oficial trata las puntas aparte, porque no tienen dos números encima. ¿Y si los tuvieran? Se rodea la fila de arriba con un 0 a cada lado, y ya todas las casillas se calculan igual.

```variante
funcion: pascal_con_ceros
tipo: Escrita de otra forma
mide: sumas = 6; sumas = 9
datos: 5; 20; 100
iguales: True
```

```predecir
pregunta: Con 4 filas, la oficial suma 3 veces. ¿Y esta?
respuesta: 14
comprobar: veces 9 pascal_con_ceros(4)
si 9: Falta una fila. Después de guardar la última, todavía prepara la siguiente.
si 10: Esas son las casillas de 4 filas. Esta no calcula la fila 0, y calcula una de más al final.
pista: Cada vuelta guarda una fila y prepara la que viene, puntas incluidas: 2 sumas, después 3…
explicacion: 2 + 3 + 4 + 5. Suma también en las puntas, y prepara una fila que nadie va a usar. A cambio, el bucle de dentro no tiene ninguna excepción.
```

Hace más sumas, pero con menos excepciones hay menos sitios donde equivocarse. Rodear una tabla de ceros es un truco que volverás a usar en el juego de la vida.

### Cuál usar

| Si… | Usa |
|---|---|
| Quieres todas las filas | `pascal` |
| Solo quieres una fila | `fila_sola`, el arreglo de «Llevar al límite» |
| Se te lían las puntas | `pascal_con_ceros` |
| Quieres comprobar qué cuenta cada número | `pascal_camino_a_camino`, con pocas filas |
| Puede llegar un número negativo | `pascal_segura` |
| Solo quieres un número | `math.comb`. Es lo que sigue, «En la práctica» |

```datos
veces(11, "pascal_camino_a_camino(12)") = 4095
veces(6, "pascal(12)") = 55
```

## En la práctica

Casi nunca hace falta la tabla. Hace falta un número de ella.

### Lo que se usa

`math.comb`, que viene con Python. Se le dice la fila y la casilla:

```python
import math

math.comb(4, 2), math.comb(100, 50)
```

```salida
(6, 100891344545564193334812497256)
```

Se lee «de 4, elige 2». Un camino de 4 clavos con dos giros a la derecha es eso: elegir en cuáles 2 de los 4 se gira. Por eso el mismo número contesta a otras preguntas. De 4 personas salen 6 parejas.

```python-nuevo
`math.comb()`: De cuántas maneras se pueden elegir unas cuantas cosas de un grupo, sin que importe el orden. Primero va el grupo, y después, cuántas.
```

### Qué hace distinto

No llena ninguna tabla. Multiplica y divide, como `fila_sola`, y solo para llegar a la casilla que le pides. Tu algoritmo da todos los números de una vez; este da uno, y no se entera de los demás.

### Cuánto se gana

```ventaja
pregunta: Para saber solo el número del centro de la última de 300 filas, ¿cuánto más rápido será `math.comb`?
una: pascal(n)[n - 1][n // 2]
otra: math.comb(n - 1, n // 2)
crece: filas
con: 5, 20, 100, 300
hasta: 600
importa: import math
prepara: k = n // 2
da: 60 a 6000
al crecer: se dispara
explicacion: Uno hace una tabla entera y el otro, un número. No es que Python vaya más rápido: es que se le pide menos. Antes de buscar una librería más veloz, mira si estás calculando algo que no vas a usar.
```

### Qué límites quita

```destinos
pascal(-3) = [] → math.comb(-3, 1) = ValueError | Avisa | No hay grupos de −3, y lo dice.
pascal(2000) = LIMITE → math.comb(1999, 3) = 1329336999 | Desaparece | Es un número de la última de esas 2000 filas, sin hacer las otras.
```

### Una costumbre: buscar algo que tenga que cumplirse siempre

¿Cómo sabes que 20 filas están bien, si no sabes qué números tocan? No hace falta saberlos. Con cada clavo hay el doble de caminos, así que cada fila tiene que sumar el doble que la anterior:

```python
triangulo = pascal(20)
for n in range(20):
    assert sum(triangulo[n]) == 2**n

sum(triangulo[19]), 2**19
```

```salida
(524288, 524288)
```

Si una sola casilla estuviera mal, su fila no sumaría lo que debe. Es una prueba distinta de comparar con resultados que ya conoces, y vale para todas las filas, también las que nadie ha mirado. Al escribir un programa, pregúntate qué no puede fallar, y compruébalo.

### Cuándo escribir la tuya

Cuando necesites la tabla entera, o cuando el tablero no sea perfecto. `math.comb` da por hecho que están todos los clavos. Si falta uno, o hay calles cortadas, hay que volver a sumar los de arriba: es el tercer problema de «Resolver».

## Resolver

Cuatro problemas, de menos a más, y al final una función con un fallo, para romperla. No hacen falta para seguir.

### Caminos hasta la plaza

Las calles de una ciudad forman una cuadrícula. La plaza está 2 calles a la derecha y 2 más abajo, y no quieres dar rodeos: solo vas a la derecha o hacia abajo. Escribe `caminos_a_la_plaza`, que recibe cuántas calles hay a la derecha y cuántas hacia abajo, y devuelve de cuántas maneras puedes ir.

```problema
clase: Usarlo
casos: caminos_a_la_plaza(2, 2) = 6; caminos_a_la_plaza(3, 2) = 10; caminos_a_la_plaza(1, 5) = 6; caminos_a_la_plaza(0, 4) = 1; caminos_a_la_plaza(10, 10) = 184756
pista: En cada esquina eliges entre dos caminos, como la bola en cada clavo. ¿Cuántas veces eliges en total?
pista: La fila es el total de calles, y la casilla, cuántas son hacia abajo. `pascal` cuenta las filas desde 0: para tener la fila 4 hay que pedirle 5.
```

```empieza
def caminos_a_la_plaza(derecha, abajo):
    return derecha + abajo
```

```resuelto
def caminos_a_la_plaza(derecha, abajo):
    calles = derecha + abajo
    return pascal(calles + 1)[calles][abajo]
```

Gira la ciudad un poco y es el tablero de clavos. Da igual contar las que van hacia abajo o las que van a la derecha: cada fila se lee igual en los dos sentidos.

### Los impares del triángulo

En la fila 4, que es 1 4 6 4 1, solo hay dos impares. En la 3 lo son los cuatro. ¿Hay alguna regla? Escribe `impares_en`, que recibe el número de una fila, contando desde 0, y devuelve cuántos impares tiene.

```problema
clase: Darle la vuelta
casos: impares_en(4) = 2; impares_en(3) = 4; impares_en(0) = 1; impares_en(8) = 2; impares_en(7) = 8; impares_en(100) = 8
pista: Primero consigue la fila. Después, recórrela con `for` y pregunta por cada número.
pista: Un número es impar si `numero % 2` es 1. La fila `n` es la última de `pascal(n + 1)`.
```

```empieza
def impares_en(n):
    fila = pascal(n + 1)[n]
    return len(fila)
```

```resuelto
def impares_en(n):
    fila = pascal(n + 1)[n]
    impares = 0
    for numero in fila:
        impares = impares + numero % 2
    return impares
```

Siempre sale 1, 2, 4, 8… Y se puede saber sin hacer la fila: escribe `n` en base 2 y dobla una vez por cada 1. El 100 es 1100100, con tres unos: 2 × 2 × 2 = 8. Si pintas los impares de un triángulo grande, aparece una figura hecha de triángulos dentro de triángulos.

### Calles cortadas

Hay obras. El plano de la ciudad es una tabla: un 0 es una esquina por la que se puede pasar, y un 1, una cortada. Sales de la primera casilla y vas a la última, solo hacia la derecha o hacia abajo. Escribe `caminos_con_obras`, que recibe el plano y devuelve por cuántos caminos se llega.

```problema
clase: Darle la vuelta
casos: caminos_con_obras([[0, 0, 0], [0, 1, 0], [0, 0, 0]]) = 2; caminos_con_obras([[0, 0, 0], [0, 0, 0], [0, 0, 0]]) = 6; caminos_con_obras([[0, 1], [1, 0]]) = 0; caminos_con_obras([[0]]) = 1; caminos_con_obras([[0, 0, 0, 0], [0, 1, 0, 0], [0, 0, 0, 1], [0, 0, 0, 0]]) = 4
pista: A cada esquina se llega desde la de arriba y desde la de la izquierda. A una cortada no se llega de ninguna manera: su número es 0.
pista: Es el truco de los ceros: una casilla de más, a la izquierda, para que la primera columna no sea una excepción. Solo falta preguntar si la esquina está libre antes de sumar.
```

```empieza
def caminos_con_obras(plano):
    ancho = len(plano[0])
    arriba = [0] * (ancho + 1)
    arriba[1] = 1
    for calle in plano:
        fila = [0] * (ancho + 1)
        for j in range(ancho):
            fila[j + 1] = fila[j] + arriba[j + 1]
        arriba = fila
    return arriba[ancho]
```

```resuelto
def caminos_con_obras(plano):
    ancho = len(plano[0])
    arriba = [0] * (ancho + 1)
    arriba[1] = 1
    for calle in plano:
        fila = [0] * (ancho + 1)
        for j in range(ancho):
            if calle[j] == 0:
                fila[j + 1] = fila[j] + arriba[j + 1]
        arriba = fila
    return arriba[ancho]
```

Una sola condición, y cuenta en cualquier ciudad. Aquí `math.comb` no puede ayudarte: solo sabe de tableros enteros.

### Lo que suman los dados

Con dos dados, el 7 sale de 6 maneras: 1 y 6, 2 y 5, 3 y 4, y las tres al revés. El 12, solo de una. Escribe `sumas_de_dados`, que recibe cuántos dados hay y qué total buscas, y devuelve de cuántas maneras sale.

```problema
clase: Combinarlo
casos: sumas_de_dados(2, 7) = 6; sumas_de_dados(2, 12) = 1; sumas_de_dados(1, 3) = 1; sumas_de_dados(3, 10) = 27; sumas_de_dados(2, 1) = 0; sumas_de_dados(4, 14) = 146
pista: Haz una fila por dado, como en el triángulo. En la casilla 7 va de cuántas maneras se suma 7.
pista: Para sumar 7 con un dado más, antes tenías 6, 5, 4, 3, 2 o 1. Son seis casillas de la fila de arriba, en lugar de dos.
```

```empieza
def sumas_de_dados(dados, total):
    maneras = [1] + [0] * total
    for dado in range(dados):
        nueva = [0] * (total + 1)
        for suma in range(1, total + 1):
            nueva[suma] = maneras[suma - 1]
        maneras = nueva
    return maneras[total]
```

```resuelto
def sumas_de_dados(dados, total):
    maneras = [1] + [0] * total
    for dado in range(dados):
        nueva = [0] * (total + 1)
        for suma in range(1, total + 1):
            for cara in range(1, 7):
                if cara <= suma:
                    nueva[suma] = nueva[suma] + maneras[suma - cara]
        maneras = nueva
    return maneras[total]
```

Es el triángulo de Pascal con seis caminos en cada clavo, en lugar de dos. Con cuatro dados hay 6 × 6 × 6 × 6 = 1296 tiradas, y en 146 sale 14, el total que más se repite. Lo del centro siempre tiene más caminos.

### Las dos primeras, ya puestas

Las dos primeras filas son todo unos. Esta función las escribe directamente y empieza a calcular en la tercera.

```rompe
casos: pascal(2) = [[1], [1, 1]]; pascal(3) = [[1], [1, 1], [1, 2, 1]]; pascal(4) = [[1], [1, 1], [1, 2, 1], [1, 3, 3, 1]]
vale: filas >= 0 | No puede haber menos de 0 filas.
rompe: 1
pista: ¿Cuántas filas hay antes de empezar el bucle?
pista: ¿Y si se piden menos filas de las que ya están puestas?
```

```rota
def pascal(filas):
    triangulo = [[1], [1, 1]]
    for n in range(2, filas):
        fila = [1] * (n + 1)
        for k in range(1, n):
            fila[k] = triangulo[n - 1][k - 1] + triangulo[n - 1][k]
        triangulo.append(fila)
    return triangulo
```

Se pide 1 fila y salen 2, y si se piden 0, también. Las que se ponen a mano ya no se pueden quitar. La de la ficha empieza con la tabla vacía y añade todas en el bucle, así que siempre salen las que se piden.

Cuando algo se deja preparado de antemano, el caso que hay que mirar es el que necesita menos que eso.
