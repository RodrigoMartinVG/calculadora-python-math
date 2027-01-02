# Derivada numérica
funcion: derivada
entradas: f = lambda t: 0.2 * t**3, x = 2, h = 1
curva: f, x - h, x + h
entera: f, x - max(2, h), x + max(2, h)
ademas: {"salen": [derivada(f, x, 10**-k) for k in range(17)], "buena": (4 * derivada(f, x, 0.0005) - derivada(f, x, 0.001)) / 3}
resumen: Dice cómo de deprisa cambia una función en un punto, mirando un poco antes y un poco después.
aprendes: a poner valores por defecto, y a no acercarte más de lo que aguantan los decimales.
siguiente: Si sabes cómo de deprisa baja una curva, puedes calcular dónde va a llegar a 0.

## A mano

Un tren sale de la estación y va cada vez más deprisa. A los `t` segundos lleva recorridos 0,2 × t × t × t metros. ¿**A qué velocidad va justo a los 2 segundos**?

La velocidad es lo que se avanza entre lo que se tarda. A los 2 segundos lleva 1,6 metros, así que la forma torpe dice 1,6 entre 2: 0,8 metros por segundo. Pero esa es la media desde que estaba parado. Ahora va mucho más deprisa.

Mirar solo ese instante tampoco sirve. En un instante se avanzan 0 metros en 0 segundos, y 0 entre 0 no da nada.

**Mira un poco antes y un poco después.** Y acércate cada vez más:

| Entre los segundos | Avanza | Tarda | Velocidad |
|---|---|---|---|
| 1 y 3 | 5,2 | 2 | 2,6 |
| 1,9 y 2,1 | 0,4804 | 0,2 | 2,402 |
| 1,99 y 2,01 | 0,0480004 | 0,02 | 2,40002 |

No hace falta seguir para saber adónde va: a los 2 segundos lleva una velocidad de 2,4 metros por segundo.

A lo deprisa que cambia algo en un punto se le llama su **derivada**. En una gráfica es la cuesta que hay ahí: cuánto sube la curva por cada paso a la derecha. Si baja, es negativa.

**Ahora tú**, en papel: ¿a qué velocidad va a los 3 segundos? Mira en el 2 y en el 4. Te tiene que salir 5,6, que ya se parece bastante a la buena, 5,4.

```respuesta
En el segundo 4 lleva 12,8 metros, y en el 2, 1,6. Avanza 11,2 en 2 segundos: **5,6**. Si miras en 2,9 y en 3,1, mucho más cerca, sale 5,402.
```

```datos
round(0.2 * 2**3, 9) = 1.6
round(0.2 * 2**3 / 2, 9) = 0.8
round(0.2 * 3**3 - 0.2, 9) = 5.2
round(0.2 * 2.1**3 - 0.2 * 1.9**3, 9) = 0.4804
round(0.2 * 2.01**3 - 0.2 * 1.99**3, 9) = 0.0480004
round(derivada(lambda t: 0.2 * t**3, 2, 1), 9) = 2.6
round(derivada(lambda t: 0.2 * t**3, 2, 0.1), 9) = 2.402
round(derivada(lambda t: 0.2 * t**3, 2, 0.01), 9) = 2.40002
round(derivada(lambda t: 0.2 * t**3, 3, 1), 9) = 5.6
round(derivada(lambda t: 0.2 * t**3, 3), 6) = 5.4
round(derivada(lambda t: 0.2 * t**3, 3, 1), 9) == 5.6 = True
round(derivada(lambda t: 0.2 * t**3, 3, 0.1), 9) == 5.402 = True
```

## Predecir

`x` es el punto que interesa. `h` es cuánto te apartas de él, hacia cada lado.

```partes
2: Mirar un poco antes
3: Mirar un poco después
4: Lo que ha cambiado, entre lo que hay de un punto al otro
```

