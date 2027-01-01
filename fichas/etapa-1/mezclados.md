# Problemas mezclados

Seis problemas de toda la etapa, sin decir de qué ficha sale cada uno. Dentro de una ficha ya sabes qué idea toca; aquí hay que elegirla, que es lo que pasa siempre fuera de un curso. Al resolver cada uno se dice de dónde venía.

### Tres faros

Un faro se enciende cada 4 segundos, otro cada 6 y otro cada 10. Se acaban de encender los tres a la vez. ¿Dentro de cuántos segundos vuelve a pasar? Escribe `faros`.

```problema
casos: faros(4, 6, 10) = 60; faros(12, 18, 27) = 108; faros(5, 7, 9) = 315; faros(3, 3, 3) = 3; faros(1000003, 1000033, 2) = 2000072000198
tuyo: 2, 3, 4
pista: Con tres a la vez es difícil. Resuelve primero dos: los de 4 y 6 segundos coinciden cada 12. ¿Qué queda?
pista: Queda uno que se enciende cada 12 y otro cada 10. Para dos números, multiplica los dos y quita lo que comparten: `a // mcd(a, b) * b`.
```

```empieza
def faros(a, b, c):
    return a * b * c
```

```resuelto
def faros(a, b, c):
    dos = a // mcd(a, b) * b
    return dos // mcd(dos, c) * c
```

**Venía de Euclides.** Es el mínimo común múltiplo, usado dos veces, igual que las tres cuerdas usaban `mcd` dos veces. Si tienes `mcm` en tus funciones, basta con `mcm(mcm(a, b), c)`.

### ¿Cuántas cifras tiene?

2024 tiene 4 cifras. ¿Y 2¹⁰⁰⁰? Escribe `cuantas_cifras`, que recibe un entero mayor que 0. No vale escribirlo y contar.

```problema
casos: cuantas_cifras(2024) = 4; cuantas_cifras(7) = 1; cuantas_cifras(10) = 2; cuantas_cifras(999) = 3; cuantas_cifras(2 ** 1000) = 302
tuyo: 365
pista: Hay una operación que le quita la última cifra a un número: con 2024 da 202.
pista: Es dividir entre 10 y olvidar lo que sobra: `n // 10`. ¿Cuántas veces se puede hacer hasta llegar a 0?
```

```empieza
def cuantas_cifras(n):
    cuantas = 0
    return cuantas
```

```resuelto
def cuantas_cifras(n):
    cuantas = 0
    while n > 0:
        n = n // 10
        cuantas = cuantas + 1
    return cuantas
```

**Venía de la multiplicación campesina.** Allí se partía por la mitad y se contaban las vueltas; aquí se parte entre 10. Por eso el trabajo de esos algoritmos crece como las cifras del número, y no como el número.

### El primo número cien

El primer primo es 2, el segundo es 3 y el cuarto es 7. ¿Cuál es el que hace cien? Escribe `primo_numero`.

```problema
casos: primo_numero(1) = 2; primo_numero(4) = 7; primo_numero(10) = 29; primo_numero(100) = 541
tuyo: 5
pista: Hay que recorrer los números y contar solo los primos. ¿Cuándo hay que parar?
pista: Cuando ya llevas los que te piden. Hacen falta dos variables: el número que miras y cuántos primos has encontrado.
```

```empieza
def primo_numero(cual):
    n = 1
    encontrados = 0
    return n
```

```resuelto
def primo_numero(cual):
    n = 1
    encontrados = 0
    while encontrados < cual:
        n = n + 1
        if es_primo(n):
            encontrados = encontrados + 1
    return n
