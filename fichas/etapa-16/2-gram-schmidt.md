# Gram-Schmidt
funcion: ortogonalizar
entradas: vectores = [[8, 6], [0, 5]]
columnas: v, largo
resumen: Cambia unas flechas cualesquiera por otras que miden 1 y están todas a 90 grados.
aprendes: a partir cualquier cosa en lo que va en una dirección y lo que no tiene nada que ver con ella.
siguiente: Ya sabes medir la sombra de una flecha y lo que queda de lado. En la próxima, la flecha son tus medidas, llenas de pequeños fallos. La sombra es lo más cerca de todas a la vez que se puede llegar.

## A mano

Vas en bici por una carretera recta: por cada 8 metros hacia el este, avanza 6 hacia el norte. Sopla viento del sur, con fuerza 5, todo hacia el norte. ¿Cuánto te empuja? ¿Y cuánto te tira de lado?

La carretera es la flecha (8, 6), y el viento, la (0, 5).

1. **Solo la dirección.** La flecha de la carretera mide √(8² + 6²) = 10. Se divide entre 10 y queda (0,8, 0,6): va hacia el mismo sitio, y mide 1.
2. **Lo que empuja.** Se multiplican las dos, número a número, y se suma: 0 × 0,8 + 5 × 0,6 = **3**. Es el producto escalar de la etapa 3: la sombra del viento sobre la carretera.
3. **Lo que queda.** Al viento se le quita su sombra, que son 3 pasos en la dirección de la carretera: (0, 5) − 3 × (0,8, 0,6) = (−2,4, 3,2). Mide **4**.

El viento de 5 son dos vientos a la vez: uno de 3 que te empuja y uno de 4 que te tira de lado. Y el segundo no te ayuda ni te frena. Se comprueba con otro producto escalar: −2,4 × 0,8 + 3,2 × 0,6 = 0.

**Ahora tú.** La carretera va 3 hacia el este y 4 hacia el norte. El viento, 10 hacia el este. ¿Cuánto empuja, y cuánto tira de lado?

```respuesta
La flecha (3, 4) mide 5: su dirección es (0,6, 0,8). Empuja 10 × 0,6 = **6**. Queda (10, 0) − 6 × (0,6, 0,8) = (6,4, −4,8), que mide **8**. Tira de lado más de lo que ayuda.
```

```datos
producto_escalar([0, 5], [0.8, 0.6]) == 3 = True
[round(x, 9) for x in ortogonalizar([[8, 6], [0, 5]])[1]] == [-0.6, 0.8] = True
round(producto_escalar([-2.4, 3.2], [0.8, 0.6]), 9) == 0 = True
round(producto_escalar([10, 0], ortogonalizar([[3, 4], [10, 0]])[0]), 9) == 6 = True
round(producto_escalar([10, 0], ortogonalizar([[3, 4], [10, 0]])[1]), 9) == 8 = True
```

## Predecir

Hace lo mismo con todas las flechas que le des. La primera marca una dirección. A cada una de las demás le quita su sombra sobre las que ya están, y lo que queda es una dirección nueva.

```partes
2: Todavía no hay ninguna dirección
3-6: A cada flecha se le quitan sus sombras
7-9: Lo que queda, con largo 1. Si no queda nada, no se guarda
10: Las direcciones
```

```predecir
pregunta: Se le dan tres flechas: (1, 2), (2, 4) y (0, 1). ¿Cuántas devuelve?
respuesta: 2
comprobar: da len(ortogonalizar([[1, 2], [2, 4], [0, 1]]))
si 3: Fíjate en la segunda: es la primera, el doble de larga.
si 1: La tercera va hacia otro sitio. De esa sí queda algo.
pista: ¿Hay alguna que vaya en la misma dirección que otra?
explicacion: La segunda es toda sombra. Al quitársela no queda nada, y no se guarda.
```

```predecir
pregunta: Con 6 flechas que van cada una hacia su sitio, ¿cuántas sombras se miden?
respuesta: 15
comprobar: veces 5 ortogonalizar([[1 if i == j else 0 for j in range(6)] for i in range(6)])
si 36: Ninguna se mide consigo misma, ni con las que vienen después.
si 30: Cada pareja se mide una vez: la de después, sobre la de antes.
si 21: Casi: la primera no tiene ninguna delante.
pista: La segunda mide una. La tercera, dos. ¿Y la sexta?
explicacion: 0 + 1 + 2 + 3 + 4 + 5. Otra vez una pareja de cada, como en la ficha anterior.
```