```predecir
pregunta: La función `x * x` vale 4 en el 2, 9 en el 3 y 16 en el 4. ¿Qué devuelve `derivada(lambda x: x * x, 3, 1)`?
respuesta: 6
comprobar: da derivada(lambda x: x * x, 3, 1)
si 12: Eso es lo que sube de un punto al otro. Falta dividirlo entre lo que hay de uno a otro.
si 9: Eso es lo que vale en el 3, y no lo deprisa que sube.
si 7: Eso es lo que sube del 3 al 4. Aquí se mira a los dos lados.
si 5: Eso es lo que sube del 2 al 3. Aquí se mira a los dos lados.
pista: Se mira en el 2 y en el 4. ¿Cuánto sube, y en cuántos pasos?
explicacion: Sube 12 en 2 pasos: 6 por cada uno.
```

```repaso
pregunta: ¿Qué devuelve `derivada({f}, {x}, {h})`?
comprobar: da derivada({f}, {x}, {h})
con: lambda x: x * x, 5, 1; lambda x: x * x, 10, 2; lambda x: 3 * x, 7, 1; lambda x: x**3, 2, 1; lambda x: 2 * x * x, 4, 1; lambda x: x**3, 3, 1; lambda x: x * x + 7, 6, 2
pista: Calcula la función a los dos lados del {x}, a {h} de distancia. ¿Cuánto cambia, y entre cuánto hay que dividirlo?
explicacion: Se resta lo que vale después menos lo que vale antes, y se divide entre lo que hay de un punto al otro: el doble de `h`.
```

## Ejecutar

Arriba, la curva con los dos puntos y la recta que los une. En medio, **lo mismo visto de cerca**. Y abajo, cuántas cifras buenas salen con cada `h`.

Antes de tocar nada, apuesta: ¿se pueden acercar los puntos todo lo que se quiera? Después toca las barras una a una, de izquierda a derecha, y no pierdas de vista el dibujo de en medio.

```frases
2: Se mira un poco antes, en {x - h}.
3: En {x - h} vale {round(antes, 6)}. Ahora, un poco después, en {x + h}.
4: Entre {x - h} y {x + h} cambia {despues - antes}. Falta dividirlo.
fin si f.__code__.co_varnames[0] == "t" and h >= 1e-14: Devuelve {(despues - antes) / (2 * h)}. A los {x} segundos, el tren va a unos {round((despues - antes) / (2 * h), 2)} metros por segundo.
fin si antes == despues and x - h == x + h: Devuelve {(despues - antes) / (2 * h)}. Los dos puntos son ya el mismo número: no queda nada que restar.
fin si antes == despues: Devuelve {(despues - antes) / (2 * h)}. Los dos puntos están a la misma altura, y la cuenta dice que ahí es llano.
fin si despues > antes: Devuelve {(despues - antes) / (2 * h)}. Es lo que sube ahí por cada paso a la derecha.
fin: Devuelve {(despues - antes) / (2 * h)}. Es lo que baja ahí por cada paso a la derecha.
```

```pregunta
4: De un punto al otro cambia {round(despues - antes, 6)}. ¿Entre cuánto hay que dividirlo?
opciones: {[h, 2 * h]}
respuesta: {2 * h}
comprobar: {2 * h}
acierto: Sí. Hay {h} hasta el {x} por cada lado, así que del primer punto al último hay {2 * h}.
fallo: Eso es lo que hay de un punto hasta el {x}. Del primero al último hay el doble.
```

## Entender

**Por qué se mira a los dos lados.** Del segundo 2 al 3 el tren va a 3,8 metros por segundo, y del 1 al 2, a 1,4. Una se pasa y la otra se queda corta. Mirando a los dos lados, los dos errores se compensan casi del todo. Se nota al acercarse: con los puntos 10 veces más juntos, el error se divide entre 100. En este tren se ve justo, porque lo que sale es 2,4 más 0,2 × `h` × `h`. Con `h = 1` sobran 0,2, y con `h = 0.1`, 0,002.

