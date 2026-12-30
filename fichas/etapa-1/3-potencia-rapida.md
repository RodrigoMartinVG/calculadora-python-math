# Potencia rápida
funcion: potencia
entradas: base = 3, exp = 13
invariante: total * base ** exp
resumen: Eleva un número a una potencia con muy pocas multiplicaciones.
aprendes: a aprovechar un programa que ya tienes, cambiando las sumas por multiplicaciones.

## A mano

Para calcular 3¹³ podrías multiplicar 3 × 3 × 3… Son 12 productos. Hay un camino más corto: **ir elevando al cuadrado**.

| Exponente | Base | ¿El exponente es impar? |
|---|---|---|
| 13 | 3 | sí, se usa |
| 6 | 9 | no |
| 3 | 81 | sí, se usa |
| 1 | 6561 | sí, se usa |

Multiplica las bases que están junto a un exponente **impar**: 3 × 81 × 6561 = **1 594 323**.

¿Te suena? Es la tabla de la multiplicación campesina. Donde antes doblabas, ahora elevas al cuadrado. Donde antes sumabas, ahora multiplicas.

Hazlo en papel con 2¹⁰. Debería darte 1024.

## Predecir

Compara este código con el de la ficha anterior. Tiene la misma forma, línea por línea.

```predecir
pregunta: `potencia(2, 10)` da 4 vueltas. ¿Cuántas dará `potencia(2, 1000)`?
respuesta: 10
comprobar: vueltas potencia(2, 1000)
explicacion: Cada vuelta parte el exponente por la mitad: 1000, 500, 250, 125, 62, 31, 15, 7, 3 y 1. Son 10 vueltas, frente a los 999 productos del camino largo.
```

## Ejecutar

Debajo del dibujo se cuentan los productos de los dos caminos. Antes de cambiar `exp`, haz tu apuesta: ¿cuántos hará cada uno con 100? ¿Y con 1000?

La última columna de la tabla es `total * base ** exp`, lo que ya calculaste por lo que falta. En Python, `**` significa «elevado a». Debería valer lo mismo en todas las vueltas.

```frases
2: Se prepara total, donde se irá multiplicando.
3 si exp > 0: exp vale {exp}. Es mayor que 0, así que se da una vuelta.
3: exp vale {exp}: el bucle termina.
4 si exp % 2 == 1: {exp} es impar, así que la base se usa.
4 si exp % 2 == 0: {exp} es par: esta vez la base no se usa.
4: El resto de {exp} entre 2 no es 1: la base no se usa.
5: Se multiplica total, que vale {total}, por {base}.
6: exp pasa a su mitad: de {exp} a {exp // 2}.
7: La base se eleva al cuadrado: {base} × {base}.
8: El resultado está en total: {total}.
```

```comparar
mide: productos
De uno en uno: {inicio["exp"] - 1}
Elevando al cuadrado: {veces[5] + veces[7]}
```

## Entender

**Por qué funciona.** Si el exponente es par, elevar la base al cuadrado y partir el exponente por la mitad no cambia nada: 9⁶ es lo mismo que 81³. Si es impar, sobra una base, y se guarda antes en `total`.

**Por qué `total` empieza en 1.** Al sumar se empieza en 0, porque sumar 0 no cambia nada. Al multiplicar se empieza en 1, porque multiplicar por 1 no cambia nada.

**Por qué termina.** El exponente se parte por la mitad hasta llegar a 0.

**Cuánto cuesta.** Un producto por vuelta, más otro cuando el exponente es impar. Para 3¹³ son 7 en lugar de 12. Para 2¹⁰⁰⁰ son 16 en lugar de 999.

```datos
veces(5, "potencia(3, 13)") + veces(7, "potencia(3, 13)") = 7
veces(5, "potencia(2, 1000)") + veces(7, "potencia(2, 1000)") = 16
```

**Qué no se ve en esa cuenta.** Pocas vueltas, pero con números cada vez más largos: 2¹⁰⁰⁰ tiene 302 cifras. En las últimas vueltas, cada multiplicación da mucho más trabajo que en las primeras.

**Lo más importante de esta ficha.** Un algoritmo es una *forma*. Con la misma forma y otra operación resolviste otro problema.

```lineas
1: Define la función `potencia`, que recibe la base y el exponente.
2: Aquí se acumula el resultado. Empieza en 1 porque se va a multiplicar.
3: Repite mientras quede exponente.
4: Pregunta si el exponente es impar.
5: Solo si era impar: multiplica lo acumulado por la base actual.
6: Parte el exponente por la mitad y descarta lo que sobra.
7: Eleva la base al cuadrado.
8: Cuando el exponente llega a 0, entrega lo acumulado.
```

```python-nuevo
`**`: Significa «elevado a»: `3 ** 13`. El algoritmo no lo usa, porque eso es justo lo que está construyendo. Aparece solo en la columna de comprobación.
Nada más: Todo lo demás ya lo viste en las dos fichas anteriores.
```

## Cambiar

Este código todavía **multiplica**: es el de la ficha anterior con otros nombres. Con tres cambios pequeños, haz que calcule potencias. Intenta no mirar arriba.

```cambiar
funcion: potencia
pista: Cambia dónde empieza `total` y convierte las dos sumas en productos.
casos: potencia(3, 13) = 1594323; potencia(2, 10) = 1024; potencia(7, 0) = 1; potencia(5, 1) = 5; potencia(-2, 3) = -8
```

```inicio
def potencia(base, exp):
    total = 0
    while exp > 0:
        if exp % 2 == 1:
            total = total + base
        exp = exp // 2
        base = base + base
    return total
```

```solucion
def potencia(base, exp):
    total = 1
    while exp > 0:
        if exp % 2 == 1:
            total = total * base
        exp = exp // 2
        base = base * base
    return total
```

## Llevar al límite

```limite
potencia(2, 1000) = 2 ** 1000 | Un número de 302 cifras en 10 vueltas. Python no tiene un tamaño máximo para los enteros.
potencia(10, 0) = 1 | Con exponente 0 no se multiplica nada y queda el 1 inicial. Es la respuesta correcta.
potencia(1.5, 2) = 2.25 | La base sí puede ser decimal, porque solo se multiplica.
potencia(2, -1) = 1 | Falla. Debería ser 0,5. El bucle no empieza y devuelve el 1 inicial como si nada.
potencia(4, 0.5) = 1 | Falla. Debería ser 2, la raíz cuadrada de 4. El exponente tiene que ser entero, y el programa no avisa.
```

Los dos fallos tienen algo en común: **no dan error, dan un número equivocado**. Son los más peligrosos, porque nadie se entera.

**En la práctica.** Para esto usarás `2 ** 1000`.

**Dónde vuelve.** Con matrices (etapa 9) y con restos (etapa 10), donde permite trabajar con exponentes de cientos de cifras.
