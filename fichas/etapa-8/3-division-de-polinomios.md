# División de polinomios
funcion: dividir
entradas: p = [1, 5, 6], q = [1, 2]
columnas: i, factor, resto, cociente
resumen: Divide un polinomio entre otro, y devuelve el cociente y lo que sobra.
aprendes: a deshacer una multiplicación, a devolver dos cosas a la vez y a seguir cuando algo falla.
siguiente: Hasta aquí has construido tus propios objetos. En la próxima usas uno que Python trae hecho, el conjunto, y ves por qué encuentra las cosas sin buscarlas.

## A mano

Vuelves al huerto. Esta vez sabes que tiene x² + 5x + 6 metros cuadrados, y que un lado mide x + 2. **¿Cuánto mide el otro?**

Se hace como una división en papel, empezando siempre por lo más grande:

1. x² entre x es **x**. Multiplica: x por (x + 2) es x² + 2x. Réstalo de lo que había, y quedan 3x + 6.
2. 3x entre x es **3**. Multiplica: 3 por (x + 2) es 3x + 6. Réstalo, y no queda nada.

El otro lado mide x + 3. Ponlo ahora al lado de 156 : 12, que es el mismo huerto con x = 10. Primero cabe a 1, y quedan 36. Después cabe a 3, y no queda nada. Son los mismos números en el mismo orden: 1 y 3.

**Ahora tú.** Divide x² + 6x + 8 entre x + 4. ¿Cómo puedes saber si está bien sin mirar la solución?

```respuesta
Sale **x + 2**. Primero, x² entre x es x: quitas x² + 4x y quedan 2x + 8. Después, 2x entre x es 2: quitas 2x + 8 y no queda nada.

Se comprueba **multiplicando**: (x + 4) por (x + 2) tiene que volver a dar x² + 6x + 8. También con x = 10: 168 entre 14 son 12.
```

```datos
156 // 12 = 13
156 - 120 = 36
dividir([1, 6, 8], [1, 4]) == ([1, 2], [0]) = True
evaluar([1, 5, 7], -2) = 1
(Polinomio([1, 4]) * Polinomio([1, 2])).coeficientes == [1, 6, 8] = True
168 // 14 = 12
```

## Predecir

La función recibe las dos listas de coeficientes. Devuelve otras dos: el cociente y el resto. En cada vuelta quita el primer coeficiente que queda.

```partes
2-3: Una copia para ir restando, y el cociente vacío
4: Tantas vueltas como veces cabe
5-6: Por cuánto hay que multiplicar
7-8: Restar el divisor multiplicado
9: El cociente y lo que sobra
```

```predecir
pregunta: Divides `[1, 6, 8]` entre `[1, 4]`. El primer número del cociente es 1. ¿Cuál es el segundo?
respuesta: 2
comprobar: da int(dividir([1, 6, 8], [1, 4])[0][1])
si 6: Ese es el que había antes de restar. En la primera vuelta se le quita 1 × 4.
si 8: Ese es el último. En la segunda vuelta se mira el de en medio.
si 10: Se resta, no se suma.
pista: En la primera vuelta se resta 1 × `[1, 4]`. ¿Qué queda en medio?
explicacion: 6 − 4 son 2, y 2 entre 1, 2. Al restar 2 × `[1, 4]`, el 8 también se va, y no sobra nada.
```

```repaso
pregunta: Divides el polinomio `{p}` entre `{q}`. ¿Cuál es el segundo número del cociente?
comprobar: da int(dividir({p}, {q})[0][1])
con: [1, 9, 8], [1, 1]; [1, 7, 12], [1, 3]; [2, 8, 6], [2, 2]; [1, 2, -3], [1, -1]; [2, 10, 12], [1, 3]; [1, 11, 10], [1, 1]; [3, 9, 6], [3, 3]
pista: Primero, por cuánto hay que multiplicar el divisor para quitar el primer número. Réstalo, y mira qué queda en medio.
explicacion: En cada vuelta se divide el primero que queda entre el primero del divisor, y se resta el divisor multiplicado por eso.
```