```repaso
pregunta: En {vectores}, la primera es la carretera y la segunda, el viento. ¿Cuánto empuja?
comprobar: da round(producto_escalar({vectores}[1], ortogonalizar({vectores})[0]))
con: [[4, 3], [0, 10]]; [[4, 3], [10, 0]]; [[3, 4], [5, 5]]; [[6, 8], [0, 5]]; [[5, 12], [13, 0]]; [[4, 3], [2, 9]]; [[8, 6], [3, 11]]
pista: Primero, la carretera con largo 1. Después, se multiplican y se suma.
explicacion: El largo de la carretera no cuenta: solo hacia dónde va. Por eso se divide antes entre lo que mide.
```

## Ejecutar

La flecha 0 es la carretera, y la 1, el viento. En azul, las direcciones que se van guardando. Al terminar, arrastra la punta del viento: busca uno que no empuje nada. Y añade una tercera flecha, a ver qué le pasa.

```frases
2: Se empieza sin ninguna dirección guardada.
3 si veces[3] == 1: Hay {len(vectores)} flechas. Se toma la primera.
3 si largo <= 1e-10: No ha quedado nada: hasta ahí ya se llegaba con las otras. No se guarda.
3 si veces[3] > len(vectores): Guardada. Ya no quedan flechas.
3: Guardada. Se toma la siguiente.
4 si not base: {v} es la primera: no hay ninguna dirección a la que quitarle la sombra.
4 si any(v is x for x in vectores): Se toma {v}. ¿Cuánto de ella va en las direcciones que ya están?
4: Esa sombra ya no está. ¿Queda otra dirección guardada?
5: Se mide la sombra de {[round(x, 4) for x in v]} sobre {[round(x, 4) for x in u]}: cuánto va en esa dirección.
6: La sombra mide {round(sombra, 4)}. Se le quita, y queda solo lo que va de lado.
7 si not base: ¿Cuánto mide?
7: Ya no le queda sombra sobre ninguna. ¿Cuánto mide lo que queda?
8: Mide {round(largo, 4)}. ¿Es algo, o solo el polvo del redondeo?
9: Es algo. Se divide entre {round(largo, 4)} para que mida 1, y se guarda.
10: Están todas.
fin si not valor: Devuelve {valor}. Todo lo que quedaba era tan pequeño que lo ha dado por nada.
fin si len(valor) < len(vectores): Devuelve {len(valor)} {"fila" if len(valor) == 1 else "filas"} de {len(valor[0])}. Se daban {len(vectores)} flechas, pero solo había {len(valor)} {"dirección distinta" if len(valor) == 1 else "direcciones distintas"}.
fin: Devuelve {len(valor)} {"fila" if len(valor) == 1 else "filas"} de {len(valor[0])}. Cada una mide 1, y están a 90 grados unas de otras.
```

```pregunta
5 si veces[5] == 1 and len({round(x, 2) for x in (producto_escalar(v, u), producto_escalar(v, v) ** 0.5)}) == 2: ¿Cuánto mide la sombra de la flecha 1 sobre la dirección de la 0?
opciones: {sorted({round(x, 2) for x in (producto_escalar(v, u), producto_escalar(v, v) ** 0.5, max(0, producto_escalar(v, v) - producto_escalar(v, u) ** 2) ** 0.5)})}
respuesta: {round(producto_escalar(v, u), 2)}
comprobar: {round(luego(6)["sombra"], 2)}
acierto: {dicha}. Cae de pie sobre la línea, y se cuenta desde el cero.
fallo: {"Eso es lo que mide la flecha entera. La sombra es más corta." if float(dicha) == round(producto_escalar(v, v) ** 0.5, 2) else "Eso es lo que va a quedar de lado, desde la línea hasta la punta."} Desde la punta, baja de pie hasta la línea, y cuenta las rayas desde el cero.
```

## Entender

