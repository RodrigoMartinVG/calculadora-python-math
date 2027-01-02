# Diagrama de bifurcación
funcion: bifurcacion
entradas: desde = 2.8, hasta = 3.92, columnas = 15
columnas: r, ultimos
ademas: bifurcacion(desde, hasta, 160)
resumen: Todos los estanques posibles, uno al lado de otro. En cada columna, los valores en los que acaba.
aprendes: a estudiar un programa entero, y no un resultado suyo, cambiando un solo número.
siguiente: Aquí se mueve un número por una línea y sale un dibujo que se repite por dentro. En la próxima se mueve por un plano, y sale el dibujo más famoso de las matemáticas.

## A mano

Un grifo mal cerrado gotea: tic, tic, tic. Siempre el mismo rato entre gota y gota. Se abre un poquito más y cambia: tic-tac, tic-tac, un rato largo y uno corto. Otro poquito, y ya no hay quien lleve el ritmo.

```dibujo
grifo
```

En 1984, el físico Robert Shaw midió un grifo de verdad en California, gota a gota, y salía algo muy parecido. Las mismas etapas que en el estanque de la ficha anterior.

Para verlas todas de una vez, se hace una tabla. Con cada `r` se deja pasar mucho tiempo, para que se calme lo que se tenga que calmar, y se apunta **en qué valores acaba**:

| Crían a | Acaba en |
|---|---|
| 2,8 | 0,643 |
| 3,2 | 0,513 y 0,799 |
| 3,5 | 0,383; 0,501; 0,827 y 0,875 |
| 3,9 | no acaba |

Ahora cada fila se pone de pie: una columna con un punto en cada valor. Una al lado de otra, muy juntas, forman un dibujo.

**Ahora tú.** Con 3,84, los últimos años son 0,149; 0,488; 0,959; 0,149; 0,488; 0,959… ¿Cuántos puntos tiene su columna? ¿Te lo esperabas ahí, tan cerca de 3,9, que no acaba?

```respuesta
**Tres**: 0,149; 0,488 y 0,959. Y no, nadie se lo espera. En medio de la parte desordenada hay huecos donde vuelve el orden, y en el dibujo se ven como franjas casi vacías.
```

```datos
[[round(x, 3) for x in valores] for r, valores in bifurcacion(2.8, 3.2, 2)] == [[0.643], [0.513, 0.799]] = True
[round(x, 3) for x in sorted({round(x, 6) for x in logistico(3.5, 0.5, 600)[-64:]})] == [0.383, 0.501, 0.827, 0.875] = True
[round(x, 3) for x in sorted({round(x, 6) for x in logistico(3.84, 0.5, 600)[-64:]})] == [0.149, 0.488, 0.959] = True
[round(x, 3) for x in sorted({round(x, 6) for x in logistico(3.84, 0.5, 900)[-60:]})] == [0.149, 0.488, 0.959] = True
```

## Predecir

Casi todo el trabajo lo hace `logistico`. Esta función elige con qué `r` llamarla, y de los 600 años que devuelve mira solo los 64 últimos.

```partes
3: Una vuelta por columna
4: Qué `r` le toca a esta columna
5: Deja pasar 600 años y se queda con los últimos
6: Apunta en qué valores acaba, sin repetir
```

```predecir
pregunta: De 1 a 4 con 4 columnas, ¿qué `r` le toca a la segunda?
respuesta: 2
comprobar: da round(bifurcacion(1, 4, 4)[1][0], 6)
si 1: Esa es la primera: empieza en `desde`.
si 3: Esa es la tercera.
pista: Para la segunda, `i` vale 1. Entre las cuatro columnas hay tres huecos.
explicacion: 1 + 3 × 1 / 3. Se divide entre 3, y no entre 4, para que la última caiga justo en `hasta`.
```

