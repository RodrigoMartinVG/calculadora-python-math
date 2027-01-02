# Runge-Kutta 4
funcion: runge_kutta
entradas: f = lambda t, y: -0.1 * (y - 20), y = 90, t0 = 0, t1 = 20, pasos = 5
columnas: k1, k2, k3, k4, y
ademas: {"curva": runge_kutta(f, y, t0, t1, 400), "euler": euler(f, y, t0, t1, 4 * pasos)[-1]}
resumen: Lo mismo que Euler, mirando cuatro veces en cada paso. Se equivoca cientos de veces menos.
aprendes: a gastar el trabajo donde más rinde, y a comprobar que un método hace lo que promete.
siguiente: Un café se describe con un número. Un columpio, no: con una foto no sabes si va o viene. En la próxima, el mismo método sigue varias cosas a la vez.

## A mano

El café de antes: 90 grados, en una cocina a 20. Euler mira una vez, ve que pierde 7 grados por minuto y se lo cree durante cuatro minutos. Le sale a 62. De verdad está a 66,92. **¿Cómo acertar más sin dar más pasos?**

El fallo está en usar todo el rato el ritmo del principio, que es el más alto. Lo suyo sería usar el ritmo **medio** de esos cuatro minutos. Nadie te lo da, pero puedes ir a mirar:

1. Al empezar pierde **7** por minuto.
2. Con ese ritmo, a mitad de camino estaría a 76. Ahí perdería **5,6**.
3. Ese 7 era demasiado, así que vuelves al principio y vas otra vez a la mitad, ahora con 5,6. Estaría a 78,8, y perdería **5,88**.
4. Con 5,88 vas hasta el final. Estaría a 66,48, y perdería **4,648**.

Cuatro miradas: una al empezar, dos en medio y una al acabar. Se hace la media, y las de en medio cuentan el doble, porque son las que mejor dicen cómo va el paso: (7 + 2 × 5,6 + 2 × 5,88 + 4,648) / 6 = 5,768.

Y ahora sí, se avanza: 90 − 4 × 5,768 = **66,928**. Euler se equivocaba en cinco grados. Esto, en menos de una centésima.

**Ahora tú.** Algo vale 0 y cambia a un ritmo que es el doble de la hora: 0 en la hora 0, 2 en la hora 1, 4 en la hora 2. ¿Qué ven las cuatro miradas en un paso de dos horas? ¿Cuánto sale?

```respuesta
Ven **0, 2, 2 y 4**: la del principio, las dos de la hora 1 y la de la hora 2. La media es (0 + 2 × 2 + 2 × 2 + 4) / 6 = 2, y en dos horas son **4**. Es justo lo que tiene que dar. Euler se habría creído el 0 del principio, y no se habría movido.
```

```datos
round(runge_kutta(lambda t, y: -0.1 * (y - 20), 90, 0, 4, 1)[-1], 3) = 66.928
round(20 + 70 * math.exp(-0.4), 2) = 66.92
runge_kutta(lambda t, y: 2 * t, 0, 0, 2, 1)[-1] == 4 = True
euler(lambda t, y: 2 * t, 0, 0, 2, 1)[-1] == 0 = True
```

## Predecir

Es el bucle de Euler. Solo cambia lo que hay entre saber la hora y avanzar: en lugar de una mirada, cuatro.

```partes
2: Cuánto dura cada paso
6: Mira al empezar
7: Mira a medio camino, yendo con la primera
8: Vuelve a mirar a medio camino, yendo con la segunda
9: Mira al final, yendo con la tercera
10: Avanza con la media, donde las de en medio cuentan doble
```