**Por qué lo que queda está a 90 grados.** Si todavía fuera un poco en la dirección de la primera, tendría sombra sobre ella. Y la sombra se le acaba de quitar entera. Quedar a 90 grados y no tener sombra es lo mismo.

**Por qué se dejan todas con largo 1.** Para que la sombra salga de multiplicar y sumar, sin dividir entre nada. Si la carretera midiera 10, el viento de 5 «empujaría» 30.

**El orden cuenta.** La primera se queda como está y solo se encoge. La segunda se adapta a ella; la tercera, a las dos. Si cambias el orden, salen otras direcciones, igual de buenas.

**Para qué sirve.** Para tener unos ejes a tu medida. En un mapa son el este y el norte. Encima de la bici, lo que importa es «adelante» y «de lado». En un videojuego, la cámara tiene los suyos: delante, derecha y arriba. Con estos ejes, saber cuánto hay de cada cosa es siempre un producto escalar.

**De dónde sale.** Jørgen Gram lo publicó en 1883, y Erhard Schmidt, en 1907. Más de sesenta años antes que Gram, Laplace ya hacía algo muy parecido para sacar números fiables de observaciones del cielo. Es lo que viene en la próxima ficha.

```lineas
1: Recibe una lista de flechas. Cada una es una lista de números, todas con los mismos.
2: Las direcciones que ya están listas.
3: De una en una, en el orden en que vienen.
4: Cada dirección guardada, que mide 1.
5: Cuánto va `v` en esa dirección: el producto escalar.
6: A `v` se le quita esa parte. El nombre `v` pasa a ser lo que queda; la flecha de la lista no cambia.
7: Lo que mide lo que ha quedado: la raíz de multiplicarlo por sí mismo.
8: Con decimales, «nada» casi nunca es 0 justo. Por debajo de esto se da por nada.
9: Entre lo que mide, para que mida 1, y a la lista.
10: Las direcciones. Como mucho, tantas como flechas.
```

```datos
producto_escalar([0, 5], [8, 6]) == 30 = True
```

## Cambiar

Unas flechas son **independientes** si ninguna se puede formar con las otras. Cambia `son_independientes` para que diga si lo son. En cuanto una se queda en nada, ya se sabe la respuesta: no hace falta mirar las demás.

```cambiar
funcion: son_independientes
pista: El código guarda la dirección si queda algo. ¿Y si no queda nada? Ahí está la respuesta.
casos: son_independientes([[1, 2], [2, 4]]) = False; son_independientes([[1, 2], [2, 5]]) = True; son_independientes([[1, 0, 1], [0, 1, 1], [1, 1, 2]]) = False; son_independientes([[1, 0, 1], [0, 1, 1], [1, 1, 0]]) = True; son_independientes([[1, 0], [0, 1], [1, 1]]) = False; son_independientes([[0, 0], [1, 1]]) = False; son_independientes([[3, 4]]) = True
```

```inicio
def son_independientes(vectores):
    base = []
    for v in vectores:
        for u in base:
            sombra = producto_escalar(v, u)
            v = [x - sombra * y for x, y in zip(v, u, strict=True)]
        largo = producto_escalar(v, v) ** 0.5
        if largo > 1e-10:
            base.append([x / largo for x in v])
    return True
```

```solucion
def son_independientes(vectores):
    base = []
    for v in vectores:
        for u in base:
            sombra = producto_escalar(v, u)
            v = [x - sombra * y for x, y in zip(v, u, strict=True)]
        largo = producto_escalar(v, v) ** 0.5
        if largo <= 1e-10:
            return False
        base.append([x / largo for x in v])
    return True
```

En la etapa 9, el rango decía **cuántas** aportaban algo. Aquí se ve además **cuál** sobra. El tercer caso es una mezcla: la última flecha es la suma de las otras dos, y a simple vista no se nota.

## Llevar al límite