**Por qué funciona.** De cerca, la curva se va volviendo una recta, y la cuesta de una recta es la misma en todas partes. Y se vuelve recta muy deprisa: a la décima parte de distancia, lo que se separan una de otra es **cien veces menos**, 10 × 10. Quédate con esto, porque de ahí sale todo lo que queda de etapa. Más cerca todavía, el dibujo se volvía una **escalera**. No es la función: son los decimales que existen, que ya se ven uno a uno.

**Por qué acercarse más lo estropea.** Las cifras buenas suben deprisa, y después vuelven a bajar hasta no quedar ninguna. La mejor `h` está en medio, y no al final. Con `h` a una diezmilmillonésima, `antes` vale 1,59999999976, y `despues`, 1,60000000024. Se diferencian en 0,00000000048. De las 16 cifras que guarda Python, las nueve primeras no aportan nada. Quedan solo las últimas, que son las que Python ha tenido que redondear. **Restar dos números casi iguales** es la forma más fácil de perder casi todas las cifras en una sola cuenta.

| Con `h` | Sale | |
|---|---|---|
| 1 | 2,6 | Demasiado lejos |
| 0,00001 | 2,400000000036 | |
| 0,0000000001 | 2,4000002 | |
| 0,000000000000001 | 2,44 | Demasiado cerca |

**Por qué una millonésima.** No hay una `h` buena para todo. Una millonésima queda por el medio, y con números de tamaño normal da unas diez cifras. Con números muy grandes, no: se ve en «Llevar al límite». Por eso viene puesta: si no dices nada, `h` vale `1e-6`.

Esta cuenta se usó mucho antes de que nadie supiera explicarla. Primero se divide entre un trocito que no es 0, y luego se hace como si lo fuera. En 1734, el filósofo George Berkeley se burló de esos trocitos, y los llamó «fantasmas de cantidades desaparecidas». En un programa no hay fantasmas: `h` es un número como los demás.

```datos
round(0.2 * 3**3 - 0.2 * 2**3, 9) = 3.8
round(0.2 * 2**3 - 0.2 * 1**3, 9) = 1.4
round(0.2 * (2 - 1e-10) ** 3, 11) = 1.59999999976
round(0.2 * (2 + 1e-10) ** 3, 11) = 1.60000000024
round(derivada(lambda t: 0.2 * t**3, 2, 1e-5), 12) = 2.400000000036
round(derivada(lambda t: 0.2 * t**3, 2, 1e-10), 7) = 2.4000002
round(derivada(lambda t: 0.2 * t**3, 2, 1e-15), 2) = 2.44
```

```lineas
1: Define la función `derivada`. Recibe otra función, el punto y, si se quiere, cuánto apartarse de él.
2: Lo que vale la función un poco antes.
3: Lo que vale un poco después.
4: Entrega lo que ha cambiado, dividido entre lo que hay de un punto al otro.
```

```python-nuevo
Un valor por defecto: `def derivada(f, x, h=1e-6)`. Si al llamarla no se da `h`, vale una millonésima. Los que lo tienen van al final.
`h=1`: Un dato con su nombre, al llamar: `derivada(f, 2, h=1)`. Es lo mismo que `derivada(f, 2, 1)`, y se entiende sin mirar el `def`.
```

## Cambiar

A veces no se puede mirar a los dos lados. A las 0 horas, por ejemplo, no hay un «antes». Escribe `derivada_hacia_delante`, que solo usa el propio punto y el de después.

```cambiar
funcion: derivada_hacia_delante
pista: Ahora del primer punto al último no hay el doble de `h`.
casos: derivada_hacia_delante(lambda x: x * x, 3, 1) = 7; derivada_hacia_delante(lambda t: 0.2 * t**3, 2, 1) = 3.8; derivada_hacia_delante(lambda t: 0.2 * t**3, 2, 0.1) = 2.522; derivada_hacia_delante(lambda x: 5 * x + 1, 10, 2) = 5; derivada_hacia_delante(lambda x: x**0.5, 0, 1) = 1
```

