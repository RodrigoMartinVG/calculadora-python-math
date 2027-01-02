# Bisección
funcion: biseccion
entradas: f = lambda hora: 4 - 0.02 * hora**3, a = 0, b = 8
columnas: a, b, medio
curva: f, a, b
resumen: Encuentra dónde una función vale 0, partiendo por la mitad el tramo en el que está.
aprendes: a darle una función a otra función, y a resolver ecuaciones que no tienen fórmula.
siguiente: Ya encuentras dónde una curva pasa por 0. Falta saber cómo de deprisa sube o baja en cada punto.

## A mano

Un termómetro pasa la noche en el jardín. A medianoche marcaba 4 grados, y a las 8 de la mañana, 6 bajo cero. ¿**A qué hora empezó a helar**?

El termómetro ha guardado toda la noche, y se le puede preguntar por cualquier hora. La forma torpe es ir minuto a minuto desde medianoche: 480 preguntas si heló al final. Y eso para saber solo el minuto.

Pero hay algo que ya sabes sin preguntar nada. La temperatura no da saltos: si pasó de estar por encima de 0 a estar por debajo, en algún momento marcó **justo 0**. Pregunta a mitad de la noche:

| Se mira a las | Marcaba | Así que empezó a helar | Queda entre |
|---|---|---|---|
| 4 | 2,72 | después | las 4 y las 8 |
| 6 | −0,32 | antes | las 4 y las 6 |
| 5 | 1,5 | después | las 5 y las 6 |

Con tres preguntas ya solo queda una hora por mirar. Con nueve, menos de un minuto.

Es la búsqueda binaria de la etapa 4. Allí se buscaba en una lista ordenada. Aquí no hay lista, sino infinitas horas, y lo que dice hacia dónde seguir es **el signo**.

**Ahora tú**, en papel: ¿qué número multiplicado por sí mismo da 2? Es lo mismo que preguntar dónde vale 0 la función `x * x - 2`. En 1 vale −1, y en 2 vale 2. Parte tres veces. Te tiene que quedar entre 1,375 y 1,5.

```respuesta
| Se mira en | Vale | Queda entre |
|---|---|---|
| 1,5 | 0,25 | 1 y 1,5 |
| 1,25 | −0,4375 | 1,25 y 1,5 |
| 1,375 | −0,109375 | **1,375 y 1,5** |

Es la raíz de 2, que empieza por 1,4142.
```

```datos
8 * 60 = 480
8 * 60 / 2**9 < 1 = True
round(4 - 0.02 * 4**3, 2) = 2.72
round(4 - 0.02 * 6**3, 2) = -0.32
round(4 - 0.02 * 5**3, 2) = 1.5
2 * 2 - 2 = 2
(11 / 8) ** 2 < 2 < 1.5 ** 2 = True
1.5**2 - 2 == 0.25 = True
1.25**2 - 2 == -0.4375 = True
1.375**2 - 2 == -0.109375 = True
```

## Predecir

El termómetro es una función: se le da una hora y contesta unos grados. Se llama `f`, y es el primer dato que recibe `biseccion`.

```partes
2: ¿Queda todavía mucho tramo?
3: Ir justo a la mitad
4: ¿Cambia de signo en la primera mitad?
5: Quedarse con la primera mitad
6-7: Quedarse con la segunda
8: Contestar con el centro de lo que queda
```

```predecir
pregunta: La función `11 - x` vale 0 en 11. Se busca entre `a = 0` y `b = 16`. ¿Cuánto vale `a` después de tres vueltas?
respuesta: 10
comprobar: tras 3 a biseccion(lambda x: 11 - x, 0, 16)
si 8: Eso es después de la primera, y en la segunda no cambia. Falta la tercera.
si 12: Ese es `b`. El 11 está entre los dos.
si 11: Ahí está el 0, pero nadie lo ha mirado todavía. Solo se mira en las mitades.
pista: La primera mitad es el 8. ¿A qué lado queda el 11? Repite con el tramo que te quede.
explicacion: Se mira en 8, en 12 y en 10. El tramo pasa a ser de 8 a 16, de 8 a 12 y de 10 a 12.
```