```limite
ortogonalizar([[2, 0], [0, 3], [5, 5]]) = [[1.0, 0.0], [0.0, 1.0]] | Correcto. En un plano no caben tres flechas a 90 grados unas de otras. La tercera siempre sobra.
ortogonalizar([[1, 2], [2, 4]]) = [[0.4472135954999579, 0.8944271909999159]] | Correcto. La segunda era toda sombra.
ortogonalizar([[1e-11, 0], [0, 1e-11]]) = [] | Falla. Son dos flechas perfectamente buenas, pero cortísimas. Las toma por polvo del redondeo y se queda sin nada.
ortogonalizar([[10**15, 10**15], [10**15, 10**15 + 1]]) = [[0.7071067811865476, 0.7071067811865476], [-0.9486832980505138, 0.31622776601683794]] | Falla. Tenían que estar a 90 grados, y están a 117.
```

```arreglo
caso: ortogonalizar([[1e-11, 0], [0, 1e-11]])
pista: ¿0,00000000001 es mucho o es poco? Depende de lo que midiera la flecha al empezar.
idea: Comparar lo que queda con lo que había. Se mide la flecha antes de quitarle nada, y solo se tira si queda menos de una diezmilmillonésima parte **de ella**.
prueba: ortogonalizar_en_proporcion([[1e-11, 0], [0, 1e-11]]) = [[1.0, 0.0], [0.0, 1.0]]; ortogonalizar_en_proporcion([[1, 2], [2, 4]]) = [[0.4472135954999579, 0.8944271909999159]]
cuesta: Medir cada flecha una vez más. A cambio, da igual si los datos vienen en milímetros o en años luz.
```

```arreglado
ortogonalizar_en_proporcion
```

```arreglo
caso: ortogonalizar([[10**15, 10**15], [10**15, 10**15 + 1]])
pista: Son casi la misma flecha, así que se quita casi todo. De lo poco que queda, ¿cuánto es flecha y cuánto es redondeo?
idea: Pasarla dos veces. En la primera queda algo pequeño, todavía un poco torcido. Ahora eso **es** la flecha, y al quitarle otra vez las sombras ya no se quita casi nada: el redondeo no tiene dónde esconderse.
prueba: ortogonalizar_dos_veces([[10**15, 10**15], [10**15, 10**15 + 1]]) = [[0.7071067811865476, 0.7071067811865476], [-0.7071067811865475, 0.7071067811865476]]; ortogonalizar_dos_veces([[2, 0], [0, 3], [5, 5]]) = [[1.0, 0.0], [0.0, 1.0]]
cuesta: El doble de cuentas. Con una tercera vez ya no se gana nada: dos bastan.
```

```arreglado
ortogonalizar_dos_veces
```

**Ya sabes** partir una flecha en lo que va en una dirección y lo que no, y que con decimales «nada» hay que compararlo con algo.

**Hoy** lo usa, por ejemplo, Godot, un programa para hacer videojuegos. Cada vez que algo gira, sus tres ejes se tuercen un poco con los redondeos, y de vez en cuando hay que volver a ponerlos a 90 grados. Para eso trae esta misma función.

## Variantes

Una cambia el momento en que se miden las sombras. Parece lo mismo, y no lo es. La otra no usa raíces.

### Todas las sombras de golpe

La oficial mide una sombra, la quita, y mide la siguiente sobre lo que queda. Esta las mide todas en la flecha entera, y después las quita. Con números exactos daría igual: lo que va hacia el este no cambia por quitarle lo que va hacia el norte.

```variante
funcion: ortogonalizar_de_golpe
tipo: Escrita de otra forma
mide: sombras quitadas = 6; sombras quitadas = 6
datos: [[8, 6], [0, 5]]; [[1, 1, 0], [0, 1, 1], [1, 0, 1]]; [[2, 1, 1, 1, 1], [1, 2, 1, 1, 1], [1, 1, 2, 1, 1], [1, 1, 1, 2, 1], [1, 1, 1, 1, 2]]
iguales: len({len(v) for v in vectores}) == 1
compara: [[round(x, 6) for x in u] for u in una] == [[round(x, 6) for x in u] for u in otra]
```

```predecir
pregunta: Con 6 flechas, la oficial quita 15 sombras. ¿Cuántas quita esta?
respuesta: 15
comprobar: veces 6 ortogonalizar_de_golpe([[1 if i == j else 0 for j in range(6)] for i in range(6)])
si 6: De golpe se miden. Quitarlas, se quitan una a una.
si 30: No se pasa dos veces. Solo cambia cuándo se miden.
pista: Solo ha cambiado el momento de medirlas.
explicacion: Las mismas cuentas, en otro orden. Como en la ficha anterior, el orden es lo que se paga.
```

