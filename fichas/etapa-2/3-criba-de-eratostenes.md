# Criba de Eratóstenes
funcion: criba
entradas: n = 30
columnas: p
observar: tachado[p]
resumen: Encuentra todos los primos hasta un número tachando los que no lo son.

## A mano

Quieres todos los primos hasta 30. Podrías preguntar por cada número, como en la ficha de primalidad. Pero hay una forma con mucho menos trabajo: en lugar de buscar los primos, **tachar los que no lo son**.

Escribe los números del 2 al 30 y ve en orden:

| Número | ¿Tachado? | Qué haces |
|---|---|---|
| 2 | No: es primo | Tachas 4, 6, 8, 10… hasta 30 |
| 3 | No: es primo | Tachas 6, 9, 12, 15… El 6 y el 12 ya lo estaban |
| 4 | Sí | Nada. Sus múltiplos ya los tachó el 2 |

Sigue tú con el 5 y el 7, y fíjate en cuál es **el primer número nuevo** que tacha cada uno. Al terminar tienen que quedarte 10 números sin tachar.

## Predecir

Por primera vez hay un bucle dentro de otro: el de la línea 7 se recorre entero en cada vuelta del de la línea 4. Pero solo cuando `p` no está tachado.

```predecir
pregunta: Al calcular `criba(12)`, ¿cuántas veces se ejecuta la línea 8, la que tacha?
respuesta: 7
comprobar: veces 8 criba(12)
explicacion: El 2 tacha cinco: 4, 6, 8, 10 y 12. El 3 empieza en 9 y tacha dos: 9 y 12. El 12 se tacha dos veces, y no pasa nada. El 5 empezaría en 25, que ya se pasa.
```

## Ejecutar

El dibujo se detiene cuando aparece un primo y te pregunta qué va a pasar. Contesta tocando una casilla.

```frases
2: Se prepara una lista vacía. Aquí irán los primos.
3: Se prepara otra lista con una casilla por número, del 0 al {n}, todas sin tachar.
4 si n < 2: No hay ningún número que mirar: el bucle no empieza.
4 si not primos: Se empieza por el 2.
4 si p == n: El {n} era el último: el bucle termina.
4: Se pasa al siguiente número: el {p + 1}.
5 si tachado[p]: El {p} está tachado: no es primo. No hay nada que hacer.
5: El {p} está sin tachar: ningún primo más chico lo divide. Es primo.
6: El {p} se añade al final de la lista.
7 si p * p > n: {p} × {p} = {p * p} se pasa de {n}: no hay nada que tachar.
7 si not tachado[p * p]: Toca tachar los múltiplos de {p}, desde el {p * p}.
7 si multiplo + p > n: Después del {multiplo} no quedan más múltiplos de {p}.
7: De {p} en {p}: después del {multiplo} viene el {multiplo + p}.
8 si tachado[multiplo]: El {multiplo} ya estaba tachado. Se tacha otra vez y no cambia nada.
8: Se tacha el {multiplo}, que es {p} × {multiplo // p}.
9: Los que quedaron sin tachar están en la lista.
```

```pregunta
7 si (p * p > n or not tachado[p * p]) and (p == 2 or primos[-2] ** 2 <= n): El {p} es primo. ¿Cuál es el primer múltiplo de {p} que falta tachar?
opciones: {[*range(2, n + 1), None]}
respuesta: {next((m for m in range(2 * p, n + 1, p) if not tachado[m]), None)}
acierto si dicha is None: {p} × {p} ya se pasa de {n}, y los múltiplos más chicos están tachados. De aquí en adelante no se tacha nada más.
acierto si p == 2: El 4, que es 2 × 2. Desde ahí se tacha de 2 en 2.
acierto: El {dicha}, que es {p} × {p}. Los múltiplos anteriores ya los tachó un primo más chico.
fallo si dicha is None: Todavía queda alguno sin tachar.
fallo si dicha == p: El {p} es primo y se queda. Se tachan los que vienen después.
fallo si dicha % p: El {dicha} no es múltiplo de {p}.
fallo si tachado[dicha]: El {dicha} es múltiplo de {p}, pero ya está tachado.
fallo: El {dicha} falta, pero hay otro antes.
```

## Entender

**Por qué lo que queda es primo.** Si un número no es primo, lo divide algún primo más chico. Ese primo ya pasó antes por el bucle, y lo tachó. Así que, si se llega a un número y está sin tachar, no lo divide ninguno.

**Por qué se empieza en `p * p`.** Los múltiplos anteriores de 5 son 10, 15 y 20: 5 × 2, 5 × 3 y 5 × 4. Todos tienen un divisor más chico que 5, así que ya los tachó el 2 o el 3. El primero que solo puede tachar el 5 es 5 × 5.