```repaso
pregunta: Buscas dónde vale 0 la función `{f}`, entre `a = {a}` y `b = {b}`. ¿Cuánto vale `a` después de tres vueltas de bisección?
comprobar: tras 3 a biseccion({f}, {a}, {b})
con: lambda x: 3 - x, 0, 16; lambda x: 5 - x, 0, 16; lambda x: 7 - x, 0, 16; lambda x: 9 - x, 0, 16; lambda x: 13 - x, 0, 16; lambda x: x - 15, 0, 16
pista: Mira en la mitad de {a} y {b}, y quédate con el lado en el que está el 0. Otras dos veces.
explicacion: En cada vuelta se queda la mitad en la que la función cambia de signo. `a` solo se mueve cuando el 0 está a la derecha de la mitad.
```

## Ejecutar

Arriba, la noche entera, con el tramo que queda en azul. Debajo, **ese tramo visto de cerca**, y el signo de la función en cada punto que se mira. Ve paso a paso y contesta tú por qué lado seguir.

Fíjate en el dibujo de abajo. Al principio es una curva. Unas vueltas después es casi una recta, y ya no se distingue de ella. Lo vas a usar en las próximas fichas.

```frases
2 si b - a > 1e-10 and veces[2] == 1 and f(a) * f(b) < 0: En {a} vale {round(f(a), 4)}, y en {b}, {round(f(b), 4)}. Si no da saltos, entre los dos ha pasado por 0.
2 si 1e-5 > b - a > 1e-10: Lo que queda ya mide menos de una cienmilésima. Todavía es más que el margen.
2 si b - a > 1e-10: Quedan por mirar de {round(a, 6)} a {round(b, 6)}. Todavía es más que el margen.
2: El tramo ya es más estrecho que el margen. El bucle termina.
3 si b - a < 1e-5: Se busca otra vez la mitad.
3: Se busca la mitad entre {round(a, 6)} y {round(b, 6)}.
4 si b - a < 1e-5: En medio vale {f(medio)}. ¿Tiene el mismo signo que en a?
4: En {round(medio, 6)} vale {round(f(medio), 6)}. ¿Tiene el mismo signo que en {round(a, 6)}?
5 si b - a < 1e-5: Entre a y medio cambia de signo. El 0 está ahí, y la otra mitad sobra.
5: Entre {round(a, 6)} y {round(medio, 6)} cambia de signo. El 0 está ahí, y la otra mitad sobra.
7 si b - a < 1e-5: En a y en medio tiene el mismo signo. El 0 está en la otra mitad.
7: En {round(a, 6)} y en {round(medio, 6)} tiene el mismo signo. El 0 está en la otra mitad.
8: Cualquier punto de lo que queda sirve. Se contesta con el centro.
fin si abs(f((a + b) / 2)) > 0.001: Devuelve {(a + b) / 2}. Pero ahí la función vale {f((a + b) / 2)}, y eso no es 0.
fin si f.__code__.co_varnames[0] == "hora": Devuelve {(a + b) / 2}. Empezó a helar a las {round((a + b) * 30) // 60} y {round((a + b) * 30) % 60} minutos.
fin: Devuelve {(a + b) / 2}. Ahí la función ya vale casi 0.
```

```pregunta
4 si veces[4] <= 3 and f(a) * f(b) < 0: En {medio} vale {round(f(medio), 4)}. ¿Qué mitad conserva el cambio de signo?
opciones: {["La de la izquierda", "La de la derecha"]}
respuesta: {"La de la izquierda" if f(a) * f(medio) <= 0 else "La de la derecha"}
comprobar: {"La de la izquierda" if linea == 5 else "La de la derecha"}
acierto si dicha == "La de la izquierda": Sí. En {a} tiene un signo y en {medio}, el otro: el cambio está entre los dos.
acierto: Sí. En {a} y en {medio} tiene el mismo signo, así que el cambio está entre {medio} y {b}.
fallo si buena == "La de la izquierda": Mira los signos de esa mitad: en {medio} y en {b} es el mismo. Ahí no hay ningún cambio seguro.
fallo: Mira los signos de esa mitad: en {a} y en {medio} es el mismo. Ahí no hay ningún cambio seguro.
```

## Entender

**Por qué hay un 0 en medio.** Una curva que se dibuja sin levantar el lápiz no puede ir de arriba abajo de una raya sin cruzarla. Eso es todo lo que se pide: que cambie de signo entre los extremos, y que no dé saltos. Da igual la forma que tenga.

