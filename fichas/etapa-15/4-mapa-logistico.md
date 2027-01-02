# Mapa logístico
funcion: logistico
entradas: r = 2.8, x = 0.2, pasos = 20
columnas: x
ademas: logistico(r, x + 0.001, pasos)
resumen: Una cuenta de una línea, repetida año tras año. No hay azar, y aun así puede no haber quien la prediga.
aprendes: a distinguir lo que no se puede saber de lo que es al azar.
siguiente: Con unos valores el estanque se calma, con otros va y viene, y con otros se vuelve loco. En la próxima, todos a la vez en un solo dibujo.

## A mano

En un estanque crían los peces una vez al año. Si hay pocos, sobra comida y crían mucho. Si hay muchos, no hay para todos, y al año siguiente quedan pocos.

Se mide con un número entre 0 y 1: **qué parte del estanque está llena**. Cuántos habrá el año que viene depende de dos cosas a la vez, y se multiplican:

- cuántos hay para criar, `x`;
- cuánto sitio queda libre, `1 - x`.

Y todo, por un número que dice lo bien que crían, `r`. Con 2,5 y el estanque lleno en 0,2, o sea, doscientos peces donde caben mil:

1. El primer año: 2,5 × 0,2 × 0,8 = **0,4**.
2. El segundo: 2,5 × 0,4 × 0,6 = **0,6**.
3. El tercero: 2,5 × 0,6 × 0,4 = **0,6**.

Y ahí se queda para siempre. Ha encontrado su sitio. ¿Pasará siempre? Prueba a cambiar cuánto crían. Cada pez del dibujo son diez:

```dibujo
peces
```

Con 3,2 no se queda en un número, sino en dos: un año bueno, uno malo. Y con 3,9, en ninguno.

**Ahora tú.** Con `r` en 3 y el estanque medio lleno, ¿cuánto habrá dentro de dos años?

```respuesta
El primer año, 3 × 0,5 × 0,5 = 0,75. El segundo, 3 × 0,75 × 0,25 = **0,5625**. Ha subido y después ha bajado.
```

```datos
[round(x, 3) for x in logistico(2.5, 0.2, 3)] == [0.2, 0.4, 0.6, 0.6] = True
logistico(3, 0.5, 2) == [0.5, 0.75, 0.5625] = True
[round(x, 2) for x in logistico(3.2, 0.2, 60)[-4:]] == [0.51, 0.8, 0.51, 0.8] = True
```

## Predecir

Aquí no hay pasitos ni un ritmo: se pasa de un año al siguiente **de un salto**. Por eso el bucle es más corto que el de Euler.

```partes
2: La lista empieza con este año
3: Una vuelta por año
4: Cuántos habrá el año que viene
5: Lo apunta
```

```predecir
pregunta: El estanque está lleno del todo: caben mil peces y hay mil. Con `r` en 4, ¿cuántos habrá el año que viene?
respuesta: 0
comprobar: da round(1000 * logistico(4, 1, 1)[-1])
si 1000: ¿Cuánto sitio libre queda para los que nazcan?
si 4000: Falta la otra parte de la cuenta, la del sitio que queda.
pista: `x` vale 1. ¿Cuánto vale `1 - x`?
explicacion: 4 × 1 × 0. No queda sitio ni comida para nadie. El peor año es el que viene después del mejor.
```

```predecir
pregunta: Con `r` en 4 y medio estanque, ¿cuántos peces, de mil, habrá dentro de **un** año?
respuesta: 1000
comprobar: da round(1000 * logistico(4, 0.5, 1)[-1])
si 500: Eso es lo que hay ahora.
si 0: Eso es lo que habrá al otro año, cuando esté lleno.
si 2000: Falta multiplicar por el sitio libre, que es la mitad.
pista: 4 × 0,5 × 0,5.
explicacion: Se llena del todo. Con medio estanque hay muchos para criar y mucho sitio: no se puede hacer más. Por eso 4 es el `r` más grande que tiene sentido.
```

```repaso
pregunta: Crían a {r}, y el estanque está lleno en {x}. Si caben mil peces, ¿cuántos habrá el año que viene?
comprobar: da round(1000 * logistico({r}, {x}, {pasos})[-1])
con: 2, 0.5, 1; 3, 0.5, 1; 2, 0.1, 1; 3, 0.2, 1; 4, 0.1, 1; 2.5, 0.2, 1; 3, 0.1, 1; 4, 0.2, 1
pista: Lo que crían, por lo que hay, por el sitio que queda.
explicacion: {r} × {x} × (1 − {x}), y por mil. Si hay muchos, el sitio que queda es poco, y al revés.
```