**Por qué termina.** Un `for` recorre una cantidad fija de números. A diferencia de `while`, no puede quedarse dando vueltas para siempre.

**Cuánto cuesta.** Para encontrar los primos hasta 1.000 se tacha 1.411 veces. Preguntando a cada número con la ficha de primalidad harían falta 5.288 vueltas, y la diferencia crece: hasta 10.000 son 16.981 contra 117.527.

**Qué se paga a cambio.** Memoria. Hay que guardar una casilla por cada número, aunque al final solo interesen unos pocos. Gastar memoria para ahorrar trabajo es una idea que vas a ver muchas veces.

```datos
len(criba(30)) = 10
veces(8, "criba(1000)") = 1411
sum(vueltas(f"es_primo({k})") for k in range(2, 1001)) = 5288
veces(8, "criba(10000)") = 16981
sum(vueltas(f"es_primo({k})") for k in range(2, 10001)) = 117527
```

```lineas
1: Define la función `criba`, que recibe hasta qué número buscar.
2: Prepara una lista vacía. Aquí se irán guardando los primos.
3: Prepara una lista con `n + 1` casillas, todas en `False`, que aquí significa «sin tachar». Hay una de más porque la primera es la casilla 0. Así, la casilla 5 es la del número 5.
4: Recorre los números del 2 al `n`. El `+ 1` hace falta porque `range` se detiene justo antes del final.
5: Mira la casilla de `p` y pregunta si está sin tachar.
6: Es primo: lo añade al final de la lista.
7: Recorre los múltiplos de `p`, de `p` en `p`, desde `p * p`.
8: Tacha la casilla de ese múltiplo.
9: Devuelve la lista con los primos.
```

```python-nuevo
`[]`: Es una lista: muchos valores en orden, guardados con un solo nombre. Sin nada dentro, está vacía.
`.append()`: Añade un valor al final de una lista.
`tachado[p]`: Es la casilla `p` de la lista. Se puede leer y también cambiar. Se cuentan desde 0.
`[False] * 4`: Repite una lista: `[False] * 3` es `[False, False, False]`.
`for` y `range`: Repiten un bloque con cada número de un tramo. `range(2, 6)` da 2, 3, 4 y 5: el final no entra.
`range` con salto: El tercer número dice de cuánto en cuánto se avanza. `range(25, 40, 5)` da 25, 30 y 35.
`not`: Da la vuelta a una condición: `not True` es `False`.
Un bucle dentro de otro: El de dentro empieza y termina entero en cada vuelta del de fuera.
```

## Cambiar

Haz que devuelva **cuántos** primos hay, sin guardarlos en ninguna lista.

```cambiar
funcion: cuantos_primos
pista: En lugar de la lista `primos` hace falta un contador que empiece en 0. Súmale 1 donde antes se añadía un número.
casos: cuantos_primos(30) = 10; cuantos_primos(2) = 1; cuantos_primos(1) = 0; cuantos_primos(1000) = 168
```

```inicio
def cuantos_primos(n):
    primos = []
    tachado = [False] * (n + 1)
    for p in range(2, n + 1):
        if not tachado[p]:
            primos.append(p)
            for multiplo in range(p * p, n + 1, p):
                tachado[multiplo] = True
    return primos
```

```solucion
def cuantos_primos(n):
    cuantos = 0
    tachado = [False] * (n + 1)
    for p in range(2, n + 1):
        if not tachado[p]:
            cuantos = cuantos + 1
            for multiplo in range(p * p, n + 1, p):
                tachado[multiplo] = True
    return cuantos
```

Has quitado una lista. La otra, `tachado`, no se puede quitar: es la que recuerda el trabajo hecho.

## Llevar al límite

```limite
criba(2) = [2] | Correcto. El 2 es primo, y 2 × 2 ya se pasa, así que no se tacha nada.
criba(1) = [] | Correcto. No hay ningún número entre 2 y 1, y el bucle no empieza.
criba(1000000) = LIMITE | Habría que tachar 2.122.048 veces, y esta página se detiene antes porque anota cada línea. Python solo, sin anotar nada, termina en menos de un segundo.
criba(1000000000) = MEMORIA | Falla. Pide mil millones de casillas y no caben en la memoria. El método es rápido, pero necesita tener todos los números delante a la vez.
```

```datos
sum(len(range(p * p, 1000001, p)) for p in criba(1000000)) = 2122048
```

**En la práctica.** Python no trae una función para esto. Con números muy grandes la criba se hace por tramos, guardando solo un trozo cada vez. Y para saber si **un solo** número enorme es primo no hace falta conocer los demás: eso lo resuelve Miller-Rabin (etapa 10).

**Dónde vuelve.** Guardar lo que ya sabes para no repetir trabajo es la idea de toda la etapa 7.