```inicio
def derivada_hacia_delante(f, x, h=1e-6):
    antes = f(x - h)
    despues = f(x + h)
    return (despues - antes) / (2 * h)
```

```solucion
def derivada_hacia_delante(f, x, h=1e-6):
    antes = f(x)
    despues = f(x + h)
    return (despues - antes) / h
```

Con `h` a una décima, el tren sale a 2,522. Mirando a los dos lados salía 2,402: un error sesenta veces menor, con el mismo trabajo. Aquí acercarse 10 veces solo divide el error entre 10.

```datos
round(derivada(lambda t: 0.2 * t**3, 2, 1) - 2.4, 9) = 0.2
round(derivada(lambda t: 0.2 * t**3, 2, 0.1) - 2.4, 9) = 0.002
round(0.2 * (2 + 1e-10) ** 3 - 0.2 * (2 - 1e-10) ** 3, 11) == 0.00000000048 = True
60 < (2.522 - 2.4) / (2.402 - 2.4) < 62 = True
```

## Llevar al límite

La cuenta da por hecho que, de cerca, la función es una recta. No todas lo son.

```limite
derivada(lambda x: abs(x), 0) = 0.0 | Falla. En 0 hace un pico: antes baja y después sube. La cuenta dice que es llano, y ahí no hay ninguna cuesta que valga.
derivada(lambda x: x // 2, 2) = 500000.0 | Ahí da un salto de 0 a 1. El número no significa nada: si acercas más los puntos, sale otro mayor.
derivada(lambda x: x * x, 1e12) = 0.0 | Falla. La cuesta de `x * x` es siempre el doble de `x`: deberían ser 2 billones. A un número tan grande, sumarle una millonésima no le hace nada, y los dos puntos son el mismo.
derivada(lambda x: x * x, 3, 0) = ZeroDivisionError | Correcto. Con `h` a 0 vuelve la pregunta del principio: 0 entre 0.
```

```arreglo
caso: derivada(lambda x: abs(x), 0)
pista: A la izquierda del pico, la cuesta es −1. A la derecha, 1. ¿Cómo se ve eso en la cuenta?
idea: Se calcula la cuesta de cada lado por separado. Si no se parecen, ahí no hay derivada, y se dice.
prueba: derivada_con_lados(lambda x: abs(x), 0) = ValueError; derivada_con_lados(lambda x: x // 2, 2) = ValueError; derivada_con_lados(lambda t: 0.2 * t**3, 2) = 2.400000000180036
cuesta: Llama a la función cuatro veces, y no dos. A cambio nota también los saltos.
```

```arreglado
derivada_con_lados
```

```arreglo
caso: derivada(lambda x: x * x, 1e12)
pista: Una millonésima es mucho al lado de 1 y nada al lado de un billón.
idea: `h` va en proporción al punto: una millonésima **parte** de él. Con números pequeños se queda como estaba.
prueba: derivada_en_proporcion(lambda x: x * x, 1e12) = 2000000000020.4473; derivada_en_proporcion(lambda t: 0.2 * t**3, 2) = 2.39999999990248
```

```arreglado
derivada_en_proporcion
```

**Ya sabes** medir lo deprisa que cambia cualquier cosa que se pueda calcular, tenga fórmula o no.

**Hoy** esta misma cuenta, con los dos lados y con la misma millonésima, está en PyTorch, una de las librerías con las que se entrenan las inteligencias artificiales. Se llama `gradcheck`, y sirve para comprobar que las derivadas que se calculan por otro camino están bien.

## Variantes

La oficial deja que elijas `h`. La primera variante la busca sola. La segunda saca un resultado muy bueno de dos que no lo son.

### Acercarse hasta que deje de mejorar

Al acercarse, cada resultado se parece más al anterior. Hasta que un día se parece menos: ahí han empezado a mandar los decimales, y es el momento de parar.