## Ejecutar

Arriba, los años. La línea gris es **otro estanque igual**, que empezó con un pez más de cada mil. Debajo, la curva que dice qué año viene después de cada uno.

```frases
2: Este año el estanque está lleno en {x}. Es lo primero que se apunta.
3 si veces[3] == 1: Empieza la cuenta.
3 si veces[3] > pasos: Ya han pasado los {pasos} años.
3: Han pasado {len(camino) - 1}. ¿Queda otro?
4: Este año hay {round(x, 3)}, y queda libre {round(1 - x, 3)}. ¿Cuántos habrá el que viene?
5: Son {round(x, 3)}. Se apunta.
6: Ya están todos.
fin: Devuelve {valor}. El último año, {round(valor[-1], 3)}.
```

```pregunta
4 si veces[4] in (1, 3): Este año hay {round(x, 3)}. ¿El año que viene habrá más o menos?
opciones: {["Más", "Igual", "Menos"]}
respuesta: {"Igual" if r * x * (1 - x) == x else "Más" if r * x * (1 - x) > x else "Menos"}
comprobar: {"Igual" if x == camino[-1] else "Más" if x > camino[-1] else "Menos"}
acierto: Sí: {round(r * x * (1 - x), 3)}.
fallo: No. Son {round(r * x * (1 - x), 3)}: {r} × {round(x, 3)} × {round(1 - x, 3)}.
```

Con 2,8 se calma. Sube la barra poco a poco. ¿En qué momento deja de quedarse quieto? ¿Y a partir de cuándo se separa el otro estanque?

## Entender

**Por qué se calma o no.** Si hay de menos, al año siguiente hay más, y si hay de más, menos. Siempre tira hacia el mismo sitio. Lo que cambia con `r` es la fuerza con la que tira. Con poca, llega. Con mucha, **se pasa**, y al año siguiente se pasa hacia el otro lado. Como quien busca la temperatura de la ducha abriendo y cerrando de golpe.

**Por qué no se puede predecir.** No hay nada al azar: con el mismo comienzo sale siempre lo mismo. El problema es que el comienzo nunca se sabe del todo. Con 3,9, dos estanques que se diferencian en un pez de cada mil van juntos siete años, y al octavo ya no se parecen. ¿Y si se mide mil veces mejor? Se ganan catorce años más. Y otras mil veces, once más. **Medir mil veces mejor solo alarga un poco la previsión.**

A eso se le llama **caos**: reglas fijas, y una diferencia pequeñísima que crece hasta ocuparlo todo.

**De dónde sale.** La idea es de Pierre-François Verhulst, hacia 1840, y hablaba de personas. Lo del caos lo contó el biólogo Robert May en 1976. Estaba tan sorprendido de que una cuenta así de corta hiciera eso que acabó pidiendo que se enseñara pronto a todo el mundo, aunque fuera con una calculadora.

```lineas
1: Lo bien que crían, qué parte está llena y cuántos años.
2: La lista empieza con lo que hay ahora.
3: Una vuelta por año. El guion bajo dice que no importa por cuál va.
4: Lo que crían, por lo que hay, por el sitio que queda. Solo hace falta saber el año de antes.
5: Se guarda.
6: Todos los años, en orden. Uno más que `pasos`.
```

```datos
[next(i for i in range(200) if abs(logistico(3.9, 0.2, i)[-1] - logistico(3.9, 0.2 + d, i)[-1]) > 0.1) for d in (0.001, 0.000001, 0.000000001)] == [8, 22, 33] = True
```

## Cambiar

Mide lo anterior. Escribe `cuando_se_separan`, que recibe `r`, cómo empieza un estanque, cómo empieza el otro y cuántos años mirar. Devuelve **el primer año en que se diferencian en más de 0,1**. Si no pasa en esos años, devuelve los que ha mirado.