```predecir
pregunta: Con 3,2, el estanque va y viene entre dos valores. ¿Cuántos puntos tiene su columna?
respuesta: 2
comprobar: da len(bifurcacion(3.2, 3.3, 2)[0][1])
si 64: Esos son los años que mira. Muchos son iguales.
si 600: Esos son los que deja pasar.
si 1: Eso pasa hasta 3, cuando se queda quieto.
pista: En la línea 6 hay unas llaves. ¿Qué hace un conjunto con los repetidos?
explicacion: Mira 64 años, y solo salen dos números distintos. El conjunto se queda con uno de cada.
```

```repaso
pregunta: De {desde} a {hasta}, con {columnas} columnas. ¿Qué `r` le toca a la segunda? Dilo multiplicado por cien.
comprobar: da round(100 * bifurcacion({desde}, {hasta}, {columnas})[1][0])
con: 2, 3, 11; 2, 4, 5; 3, 4, 3; 1, 3, 5; 2.5, 3.5, 6; 3, 3.6, 7; 1, 2, 21; 0, 4, 9
pista: ¿Cuántos huecos hay entre {columnas} columnas?
explicacion: Siempre hay un hueco menos que columnas.
```

## Ejecutar

Cada columna es un estanque distinto. Al fondo, muy flojo, lo que hay entre una y otra. **Toca una columna** para ver sus últimos años, como los viste en la ficha anterior.

```frases
2: El mapa empieza vacío.
3 si veces[3] == 1: Empieza por la primera de las {columnas} columnas.
3 si veces[3] > columnas: Ya están todas.
3: Van {len(mapa)} columnas. ¿Queda otra?
4: Columna {i + 1}. ¿Cuánto crían aquí?
5: Con {round(r, 3)}. Deja pasar 600 años y se queda con los 64 últimos.
6: Ya los tiene. Los apunta, sin repetir los iguales.
7: El mapa está terminado.
fin: Devuelve {valor}. Son {len(valor)} columnas, cada una con sus valores.
```

```pregunta
6 si veces[6] in (1, 4, 10, 14): Con {round(r, 2)}, ¿en cuántos valores distintos acaba?
opciones: {["1", "2", "3", "4", "Muchos"]}
respuesta: {"Muchos" if len(set(round(x, 4) for x in ultimos)) > 4 else str(len(set(round(x, 4) for x in ultimos)))}
comprobar: {"Muchos" if len(set(round(x, 4) for x in ultimos)) > 4 else str(len(mapa[-1][1]))}
acierto: Eso es. En el mapa, eso se ve como {"una nube" if len(set(round(x, 4) for x in ultimos)) > 4 else "un punto" if len(set(round(x, 4) for x in ultimos)) == 1 else f"{len(set(round(x, 4) for x in ultimos))} puntos"}.
fallo: No: {"no se repite, y salen muchos" if len(set(round(x, 4) for x in ultimos)) > 4 else f"se queda en {len(set(round(x, 4) for x in ultimos))}"}.
```

Primero 1, después 2, después 4. ¿Y cuando parece que ya todo es un caos, qué hay en 3,84?

## Entender

**Por qué se parte.** Hasta 3, el estanque corrige el rumbo y llega. Justo en 3 empieza a pasarse tanto como corrige, y ya no llega nunca: va y viene entre dos. Si se mira solo un año de cada dos, cada uno de esos valores parece quieto. Pero si se sube un poco más, también ellos empiezan a pasarse, y de dos salen cuatro. Y a cada uno de los cuatro le pasa lo mismo. **Es la misma historia, contada dentro de la misma historia.**

**Por qué llega el caos.** Los cortes vienen cada vez más seguidos: 3; 3,449; 3,544; 3,564; 3,569… Cada hueco es unas 4,67 veces más corto que el anterior. Así que antes de 3,57 ya han pasado **infinitos** cortes, y no se repite nunca.

**De dónde sale el 4,67.** Lo encontró Mitchell Feigenbaum en 1975, con una calculadora de bolsillo. Era tan lenta que, mientras esperaba, se ponía a adivinar dónde estaría el corte siguiente, y así vio que siempre salía de la misma división. Luego probó con otra fórmula que no tenía nada que ver, y **salió el mismo número**.