**Por qué se multiplica.** Más por más da más, y menos por menos también. Solo da negativo si los signos son distintos. Con `f(a) * f(medio) <= 0` se comparan los dos signos de una vez, sin mirar cuál es cuál. El `<=` es por si `medio` cae justo en el 0.

**Por qué la función es un dato.** `biseccion` no sabe nada de termómetros. Pide una función, la usa las veces que necesita y no le importa qué hace. El mismo programa vale para temperaturas, préstamos y barcos. Es la idea más útil de esta etapa, y en Python no hay que hacer nada especial: una función es un valor como otro cualquiera.

**Cuánto cuesta.** 37 vueltas para bajar de 8 horas a menos de una diezmilmillonésima. Cada una parte el error por la mitad, así que hacen falta tres o cuatro para tener una cifra más. Y en un tramo de 0 a 8, cada vuelta descubre además **una cifra binaria** del resultado: a la izquierda, un 0; a la derecha, un 1.

```datos
vueltas("biseccion(lambda hora: 4 - 0.02 * hora**3, 0, 8)") = 37
```

```lineas
1: Define la función `biseccion`. Recibe otra función, `f`, y los dos extremos del tramo.
2: Repite mientras el tramo mida más que el margen.
3: Calcula el punto que está justo a la mitad.
4: Usa la función en dos puntos y mira si los signos son distintos.
5: Lo son: el 0 está en la primera mitad, y `medio` pasa a ser el final.
6: Si no lo son…
7: …el 0 está en la segunda, y `medio` pasa a ser el principio.
8: Entrega el centro del último tramo. El error es menor que el margen.
```

```python-nuevo
Una función como dato: Con paréntesis se usa: `f(3)`. Sin ellos se nombra, y así se le puede dar a otra: `biseccion(f, 0, 8)`.
`lambda`: Una función escrita en una línea y sin nombre: `lambda x: x * 2` recibe `x` y da el doble. Es lo mismo que un `def` con un solo `return`.
Una `lambda` dentro de otra función: Puede usar también los datos de esa función, sin recibirlos.
```

## Cambiar

A veces no interesa un margen, sino saber de antemano cuánto va a tardar. Escribe `biseccion_con_vueltas`, que recibe un dato más, `vueltas`, y parte **exactamente** esas veces.

```cambiar
funcion: biseccion_con_vueltas
pista: Ya no hay que preguntar si queda mucho. Se repite un número fijo de veces, y ese número no se usa para nada más.
casos: biseccion_con_vueltas(lambda x: 11 - x, 0, 16, 4) = 10.5; biseccion_con_vueltas(lambda x: x**2 - 2, 0, 2, 4) = 1.4375; biseccion_con_vueltas(lambda x: x**2 - 2, 0, 2, 0) = 1; biseccion_con_vueltas(lambda x: x - 3, 0, 8, 1) = 2; biseccion_con_vueltas(lambda x: x**2 - 2, 0, 2, 50) = 1.414213562373095
```

```inicio
def biseccion_con_vueltas(f, a, b, vueltas):
    while b - a > 1e-10:
        medio = (a + b) / 2
        if f(a) * f(medio) <= 0:
            b = medio
        else:
            a = medio
    return (a + b) / 2
```

```solucion
def biseccion_con_vueltas(f, a, b, vueltas):
    for _ in range(vueltas):
        medio = (a + b) / 2
        if f(a) * f(medio) <= 0:
            b = medio
        else:
            a = medio
    return (a + b) / 2
```

Con 10 vueltas el error es unas mil veces menor que el tramo, y con 20, un millón. Se sabe antes de empezar, sin mirar la función. Muy pocos métodos pueden prometer algo así.

## Llevar al límite

La bisección promete una respuesta si la función cambia de signo sin dar saltos. No comprueba ninguna de las dos cosas.

```limite
biseccion(lambda x: 4 - x, 0, 8) = 3.999999999970896 | Correcto, dentro del margen. En la primera vuelta miró en 4, donde vale 0 justo, y no se enteró: solo mira signos.
biseccion(lambda x: x**2 + 1, -1, 2) = 1.9999999999563443 | Falla. Esa función nunca vale 0. Contesta uno de los extremos, como si nada.
biseccion(lambda x: 1 / x, -1, 2) = -1.4551915228366852e-11 | Falla. En 0 salta de muy abajo a muy arriba, sin pasar por 0. Encuentra el salto y lo da por bueno.
biseccion(lambda x: x - 600000, 0, 1000000) = LIMITE | No termina nunca. A partir de medio millón, más o menos, entre un decimal y el siguiente hay más distancia que el margen. El tramo ya no se puede partir.
biseccion(lambda x: 11 - x, 16, 0) = 8.0 | Falla. Con los extremos al revés, `b - a` es negativo. Cree que ya ha terminado, y contesta sin mirar nada.
```