```cambiar
funcion: cuando_se_separan
pista: Hay que llevar los dos a la vez, y mirar cuánto se separan antes de pasar al año siguiente. `abs` te da la diferencia sin signo.
casos: cuando_se_separan(3.9, 0.2, 0.201, 100) = 8; cuando_se_separan(3.9, 0.2, 0.200001, 100) = 22; cuando_se_separan(3.7, 0.2, 0.201, 100) = 14; cuando_se_separan(2.8, 0.2, 0.201, 100) = 100; cuando_se_separan(3.9, 0.2, 0.5, 100) = 0
```

```inicio
def cuando_se_separan(r, x, otro, pasos):
    for i in range(pasos):
        x = r * x * (1 - x)
    return pasos
```

```solucion
def cuando_se_separan(r, x, otro, pasos):
    for i in range(pasos):
        if abs(x - otro) > 0.1:
            return i
        x = r * x * (1 - x)
        otro = r * otro * (1 - otro)
    return pasos
```

Con 2,8 no se separan nunca: al contrario, la diferencia desaparece. Dos estanques que empiecen distintos acaban iguales. La misma función, con otro número, hace lo contrario.

## Llevar al límite

```limite
[round(x, 3) for x in logistico(0.8, 0.5, 4)] = [0.5, 0.2, 0.128, 0.089, 0.065] | Correcto. Si crían a menos de 1, cada año hay menos, y se acaban.
logistico(4, 0.5, 3) = [0.5, 1.0, 0.0, 0.0] | Correcto. Un año perfecto lo llena del todo, y no queda nada para el siguiente.
[round(x, 2) for x in logistico(4.5, 0.5, 3)] = [0.5, 1.12, -0.63, -4.65] | Falla. Con más de 4 se pasa de 1, y al año siguiente hay menos peces que ninguno.
round(logistico(3.9, 0.2, 100)[-1], 2) = 0.93 | Falla. De verdad es 0,45. Cada año redondea en la última cifra, la dieciséis, y al cabo de setenta años ese error lo ocupa todo.
```

```arreglo
caso: [round(x, 2) for x in logistico(4.5, 0.5, 3)]
pista: Lo que falla es el `1 - x`, que puede ser negativo. ¿Qué cuenta se hace cada vez más pequeña sin llegar nunca a 0?
idea: Cambiar de fórmula. Una potencia con el exponente negativo es muy pequeña, pero nunca baja de 0. Si hay de más, quedan poquísimos, y no menos que ninguno. La inventó William Ricker en 1954, contando salmones.
prueba: [round(x, 2) for x in ricker(4.5, 0.5, 6)] = [0.5, 4.74, 0.0, 0.0, 0.0, 0.17, 7.07]; min(ricker(4.5, 0.5, 200)) > 0 = True
cuesta: Ya no es una parte del estanque: 1 es lo que cabe a gusto, y algunos años se pasa de largo. Y también es caótica, con otros valores de `r`.
```

```arreglado
ricker
```

```python-nuevo
`math.exp()`: El número *e*, 2,718…, elevado a lo que se le diga. Da 1 con 0, mucho con un número grande, y casi 0 con uno negativo. Menos de 0, nunca. Con uno muy negativo, como −800, Python ya no distingue y da 0.
```

```arreglo
caso: round(logistico(3.9, 0.2, 100)[-1], 2)
pista: Cada año se pierden cifras buenas. ¿Y si se empezara con muchas más?
idea: Hacer la cuenta con `Decimal`, que tiene las cifras que se le pidan. Con cien, aunque se pierdan unas pocas cada diez años, al final quedan de sobra.
prueba: round(logistico_con_cifras(3.9, 0.2, 100, 100)[-1], 2) = 0.45; round(logistico_con_cifras(3.9, 0.2, 100, 50)[-1], 2) = 0.45; round(logistico_con_cifras(3.9, 0.2, 100, 16)[-1], 2) == 0.45 = False
cuesta: Hay que saber cuántas cifras pedir, y para el doble de años, el doble de cifras. Y solo arregla la cuenta: si el comienzo está mal medido, da igual.
```

```arreglado
logistico_con_cifras
```

```python-nuevo
`with localcontext(prec=cifras):`: Las cuentas de `Decimal` que van dentro se hacen con esas cifras. Al salir, todo vuelve a como estaba.
```

**Ya sabes** que «no hay azar» y «se puede predecir» son dos cosas distintas, y que en una cuenta así los redondeos no se compensan: crecen.

**Hoy** por esto la previsión del tiempo vale para una semana larga y no para un mes, por muchos satélites que haya. Y por esto un generador de azar de un ordenador puede ser una cuenta fija: a simple vista no se distingue. Para guardar un secreto no vale, como se vio con el póker de la etapa 14.

