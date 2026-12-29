# Algoritmo de Euclides
funcion: mcd
entradas: a = 48, b = 18
resumen: Encuentra el número más grande que divide exactamente a otros dos.

## A mano

Quieres simplificar la fracción 18/48 de una sola vez. Necesitas el número más grande que divide a los dos: su **máximo común divisor**.

Podrías probar todos los números, de 18 hacia abajo. Hay un atajo que Euclides ya describió hace más de dos mil años. Él restaba una y otra vez; con divisiones se llega antes: **divide, quédate con el resto y repite**.

| Divides | Resto |
|---|---|
| 48 entre 18 | 12 |
| 18 entre 12 | 6 |
| 12 entre 6 | 0 |

Cuando el resto es 0, la respuesta es el último número por el que dividiste: **6**. Y así, 18/48 queda en 3/8.

Antes de seguir, hazlo en papel con 20 y 8. Debería darte 4.

## Predecir

Este es el mismo procedimiento escrito en Python. Léelo despacio y toca cualquier línea que no entiendas. Las líneas 3, 4 y 5 se repiten: a eso se le llama **bucle**, y cada repetición es una **vuelta**.

```predecir
pregunta: Con 48 y 18, el bucle da tres vueltas. ¿Cuántas dará con los números al revés, `mcd(18, 48)`?
respuesta: 4
comprobar: vueltas mcd(18, 48)
explicacion: La primera vuelta divide 18 entre 48: cabe 0 veces y sobran 18. Eso solo intercambia los números, y desde ahí todo sigue como antes. Por eso da igual en qué orden los escribas.
```

## Ejecutar

El dibujo es un rectángulo de 48 por 18. En cada vuelta se le quitan los cuadrados más grandes que caben, y lo que sobra es el resto. Antes de quitarlos te pregunta cuántos son.

Luego prueba con tus propios números. La tabla de vueltas es la misma que hiciste en papel.

```frases
2 si b == 0: b vale 0: el bucle termina.
2: b vale {b}. No es 0, así que se da una vuelta.
3 si a % 1 or b % 1 or a < 0 or b < 0: Se calcula el resto de {a} entre {b}.
3 si a < b: {b} no cabe en {a}: sobra todo.
3 si a // b == 1: {b} cabe una vez en {a}. Se calcula lo que sobra.
3: {b} cabe {a // b} veces en {a}. Se calcula lo que sobra.
4: El resto es {resto}. Ahora a toma el valor de b.
5: a ya vale {a}. Ahora b toma el valor de resto.
6: El resultado está en a: {a}.
```

```pregunta
3 si veces[3] <= 3 and 0 <= a // b < 6: ¿Cuántos cuadrados de lado {b} caben a lo largo de {a}?
opciones: {range(6)}
respuesta: {a // b}
comprobar: {(a - resto) // b}
acierto si dicha == 0: {b} es más largo que {a}: no cabe ninguno y sobra todo.
acierto si a % b == 0: {dicha} × {b} = {a}, justo. No sobra nada.
acierto: {dicha} × {b} = {dicha * b}. Hasta {a} sobran {a % b}.
fallo si dicha * b > a: {dicha} × {b} = {dicha * b}, que se pasa de {a}.
fallo si dicha == 0: Al menos uno cabe: {b} es más corto que {a}.
fallo: {dicha} × {b} = {dicha * b}. Hasta {a} todavía cabe otro.
```

## Entender

**Por qué funciona.** Si un número divide a 48 y a 18, también divide a lo que queda al quitarle 18 a 48 todas las veces posibles, que es 12. Y al revés: lo que divide a 18 y a 12 también divide a 48. Los dos pares tienen los mismos divisores comunes. Cada vuelta cambia los números por otros más chicos **sin cambiar la respuesta**.

**Por qué termina.** El resto siempre es menor que el número por el que divides. Así, `b` baja en cada vuelta hasta llegar a 0.

**Por qué la respuesta es `a`.** Al final queda el par 6 y 0. Cualquier número divide a 0, así que el mayor que divide a los dos es 6.

**Cuánto cuesta.** Muy poco: cada dos vueltas, el número mayor queda en menos de la mitad. Con números de 30 cifras suelen bastar unas 60 vueltas.

```lineas
1: Define una función llamada `mcd`. Recibe dos números y los llama `a` y `b`.
2: Mientras `b` no sea 0, repite las tres líneas de abajo.
3: `%` da el resto de dividir `a` entre `b`. Lo guarda con el nombre `resto`.
4: `a` pasa a valer lo que valía `b`. Su valor anterior se pierde.
5: `b` pasa a valer el resto. Había que guardarlo antes de cambiar `a`, porque ahora ya no se podría calcular.
6: Cuando `b` llega a 0 se sale del bucle y se entrega `a` como respuesta.
```

```python-nuevo
`def`: Define una función, que es un cálculo con nombre. Entre paréntesis van los datos que recibe.
`=`: Guarda un valor con un nombre. Se lee de derecha a izquierda: `a = b` pone en `a` lo que vale `b`.
`while`: Repite un bloque mientras se cumpla una condición.
`!=`: Significa «distinto de».
`%`: Da el resto de una división: `48 % 18` es `12`.
`return`: Entrega el resultado y termina la función.
Los espacios al comienzo: Indican qué líneas están dentro de otra. Las tres que se repiten están más adentro que `while`.
```

## Cambiar

Haz que la función **cuente sus vueltas**. En lugar del máximo común divisor, debe devolver cuántas veces se repitió el bucle. Como ya no hace lo mismo, lleva otro nombre: `vueltas_mcd`.

```cambiar
funcion: vueltas_mcd
pista: Necesitas una variable nueva que valga 0 antes del `while` y a la que le sumes 1 en cada vuelta. Después, cambia lo que se devuelve.
casos: vueltas_mcd(48, 18) = 3; vueltas_mcd(18, 48) = 4; vueltas_mcd(89, 55) = 9; vueltas_mcd(5, 0) = 0
```

```inicio
def vueltas_mcd(a, b):
    while b != 0:
        resto = a % b
        a = b
        b = resto
    return a
```

```solucion
def vueltas_mcd(a, b):
    vueltas = 0
    while b != 0:
        resto = a % b
        a = b
        b = resto
        vueltas = vueltas + 1
    return vueltas
```

## Llevar al límite

Todo algoritmo tiene casos en los que brilla y casos en los que se equivoca. Pruébalos.

```limite
mcd(987654321987654321, 123456789123456789) = 9000000009 | Dos vueltas. Probando de uno en uno harían falta más de cien mil billones de intentos.
mcd(5, 0) = 5 | Ni siquiera entra en el bucle, y la respuesta es correcta: 5 divide a 5 y también a 0.
mcd(48, -18) = -6 | Falla. Debería ser 6, pero en Python el resto toma el signo del número por el que divides. Se arregla devolviendo `abs(a)`, que quita el signo.
mcd(0.3, 0.1) = 2.7755575615628914e-17 | Falla. Debería ser 0,1. Los decimales se guardan con un error minúsculo, y aquí ese error se confunde con un resto de verdad. Este algoritmo es para números enteros.
```

**En la práctica.** Python ya lo trae: `math.gcd(48, 18)`. Usa una variante de esta misma idea.

**Dónde vuelve.** En las fracciones exactas (etapa 8) y en el cifrado RSA (etapa 10).