## Ejecutar

Cada columna es una potencia, como en el dibujo anterior. Por cada número del cociente hay dos filas: lo que se resta, y debajo, lo que queda. Las columnas se van vaciando de izquierda a derecha.

```frases
2: Copia los {len(p)} coeficientes en otra lista, para ir restando en ella sin estropear los tuyos.
3: Prepara el cociente, que empieza vacío.
4 si veces[4] > len(p) - len(q) + 1 and len(p) < len(q): El divisor es más largo. No cabe ninguna vez.
4 si veces[4] > len(p) - len(q) + 1: Lo que queda es más corto que el divisor. Ya no cabe.
4: Va a quitar el coeficiente de la posición {veces[4] - 1}, que es {resto[veces[4] - 1]}.
5 si q[0] == 0: Para quitar ese {resto[i]} divide entre el primero del divisor, que es 0. No se puede.
5: Para quitar ese {resto[i]} divide entre el primero del divisor: {resto[i]} / {q[0]} = {resto[i] / q[0]}.
6: Lo apunta en el cociente. Ahora hay que restar {factor} veces el divisor.
7 si (veces[7] - 1) % (len(q) + 1) == len(q): Ya ha restado el divisor entero. En la posición {i} no queda nada.
7: Coge del divisor el {q[(veces[7] - 1) % (len(q) + 1)]}.
8: En la posición {i} + {j} = {i + j} hay {resto[i + j]}. Le quita {factor} × {c}, y queda {resto[i + j] - factor * c}.
9: Separa la lista en dos: los {len(cociente)} primeros ya no cuentan, y lo de detrás es lo que sobra.
fin si len(p) < len(q): Devuelve {(cociente, resto[len(cociente):])}. El cociente está vacío, y sobra todo.
fin si p == [1, 5, 6] and q == [1, 2]: Devuelve {(cociente, resto[len(cociente):])}. El otro lado del huerto mide x + 3, y no sobra nada.
fin si resto[len(cociente):] == [0] * (len(q) - 1): Devuelve {(cociente, resto[len(cociente):])}. No sobra nada: la división es exacta.
fin: Devuelve {(cociente, resto[len(cociente):])}. La segunda lista es lo que sobra.
```

```pregunta
5 si i == 1 and q[0] != 0 and resto[1] != 0 and resto[1] != p[1]: En la primera columna ya no queda nada. En la segunda queda {resto[1]}, y el divisor empieza por {q[0]}. ¿Por cuánto hay que multiplicarlo ahora?
opciones: {sorted({resto[1] / q[0], p[1] / q[0], cociente[0]})}
respuesta: {resto[1] / q[0]}
comprobar: {luego(6)["factor"]}
acierto: Sí. {resto[1]} entre {q[0]}. Los demás números del divisor no cuentan todavía.
fallo si dicha == cociente[0]: Ese es el de la vuelta anterior. Cada vuelta busca el suyo.
fallo: Ese sale de lo que había al principio, {p[1]}. Ya se ha restado una vez: ahora queda {resto[1]}.
```

Sube el 6 de `p` a 7. ¿Qué cambia, el cociente o el resto? Después haz que el divisor empiece por 2. ¿Qué números salen ahora?

## Entender

**Por qué funciona.** En cada vuelta solo importa el primero de los que quedan. Se elige el número que lo hace desaparecer, y lo que eso cambie en los demás se arregla en las vueltas siguientes. Como cada vuelta quita uno, se acaba siempre.

**Qué es el resto.** Lo que queda cuando el divisor ya no cabe. Puedes comprobar cualquier división al revés: el cociente por el divisor, más el resto, tiene que dar lo del principio.

```python
cociente, resto = dividir([1, 5, 7], [1, 2])
print(cociente, resto)
Polinomio(cociente) * Polinomio([1, 2])
```

