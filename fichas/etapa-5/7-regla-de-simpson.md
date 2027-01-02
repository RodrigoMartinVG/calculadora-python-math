# Regla de Simpson
funcion: simpson
entradas: f = lambda x: 3.14 * (3 - 0.04 * x**2)**2, a = -5, b = 5, n = 4
columnas: i, total
entera: f, a, b
ademas: {"alturas": [f(a + i * (b - a) / n) for i in range(n + 1)], "rectas": [trapecio(f, a, b, k) for k in (2, 4, 8, 16)], "arcos": [simpson(f, a, b, k) for k in (2, 4, 8, 16)], "buena": simpson(f, a, b, 1000), "casi": simpson(f, a, b, 500)}
resumen: Mide el área debajo de una curva con arcos en lugar de rectas, y acierta mucho más con los mismos puntos.
aprendes: a sacar más de las mismas medidas, y a decir cuánto te puedes equivocar.

## A mano

Un tonel de vino es más gordo por en medio. Este mide 10 decímetros de alto. Arriba y abajo tiene 2 decímetros de radio, y en medio, 3. A `x` decímetros del centro son 3 − 0,04 × `x` × `x`. ¿**Cuántos litros caben**? Un litro es un decímetro cúbico.

Córtalo en rodajas muy finas, como un salchichón. Cada rodaja es un círculo, y mide 3,14 × radio × radio. Las de los extremos, 12,56. La de en medio, 28,26. Y ocupa lo que mide su círculo por lo que tiene de grueso: un rectángulo muy estrecho, como los metros del tren. Si dibujas lo que mide cada rodaja, de abajo arriba, el tonel entero es **el área que queda debajo**. Ya sabes calcularla.

Con el trapecio y esas tres medidas salen 204,1 litros. Con mil trozos, 226,08, que es lo que cabe. **Faltan 22**: el tonel es curvo, y las tapas de los trapecios son rectas.

En 1613, Johannes Kepler, el astrónomo, compró vino para su boda. El vendedor metía una vara en cada tonel, miraba hasta dónde se mojaba y decía el precio. A Kepler le pareció tan raro que dos años después publicó un libro entero sobre toneles. Dentro está esta regla, con las mismas tres medidas:

1. Suma la de arriba, la de abajo y **cuatro veces** la de en medio.
2. Multiplica por el alto y divide entre 6.

Son 12,56 + 4 × 28,26 + 12,56, que hacen 138,16. Por 10 y entre 6, **230,27 litros**. Sobran 4. No se ha medido nada más, y se equivoca cinco veces menos.

Si quieres más precisión, se parte en más trozos, siempre **de dos en dos**, y se hace lo mismo con cada pareja.

**Ahora tú**, en papel: el área debajo de `x * x`, de 0 a 6, con las tres medidas de 0, de 3 y de 6. Te tiene que salir 72. Y esta vez es justo.

```respuesta
Las medidas son 0, 9 y 36. 0 + 4 × 9 + 36 = 72. Por el ancho, que es 6, y entre 6: **72**.
```

```datos
round(3.14 * 2 * 2, 9) = 12.56
round(3.14 * 3 * 3, 9) = 28.26
round(trapecio(lambda x: 3.14 * (3 - 0.04 * x**2)**2, -5, 5, 2), 9) = 204.1
round(simpson(lambda x: 3.14 * (3 - 0.04 * x**2)**2, -5, 5, 1000), 6) = 226.08
round(226.08 - 204.1) = 22
round(12.56 + 4 * 28.26 + 12.56, 9) = 138.16
round(138.16 * 10 / 6, 2) = 230.27
round(230.27 - 226.08) = 4
round((226.08 - 204.1) / (230.27 - 226.08)) = 5
simpson(lambda x: x * x, 0, 6, 2) = 72
6**3 / 3 = 72
0 + 4 * 3**2 + 6**2 = 72
```

## Predecir

Recibe lo mismo que el trapecio: la función, los dos extremos y en cuántos trozos se parte. Tienen que ser pares. A mano dividías entre 6 y aquí verás un 3: `ancho` es lo que mide un trozo, y cada pareja tiene dos.