```variante
funcion: derivada_acercando
con: derivada
tipo: Otra idea
mide: miradas = 2 + 3; miradas = 2 + 3
datos: lambda t: 0.2 * t**3, 2, 1; lambda x: 2**x, 3, 1; lambda x: x * x, 3, 1
iguales: x > 0
margen: 0.1
```

```predecir
pregunta: Con `x * x` la cuenta sale justa mientras `h` no sea diminuta. ¿Cuántas vueltas dará el bucle?
respuesta: 0
comprobar: vueltas derivada_acercando(lambda x: x * x, 3)
si 1: Para entrar, el último cambio tiene que ser menor que el de antes. ¿Cuánto cambia si ya era justa?
pista: `antes`, `ahora` y `otra` valen los tres lo mismo. Mira la condición con esos valores.
explicacion: Ninguna. El cambio es 0 las dos veces, y 0 no es menor que 0. Con el tren sí mejora, y da 18 vueltas.
```

Con el tren llama a la función 42 veces, y la oficial, 2. A cambio no hay que saber nada de `h`, y se adapta a cada función y a cada punto. Pararse cuando algo deja de mejorar ya lo hacía una variante de Herón.

```datos
2 * (vueltas("derivada_acercando(lambda t: 0.2 * t**3, 2)") + 3) = 42
vueltas("derivada_acercando(lambda t: 0.2 * t**3, 2)") = 18
```

### Dos malas hacen una buena

Con `h = 1`, el tren sale a 2,6. Con la mitad, a 2,45. Ninguna de las dos es buena. Pero sabes algo más: con los puntos el doble de cerca, el error es **cuatro veces menor**. Es lo de antes: diez veces más cerca, 10 × 10 menos; el doble de cerca, 2 × 2. De 2,6 a 2,45 ha bajado 0,15, y eso son tres de las cuatro partes. Así que queda una: 0,05.

```variante
funcion: derivada_afinada
con: derivada
tipo: Otra idea
mide: miradas = 2 + 3; miradas = 2 + 3
datos: lambda t: 0.2 * t**3, 2, 1; lambda x: 2**x, 3, 1; lambda x: 2**x, 3, 0.01
iguales: x > 0
margen: 0.1
```

```predecir
pregunta: Con `x**3` en el 2, si `h` es 2 sale 16, y si es 1, sale 13. ¿Qué devuelve `derivada_afinada(lambda x: x**3, 2, 2)`?
respuesta: 12
comprobar: da derivada_afinada(lambda x: x**3, 2, 2)
si 13: Ese es `fina`. Todavía le sobra algo: ha bajado 3, y falta por bajar la tercera parte de eso.
si 10: Le has quitado otra vez los 3. Solo falta por bajar una tercera parte.
pista: De 16 a 13 ha bajado 3. ¿Cuánto le queda, si eso eran tres partes de cuatro?
explicacion: Le queda 1, y sale 12, que es la derivada justa.
```

Son cuatro miradas en lugar de dos, y sale casi perfecta sin acercarse a donde fallan los decimales. La idea vale para cualquier cosa que se calcule con trozos cada vez más pequeños. La volverás a ver en la última ficha de esta etapa.

```datos
round(derivada(lambda t: 0.2 * t**3, 2, 0.5), 9) = 2.45
round((2.6 - 2.45) / 3, 9) = 0.05
derivada(lambda x: x**3, 2, 2) = 16
derivada(lambda x: x**3, 2, 1) = 13
```

### Cuál usar

| Si… | Usa |
|---|---|
| Quieres entenderla, o te valen diez cifras | `derivada` |
| Solo puedes mirar hacia delante | `derivada_hacia_delante`, la de «Cambiar» |
| Puede haber picos o saltos | `derivada_con_lados` |
| El punto es un número enorme | `derivada_en_proporcion` |
| No sabes qué `h` conviene | `derivada_acercando` |
| Quieres más cifras con pocas miradas | `derivada_afinada` |
| Tienes medidas, o tienes la fórmula | Lo que viene ahora: `np.gradient` y `diff` |