```salida
[1.0, 3.0] [1.0]
Polinomio([1.0, 5.0, 6.0])
```

Sale todo menos el 1 que sobra.

**Lo que dice ese 1.** El divisor, x + 2, vale 0 cuando x es −2. En ese punto lo que se multiplica por él desaparece, y del polinomio solo queda el resto. Por eso el resto de dividir entre x + 2 es lo que vale el polinomio en −2: 4 − 10 + 7, que es 1. Si no sobra nada, el polinomio vale 0 ahí.

Los números salen con `.0` porque `/` siempre da decimales, aunque la división sea justa.

```lineas
1: Define la función. Recibe dos listas de coeficientes: lo que se divide y el divisor.
2: Copia la primera. Todo lo que se resta, se resta aquí.
3: El cociente, todavía vacío.
4: Una vuelta por cada número del cociente: los que hay de diferencia entre las dos listas, más uno.
5: Por cuánto hay que multiplicar el divisor para que desaparezca el primero que queda.
6: Lo apunta en el cociente.
7: Recorre el divisor. `j` es la posición, y `c`, el número.
8: Resta lo que le toca en su columna.
9: Devuelve dos listas: el cociente y lo que ha quedado detrás.
```

```python-nuevo
`return cociente, resto`: Devuelve dos cosas a la vez, juntas en una tupla. Se recogen con `cociente, resto = dividir(p, q)`.
```

## Cambiar

Para dividir entre x − a no hacen falta tantas filas. Mira este código: es la regla de Horner, la de `evaluar`. Hace las cuentas de la división una por una, y se queda solo con la última.

Escribe `dividir_entre`, que recibe `p` y `a`, y devuelve el cociente y el resto de dividir entre x − a. El resto, como un número suelto.

```cambiar
funcion: dividir_entre
pista: Prueba este código a mano con `[1, 5, 6]` y −2, y apunta lo que vale `total` en cada vuelta. ¿Qué números son?
casos: dividir_entre([1, 5, 6], -2) = ([1, 3], 0); dividir_entre([1, 5, 7], -2) = ([1, 3], 1); dividir_entre([1, 0, 0, -1], 1) = ([1, 1, 1], 0); dividir_entre([2, 3], 5) = ([2], 13)
```

```inicio
def dividir_entre(p, a):
    total = 0
    for c in p:
        total = total * a + c
    return total
```

```solucion
def dividir_entre(p, a):
    fila = []
    total = 0
    for c in p:
        total = total * a + c
        fila.append(total)
    return fila[:-1], fila[-1]
```

Los valores que Horner iba tirando eran el cociente. De una sola pasada tienes el valor del polinomio en `a` y lo que queda al quitarle x − a.

## Llevar al límite

```limite
dividir([1, 5, 7], [1, 2]) = ([1.0, 3.0], [1.0]) | Correcto. Sobra 1: es el huerto de x + 2 por x + 3, y un metro cuadrado más.
dividir([1, 2], [1, 0, 0]) = ([], [1, 2]) | Correcto. El divisor es de mayor grado. Es como 2 entre 5: cabe a 0, y sobra todo.
dividir([1, 5, 6], [0, 1, 2]) = ZeroDivisionError | Falla. Es el mismo divisor de siempre, escrito con un 0 delante, y divide entre ese 0.
dividir([1, 0, -0.01], [1, 0.1]) = ([1.0, -0.1], [1.734723475976807e-18]) | Falla por muy poco. Es x² − 0.01 entre x + 0.1. La división es justa, y tendría que sobrar 0.
```