```arreglo
caso: biseccion(lambda x: x**2 + 1, -1, 2)
pista: Lo único que se pide es que los signos sean distintos. ¿Cuándo se puede comprobar?
idea: Se mira antes de empezar. Si en los dos extremos tiene el mismo signo, no hay nada seguro en medio, y se dice.
prueba: biseccion_con_signos(lambda x: x**2 + 1, -1, 2) = ValueError; biseccion_con_signos(lambda x: 11 - x, 0, 16) = 10.999999999970896
cuesta: Tampoco contesta si la curva toca el 0 sin cruzarlo, o si lo cruza dos veces. Ahí sí había respuesta.
```

```arreglado
biseccion_con_signos
```

```arreglo
caso: biseccion(lambda x: 1 / x, -1, 2)
pista: Los signos son distintos, así que mirarlos no sirve. ¿Qué tendría que pasar en el punto que se ha encontrado?
idea: Se comprueba la respuesta. Cerca de un 0 de verdad la función vale muy poco. Cerca de un salto así, muchísimo más que en los extremos.
prueba: biseccion_que_comprueba(lambda x: 1 / x, -1, 2) = ValueError; biseccion_que_comprueba(lambda x: 11 - x, 0, 16) = 10.999999999970896
cuesta: Solo nota los saltos que se disparan. Uno pequeño, de −1 a 1, se le escapa.
```

```arreglado
biseccion_que_comprueba
```

```arreglo
caso: biseccion(lambda x: x - 600000, 0, 1000000)
pista: ¿Cuánto vale `medio` cuando entre `a` y `b` ya no hay ningún decimal?
idea: Vale lo mismo que uno de los dos. En lugar de un margen, se pregunta si `medio` está de verdad en medio.
prueba: biseccion_sin_margen(lambda x: x - 600000, 0, 1000000) = 600000.0; biseccion_sin_margen(lambda x: 11 - x, 0, 16) = 11.0
```

```arreglado
biseccion_sin_margen
```

```python-nuevo
`a < medio < b`: Dos preguntas en una: que `medio` sea mayor que `a` y menor que `b`.
```

```arreglo
caso: biseccion(lambda x: 11 - x, 16, 0)
pista: La función está bien. Lo que está mal es el orden de los datos.
idea: Se ordenan antes de dárselos: primero el menor y después el mayor.
prueba: biseccion(lambda x: 11 - x, min(16, 0), max(16, 0)) = 10.999999999970896
```

**Ya sabes** resolver casi cualquier ecuación. Se pasa todo a un lado, para que al otro quede un 0, y se buscan dos puntos con signos distintos.

**Hoy** va dentro de `fzero`, con la que se resuelven ecuaciones en MATLAB, y de `brentq`, la de Python que verás «En la práctica». Las dos la juntan con otro método más rápido: la bisección es la que asegura que se llega.

## Variantes

La oficial solo mira signos. Las tres que siguen intentan ganar tiempo, y no todas lo consiguen.

### Partir en diez

Si partir en dos da una cifra binaria, partir en diez dará una cifra de las de siempre en cada vuelta. Parece mejor negocio.

```variante
funcion: biseccion_en_diez
tipo: Otra idea
mide: miradas = 4 + 4; miradas = 5 + 5
datos: lambda hora: 4 - 0.02 * hora**3, 0, 8; lambda x: x - 0.5, 0, 1; lambda x: x**2 - 2, 0, 2
iguales: 0 <= a < b and f(a) * f(b) < 0
```

