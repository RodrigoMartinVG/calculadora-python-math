# Potencia iterada
funcion: autovalor_dominante
entradas: a = [[0, 4], [0.5, 1]], vueltas = 12
columnas: cuanto, v
resumen: Aplica una tabla una y otra vez, hasta que solo se nota lo que más crece.
aprendes: a saber cómo acabará algo que se repite, sin importar cómo empezó.
siguiente: Una tabla que se repite acaba enseñando su dirección. Un sonido también es algo que se repite, pero muchas veces a la vez y todas mezcladas. En la próxima se separan.

## A mano

Tienes pollos y gallinas. Cada año, cada gallina saca adelante 4 pollos. De los pollos del año pasado, la mitad llega a gallina; y las gallinas siguen ahí. Escrito como cuentas:

- Pollos = 4 × gallinas
- Gallinas = la mitad de los pollos + las gallinas

Empiezas con 20 pollos y ninguna gallina:

| Año | 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7 |
|---|---|---|---|---|---|---|---|---|
| Pollos | 20 | 0 | 40 | 40 | 120 | 200 | 440 | 840 |
| Gallinas | 0 | 10 | 10 | 30 | 50 | 110 | 210 | 430 |

Los primeros años no hay quien lo entienda: un año no hay pollos, otro hay igual que el anterior. Pero mira los últimos. Hay **casi el doble** de pollos que de gallinas, y cada año hay casi **el doble de todo**.

Empieza ahora de otra manera:

```dibujo
gallinero
```

Da igual cómo empieces. Al cabo de unos años, dos pollos por gallina, y todo se dobla. Eso no lo has puesto tú: lo lleva dentro la tabla.

**Ahora tú.** Empieza con 20 pollos y 10 gallinas. ¿Cuántos hay al año siguiente? ¿Y al otro? ¿Qué tienen de especial esos números?

```respuesta
Al año siguiente, **40 y 20**. Al otro, **80 y 40**. Empieza ya con dos pollos por gallina, así que no hay que esperar: **la tabla solo los dobla**, sin cambiar el reparto. Son los números hacia los que iban todos los demás.
```

```datos
4 * 430 == 2 * 860 = True
[producto_escalar(f, [840, 430]) for f in [[0, 4], [0.5, 1]]] == [1720, 850] = True
[producto_escalar(f, [20, 10]) for f in [[0, 4], [0.5, 1]]] == [40, 20] = True
[producto_escalar(f, [40, 20]) for f in [[0, 4], [0.5, 1]]] == [80, 40] = True
```

## Predecir

El gallinero es una tabla: `[[0, 4], [0.5, 1]]`, una fila por cuenta. La función la aplica `vueltas` veces a una flecha cualquiera. En cada una la encoge, para que mida 1: solo le interesa **hacia dónde apunta** y **cuánto se estira**.

```partes
2: Una flecha cualquiera
4: La tabla, aplicada una vez
5-6: Cuánto mide, y vuelta a dejarla en 1
7: Cuánto se ha estirado la última vez, y hacia dónde apunta
```

```predecir
pregunta: La tabla es `[[3, 0], [0, 1]]`: el primer número se multiplica por 3 y el segundo se queda igual. Después de muchas vueltas, ¿cuánto se estira la flecha cada vez?
respuesta: 3
comprobar: da round(autovalor_dominante([[3, 0], [0, 1]], 50)[0])
si 1: Eso es lo que le pasa al segundo número. Cada vez se nota menos.
si 4: Cada número va por su lado: no se suman.
pista: Empieza con [1, 1]. Sin encoger: [3, 1], [9, 1], [27, 1]… ¿Hacia dónde apunta eso?
explicacion: Al cabo de diez vueltas el primero es 59 049 veces el segundo. La flecha está casi tumbada, y ahí la tabla solo multiplica por 3.
```

```predecir
pregunta: La tabla es `[[1, 2], [2, 1]]`. La flecha empieza en [1, 1], que al multiplicar da [3, 3]. ¿Cuánto se estira en la **segunda** vuelta?
respuesta: 3
comprobar: da round(autovalor_dominante([[1, 2], [2, 1]], 2)[0])
si 9: Nueve veces serían las dos vueltas seguidas. Entre una y otra, se encoge.
si 4: Eso es lo que mide después de la primera, más o menos: todavía no medía 1 al empezar.
pista: Después de encoger, los dos números siguen siendo iguales.
explicacion: Apunta ya hacia donde la tabla solo estira, y se queda ahí. Cada vuelta es exactamente por 3.
```