```arreglo
caso: dividir([1, 5, 6], [0, 1, 2])
pista: Ese 0 no guarda ningún sitio, ni aporta nada. ¿Qué se hacía con él en la ficha anterior?
idea: Quitar los ceros de delante del divisor antes de empezar. Si es todo ceros, se queda uno, y entonces sí: dividir entre 0 no se puede.
prueba: dividir_sin_ceros([1, 5, 6], [0, 1, 2]) = ([1.0, 3.0], [0.0]); dividir_sin_ceros([1, 5, 6], [1, 2]) = ([1.0, 3.0], [0.0]); dividir_sin_ceros([1, 5, 6], [0, 0]) = ZeroDivisionError
```

```arreglado
dividir_sin_ceros
```

```arreglo
caso: dividir([1, 0, -0.01], [1, 0.1])
pista: 0.1 no se puede guardar justo como decimal. Pero en esta etapa ya tienes una manera de guardarlo justo.
idea: Pasar los coeficientes a fracciones antes de dividir. La función no cambia: solo resta, multiplica y divide, y las fracciones también saben.
prueba: dividir_exacto([1, 0, -0.01], [1, 0.1])[1] == [0] = True; dividir_exacto([1, 5, 6], [1, 2])[0] == [1, 3] = True; dividir_exacto([1, 0, 0], [3, 1])[1][0] * 9 == 1 = True
cuesta: Cada cuenta busca un divisor común. Y se fía de lo que está escrito: si el 0.1 ya venía redondeado, el resultado será exacto para un dato que no lo era.
```

```arreglado
dividir_exacto
```

`Fraction(0.1)` guarda el decimal que tiene Python, con todas sus cifras de más. `Fraction("0.1")`, con comillas, lee lo que está escrito: una décima. Por eso el arreglo pasa cada número por `str`.

**Ya sabes** devolver dos cosas de una función, y comprobar una división multiplicando.

**Hoy** esta división vigila tus archivos. Un `.zip`, una imagen `.png` o un mensaje por wifi llevan unas cifras de control, que son el resto de dividir entre un polinomio fijo. Quien lo recibe divide otra vez, y si no sale lo mismo, algo se ha estropeado por el camino. Lo escribes tú en el último problema.

## Variantes

Las dos dan lo mismo. La primera lo cuenta de otra manera, y la segunda no necesita más listas.

### Quitar uno, y volver a empezar

Después de restar una vez, el primero es 0. Si lo tiras, lo que queda es otra división, un poco más corta. Es la recursión de la etapa 6.

```variante
funcion: dividir_recursivo
tipo: Escrita de otra forma
mide: restas = 8; restas = 7
datos: [1, 5, 6], [1, 2]; [1, 0, 0, -1], [1, -1]; [2, 1, 0, 3, 5], [2, 1]
iguales: len(q) > 0 and q[0] != 0
```

```predecir
pregunta: Divide `[1, 2, 3, 4, 5]` entre `[1, 1]`. ¿Cuántas llamadas hay en total, contando la primera?
respuesta: 5
comprobar: veces 2 dividir_recursivo([1, 2, 3, 4, 5], [1, 1])
si 4: Esas son las que restan. Falta la última, que ve que el divisor ya no cabe.
pista: Cada llamada recibe un coeficiente menos. ¿Cuándo es más corta la lista que el divisor?
explicacion: Con 5, 4, 3 y 2 coeficientes todavía cabe. Con 1 ya no, y esa llamada contesta sin restar nada.
```

Se entiende bien por qué funciona, porque solo hay que pensar en un paso. A cambio, copia la lista en cada llamada.

### Escribir el cociente encima

Al restar, una casilla se queda a 0 y ya no se vuelve a mirar. Es justo el sitio que hace falta para guardar el número del cociente. Esta usa una sola lista: al terminar, delante está el cociente, y detrás, el resto.

```variante
funcion: dividir_en_su_sitio
tipo: Otra idea
mide: restas = 8; restas = 7
datos: [1, 5, 6], [1, 2]; [1, 0, 0, -1], [1, -1]; [1, 2, 3, 4, 5], [1, 2, 1]
iguales: len(p) >= len(q) > 0 and q[0] != 0
```