```partes
2: Cuánto mide de ancho cada trozo
3: Los dos bordes de fuera, una vez
4: Ir borde a borde por los de dentro
5-6: Los que están en medio de su pareja, cuatro veces
7-8: Los que están entre dos parejas, dos veces
9: Por el ancho y entre 3
```

```predecir
pregunta: ¿Qué devuelve `simpson(lambda x: x**3, 0, 4, 2)`?
respuesta: 64
comprobar: da simpson(lambda x: x**3, 0, 4, 2)
si 80: Eso es lo que da el trapecio. Aquí la de en medio cuenta cuatro veces.
si 48: Has contado la de en medio una sola vez.
si 192: Falta dividir entre 3.
pista: Las medidas en 0, en 2 y en 4 son 0, 8 y 64. Cada trozo mide 2 de ancho.
explicacion: 0 + 4 × 8 + 64 son 96. Por 2 y entre 3, 64. También es el área justa, aunque la curva no sea un arco de los que usa. Se ve en «Entender».
```

```repaso
pregunta: ¿Qué devuelve `simpson({f}, {a}, {b}, {n})`?
comprobar: da simpson({f}, {a}, {b}, {n})
con: lambda x: x * x, 0, 3, 2; lambda x: x * x, -3, 3, 2; lambda x: x * (6 - x), 0, 6, 2; lambda x: 3 * x * x, 1, 3, 2; lambda x: x * x + 1, 0, 3, 2; lambda x: x**3, 1, 3, 2; lambda x: x * x, 0, 12, 4
pista: Calcula la función en los bordes. Los de fuera cuentan una vez, y los de dentro, cuatro o dos.
explicacion: Se suman los bordes: los de fuera una vez, los impares cuatro y los pares dos. Después se multiplica por el ancho y se divide entre 3.
```

## Ejecutar

Encima de cada punto sale cuántas veces cuenta. La línea negra es el tonel, y la azul, los arcos. A trazos, lo que haría el trapecio con esos mismos puntos. Con 4 trozos el arco casi no se distingue del tonel: toca la fila de 2 para verlos separados.

Cuando termines, lee la tabla fila a fila. Con el doble de trozos, el error de las rectas se queda en la cuarta parte. ¿Y el de los arcos? Toca cada fila para verla dibujada.

```frases
2: Se va a partir de {a} a {b} en {n} trozos iguales.
3: Cada trozo mide {round(ancho, 6)} de ancho. Los dos bordes de fuera cuentan una vez.
4 si veces[4] == 1: Los dos de fuera suman {round(total, 6)}. Ahora, los de dentro.
4 si veces[4] < n: Van {round(total, 6)}. Se pasa al borde siguiente.
4: Van {round(total, 6)}, y ya no quedan bordes.
5: El borde número {i} está en {round(a + i * ancho, 6)}. ¿Es impar?
6: Sí: está en medio de su pareja. Mide {round(f(a + i * ancho), 6)}, y cuenta cuatro veces.
6: Sí: está en medio de su pareja, y cuenta cuatro veces.
8: No: ahí acaba una pareja y empieza la siguiente. Mide {round(f(a + i * ancho), 6)}, y cuenta dos veces.
8: No: ahí acaba una pareja y empieza la siguiente, y cuenta dos veces.
9: Se multiplica por el ancho y se divide entre 3.
fin si f.__code__.co_names == () and round(f(0), 2) == 28.26: Devuelve {total * ancho / 3}. En el tonel caben unos {round(total * ancho / 3)} litros.
fin: Devuelve {total * ancho / 3}. Es el área que queda debajo de los arcos.
```

