# Problemas mezclados

Seis problemas de toda la etapa, sin decir de qué ficha sale cada uno. Antes de escribir nada, piensa qué sería una respuesta mala, y cómo se nota que es mala. Al resolver cada uno se dice de dónde venía.

### Pagar entre todos

Una cena cuesta 100 euros y sois tres. A 33,33 cada uno, falta un céntimo. Escribe `repartir`, que recibe los euros y cuántas personas son, y devuelve una lista con lo que paga cada una. Tiene que sumar justo la cuenta, con diferencias de un céntimo como mucho. Los que pagan más van primero.

```problema
casos: repartir(100, 3) = [33.34, 33.33, 33.33]; repartir(10, 4) = [2.5, 2.5, 2.5, 2.5]; repartir(1.15, 1) = [1.15]; repartir(20.57, 5) = [4.12, 4.12, 4.11, 4.11, 4.11]; repartir(0.02, 3) = [0.01, 0.01, 0.0]
pista: Un céntimo no se puede partir. ¿En qué unidad conviene hacer la cuenta para que todo sean enteros?
pista: En céntimos. Con `//` sale lo que pagan todos, y con `%`, cuántos ponen uno más. Cuidado: `1.15 * 100` no da 115.
```

```empieza
def repartir(euros, personas):
    return [round(euros / personas, 2)] * personas
```

```resuelto
def repartir(euros, personas):
    centimos = round(euros * 100)
    partes = []
    for i in range(personas):
        parte = centimos // personas
        if i < centimos % personas:
            parte += 1
        partes.append(parte / 100)
    return partes
```

**Venía del punto flotante.** Con dinero no se trabaja en euros con decimales, sino en céntimos enteros. Los euros solo se escriben al final, para que los lea una persona.

### Lo que mide un lago

Un barco cruza un lago de lado a lado cada tantos metros, y apunta lo ancho que es en cada sitio. Escribe `area_del_lago`, que recibe la lista de anchos y los metros que hay entre uno y el siguiente. El número de medidas siempre es impar, y la orilla es curva.

```problema
casos: area_del_lago([0, 90, 120, 90, 0], 10) = 3200; area_del_lago([30, 30, 30], 20) = 1200; area_del_lago([0, 60, 0], 15) = 1200; area_del_lago([10, 40, 50, 20, 10, 40, 60], 30) = 5900
pista: Uniendo las medidas con rectas se pierde lo que la orilla sobresale. ¿Qué hacías cuando la curva era un tonel?
pista: Las de las puntas cuentan una vez. De las demás, las de posición impar, cuatro, y las de posición par, dos.
```

```empieza
def area_del_lago(anchos, separacion):
    return sum(anchos) * separacion
```

```resuelto
def area_del_lago(anchos, separacion):
    total = anchos[0] + anchos[-1]
    for i in range(1, len(anchos) - 1):
        if i % 2 == 1:
            total += 4 * anchos[i]
        else:
            total += 2 * anchos[i]
    return total * separacion / 3
```

**Venía de la regla de Simpson.** Aquí no hay ninguna función que llamar: las medidas ya están hechas. Que los trozos sean pares quiere decir que las medidas son impares, y por eso el barco tiene que planearlo antes de salir.

### Doblar los ahorros

Metes dinero en un sitio que da un tanto por ciento al año, y no lo tocas. ¿Cuántos años tarda en doblarse? Escribe `anos_para_doblar`, que recibe el tanto por ciento. Con decimales: después de `t` años, cada euro se ha convertido en `(1 + interes / 100) ** t`.

```problema
casos: round(anos_para_doblar(100), 6) = 1; round(anos_para_doblar(7), 4) = 10.2448; round(anos_para_doblar(2), 4) = 35.0028; round(anos_para_doblar(1), 4) = 69.6607
pista: La respuesta está en el sitio de siempre: donde algo vale 0. ¿Qué cuenta vale 0 justo cuando el dinero se ha doblado?
pista: Lo que hay menos 2. Al principio es negativa y a los 100 años, positiva, si el interés es de un 1 % o más.
```

```empieza
def anos_para_doblar(interes):
    return 100 / interes
```

```resuelto
def anos_para_doblar(interes):
    return biseccion(lambda t: (1 + interes / 100) ** t - 2, 0, 100)
