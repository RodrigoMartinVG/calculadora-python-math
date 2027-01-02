# Cambio de monedas
funcion: monedas
entradas: total = 6, valores = [1, 3, 4]
columnas: cantidad, minimo
resumen: Dice con cuántas monedas se paga una cantidad, como mínimo. Coger siempre la mayor parece buena idea, y a veces no lo es.
aprendes: a rellenar una tabla desde lo más chico, y a desconfiar de lo que parece lo mejor en cada paso.
siguiente: Aquí la tabla es una fila. En la siguiente se comparan dos textos, y hace falta una con filas y columnas.

## A mano

Una máquina de café tiene que devolver 6, y solo le quedan monedas de 1, de 3 y de 4. **¿Con cuántas puede hacerlo, como mínimo?**

Lo primero que se piensa es coger la más grande que quepa. Una de 4, y quedan 2. La de 3 ya no cabe, así que una de 1 y otra de 1. Son tres monedas. ¿Se puede con menos?

Sí: dos de 3. La de 4 parecía la mejor, y dejaba un resto malo.

Para no equivocarse hay que mirar todas las opciones, y para no perderse, empezar por lo chico. Piensa en la **última** moneda que se pone. Para llegar a 6, la última es de 1, de 3 o de 4. Así que antes había 5, 3 o 2. Si ya supieras con cuántas se llega a esas tres, solo habría que coger la mejor y sumar una.

| Cantidad | 0 | 1 | 2 | 3 | 4 | 5 | 6 |
|---|---|---|---|---|---|---|---|
| Monedas | 0 | 1 | 2 | 1 | 1 | | |

**Ahora tú.** Rellena las dos que faltan. Para cada una, mira las tres casillas desde las que se llega: la que está 1 más atrás, la que está 3 y la que está 4. Después sigue hasta 10. ¿Dónde vuelve a fallar coger la mayor?

```respuesta
Las dos que faltan son **2** y **2**. Después:

| Cantidad | 7 | 8 | 9 | 10 |
|---|---|---|---|---|
| Monedas | 2 | 2 | 3 | 3 |

Falla otra vez en el **10**. Cogiendo siempre la mayor salen cuatro: 4, 4, 1 y 1. Bastan tres: 4, 3 y 3.
```

```datos
monedas(5, [1, 3, 4]) = 2
monedas(6, [1, 3, 4]) = 2
monedas(10, [1, 3, 4]) = 3
[monedas(total, [1, 3, 4]) for total in (7, 8, 9)] == [2, 2, 3] = True
4 + 4 + 1 + 1 == 4 + 3 + 3 = True
```

## Predecir

`minimo` es la tabla, y su casilla número `cantidad` guarda con cuántas monedas se llega a esa cantidad. Al principio solo se sabe la del 0. En las demás se pone **infinito**, que quiere decir «todavía no sé cómo llegar».

```partes
4: La tabla: solo se sabe la del 0
5: Casilla a casilla, de menos a más
6-7: Con cada moneda que quepa
8: Lo que costaría, si es la última
9: Quedarse con lo mejor
10: La casilla que se pedía
```

```predecir
pregunta: Las monedas son de 1, de 4 y de 5. ¿Cuánto da `monedas(8, [1, 4, 5])`?
respuesta: 2
comprobar: da monedas(8, [1, 4, 5])
si 4: Eso es empezar por la de 5: 5, 1, 1 y 1. ¿Y si no se empieza por la mayor?
si 8: Eso es con todas de 1. Se puede con muchas menos.
si 3: Tres no salen de ninguna forma. Prueba con dos.
si 1: No hay ninguna moneda de 8.
pista: La última puede ser de 1, de 4 o de 5. Entonces antes había 7, 4 o 3. ¿A cuál de esas se llega con menos?
explicacion: Dos de 4. Antes de la última había 4, y a 4 se llega con una sola.
```

