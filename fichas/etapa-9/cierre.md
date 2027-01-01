# Las tres fotos
respuesta: 4.2

## Enunciado

Alguien lanza una pelota hacia arriba desde una ventana. Una cámara la fotografía tres veces, contando desde que sale de la mano:

| Segundos | Altura, en centímetros |
|---|---|
| 1 | 2240 |
| 2 | 2640 |
| 3 | 2040 |

Entre las dos últimas fotos ya estaba bajando. **¿A los cuántos segundos llega al suelo?** Da la respuesta con un decimal.

Lo único que hace falta saber de física es esto: la altura es siempre `a·t² + b·t + c`, con tres números que no cambian. Aquí no sabes cuáles son.

```inicio
fotos = [[1, 2240], [2, 2640], [3, 2040]]
```

## Escalón

### La recta que pasa por dos puntos

Con dos puntos se conoce una recta, `m·x + n`. Escribe `recta_por`, que recibe dos puntos y devuelve `m` y `n`. Cada punto da una condición. Rellena los dos huecos, escritos `___`.

```problema
casos: recta_por([0, 1], [2, 5]) = [2, 1]; recta_por([1, 1], [3, 3]) = [1, 0]; recta_por([1, 7], [4, 7]) = [0, 7]; recta_por([-1, 4], [1, 0]) = [-2, 2]; recta_por([2, 1], [4, 0]) == [-0.5, 2] = True
pista: El punto (2, 5) dice que `m·2 + n` es 5. Lo que no sabes son `m` y `n`. ¿Por cuánto va multiplicado cada uno?
pista: `m` va por 2, que es la x del punto, y `n` va solo: por 1. Lo que tiene que dar es la y.
```

```empieza
def recta_por(uno, otro):
    a = [[x, ___] for x, y in [uno, otro]]
    b = [___ for x, y in [uno, otro]]
    return resolver(a, b)
```

```resuelto
def recta_por(uno, otro):
    a = [[x, 1] for x, y in [uno, otro]]
    b = [y for x, y in [uno, otro]]
    return resolver(a, b)
```

Lo que se busca no es la `x`, que ya se sabe: son los números que la acompañan. Con una parábola pasa lo mismo.

## Pista

Hay tres números que no sabes y tres fotos. La foto del segundo 2 dice que `a·4 + b·2 + c` es 2640: su fila es `[4, 2, 1]`. Con las tres filas, `resolver` da `a`, `b` y `c`.

Después queda una pregunta de la etapa 5: ¿cuándo vale 0? A los 3 segundos estaba en el aire, y a los 10 ya no. Con `biseccion` se encuentra el momento.

## Solución

```solucion
fotos = [[1, 2240], [2, 2640], [3, 2040]]
tabla = [[t**2, t, 1] for t, altura in fotos]
a, b, c = resolver(tabla, [altura for t, altura in fotos])
cae = biseccion(lambda t: a * t**2 + b * t + c, 3, 10)
respuesta = round(float(cae), 1)
```

## Después

Los tres números son −500, 1900 y 840, y cada uno cuenta algo que no estaba en ninguna foto. Se lanzó desde 840 centímetros, un tercer piso. Salió a 1900 centímetros por segundo, casi 70 kilómetros por hora. Y −500 es cosa de la gravedad: la mitad de la velocidad que pierde en cada segundo.

Mira hasta dónde subió. En otro bloque, debajo de la solución:

`max([a * t**2 + b * t + c for t in [k / 10 for k in range(43)]])`

Tres puntos deciden una parábola, y cuatro, una curva con `t³`. Siempre hay **una y solo una**, y por eso se puede guardar un secreto así: se elige una parábola, se da un punto a cada persona, y hacen falta tres para recuperarla. Con dos no basta. Si además se calcula con restos, como en la etapa siguiente, con dos no se sabe nada de nada.

Con fotos de verdad las alturas no serían exactas. Entonces no se hacen tres: se hacen treinta, y se busca la parábola que menos se equivoca con todas. Es el arreglo de la ficha de los sistemas, y es lo que hacen las cámaras que deciden en el tenis si la pelota ha botado dentro.

En esta etapa se preguntaba cómo se resuelven muchas ecuaciones a la vez sin equivocarse. **Cambiándolas por otras más fáciles que dicen lo mismo.** Quitar una fila de otra parece poca cosa. Y con eso has medido terrenos, has puesto precio a unas tostadas, has enderezado una foto y sabes dónde va a caer una pelota.