```repaso
pregunta: La tabla es {a}. Después de {vueltas} vueltas, ¿cuánto se estira la flecha cada vez?
comprobar: da round(autovalor_dominante({a}, {vueltas})[0])
con: [[2, 0], [0, 1]], 50; [[1, 0], [0, 5]], 50; [[2, 2], [2, 2]], 50; [[6, 1], [0, 2]], 60; [[4, 1], [2, 3]], 50; [[7, 0], [0, 2]], 50; [[3, 3], [3, 3]], 50
pista: Busca una flecha que, al aplicarle la tabla, salga apuntando al mismo sitio.
explicacion: Casi todas las flechas giran hacia una. Lo que se estira esa es lo que acabas viendo.
```

## Ejecutar

Además de la flecha de la función, en azul, hay otras 32 repartidas en círculo, y a todas se les hace lo mismo. Fíjate en hacia dónde van. Después, prueba con las otras tablas: con una de ellas no hay manera.

```frases
2: Se empieza con una flecha cualquiera: todo unos.
3 si veces[3] == 1: Se va a aplicar la tabla {vueltas} veces.
3 si veces[3] > vueltas: Ya van las {vueltas}.
3: Apunta a {[round(x, 4) for x in v]}. Otra vez.
4: Cada fila de la tabla por la flecha: la tabla, aplicada una vez.
5: Ahora es {[round(x, 4) for x in v]}. ¿Cuánto mide?
6: Mide {round(cuanto, 4)}. Se divide entre eso, para que vuelva a medir 1.
7: La última vez se ha estirado {round(cuanto, 4)}. Y apunta a {[round(x, 4) for x in v]}.
fin: Devuelve {valor}. Cada vuelta lo multiplica todo por {round(valor[0], 3)}, y las partes quedan como {[round(x, 3) for x in valor[1]]}.
```

```pregunta
3 si veces[3] == 1 and a == [[0, 4], [0.5, 1]]: Las flechas salen hacia todas partes. ¿Cuántos pollos por gallina habrá al final?
opciones: {[1, 2, 4]}
respuesta: {2}
comprobar: {round(fin["v"][0] / fin["v"][1])}
acierto: Dos, se salga por donde se salga. Míralas girar.
fallo: {"Con tantos como gallinas, cada gallina cría 4, y al año siguiente ya no son iguales." if dicha == 1 else "Cuatro cría cada una, pero la mitad se hace gallina."} Solo con 2 por gallina las partes se quedan como están.
```

## Entender

**Por qué todas acaban apuntando al mismo sitio.** Hay unas pocas flechas que la tabla no gira: solo las estira. En el gallinero son dos. Una es «2 pollos por gallina», y se multiplica por 2. La otra se multiplica por −1: va y viene, sin crecer. Cualquier otra flecha es una mezcla de las dos. Después de diez años, la primera parte es 1024 veces más grande, y la segunda sigue como estaba. De la segunda ya no queda ni rastro.

**Por eso daba tumbos al principio.** Era la parte del −1: un año a favor y otro en contra. Cada año pesa la mitad que el anterior.

**Cómo se llaman.** La flecha que no gira es un **autovector**, y lo que se estira, un **autovalor**. Esta función encuentra el mayor de los autovalores. «Auto» quiere decir «propio»: lo lleva la tabla.

**Ya te has cruzado con uno.** En Fibonacci, cada número es la suma de los dos de antes. Escrito como tabla es `[[1, 1], [1, 0]]`, y su autovalor es 1,618: lo que crece cada vez la lista. Pruébalo en «Ejecutar».

**De dónde sale.** En los años 40, Patrick Leslie empezó a escribir así las poblaciones de animales, por edades. Hoy se hace con las especies en peligro. Si el número sale mayor que 1, se salvan. Si sale menor, desaparecen, aunque este año haya muchos.