```predecir
pregunta: El tramo mide 8 horas, y en cada vuelta queda una décima parte. ¿Cuántas vueltas hacen falta para bajar de 0,0000000001?
respuesta: 11
comprobar: vueltas biseccion_en_diez(lambda hora: 4 - 0.02 * hora**3, 0, 8)
si 10: Después de 10 quedan 0,0000000008 horas. Todavía es más que el margen.
si 37: Esas son las de partir en dos.
pista: 0,8 después de una, 0,08 después de dos… ¿Cuándo se pasa del décimo lugar detrás de la coma?
explicacion: 11 vueltas en lugar de 37. Pero en cada una hay que buscar en cuál de los diez trozos está.
```

Menos vueltas y más trabajo. Cada mirada de la oficial tira la mitad de lo que queda; aquí, mirar un trozo solo descarta ese. Una vuelta no es una medida justa si las vueltas no cuestan lo mismo. Lo que hay que contar es cuántas veces se usa `f`.

### Sin repetir cuentas

La oficial llama a `f` dos veces por vuelta, y una de ellas la repite: `f(a)` ya se sabía. Esta se guarda el resultado.

```variante
funcion: biseccion_guardando
tipo: Escrita de otra forma
mide: miradas = 4 + 4; miradas = 2 + 5
datos: lambda hora: 4 - 0.02 * hora**3, 0, 8; lambda x: 7.3 - x, 0, 10; lambda x: x**2 - 2, 0, 2
iguales: 0 <= a < b
```

