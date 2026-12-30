# Vectores
funcion: producto_escalar
entradas: u = [4, 2], v = [1, 3]
columnas: i, total
resumen: Combina dos listas en un solo número, que dice cuánto apuntan hacia el mismo lado.

## A mano

Compras 3 panes, 1 queso y 4 huevos. Los precios son 2, 10 y 1. ¿Cuánto pagas? Multiplicas cada cantidad por su precio y sumas:

| Producto | Cantidad | Precio | Total |
|---|---|---|---|
| Pan | 3 | 2 | 6 |
| Queso | 1 | 10 | 10 |
| Huevos | 4 | 1 | 4 |

Son **20**. Esa cuenta, con dos listas del mismo largo, se llama **producto escalar**.

Una lista de números también puede ser una flecha: `[4, 2]` avanza 4 a la derecha y 2 hacia arriba. A esas listas se las llama **vectores**. Dibuja en papel cuadriculado las flechas `[4, 2]` y `[-1, 2]`, y calcula su producto. Fíjate en el ángulo que forman.

## Predecir

Aquí hay que recorrer dos listas a la vez. Por eso el bucle no va por los valores, sino por las **posiciones**: 0, 1, 2…

```predecir
pregunta: ¿Cuánto da `producto_escalar([3, 0, 2], [1, 50, 5])`?
respuesta: 13
comprobar: ultimo total producto_escalar([3, 0, 2], [1, 50, 5])
explicacion: 3 × 1 + 0 × 50 + 2 × 5 = 13. El 50 no influye: de ese producto compraste 0.
```

## Ejecutar

Al llegar al final aparece en azul la **sombra** de `v` sobre la línea de `u`. Arrastra la punta de `v`, o muévela con las flechas del teclado, hasta que el producto dé 0. Hay varias posiciones.

```frases
2: total empieza en 0: todavía no se sumó nada.
3 si not u: Las listas están vacías: el bucle no empieza.
3 si veces[3] == 1: Se empieza por la posición 0.
3 si i == len(u) - 1: No quedan posiciones: el bucle termina.
3: Se pasa a la posición {i + 1}.
4 si i >= len(v): La lista v no tiene posición {i}: aquí falla.
4: En la posición {i} están {u[i]} y {v[i]}. Su producto, {u[i] * v[i]}, se suma a {total}.
5: El resultado está en total: {total}.
```

## Entender

**Por qué da 0 cuando son perpendiculares.** El resultado es el largo de `u` por el largo de la sombra que `v` deja sobre ella. Si las dos van hacia el mismo lado, la sombra es larga y el número, grande. Si forman un ángulo recto, no hay sombra. Y si `v` va hacia atrás, la sombra cae del otro lado y el resultado es negativo.

**Comprobarlo sin dibujar.** Con `[4, 2]` y `[-1, 2]` la cuenta es −4 + 4 = 0. Lo que `v` retrocede en una dirección lo compensa en la otra. Un programa puede saber si dos direcciones forman ángulo recto sin medir ningún ángulo.

**Por qué termina.** Hay una vuelta por posición, y la lista tiene un largo fijo.

**Cuánto cuesta.** Una multiplicación y una suma por posición. Con listas de un millón, son un millón de vueltas.

```lineas
1: Define la función `producto_escalar`, que recibe dos listas.
2: Lo que se lleva sumado. Empieza en 0.
3: Recorre las posiciones de `u`, de la 0 a la última.
4: Multiplica los dos números de esa posición y suma el resultado a `total`.
5: Devuelve la suma.
```

```python-nuevo
`len()`: Dice cuántos elementos tiene una lista: `len([4, 2, 7])` es `3`. Con `range(len(u))` se recorren sus posiciones: 0, 1 y 2.
`+=`: Suma a lo que ya había. `total += 5` es lo mismo que `total = total + 5`.
```

## Cambiar

Ahora `u` y `v` son dos **puntos** del plano. Haz que devuelva la distancia que los separa, al cuadrado. En cada posición, resta los dos números y multiplica el resultado por sí mismo.

```cambiar
funcion: distancia_cuadrada
pista: Guarda la resta con un nombre, por ejemplo `diferencia = u[i] - v[i]`. A `total` se le suma `diferencia * diferencia`.
casos: distancia_cuadrada([0, 0], [3, 4]) = 25; distancia_cuadrada([1, 2], [1, 2]) = 0; distancia_cuadrada([5, 1], [2, 5]) = 25; distancia_cuadrada([1, 1, 1], [2, 3, 4]) = 14
```

```inicio
def distancia_cuadrada(u, v):
    total = 0
    for i in range(len(u)):
        total += u[i] * v[i]
    return total
```

```solucion
def distancia_cuadrada(u, v):
    total = 0
    for i in range(len(u)):
        diferencia = u[i] - v[i]
        total += diferencia * diferencia
    return total
```

Es el teorema de Pitágoras, y sirve igual con 2 números que con 300. Así comparan dos imágenes o dos canciones los programas que buscan parecidos.

## Llevar al límite

```limite
producto_escalar([], []) = 0 | Correcto. Sin nada que sumar, queda el 0 del principio.
producto_escalar([1, 2], [3, 4, 5]) = 11 | Falla sin avisar. El 5 sobra y nadie lo mira, porque el bucle solo recorre `u`.
producto_escalar([3, 4, 5], [1, 2]) = IndexError | Falla y avisa. Es el mismo problema al revés: `v` no tiene posición 2.
producto_escalar([0.1, 0.2], [3, 0]) = 0.30000000000000004 | Falla por muy poco. Debería dar 0,3. Es el error de los decimales que ya viste en Horner.
```

**En la práctica.** Se usa la librería `numpy`, donde se escribe `u @ v` y, con listas largas, va decenas de veces más rápido.

**Dónde vuelve.** Dentro de dos fichas: multiplicar matrices es hacer muchos productos escalares.