```lineas
1: Recibe una tabla cuadrada y cuántas veces aplicarla.
2: Una flecha con todo unos. Casi cualquiera vale.
3: Las veces que se haya pedido. No se usa cuál es, y por eso se llama `_`.
4: La tabla por la flecha: un producto escalar por fila.
5: Lo que mide ahora. Salvo en la primera vuelta, antes medía 1, así que es también lo que se ha estirado.
6: La encoge. Si no, los números crecerían sin parar.
7: Lo que se estiró la última vez, y la flecha.
```

```datos
2**10 = 1024
3**10 = 59049
round(autovalor_dominante([[1, 1], [1, 0]], 40)[0], 3) == 1.618 = True
```

## Cambiar

¿Cuántas vueltas hacen falta? Depende de la tabla. Cambia `vueltas_hasta_parar` para que no haya que decírselo: que siga hasta que la flecha **casi no se mueva**, es decir, hasta que ninguno de sus números cambie ni una millonésima. Devuelve cuántas vueltas ha dado. Si en mil no se ha parado, `None`.

```cambiar
funcion: vueltas_hasta_parar
pista: Guarda la flecha antes de tocarla, para compararla después.
pista: La millonésima se escribe `1e-6`. Lo que más cambia es `max(abs(x - y) for x, y in zip(v, antes))`. Si es menos que eso, ya está: devuelve la vuelta.
casos: vueltas_hasta_parar([[0, 4], [0.5, 1]]) = 20; vueltas_hasta_parar([[3, 0], [0, 1]]) = 14; vueltas_hasta_parar([[2, 2], [2, 2]]) = 2; vueltas_hasta_parar([[10, 0], [0, 9]]) = 111; vueltas_hasta_parar([[100, 1], [1, 1]]) = 4; vueltas_hasta_parar([[0, -1], [1, 0]]) = None
```

```inicio
def vueltas_hasta_parar(a):
    v = [1.0] * len(a)
    for vuelta in range(1, 1001):
        v = [producto_escalar(fila, v) for fila in a]
        cuanto = producto_escalar(v, v) ** 0.5
        v = [x / cuanto for x in v]
    return vuelta
```

```solucion
def vueltas_hasta_parar(a):
    v = [1.0] * len(a)
    for vuelta in range(1, 1001):
        antes = v
        v = [producto_escalar(fila, v) for fila in a]
        cuanto = producto_escalar(v, v) ** 0.5
        v = [x / cuanto for x in v]
        if max(abs(x - y) for x, y in zip(v, antes, strict=True)) < 1e-6:
            return vuelta
    return None
```

Mira los casos cuarto y quinto. Cuando una cosa crece 100 y la otra 1, en 4 vueltas está. Cuando crecen 10 y 9, hacen falta 111: se parecen tanto que tarda en saberse cuál gana.

## Llevar al límite

```limite
autovalor_dominante([[0, 4], [0.5, 1]], 60) = (2.0, [0.894427190999916, 0.447213595499958]) | Correcto. Con suficientes vueltas, sale 2 justo.
autovalor_dominante([[0, 0], [0, 0]], 5) = ZeroDivisionError | Correcto. La flecha se queda en nada, y no apunta a ninguna parte.
autovalor_dominante([[-2, 0], [0, 1]], 50) = (2.0, [1.0, 8.881784197001252e-16]) | Falla. Es −2: en cada vuelta la flecha se da la vuelta. Un largo nunca es negativo, y ahí se pierde el signo.
autovalor_dominante([[2, -1], [-1, 2]], 50) = (1.0, [0.7071067811865476, 0.7071067811865476]) | Falla. El mayor es 3. Pero [1, 1] es justo la otra flecha que no gira, y se queda en ella para siempre.
autovalor_dominante([[0, -1], [1, 0]], 50) = (1.0, [-0.7071067811865476, -0.7071067811865476]) | Falla. Esta tabla gira un cuarto de vuelta. Ninguna flecha se queda quieta, así que no hay respuesta. Y contesta igual.
```