## Variantes

Una hace lo mismo escrito de otra manera, y enseña algo que no se esperaba nadie. La otra ni siquiera simula.

### La misma cuenta, multiplicada

Según las reglas de siempre, `r * x * (1 - x)` y `r * x - r * x * x` son lo mismo.

```variante
funcion: logistico_restando
tipo: Escrita de otra forma
mide: años que calcula = 4; años que calcula = 4
datos: 2.8, 0.2, 20; 3.9, 0.2, 100
iguales: 0 <= x <= 1 and pasos <= 30
margen: 0.000001
```

```predecir
pregunta: ¿Cuántas multiplicaciones hace en 10 años?
respuesta: 30
comprobar: da 3 * (len(logistico_restando(3, 0.5, 10)) - 1)
si 20: Esas son las de la oficial, que hace dos cada año.
si 10: Cuenta los asteriscos de la línea 4.
pista: ¿Cuántos `*` hay en la línea que se repite?
explicacion: Tres cada año, una más que la oficial. Y una resta, como ella.
```

Para una persona, son la misma cuenta. Para un ordenador, no: redondea en sitios distintos. Con 3,9, hasta el año 50 dan lo mismo. En el 70, una dice 0,91 y la otra, 0,26. **Las dos están mal**: con cifras de sobra sale 0,38. Si dos maneras de hacer la misma cuenta no coinciden en una cifra, esa cifra no vale. Aquí no coinciden ni en la primera.

```datos
[round(f(3.9, 0.2, 70)[-1], 2) for f in (logistico, logistico_restando)] == [0.91, 0.26] = True
round(logistico_con_cifras(3.9, 0.2, 70, 100)[-1], 2) = 0.38
[round(f(3.9, 0.2, 50)[-1], 2) for f in (logistico, logistico_restando)] == [0.37, 0.37] = True
```

### Dónde se queda, sin simular

Si se queda quieto, es porque el año que viene hay lo mismo que este: `x = r * x * (1 - x)`. Quitando la `x` de los dos lados, `1 = r * (1 - x)`. Y de ahí se saca.

```variante
funcion: donde_se_queda
tipo: Otra idea
llama: donde_se_queda(r)
mide: cuentas de años = 4; cuentas de años = 2
datos: 2.8, 0.2, 20; 2.8, 0.2, 200
iguales: 1.4 <= r <= 2.6 and 0.1 <= x <= 0.9 and pasos >= 20
compara: abs(una[-1] - otra) < 0.001
```

```predecir
pregunta: Con `r` en 4, ¿cuántos peces, de mil, dice que habrá al final?
respuesta: 750
comprobar: da round(1000 * donde_se_queda(4))
si 1000: Se llena un año, pero no se queda ahí.
si 250: Eso es 1 entre 4. Falta restárselo a 1.
pista: 1 menos 1 entre 4.
explicacion: 1 − 0,25. Y es verdad que con 750 justos se quedaría en 750. Pero con 751 no, y cada año estaría más lejos.
```

Es una sola cuenta, da igual para cuántos años. Lo que no dice es **si llega**. Una bola en lo alto de una colina también está quieta, mientras nadie la toque. Hasta 3, el sitio es un valle. A partir de 3, una colina. Para saber cuál de las dos cosas es, hay que simular.

### Cuál usar

| Si… | Usa |
|---|---|
| Quieres ver qué pasa año a año | `logistico` |
| Crían a menos de 3 y solo te importa el final | `donde_se_queda` |
| Son peces de verdad, y los números no pueden ser negativos | `ricker`, un arreglo de «Llevar al límite» |
| Importa el año 100, y el comienzo es exacto | `logistico_con_cifras`, el otro |
| Quieres saber si te puedes fiar de un resultado | `logistico_restando`, y mira si da lo mismo que la oficial |

## En la práctica

### Lo que se usa

Nadie usa una librería para esto: es una línea. Lo que se hace es **no fiarse de un solo comienzo**. Se prueba con mil que se parecen al que se ha medido, y se mira cuánto se separan. Con NumPy van todos a la vez, y la función no cambia:

```python
import numpy as np

azar = np.random.default_rng(1)
peces = 0.2 + azar.random(1000) / 1000
camino = logistico(3.9, peces, 20)
for ano in [0, 5, 10, 15]:
    print(f"Año {ano}: entre {camino[ano].min():.2f} y {camino[ano].max():.2f}")
```

