# La torre que sobresale
respuesta: 55835135/31039008

## Enunciado

Apilas libros iguales en el borde de una mesa, y quieres que el de arriba sobresalga todo lo posible sin que la torre se caiga. Con un libro en cada piso, lo mejor es colocarlos así, contando desde arriba:

- El primero sobresale 1/2 de libro del segundo.
- El segundo, 1/4 del tercero.
- El tercero, 1/6 del cuarto.
- El que va en el lugar `k`, 1/(2k) del que tiene debajo. Y el último, de la mesa.

Con 4 libros, el de arriba sobresale 25/24 de libro: está entero fuera de la mesa, y no se cae.

**¿Cuánto sobresale con 20 libros?** Se pide la fracción exacta, y no un decimal que se le parezca.

```inicio
libros = 20
```

## Escalón

### Sumar una lista de fracciones

Escribe `suma_exacta`, que recibe una lista de fracciones y da la suma. Rellena los dos huecos, escritos `___`.

```problema
casos: suma_exacta([Fraccion(1, 2), Fraccion(1, 3), Fraccion(1, 6)]) = 1/1; suma_exacta([Fraccion(1, 2), Fraccion(1, 4), Fraccion(1, 6)]) = 11/12; suma_exacta([Fraccion(3, 4)]) = 3/4; suma_exacta([]) = 0/1; suma_exacta([Fraccion(1, 3), Fraccion(-1, 3)]) = 0/1
pista: ¿Cuánto llevas sumado antes de empezar? Nada. Pero con un 0 a secas falla: `Fraccion` solo sabe sumarse con otra fracción.
pista: El cero escrito como fracción es `Fraccion(0, 1)`. Y en cada vuelta se añade la que toca.
```

```empieza
def suma_exacta(fracciones):
    total = ___
    for fraccion in fracciones:
        total = total + ___
    return total
```

```resuelto
def suma_exacta(fracciones):
    total = Fraccion(0, 1)
    for fraccion in fracciones:
        total = total + fraccion
    return total
```

Por eso mismo falla `sum(fracciones)`: Python empieza a sumar en 0, que es un entero.

## Pista

Con 4 libros la suma es 1/2 + 1/4 + 1/6 + 1/8. Haz un bucle con `k` desde 1 hasta `libros`, y en cada vuelta suma `Fraccion(1, 2 * k)`. Prueba primero con 4: tiene que salir 25/24.

## Solución

```solucion
libros = 20
total = Fraccion(0, 1)
for k in range(1, libros + 1):
    total = total + Fraccion(1, 2 * k)
respuesta = total
```

## Después

Casi 1,8 libros en el aire. Ahora súmalo con decimales, en otro bloque:

`sum([1 / (2 * k) for k in range(1, 21)])`

Da 1.798869828571841, y para colocar los libros basta y sobra. Lo que se ha perdido es **qué número era**. Hay infinitas fracciones que empiezan por esas mismas cifras, y nada dice que la buena sea 55835135/31039008.

La exactitud también se paga. Sin simplificar en cada suma, el denominador tendría 25 cifras en lugar de 8. Y con 1000 libros, simplificando siempre, tiene 434. Por eso se calcula con decimales casi todo, y con fracciones, lo que no admite dudas.

¿Y hasta dónde llega la torre? Para sobresalir más de 2 libros hacen falta 31. Para más de 3, 227. Crece cada vez más despacio, pero **no se para nunca**: con bastantes libros se llega a donde quieras.

En esta etapa se preguntaba cómo se enseña a Python algo que no conoce. **Diciendo qué guarda y qué sabe hacer.** Sin traer ninguna librería, Python no sabe nada de fracciones, y aun así has escrito `total + Fraccion(1, 2 * k)` como si las conociera de siempre.