```arreglo
caso: autovalor_dominante([[-2, 0], [0, 1]], 50)
pista: Si multiplica por un número negativo, ¿hacia dónde apunta la flecha, comparada con la de antes?
idea: Al revés. Y eso se sabe con un producto escalar: si la flecha nueva y la anterior dan un número negativo, se ha dado la vuelta.
prueba: autovalor_con_signo([[-2, 0], [0, 1]], 50) = (-2.0, [1.0, 8.881784197001252e-16]); round(autovalor_con_signo([[0, 4], [0.5, 1]], 60)[0], 6) = 2.0
cuesta: Guardar la flecha de antes. Casi nada.
```

```arreglado
autovalor_con_signo
```

```arreglo
caso: autovalor_dominante([[2, -1], [-1, 2]], 50)
pista: El problema no es la tabla, es por dónde se empieza. ¿Y si se pudiera elegir?
idea: Recibir la flecha del principio. Basta con que no sea justo la mala, así que se suele empezar por una al azar: acertar en ella sería una casualidad enorme.
prueba: [round(x, 6) for x in autovalor_desde([[2, -1], [-1, 2]], 50, [1, 0])[1]] = [0.707107, -0.707107]; round(autovalor_desde([[2, -1], [-1, 2]], 50, [1, 0])[0], 6) = 3.0
cuesta: Un dato más que pedir. Con una flecha al azar, la respuesta puede cambiar de signo de una vez a otra.
```

```arreglado
autovalor_desde
```

```arreglo
caso: autovalor_dominante([[0, -1], [1, 0]], 50)
pista: ¿Cómo se distingue una respuesta de una flecha que pasaba por ahí?
idea: La respuesta se está quieta. En cada vuelta se compara con la anterior, y en cuanto no cambia, se devuelve. Si se acaban las vueltas y sigue moviéndose, `None`.
prueba: autovalor_si_para([[0, -1], [1, 0]], 50) = None; round(autovalor_si_para([[0, 4], [0.5, 1]], 60)[0], 6) = 2.0
cuesta: Quien la usa tiene que mirar si ha salido `None`. A veces solo faltaban vueltas, o el autovalor es negativo y la flecha no para de darse la vuelta. Y de la flecha mala del otro fallo no protege: esa se está quieta.
```

```arreglado
autovalor_si_para
```

**Ya sabes** cómo acaba algo que se repite: lo decide la tabla, y casi nunca el principio. Y que un programa que siempre contesta no siempre tiene una respuesta.

**Hoy** se calcula así qué páginas son las más importantes de una red. Google empezó ordenando la web de esta manera, en 1998: una tabla con una fila por página, aplicada una y otra vez.

## Variantes

Las dos llegan a la misma flecha. A una le falta el cuidado de encoger. La otra da muchísimas vueltas en muy pocos pasos.

### Sin encoger

Lo que hiciste en «A mano»: multiplicar y multiplicar, y mirar al final.

```variante
funcion: autovalor_sin_encoger
tipo: Punto de partida
mide: veces que encoge = 6; veces que encoge = 7
datos: [[0, 4], [0.5, 1]], 5; [[0, 4], [0.5, 1]], 20; [[3, 0], [0, 1]], 50
iguales: vueltas > 1 and len(a) == len(a[0]) == escalonar(a)[1]
compara: abs(una[0] - otra[0]) < 1e-6 * una[0] and all(abs(x - y) < 1e-6 for x, y in zip(una[1], otra[1]))
```

```predecir
pregunta: El gallinero se dobla cada año. Sin encoger, ¿después de cuántas vueltas, más o menos, los números son mil veces más grandes?
respuesta: 10
comprobar: da next(n for n in range(1, 99) if 2**n > 1000) + 0 * round(autovalor_sin_encoger([[2]], 1)[0])
si 500: Eso sería si sumara 2 cada vez. Multiplica.
si 1000: No suma uno cada vez: se dobla.
pista: 2, 4, 8, 16…
explicacion: 2 elevado a 10 es 1024. Cada diez años, tres cifras más.
```

Con pocas vueltas da lo mismo, y encoge una sola vez. Con 2000, los números tienen 603 cifras, no caben en un decimal y devuelve `nan`: «esto no es un número». Encoger no cambia hacia dónde apunta la flecha, y evita todo eso.

```datos
math.isnan(autovalor_sin_encoger([[0, 4], [0.5, 1]], 2000)[0]) = True
len(str(2**2000)) = 603
```

### A saltos de gigante