```predecir
pregunta: Con el termómetro, la oficial da 37 vueltas y llama a `f` 74 veces. ¿Cuántas veces se la llama aquí, sin contar la de la línea 2?
respuesta: 37
comprobar: veces 5 biseccion_guardando(lambda hora: 4 - 0.02 * hora**3, 0, 8)
si 74: Esas son las de la oficial. ¿Cuántas llamadas hay dentro de este bucle?
si 38: Esa es la cuenta con la de la línea 2.
pista: Las vueltas son las mismas. Busca dentro del bucle dónde hay un `f(`.
explicacion: Una por vuelta. Con la del principio son 38, la mitad que antes.
```

Con esta función no se nota. Pero si `f` tarda un segundo, porque pregunta a otro ordenador o simula algo, son 38 segundos en lugar de 74. El precio son dos variables más y un programa algo menos claro.

### Donde corta la recta

La mitad se elige a ciegas. Si en `a` la función vale 4 y en `b` vale −0,1, el 0 estará mucho más cerca de `b`. Esta traza una **recta** entre los dos puntos y mira donde la recta corta al 0. El método es antiguo, y se llama **regla falsa**.

```variante
funcion: regla_falsa
tipo: Otra idea
mide: miradas = 4 + 4; miradas = 2 + 3 + 8
datos: lambda hora: 4 - 0.02 * hora**3, 0, 8; lambda x: x**2 - 2, 0, 2; lambda x: x**10 - 1, 0, 1.3
iguales: 0 <= a < b <= 20 and f(a) * f(b) < 0
```

```predecir
pregunta: Prueba con una función que ya es una recta, `7.3 - x`, entre 0 y 10. ¿Cuántas vueltas dará?
respuesta: 1
comprobar: vueltas regla_falsa(lambda x: 7.3 - x, 0, 10)
si 0: Se empieza con `valor` igual que en `a`, que es 7,3. Hay que entrar al menos una vez.
si 2: En la segunda miraría si ya vale 0, y para eso no hace falta entrar en el bucle.
pista: ¿Dónde corta al 0 la recta que une dos puntos de una recta?
explicacion: Una. La recta trazada es la propia función, y acierta a la primera. La bisección daría 37.
```

También se guarda lo que ya ha mirado. Con el termómetro llama a `f` 26 veces, y la oficial, 74. Pero mira la última fila: con una curva casi plana que al final sube de golpe, son 113, y la oficial, 68. La recta se queda siempre corta, y uno de los extremos no se mueve nunca. Es más lista cuando la curva ayuda, y **no promete nada** cuando no.

Fíjate en cuándo se para. Aquí el tramo no se estrecha por los dos lados, así que no se puede mirar cuánto mide: se mira si la función ya vale casi 0, comparado con lo que valía en los extremos.

```datos
2 + vueltas("regla_falsa(lambda hora: 4 - 0.02 * hora**3, 0, 8)") = 26
2 * vueltas("biseccion(lambda hora: 4 - 0.02 * hora**3, 0, 8)") = 74
2 + vueltas("regla_falsa(lambda x: x**10 - 1, 0, 1.3)") = 113
2 * vueltas("biseccion(lambda x: x**10 - 1, 0, 1.3)") = 68
vueltas("biseccion(lambda x: 7.3 - x, 0, 10)") = 37
```

### Cuál usar

| Si… | Usa |
|---|---|
| Quieres entenderla, o escribirla de memoria | `biseccion` |
| No sabes si la función cambia de signo | `biseccion_con_signos` |
| Puede tener saltos que se disparan, como 1/x | `biseccion_que_comprueba` |
| Los números pasan de medio millón, o quieres todas las cifras | `biseccion_sin_margen` |
| La función tarda mucho en contestar | `biseccion_guardando` |
| La curva es casi una recta | `regla_falsa` |
| Quieres convencerte de que partir en más trozos no ayuda | `biseccion_en_diez` |
| Es para un programa tuyo | `brentq`. Se ve «En la práctica» |

## En la práctica

### Lo que se usa

`brentq`, de [scipy](libreria/scipy). Se le dan los mismos tres datos, y en el mismo orden:

```python
from scipy.optimize import brentq

brentq(lambda hora: 4 - 0.02 * hora**3, 0, 8)
```

```salida
5.848035476425709
```

```python-nuevo
`from scipy.optimize import brentq`: Busca dónde vale 0 una función, entre dos extremos en los que tiene signos distintos.
```

### Qué hace distinto

Junta las ideas de las variantes. Primero prueba por donde cortaría la recta, o una curva parecida, porque casi siempre va mucho más deprisa. Si ve que así no avanza lo bastante, da un paso de bisección, y sigue. Tiene lo mejor de las dos: es rápida cuando se puede, y cuando no, llega igual. Y guarda lo que ya ha calculado, para no repetir ninguna cuenta.

### Cuánto se gana

```ventaja
pregunta: Si la función es un polinomio de 1000 términos, ¿cuánto más rápida será `brentq`?
una: biseccion(f, 0, 1)
otra: brentq(f, 0, 1)
crece: términos
con: 30, 100, 300, 1000
hasta: 3000
importa: from scipy.optimize import brentq
prepara: coeficientes = [1] * n + [-1]
prepara: f = lambda x: evaluar(coeficientes, x)
da: 3 a 30
al crecer: se detiene
explicacion: Unas pocas veces, y crece poco. Las dos gastan casi todo el tiempo en llamar a tu función, así que gana la que la llama menos: la bisección, 68 veces; `brentq`, unas diez. Que la función cueste más o menos no cambia esa cuenta.
```

```datos
2 * vueltas("biseccion(lambda x: x - 0.5, 0, 1)") = 68
```

### Qué límites quita

```destinos
biseccion(lambda x: x**2 + 1, -1, 2) = 1.9999999999563443 → brentq(lambda x: x**2 + 1, -1, 2) = ValueError | Avisa | Comprueba los signos antes de empezar, igual que tu arreglo.
biseccion(lambda x: 1 / x, -1, 2) = -1.4551915228366852e-11 → brentq(lambda x: 1 / x, -1, 2) = ZeroDivisionError | Avisa | Por casualidad: ha mirado justo en 0. Entre −9 y 5 no cae en él y contesta casi 0, sin decir nada. Conviene comprobar la respuesta.
biseccion(lambda x: x - 600000, 0, 1000000) = LIMITE → brentq(lambda x: x - 600000, 0, 1000000) = 600000.0 | Desaparece | Además del margen fijo tiene otro en proporción, como el de Herón.
biseccion(lambda x: 11 - x, 16, 0) = 8.0 → brentq(lambda x: 11 - x, 16, 0) = 11.0 | Desaparece | Le da igual cuál de los dos es el mayor.
```

### Una costumbre: ponerle nombre a la función

Una `lambda` va bien si es corta y se usa una vez. En cuanto hay que explicarla, o no cabe en una línea, se escribe con `def`. Y se da igual, por su nombre y **sin paréntesis**:

```python
def temperatura(hora):
    """Los grados que marca el termómetro, contando las horas desde medianoche."""
    return 4 - 0.02 * hora**3


print(temperatura(0), temperatura(8))
print(biseccion(temperatura, 0, 8))
```

```salida
4.0 -6.24
5.848035476432415
```

Ahora se puede probar por separado, que es lo primero que hay que hacer: si los dos signos de arriba no son distintos, no tiene sentido seguir.

El error más común es poner los paréntesis. Cambia `biseccion(temperatura, 0, 8)` por `biseccion(temperatura(0), 0, 8)` y sale un `TypeError`: le has dado un 4, y un número no se puede llamar.

### Cuándo escribir la tuya

Si tienes `scipy`, nunca. Si no, son ocho líneas que se recuerdan sin esfuerzo y que siempre llegan. Y muchas veces lo que se escribe es la idea y no el programa: probar un valor, ver si se pasa y partir por la mitad.

## Resolver

Cuatro problemas, de menos a más, y al final una función con un fallo, para romperla. No hacen falta para seguir.

### Cuánto se hunde la bola

Una bola de madera de un metro de radio flota en el agua. Se hunde hasta que el agua que aparta pesa lo mismo que ella. Si se hunde `h` metros, eso pasa cuando `h * h * (3 - h)` es igual a `4 * densidad`. La densidad del agua es 1, y la de la madera, algo menor. Escribe `hundida`, que recibe la densidad y dice cuántos metros se hunde.

```problema
clase: Usarlo
casos: hundida(0.5) = 1; hundida(0.25) = 0.6527036446786951; hundida(0.9) = 1.6083997887035366; hundida(0.97) = 1.7927103215188254; hundida(0.03) = 0.20728967848117463
pista: Despejar `h` da una fórmula larguísima. Pero puedes escribir una función que valga 0 justo cuando los dos lados son iguales: uno menos el otro.
pista: ¿Entre qué valores puede estar `h`? Como poco, 0. Como mucho, la bola entera, que mide 2 metros de alto.
```

```empieza
def hundida(densidad):
    return biseccion(lambda h: h * h * (3 - h), 0, 2)
```

```resuelto
def hundida(densidad):
    return biseccion(lambda h: h * h * (3 - h) - 4 * densidad, 0, 2)
```

Si pesa la mitad que el agua, se hunde justo la mitad. Pero con un cuarto se hunde más de un cuarto, porque abajo la bola es estrecha y aparta poca agua. La `lambda` usa `densidad` sin recibirla: la ve porque está escrita dentro de `hundida`.

### Cuándo cuestan lo mismo

Una tarifa cobra 10 € al mes y 0,10 € por minuto. Otra no tiene cuota, pero cada minuto cuesta 0,35 €. ¿Cuántos minutos hay que hablar para que dé igual una que otra? Escribe `se_cruzan`, que recibe **dos** funciones y un tramo, y dice dónde valen lo mismo.

```problema
clase: Usarlo
casos: se_cruzan(lambda x: 10 + 0.1 * x, lambda x: 0.35 * x, 0, 100) = 40; se_cruzan(lambda x: x * x, lambda x: x + 2, 0, 5) = 2; se_cruzan(lambda x: 9 - x, lambda x: 2 * x, 0, 7) = 3; se_cruzan(lambda x: x**3, lambda x: 5, 0, 3) = 1.7099759467091644
pista: `biseccion` solo sabe buscar un 0. ¿Qué vale 0 cuando las dos coinciden?
pista: Hace falta una función nueva, hecha con las otras dos: `lambda x: f(x) - g(x)`.
```

```empieza
def se_cruzan(f, g, a, b):
    return biseccion(f, a, b)
```

```resuelto
def se_cruzan(f, g, a, b):
    return biseccion(lambda x: f(x) - g(x), a, b)
```

Has recibido dos funciones y has fabricado otra con ellas. Es un truco que sirve siempre: para saber dónde algo vale 7, se busca dónde vale 0 ese algo menos 7.

### Todos los ceros

`biseccion` da un solo 0, y una curva puede tener varios. `x**3 - 6 * x + 2` tiene tres entre −4 y 4. Escribe `ceros(f, a, b)`, que parte el tramo en **100 trozos** iguales, mira en cuáles cambia de signo y busca en cada uno de ellos. Un 0 también puede caer justo donde empieza un trozo. Devuelve la lista.

```problema
clase: Darle la vuelta
casos: ceros(lambda x: x**3 - 6 * x + 2, -4, 4) = [-2.6016791318729515, 0.3398768866434696, 2.261802245266736]; ceros(lambda x: x * x + 1, -4, 4) = []; ceros(lambda x: x * x - 1, -2, 2) = [-1, 1]; ceros(lambda x: x * x - 2, -3, 3) = [-1.414213562373095, 1.414213562373095]; ceros(lambda x: 9.95 - x, 0, 10) = [9.95]; ceros(lambda x: 10.05 - x, 0, 10) = []
pista: Cada trozo mide `(b - a) / 100`. El que hace el número `k` empieza en `a + k * paso`.
pista: Si `f` tiene signos distintos en los dos extremos de un trozo, ahí hay un 0, y `biseccion` ya sabe encontrarlo. Si al empezar el trozo ya vale 0, no hay nada que buscar.
```

```empieza
def ceros(f, a, b):
    encontrados = []
    paso = (b - a) / 100
    for k in range(100):
        x = a + k * paso
    return encontrados
```

```resuelto
def ceros(f, a, b):
    encontrados = []
    paso = (b - a) / 100
    for k in range(100):
        x = a + k * paso
        if f(x) == 0:
            encontrados.append(x)
        if f(x) * f(x + paso) < 0:
            encontrados.append(biseccion(f, x, x + paso))
    return encontrados
```

No es seguro del todo. Dos ceros dentro del mismo trozo se esconden: la curva cruza y vuelve a cruzar, y el signo es el mismo. Y si la curva toca el 0 y se da la vuelta, solo lo ve si cae justo en un borde. Por eso, antes de fiarse, se dibuja la curva.

### El cero de un polinomio

En la etapa 2 escribiste `evaluar`, que calcula un polinomio a partir de sus coeficientes. Escribe `cero_del_polinomio`, que recibe **la lista de coeficientes** y un tramo, y dice dónde vale 0.

```problema
clase: Combinarlo
casos: cero_del_polinomio([1, 0, -2, -5], 2, 3) = 2.0945514814876165; cero_del_polinomio([2, -3], 0, 5) = 1.5; cero_del_polinomio([1, 0, -2], 1, 2) = 1.414213562373095; cero_del_polinomio([1, 0, 0, 0, -1, 1], -2, 0) = -1.1673039782617707
pista: `biseccion` quiere una función de un solo dato, y `evaluar` pide dos. Hay que fabricar una que solo reciba `x`.
pista: Los coeficientes no cambian durante la búsqueda. La `lambda` los puede usar sin recibirlos.
```

```empieza
def cero_del_polinomio(coeficientes, a, b):
    return biseccion(coeficientes, a, b)
```

```resuelto
def cero_del_polinomio(coeficientes, a, b):
    return biseccion(lambda x: evaluar(coeficientes, x), a, b)
```

Para un polinomio de grado 2 hay una fórmula. Para los de grado 3 y 4 también, larguísimas. Para los de grado 5 o más no existe ninguna que valga siempre, hecha con sumas, productos y raíces. No es que nadie la haya encontrado: está demostrado que no puede haberla. Y sin embargo la respuesta se encuentra así, con diez decimales.

### Si se pasa, hacia la izquierda

Quien escribió esta versión pensó en el termómetro: mientras queda por encima de 0, hay que ir a la derecha; si ya está por debajo, a la izquierda. Con mirar `medio` basta, y se ahorra una llamada.

```rompe
casos: biseccion(lambda hora: 4 - 0.02 * hora**3, 0, 8) = 5.848035476432415; biseccion(lambda x: 11 - x, 0, 16) = 10.999999999970896; biseccion(lambda x: 100 - x * x, 0, 25) = 9.999999999990905
vale: a < b and f(a) * f(b) < 0 | `a` tiene que ser menor que `b`, y la función, cambiar de signo entre los dos.
rompe: lambda x: x - 3, 0, 8
pista: En los tres casos, la curva va hacia el mismo lado.
pista: ¿Y si al empezar está por debajo de 0, y sube?
```

```rota
def biseccion(f, a, b):
    while b - a > 1e-10:
        medio = (a + b) / 2
        if f(medio) <= 0:
            b = medio
        else:
            a = medio
    return (a + b) / 2
```

Solo funciona con las que bajan. Con una que sube va siempre hacia el lado contrario, y acaba en un extremo. Se ha colado algo que era verdad en el ejemplo, pero que nadie había prometido.

Pasa mucho al escribir un programa mirando un solo caso. Conviene preguntarse qué tienen en común todos los datos con los que se ha probado, y buscar uno que no lo tenga.