```repaso
pregunta: ¿Cuánto da `monedas({total}, {valores})`?
comprobar: da monedas({total}, {valores})
con: 7, [1, 3, 4]; 12, [1, 5, 8]; 10, [1, 5, 7]; 9, [1, 4, 6]; 14, [1, 7, 10]; 5, [1, 2]; 4, [1, 2, 4]
pista: No empieces por la mayor. Piensa cuál puede ser la última, y mira a qué cantidad de antes se llega con menos.
explicacion: Para cada moneda que cabe, las que hacían falta sin ella, más una. De todas esas opciones, la menor.
```

## Ejecutar

Cada casilla es una cantidad, y encima están las monedas con las que se llega. Los arcos son las monedas que se prueban: cada una sale de una casilla de antes, que ya está resuelta. Cuando te pregunte, toca la casilla desde la que conviene llegar.

```frases
4: A 0 se llega sin ninguna moneda. A las demás todavía no se sabe llegar: se apunta infinito.
5 si total == 0: No hay ninguna casilla que rellenar.
5 si veces[5] == 1: Va a rellenar las casillas de una en una, desde la 1 hasta la {total}.
5 si minimo[cantidad] > total and cantidad == total: A {cantidad} no se llega con estas monedas. Era la última casilla.
5 si minimo[cantidad] > total: A {cantidad} no se llega con estas monedas. Pasa a la siguiente.
5 si cantidad == total: La {cantidad} ya está, con {minimo[cantidad]}. Era la última casilla.
5: La {cantidad} ya está, con {minimo[cantidad]}. Pasa a la siguiente.
6 si veces[6] % (len(valores) + 1) == 1: Es el turno de la casilla {cantidad}. ¿Cuál puede ser la última moneda?
6 si veces[6] % (len(valores) + 1) == 0: Ya ha probado con todas las monedas.
6: Prueba con la moneda siguiente.
7 si valor <= cantidad: La de {valor} cabe en {cantidad}.
7: La de {valor} no cabe en {cantidad}.
8 si minimo[cantidad - valor] > total: Antes de la de {valor} habría {cantidad - valor}, y ahí no se llega.
8: Antes de la de {valor} habría {cantidad - valor}, y ahí se llega con {minimo[cantidad - valor]}. Con ella, una más.
9 si con_esta < minimo[cantidad]: Serían {con_esta}. Es lo mejor que ha encontrado para {cantidad}: lo apunta.
9: Serían {con_esta}, y ya tenía {minimo[cantidad]}. No mejora.
10: La casilla {total} es la que se pedía.
fin si total == 0: Devuelve 0. Para pagar 0 no hace falta ninguna moneda.
fin si minimo[total] > total: Devuelve inf. Con esas monedas no se puede pagar {total}.
fin si minimo[total] == 1: Devuelve 1. Hay una moneda justo de {total}.
fin: Devuelve {minimo[total]}. Con {minimo[total]} monedas se paga {total}, y con menos no se puede.
```

```pregunta
6 si veces[6] % (len(valores) + 1) == 1 and cantidad > 3 and [minimo[cantidad - v] for v in valores if v <= cantidad].count(min(minimo[cantidad - v] for v in valores if v <= cantidad)) == 1: Es el turno de la casilla {cantidad}. ¿Desde cuál conviene llegar?
opciones: {sorted(cantidad - v for v in valores if v <= cantidad)}
respuesta: {min((minimo[cantidad - v], cantidad - v) for v in valores if v <= cantidad)[1]}
comprobar: {next(cantidad - v for v in valores if v <= cantidad and minimo[cantidad - v] + 1 == luego(5)["minimo"][cantidad])}
acierto: A {dicha} se llega con {minimo[dicha]}, y es la que menos tiene. Una más, y ya está.
fallo: A {dicha} se llega con {minimo[dicha]}. Hay otra casilla a la que se llega con menos.
```

Desde el último paso, sube a 7, a 8, a 9 y a 10. Debajo del dibujo se ven las monedas que salen así, y las que saldrían cogiendo siempre la mayor. ¿Cuándo coinciden?

## Entender

**La última moneda.** La mejor manera de llegar a 6 acaba en alguna moneda. Si la quitas, lo que queda es una manera de llegar a una cantidad más chica, y tiene que ser también la mejor: si hubiese otra más corta, se podría usar. Por eso basta con guardar un número en cada casilla.