## En la práctica

### Lo que se usa

Depende de lo que tengas. Si son **medidas**, como las de un aparato que apunta algo cada segundo, `np.gradient`, de [numpy](libreria/numpy):

```python
import numpy as np

segundos = np.array([0, 1, 2, 3, 4])
metros = 0.2 * segundos**3
print(np.gradient(metros, segundos))
```

```salida
[0.2 0.8 2.6 5.6 7.4]
```

Si es una **fórmula**, `diff`, de [sympy](libreria/sympy), que da otra fórmula:

```python
from sympy import diff, symbols

t = symbols("t")
velocidad = diff(t**3 / 5, t)
print(velocidad)
print(velocidad.subs(t, 2))
```

```salida
3*t**2/5
12/5
```

```python-nuevo
`np.gradient()`: Lo deprisa que cambian unas medidas en cada una de ellas.
`from sympy import diff, symbols`: `diff` da la derivada de una fórmula, escrita como otra fórmula. `symbols` crea la letra, como en Horner.
```

### Qué hace distinto

`np.gradient` es tu misma cuenta, hecha en todos los puntos a la vez: el 2,6 y el 5,6 de «A mano» están ahí. En el primero y en el último solo hay un lado, y ahí mira hacia delante o hacia atrás. No necesita la función, pero tampoco puede acercarse más: se conforma con las medidas que hay.

`sympy` no hace ninguna cuenta con puntos. Cambia la fórmula siguiendo unas reglas, como quien simplifica una fracción, y por eso no hay ningún error. A los 2 segundos, 12/5: justo 2,4.

### Cuánto se gana

```ventaja
pregunta: Con un millón de medidas, ¿cuánto más rápida será `np.gradient` que un bucle?
una: con_bucle(metros)
otra: np.gradient(en_numpy).tolist()
crece: medidas
con: 100, 10000, 100000, 1000000
hasta: 3000000
importa: import numpy as np
importa: def con_bucle(metros):
importa:     salida = [metros[1] - metros[0]]
importa:     for i in range(1, len(metros) - 1):
importa:         salida.append((metros[i + 1] - metros[i - 1]) / 2)
importa:     return salida + [metros[-1] - metros[-2]]
prepara: metros = [k * k % 1000 for k in range(n)]
prepara: en_numpy = np.array(metros)
da: 2 a 40
al crecer: se detiene
explicacion: Unas cuantas veces, y se queda ahí. Las restas son las mismas: lo que se ahorra es ir de una en una. Con cien medidas pierde, porque prepararlo cuesta más que las cuentas.
```

### Qué límites quita

```destinos
derivada(lambda x: abs(x), 0) = 0.0 → float(np.gradient([1, 0, 1])[1]) = 0.0 | Sigue | Con las medidas de un pico tampoco se entera. Conviene dibujarlas.
derivada(lambda x: x * x, 1e12) = 0.0 → diff("x * x").subs("x", 10**12) = 2000000000000 | Desaparece | Con la fórmula no hay puntos que juntar.
np.gradient([5]) = ValueError | Aparece | Con una sola medida no hay nada con que compararla.
```

### Una costumbre: un valor por defecto para lo que casi nadie cambia

`h` hace falta, pero quien usa `derivada` no debería tener que pensar en ella. Con un valor por defecto no se ve, y sigue estando ahí para quien la necesite:

```python
def recta(x):
    return 3 * x + 1


print(derivada(recta, 5))
print(derivada(recta, 5, h=0.5))
```

```salida
2.9999999995311555
3.0
```

Al cambiarla se escribe con su nombre, `h=0.5`. Un número suelto al final no dice qué es.

Un aviso para cuando los pongas tú: que sean números, textos o `None`, y nunca una lista. El valor por defecto se crea **una sola vez**, y todas las llamadas comparten la misma lista:

```python
def apuntar(dato, lista=[]):
    lista.append(dato)
    return lista


print(apuntar(1))
print(apuntar(2))
```

```salida
[1]
[1, 2]
```

La segunda llamada debería dar `[2]`. Es uno de los fallos más famosos de Python.

### Cuándo escribir la tuya

Más veces de las que parece. Son tres líneas, y muchas funciones no son una fórmula: son un programa, una simulación, algo que pregunta a otro ordenador. Ahí `sympy` no puede hacer nada. Y si algún día calculas una derivada a mano, esta sirve para saber si te has equivocado.

## Resolver

Cuatro problemas, de menos a más, y al final una función con un fallo, para romperla. No hacen falta para seguir.

### La velocidad del corredor

Un reloj apunta cada segundo cuántos metros llevas. Escribe `velocidades`, que recibe esa lista y devuelve otra con la velocidad en cada segundo, mirando el anterior y el siguiente. En el primero y en el último no se puede: no los pongas.

```problema
clase: Usarlo
casos: velocidades([0, 3, 8, 15]) = [4, 6]; velocidades([0, 5, 5, 5, 20]) = [2.5, 0, 7.5]; velocidades([10, 7, 0]) = [-5]; velocidades([4, 9]) = []; velocidades([4]) = []
pista: Aquí no hay función: hay una lista. ¿Qué hace de `f(x - h)`, si `h` es un segundo?
pista: En la posición `i`, lo de antes está en `i - 1` y lo de después, en `i + 1`. ¿En qué posición se empieza, y en cuál se acaba?
```

```empieza
def velocidades(metros):
    salida = []
    for i in range(1, len(metros)):
        salida.append(metros[i] - metros[i - 1])
    return salida
```

```resuelto
def velocidades(metros):
    salida = []
    for i in range(1, len(metros) - 1):
        salida.append((metros[i + 1] - metros[i - 1]) / 2)
    return salida
```

Es `np.gradient` sin las puntas. Haciéndolo otra vez con las velocidades sale la **aceleración**: lo deprisa que cambia lo deprisa que vas.

### Medir mal un poco

Mides el radio de una mesa redonda: 10 centímetros… o eso crees, porque te puedes haber equivocado en 0,1. ¿Cuánto te equivocas entonces en el **área**? Escribe `margen_de`, que recibe la función, lo que has medido y cuánto te puedes equivocar al medir. Devuelve **más o menos** cuánto te puedes equivocar en el resultado, siempre en positivo: haz como si, cerca de lo que has medido, la función fuese una recta.

```problema
clase: Usarlo
casos: margen_de(lambda r: 3.14 * r * r, 10, 0.1) = 6.28; margen_de(lambda x: 100 / x, 4, 0.5) = 3.125; margen_de(lambda x: 7 * x, 3, 0.2) = 1.4; margen_de(lambda x: 5, 2, 1) = 0
pista: Si el área crece 62,8 por cada centímetro de radio, ¿cuánto crece por una décima?
pista: Es la derivada por el error. `abs` le quita el signo.
```

```empieza
def margen_de(f, x, error):
    return error
```

```resuelto
def margen_de(f, x, error):
    return abs(derivada(f, x)) * error
```

El área es de 314, así que 6,28 es un 2 %. El error del radio era de un 1 %: al elevar al cuadrado se ha doblado. Así se calcula en un laboratorio cuánto fiarse de un resultado. Y si la derivada es casi 0, medir mal da igual.

### El tramo más duro

El perfil de una montaña es una función: a tantos kilómetros de la salida, tantos metros de altura. ¿Dónde es **más empinada la subida**? Escribe `mas_empinado(f, a, b, n)`, que parte el tramo en `n` trozos iguales y mira la cuesta en todos los puntos que los separan, también en los dos extremos. Devuelve el punto en el que más sube.