```predecir
pregunta: Divides `[1, 2, 3, 4, 5]` entre `[1, 2, 1]`. La oficial hace 9 restas. ¿Cuántas hace esta?
respuesta: 6
comprobar: veces 7 dividir_en_su_sitio([1, 2, 3, 4, 5], [1, 2, 1])
si 9: En cada vuelta hay una resta que siempre da 0. ¿Hace falta hacerla?
si 8: Ahorra una en cada vuelta, y hay más de una vuelta.
pista: Son tres vueltas. En cada una, ¿qué resta se sabe ya cuánto va a dar?
explicacion: La del primero siempre da 0, porque el número se eligió para eso. Se ahorra una en cada una de las tres vueltas.
```

Pide que el divisor no sea más largo que lo que se divide. Escribir el resultado encima de los datos es lo normal cuando hay mucho que guardar. Los programas que resuelven sistemas de miles de ecuaciones, que son la etapa siguiente, lo hacen así.

### Cuál usar

| Si… | Usa |
|---|---|
| Quieres dividir y leer cada paso | `dividir` |
| Quieres ver por qué funciona | `dividir_recursivo` |
| Son muy largos, y no quieres más listas de las necesarias | `dividir_en_su_sitio` |
| El divisor es x − a | `dividir_entre`, la de «Cambiar» |
| El divisor viene de otra cuenta | `dividir_sin_ceros`, un arreglo de «Llevar al límite» |
| Tiene que ser exacto | `dividir_exacto`, el otro arreglo |
| Es para un programa de verdad | `np.polydiv` o `div`. Es lo que sigue, «En la práctica» |

## En la práctica

NumPy divide listas de números. SymPy, polinomios escritos con letras.

### Lo que se usa

```python
import numpy as np
from sympy import div, symbols

x = symbols("x")
print(np.polydiv([1, 5, 6], [1, 2]))
div(x**2 + 5 * x + 6, x + 2)
```

```salida
(array([1., 3.]), array([0.]))
(x + 3, 0)
```

```python-nuevo
`np.polydiv()`: Divide dos polinomios dados como listas. Devuelve el cociente y el resto.
`from sympy import div`: Trae `div`, que divide dos polinomios escritos con letras y devuelve el cociente y el resto.
```

### Qué hace distinto

`np.polydiv` está escrita en Python, y hace tus mismas vueltas. Lo que más cambia es la línea 8: resta el divisor entero de una vez, sin recorrerlo. Con un divisor corto eso no ahorra nada. Al final quita los ceros que sobren al principio del resto.

`div` no redondea. Si los coeficientes son enteros, al dividir entre 3x + 1 da fracciones, y nunca decimales.

### Cuánto se gana

```ventaja
pregunta: Tienes un polinomio de casi 2000 coeficientes, y lo divides entre uno de 1000. ¿Cuánto más rápida será `np.polydiv`?
una: dividir(p, q)[0]
otra: np.polydiv(p, q)[0].tolist()
crece: coeficientes del divisor
con: 5, 50, 1000
hasta: 2000
importa: import random
importa: import numpy as np
prepara: q = [1] + [random.randrange(1, 9) for _ in range(n - 1)]
prepara: p = np.polymul(q, [random.randrange(1, 9) for _ in range(n)]).tolist()
da: 0.5 a 15
al crecer: se dispara
explicacion: Casi nada: con mil coeficientes tardan parecido. Con cinco, la suya es decenas de veces más lenta, porque preparar los datos cuesta más que la cuenta. Que algo venga en una librería no quiere decir que vaya más rápido. Hay que medirlo.
```

### Qué límites quita