**Por qué falla la mayor primero.** Decide sin mirar lo que deja. Al coger la de 4 se queda con 2, que es de lo más caro que hay. A una manera de trabajar así, que en cada paso toma lo que parece mejor y no vuelve atrás, se la llama **voraz**. Con algunas monedas acierta siempre. Las de euro, por ejemplo: con 1, 2, 5, 10, 20 y 50 la mayor primero nunca falla, y por eso nadie desconfía.

**No siempre ha sido así.** Hasta finales de los años sesenta, los británicos pagaban con monedas de 1, 3, 6, 12, 24 y 30 peniques. Para pagar 48, cogiendo la mayor salen tres: 30, 12 y 6. Con dos de 24 bastaba.

**De abajo arriba.** Las funciones oficiales de las dos fichas de antes empezaban por lo grande, y el cuaderno se iba llenando según hacía falta. En sus variantes viste la otra manera, y aquí es la principal: se empieza por lo chico, y cuando se llega a una casilla, las que necesita ya están. No hay llamadas, y nadie se queda esperando. A cambio, se rellenan todas, también las que no servían.

**Cuánto cuesta.** Cada casilla prueba cada moneda: el total por las monedas que hay. Para pagar 100 con seis monedas son 600 pruebas como mucho.

```datos
monedas(48, [1, 3, 6, 12, 24, 30]) = 2
```

```lineas
1: Trae `math`, donde está el infinito.
3: Define `monedas`. Recibe la cantidad que hay que pagar y lo que vale cada moneda.
4: La tabla. En la casilla 0 pone un 0, y en las demás, infinito. Son `total + 1` casillas, porque se cuenta la del 0.
5: Va de la cantidad más chica a la que se pide.
6: Prueba con cada moneda.
7: ¿Cabe?
8: Si fuese la última, harían falta las de la casilla de antes, y una más.
9: Se queda con lo menor: lo que ya tenía o esto.
10: Devuelve lo que hay en la casilla que se pedía.
```

```python-nuevo
`import math`: Trae `math`, un cajón de Python con cosas de matemáticas. Lo que hay dentro se usa con su nombre delante: `math.inf`.
`math.inf`: Infinito. Es mayor que cualquier número, y si se le suma 1 sigue siendo infinito. Sirve para decir «todavía no hay nada»: lo primero que llegue será menor.
`min()`: El menor de los que recibe, o el menor de una lista. `min(3, 2)` da 2.
```

## Cambiar

¿Y si no quieres la mejor manera, sino saber **cuántas maneras** hay? Escribe `maneras_de_pagar`. Aquí importa el orden en el que se echan las monedas: 1 y después 2 es distinto de 2 y después 1.

```cambiar
funcion: maneras_de_pagar
pista: Son las mismas casillas, y se llega desde los mismos sitios. Antes interesaba la mejor de todas. Ahora hay que contarlas todas. ¿Y de cuántas maneras se paga 0?
casos: maneras_de_pagar(3, [1, 2]) = 3; maneras_de_pagar(6, [1, 3, 4]) = 9; maneras_de_pagar(7, [5, 10]) = 0; maneras_de_pagar(7, [1, 2]) = 21; maneras_de_pagar(0, [1, 2]) = 1; maneras_de_pagar(5, [2, 5]) = 1
```

```inicio
def maneras_de_pagar(total, valores):
    maneras = [0] + [0] * total
    for cantidad in range(1, total + 1):
        for valor in valores:
            if valor <= cantidad:
                maneras[cantidad] = maneras[cantidad - valor] + 1
    return maneras[total]
```

```solucion
def maneras_de_pagar(total, valores):
    maneras = [1] + [0] * total
    for cantidad in range(1, total + 1):
        for valor in valores:
            if valor <= cantidad:
                maneras[cantidad] += maneras[cantidad - valor]
    return maneras[total]
```

Mira lo que sale con monedas de 1 y de 2: 1, 1, 2, 3, 5, 8, 13, 21. Es la escalera de Fibonacci. Subir un peldaño o dos es echar una moneda de 1 o de 2.