```salida
Año 0: entre 0.20 y 0.20
Año 5: entre 0.54 y 0.57
Año 10: entre 0.10 y 0.24
Año 15: entre 0.10 y 0.97
```

```python-nuevo
`.min()`: El más pequeño de un arreglo.
`.max()`: El más grande.
```

Al principio todos dicen lo mismo: te puedes fiar. En el año 15 ya puede pasar cualquier cosa. Así **el propio programa dice hasta cuándo vale**.

Y si el comienzo se sabe exacto y lo que falla son los redondeos, están los `Decimal`. La función tampoco cambia:

```python
from decimal import Decimal

print(round(logistico(3.9, 0.2, 100)[-1], 2))
print(round(logistico(Decimal("3.9"), Decimal("0.2"), 100)[-1], 2))
```

```salida
0.93
0.45
```

### Qué hace distinto

No da una respuesta, sino muchas. Es lo que se hace con el tiempo: el centro europeo de predicción calcula cincuenta y una previsiones a la vez, cincuenta de ellas con el comienzo un poco cambiado. Si en cuarenta y una llueve, te dicen «80 % de probabilidad de lluvia». No es que llueva al azar. Es que no se sabe en cuál de las cincuenta y una estamos.

### Cuánto se gana

```ventaja
pregunta: Diez mil estanques, cincuenta años. ¿Cuánto más rápido será hacerlos todos juntos?
una: [round(logistico(3.5, x, 50)[-1], 6) for x in peces]
otra: logistico(3.5, np.array(peces), 50)[-1].round(6)
crece: estanques
con: 10, 100, 1000, 10000
hasta: 50000
importa: import random
importa: import numpy as np
prepara: peces = [random.uniform(0.1, 0.9) for _ in range(n)]
da: 8 a 800
al crecer: se dispara
explicacion: Con diez no compensa. Cuantos más hay, más se gana, porque las vueltas de Python son siempre cincuenta y lo demás lo hace NumPy de una pasada. Con muchísimos se queda en unas decenas de veces.
```

### Qué límites quita

```destinos
round(logistico(3.9, 0.2, 100)[-1], 2) = 0.93 → round(float(logistico(Decimal("3.9"), Decimal("0.2"), 100)[-1]), 2) = 0.45 | Desaparece | `Decimal` trae veintiocho cifras sin pedírselas, y para cien años bastan. Para doscientos, no.
[round(x, 2) for x in logistico(4.5, 0.5, 3)] = [0.5, 1.12, -0.63, -4.65] → [round(float(x), 2) for x in logistico(4.5, np.float64(0.5), 3)] = [0.5, 1.12, -0.63, -4.65] | Sigue | No es la cuenta la que está mal, sino la fórmula. Ninguna librería lo arregla.
```

### Una costumbre: guardar todas las cifras, y no las que se ven

En 1961, el meteorólogo Edward Lorenz quiso repetir un trozo de una simulación. En lugar de empezar desde el principio, copió un número del papel que había impreso: 0,506. Se fue a por un café, y a la vuelta el resultado no se parecía en nada. El ordenador tenía guardado 0,506127. El papel solo enseñaba tres cifras.

Aquí pasa lo mismo. Se para en el año 20, se apunta lo que se ve y se sigue desde ahí:

```python
camino = logistico(3.9, 0.2, 40)
visto = round(camino[20], 3)
seguido = logistico(3.9, visto, 20)
for ano in [0, 5, 10, 15]:
    print(f"Año {20 + ano}: {camino[20 + ano]:.2f} y {seguido[ano]:.2f}")
```

```salida
Año 20: 0.29 y 0.29
Año 25: 0.74 y 0.73
Año 30: 0.89 y 0.97
Año 35: 0.72 y 0.95
```

Los números se redondean **para enseñarlos**, y nunca para seguir con ellos. Al guardarlos en un archivo, tampoco. `json` escribe todas las cifras, y al leerlas vuelve exactamente el mismo número:

```python
import json

camino = logistico(3.9, 0.2, 20)
texto = json.dumps(camino[20])
print(texto)
print(json.loads(texto) == camino[20])
```

```salida
0.2925514593858962
True
```

### Cuándo escribir la tuya