Aplicar la tabla dos veces es aplicar una sola vez la tabla multiplicada por sí misma. Y esa, por sí misma, son cuatro. Es la potencia rápida de la primera etapa, con tablas.

```variante
funcion: autovalor_doblando
llama: autovalor_doblando(a, 6)
tipo: Otra idea
mide: multiplicaciones por la tabla = 4; multiplicaciones por la tabla = 4
datos: [[0, 4], [0.5, 1]], 64; [[3, 0], [0, 1]], 64; [[2, 2], [2, 2]], 64
iguales: vueltas > 20 and len(a) == len(a[0]) == escalonar(a)[1] and all(abs(x - y) < 1e-8 for n in (63, 64) for x, y in zip(autovalor_dominante(a, vueltas)[1], autovalor_dominante(a, n)[1]))
compara: abs(una[0] - otra[0]) < 1e-6 * una[0] and all(abs(x - y) < 1e-6 for x, y in zip(una[1], otra[1]))
```

```predecir
pregunta: Con `veces` igual a 6, ¿a cuántas vueltas de las normales equivale?
respuesta: 64
comprobar: da [round(v[0] / v[1]) - 1 for v in [autovalor_doblando([[1, 1], [0, 1]], 6)[1]]][0]
si 12: No se suman: cada vez se dobla lo que ya había.
si 36: Empieza en 1 y se dobla seis veces.
pista: 1, 2, 4, 8…
explicacion: 2 elevado a 6. Con veinte veces, más de un millón de vueltas.
```

En 6 multiplicaciones hace lo que la oficial en 64. Pero no son iguales: multiplicar dos tablas de 100 por 100 cuesta cien veces más que multiplicar una tabla por una flecha. Compensa con tablas pequeñas, o cuando dos autovalores se parecen tanto que harían falta miles de vueltas.

### Cuál usar

| Si… | Usa |
|---|---|
| Todos los números son mayores que 0 | `autovalor_dominante` |
| El autovalor puede ser negativo | `autovalor_con_signo`, un arreglo de «Llevar al límite» |
| La tabla tiene negativos, o la flecha de unos puede ser la mala | `autovalor_desde`, con una al azar |
| No sabes si hay respuesta | `autovalor_si_para` |
| La tabla es pequeña, y va muy despacio | `autovalor_doblando` |
| Nunca | `autovalor_sin_encoger` |
| Es para un programa de verdad | `np.linalg.eig`. Es lo que sigue, «En la práctica» |

Con ceros, como en el gallinero, casi siempre sirve la primera. Pero si las gallinas murieran después de criar, un año habría solo pollos y al otro solo gallinas, y no se calmaría nunca. `autovalor_si_para` lo dice.

```datos
(autovalor_si_para([[0, 4], [1, 0]], 200) is None) = True
```

## En la práctica

### Lo que se usa

`np.linalg.eig` da **todos** los autovalores de una vez, con sus flechas en columnas:

```python
import numpy as np

numeros, flechas = np.linalg.eig([[0, 4], [0.5, 1]])
print(numeros.real.round(2))
print(flechas.real.round(2))
```

```salida
[-1.  2.]
[[-0.97 -0.89]
 [ 0.24 -0.45]]
```

```python-nuevo
`np.linalg.eig()`: Los autovalores de una tabla cuadrada y sus flechas, una por columna. Vienen sin ningún orden.
`.real`: La parte normal de un número complejo. Algunas tablas, como las que giran, solo tienen autovalores complejos.
```

Ahí están los dos de «Entender»: el 2, con 0,89 y 0,45, que son dos pollos por gallina; y el −1. Que la flecha salga con los dos números negativos da igual: es la misma dirección.

### Qué hace distinto

Parte la tabla en direcciones, como en la segunda ficha, y vuelve a multiplicar los dos trozos **al revés**. Sale otra tabla con los mismos autovalores. Lo repite, y poco a poco aparecen todos en la diagonal. También es dar vueltas hasta que no se mueva.

Con tablas enormes, todos son demasiados. Para quedarse solo con los mayores, `scipy.sparse.linalg.eigs` vuelve a la idea de esta ficha: aplicar la tabla a una flecha, una y otra vez.

### Cuánto se gana

Aquí la comparación es con la misma función, escrita con `@`:

```ventaja
pregunta: La misma cuenta, con `@` y una tabla de 300 por 300, ¿cuánto más rápida será?
una: round(autovalor_dominante(a, 20)[0], 6)
otra: round(con_numpy(a, 20), 6)
margen: 0.0001
crece: de lado
con: 3, 10, 30, 100
hasta: 300
importa: import random
importa: import numpy as np
importa: def con_numpy(a, vueltas):
importa:     a, v = np.array(a), np.ones(len(a))
importa:     for _ in range(vueltas):
importa:         v = a @ v
importa:         cuanto = float((v @ v) ** 0.5)
importa:         v = v / cuanto
importa:     return cuanto
prepara: random.seed(1)
prepara: a = [[random.random() for _ in range(n)] for _ in range(n)]
da: 10 a 500
al crecer: se dispara
explicacion: Cada vuelta mira todos los números de la tabla, y en eso NumPy es donde más gana.
```

### Qué límites quita

```destinos
autovalor_dominante([[-2, 0], [0, 1]], 50) = (2.0, [1.0, 8.881784197001252e-16]) → np.linalg.eig([[-2, 0], [0, 1]])[0].real.tolist() = [-2.0, 1.0] | Desaparece | Cada uno, con su signo.
autovalor_dominante([[2, -1], [-1, 2]], 50) = (1.0, [0.7071067811865476, 0.7071067811865476]) → np.linalg.eig([[2, -1], [-1, 2]])[0].real.round(6).tolist() = [3.0, 1.0] | Desaparece | No empieza por ninguna flecha: los saca todos.
autovalor_dominante([[0, -1], [1, 0]], 50) = (1.0, [-0.7071067811865476, -0.7071067811865476]) → np.linalg.eig([[0, -1], [1, 0]])[0].real.tolist() = [0.0, 0.0] | Desaparece | Los da, y son complejos: `1j` y `-1j`. Sin parte normal, no hay ninguna flecha que solo se estire.
```

### Una costumbre: enseñar cómo va, mientras va

Un programa que da vueltas y calla no se sabe si va bien, si está atascado o si da tumbos. Por eso los de verdad escriben, cada cierto tiempo, **cuánto ha cambiado** la respuesta:

```python
def con_noticias(a, vueltas, cada):
    v = [1.0] * len(a)
    for vuelta in range(1, vueltas + 1):
        antes = v
        v = [producto_escalar(fila, v) for fila in a]
        cuanto = producto_escalar(v, v) ** 0.5
        v = [x / cuanto for x in v]
        if vuelta % cada == 0:
            cambia = max(abs(x - y) for x, y in zip(v, antes))
            print(f"  vuelta {vuelta}: cambia {cambia:.0e}")


for tabla in [[[0, 4], [0.5, 1]], [[10, 0], [0, 9]], [[0, -1], [1, 0]]]:
    print(tabla)
    con_noticias(tabla, 40, 10)
```

```salida
[[0, 4], [0.5, 1]]
  vuelta 10: cambia 6e-04
  vuelta 20: cambia 6e-07
  vuelta 30: cambia 6e-10
  vuelta 40: cambia 6e-13
[[10, 0], [0, 9]]
  vuelta 10: cambia 3e-02
  vuelta 20: cambia 1e-02
  vuelta 30: cambia 5e-03
  vuelta 40: cambia 2e-03
[[0, -1], [1, 0]]
  vuelta 10: cambia 1e+00
  vuelta 20: cambia 1e+00
  vuelta 30: cambia 1e+00
  vuelta 40: cambia 1e+00
```

La primera gana tres cifras cada diez vueltas. La segunda va en la buena dirección, pero despacio: necesita muchas más. La tercera no va a ninguna parte, y se ve en dos líneas. Cuando entrenas una red neuronal, esos números que van saliendo en pantalla son esto.

### Cuándo escribir la tuya

Cuando la tabla es tan grande que no existe. En la web, guardar una tabla con una fila y una columna por página es imposible, pero aplicarla a una lista es fácil: basta con recorrer los enlaces.

## Resolver

Cuatro problemas, de menos a más, y al final una función con un fallo, para romperla. No hacen falta para seguir.

### Qué parte son pollos