```destinos
dividir([1, 5, 6], [0, 1, 2]) = ZeroDivisionError → np.polydiv([1, 5, 6], [0, 1, 2])[0].tolist() = [inf] | Sigue | Y es peor: no se para. Devuelve `inf`, que es infinito, y un aviso que es fácil no ver.
dividir([1, 0, -0.01], [1, 0.1]) = ([1.0, -0.1], [1.734723475976807e-18]) → np.polydiv([1, 0, -0.01], [1, 0.1])[1].tolist() = [1.734723475976807e-18] | Sigue | Son los mismos decimales, y la misma cuenta.
```

### Una costumbre: recoger solo el error que esperas

Cuando los datos vienen de fuera, alguno vendrá mal. `try` deja intentarlo, y `except` dice qué hacer si falla:

```python
def leer_precios(textos):
    precios = []
    for texto in textos:
        try:
            precio = float(texto.replace(",", "."))
        except ValueError:
            continue
        precios.append(precio)
    return precios

leer_precios(["3,50", "gratis", "2"])
```

```salida
[3.5, 2.0]
```

```python-nuevo
`try` y `except ValueError`: Intenta lo de dentro de `try`. Si da ese error, no se para: hace lo de `except` y sigue. Con otro error, se para como siempre.
`continue`: Pasa a la vuelta siguiente del bucle, sin hacer lo que queda de esta.
`float()`: Lee un texto como un número con decimales. `float("3.5")` es `3.5`.
```

Lo importante es la palabra `ValueError`. Con `except:` a secas, también se callan tus propios fallos. Escribe `flota` en lugar de `float` y pruébalo de las dos maneras. Con el nombre del error, Python te avisa. Sin él, la lista sale vacía, y nadie sabe por qué.

### Cuándo escribir la tuya

Cuando los coeficientes no son decimales. NumPy lo pasa todo a decimales, y ahí se pierde lo exacto. La tuya solo pide que se puedan restar, multiplicar y dividir: sirve igual con fracciones, y con unos números raros de la etapa 10 que solo llegan hasta un tope y vuelven a empezar.

## Resolver

Cuatro problemas, de menos a más, y al final una función con un fallo, para romperla. No hacen falta para seguir.

### Las dos que quedan

x³ − 6x² + 11x − 6 vale 0 en tres puntos. Uno lo has encontrado probando: el 1. Escribe `las_que_quedan`, que recibe un polinomio de grado 3 y el punto que ya conoces, y devuelve los otros dos, del menor al mayor. Existen siempre, y el primer coeficiente es positivo.

Para un polinomio de grado 2 hay una fórmula, y ya está escrita abajo. Si los coeficientes son `a`, `b` y `c`, las soluciones son −b menos `lado` y −b más `lado`, las dos entre 2a.

```problema
clase: Usarlo
casos: las_que_quedan([1, -6, 11, -6], 1) = [2.0, 3.0]; las_que_quedan([1, -6, 11, -6], 3) = [1.0, 2.0]; las_que_quedan([1, 0, -7, 6], 2) = [-3.0, 1.0]; las_que_quedan([2, -12, 22, -12], 2) = [1.0, 3.0]; las_que_quedan([1, -4, 4, 0], 0) = [2.0, 2.0]
pista: Este código usa la fórmula de grado 2 con los tres primeros coeficientes, y sobra uno. ¿Cómo se baja un polinomio de grado 3 a grado 2?
pista: Dividiendo entre x menos el punto que conoces, que es `[1, -raiz]`. Los tres números del cociente son `a`, `b` y `c`.
```

```empieza
def las_que_quedan(p, raiz):
    a, b, c = p[:3]
    lado = (b * b - 4 * a * c) ** 0.5
    return [(-b - lado) / (2 * a), (-b + lado) / (2 * a)]
```

```resuelto
def las_que_quedan(p, raiz):
    cociente, resto = dividir(p, [1, -raiz])
    a, b, c = cociente
    lado = (b * b - 4 * a * c) ** 0.5
    return [(-b - lado) / (2 * a), (-b + lado) / (2 * a)]
```

Las soluciones de un polinomio son los trozos con los que está hecho, como los primos de un número. Cada una que encuentras lo hace más pequeño, y las demás salen más fácil.