## Llevar al límite

```limite
monedas(0, [1, 2]) = 0 | Correcto. Para pagar 0 no hace falta nada.
monedas(7, [5, 10]) = math.inf | Correcto, si se sabe leer: ninguna cantidad de monedas basta. No es una cantidad de monedas: compruébalo antes de enseñárselo a nadie.
monedas(0.3, [0.1, 0.2]) = TypeError | Falla. La tabla tiene una casilla por cantidad, y no hay casilla 0,3.
monedas(1000000, [1, 5, 10, 25]) = LIMITE | Falla. Rellena un millón de casillas para dar una respuesta que casi se ve a simple vista: de 25 en 25.
```

```arreglo
caso: monedas(0.3, [0.1, 0.2])
pista: Nadie te obliga a contar en euros.
idea: Contar en céntimos. Se multiplica todo por 100 y se redondea, porque 0,29 por 100 no da 29 justo.
prueba: monedas_en_centimos(0.3, [0.1, 0.2]) = 2; monedas_en_centimos(4.99, [0.01, 0.02, 0.05, 0.1, 0.2, 0.5, 1, 2]) = 8; monedas_en_centimos(0.29, [0.01, 0.1]) = 11
cuesta: La tabla es cien veces más larga. Y si algo vale medio céntimo, se redondea sin avisar.
```

```arreglado
monedas_en_centimos
```

```arreglo
caso: monedas(1000000, [1, 5, 10, 25])
pista: Para pagar un millón, ¿cuántas monedas de 10 podría tener sentido usar? Con cinco de 10 ya se juntan 50, que son dos de 25.
idea: Dar de una vez las grandes que seguro hacen falta, y usar la tabla para el resto. Nunca conviene llevar 25 monedas de las chicas: entre ellas siempre hay unas cuantas que suman 25, 50, 75…, y se cambian por menos. Así que las chicas no pasan de 25 × 25. Todo lo que hay por encima se paga con la mayor.
prueba: monedas_de_una_vez(1000000, [1, 5, 10, 25]) = 40000; monedas_de_una_vez(6, [1, 3, 4]) = 2; monedas_de_una_vez(1000001, [1, 5, 10, 25]) = 40001
cuesta: Hay que creerse esa cuenta. Se puede comprobar: con miles de casos al azar da siempre lo mismo que la oficial.
```

```arreglado
monedas_de_una_vez
```

**Ya sabes** encontrar lo mejor sin probarlo todo, y buscar un caso que tumbe una idea que parecía buena.

**Hoy** un navegador de carreteras busca así la ruta más corta: la mejor manera de llegar a un sitio, más el último tramo. Si en cada cruce cogiese la calle que más se acerca al destino, acabaría en callejones.

## Variantes

La primera es la que se le ocurre a cualquiera, y falla. La segunda encuentra lo mismo que la oficial mirando el problema de otra forma.

### La mayor primero

Corta, rápida y equivocada. O acertada, según las monedas.

```variante
funcion: monedas_la_mayor_primero
tipo: Punto de partida
mide: pruebas = 7; vueltas = 6
datos: 6, [1, 3, 4]; 87, [1, 5, 10, 25]; 48, [1, 3, 6, 12, 24, 30]
iguales: total >= 0 and valores == [1, 5, 10, 25]
```

```predecir
pregunta: Con las monedas británicas, 1, 3, 6, 12, 24 y 30, ¿cuántas da para pagar 78?
respuesta: 4
comprobar: da monedas_la_mayor_primero(78, [1, 3, 6, 12, 24, 30])
si 3: Esas son las mejores: 30, 24 y 24. Pero esta, si cabe otra de 30, la coge.
si 2: Con dos de 30 van 60. Faltan 18.
si 5: Después de las dos de 30 quedan 18. ¿Cuál es la mayor que cabe?
pista: Caben dos de 30. Quedan 18.
explicacion: 30, 30, 12 y 6. Con 30, 24 y 24 bastaba.
```

Da lo mismo cuánto haya que pagar: una vuelta por moneda, y ha terminado. Si sabes seguro que tus monedas son de las que no fallan, es la mejor. En las cajas de los supermercados es la que se usa, sin que nadie la haya escrito.