Siempre: es una línea. Lo que cuesta no es programarla, sino saber hasta qué año creérsela.

## Resolver

Cuatro problemas, de menos a más, y al final una función con un fallo, para romperla. No hacen falta para seguir.

### Con permiso de pesca

Cada año, después de criar, se pesca una cantidad fija. Escribe `pescando`, que recibe lo que crían, cómo está el estanque, cuánto se pesca y cuántos años, y devuelve cómo queda al final. Si se pesca más de lo que hay, quedan 0.

```problema
clase: Usarlo
casos: round(pescando(2.8, 0.5, 0, 50), 3) = 0.643; round(pescando(2.8, 0.5, 0.2, 50), 3) = 0.5; round(pescando(2, 0.5, 0.1, 1), 3) = 0.4; pescando(2.8, 0.5, 0.3, 50) = 0; round(pescando(2.8, 0.5, 0.3, 5), 3) = 0.329
pista: Este código pesca todo al final, de una vez. ¿Cómo se adelanta un solo año?
pista: `logistico(r, x, 1)[-1]` es el año que viene. Réstale la pesca, no dejes que baje de 0, y repite.
```

```empieza
def pescando(r, x, pesca, anos):
    return logistico(r, x, anos)[-1] - pesca * anos
```

```resuelto
def pescando(r, x, pesca, anos):
    for _ in range(anos):
        x = max(0, logistico(r, x, 1)[-1] - pesca)
    return x
```

Pescando 0,2 cada año, el estanque se queda a la mitad y aguanta siempre. Con 0,3, los primeros cinco años parece que también. Después se acaba.

### Cada cuántos años se repite

Con 3,2, cada dos años vuelve a haber lo mismo. Escribe `anos_del_ciclo`, que recibe `r` y devuelve cada cuántos se repite. Empieza con medio estanque y deja pasar **mil años**, para que encuentre su ritmo. Después busca el ciclo más corto, de 1 a 100, en el que el último año se parezca al de entonces en menos de una millonésima. Si no hay ninguno, devuelve 0.

```problema
clase: Darle la vuelta
casos: anos_del_ciclo(2.8) = 1; anos_del_ciclo(3.2) = 2; anos_del_ciclo(3.5) = 4; anos_del_ciclo(3.83) = 3; anos_del_ciclo(3.74) = 5; anos_del_ciclo(3.9) = 0; anos_del_ciclo(3.583) = 24; anos_del_ciclo(2.96) = 1
pista: Este código solo mira si se parece al año de antes. ¿Y al de dos antes? ¿Y al de tres?
pista: En la lista, el último es `camino[-1]`, y el de hace `ciclo` años, `camino[-1 - ciclo]`. Prueba los ciclos en orden y devuelve el primero que sirva.
```

```empieza
def anos_del_ciclo(r):
    camino = logistico(r, 0.5, 1000)
    if abs(camino[-1] - camino[-2]) < 0.000001:
        return 1
    return 0
```

```resuelto
def anos_del_ciclo(r):
    camino = logistico(r, 0.5, 1000)
    for ciclo in range(1, 101):
        if abs(camino[-1] - camino[-1 - ciclo]) < 0.000001:
            return ciclo
    return 0
```

1, 2, 4… y de pronto 3 y 5. Entre medias hay valores que no se repiten nunca. Todo eso, puesto en orden, es el dibujo de la ficha siguiente.

### Con cuántas cifras hay que medir

Quieres saber cómo estará el estanque dentro de unos años, y nunca fallar por más de 0,1. ¿Con cuánto cuidado hay que contar los peces? Escribe `cifras_para_prever`, que recibe `r`, cómo está **de verdad** el estanque y cuántos años se quieren prever. Devuelve con cuántos decimales basta medirlo para que **ningún año** la previsión se separe más de 0,1.

```problema
clase: Darle la vuelta
casos: cifras_para_prever(3.9, 0.123456789012, 5) = 2; cifras_para_prever(3.9, 0.123456789012, 10) = 4; cifras_para_prever(3.9, 0.123456789012, 20) = 6; cifras_para_prever(3.9, 0.123456789012, 40) = 9; cifras_para_prever(2.8, 0.123456789012, 40) = 1; cifras_para_prever(0.5, 0.01, 10) = 0
pista: Este código solo mira si se ha medido bien el primer año. ¿Qué pasa en los demás?
pista: La verdad es `logistico(r, x, anos)`. La previsión, `logistico(r, round(x, cifras), anos)`. Empieza con 0 decimales y añade uno mientras en algún año se separen demasiado. `zip` los recorre a la vez.
```