Sale en grifos, en líquidos que se calientan y en circuitos. No depende de los peces. Le pasa a casi todo lo que se repite con una curva que sube y baja, y que arriba es redonda, como la de los peces.

**El claro de 3,84.** En medio del caos hay franjas en las que de pronto todo se ordena. La más ancha empieza en 3,83, con tres valores. Y cada uno de los tres se parte en dos, y en cuatro: dentro del dibujo está otra vez el dibujo entero, en pequeño.

```lineas
1: Entre qué dos valores de `r` se mira, y en cuántas columnas.
2: Una lista que irá creciendo.
3: Una vuelta por columna, de izquierda a derecha.
4: Reparte las columnas a distancias iguales. La primera cae en `desde` y la última, en `hasta`.
5: Empieza siempre con medio estanque. De los 600 años, los primeros son el viaje, y los 64 últimos, el sitio al que llega.
6: Las llaves quitan los repetidos. Se redondea porque dos números casi iguales son el mismo punto del dibujo.
7: Una pareja por columna: el `r` y sus valores.
```

```datos
[round((b - a) / (c - b), 2) for a, b, c in [(3, 3.44949, 3.54409), (3.44949, 3.54409, 3.564407), (3.54409, 3.564407, 3.568759)]] == [4.75, 4.66, 4.67] = True
len(bifurcacion(3.83, 3.84, 2)[0][1]) == 3 = True
```

## Cambiar

Para ver que el dibujo se repite por dentro hace falta una lupa. Escribe `lupa`, que recibe además `abajo` y `arriba`, y de cada columna se queda **solo con los valores que están entre esos dos**, contándolos a ellos.

```cambiar
funcion: lupa
pista: La columna ya está hecha. Antes de guardarla, hay que quedarse con los que cumplen una condición, y eso cabe en las mismas llaves.
casos: lupa(3.2, 3.3, 2, 0, 0.6) = [(3.2, [0.513]), (3.3, [0.4794])]; lupa(3.2, 3.3, 2, 0, 1) = [(3.2, [0.513, 0.7995]), (3.3, [0.4794, 0.8236])]; lupa(3.2, 3.3, 2, 0.6, 0.7) = [(3.2, []), (3.3, [])]; lupa(3.79, 4, 2, 0.7, 0.8) = [(3.79, [0.7098, 0.7504, 0.767, 0.775, 0.7791, 0.7807]), (4.0, [])]; lupa(3.84, 3.845, 2, 0.4, 0.6) = [(3.84, [0.488]), (3.845, [0.4718, 0.5009])]; lupa(2, 2.5, 2, 0.5, 0.6) = [(2.0, [0.5]), (2.5, [0.6])]
```

```inicio
def lupa(desde, hasta, columnas, abajo, arriba):
    mapa = []
    for i in range(columnas):
        r = desde + (hasta - desde) * i / (columnas - 1)
        ultimos = logistico(r, 0.5, 600)[-64:]
        mapa.append((r, sorted({round(x, 4) for x in ultimos})))
    return mapa
```

```solucion
def lupa(desde, hasta, columnas, abajo, arriba):
    mapa = []
    for i in range(columnas):
        r = desde + (hasta - desde) * i / (columnas - 1)
        ultimos = logistico(r, 0.5, 600)[-64:]
        mapa.append((r, sorted({round(x, 4) for x in ultimos if abajo <= round(x, 4) <= arriba})))
    return mapa
```

Entre 3,84 y 3,857, y con los valores de 0,44 a 0,56, se ve el árbol entero otra vez, cabeza abajo: uno, dos, cuatro, caos. Y dentro de ese hay otro. Pruébalo en el laboratorio, con la gráfica de [Cosas que cambian](movimiento).

## Llevar al límite