```problema
clase: Darle la vuelta
casos: mas_empinado(lambda x: x * x * (6 - x), 0, 6, 6) = 2; mas_empinado(lambda x: x * x, 0, 4, 4) = 4; mas_empinado(lambda x: -x * x, 1, 5, 4) = 1; mas_empinado(lambda x: x**3 - 9 * x * x, 0, 10, 5) = 10; mas_empinado(lambda x: x * x * (6 - x), 0, 6, 4) = 1.5; mas_empinado(lambda x: 7, 0, 4, 4) = 0
pista: Es buscar el máximo, pero no de la altura, sino de la cuesta.
pista: Con `n` trozos hay `n + 1` puntos. El que hace el número `i` está en `a + i * (b - a) / n`.
```

```empieza
def mas_empinado(f, a, b, n):
    mejor = a
    for i in range(1, n + 1):
        x = a + i * (b - a) / n
        if f(x) > f(mejor):
            mejor = x
    return mejor
```

```resuelto
def mas_empinado(f, a, b, n):
    mejor = a
    for i in range(1, n + 1):
        x = a + i * (b - a) / n
        if derivada(f, x) > derivada(f, mejor):
            mejor = x
    return mejor
```

Con cambiar `f(x)` por `derivada(f, x)`, el mismo programa busca otra cosa. Lo más empinado no está ni abajo ni en la cumbre: está por en medio.

### Lo más alto

Lanzas una pelota hacia arriba. A los `t` segundos está a 20 × t − 4,9 × t × t metros. ¿Cuándo está **en lo más alto**? Escribe `mas_alto(f, a, b)`, para funciones que en ese tramo suben y después bajan. Basta con cuatro decimales buenos.

```problema
clase: Combinarlo
casos: round(mas_alto(lambda x: 5 - (x - 3) ** 2, 0, 10), 4) = 3; round(mas_alto(lambda t: 20 * t - 4.9 * t * t, 0, 4), 4) = 2.0408; round(mas_alto(lambda x: x * (8 - x), 0, 8), 4) = 4; round(mas_alto(lambda x: x * x * (6 - x), 1, 6), 4) = 4
pista: Antes de la cima, la pelota sube: la derivada es positiva. Después baja, y es negativa. ¿Y justo en la cima?
pista: `biseccion` encuentra dónde vale 0 una función. Dale la derivada, con una `lambda`.
```

```empieza
def mas_alto(f, a, b):
    return biseccion(f, a, b)
```

```resuelto
def mas_alto(f, a, b):
    return biseccion(lambda x: derivada(f, x), a, b)
```

**Lo más alto y lo más bajo están donde la cuesta es 0.** Buscar lo mejor de algo se ha convertido en resolver una ecuación, y eso ya sabías hacerlo. Es una de las ideas más usadas de todas las matemáticas.

### Antes de salir no hay nada

Quien escribió esta versión pensó en el tren. El tiempo no puede ser negativo, así que no deja que el primer punto pase de 0.

```rompe
casos: derivada(lambda t: t * t, 3, 1) = 6.0; derivada(lambda t: t * t / 2, 10, 2) = 10.0; derivada(lambda t: 8 * t, 1, 1) = 8.0
vale: h > 0 | `h` tiene que ser mayor que 0.
rompe: lambda t: t * t, 0, 1
pista: En los tres casos, el primer punto ya era 0 o más. ¿Cuándo hace algo ese `max`?
pista: Prueba cerca del principio. Y fíjate en qué supone la última línea sobre los dos puntos.
```

```rota
def derivada(f, x, h=1e-6):
    antes = f(max(x - h, 0))
    despues = f(x + h)
    return (despues - antes) / (2 * h)
```

El `max` está bien pensado. Pero si el primer punto se ha movido, entre los dos ya no hay `2 * h`, y la última línea sigue dividiendo entre eso. Se ha cambiado una línea y no otra que contaba con ella.

Al tocar un programa, la pregunta no es solo si la línea nueva está bien. Es quién se fiaba de la vieja.