### Por rondas

En lugar de preguntar por cada cantidad, pregunta hasta dónde se llega con una moneda, con dos, con tres… La primera vez que aparece la cantidad que buscas, ya está: con menos no se podía.

```variante
funcion: monedas_por_rondas
tipo: Otra idea
mide: pruebas = 7; pruebas = 11
datos: 6, [1, 3, 4]; 30, [1, 5, 10, 25]; 100, [1, 5, 10, 25]
iguales: total >= 0 and all(valor > 0 for valor in valores)
```

```predecir
pregunta: Con monedas de 1, de 3 y de 4, ¿en qué ronda aparece el 10?
respuesta: 3
comprobar: veces 7 monedas_por_rondas(10, [1, 3, 4])
si 2: Con dos monedas se llega como mucho a 8.
si 4: Eso es cogiendo la mayor: 4, 4, 1 y 1. Hay un camino más corto.
si 10: Esas son con monedas de 1. Cada ronda prueba con todas.
pista: En la primera ronda se llega a 1, 3 y 4. En la segunda, como mucho, a 8. ¿Y en la tercera?
explicacion: 4, 3 y 3. Con dos monedas no se pasa de 8.
```

`vistas` es el cuaderno de esta etapa, con otro uso: dice a qué cantidades ya se ha llegado, para no volver a ellas. Si hay monedas grandes se salta muchas casillas. A esta manera de explorar, por rondas, volverás en la etapa de las redes, donde sirve para encontrar el camino con menos paradas.

### Cuál usar

| Si… | Usa |
|---|---|
| Quieres entender la tabla | `monedas` |
| Sabes que tus monedas no fallan, como los euros | `monedas_la_mayor_primero` |
| Hay céntimos | `monedas_en_centimos`, un arreglo de «Llevar al límite» |
| La cantidad es enorme | `monedas_de_una_vez`, el otro arreglo |
| Hacen falta pocas monedas y son grandes | `monedas_por_rondas` |
| Quieres saber cuáles son, y no cuántas | `cuales`, un problema de «Resolver» |
| Quieres contar las maneras | `maneras_de_pagar`, la de «Cambiar» |
| Hay más condiciones, como que solo quedan tres de 4 | `milp`, de SciPy. Es lo que sigue, «En la práctica» |

## En la práctica

No hay una función de Python para dar el cambio. Pero hay algo mejor: una a la que se le cuenta **qué** quieres, y no cómo encontrarlo.

### Lo que se usa

`milp`, de SciPy. Se le dan tres cosas: qué hay que hacer lo más chico posible, qué se tiene que cumplir, y qué números tienen que ser enteros.

```python
from scipy.optimize import LinearConstraint, milp

suma_justa = LinearConstraint([[1, 3, 4]], 6, 6)
mejor = milp([1, 1, 1], constraints=suma_justa, integrality=[1, 1, 1])
[round(cuantas) for cuantas in mejor.x]
```

```salida
[0, 2, 0]
```

```python-nuevo
`milp()`: Busca los números que hacen lo más chica posible una suma. El primer dato es lo que cuesta cada cosa: aquí, cada moneda cuenta 1. `integrality` tiene un 1 por cada número que tiene que ser entero.
`.x` y `.fun`: De lo que devuelve `milp()`, los números que ha encontrado, y lo que cuestan en total.
`LinearConstraint()`: Una condición. Multiplica cada moneda por las que se usan y suma: tiene que quedar entre los dos números del final. Con `6, 6` tiene que dar 6 justo.
```

### Qué hace distinto

No rellena ninguna tabla. Primero contesta permitiendo partir monedas, que es mucho más fácil: 6 se paga con una moneda y media de 4. Después va prohibiendo las que han salido partidas, hasta que todas son enteras. A cada paso sabe cuánto le falta como mucho, y abandona lo que ya no puede mejorar.

Vale para muchísimo más que monedas: qué camiones salen, qué turnos hace cada persona, qué se fabrica con lo que hay en el almacén. Se cambian los números y las condiciones, y el resto ya está escrito.