```limite
bifurcacion(3, 4, 1) = ZeroDivisionError | Correcto. Con una sola columna no hay huecos que repartir, y avisa.
[(r, len(valores)) for r, valores in bifurcacion(3.4, 3.45, 2)] = [(3.4, 2), (3.45, 8)] | Falla. Con 3,45 son cuatro, y salen ocho. Está recién partido, y tarda tanto en calmarse que con 600 años no le llega.
bifurcacion(3.9, 4, 2)[-1] = (4.0, [0.0]) | Falla. Con 4 tendría que salir la nube más grande de todas. Pero se empieza con medio estanque: se llena del todo, y al año siguiente ya no queda ni un pez.
```

```arreglo
caso: [(r, len(valores)) for r, valores in bifurcacion(3.4, 3.45, 2)]
pista: ¿Cuántos años hay que esperar? Depende de la columna, y no se sabe antes. ¿En qué se nota que se ha esperado poco?
idea: Esperar cuatro veces más y volver a contar. Si ahora salen menos valores, es que no se había calmado, y se vuelve a probar con cuatro veces más. Cuando ya no bajan, se acabó.
prueba: [(r, len(valores)) for r, valores in bifurcacion_con_paciencia(3.4, 3.45, 2)] = [(3.4, 2), (3.45, 4)]; [(r, len(valores)) for r, valores in bifurcacion_con_paciencia(2.8, 3.2, 2)] = [(2.8, 1), (3.2, 2)]
cuesta: Donde hay calma, cada columna se hace al menos dos veces. Y justo encima de un corte, como en el 3, no se calma ni en diez mil años: se queda en tres valores pegados.
```

```arreglado
bifurcacion_con_paciencia
```

```arreglo
caso: bifurcacion(3.9, 4, 2)[-1]
pista: El problema no está en el 4, sino en por dónde se empieza. ¿Qué tiene de especial la mitad justa?
idea: Empezar por otro sitio, que se pueda elegir. Casi cualquiera sirve. La mitad es uno de los pocos que acaban en 0.
prueba: [(r, len(valores)) for r, valores in bifurcacion_desde(3.9, 4, 2, 0.2)] = [(3.9, 63), (4.0, 60)]; bifurcacion_desde(3.2, 3.3, 2, 0.2) = [(3.2, [0.513, 0.7995]), (3.3, [0.4794, 0.8236])]
cuesta: Hay que elegir. Y para saber que no has elegido otro sitio raro, lo mejor es probar con dos y ver si sale lo mismo.
```

```arreglado
bifurcacion_desde
```

**Ya sabes** mirar qué hace un programa con todos los valores de un dato a la vez, y desconfiar de los números redondos: son los que menos se parecen a los demás.

**Hoy** se hacen mapas así al estudiar cosas que cambian de golpe: con cuánto viento empieza a vibrar un puente, o con qué pulso pierde el ritmo un corazón. No se busca un resultado, sino **dónde cambia de carácter**.

## Variantes

La primera hace el mismo mapa en otro orden. La segunda no lo dibuja: dice con un solo número si hay caos.

### Todas las columnas a la vez

En lugar de terminar un estanque y empezar el siguiente, pasa **un año en todos**, y luego otro.

```variante
funcion: bifurcacion_por_anos
la-oficial-usa: logistico
tipo: Otra idea
mide: veces que pasa por esa línea = 4; veces que pasa por esa línea = 6
datos: 2.8, 3.92, 15; 3.2, 3.3, 2
iguales: 0 <= desde <= 4 and 0 <= hasta <= 4 and 2 <= columnas <= 6
```

```predecir
pregunta: Con 15 columnas, ¿cuántos números guarda a la vez para saber cómo está cada estanque?
respuesta: 15
comprobar: da len(bifurcacion_por_anos(2.8, 3.92, 15))
si 600: Esos son los años. Solo se acuerda del último.
si 9000: Eso es todo lo que calcula, pero no lo guarda.
pista: Mira cuántos números tiene la lista `peces`.
explicacion: Uno por columna. La oficial guarda los 600 años de una columna y los tira. Esta guarda un año de todas.
```