```pregunta
4 si 2 <= veces[4] <= 3 and veces[4] < n and f(a + (i + 1) * ancho) != 0: Van {round(total, 3)}. El borde siguiente es el número {i + 1}, y mide {round(f(a + (i + 1) * ancho), 3)}. ¿Cuántas veces va a contar?
opciones: {[1, 2, 4]}
respuesta: {4 if i % 2 == 0 else 2}
comprobar: {4 if i % 2 == 1 else 2}
acierto: Sí. {"Es impar: está en medio de su pareja." if buena == 4 else "Es par: lo comparten dos parejas, una vez para cada una."}
fallo si dicha == 1: Eso es para los dos de fuera, que solo son de una pareja.
fallo: {"Es impar: está en medio de su pareja, y cuenta cuatro." if buena == 4 else "Es par: no está en medio de nada. Una pareja acaba ahí y otra empieza."}
```

## Entender

**De dónde sale el cuatro.** De la ficha anterior. El trapecio se equivoca más o menos el doble que el punto medio, y hacia el otro lado. Así que, si mezclas **dos partes de punto medio y una de trapecio**, los errores se quitan uno a otro. En el tonel entero, de una vez, el trapecio da 125,6 y el punto medio, 282,6. Dos veces 282,6 y una 125,6, entre 3: 230,27. Es la regla de Kepler, sin haberla usado.

Míralo con las medidas. El punto medio es alto × medio. El trapecio, alto × (arriba + abajo) / 2. Dos del primero y uno del segundo, entre 3, son alto × (arriba + **4** × medio + abajo) / **6**. El doble es justo si la curva es de la forma de `x * x`. En el tonel son 1,8 veces, y por eso sobran 4 litros.

**Y de dónde salen los arcos.** Por dos puntos solo pasa una recta. Por tres pasa un solo arco de los de la forma de `x * x`, una **parábola**, y esta cuenta mide justo lo que hay debajo. Por eso los trozos van de dos en dos: cada arco necesita tres puntos.

**Con el doble de trozos, dieciséis veces menos.** 4,19, después 0,26 y después 0,016. Con las rectas era cuatro veces menos, 2 × 2. Aquí `x * x` ya sale justo, y `x**3` también. Lo primero que se escapa va con `x**4`, y con la mitad de ancho, eso es 2 × 2 × 2 × 2. Con 8 trozos ya acierta más que el trapecio con 64.

**Por qué con `x**3` es justo**, si un arco no tiene esa forma. El arco pasa por un lado de la curva en el primer trozo, y por el otro lado en el segundo. Lo que sobra en uno es lo que falta en el otro.

En casi todo el mundo lleva el nombre de Thomas Simpson, que la publicó más de cien años después de Kepler. En alemán todavía se llama «la regla de los toneles».

```datos
round(trapecio(lambda x: 3.14 * (3 - 0.04 * x**2)**2, -5, 5, 1), 9) = 125.6
round(punto_medio(lambda x: 3.14 * (3 - 0.04 * x**2)**2, -5, 5, 1), 9) = 282.6
round((2 * 282.6 + 125.6) / 3, 2) = 230.27
round((226.08 - 125.6) / (282.6 - 226.08), 1) = 1.8
round(simpson(lambda x: 3.14 * (3 - 0.04 * x**2)**2, -5, 5, 2) - 226.08, 2) = 4.19
round(simpson(lambda x: 3.14 * (3 - 0.04 * x**2)**2, -5, 5, 4) - 226.08, 2) = 0.26
round(simpson(lambda x: 3.14 * (3 - 0.04 * x**2)**2, -5, 5, 8) - 226.08, 3) = 0.016
abs(trapecio(lambda x: 3.14 * (3 - 0.04 * x**2)**2, -5, 5, 64) - 226.08) > 0.02 = True
4**3 * 4 / 4 = 64
```

```lineas
1: Define la función `simpson`. Recibe otra función, los dos extremos y en cuántos trozos partir.
2: Lo que mide de ancho cada trozo.
3: Empieza con los dos bordes de fuera.
4: Recorre los bordes de dentro: del 1 al `n - 1`.
5: ¿El número del borde es impar?
6: Entonces está en medio de su pareja, y cuenta cuatro veces.
7: Si no…
8: …lo comparten dos parejas, y cuenta dos veces.
9: Multiplica por el ancho, divide entre 3 y lo entrega.
```

## Cambiar

Los trozos van de dos en dos. Con un número impar, la función contesta igual, y contesta mal. Escribe `simpson_avisando`: si `n` es impar, devuelve `None`.