### Cuánto se gana

```ventaja
pregunta: Para pagar 200 000 con monedas de 1, 3 y 4, ¿cuánto más rápida será `milp`?
una: monedas(n, [1, 3, 4])
otra: round(milp([1, 1, 1], constraints=LinearConstraint([[1, 3, 4]], n, n), integrality=[1, 1, 1]).fun)
crece: total
con: 100, 1000, 10000, 200000
hasta: 300000
importa: from scipy.optimize import LinearConstraint, milp
prepara: n = n
da: 2 a 100
al crecer: se dispara
explicacion: Unas cuantas veces. Con 100, con 1000 y hasta con 10 000 pierde: prepararlo todo cuesta más que rellenar las casillas. Pero la tuya tarda diez veces más con una cantidad diez veces mayor, y a `milp` le da casi igual.
```

### Qué límites quita

```destinos
monedas(0.3, [0.1, 0.2]) = TypeError → round(milp([1, 1], constraints=LinearConstraint([[0.1, 0.2]], 0.3, 0.3), integrality=[1, 1]).fun) = 2 | Desaparece | No tiene casillas: le da igual que sean decimales.
monedas(1000000, [1, 5, 10, 25]) = LIMITE → round(milp([1, 1, 1, 1], constraints=LinearConstraint([[1, 5, 10, 25]], 1000000, 1000000), integrality=[1, 1, 1, 1]).fun) = 40000 | Desaparece | Tarda lo mismo que con 100.
milp([1, 1], constraints=LinearConstraint([[5, 10]], 7, 7), integrality=[1, 1]).fun = None | Aparece | Si no se puede, no lo dice en voz alta. Hay que mirar `.success` antes de usar el resultado.
```

### Una costumbre: buscar un caso que lleve la contraria

Parece claro: para pagar el doble hacen falta el doble de monedas. Antes de fiarte de algo así, pon al ordenador a buscar un caso en el que no se cumpla:

```python
en_contra = [
    total
    for total in range(1, 50)
    if monedas(2 * total, [1, 3, 4]) != 2 * monedas(total, [1, 3, 4])
]
en_contra[:3]
```

```salida
[2, 5, 6]
```

El primero ya la tumba: para pagar 2 hacen falta dos monedas, y para pagar 4, una. Basta **uno** en contra para saber que una idea es falsa. Mil a favor no demuestran que sea cierta, aunque dan confianza.

Así se descubre en un segundo que la mayor primero no siempre acierta.

### Cuándo escribir la tuya

Cuando sea solo esto: son diez líneas y no hay nada que instalar. En cuanto alguien añada «pero de las de 4 solo quedan tres» y «mejor si no se acaban las de 1», pásate a `milp`. Cada condición nueva allí es una línea, y en la tuya, volver a pensarla entera.

## Resolver

Cuatro problemas, de menos a más, y al final una función con un fallo, para romperla. No hacen falta para seguir.

### Mosaicos cuadrados

Te han sobrado unas baldosas y quieres usarlas todas en mosaicos cuadrados: de una, de cuatro, de nueve, de dieciséis… Escribe `cuadrados`, que recibe cuántas baldosas hay y dice cuántos mosaicos salen, como mínimo.

```problema
clase: Usarlo
casos: cuadrados(12) = 3; cuadrados(13) = 2; cuadrados(7) = 4; cuadrados(9) = 1; cuadrados(1) = 1; cuadrados(0) = 0; cuadrados(23) = 4
pista: Este código hace siempre el mosaico más grande que puede. Con 12 baldosas hace uno de 9 y tres de 1. ¿Hay otra manera? ¿A qué se parece?
pista: Los mosaicos son monedas, de 1, 4, 9, 16… Haz la lista de los que caben y pásasela a `monedas`.
```

```empieza
def cuadrados(baldosas):
    mosaicos = 0
    while baldosas > 0:
        lado = raiz(baldosas)
        baldosas -= lado * lado
        mosaicos += 1
    return mosaicos
```