```

**Venía de la primalidad.** Lo difícil es el orden: primero se avanza y después se pregunta, para que al salir `n` siga siendo el último primo encontrado. El problema de cierre se parece mucho, y ya lo tienes casi hecho.

### Un mural casi cuadrado

Tienes 48 azulejos y quieres hacer un mural rectangular usándolos todos. De 1 por 48 queda muy raro. El que más se parece a un cuadrado es el de 6 por 8. Escribe `lado_corto`, que da el lado corto de ese mural.

```problema
casos: lado_corto(48) = 6; lado_corto(36) = 6; lado_corto(97) = 1; lado_corto(10403) = 101; lado_corto(10) = 2
tuyo: 20
pista: El lado corto nunca pasa de la raíz. ¿Conviene empezar por 1 o por el otro extremo?
pista: Empieza en `raiz(n)` y baja de uno en uno mientras sobren azulejos.
```

```empieza
def lado_corto(n):
    lado = raiz(n)
    return lado
```

```resuelto
def lado_corto(n):
    lado = raiz(n)
    while n % lado != 0:
        lado = lado - 1
    return lado
```

**Venía de la raíz y de la primalidad.** Mirando desde la raíz hacia abajo, el primero que aparece es el mejor, y no hay que comparar. Si da 1, el número no se puede repartir de otra forma: es primo.

### ¿Qué día será?

Los días de la semana se repiten cada 7. Si hoy es lunes, dentro de 10 días será jueves: 3 días más tarde. ¿Y dentro de 2¹⁰⁰ días? Escribe `dias_de_mas`, que recibe la base y el exponente, y dice cuántos días hay que avanzar en la semana.

```problema
casos: dias_de_mas(2, 100) = 2; dias_de_mas(10, 6) = 1; dias_de_mas(7, 5) = 0; dias_de_mas(10, 1) = 3; dias_de_mas(3, 0) = 1
tuyo: 5, 3
pista: Una semana entera no cambia el día. ¿Qué queda de 10 días al quitar todas las semanas que se pueda?
pista: El resto de dividir entre 7. Y para calcular la potencia tienes `potencia(base, exp)`.
```

```empieza
def dias_de_mas(base, exp):
    return potencia(base, exp)
```

```resuelto
def dias_de_mas(base, exp):
    return potencia(base, exp) % 7
```

**Venía de la potencia rápida.** 2¹⁰⁰ tiene 31 cifras y sale al instante. Si el exponente tuviera cien cifras, habría que quedarse con el resto en cada paso, como en «La última cifra».

```datos
len(str(2 ** 100)) = 31
```

### Una torre de latas

En una torre de latas, la fila de arriba tiene 1, la siguiente 2, la siguiente 3, y así. Con 15 latas salen 5 filas justas. Con 20 también son 5, y sobran latas. Escribe `filas_de_latas`, que dice cuántas filas completas salen. Tiene que funcionar con un número de 31 cifras.

Una ayuda: una torre de `f` filas usa `f * (f + 1) // 2` latas.

```problema
casos: filas_de_latas(15) = 5; filas_de_latas(20) = 5; filas_de_latas(21) = 6; filas_de_latas(1) = 1; filas_de_latas(0) = 0; filas_de_latas(2 * 10 ** 30) = 1999999999999999
tuyo: 10
pista: Sumar fila a fila funciona con 15 latas, pero no con un número de 31 cifras. ¿Puedes saber, con un número de filas cualquiera, si te pasas o no?
pista: Es «más o menos» otra vez. Copia la búsqueda de la raíz y cambia solo la pregunta.
```

```empieza
def filas_de_latas(latas):
    filas = 0
    while latas > filas:
        filas = filas + 1
        latas = latas - filas
    return filas
```

```resuelto
def filas_de_latas(latas):
    bajo = 0
    alto = latas + 1
    while alto - bajo > 1:
        medio = (bajo + alto) // 2
        if medio * (medio + 1) // 2 <= latas:
            bajo = medio
        else:
            alto = medio
    return bajo
```

**Venía de la raíz.** La forma de buscar no sabe nada de raíces: solo necesita una pregunta que se conteste con «me paso» o «no me paso».