```cambiar
funcion: simpson_avisando
pista: Se mira antes de hacer ninguna cuenta. ¿Cómo se sabe si un número es impar?
casos: simpson_avisando(lambda x: x * x, 0, 6, 3) = None; simpson_avisando(lambda x: x * x, 0, 6, 2) = 72; simpson_avisando(lambda x: x**3, 0, 4, 1) = None; simpson_avisando(lambda x: x * x, -3, 3, 2) = 18; simpson_avisando(lambda x: x * x, 0, 12, 4) = 576
```

```inicio
def simpson_avisando(f, a, b, n):
    ancho = (b - a) / n
    total = f(a) + f(b)
    for i in range(1, n):
        if i % 2 == 1:
            total += 4 * f(a + i * ancho)
        else:
            total += 2 * f(a + i * ancho)
    return total * ancho / 3
```

```solucion
def simpson_avisando(f, a, b, n):
    if n % 2 == 1:
        return None
    ancho = (b - a) / n
    total = f(a) + f(b)
    for i in range(1, n):
        if i % 2 == 1:
            total += 4 * f(a + i * ancho)
        else:
            total += 2 * f(a + i * ancho)
    return total * ancho / 3
```

Es mejor que nada, pero deja el problema a quien la llama. En «Llevar al límite» hay otra manera: arreglarlo sin decir nada.

## Llevar al límite

Los arcos van muy bien con las curvas suaves. No con todo.

```limite
simpson(lambda x: 3.14 * (3 - 0.04 * x**2)**2, -5, 5, 3) = 202.6139917695473 | Falla. Son tres trozos, y el último no tiene pareja. Faltan más de 23 litros, y no avisa.
simpson(lambda x: x // 1, 0, 3, 12) = 3.25 | Se queda cerca, y le cuesta mejorar. Es una escalera, y el área es 3. Sobra 0,25. Con 24 trozos sobra 0,125, y con 48, 0,0625: el error solo se queda en la mitad. Un arco no sabe dar saltos.
simpson(lambda x: 1 / x, 0, 1, 10) = ZeroDivisionError | Correcto. Igual que el trapecio, mira en el borde, y ahí no hay nada.
simpson(lambda x: x * x, 0, 6, 0) = ZeroDivisionError | Correcto. Con 0 trozos no se mira nada.
```

```arreglo
caso: simpson(lambda x: 3.14 * (3 - 0.04 * x**2)**2, -5, 5, 3)
pista: ¿Pasa algo malo si se parte en un trozo más de los que te han pedido?
idea: Si el número es impar, se suma uno.
prueba: simpson_par(lambda x: 3.14 * (3 - 0.04 * x**2)**2, -5, 5, 3) = 226.3416666666667; simpson_par(lambda x: 3.14 * (3 - 0.04 * x**2)**2, -5, 5, 4) = 226.3416666666667
cuesta: Mira un punto más. A cambio, nunca contesta mal por eso.
```

```arreglado
simpson_par
```

Para la escalera hay que **cortar en los saltos**, y además no mirar en el borde: ahí ya vale lo del peldaño siguiente. Es lo que hace `gauss_de_tres`, en «Variantes». Con ella, un trozo por peldaño da 3 justo.

**Ya sabes** medir casi cualquier área con muy pocas medidas, y juntar dos cálculos malos para hacer uno bueno.

**Hoy**, las calculadoras Casio fx-570MS y fx-991MS hacen sus integrales con esta regla: lo dice su manual. Las que vinieron después, las ES PLUS, usan la que verás «En la práctica».

```datos
226.08 - 202.61 > 23 = True
simpson(lambda x: x // 1, 0, 3, 24) - 3 = 0.125
simpson(lambda x: x // 1, 0, 3, 48) - 3 = 0.0625
```

## Variantes

La primera no tiene ni un cuatro ni un dos. La segunda, con las mismas medidas, acierta todavía más.

### Con dos trapecios