Calculan los mismos años: 600 veces con 15 columnas son los 9000 de la otra. Aquí no se gana nada. Pero en este orden, la línea 6 hace **la misma cuenta con muchos números a la vez**, y eso es justo lo que sabe hacer NumPy. Muchas veces, para ir más deprisa no hay que cambiar las cuentas, sino el orden.

### Un número que dice si hay caos

Hay caos si dos comienzos casi iguales se separan. Así que se mide eso: por cuánto se multiplica, cada año, una diferencia pequeñísima. La derivada lo dice: `r * (1 - 2 * x)`. Si es mayor que 1, sin mirar el signo, se separan. Si es menor, se juntan. Cada año multiplica lo que dejó el anterior, y hay que hacer la media de muchos años. Con logaritmos, multiplicar se convierte en sumar, y la media es la de siempre.

```variante
funcion: desorden
tipo: Otra idea
llama: desorden(desde)
con: logistico
la-oficial-usa: logistico
mide: años que calcula = 4; años que calcula = 4
datos: 3.9, 4, 2; 3.2, 4, 2
iguales: 1.2 < desde < 2.9 and 2 <= columnas <= 4
compara: (otra > 0) == (len(una[0][1]) > 10)
```

```predecir
pregunta: Devuelve un número mayor que 0 si hay caos. De estos cinco, ¿en cuántos sale mayor que 0: 2,8; 3,2; 3,7; 3,84 y 3,9?
respuesta: 2
comprobar: da sum(desorden(r) > 0 for r in (2.8, 3.2, 3.7, 3.84, 3.9))
si 3: ¿Te acuerdas del claro? Con 3,84 hay tres valores, y se repiten.
si 1: Hay caos en 3,9, y en otro más.
pista: ¿Con cuáles no se repite nunca?
explicacion: En 3,7 y en 3,9. Con 3,84 está rodeado de caos, pero acaba en tres valores, y el número sale negativo.
```

Se llama **exponente de Lyapunov**, y dice más que el dibujo: con 3,9 sale 0,47, así que cada año el error se multiplica por 1,6. De ahí se saca para cuántos años vale una previsión sin tener que probarla.

```python-nuevo
`math.log()`: El logaritmo natural: a qué hay que elevar *e* para que salga ese número. Es el camino de vuelta de `math.exp()`.
```

```datos
[desorden(r) > 0 for r in (1.5, 2.8, 3.2, 3.5, 3.84, 3.7, 3.9)] == [len(bifurcacion(r, 4, 2)[0][1]) > 10 for r in (1.5, 2.8, 3.2, 3.5, 3.84, 3.7, 3.9)] = True
round(desorden(3.9), 2) = 0.47
round(math.exp(desorden(3.9)), 1) = 1.6
```

### Cuál usar

| Si… | Usa |
|---|---|
| Quieres ver el mapa | `bifurcacion` |
| Te importa exactamente dónde se parte | `bifurcacion_con_paciencia`, un arreglo de «Llevar al límite» |
| Llegas hasta 4, o no te fías de empezar por la mitad | `bifurcacion_desde`, el otro |
| Lo vas a pasar a NumPy, o a una tarjeta gráfica | `bifurcacion_por_anos`, que ya va en ese orden |
| Solo necesitas saber si hay caos, y cuánto | `desorden` |

## En la práctica

### Lo que se usa

NumPy, y otra vez **la misma función de siempre**. A `logistico` se le da un arreglo con todos los `r` en lugar de uno, y calcula todas las columnas a la vez:

```python
import numpy as np

r = np.linspace(2.8, 3.92, 15)
ultimos = np.array(logistico(r, 0.5, 600)[-64:]).round(4)
print(ultimos.shape)
for i in [0, 5, 9, 13]:
    print(f"{r[i]:.2f}: {len(np.unique(ultimos[:, i]))} valores")
```

```salida
(64, 15)
2.80: 1 valores
3.20: 2 valores
3.52: 4 valores
3.84: 3 valores
```