```resuelto
def cuadrados(baldosas):
    tamanos = []
    for lado in range(1, raiz(baldosas) + 1):
        tamanos.append(lado * lado)
    return monedas(baldosas, tamanos)
```

Prueba con muchos números: nunca sale más de 4. No es casualidad. Lagrange demostró en 1770 que cualquier número se puede escribir sumando cuatro cuadrados, o menos.

### Qué monedas son

A la máquina no le sirve saber que son dos: tiene que saber cuáles soltar. Escribe `cuales`, que devuelve la lista de monedas, de mayor a menor, o `None` si no se puede. En los casos de abajo solo hay una manera que use tan pocas.

```problema
clase: Darle la vuelta
casos: cuales(6, [1, 3, 4]) = [3, 3]; cuales(7, [5, 10]) = None; cuales(63, [1, 5, 10, 21, 25]) = [21, 21, 21]; cuales(0, [1]) = []; cuales(2, [1]) = [1, 1]; cuales(48, [1, 3, 6, 12, 24, 30]) = [24, 24]; cuales(5, [1, 4]) = [4, 1]
pista: Cuando se apunta algo mejor en una casilla, se sabe con qué moneda se ha llegado. Hay sitio para guardarlo en `ultima`, y este código no lo usa.
pista: Con `ultima` lleno, se vuelve desde el total: mira cuál fue la última, apúntala, réstala y mira otra vez, hasta llegar a 0. Al final, ordénalas.
```

```empieza
import math


def cuales(total, valores):
    minimo = [0] + [math.inf] * total
    ultima = [None] * (total + 1)
    for cantidad in range(1, total + 1):
        for valor in valores:
            if valor <= cantidad and minimo[cantidad - valor] + 1 < minimo[cantidad]:
                minimo[cantidad] = minimo[cantidad - valor] + 1
    return ultima[total]
```

```resuelto
import math


def cuales(total, valores):
    minimo = [0] + [math.inf] * total
    ultima = [None] * (total + 1)
    for cantidad in range(1, total + 1):
        for valor in valores:
            if valor <= cantidad and minimo[cantidad - valor] + 1 < minimo[cantidad]:
                minimo[cantidad] = minimo[cantidad - valor] + 1
                ultima[cantidad] = valor
    if minimo[total] == math.inf:
        return None
    lleva = []
    while total > 0:
        lleva.append(ultima[total])
        total -= ultima[total]
    return sorted(lleva, reverse=True)
```

La tabla dice cuánto cuesta lo mejor. Para saber cómo se hace, se apunta en cada casilla de dónde se vino, y al final se desanda el camino. Se hace igual en casi todos los problemas de esta clase, y vuelve a salir en la ficha siguiente.

### Las que llevas en el bolsillo

La máquina tenía monedas de sobra. Tú tienes las que llevas, y cada una se usa **una sola vez**. Escribe `una_de_cada`, que recibe el total y las monedas del bolsillo, que pueden repetirse, y dice con cuántas pagas como mínimo. Si no se puede, `math.inf`.

```problema
clase: Darle la vuelta
casos: una_de_cada(10, [1, 2, 5, 5]) = 2; una_de_cada(4, [2, 1]) = math.inf; una_de_cada(9, [1, 3, 4, 5]) = 2; una_de_cada(6, [3, 3]) = 2; una_de_cada(11, [1, 2, 5]) = math.inf; una_de_cada(0, [5]) = 0; una_de_cada(12, [2, 5, 6, 1, 4]) = 3
pista: Este código paga 4 con dos de 2, y solo hay una. Al llegar a la casilla 4 mira la 2, que ya se había llenado **con esa misma moneda**. ¿Y si cada moneda pasase una sola vez por toda la fila?
pista: Pon el bucle de las monedas por fuera. Y dentro recorre las casillas al revés, de la última a `valor`: `range(total, valor - 1, -1)`. Así, cuando miras una casilla de más atrás, todavía no se ha usado esa moneda en ella.
```

```empieza
import math


def una_de_cada(total, bolsillo):
    minimo = [0] + [math.inf] * total
    for cantidad in range(1, total + 1):
        for valor in bolsillo:
            if valor <= cantidad:
                minimo[cantidad] = min(minimo[cantidad], minimo[cantidad - valor] + 1)
    return minimo[total]
```