En la ficha anterior viste que, al doblar los trozos, el error baja a la cuarta parte. Así que lo que queda es **un tercio de lo que acaba de bajar**. Pues se quita.

```variante
funcion: simpson_con_trapecios
con: trapecio
tipo: Escrita de otra forma
mide: miradas = 3 + 3 + 6 + 8; miradas = 6 + 6
datos: lambda x: x * x, 0, 6, 2; lambda x: 3.14 * (3 - 0.04 * x**2)**2, -5, 5, 4; lambda x: x**3, 0, 4, 20
iguales: n > 0 and n % 2 == 0
```

```predecir
pregunta: Debajo de `x * x`, de 0 a 6, el trapecio da 108 con un trozo y 81 con dos. ¿Qué devuelve `simpson_con_trapecios(lambda x: x * x, 0, 6, 2)`?
respuesta: 72
comprobar: da simpson_con_trapecios(lambda x: x * x, 0, 6, 2)
si 81: Ese es el trapecio con dos trozos. Falta quitarle lo que se calcula que sobra.
si 54: Has quitado todo lo que ha bajado. Se quita un tercio.
si 90: Has sumado el tercio, en lugar de quitarlo.
si 99: Has quitado el tercio al primero. Se le quita al segundo.
pista: Ha bajado de 108 a 81. ¿Cuánto es un tercio de eso?
explicacion: Ha bajado 27, y un tercio son 9. 81 menos 9 son 72, que es el área justa.
```

Da lo mismo que la oficial, siempre: es la misma cuenta, ordenada de otra forma. Mira más veces, porque repite los bordes. Pero enseña una idea que sirve para todo: **si sabes cómo se equivoca un método, puedes corregirlo sin cambiarlo**.

```datos
trapecio(lambda x: x * x, 0, 6, 1) = 108
trapecio(lambda x: x * x, 0, 6, 2) = 81
108 - 81 = 27
27 / 3 = 9
```

### Eligiendo dónde mirar

Hasta ahora se miraba siempre a distancias iguales, y con los bordes dentro. Carl Friedrich Gauss se preguntó en 1814 qué pasaría si también se pudiera **elegir el sitio**. La respuesta son tres puntos por trozo, un poco metidos hacia dentro.

```variante
funcion: gauss_de_tres
tipo: Otra idea
mide: miradas = 3 + 3 + 6 + 8; miradas = 7 + 7 + 7
datos: lambda x: 3.14 * (3 - 0.04 * x**2)**2, -5, 5, 2; lambda x: x * x, 0, 6, 2; lambda x: x**0.5, 0, 1, 2
iguales: n > 0 and n % 2 == 0
margen: 0.05
```

```predecir
pregunta: Con 2 trozos, la oficial mira 3 veces. ¿Cuántas mira esta?
respuesta: 6
comprobar: veces 7+7+7 gauss_de_tres(lambda x: x * x, 0, 6, 2)
si 3: Son tres por cada trozo, y no hay ninguna que se comparta.
si 5: Los bordes no se miran, así que no hay ninguno que compartir.
pista: Son tres puntos por trozo. ¿Se comparte alguno?
explicacion: Tres por trozo, y ninguno está en el borde. No se comparten.
```

En el tonel da 226,08, el resultado justo. Y con un solo trozo también. ¿De dónde salen el 0,6 y los pesos 5, 8 y 5? De obligar a que sea exacta con todas las curvas hechas de potencias hasta `x**5`. Debajo de esa, de 0 a 6, da 7776 con un solo trozo, que es justo lo que hay. No hace falta saber deducirlo para usarlo.

Tiene un regalo: **no mira en los bordes**. Si la función da un salto justo ahí, o se rompe, le da igual. Pero tampoco se entera de que un área sea infinita: con `1 / x`, de 0 a 1, contesta 5,97 con 10 trozos y 8,27 con 100.