### Probar una lista entera

Escribe `cuales_dividen`, que recibe un polinomio y una lista de divisores, y devuelve los que lo dividen sin que sobre nada. Algunos divisores están mal y empiezan por 0. Esos se saltan, y se sigue con los demás.

Aquí se usa `dividir_exacto`. Para preguntar si sobra 0 hace falta que las cuentas sean justas, y con decimales casi nunca lo son.

```problema
clase: Usarlo
casos: cuales_dividen([1, 5, 6], [[1, 2], [1, 1], [1, 3]]) = [[1, 2], [1, 3]]; cuales_dividen([1, 5, 6], [[0, 2], [1, 3]]) = [[1, 3]]; cuales_dividen([1, 0, -0.01], [[1, 0.1]]) = [[1, 0.1]]; cuales_dividen([1, 0, -4], [[1, 2], [0, 0], [1, -2]]) = [[1, 2], [1, -2]]; cuales_dividen([1, 1], []) = []; cuales_dividen([1, 1], [[0], [1, 2]]) = []
pista: Este código funciona hasta que llega un divisor malo, y ahí se para. ¿Qué error da?
pista: `ZeroDivisionError`. Pon la división dentro de un `try`, y en el `except`, `continue`, que pasa al siguiente de la lista.
```

```empieza
from algoritmos.variantes import dividir_exacto

def cuales_dividen(p, divisores):
    buenos = []
    for q in divisores:
        cociente, resto = dividir_exacto(p, q)
        if resto == [0] * len(resto):
            buenos.append(q)
    return buenos
```

```resuelto
from algoritmos.variantes import dividir_exacto

def cuales_dividen(p, divisores):
    buenos = []
    for q in divisores:
        try:
            cociente, resto = dividir_exacto(p, q)
        except ZeroDivisionError:
            continue
        if resto == [0] * len(resto):
            buenos.append(q)
    return buenos
```

También se podía preguntar antes `if q[0] == 0`. Aquí es fácil, porque solo hay una manera de que falle. Cuando hay muchas, sale mejor intentarlo.

### El reloj que empezó tarde

Lanzas una pelota hacia arriba. A los x segundos está a −5x² + 20x metros, que es `[-5, 20, 0]`. Pero tu reloj empezó a contar un segundo tarde. Con la hora de tu reloj, la fórmula es otra: `[-5, 10, 15]`.

Escribe `desde_otro_momento`, que recibe la fórmula y los segundos de retraso, y devuelve la nueva. Aquí el cociente casi no importa. Lo que buscas está en lo que sobra.

```problema
clase: Darle la vuelta
casos: desde_otro_momento([-5, 20, 0], 1) = [-5.0, 10.0, 15.0]; desde_otro_momento([1, 0, 0], 1) = [1.0, 2.0, 1.0]; desde_otro_momento([2, 3], 4) = [2.0, 11.0]; desde_otro_momento([7], 3) = [7]; desde_otro_momento([1, 0, 0, 0], -1) = [1.0, -3.0, 3.0, -1.0]
pista: El último número de la fórmula nueva es la altura cuando tu reloj marca 0, o sea, un segundo después de lanzarla. Es el resto de dividir entre x − 1. ¿Y el anterior?
pista: Sale igual, dividiendo el cociente otra vez. Repítelo mientras `len(p) > 0`, y ve poniendo cada resto **delante** de los que ya tienes.
```

```empieza
def desde_otro_momento(p, segundos):
    p, resto = dividir(p, [1, -segundos])
    return p + resto
```

```resuelto
def desde_otro_momento(p, segundos):
    nueva = []
    while len(p) > 0:
        p, resto = dividir(p, [1, -segundos])
        nueva = resto + nueva
    return nueva
```

Es como escribir un número en otra base: se divide una y otra vez, y los restos son las cifras. Aquí la base es x − 1.