```python-nuevo
`np.linspace()`: Números a distancias iguales, del primero al último. Salió con los trapecios, y es la línea 4 de la oficial.
`np.unique()`: Los valores distintos de un arreglo, en orden. Es lo que aquí hace el conjunto.
```

Son 64 filas, una por año, y 15 columnas, una por estanque. Para dibujarlo está la receta de [Cosas que cambian](movimiento), en Consulta.

### Qué hace distinto

Es el orden de `bifurcacion_por_anos`: cada año se calcula en todas las columnas de una pasada. Una tarjeta gráfica hace lo mismo con una columna en cada uno de sus miles de núcleos. Por eso estos dibujos, que en 1975 costaban una tarde, hoy se mueven en directo.

### Cuánto se gana

```ventaja
pregunta: Un mapa de mil columnas. ¿Cuánto más rápido será hacerlas todas a la vez?
una: [round(logistico(r, 0.5, 600)[-1], 4) for r in erres]
otra: logistico(np.array(erres), 0.5, 600)[-1].round(4)
crece: columnas
con: 10, 100, 1000
hasta: 5000
importa: import numpy as np
prepara: erres = np.linspace(2.8, 3.92, n).tolist()
da: 2 a 200
al crecer: se dispara
explicacion: Con diez columnas gana la tuya: seiscientas llamadas a NumPy para diez números no compensan. Con cien ya se ha dado la vuelta. Y el dibujo de una pantalla entera tiene más de mil.
```

### Qué límites quita

```destinos
[(r, len(valores)) for r, valores in bifurcacion(3.4, 3.45, 2)] = [(3.4, 2), (3.45, 8)] → [len(np.unique(columna)) for columna in np.array(logistico(np.array([3.4, 3.45]), 0.5, 600)[-64:]).round(4).T] = [2, 8] | Sigue | NumPy va más deprisa, pero espera los mismos años. Como sobra tiempo, se le pueden pedir diez mil.
bifurcacion(3.9, 4, 2)[-1] = (4.0, [0.0]) → float(logistico(np.float64(4), 0.5, 600)[-1]) = 0.0 | Sigue | El que elige por dónde se empieza eres tú.
```

### Una costumbre: primero, en pequeño

Un mapa de verdad tiene mil columnas, y puede tardar. Si hay un fallo, te enteras al final. Así que antes de lanzarlo se hace uno diminuto, con valores **de los que ya sabes la respuesta**:

```python
for r, valores in bifurcacion(3.1, 3.5, 3):
    print(f"{r:.1f}: {valores}")
```

```salida
3.1: [0.558, 0.7646]
3.3: [0.4794, 0.8236]
3.5: [0.3828, 0.5009, 0.8269, 0.875]
```

Dos, dos y cuatro. Eso ya lo sabías, así que te puedes fiar. Y de paso sirve para echar cuentas: si tres columnas tardan un milisegundo, mil tardarán un tercio de segundo, y un millón, cinco minutos. Mejor saberlo antes de darle a «Ejecutar» que después.

Vale para todo lo que tarda: un archivo enorme, mil correos, una copia de seguridad. Primero con tres, se mira, y después con todos.

### Cuándo escribir la tuya

El mapa, siempre: no hay ninguna librería que lo traiga, porque cada uno quiere el de su problema. Lo que se aprovecha es la forma de hacerlo: una función que simula, un bucle que cambia un dato, y un dibujo.

## Resolver

Cuatro problemas, de menos a más, y al final una función con un fallo, para romperla. No hacen falta para seguir.

### Entre qué valores se mueve

Aunque no se repita nunca, un estanque en pleno caos no pasa por cualquier sitio: ni se llena del todo ni se vacía. Escribe `entre_que_valores`, que recibe `r` y devuelve el menor y el mayor de los últimos 400 años, después de haber pasado 1000 en total. Empieza con medio estanque, y redondea los dos a tres decimales.