Prueba con estas tres, que son casi la misma: `[1, 1e-8, 0, 0]`, `[1, 0, 1e-8, 0]` y `[1, 0, 0, 1e-8]`. Con la oficial, la segunda y la tercera salen a 90 grados. Con esta, a **60**. La oficial mide cada sombra en lo que queda, y así corrige el error de la anterior. Esta se cree las medidas del principio.

```laboratorio
import math

from algoritmos.variantes import ortogonalizar_de_golpe

casi_iguales = [[1, 1e-8, 0, 0], [1, 0, 1e-8, 0], [1, 0, 0, 1e-8]]
for metodo in (ortogonalizar, ortogonalizar_de_golpe):
    primera, segunda, tercera = metodo(casi_iguales)
    print(round(math.degrees(math.acos(producto_escalar(segunda, tercera)))))
```

```datos
round(producto_escalar(*ortogonalizar([[1, 1e-8, 0, 0], [1, 0, 1e-8, 0], [1, 0, 0, 1e-8]])[1:]), 6) == 0 = True
round(math.degrees(math.acos(producto_escalar(*ortogonalizar_de_golpe([[1, 1e-8, 0, 0], [1, 0, 1e-8, 0], [1, 0, 0, 1e-8]])[1:]))), 3) == 60 = True
```

### Sin raíces, y exacta

Para poner las flechas a 90 grados no hace falta que midan 1. Si se dejan con el largo que tengan, no hay raíces, y todo se puede hacer con fracciones.

```variante
funcion: ortogonalizar_sin_raices
tipo: Otra idea
mide: sombras quitadas = 6; sombras quitadas = 9
datos: [[8, 6], [0, 5]]; [[1, 1, 0], [0, 1, 1], [1, 0, 1]]; [[1, 2], [2, 4], [0, 1]]
iguales: len({len(v) for v in vectores}) == 1
compara: [[round(x, 6) for x in u] for u in una] == [[round(float(x) / float(producto_escalar(u, u)) ** 0.5, 6) for x in u] for u in otra]
```

```predecir
pregunta: Se le dan (1, 1) y (0, 2). ¿Cuál es el primer número de la segunda flecha que devuelve?
respuesta: -1
comprobar: da ortogonalizar_sin_raices([[1, 1], [0, 2]])[1][0]
si 0: Ese es el que tenía. Falta quitarle la sombra.
si 1: Casi: a 0 se le quita 1.
pista: La sombra es un trozo de la primera: 2 entre 2, una vez entera.
explicacion: (0, 2) menos (1, 1) es (−1, 1). Está a 90 grados de (1, 1), y todo son números enteros.
```

Aquí «nada» es 0 de verdad, y `if any(v)` acierta siempre: no hay que elegir un número pequeño. A cambio hay que dividir en cada sombra, y las fracciones van engordando.

### Cuál usar

| Si… | Usa |
|---|---|
| Son decimales y quieres direcciones de largo 1 | `ortogonalizar` |
| No sabes si los números son grandes o diminutos | `ortogonalizar_en_proporcion`, un arreglo de «Llevar al límite» |
| Puede haber dos casi iguales | `ortogonalizar_dos_veces`, el otro |
| Los datos son enteros y quieres la respuesta exacta | `ortogonalizar_sin_raices` |
| Las sombras se miden a la vez en muchos ordenadores | `ortogonalizar_de_golpe`, y otra pasada para corregir |
| Es para un programa de verdad | `np.linalg.qr`. Es lo que sigue, «En la práctica» |

Cada arreglo cura un fallo, y no el otro. Y si los números son de seis cifras o más, para saber si una flecha sobra usa `ortogonalizar_en_proporcion`: la oficial puede tomar lo que deja el redondeo por una dirección nueva.

## En la práctica

### Lo que se usa

`np.linalg.qr`. Recibe las flechas **en columnas**, y devuelve dos tablas:

```python
import numpy as np

q, r = np.linalg.qr(np.array([[8, 6], [0, 5]]).T)
print(q.T.round(2))
print(r.round(2))
```

```salida
[[-0.8 -0.6]
 [-0.6  0.8]]
[[-10.  -3.]
 [  0.   4.]]
```

```python-nuevo
`np.linalg.qr()`: Parte una tabla en dos. La primera, `q`, son las direcciones, una por columna. La segunda, `r`, cuánto hay de cada dirección en cada flecha: las sombras. Multiplicadas, `q @ r`, dan la tabla del principio.
```

En `r` están la carretera, que mide 10, y el viento: 3 que empujan y 4 de lado. El signo menos quiere decir que esa dirección la ha guardado al revés. Es igual de buena.

### Qué hace distinto

No resta sombras. Pone un espejo inclinado y refleja todas las flechas a la vez, hasta que la primera cae justo sobre un eje. Después, otro espejo para la segunda. Un espejo no tuerce nada, así que las direcciones salen siempre a 90 grados, aunque las flechas fueran casi iguales. Lo propuso Alston Householder en 1958.

Y mientras quepan no tira ninguna: si una sobra, se inventa una dirección y deja un 0, o casi, en `r`.

### Cuánto se gana

```ventaja
pregunta: Con 100 flechas de 100 números, ¿cuánto más rápida será `np.linalg.qr`?
una: [[round(abs(x), 6) for x in u] for u in ortogonalizar(v)]
otra: abs(np.linalg.qr(np.array(v).T)[0].T).round(6).tolist()
margen: 0.00001
crece: flechas
con: 3, 10, 30, 100
hasta: 200
importa: import random
importa: import numpy as np
prepara: random.seed(1)
prepara: v = [[random.uniform(-1, 1) for _ in range(n)] for _ in range(n)]
da: 10 a 2000
al crecer: se dispara
explicacion: El doble de flechas son cuatro veces más sombras, y cada una, el doble de larga. Ahí es donde NumPy saca ventaja.
```

### Qué límites quita

```destinos
ortogonalizar([[1e-11, 0], [0, 1e-11]]) = [] → abs(np.linalg.qr(np.array([[1e-11, 0], [0, 1e-11]]).T)[0]).tolist() = [[1.0, 0.0], [0.0, 1.0]] | Desaparece | No tira ninguna. Si sobran o no, lo decides tú, mirando `r`.
ortogonalizar([[10**15, 10**15], [10**15, 10**15 + 1]]) = [[0.7071067811865476, 0.7071067811865476], [-0.9486832980505138, 0.31622776601683794]] → abs(np.linalg.qr(np.array([[10**15, 10**15], [10**15, 10**15 + 1]]).T)[0]).round(6).tolist() = [[0.707107, 0.707107], [0.707107, 0.707107]] | Desaparece | A 90 grados, sin los signos. Con espejos no hay nada que se tuerza.
```

### Una costumbre: comprobar lo que prometes, y no cómo lo has hecho

¿Cómo se prueba una función así? No se sabe qué tiene que salir, y la de NumPy da otra respuesta que también vale. Lo que sí se sabe es lo que **promete**: que cada una mide 1 y que están a 90 grados. Eso se puede comprobar sin mirar cómo lo ha hecho:

```python
import random

for _ in range(200):
    flechas = [[random.randint(-9, 9) for _ in range(4)] for _ in range(3)]
    base = ortogonalizar(flechas)
    for i, u in enumerate(base):
        for j, v in enumerate(base):
            debe = 1 if i == j else 0
            assert abs(producto_escalar(u, v) - debe) < 1e-9, flechas
print("200 pruebas, y cumple en todas")
```

```salida
200 pruebas, y cumple en todas
```

Cambia `ortogonalizar` por cualquiera de las variantes de largo 1 y sigue valiendo. Si un día la escribes de otra manera, también.

### Cuándo escribir la tuya

Cuando las flechas llegan de una en una y hay que decidir en el momento si cada una aporta algo. `np.linalg.qr` las quiere todas juntas.

## Resolver

Cuatro problemas, de menos a más, y al final una función con un fallo, para romperla. No hacen falta para seguir.

### Cuánto empuja el viento

