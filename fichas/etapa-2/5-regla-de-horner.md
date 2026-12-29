# Regla de Horner
funcion: evaluar
entradas: coeficientes = [2, -6, 2, -1], x = 3
columnas: c, total
resumen: Calcula un polinomio con muchas menos multiplicaciones, y lee números en cualquier base.

## A mano

¿Cuánto vale 2x³ − 6x² + 2x − 1 cuando x es 3? Podrías calcular cada potencia por separado. Pero fíjate en cómo se lee 1984 cifra a cifra: 1, 19, 198, 1984. Cada vez, **lo que llevas por diez, más la cifra nueva**.

Con el polinomio se hace lo mismo, multiplicando por 3 en vez de por 10:

| Coeficiente | Lo que llevas × 3 | Más el coeficiente |
|---|---|---|
| 2 | 0 | 2 |
| −6 | 6 | 0 |
| 2 | 0 | 2 |
| −1 | 6 | 5 |

El resultado es **5**.

Hazlo en papel con 3x² + 2x + 1 y x = 10. Cuando te salga, mira los coeficientes.

## Predecir

Hasta ahora `for` recorría un tramo de números. También puede recorrer una lista: en cada vuelta, `c` es el valor siguiente.

```predecir
pregunta: ¿Cuánto da `evaluar([1, 1, 0, 1, 0], 2)`?
respuesta: 26
comprobar: ultimo total evaluar([1, 1, 0, 1, 0], 2)
explicacion: Es 11010 leído en base 2, el mismo 26 de la ficha anterior. Un número es un polinomio: las cifras son los coeficientes, y la base es la `x`.
```

## Ejecutar

El dibujo avanza por columnas: lo que llevas se multiplica por `x`, y se le suma el coeficiente. Debajo se cuentan las multiplicaciones de los dos caminos. Prueba con una lista el doble de larga y mira cuál se dispara.

```frases
2: total empieza en 0: todavía no se leyó ningún coeficiente.
3 si not coeficientes: La lista está vacía: el bucle no empieza.
3 si veces[3] == 1: Se empieza por el primer coeficiente: {coeficientes[0]}.
3 si veces[3] > len(coeficientes): No quedan coeficientes: el bucle termina.
3: Se pasa al coeficiente siguiente: {coeficientes[veces[3] - 1]}.
4 si c < 0: Lo que llevas por x, más el coeficiente: {total} × {x} − {-c} = {total * x + c}.
4: Lo que llevas por x, más el coeficiente: {total} × {x} + {c} = {total * x + c}.
5: El resultado está en total: {total}.
```

```comparar
mide: multiplicaciones
Cada potencia por separado: {sum(range(len(coeficientes)))}
Con Horner: {veces[4]}
```

## Entender

**Por qué funciona.** Un coeficiente que entra al principio se multiplica por `x` en todas las vueltas que quedan. En el ejemplo, el primer 2 pasa por tres multiplicaciones más: acaba valiendo 2 × 3 × 3 × 3, que es 2x³. El último no pasa por ninguna.

**Leer un número es evaluar un polinomio.** 1984 es 1 × 10³ + 9 × 10² + 8 × 10 + 4. Las cifras son los coeficientes, y `x` vale 10. Con `x` igual a 2 se lee en binario.

**Por qué termina.** El `for` pasa una sola vez por cada valor de la lista.

**Cuánto cuesta.** Una multiplicación por coeficiente. Por separado, x³ pide dos, y una más por su coeficiente. Con 4 coeficientes son 6 contra 4. Con 20 son 190 contra 20. Guardando cada potencia para calcular la siguiente bajarían a 37, que sigue siendo casi el doble.

```datos
sum(range(4)) = 6
sum(range(20)) = 190
18 + 19 = 37
veces(4, "evaluar([1] * 20, 2)") = 20
```

```lineas
1: Define la función `evaluar`, que recibe la lista de coeficientes y el valor de `x`.
2: Lo que se lleva calculado. Empieza en 0.
3: Recorre la lista. En cada vuelta, `c` es el coeficiente siguiente.
4: Multiplica por `x` lo que llevaba y le suma el coeficiente.
5: Devuelve el resultado.
```

```python-nuevo
`for` con una lista: `for c in coeficientes` da a `c` cada valor de la lista, en orden. Con un texto, da cada letra.
`.index()`: Dice en qué casilla está algo: `"0123456789ABCDEF".index("B")` es `11`. Hace falta en el reto.
```

## Cambiar

Con la misma idea, haz que **lea un texto en cualquier base**. Este código suma las cifras, pero le falta algo.

```cambiar
funcion: leer
pista: Compara la línea del bucle con la línea 4 de `evaluar`. Antes de sumar la cifra nueva hay que hacer algo con lo que llevas.
casos: leer("11010", 2) = 26; leer("FF", 16) = 255; leer("1984", 10) = 1984; leer("", 2) = 0
```

```inicio
def leer(texto, base):
    total = 0
    for letra in texto:
        total = total + "0123456789ABCDEF".index(letra)
    return total
```

```solucion
def leer(texto, base):
    total = 0
    for letra in texto:
        total = total * base + "0123456789ABCDEF".index(letra)
    return total
```

Es la vuelta atrás de la ficha anterior: `leer(a_base(26, 2), 2)` da 26.

## Llevar al límite

```limite
evaluar([], 5) = 0 | Correcto. Sin coeficientes no hay nada que sumar.
evaluar([2, 1], 10) = 21 | Falla si lo que querías era 2x² + 1. Falta el 0 de en medio: Python leyó 2x + 1.
evaluar([2, 0, 1], 10) = 201 | Ahora sí. Un coeficiente que no está también cuenta, y se escribe 0.
evaluar([1, 0, -2], 1.4142135623730951) = 4.440892098500626e-16 | Falla por muy poco. Es x² − 2 en la raíz de 2, y debería dar 0. Los decimales arrastran un error minúsculo.
```

**En la práctica.** Python ya sabe leer en otras bases: `int("11010", 2)` es `26`. Para evaluar polinomios, la librería `numpy` trae `polyval`, que usa esta misma regla.

**Dónde vuelve.** Al construir tus propios polinomios (etapa 8).

Es la última ficha de la etapa 2. Una lista guarda resultados, y lo guardado ahorra trabajo: la criba no repite preguntas, y Horner no repite potencias.