```problema
clase: Usarlo
casos: entre_que_valores(3.9) = (0.095, 0.975); entre_que_valores(3.2) = (0.513, 0.799); entre_que_valores(2.8) = (0.643, 0.643); entre_que_valores(3.5) = (0.383, 0.875)
pista: Este código también cuenta el viaje, desde el primer año. ¿Con cuáles hay que quedarse?
pista: Los últimos 400 de una lista son `lista[-400:]`. Y no hace falta ningún bucle: `min` y `max` lo hacen.
```

```empieza
def entre_que_valores(r):
    camino = logistico(r, 0.5, 1000)
    return round(min(camino[:400]), 3), round(max(camino[:400]), 3)
```

```resuelto
def entre_que_valores(r):
    ultimos = logistico(r, 0.5, 1000)[-400:]
    return round(min(ultimos), 3), round(max(ultimos), 3)
```

Con 3,9, lo más que llega a haber es 0,975: es `3.9 / 4`, lo que sale del mejor año posible. Y lo menos es lo que viene justo después. Ni el caos se salta esas dos rayas.

### Los claros del caos

Escribe `zonas_tranquilas`, que recibe desde dónde, hasta dónde y cuántas columnas, y devuelve los `r`, redondeados a tres decimales, en los que el estanque acaba en **ocho valores o menos**.

```problema
clase: Usarlo
casos: zonas_tranquilas(3.6, 3.9, 31) = [3.63, 3.74, 3.83, 3.84]; zonas_tranquilas(2.8, 3.2, 3) = [2.8, 3.2]; zonas_tranquilas(3.5, 3.56, 8) = [3.5, 3.509, 3.517, 3.526, 3.534, 3.551, 3.56]; zonas_tranquilas(3.001, 3.2, 2) = [3.2]
pista: Este código devuelve todas las columnas. ¿Cómo se sabe en cuántos valores acaba cada una?
pista: `bifurcacion` da parejas: el `r` y su lista de valores. Quédate con las que tengan `len(valores) <= 8`.
```

```empieza
def zonas_tranquilas(desde, hasta, columnas):
    return [round(r, 3) for r, valores in bifurcacion(desde, hasta, columnas)]
```

```resuelto
def zonas_tranquilas(desde, hasta, columnas):
    mapa = bifurcacion(desde, hasta, columnas)
    return [round(r, 3) for r, valores in mapa if len(valores) <= 8]
```

Con 31 columnas salen cuatro, de tres claros: 3,83 y 3,84 son el mismo. Con más columnas saldrían más, y cada vez más estrechos. Está demostrado que hay infinitos, y que entre dos trozos de caos, por juntos que estén, siempre hay alguno.

### Dónde se parte

En algún sitio entre 2,8 y 3,3, el estanque pasa de un valor a dos. Escribe `donde_se_parte`, que recibe dos valores de `r` y `cuantos`, y busca dónde deja de acabar en `cuantos` valores. En `desde` acaba en esos o menos, y en `hasta`, en más. Parte el trozo por la mitad veinte veces. Para contar, deja pasar 5000 años, mira los 64 últimos y redondea a **dos** decimales.

```problema
clase: Darle la vuelta
casos: round(donde_se_parte(2.8, 3.3, 1), 2) = 3.0; round(donde_se_parte(3.3, 3.5, 2), 2) = 3.45; round(donde_se_parte(3.5, 3.555, 4), 3) = 3.544; round(donde_se_parte(3, 3.2, 1), 2) = 3.0; round(donde_se_parte(2, 3.5, 2), 2) = 3.45
pista: Este código prueba una sola vez, en medio. ¿Hacia qué mitad hay que ir según lo que salga?
pista: Es la bisección, con otra pregunta. Si en medio acaba en más de `cuantos`, ya se ha partido: el sitio está a la izquierda, y `hasta` pasa a ser el medio. Si no, lo es `desde`.
```

```empieza
def donde_se_parte(desde, hasta, cuantos):
    medio = (desde + hasta) / 2
    return medio
```