Escribe `empuje`, que recibe hacia dónde va la carretera y hacia dónde sopla el viento, y devuelve cuánto te empuja. Si sopla en contra, sale negativo.

```problema
clase: Usarlo
casos: round(empuje([8, 6], [0, 5]), 6) = 3.0; round(empuje([1, 0], [-3, 8]), 6) = -3.0; round(empuje([3, 4], [4, -3]), 6) = 0.0; round(empuje([0, 2], [5, 5]), 6) = 5.0; round(empuje([6, 8], [10, 0]), 6) = 6.0
pista: Este código dice que una carretera el doble de larga empuja el doble. ¿Qué hay que hacerle antes a la carretera?
pista: `ortogonalizar` con una sola flecha devuelve una lista con esa flecha, y mide 1.
```

```empieza
def empuje(carretera, viento):
    return producto_escalar(viento, carretera)
```

```resuelto
def empuje(carretera, viento):
    direccion = ortogonalizar([carretera])[0]
    return producto_escalar(viento, direccion)
```

Con esto se decide qué pista de un aeropuerto se usa: los aviones despegan con el viento en contra, y el que viene de lado no puede pasar de un límite. Es el mismo cálculo, con los dos trozos.

### A qué distancia pasa la carretera

Una carretera recta pasa por dos pueblos, `a` y `b`. Tu casa está en otro sitio. Escribe `a_que_distancia`, que devuelve cuánto hay de tu casa a la carretera **por el camino más corto**. Cada sitio son dos números.

```problema
clase: Darle la vuelta
casos: round(a_que_distancia([0, 5], [0, 0], [8, 6]), 6) = 4.0; round(a_que_distancia([2, 2], [1, 0], [1, 9]), 6) = 1.0; round(a_que_distancia([3, 4], [0, 0], [6, 8]), 6) = 0; round(a_que_distancia([5, 9], [2, 1], [6, 4]), 6) = 4.6; round(a_que_distancia([1, 7], [0, 0], [4, 3]), 6) = 5.0
pista: Este código mide hasta el pueblo `a`. El camino más corto llega a la carretera de pie. ¿Eso es la sombra, o lo que queda?
pista: Desde `a` salen dos flechas: la carretera y la que va a tu casa. Ortogonalízalas. La segunda dirección es «de lado». Y si solo sale una, tu casa está en la carretera.
```

```empieza
def a_que_distancia(casa, a, b):
    hasta = [casa[0] - a[0], casa[1] - a[1]]
    return producto_escalar(hasta, hasta) ** 0.5
```

```resuelto
def a_que_distancia(casa, a, b):
    carretera = [b[0] - a[0], b[1] - a[1]]
    hasta = [casa[0] - a[0], casa[1] - a[1]]
    base = ortogonalizar([carretera, hasta])
    if len(base) < 2:
        return 0
    return producto_escalar(hasta, base[1])
```

En el primero, el pueblo `a` está en el cero y la casa, donde llegaba la punta del viento: es el mismo 4. El mapa del teléfono hace esto todo el rato, para saber por qué calle vas.

### Una flecha que salga de la mesa

Dibujas dos flechas en una mesa, `u` y `v`. La mesa puede estar inclinada, así que cada una son **tres** números. Escribe `perpendicular_a`, que devuelve una flecha de largo 1 que salga de la mesa bien recta, a 90 grados de las dos. Hay dos, una hacia cada lado: vale cualquiera.

```problema
clase: Darle la vuelta
casos: [abs(x) for x in perpendicular_a([1, 0, 0], [0, 1, 0])] = [0, 0, 1]; [abs(x) for x in perpendicular_a([0, 1, 0], [0, 0, 1])] = [1, 0, 0]; round(abs(producto_escalar(perpendicular_a([1, 2, 2], [2, 1, -2]), [2, -2, 1])), 6) = 3.0; round(abs(producto_escalar(perpendicular_a([1, 1, 0], [0, 1, 1]), [1, -1, 1])), 3) = 1.732; round(abs(producto_escalar(perpendicular_a([2, 0, 1], [0, 3, 0]), [1, 0, -2])), 3) = 2.236
pista: Este código cree que la mesa siempre está plana. `ortogonalizar` deja cada flecha a 90 grados de las que van delante. ¿Cuál falta?
pista: Falta una tercera que no esté en la mesa. No sabes cuál, pero de las tres de `identidad(3)`, que van hacia cada lado, alguna no lo está. Pon las cinco, en orden.
```