```resuelto
import math


def una_de_cada(total, bolsillo):
    minimo = [0] + [math.inf] * total
    for valor in bolsillo:
        for cantidad in range(total, valor - 1, -1):
            minimo[cantidad] = min(minimo[cantidad], minimo[cantidad - valor] + 1)
    return minimo[total]
```

En la etapa anterior esto se hacía mirando todos los subconjuntos: con 20 monedas, un millón de maneras. Aquí son 20 pasadas por una fila. Los programas que deciden qué cabe en una mochila, en un contenedor o en un presupuesto hacen esta cuenta.

### Hasta dónde se puede fiar uno

Alguien va a acuñar monedas nuevas, y quiere que la gente pueda dar el cambio cogiendo siempre la mayor. Siempre habrá una de 1. Escribe `donde_falla`, que recibe los valores y dice cuál es la primera cantidad en la que eso no da lo mejor. Si no falla nunca, `None`. Basta con mirar hasta el doble de la mayor: está demostrado que, si hasta ahí no ha fallado, ya no falla.

```problema
clase: Combinarlo
casos: donde_falla([1, 3, 4]) = 6; donde_falla([1, 2, 5, 10]) = None; donde_falla([1, 3, 6, 12, 24, 30]) = 48; donde_falla([1, 5, 8]) = 10; donde_falla([1, 5, 10, 21, 25]) = 31; donde_falla([1, 4, 5]) = 8
pista: Este código solo compara en una cantidad, la última. ¿Cuál es la **primera** en la que no coinciden?
pista: Un bucle desde 1 hasta `2 * max(valores)`, y en cuanto no coincidan, `return total`. El `return None`, fuera del bucle.
```

```empieza
def donde_falla(valores):
    total = 2 * max(valores)
    if mayor_primero(total, valores) != monedas(total, valores):
        return total
    return None


def mayor_primero(total, valores):
    cuantas = 0
    for valor in sorted(valores, reverse=True):
        cuantas += total // valor
        total = total % valor
    return cuantas
```

```resuelto
def donde_falla(valores):
    for total in range(1, 2 * max(valores) + 1):
        if mayor_primero(total, valores) != monedas(total, valores):
            return total
    return None


def mayor_primero(total, valores):
    cuantas = 0
    for valor in sorted(valores, reverse=True):
        cuantas += total // valor
        total = total % valor
    return cuantas
```

Has usado la lenta y segura para examinar a la rápida. Es una manera muy buena de trabajar: la primera versión no se tira, se guarda para comprobar la segunda.

### Tres cambios que salen bien

Quien escribió esta versión no conocía el infinito, y puso 99: «nadie va a necesitar tantas monedas». En los tres casos de abajo acierta.

```rompe
casos: monedas(6, [1, 3, 4]) = 2; monedas(30, [1, 5, 10]) = 3; monedas(8, [5, 4]) = 2
vale: total >= 0 and len(valores) > 0 and min(valores) > 0 | Hace falta alguna moneda, y que todas valgan más de 0.
rompe: 7, [5, 10]
pista: ¿Qué quiere decir un 99 en una casilla: que hacen falta 99, o que no se sabe llegar?
pista: Busca una cantidad que no se pueda pagar. O una que se pueda, pero con muchísimas.
```

```rota
def monedas(total, valores):
    minimo = [0] + [99] * total
    for cantidad in range(1, total + 1):
        for valor in valores:
            if valor <= cantidad:
                con_esta = minimo[cantidad - valor] + 1
                minimo[cantidad] = min(minimo[cantidad], con_esta)
    return minimo[total]
```

Falla por dos sitios. Si no se puede pagar, dice 99, como si hicieran falta 99 monedas. Y si hacen falta 150 monedas de 1, también dice 99.

Un número normal no sirve para decir «no hay»: tarde o temprano alguien lo toma por uno de verdad. Para eso están el infinito y `None`. Cuando pruebes algo que busca, dale siempre un caso en el que no haya nada que encontrar.