```datos
round(gauss_de_tres(lambda x: 3.14 * (3 - 0.04 * x**2)**2, -5, 5, 2), 6) = 226.08
round(gauss_de_tres(lambda x: 3.14 * (3 - 0.04 * x**2)**2, -5, 5, 1), 6) = 226.08
round(gauss_de_tres(lambda x: x**5, 0, 6, 1), 6) = 7776
round(gauss_de_tres(lambda x: x // 1, 0, 3, 3), 9) = 3
round(gauss_de_tres(lambda x: 1 / x, 0, 1, 10), 2) = 5.97
round(gauss_de_tres(lambda x: 1 / x, 0, 1, 100), 2) = 8.27
```

### Cuál usar

| Si… | Usa |
|---|---|
| Tienes la función, y es suave | `simpson` |
| No quieres pensar si el número es par | `simpson_par` |
| Ya tienes los trapecios hechos | `simpson_con_trapecios` |
| Cada medida cuesta mucho, o la función se rompe en el borde | `gauss_de_tres` |
| No sabes cuántos trozos hacen falta | `trozos_para`, en «Resolver» |
| Tienes medidas sueltas y no una función | `np.trapezoid`, o tu `litros`, de la ficha anterior: los trozos no suelen medir lo mismo |
| Quieres la mejor respuesta y saber si fiarte | `quad`, de `scipy`. Se ve «En la práctica» |

## En la práctica

### Lo que se usa

`quad`, de [scipy](libreria/scipy). No le dices en cuántos trozos partir: lo decide sola.

```python
from scipy.integrate import quad

area, error = quad(lambda x: 3.14 * (3 - 0.04 * x**2) ** 2, -5, 5)
print(round(area, 6))
print(error < 1e-9)
```

```salida
226.08
True
```

```python-nuevo
`quad()`: Mide el área debajo de una función. Entrega dos cosas: el resultado, y cuánto calcula que se puede equivocar.
`math.inf`: Infinito, mayor que cualquier número. Sale más abajo.
```

### Qué hace distinto

Lleva la idea de Gauss mucho más lejos: 21 puntos por trozo, muy bien elegidos. Con esos mismos puntos hace **dos cuentas**, una mejor que la otra. Si se parecen, ha terminado. Si no, parte ese trozo por la mitad y lo repite **solo ahí**. Los sitios fáciles salen a la primera, y el trabajo se va a los difíciles.

Y llega hasta el infinito. `quad(lambda x: 1 / x**2, 1, math.inf)` da 1: la curva no se acaba nunca, y el área sí.

### Cuánto se gana

```ventaja
pregunta: Con 100 000 trozos, ¿cuánto más rápida será `quad`?
una: simpson(f, -5, 5, n)
otra: quad(f, -5, 5)[0]
crece: trozos
con: 300, 1000, 10000, 100000
hasta: 1000000
importa: from scipy.integrate import quad
prepara: f = lambda x: 3.14 * (3 - 0.04 * x**2) ** 2
da: 300 a 30000
al crecer: se dispara
explicacion: Miles de veces. `quad` llama a tu función 21 veces y termina, porque con esas ya le sale. La tuya la llama tantas veces como le digas. Pero mira las cifras: con 100 trozos ya tenías bien las ocho primeras. Lo que se gana de verdad es no tener que elegir.
```

### Qué límites quita

```destinos
simpson(lambda x: 3.14 * (3 - 0.04 * x**2)**2, -5, 5, 3) = 202.6139917695473 → round(quad(lambda x: 3.14 * (3 - 0.04 * x**2)**2, -5, 5)[0], 6) = 226.08 | Desaparece | No hay ningún número que elegir, ni par ni impar.
simpson(lambda x: x // 1, 0, 3, 12) = 3.25 → round(quad(lambda x: x // 1, 0, 3)[0], 6) = 3.0 | Desaparece | Aquí acierta a la primera, por suerte: la escalera es igual a los dos lados del centro. De 0 a 2.5 nota que las dos cuentas no se parecen, y parte por los saltos una y otra vez.
abs(round(quad(lambda x: 1 / (1 + 1e10 * (x - 0.3)**2), 0, 1)[0], 6)) = 0.0 | Aparece | Un pico tan estrecho que ningún punto cae dentro. El área es 0,000031, y dice que se equivoca en menos de 0,000000001. Si sabes dónde está el pico, corta por ahí.
```