```

**Venía de la bisección**, y también sale con Newton. El código del comienzo contaba los intereses como si no dieran intereses. Hay un truco viejo para hacerlo de cabeza: 72 entre el tanto por ciento. Con un 7 % da 10,3, y con un 2 %, 36.

### Una suma que no se acaba

Suma 1, más `x`, más `x` × `x` entre 2, más `x` × `x` × `x` entre 6… Después del 1, que va aparte, cada número es el anterior por `x` y entre su puesto: el primero, entre 1; el segundo, entre 2; el tercero, entre 3. No se acaba nunca, pero los números se van haciendo muy pequeños. Escribe `exponencial`, que recibe `x` y devuelve lo que suman todos.

```problema
casos: exponencial(0) = 1; exponencial(1) = 2.7182818284590455; exponencial(2) = 7.389056098930649; exponencial(-1) = 0.36787944117144245; exponencial(10) = 22026.46579480671
pista: No hace falta calcular cada número desde cero. ¿Cómo sale uno del anterior? ¿Y cuándo da igual seguir?
pista: Guarda tres cosas: la suma, el último número y su puesto. Para cuando sumarlo no cambie la suma.
```

```empieza
def exponencial(x):
    return 1 + x + x**2 / 2 + x**3 / 6
```

```resuelto
def exponencial(x):
    suma = 0
    numero = 1
    puesto = 0
    while suma + numero != suma:
        suma += numero
        puesto += 1
        numero = numero * x / puesto
    return suma
```

**Venía del método de Herón** y del punto flotante. Mejorar hasta que ya no cambie nada, y aprovechar que un número muy pequeño, sumado a uno grande, se pierde. Con `x = 1` sale 2,71828…, el número de la campana de la última ficha. Lo que calcula esta función es ese número elevado a `x`. Con negativos grandes falla: con −20 no acierta ni la primera cifra. Resta números enormes y casi iguales, como al acercar demasiado los puntos de la derivada.

### El socorrista

Una persona pide ayuda dentro del mar. La socorrista corre por la arena a 6 metros por segundo y nada a 2. ¿Por dónde tiene que entrar en el agua para tardar lo menos posible? No en línea recta: nadar es lento.

Escribe `por_donde_entra(arena, agua, lado)`. Está a `arena` metros de la orilla; la otra persona, a `agua` metros mar adentro y `lado` metros más allá. Devuelve cuántos metros de `lado` avanza por la arena.

```problema
casos: round(por_donde_entra(20, 10, 30), 2) = 27.21; round(por_donde_entra(10, 10, 20), 2) = 17; round(por_donde_entra(0, 20, 50), 2) = 42.93; round(por_donde_entra(30, 40, 10), 2) = 6.97
pista: Escribe primero la función que dice cuánto tarda si avanza `x` metros por la arena. Son dos líneas rectas: `math.hypot` dice lo que miden.
pista: Al principio, avanzar más ahorra tiempo. Después, lo gasta. En lo más bajo de esa curva, la cuesta es 0.
```

```empieza
import math


def por_donde_entra(arena, agua, lado):
    return lado * arena / (arena + agua)
```

```resuelto
import math


def por_donde_entra(arena, agua, lado):
    tiempo = lambda x: math.hypot(arena, x) / 6 + math.hypot(agua, lado - x) / 2
    return biseccion(lambda x: derivada(tiempo, x), 0, lado)
```

**Venía de la derivada y de la bisección**, una dentro de otra. El código del comienzo era la línea recta. En el primer caso, la recta tarda 13,2 segundos, y este camino, 10,8. La luz hace lo mismo al pasar del aire al agua: se dobla justo por el camino más rápido.

### La mitad del camino

Un tren va cada vez más deprisa, así que a la mitad del tiempo no está en la mitad del camino. Escribe `mitad_del_camino(velocidad, a, b)`, que recibe el velocímetro y los segundos en que empieza y acaba el viaje, y devuelve en qué segundo ha recorrido la mitad.

```problema
casos: round(mitad_del_camino(lambda t: 3, 0, 10), 4) = 5; round(mitad_del_camino(lambda t: 2 * t, 0, 10), 4) = 7.0711; round(mitad_del_camino(lambda t: 0.6 * t**2, 0, 4), 4) = 3.1748; round(mitad_del_camino(lambda t: 10 - t, 2, 10), 4) = 4.3431
pista: Lo recorrido hasta un segundo cualquiera es un área. Y el viaje entero, otra.
pista: Busca dónde vale 0 lo recorrido hasta `t` menos la mitad del total. Con 100 trozos de `simpson` basta.
```

```empieza
def mitad_del_camino(velocidad, a, b):
    return (a + b) / 2
```

```resuelto
def mitad_del_camino(velocidad, a, b):
    mitad = simpson(velocidad, a, b, 100) / 2
    return biseccion(lambda t: simpson(velocidad, a, t, 100) - mitad, a, b)
```

**Venía de las áreas y de la bisección.** Lo que se busca es dónde un área vale lo que tú quieres. En las tablillas de Babilonia de la ficha del trapecio también está esta pregunta: cuándo había hecho Júpiter la mitad de su camino.