```predecir
pregunta: ¿Cuántas veces le pregunta a `f` en 5 pasos?
respuesta: 20
comprobar: veces 6+7+8+9 runge_kutta(lambda t, y: -0.1 * (y - 20), 90, 0, 20, 5)
si 5: Eso es lo que pregunta Euler. ¿Cuántas líneas llaman a `f` dentro del bucle?
si 30: El 6 de la línea 10 es para hacer la media. No son seis miradas.
si 4: Eso es en cada paso.
pista: Cuenta las líneas del bucle donde aparece `f(`.
explicacion: Cuatro en cada paso. Cuesta lo mismo que Euler con 20 pasos. Lo que importa es si lo aprovecha mejor.
```

```predecir
pregunta: Algo vale 10 y cambia siempre a ritmo 3. Con un paso de 2, ¿cuánto sale?
respuesta: 16
comprobar: da runge_kutta(lambda t, y: 3, 10, 0, 2, 1)[-1]
si 46: Falta dividir entre 6.
si 13: El paso dura 2, no 1.
pista: Las cuatro miradas ven un 3. ¿Cuánto es 3 + 2 × 3 + 2 × 3 + 3, entre 6?
explicacion: 10 más 2 por 3. Las cuatro miradas dicen lo mismo, y su media también. Por eso se divide entre 6: son cuatro, pero dos cuentan doble.
```

```repaso
pregunta: Con {pasos} pasos, ¿cuántas veces mira el ritmo?
comprobar: veces 6+7+8+9 runge_kutta({f}, {y}, {t0}, {t1}, {pasos})
con: lambda t, y: 1, 0, 0, 1, 3; lambda t, y: t, 2, 0, 4, 8; lambda t, y: -y, 5, 0, 1, 10; lambda t, y: 2, 0, 1, 3, 25; lambda t, y: t, 1, 0, 2, 50; lambda t, y: -y, 9, 0, 3, 100
pista: Al empezar el paso, a medio camino y al final. ¿Cuántas son a medio camino?
explicacion: Cuatro por paso. A cambio, con el doble de pasos se equivoca dieciséis veces menos, y Euler, solo la mitad.
```

## Ejecutar

Arriba, un solo paso visto de cerca: cada rayita es una mirada, con la cuesta que ha encontrado ahí. Debajo, el camino entero.

```frases
2: De {t0} a {t1} hay {t1 - t0} minutos. ¿Cuánto dura cada uno de los {pasos} pasos?
3: Cada paso dura {h} minutos. Se empieza en {y}.
4 si veces[4] == 1: Empieza el camino.
4 si veces[4] > pasos: Ya ha llegado al minuto {t1}.
4: Ahora vale {round(y, 3)}. ¿Queda otro paso?
5: Otro paso. ¿Qué hora es?
6: Minuto {round(t, 2)}, y vale {round(y, 2)}. Primera mirada: ¿a qué ritmo cambia aquí?
7: Cambia {round(k1, 3)} por minuto. Con ese ritmo se acerca hasta la mitad del paso, y vuelve a mirar.
8: Ahí cambiaría {round(k2, 3)}. Vuelve al principio y se acerca otra vez a la mitad, ahora con este.
9: La segunda vez ve {round(k3, 3)}. Con ese va hasta el final del paso, y mira por última vez.
10: Al final cambiaría {round(k4, 3)}. La media, con las de en medio dobles, es {round((k1 + 2 * k2 + 2 * k3 + k4) / 6, 3)}. Con esa avanza de verdad.
11: Ahora vale {round(y, 3)}. Se apunta.
12: Se acabó el tiempo.
fin: Devuelve {valor}. Al final quedan {round(valor[-1], 3)}.
```

```pregunta
7 si veces[7] <= 2 and k1: Ahora cambia {round(k1, 2)} por minuto. A mitad del paso, ¿cambiará más deprisa o más despacio?
opciones: {["Más deprisa", "Igual", "Más despacio"]}
respuesta: {"Igual" if abs(abs(f(t + h / 2, y + h / 2 * k1)) - abs(k1)) < 1e-9 else "Más deprisa" if abs(f(t + h / 2, y + h / 2 * k1)) > abs(k1) else "Más despacio"}
comprobar: {"Igual" if abs(abs(luego(8)["k2"]) - abs(k1)) < 1e-9 else "Más deprisa" if abs(luego(8)["k2"]) > abs(k1) else "Más despacio"}
acierto: Sí. Ahí cambiaría {round(f(t + h / 2, y + h / 2 * k1), 2)} por minuto.
fallo si dicha == "Igual": No del todo. Ahí cambiaría {round(f(t + h / 2, y + h / 2 * k1), 2)}, y por eso merece la pena mirar.
fallo: Al revés: ahí cambiaría {round(f(t + h / 2, y + h / 2 * k1), 2)} por minuto.
```

Baja a **un solo paso** de veinte minutos. ¿Dónde mira cada vez? ¿Se fía demasiado de la primera mirada?

## Entender

**Por qué funciona.** Lo que de verdad avanza algo es su ritmo medio. Euler usa el del principio, que casi nunca es el medio. Aquí se pregunta en tres sitios del paso. Como para ir a mirar hay que saber cómo estará allí, cada mirada se apoya en la anterior, y la segunda de en medio corrige a la primera.

**Por qué esos pesos.** Ya los conoces. Si el ritmo dependiera solo de la hora, las dos miradas de en medio verían lo mismo y juntas pesarían 4. Quedaría 1, 4, 1, entre 6: **la regla de Simpson**, la de la etapa 5.

**Cuánto se gana.** Con las mismas miradas que Euler, el café acaba así de lejos de los 29,473 grados buenos:

| Miradas | 20 | 40 | 80 |
|---|---|---|---|
| Euler | 0,96 | 0,48 | 0,24 |
| Runge-Kutta | 0,0057 | 0,0003 | 0,00002 |

Con el doble de trabajo, Euler se equivoca la mitad. Este, **dieciséis veces menos**: 2 × 2 × 2 × 2. Por eso lleva un 4 en el nombre.

**De dónde sale.** Carl Runge tuvo la idea de mirar varias veces en 1895, y Martin Kutta dio con estos pesos en 1901. Hay otros, pero estos se hacen bien a mano, que era lo que había.

```lineas
1: Recibe lo mismo que `euler`, así que se cambia uno por otro sin tocar nada más.
2: Lo que dura cada paso.
3: El camino, que empieza donde estamos.
4: Una vuelta por paso.
5: La hora a la que empieza el paso.
6: El ritmo al empezar. Aquí acabaría Euler.
7: El ritmo a medio paso, si se ha llegado con el primero. Cambian las dos cosas: la hora y cuánto hay.
8: Otra vez a medio paso, pero llegando con el segundo.
9: El ritmo al final, llegando con el tercero.
10: Se avanza con la media. Las dos de en medio, dobles. En total pesan 6.
11: Se guarda.
12: El camino entero.
```

```datos
round(20 + 70 * math.exp(-2), 3) = 29.473
[round(20 + 70 * math.exp(-2) - euler(lambda t, y: -0.1 * (y - 20), 90, 0, 20, n)[-1], 2) for n in (20, 40, 80)] == [0.96, 0.48, 0.24] = True
[round(abs(20 + 70 * math.exp(-2) - runge_kutta(lambda t, y: -0.1 * (y - 20), 90, 0, 20, n)[-1]), 5) for n in (5, 10, 20)] == [0.00565, 0.0003, 0.00002] = True
```

## Cambiar

¿Hacen falta las cuatro? Escribe `dos_miradas`, que recibe lo mismo y mira solo dos veces: al empezar y, con ese ritmo, a medio paso. Después avanza **el paso entero con la segunda**, y de la primera se olvida.

```cambiar
funcion: dos_miradas
pista: La primera solo sirve para llegar a la mitad. Hace falta una línea más, igual que la 7 de la oficial, y que la que avanza use esa.
casos: [round(y, 3) for y in dos_miradas(lambda t, y: -0.1 * (y - 20), 90, 0, 20, 5)] = [90, 67.6, 52.368, 42.01, 34.967, 30.178]; dos_miradas(lambda t, y: 3, 10, 0, 2, 1) = [10, 16.0]; dos_miradas(lambda t, y: 2 * t, 0, 0, 4, 2) = [0, 4.0, 16.0]; dos_miradas(lambda t, y: y, 1, 0, 2, 2) = [1, 2.5, 6.25]; dos_miradas(lambda t, y: 3 * t * t, 1, 1, 3, 1) = [1, 25.0]
```

```inicio
def dos_miradas(f, y, t0, t1, pasos):
    h = (t1 - t0) / pasos
    camino = [y]
    for i in range(pasos):
        t = t0 + i * h
        k1 = f(t, y)
        y = y + h * k1
        camino.append(y)
    return camino
```

```solucion
def dos_miradas(f, y, t0, t1, pasos):
    h = (t1 - t0) / pasos
    camino = [y]
    for i in range(pasos):
        t = t0 + i * h
        k1 = f(t, y)
        k2 = f(t + h / 2, y + h / 2 * k1)
        y = y + h * k2
        camino.append(y)
    return camino
```

Con 5 pasos se equivoca en siete décimas. Euler, en cuatro grados, y el de cuatro miradas, en seis milésimas. Con el doble de pasos, el error de este baja a la cuarta parte. Una mirada, la mitad. Dos, la cuarta parte. Cuatro, dieciséis veces menos. Y ahí se acaba el chollo: con cinco miradas no se consigue 32. Por eso, cuando alguien lo escribe a mano, casi siempre son cuatro.

## Llevar al límite

```limite
runge_kutta(lambda t, y: 3 * t * t, 0, 0, 2, 1) = [0, 8.0] | Correcto, y exacto con un solo paso. Si el ritmo solo depende de la hora, es la regla de Simpson: `simpson`, la de la etapa 5, da lo mismo.
[round(y) for y in runge_kutta(lambda t, y: -3 * y, 70, 0, 10, 4)] = [70, 5820, 483956, 40240217, 3345911195] | Falla. La gota que se enfría muy deprisa. Con pasos tan largos explota, y peor que Euler: cada mirada se fía de la anterior, que ya iba mal.
runge_kutta(lambda t, y: 10 if 3 < t < 3.5 else 0, 0, 0, 10, 5) = [0, 0.0, 0.0, 0.0, 0.0, 0.0] | Falla. Un grifo que echa 10 litros por minuto, abierto medio minuto. Tendría que haber 5 litros. No se ha enterado: ninguna de las miradas cae dentro.
```

```arreglo
caso: [round(y) for y in runge_kutta(lambda t, y: -3 * y, 70, 0, 10, 4)]
pista: Al principio la gota cambia muchísimo y hacen falta pasos cortos. Después está fría, no pasa nada y se podría ir a zancadas. ¿Cómo puede saber el programa si un paso le ha salido bien sin conocer la respuesta?
idea: Dar cada paso **dos veces**: una entero, y otra en dos mitades. Si las dos llegan casi al mismo sitio, el paso era bueno y el siguiente puede ser el doble de largo. Si no, se tira y se prueba con la mitad. Ya no se le dice cuántos pasos dar, sino cuánto se le permite equivocarse en cada uno.
prueba: round(runge_kutta_con_cuidado(lambda t, y: -3 * y, 70, 0, 10, 0.01)[-1][1], 3) = 0.003; len(runge_kutta_con_cuidado(lambda t, y: -3 * y, 70, 0, 10, 0.01)) = 19; round(runge_kutta_con_cuidado(lambda t, y: -0.1 * (y - 20), 90, 0, 20, 0.001)[-1][1], 3) = 29.473
cuesta: Cada paso se calcula el triple, y los que salen mal se tiran. Como los pasos ya no son iguales, tiene que devolver también a qué hora es cada uno. El margen es para cada paso, y los fallos se suman: si algo crece deprisa, al final pueden ser mucho más que el margen. Y solo sabe ir hacia delante.
```

```arreglado
runge_kutta_con_cuidado
```

```arreglo
caso: runge_kutta(lambda t, y: 10 if 3 < t < 3.5 else 0, 0, 0, 10, 5)
pista: Con el arreglo de arriba tampoco se entera: como todo está tranquilo, cada vez da pasos más largos. ¿Quién sí sabe que el grifo se abre en el minuto 3?
idea: Lo sabes tú. Se parte el camino donde algo se abre o se cierra, y se sigue cada tramo por separado, empezando donde acabó el anterior. Dentro de cada uno no hay saltos, y ahí el método funciona.
prueba: runge_kutta_por_tramos([(lambda t, y: 0, 3), (lambda t, y: 10, 3.5), (lambda t, y: 0, 10)], 0, 0, 2) = [0, 0.0, 0.0, 2.5, 5.0, 5.0, 5.0]; runge_kutta_por_tramos([(lambda t, y: 2, 4), (lambda t, y: -1, 6)], 10, 0, 1) = [10, 18.0, 16.0]
cuesta: Hay que saber de antemano cuándo cambia todo. Si el grifo lo abre alguien cuando quiere, no sirve: solo queda mirar a menudo.
```

```arreglado
runge_kutta_por_tramos
```

**Ya sabes** que no hace falta trabajar más, sino mirar donde hay que mirar, y que un programa puede vigilar cuánto se equivoca sin conocer la respuesta.

**Hoy** es lo que se usa si no se dice otra cosa. `solve_ivp`, de SciPy, y `ode45`, de MATLAB, llevan dentro uno de la misma familia, con un par de miradas más para vigilarse a sí mismo: la idea del primer arreglo.

## Variantes

La primera mira también cuatro veces, en otros sitios. La segunda mira solo una vez por paso, y se acuerda de lo que vio en el anterior.

### Mirar en los tercios

En lugar de dos veces en el medio, una al primer tercio y otra al segundo. También la publicó Kutta, el mismo año.

```variante
funcion: runge_kutta_tres_octavos
tipo: Escrita de otra forma
mide: veces que mira = 6 + 7 + 8 + 9; veces que mira = 6 + 7 + 8 + 9
datos: lambda t, y: -0.1 * (y - 20), 90, 0, 20, 5; lambda t, y: y, 1, 0, 2, 2; lambda t, y: t * y, 1, 0, 2, 20
iguales: 1 <= t1 - t0 <= 20 and pasos >= t1 - t0
margen: 0.0001
```

```predecir
pregunta: Aquí las miradas pesan 1, 3, 3 y 1. ¿Entre cuánto hay que dividir?
respuesta: 8
comprobar: da round((3 * 3 * (1 / 3) ** 2 + 3 * 3 * (2 / 3) ** 2 + 3) / runge_kutta_tres_octavos(lambda t, y: 3 * t * t, 0, 0, 1, 1)[-1])
si 4: Son cuatro miradas, pero no todas cuentan una vez.
si 6: Eso era con 1, 2, 2 y 1.
pista: Si todas vieran lo mismo, la media tendría que ser eso mismo.
explicacion: 1 + 3 + 3 + 1. Los pesos siempre suman lo que hay debajo. De ahí el nombre: «la regla de los tres octavos».
```

Con el café se equivoca exactamente lo mismo. En muchos otros casos, un poco menos, y en alguno, bastante más. A cambio, las cuentas son más incómodas. En un ordenador da igual una que otra. Se ha quedado la primera por costumbre, y porque en 1901 las cuentas las hacía una persona.

### Acordarse de lo que vio

Mirar cuesta. Si `f` es el tiempo de todo un país, cada mirada son minutos de ordenador. Y el método tira las cuatro a la basura en cuanto da el paso. Este se guarda la última. Con el ritmo de antes y el de ahora ya se ve **hacia dónde va** el ritmo, y se puede adelantar un poco.

```variante
funcion: adams
tipo: Otra idea
mide: veces que mira = 6 + 7 + 8 + 9; veces que mira = 4 + 6
datos: lambda t, y: -0.1 * (y - 20), 90, 0, 20, 5; lambda t, y: -0.1 * (y - 20), 90, 0, 20, 20; lambda t, y: -0.1 * (y - 20), 90, 0, 20, 80
iguales: 1 <= t1 - t0 <= 5 and pasos >= 40
margen: 0.02
```

```predecir
pregunta: ¿Cuántas veces mira en 20 pasos?
respuesta: 21
comprobar: veces 4+6 adams(lambda t, y: -0.1 * (y - 20), 90, 0, 20, 20)
si 20: Antes de empezar el bucle también hay una llamada a `f`.
si 80: Esas son las de la oficial.
pista: Una por vuelta. ¿Y fuera del bucle?
explicacion: Una por paso y la del principio, porque en el primer paso todavía no hay un «antes» que recordar.
```

Con 80 pasos mira 81 veces, casi las mismas que la oficial con 20, y se equivoca en dos milésimas. La oficial, en dos cienmilésimas. Aquí pierde. Compensa **cuando los pasos tienen que ser cortos por otro motivo**, como en la previsión del tiempo, donde en un paso largo el viento se saltaría casillas del mapa. Entonces cada paso cuesta una sola mirada, como en Euler, y se equivoca mucho menos que él.

```datos
round(abs(20 + 70 * math.exp(-2) - runge_kutta(lambda t, y: -0.1 * (y - 20), 90, 0, 20, 20)[-1]), 5) == 0.00002 = True
```

### Cuál usar

| Si… | Usa |
|---|---|
| Algo cambia con suavidad, que es casi siempre | `runge_kutta` |
| Cambia a ratos muy deprisa, o solo sabes cuánto te puedes equivocar | `runge_kutta_con_cuidado`, un arreglo de «Llevar al límite» |
| Algo se abre, se cierra o choca a una hora que conoces | `runge_kutta_por_tramos`, el otro |
| Los pasos tienen que ser cortos de todas formas, y cada mirada es cara | `adams` |
| Haces las cuentas con tercios | `runge_kutta_tres_octavos`, que da casi lo mismo |
| El ritmo solo depende de la hora | `simpson`, de la etapa 5 |

## En la práctica

### Lo que se usa

`solve_ivp`, de SciPy. Se le da la función, entre qué dos horas y cuánto hay al empezar, dentro de una lista. Los pasos los elige él.

```python
from scipy.integrate import solve_ivp


def cafe(t, y):
    return -0.1 * (y - 20)


r = solve_ivp(cafe, (0, 20), [90], rtol=1e-6)
print(r.t.round(1))
print(r.y[0].round(2))
print(r.nfev)
```

```salida
[ 0.   0.   0.5  2.9  5.4  7.9 10.4 12.9 15.5 18.2 20. ]
[90.   89.71 86.84 72.17 60.86 51.9  44.81 39.21 34.79 31.32 29.47]
62
```

```python-nuevo
`from scipy.integrate import solve_ivp`: Trae la función que sigue algo que cambia. El nombre es «resolver un problema del que se conoce el comienzo», en inglés y abreviado.
`solve_ivp()`: Recibe el ritmo, la primera hora y la última, y una lista con lo que hay al empezar.
`rtol=1e-6`: Cuánto se le permite equivocarse: aquí, una parte entre un millón. `1e-6` es 0.000001.
`.t`: A qué hora es cada paso.
`.y`: Lo que había en cada uno. Es una tabla con una fila por cada cosa que cambia. Aquí solo hay una, `r.y[0]`.
`.nfev`: Cuántas veces ha mirado.
```

Empieza con pasos muy cortos, ve que todo va bien y los alarga hasta casi tres minutos.

También contesta a «¿cuándo?». Se le da una función que valga 0 en el momento que se busca, y dice a qué hora pasa:

```python
from scipy.integrate import solve_ivp


def cafe(t, y):
    return -0.1 * (y - 20)


def a_50(t, y):
    return y[0] - 50


r = solve_ivp(cafe, (0, 60), [90], events=a_50, rtol=1e-6)
r.t_events[0].round(2)
```

```salida
array([8.47])
```

```python-nuevo
`events=a_50`: Un aviso. Cada vez que `a_50` pasa por 0, apunta la hora.
`.t_events`: Las horas de cada aviso. Es una lista, porque se pueden poner varios.
```

### Qué hace distinto

Es otro método de la misma familia, con seis miradas. Con ellas saca dos respuestas, una mejor que la otra. Lo que se separan le dice cuánto se está equivocando, y con eso alarga o acorta el paso siguiente. Es la idea de `runge_kutta_con_cuidado`, pero sin calcular todo dos veces.

### Cuánto se gana

```ventaja
pregunta: Tú das 10 000 pasos por si acaso. ¿Cuánto más rápida será `solve_ivp`?
una: round(runge_kutta(cafe, 90, 0, 20, n)[-1], 2)
otra: round(float(solve_ivp(cafe, (0, 20), [90], rtol=1e-8, atol=1e-8).y[0][-1]), 2)
crece: pasos
con: 10, 100, 1000, 10000
hasta: 50000
importa: from scipy.integrate import solve_ivp
importa: def cafe(t, y):
importa:     return -0.1 * (y - 20)
da: 3 a 300
al crecer: se dispara
explicacion: No corre más: trabaja menos. Con 10 pasos gana la tuya de largo, y ya se equivoca en menos de una milésima. Los otros 9990 no servían para nada. `solve_ivp` no es más rápida dando un paso, pero sabe cuándo parar.
```

### Qué límites quita

```destinos
[round(y) for y in runge_kutta(lambda t, y: -3 * y, 70, 0, 10, 4)] = [70, 5820, 483956, 40240217, 3345911195] → round(float(solve_ivp(lambda t, y: -3 * y, (0, 10), [70]).y[0][-1]), 3) = 0.0 | Desaparece | Acorta los pasos mientras hace falta.
runge_kutta(lambda t, y: 10 if 3 < t < 3.5 else 0, 0, 0, 10, 5) = [0, 0.0, 0.0, 0.0, 0.0, 0.0] → float(solve_ivp(lambda t, y: [10 if 3 < t < 3.5 else 0], (0, 10), [0]).y[0][-1]) = 0.0 | Sigue | Tampoco se entera del grifo: como todo está tranquilo, da zancadas. Con `max_step=0.1` no le quedaría más remedio que mirar.
round(float(solve_ivp(lambda t, y: -0.1 * (y - 20), (0, 20), [90]).y[0][-1]), 3) = 29.487 | Aparece | Si no se le dice nada, solo cuida tres cifras. Son 29,473.
```

### Una costumbre: comprobar que el error baja como tiene que bajar

En esta función es muy fácil equivocarse en una letra. Y no se nota: el resultado es un poco peor, pero sigue pareciendo bueno. Esta tiene un fallo:

```python
def con_fallo(f, y, t0, t1, pasos):
    h = (t1 - t0) / pasos
    for i in range(pasos):
        t = t0 + i * h
        k1 = f(t, y)
        k2 = f(t + h / 2, y + h / 2 * k1)
        k3 = f(t + h / 2, y + h / 2 * k1)
        k4 = f(t + h, y + h * k3)
        y = y + h * (k1 + 2 * k2 + 2 * k3 + k4) / 6
    return [y]


def cafe(t, y):
    return -0.1 * (y - 20)


def mejora(metodo):
    bueno = 29.47346982656289
    errores = [abs(metodo(cafe, 90, 0, 20, pasos)[-1] - bueno) for pasos in [10, 20]]
    return round(errores[0] / errores[1])


print(mejora(runge_kutta), mejora(con_fallo))
```

```salida
17 4
```

¿Ves el fallo? La línea de `k3` usa `k1`, y tenía que usar `k2`. Con 20 pasos da 29,49, que parece perfecto. Lo que la delata no es el resultado, sino **cómo mejora** al doblar los pasos: la oficial se equivoca 17 veces menos, y esta, solo 4. Un método que promete 16 no puede dar 4.

Se hace con cualquier cálculo que se acerque a la respuesta: se prueba con un caso que se sepa resolver, se dobla el trabajo y se mira si mejora lo que tiene que mejorar.

### Cuándo escribir la tuya

Cuando no hay SciPy: en un videojuego, en el ordenador de un dron, en otro lenguaje. Son doce líneas, se copian en cualquier sitio y cada paso cuesta siempre lo mismo. Con Python delante, `solve_ivp`.

## Resolver

Cuatro problemas, de menos a más, y al final una función con un fallo, para romperla. No hacen falta para seguir.

### Saltar de un avión

Al caer, la velocidad sube 9,8 metros por segundo cada segundo. Pero el aire frena, y frena **mucho más cuanto más deprisa vas**: `aire * v * v`. Escribe `velocidad_cayendo`, que recibe ese `aire` y los segundos que han pasado, y devuelve a qué velocidad se cae. Se empieza parado. Da diez pasos por segundo con `runge_kutta`.

```problema
clase: Usarlo
casos: round(velocidad_cayendo(0, 3), 1) = 29.4; round(velocidad_cayendo(0.0033, 1), 1) = 9.7; round(velocidad_cayendo(0.0033, 5), 1) = 39.0; round(velocidad_cayendo(0.0033, 12), 1) = 53.1; round(velocidad_cayendo(0.0033, 60), 1) = 54.5; round(velocidad_cayendo(0.3, 10), 1) = 5.7; round(velocidad_cayendo(0.3, 1), 5) = 5.35655
pista: Este código vale para la Luna, donde no hay aire. ¿De qué depende el ritmo, de la hora o de la velocidad?
pista: La velocidad cambia a ritmo `9.8 - aire * v * v`. Empieza en 0, va de 0 a `segundos`, y se dan `10 * segundos` pasos.
```

```empieza
def velocidad_cayendo(aire, segundos):
    return 9.8 * segundos
```

```resuelto
def velocidad_cayendo(aire, segundos):
    return runge_kutta(lambda t, v: 9.8 - aire * v * v, 0, 0, segundos, 10 * segundos)[-1]
```

Con 0,0033, que es una persona boca abajo, a los doce segundos ya casi no acelera, y se queda en 54 metros por segundo: unos 196 kilómetros por hora. Da igual desde dónde se salte. Con el paracaídas abierto, 0,3, son menos de 6. Es la bañera de la ficha anterior: se para donde lo que empuja y lo que frena valen lo mismo.

```datos
round(3.6 * runge_kutta(lambda t, v: 9.8 - 0.0033 * v * v, 0, 0, 60, 600)[-1]) = 196
```

### El área de debajo

Un ciclista apunta su velocidad en cada momento. Lo que ha recorrido es el área que queda debajo de esa curva. Ya la sabes medir con trapecios y con Simpson. Escribe `area_debajo` con lo de hoy: recibe la función, dónde empieza, dónde acaba y cuántos pasos se dan.

```problema
clase: Darle la vuelta
casos: area_debajo(lambda x: 5, 0, 4, 2) = 20.0; area_debajo(lambda x: x * x, 0, 3, 1) = 9.0; area_debajo(lambda x: x, 2, 6, 4) = 16.0; round(area_debajo(lambda x: 1 / x, 1, 2, 10), 5) = 0.69315; area_debajo(lambda x: x**3, 0, 2, 2) = 4.0
pista: Este código solo mira la altura del comienzo. Piensa en el área como algo que va creciendo según avanzas. ¿A qué ritmo crece?
pista: Crece tanto como alta sea la curva en ese sitio: `f(x)`. Da igual cuánta área haya ya. Empieza en 0.
```

```empieza
def area_debajo(f, a, b, pasos):
    return (b - a) * f(a)
```

```resuelto
def area_debajo(f, a, b, pasos):
    return runge_kutta(lambda x, area: f(x), 0, a, b, pasos)[-1]
```

Medir un área es seguir algo que crece. Es el mismo problema que el del café, más fácil, porque el ritmo no depende de lo que ya hay. Por eso lo de la etapa 5 y lo de hoy se parecen tanto: aquello era un caso particular.

### Cuántos pasos dar

Nadie sabe de antemano cuántos pasos hacen falta. Lo que se hace es doblar: 1, 2, 4, 8… hasta que **dos respuestas seguidas casi no cambian**. Escribe `pasos_que_hacen_falta`, que recibe el ritmo, lo que hay, las dos horas y el margen, y devuelve cuántos pasos tenía la última que probó.

```problema
clase: Darle la vuelta
casos: pasos_que_hacen_falta(lambda t, y: -0.1 * (y - 20), 90, 0, 20, 1) = 4; pasos_que_hacen_falta(lambda t, y: -0.1 * (y - 20), 90, 0, 20, 0.1) = 8; pasos_que_hacen_falta(lambda t, y: -0.1 * (y - 20), 90, 0, 20, 0.0001) = 32; pasos_que_hacen_falta(lambda t, y: 3, 0, 0, 10, 0) = 2; pasos_que_hacen_falta(lambda t, y: y, 1, 0, 5, 0.01) = 64
pista: Este código compara una respuesta consigo misma. Siempre se parecen mucho. ¿Con cuál habría que compararla?
pista: Guarda la respuesta con `pasos`. Calcula la del doble. Mientras se separen más que el margen, la del doble pasa a ser la de antes y se vuelve a doblar.
```

```empieza
def pasos_que_hacen_falta(f, y, t0, t1, margen):
    pasos = 1
    antes = runge_kutta(f, y, t0, t1, pasos)[-1]
    while abs(antes - runge_kutta(f, y, t0, t1, pasos)[-1]) > margen:
        pasos = 2 * pasos
    return pasos
```

```resuelto
def pasos_que_hacen_falta(f, y, t0, t1, margen):
    pasos = 2
    antes = runge_kutta(f, y, t0, t1, 1)[-1]
    ahora = runge_kutta(f, y, t0, t1, 2)[-1]
    while abs(antes - ahora) > margen:
        pasos = 2 * pasos
        antes = ahora
        ahora = runge_kutta(f, y, t0, t1, pasos)[-1]
    return pasos
```

Así trabaja casi todo el mundo cuando no conoce la respuesta: se refina hasta que deja de cambiar. No lo demuestra, porque dos respuestas malas también se pueden parecer, como con el grifo abierto medio minuto. Pero avisa muchas veces.

### A qué hora se llega

Vas en bici, y la velocidad cambia por el camino: el viento sube con las horas, hay cuestas y te cansas. `ritmo(t, x)` dice a cuántos kilómetros por hora vas en la hora `t` y en el kilómetro `x`. Escribe `hora_de_llegada`, que recibe el ritmo y a cuántos kilómetros está el sitio, y devuelve cuántas horas tardas. Nunca son más de 24, y nunca vas hacia atrás. Usa 100 pasos.

```problema
clase: Combinarlo
casos: round(hora_de_llegada(lambda t, x: 20, 60), 3) = 3.0; round(hora_de_llegada(lambda t, x: 20 - t / 2, 36), 3) = 1.842; round(hora_de_llegada(lambda t, x: 20 - x / 5, 50), 3) = 3.466; round(hora_de_llegada(lambda t, x: 15 + 5 / (1 + t), 40), 3) = 2.272
pista: Este código supone que vas siempre como al salir. ¿Sabrías decir en qué kilómetro estás en una hora concreta?
pista: Eso lo dice `runge_kutta(ritmo, 0, 0, hora, 100)[-1]`. Ahora busca la hora en la que lo que has hecho menos lo que hay que hacer da 0. `biseccion`, entre una hora muy pequeña, como 0.001, y 24.
```

```empieza
def hora_de_llegada(ritmo, km):
    return km / ritmo(0, 0)
```

```resuelto
def hora_de_llegada(ritmo, km):
    def pasado(hora):
        return runge_kutta(ritmo, 0, 0, hora, 100)[-1] - km

    return biseccion(pasado, 0.001, 24)
```

Con una cuesta que te frena un kilómetro por hora cada cinco, hacer 50 kilómetros cuesta 3 horas y 28 minutos, y no dos y media. Un navegador de coche hace esta cuenta: conoce la velocidad de cada tramo según la hora, y te dice cuándo llegas.

### Todas las miradas valen igual

A quien la escribió le pareció raro que unas miradas contaran el doble. Cuatro miradas, pues la media de las cuatro. En los tres casos de abajo acierta.

```rompe
casos: runge_kutta(lambda t, y: 5, 0, 0, 4, 2) = [0, 10.0, 20.0]; runge_kutta(lambda t, y: 2 * t, 0, 0, 3, 3) = [0, 1.0, 4.0, 9.0]; runge_kutta(lambda t, y: 4 - t, 1, 0, 4, 2) = [1, 7.0, 9.0]
rompe: lambda t, y: 3 * t * t, 0, 0, 2, 1
vale: isinstance(pasos, int) and 0 < pasos <= 1000 | Los pasos son un número entero, de 1 a 1000.
pista: En los tres casos el ritmo es siempre el mismo, o cambia todo el rato lo mismo. ¿Y si no?
pista: Un ritmo que sube cada vez más deprisa, como la hora al cuadrado. O uno que depende de cuánto hay.
```

```rota
def runge_kutta(f, y, t0, t1, pasos):
    h = (t1 - t0) / pasos
    camino = [y]
    for i in range(pasos):
        t = t0 + i * h
        k1 = f(t, y)
        k2 = f(t + h / 2, y + h / 2 * k1)
        k3 = f(t + h / 2, y + h / 2 * k2)
        k4 = f(t + h, y + h * k3)
        y = y + h * (k1 + k2 + k3 + k4) / 4
        camino.append(y)
    return camino
```

Si el ritmo es una recta, lo que falta por un lado sobra por el otro, y cualquier media repartida por igual a los dos lados sale bien. Hace falta **una curva** para que se note. Los tres casos parecían distintos y eran el mismo: la próxima vez que unas pruebas pasen todas, mira si no se parecen demasiado entre sí.