### Una costumbre: decir cuánto te puedes equivocar

Un resultado sin su error no se sabe si vale. Con esta regla es fácil: se hace con `n` trozos y con el doble. Como el error baja dieciséis veces, lo que queda es **la quinceava parte de lo que ha cambiado**.

```python
def simpson_con_error(f, a, b, n):
    antes = simpson(f, a, b, n)
    ahora = simpson(f, a, b, 2 * n)
    return ahora, abs(ahora - antes) / 15


print(simpson_con_error(lambda x: 3.14 * (3 - 0.04 * x**2) ** 2, -5, 5, 2))
```

```salida
(226.3416666666667, 0.26166666666666366)
```

Dice que se puede equivocar en 0,26. Se equivoca en 0,26. Quien reciba esos dos números sabe si le bastan o si tiene que pedir más trozos. Es una estimación, no una promesa: con un pico que nadie mira, los dos resultados coinciden y están mal.

### Cuándo escribir la tuya

Cuando no hay `scipy`, o cuando las medidas ya están hechas y no puedes pedir más. Los planos de un tonel, de un pantano o de un barco traen unas cuantas secciones, y con esas te tienes que apañar.

## Resolver

Cuatro problemas, de menos a más, y al final una función con un fallo, para romperla. No hacen falta para seguir.

### Lo que cabe en un tonel

Escribe `tonel`, que recibe el alto y los tres **radios**: el de arriba, el de en medio y el de abajo. Devuelve cuánto cabe. Usa 3,14, como hasta ahora.

```problema
clase: Usarlo
casos: tonel(10, 2, 3, 2) = 230.26666666666668; tonel(10, 1, 1, 1) = 31.4; tonel(3, 0, 1, 2) = 12.56; tonel(6, 0, 3, 0) = 113.04
pista: Cada medida es lo que mide un círculo, y no su radio.
pista: Con las tres áreas, la regla de Kepler: por el alto y entre 6.
```

```empieza
def tonel(alto, arriba, medio, abajo):
    return alto * (arriba + 4 * medio + abajo) / 6
```

```resuelto
def tonel(alto, arriba, medio, abajo):
    return 3.14 * alto * (arriba**2 + 4 * medio**2 + abajo**2) / 6
```

El primero es el de Kepler. El segundo es un cilindro. El tercero, un cono, y el cuarto, **una bola**. En los tres sale el número justo: con una sola fórmula te ahorras aprender tres.

### La temperatura de un día

Un termómetro dice la temperatura de cada momento: `f(hora)`. ¿Cuál ha sido la **media** del día? No es la de la mañana más la de la noche entre dos: hay que contar todos los momentos. Escribe `media_de(f, a, b, n)`, que la calcula con `simpson` y `n` trozos.

```problema
clase: Usarlo
casos: media_de(lambda h: 15, 0, 24, 4) = 15; media_de(lambda h: 10 + h * (24 - h) / 12, 0, 24, 4) = 18; media_de(lambda x: x * x, 0, 6, 2) = 12; media_de(lambda x: x, 2, 8, 2) = 5
pista: Imagina que el área fuese un rectángulo igual de ancho. ¿Qué alto tendría?
pista: El área, dividida entre lo que mide el tramo.
```

```empieza
def media_de(f, a, b, n):
    return (f(a) + f(b)) / 2
```

```resuelto
def media_de(f, a, b, n):
    return simpson(f, a, b, n) / (b - a)
```

En el segundo caso, la noche está a 10 grados y el mediodía, a 22. La media es 18, y no 16: pasa más rato cerca de lo más alto.

### Cuánta gente mide eso

Las estaturas forman una **campana**: casi todo el mundo está cerca de la media, y cada vez menos según te alejas. La curva ya está escrita en el código de abajo: `reparto` dice lo ancha que es, y 2,71828 es un número que sale siempre que algo crece o mengua en proporción a lo que hay. Debajo de la campana entera hay `2.50663 * reparto`.

Escribe `entre(desde, hasta, media, reparto)`, que dice qué parte de la gente está entre esas dos estaturas.