### Las cifras que avisan

Un mensaje es una lista de ceros y unos. Para saber si llega bien se le añaden unas cifras de control. Se calculan así: detrás del mensaje se ponen tantos ceros como cifras tiene el divisor, menos uno. Se divide, y del resto solo se mira si cada número es par o impar.

En un mensaje largo los números crecen en cada vuelta, y llega un momento en que no caben justos en un decimal. Por eso aquí también se usa `dividir_exacto`.

Escribe `codigo_de_control`, que recibe el mensaje y el divisor, y devuelve esas cifras.

```problema
clase: Combinarlo
casos: codigo_de_control([1, 1, 0, 1], [1, 0, 1, 1]) = [0, 0, 1]; codigo_de_control([1, 0, 0, 1], [1, 0, 1, 1]) = [1, 1, 0]; codigo_de_control([1, 0, 1], [1, 1]) = [0]; codigo_de_control([1, 1, 1], [1, 1]) = [1]; codigo_de_control([0, 0, 0, 0], [1, 0, 1, 1]) = [0, 0, 0]; codigo_de_control([1, 0] * 100, [1, 0, 1, 1]) = [0, 1, 1]
pista: Este código solo divide. Le faltan dos cosas: los ceros de detrás, antes de dividir, y mirar si cada número es par o impar, después.
pista: Los ceros son `mensaje + [0] * (len(divisor) - 1)`. Y para lo otro, `int(c) % 2` da 0 si es par y 1 si es impar, también con negativos.
```

```empieza
from algoritmos.variantes import dividir_exacto

def codigo_de_control(mensaje, divisor):
    cociente, resto = dividir_exacto(mensaje, divisor)
    return resto
```

```resuelto
from algoritmos.variantes import dividir_exacto

def codigo_de_control(mensaje, divisor):
    ceros = [0] * (len(divisor) - 1)
    cociente, resto = dividir_exacto(mensaje + ceros, divisor)
    return [int(c) % 2 for c in resto]
```

Con el divisor `[1, 1]` sale una sola cifra: si hay un número par o impar de unos. Los archivos de verdad usan un divisor de 33 cifras, y el control tiene 32. Se llama CRC-32, y descubre cualquier error que cambie una sola cifra.

Los programas que lo calculan no dejan crecer los números. Miran si es par o impar después de cada resta, y así todos son 0 o 1. Con esas cuentas empieza la etapa 10.

### Dividir una sola vez

Quien escribió esta versión quiso ahorrar: al empezar divide los números de `p` entre el primero del divisor, y ya no vuelve a dividir. En los tres casos de abajo acierta.

```rompe
casos: dividir([1, 5, 6], [1, 2]) = ([1.0, 3.0], [0.0]); dividir([1, 0, -4], [1, -2]) = ([1.0, 2.0], [0.0]); dividir([2, 4, 6], [2]) = ([1.0, 2.0, 3.0], [])
rompe: [2, 10, 12], [2, 4]
vale: len(q) > 0 and q[0] != 0 | El divisor no puede empezar por 0.
pista: Cambia lo que se divide, y no toca el divisor. ¿Cuándo da igual?
pista: Cuando el divisor empieza por 1, o es un solo número. Prueba con uno de dos coeficientes que empiece por otro.
```

```rota
def dividir(p, q):
    resto = [c / q[0] for c in p]
    cociente = []
    for i in range(len(p) - len(q) + 1):
        factor = resto[i]
        cociente.append(factor)
        for j, c in enumerate(q):
            resto[i + j] -= factor * c
    return cociente, resto[len(cociente) :]
```

La idea era buena. Le falta hacer lo mismo con el divisor, para que también empiece por 1. Y al final, multiplicar el resto por lo que se dividió.

Casi todos los divisores que se le ocurren a uno empiezan por 1: x + 2, x − 3. Cuando un dato **siempre** vale 1 en tus pruebas, prueba con otro.