```empieza
def cifras_para_prever(r, x, anos):
    cifras = 0
    while abs(x - round(x, cifras)) > 0.1:
        cifras = cifras + 1
    return cifras
```

```resuelto
def cifras_para_prever(r, x, anos):
    verdad = logistico(r, x, anos)
    cifras = 0
    while True:
        prevision = logistico(r, round(x, cifras), anos)
        if all(abs(a - b) <= 0.1 for a, b in zip(verdad, prevision, strict=True)):
            return cifras
        cifras = cifras + 1
```

Con 3,9, cada diez años más piden unas dos cifras más, y cada cifra cuesta medir diez veces mejor. Para cuarenta años habría que contar los peces con nueve decimales. Con 2,8 basta con uno, y vale para siempre.

### Lo más que se puede pescar

¿Cuánto se puede pescar cada año sin acabar con los peces? Escribe `lo_mas_que_se_puede`, que recibe `r` y prueba de centésima en centésima: 0, 0.01, 0.02… Devuelve la mayor cantidad con la que, empezando con medio estanque, **quedan peces después de doscientos años**.

```problema
clase: Combinarlo
casos: round(lo_mas_que_se_puede(2.8), 2) = 0.28; round(lo_mas_que_se_puede(2), 2) = 0.12; round(lo_mas_que_se_puede(1.5), 2) = 0.04; round(lo_mas_que_se_puede(3.5), 2) = 0.44
pista: Este código solo mira el primer año. Necesitas saber qué queda después de doscientos, y eso es el primer problema de hoy.
pista: Escribe otra vez esa función, o copia la tuya. Empieza sin pescar nada. Mientras con una centésima más todavía queden peces a los doscientos años, pesca una centésima más.
```

```empieza
def lo_mas_que_se_puede(r):
    return logistico(r, 0.5, 1)[-1]
```

```resuelto
def quedan(r, x, pesca, anos):
    for _ in range(anos):
        x = max(0, logistico(r, x, 1)[-1] - pesca)
    return x


def lo_mas_que_se_puede(r):
    pesca = 0
    while quedan(r, 0.5, pesca + 0.01, 200) > 0:
        pesca = pesca + 0.01
    return pesca
```

Con 2,8 se puede pescar 0,28 todos los años. Y con 0,29 se acaban. No hay aviso: el estanque aguanta, aguanta, y de pronto cae. Con el bacalao de Terranova pasó en 1992, después de siglos pescando: hubo que cerrar la pesca. Se volvió a abrir en 2024, con los bancos todavía lejos de lo que fueron.

### Si ya ha salido, no hace falta seguir

A quien la escribió le pareció que sobraban vueltas. Si un año sale un número que ya había salido, es que se ha quedado quieto, y se rellena el resto con ese. En los tres casos de abajo acierta.

```rompe
casos: logistico(2.5, 0.5, 2) = [0.5, 0.625, 0.5859375]; logistico(4, 0.5, 4) = [0.5, 1.0, 0.0, 0.0, 0.0]; logistico(2, 0.5, 3) = [0.5, 0.5, 0.5, 0.5]
rompe: 3.2, 0.5, 200
vale: 0 <= r <= 4 and 0 <= x <= 1 and isinstance(pasos, int) and 0 <= pasos <= 1000 | Lo que crían va de 0 a 4, el estanque, de 0 a 1, y los años son un número entero, hasta 1000.
pista: Que un número vuelva a salir no siempre quiere decir que se quede ahí. ¿Con qué `r` vuelve, se va y vuelve otra vez?
pista: Uno de los que van y vienen, como 3.2. Y déjale tiempo para que llegue a repetirse del todo: unos doscientos años.
```

```rota
def logistico(r, x, pasos):
    camino = [x]
    for _ in range(pasos):
        x = r * x * (1 - x)
        if x in camino:
            return camino + [x] * (pasos + 1 - len(camino))
        camino.append(x)
    return camino
```

La idea de no repetir trabajo era buena, y la conclusión, no: si sale un número que ya había salido, lo que se repite es **todo lo que vino después de él**, que pueden ser dos años, o cuatro. Cambiando una línea, este atajo sirve para encontrar el ciclo.