```empieza
def perpendicular_a(u, v):
    return [0, 0, 1]
```

```resuelto
def perpendicular_a(u, v):
    return ortogonalizar([u, v, *identidad(3)])[2]
```

Se le dan cinco y devuelve tres: las que sobran se caen solas. Así sabe un juego hacia dónde mira cada trozo de una superficie, y con eso, cuánta luz le llega: otra sombra, esta vez de las de verdad.

### Los tickets que dicen algo nuevo

Tienes tickets de una panadería, y cada uno dice cuánto se compró de cada cosa. Con varios se podrían sacar los precios, pero algunos no dicen nada nuevo: dos barras y dos cruasanes es lo mismo que una barra y un cruasán, dos veces. Escribe `las_que_aportan`, que devuelve las posiciones de los que sí, quedándose siempre con el primero que lo dice.

```problema
clase: Combinarlo
casos: las_que_aportan([[1, 1, 0], [2, 2, 0], [0, 1, 1]]) = [0, 2]; las_que_aportan([[1, 0, 1], [0, 1, 1], [1, 1, 2], [0, 0, 1]]) = [0, 1, 3]; las_que_aportan([[0, 0], [3, 1]]) = [1]; las_que_aportan([[2, 1], [1, 2], [5, 7]]) = [0, 1]; las_que_aportan([[2, 1, 0], [4, 2, 0], [0, 1, 1], [2, 2, 1], [0, 0, 3]]) = [0, 2, 4]
pista: Este código se los queda todos. Un ticket aporta algo si, al juntarlo con los que ya te has quedado, hay una dirección más.
pista: Guarda las posiciones buenas y prueba con `[*buenos, ticket]`, donde `buenos` son los tickets que ya tienes. Si `len(ortogonalizar(…))` crece, se queda.
```

```empieza
def las_que_aportan(tickets):
    return list(range(len(tickets)))
```

```resuelto
def las_que_aportan(tickets):
    posiciones, buenos = [], []
    for i, ticket in enumerate(tickets):
        if len(ortogonalizar([*buenos, ticket])) > len(buenos):
            posiciones.append(i)
            buenos.append(ticket)
    return posiciones
```

En el segundo caso, el tercer ticket es la suma de los dos primeros: se sabía ya cuánto iba a costar. Con tres cosas distintas bastan tres tickets, si están bien elegidos. Quien diseña un experimento hace esta cuenta antes de empezar, para no medir de más.

### A noventa grados

Las flechas salen a 90 grados unas de otras, o eso dice quien la escribió. Lo ha probado tres veces.

```rompe
casos: ortogonalizar([[1, 0], [0, 1]]) = [[1, 0], [0, 1]]; ortogonalizar([[1, 0], [3, 1]]) = [[1, 0], [0, 1]]; ortogonalizar([[0, 1], [1, 5], [2, 2]]) = [[0, 1], [1, 0]]
rompe: [[2, 0], [1, 1]]
vale: vectores and all(len(v) == len(vectores[0]) for v in vectores) | Todas las flechas tienen que tener los mismos números.
pista: En los tres casos, ¿cuánto miden las flechas que se guardan?
pista: Miden todas 1. Prueba con una primera que mida 2.
```

```rota
def ortogonalizar(vectores):
    base = []
    for v in vectores:
        for u in base:
            sombra = producto_escalar(v, u)
            v = [x - sombra * y for x, y in zip(v, u, strict=True)]
        largo = producto_escalar(v, v) ** 0.5
        if largo > 1e-10:
            base.append(v)
    return base
```

Guarda `v` sin dividirla entre su largo. Y no es solo que no midan 1: la sombra de las siguientes se calcula contando con eso. Si la guardada mide el doble, la sombra sale el doble, y lo que se quita, cuatro veces más largo. Un paso que parece de adorno, dejarlo bonito, era la mitad del cálculo. Cuando una cuenta da por hecho algo, busca los datos en los que no se cumple.