```resuelto
def donde_se_parte(desde, hasta, cuantos):
    for _ in range(20):
        medio = (desde + hasta) / 2
        valores = {round(x, 2) for x in logistico(medio, 0.5, 5000)[-64:]}
        if len(valores) > cuantos:
            hasta = medio
        else:
            desde = medio
    return desde
```

La bisección no necesita una función con números: le basta con una pregunta de sí o no que cambie de respuesta una sola vez. Aquí la pregunta es «¿ya se ha partido?».

### Dónde empieza el caos

Los cortes vienen cada vez más juntos. Cada hueco es unas cuantas veces más corto que el anterior, siempre las mismas. Escribe `donde_empieza_el_caos`, que recibe una lista con los cortes que se conocen, tres o más, y calcula **dónde se amontonan todos los que faltan**. Usa los tres últimos para saber cuántas veces se acorta cada hueco, y ve sumando huecos hasta que midan menos de una diezmillonésima.

```problema
clase: Combinarlo
casos: round(donde_empieza_el_caos([3, 3.44949, 3.54409]), 3) = 3.569; round(donde_empieza_el_caos([3, 3.44949, 3.54409, 3.564407]), 5) = 3.56996; round(donde_empieza_el_caos([0, 1, 1.5]), 5) = 2.0; round(donde_empieza_el_caos([5, 8, 9]), 5) = 9.5
pista: Este código solo suma un hueco, igual que el último. ¿Cuánto mide el siguiente?
pista: Con los tres últimos, `a`, `b` y `c`, cada hueco es `(b - a) / (c - b)` veces más corto. Empieza con el hueco `c - b` en el sitio `c`. En cada vuelta, divide el hueco y súmalo.
```

```empieza
def donde_empieza_el_caos(cortes):
    b, c = cortes[-2:]
    return c + (c - b)
```

```resuelto
def donde_empieza_el_caos(cortes):
    a, b, c = cortes[-3:]
    veces = (b - a) / (c - b)
    hueco, sitio = c - b, c
    while hueco > 0.0000001:
        hueco = hueco / veces
        sitio = sitio + hueco
    return sitio
```

Con cuatro cortes sale 3,56996, y el valor bueno es 3,569946. Se ha calculado dónde acaba una lista infinita mirando solo los últimos cortes. Es lo que hacía Feigenbaum con su calculadora: no esperar al siguiente corte, sino adivinarlo.

```datos
round(3.569945672, 6) = 3.569946
```

### Con cien años basta

A quien la escribió le pareció que 600 años eran muchos. Con cien va seis veces más deprisa. En los tres casos de abajo sale exactamente lo mismo.

```rompe
casos: bifurcacion(2, 2.5, 2) = [(2.0, [0.5]), (2.5, [0.6])]; bifurcacion(3.2, 3.3, 2) = [(3.2, [0.513, 0.7995]), (3.3, [0.4794, 0.8236])]; bifurcacion(3.5, 3.51, 2) = [(3.5, [0.3828, 0.5009, 0.8269, 0.875]), (3.51, [0.3777, 0.5067, 0.825, 0.8773])]
rompe: 2.9, 3.1, 2
vale: 0 <= desde < hasta <= 4 and isinstance(columnas, int) and 2 <= columnas <= 30 | Va de 0 a 4, de menos a más, y con entre 2 y 30 columnas.
pista: Los tres casos se calman enseguida. ¿Dónde tarda más en calmarse?
pista: Cerca de un corte. El primero está en 3: prueba justo antes o justo después.
```

```rota
def bifurcacion(desde, hasta, columnas):
    mapa = []
    for i in range(columnas):
        r = desde + (hasta - desde) * i / (columnas - 1)
        ultimos = logistico(r, 0.5, 100)[-64:]
        mapa.append((r, sorted({round(x, 4) for x in ultimos})))
    return mapa
```

Cuanto más cerca de un corte, más tarda. Le pasa a la función rota y también a la buena, solo que un poco más allá: no hay un número de años que valga para todo. Los que estudian el clima buscan eso mismo: si algo tarda cada vez más en volver a su sitio, es que está **a punto de cambiar**.
