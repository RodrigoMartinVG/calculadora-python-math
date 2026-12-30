# Multiplicación campesina
funcion: multiplicar
entradas: a = 13, b = 24
invariante: total + a * b
resumen: Multiplica sin saber las tablas: solo hay que doblar, partir por la mitad y sumar.
aprendes: a decidir dentro de un bucle: qué vueltas cuentan y cuáles no.

## A mano

Vas a calcular 13 × 24 sin usar las tablas. Haz dos columnas:

- En la primera, empieza en 13 y ve partiendo por la mitad. Si sobra algo, olvídalo.
- En la segunda, empieza en 24 y ve doblando.

| Mitades | Dobles | ¿La mitad es impar? |
|---|---|---|
| 13 | 24 | sí, se suma |
| 6 | 48 | no |
| 3 | 96 | sí, se suma |
| 1 | 192 | sí, se suma |

Ahora suma solo los dobles que están junto a un número **impar**: 24 + 96 + 192 = **312**. Es exactamente 13 × 24.

Hazlo en papel con 10 × 7. Debería darte 70.

## Predecir

La idea nueva es `if`: hacer algo solo si se cumple una condición.

```predecir
pregunta: Al calcular `multiplicar(8, 5)`, ¿cuántas veces se ejecuta la línea `total = total + b`?
respuesta: 1
comprobar: veces 5 multiplicar(8, 5)
explicacion: Las mitades son 8, 4, 2 y 1. Las tres primeras son pares, así que solo se dobla. Al llegar a 1 se suma una única vez, y para entonces `b` ya vale 40.
```

## Ejecutar

Cada barra es el doble de la anterior. En cada vuelta decides si esa barra se suma o se salta, y las que se suman bajan a formar el total.

Fíjate también en la última columna de la tabla de vueltas, `total + a * b`. Los números cambian todo el tiempo, pero esa cuenta no.

```frases
2: Se prepara total, donde se irá sumando.
3 si a > 0: a vale {a}. Es mayor que 0, así que se da una vuelta.
3: a vale {a}: el bucle termina.
4 si a % 2 == 1: {a} es impar, así que b se suma.
4 si a % 2 == 0: {a} es par: esta vez no se suma nada.
4: El resto de {a} entre 2 no es 1: no se suma nada.
5: A total, que vale {total}, se le suma {b}.
6: a pasa a su mitad: de {a} a {a // 2}.
7: b pasa a su doble: de {b} a {2 * b}.
8: El resultado está en total: {total}.
```

```pregunta
4 si veces[4] <= 5: a vale {a}. ¿Qué pasa con esta fila, la del {b}?
opciones: {["Se suma", "Se salta"]}
respuesta: {"Se suma" if a % 2 == 1 else "Se salta"}
comprobar: {"Se suma" if linea == 5 else "Se salta"}
acierto si a % 2 == 1: {a} es impar. Al partirlo por la mitad se perdería un {b}, y por eso se guarda antes.
acierto: {a} es par. {a} × {b} es lo mismo que {a // 2} × {2 * b}: no se pierde nada.
fallo si a % 2 == 1: {a} es impar: al hacer parejas de {b} queda un {b} suelto. Se guarda ahora o se pierde.
fallo: {a} es par: se parte justo por la mitad y no sobra ningún {b}.
```

## Entender

**Por qué funciona.** Si `a` es par, partirlo por la mitad y doblar `b` no cambia el producto: 6 × 48 es lo mismo que 3 × 96. Si `a` es impar, al partirlo se pierde un `b`. Por eso se guarda antes en `total`. Lo que ya guardaste más lo que falta multiplicar da siempre 312.

A una cantidad que no cambia de una vuelta a otra se la llama **invariante**. Encontrarla es la mejor forma de convencerse de que un algoritmo es correcto.

**Por qué termina.** `a` se parte por la mitad hasta llegar a 0. En ese momento ya no falta nada por multiplicar, y todo está en `total`.

**Cuánto cuesta.** Una vuelta por cada vez que puedes partir `a` por la mitad. Con un millón son solo 20 vueltas.

```lineas
1: Define la función `multiplicar`, que recibe dos números.
2: Aquí se irá acumulando el resultado. Empieza en 0 porque todavía no sumaste nada.
3: Repite mientras `a` sea mayor que 0.
4: El resto de dividir entre 2 es 1 solo si el número es impar. Así se pregunta «¿es impar?».
5: Solo si era impar: suma `b` a lo que ya había en `total`.
6: Parte `a` por la mitad y descarta lo que sobra.
7: Dobla `b`.
8: Cuando `a` llega a 0, entrega lo acumulado.
```

```python-nuevo
`if`: Ejecuta un bloque solo si se cumple la condición. A diferencia de `while`, no repite.
`==`: Pregunta si dos cosas son iguales. No lo confundas con `=`, que guarda un valor.
`//`: Divide y descarta lo que sobra: `13 // 2` es `6`.
`>` y `<`: Significan «mayor que» y «menor que».
`total = total + b`: Se calcula primero la derecha, con el valor viejo, y el resultado se guarda con el mismo nombre. Así se acumula.
```

## Cambiar

Prueba `multiplicar(-3, 5)` y verás que da 0: como `a` no es mayor que 0, el bucle no empieza. Arréglalo.

```cambiar
funcion: multiplicar
pista: −3 × 5 es lo mismo que 3 × (−5). Antes del `while`, pregunta `if a < 0:` y, dentro, cambia el signo de los dos números. El signo se cambia así: `a = -a`.
casos: multiplicar(-3, 5) = -15; multiplicar(-3, -5) = 15; multiplicar(3, -5) = -15; multiplicar(13, 24) = 312; multiplicar(-1, 7) = -7; multiplicar(0, 9) = 0
```

```solucion
def multiplicar(a, b):
    if a < 0:
        a = -a
        b = -b
    total = 0
    while a > 0:
        if a % 2 == 1:
            total = total + b
        a = a // 2
        b = b + b
    return total
```

## Llevar al límite

```limite
multiplicar(1000000, 3) = 3000000 | 20 vueltas, en lugar de sumar 3 un millón de veces.
multiplicar(3, 1000000) = 3000000 | El mismo resultado en 2 vueltas. Conviene poner primero el número más chico.
multiplicar(-3, 5) = 0 | Falla, porque aquí se usa la función original. La que arreglaste en «Cambiar» da -15.
multiplicar(2.5, 4) = 8 | Falla. Debería ser 10. Al partir 2,5 por la mitad se pierde medio 4 y nadie lo guarda: el algoritmo solo sabe guardar enteros.
```

**En la práctica.** Para multiplicar números normales usarás `*`. Con números enormes, Python cambia a otro método llamado Karatsuba, que también parte el problema en trozos.

**Dónde vuelve.** En la ficha siguiente. Con multiplicaciones donde hay sumas, este mismo código calcula potencias.