```problema
clase: Darle la vuelta
casos: round(entre(168, 182, 175, 7), 4) = 0.6827; round(entre(175, 189, 175, 7), 4) = 0.4772; entre(175, 175, 175, 7) = 0; round(entre(147, 203, 175, 7), 4) = 0.9999; round(entre(85, 115, 100, 15), 4) = 0.6827
pista: La campana ya la tienes. Falta el área entre las dos estaturas. Con 100 trozos sobra.
pista: La parte es esa área, dividida entre la de la campana entera.
```

```empieza
def entre(desde, hasta, media, reparto):
    campana = lambda x: 2.71828 ** (-(((x - media) / reparto) ** 2) / 2)
    return campana(hasta) - campana(desde)
```

```resuelto
def entre(desde, hasta, media, reparto):
    campana = lambda x: 2.71828 ** (-(((x - media) / reparto) ** 2) / 2)
    return simpson(campana, desde, hasta, 100) / (2.50663 * reparto)
```

Si la media es 175 y el reparto 7, dos de cada tres personas miden entre 168 y 182. Esta área **no tiene fórmula**: nadie puede escribirla con sumas, potencias y raíces. Las tablas de los libros de estadística salieron de cuentas como esta.

### Cuántos trozos hacen falta

Hasta ahora elegías tú los trozos, a ojo. Escribe `trozos_para(f, a, b, error)`, que los encuentra: empieza con 2 y va al doble, hasta que un resultado se separe del anterior en `error` o menos. Devuelve cuántos trozos tenía el último.

```problema
clase: Combinarlo
casos: trozos_para(lambda x: 3.14 * (3 - 0.04 * x**2)**2, -5, 5, 1) = 8; trozos_para(lambda x: 3.14 * (3 - 0.04 * x**2)**2, -5, 5, 0.001) = 32; trozos_para(lambda x: x**3, 0, 4, 0.001) = 4; trozos_para(lambda x: 1 / x, 1, 2, 0.000001) = 32; trozos_para(lambda x: 0, 0, 5, 0) = 4
pista: Hacen falta dos resultados a la vez: el de antes y el de ahora.
pista: `while abs(simpson(f, a, b, 2 * n) - simpson(f, a, b, n)) > error`, y dentro se dobla `n`.
```

```empieza
def trozos_para(f, a, b, error):
    n = 2
    while simpson(f, a, b, n) > error:
        n = 2 * n
    return n
```

```resuelto
def trozos_para(f, a, b, error):
    n = 2
    while abs(simpson(f, a, b, 2 * n) - simpson(f, a, b, n)) > error:
        n = 2 * n
    return 2 * n
```

Para acertar los litros del tonel con tres decimales bastan 32 trozos. Es la pregunta que de verdad se hace quien usa esto: no «cuántos trozos pongo», sino «cuánto me puedo equivocar».

### Todo cuadra

Quien escribió esta versión probó con números redondos, y en todos salía bien.

```rompe
casos: simpson(lambda x: x * x, 0, 6, 2) = 72.0; simpson(lambda x: x**3, 0, 4, 2) = 64.0; simpson(lambda x: x * x, 0, 12, 4) = 576.0
vale: n > 0 and n % 2 == 0 | El número de trozos tiene que ser par, y mayor que 0.
rompe: lambda x: x * x, 0, 3, 2
pista: En los tres casos, el tramo se reparte sin que sobre nada.
pista: Fíjate en la primera línea de dentro. ¿Qué diferencia hay entre `/` y `//`?
```

```rota
def simpson(f, a, b, n):
    ancho = (b - a) // n
    total = f(a) + f(b)
    for i in range(1, n):
        if i % 2 == 1:
            total += 4 * f(a + i * ancho)
        else:
            total += 2 * f(a + i * ancho)
    return total * ancho / 3
```

`//` se queda con la parte entera. 3 entre 2 da 1, y los trozos dejan sin mirar un pedazo al final. Con números que se reparten justos no se nota nada.

Al elegir casos de prueba, pon siempre uno que **no salga redondo**. Los números bonitos esconden los fallos.