Escribe `parte_de_pollos`, que recibe la tabla de un gallinero, con los pollos en la primera fila, y devuelve **qué parte del total serán pollos** cuando haya pasado mucho tiempo.

```problema
clase: Usarlo
casos: round(parte_de_pollos([[0, 4], [0.5, 1]]), 3) = 0.667; round(parte_de_pollos([[1, 1], [1, 0]]), 3) = 0.618; round(parte_de_pollos([[3, 0], [1, 1]]), 3) = 0.667; round(parte_de_pollos([[0.5, 6], [0.1, 0.9]]), 3) = 0.857
pista: Este código mira lo que pasa el primer año, empezando con uno de cada. Hay que mirar muchos años después.
pista: La flecha que devuelve `autovalor_dominante` mide 1, pero sus números no suman 1. Divide el primero entre la suma de todos.
```

```empieza
def parte_de_pollos(a):
    v = [sum(fila) for fila in a]
    return v[0] / sum(v)
```

```resuelto
def parte_de_pollos(a):
    _, v = autovalor_dominante(a, 100)
    return v[0] / sum(v)
```

Con esto, mirando solo cuántas crías hay entre los animales de una isla, se puede saber si la población lleva mucho tiempo a su aire o si algo la cambió hace poco: no estarán en la proporción que toca.

### Cuántos vender cada año

El gallinero se dobla cada año y ya no cabe. Escribe `para_que_no_crezca`, que devuelve **qué parte** hay que vender cada año, de todo por igual, para que siempre haya los mismos. Si sin vender ya va a menos, 0. Parte de las gallinas sigue viva al año siguiente.

```problema
clase: Darle la vuelta
casos: round(para_que_no_crezca([[0, 4], [0.5, 1]]), 3) = 0.5; round(para_que_no_crezca([[0, 2], [0.5, 0.5]]), 3) = 0.219; round(para_que_no_crezca([[0, 1], [0.5, 0.9]]), 3) = 0.224; round(para_que_no_crezca([[0, 1], [0.3, 0.5]]), 3) = 0; round(para_que_no_crezca([[3, 0], [1, 1]]), 3) = 0.667
pista: Este código mira cuánto crece el primer año. A la larga crece otra cosa. ¿Qué número lo dice?
pista: Si se multiplica por 2, hay que dejar la mitad: 1 entre 2. Lo que se vende es el resto. Y si se multiplica por menos de 1, no se vende nada.
```

```empieza
def para_que_no_crezca(a):
    crece = sum(sum(fila) for fila in a) / len(a)
    return max(0, 1 - 1 / crece)
```

```resuelto
def para_que_no_crezca(a):
    crece, _ = autovalor_dominante(a, 200)
    return max(0, 1 - 1 / crece)
```

En el segundo, cada hembra tiene dos crías y solo la mitad llega a adulta, y aun así se puede sacar un 22 por ciento cada año. Así se ponen los límites de pesca: cuánto se puede sacar sin que el año que viene haya menos. Con un margen, porque la tabla también se ha medido.

### El que menos estira

De las flechas que la tabla no gira, `autovalor_dominante` encuentra la que más se estira. Escribe `el_menor`, que devuelve cuánto se estira la que **menos** de esas. Sin signo.

```problema
clase: Darle la vuelta
casos: round(el_menor([[3, 0], [0, 1]]), 6) = 1.0; round(el_menor([[4, 1], [2, 3]]), 6) = 2.0; round(el_menor([[0, 4], [0.5, 1]]), 6) = 1.0; round(el_menor([[5, 2], [2, 2]]), 6) = 1.0; round(el_menor([[6, 1], [0, 4]]), 6) = 4.0
pista: Este código devuelve el mayor. Si una tabla estira una flecha 4 veces, ¿cuánto la estira la tabla que lo deshace?
pista: La que lo deshace es `inversa(a)`, de la etapa 9. Lo que la otra estira 4, esta lo estira 1 entre 4. La que menos se estiraba es ahora la que más.
```

```empieza
def el_menor(a):
    return autovalor_dominante(a, 100)[0]
```

```resuelto
def el_menor(a):
    return 1 / autovalor_dominante(inversa(a), 100)[0]
```

En un puente o en un edificio, el menor es el que da miedo: dice cuál es la vibración más lenta, la que puede provocar el viento o mucha gente andando a la vez. Con `[[2, 1], [1, 2]]` saldría 3, y es 1: la flecha de unos vuelve a ser justo la mala. Es el segundo fallo de «Llevar al límite».

```datos
round(1 / autovalor_dominante(inversa([[2, 1], [1, 2]]), 100)[0], 6) == 3 = True
```

### La página más importante

Una página es importante si la enlazan páginas importantes. Parece una trampa: para saber una hay que saber las demás. Escribe `importancia`, que recibe una lista con los enlaces de cada página, por su número, y devuelve qué parte de la importancia tiene cada una. De todas las páginas sale algún enlace.

Cada página reparte 85 de cada 100 puntos suyos a partes iguales entre las que enlaza. Los otros 15 los reparte entre todas.

```problema
clase: Combinarlo
casos: [round(x, 3) for x in importancia([[1, 2], [2], [0]])] = [0.388, 0.215, 0.397]; [round(x, 3) for x in importancia([[1], [0]])] = [0.5, 0.5]; [round(x, 3) for x in importancia([[1, 2, 3], [0], [0], [0]])] = [0.48, 0.173, 0.173, 0.173]; [round(x, 3) for x in importancia([[1], [2], [0, 1]])] = [0.215, 0.397, 0.388]
pista: Este código cuenta enlaces, y da igual de quién vengan. Haz la tabla: la columna `de` dice cómo reparte lo suyo la página `de`.
pista: Empieza con `0.15 / n` en todas partes. Por cada enlace de `de` a `a`, suma `0.85 / len(enlaces[de])` en la fila `a`, columna `de`. Después, la flecha, dividida entre su suma.
```

```empieza
def importancia(enlaces):
    llegan = [0] * len(enlaces)
    for suyos in enlaces:
        for a in suyos:
            llegan[a] += 1
    return [x / sum(llegan) for x in llegan]
```

```resuelto
def importancia(enlaces):
    n = len(enlaces)
    tabla = [[0.15 / n] * n for _ in range(n)]
    for de, suyos in enumerate(enlaces):
        for a in suyos:
            tabla[a][de] += 0.85 / len(suyos)
    _, v = autovalor_dominante(tabla, 100)
    return [x / sum(v) for x in v]
```

Es la tercera vez que sale esta respuesta. En la etapa 9 era un sistema de ecuaciones, y en la 14, alguien haciendo clic al azar durante miles de pasos. Aquí es la flecha que no gira, y esta es la manera que aguanta una red enorme. En el primer caso, a la página 0 solo la enlaza una, pero es la más importante, y le da todo lo suyo.

### Mide uno, más o menos

Quien la escribió sabía que había que encoger la flecha en cada vuelta. La ha probado con tres tablas.

```rompe
casos: autovalor_dominante([[3]], 5) = (3.0, [1.0]); autovalor_dominante([[2, 0], [0, 0]], 4) = (2.0, [1.0, 0.0]); autovalor_dominante([[0, 0], [0, 7]], 4) = (7.0, [0.0, 1.0])
rompe: [[1, 2], [2, 1]], 5
vale: vueltas > 0 and all(len(fila) == len(a) for fila in a) | La tabla tiene que ser cuadrada, y hay que dar alguna vuelta.
pista: ¿Cuántos números distintos de 0 tienen las flechas de los tres casos?
pista: Uno solo. Con uno, el largo y la suma son lo mismo. Prueba una tabla en la que la flecha tenga dos.
```

```rota
def autovalor_dominante(a, vueltas):
    v = [1.0] * len(a)
    for _ in range(vueltas):
        v = [producto_escalar(fila, v) for fila in a]
        cuanto = sum(v)
        v = [x / cuanto for x in v]
    return cuanto, v
```

Divide entre la suma, y no entre el largo. La flecha apunta bien y el autovalor también sale, pero no mide 1. Con una población hasta es mejor, porque da las partes. El problema llega con una flecha como [1, −1]: mide 1,41 y suma 0. Dos maneras de hacer «lo mismo» pueden serlo casi siempre, y el «casi» hay que buscarlo.

```datos
round(2**0.5, 2) = 1.41
```
