# El interés de un préstamo
respuesta: 9.24

## Enunciado

Pides 12 000 euros. Pagas 300 al mes durante 48 meses, y la deuda queda a 0. ¿**Qué interés te cobran al año**, en tanto por ciento? Dalo con dos decimales.

En total pagas 14 400, que son 2400 de más en cuatro años. Son 600 al año, y 600 es el 5 % de 12 000. Pero no es un 5 %: solo debes 12 000 el primer mes. Después, cada vez menos.

Cada mes se suman a la deuda los intereses de ese mes, que son la doceava parte de los del año, y se restan los 300. Con un 5 %, el primer mes son 12 000 más 50 menos 300: quedan 11 750. No existe ninguna fórmula que diga el interés a partir de la cuota.

```inicio
prestamo = 12000
cuota = 300
meses = 48
```

## Escalón

### ¿Cuánto se paga al mes?

Esta es la pregunta fácil: el interés se sabe, y se busca la cuota. `queda`, la de abajo, ya está hecha: dice cuánto se debe al final. Escribe `cuota`, que encuentra lo que hay que pagar al mes para acabar debiendo 0. Rellena los dos huecos, escritos `___`.

```problema
casos: round(cuota(12000, 0, 48), 2) = 250; round(cuota(12000, 5, 48), 2) = 276.35; round(cuota(1000, 12, 1), 2) = 1010; round(cuota(150000, 3, 360), 2) = 632.41
pista: Se busca dónde algo vale 0. ¿Qué tiene que valer 0, y qué es lo que se puede cambiar?
pista: Se cambia la cuota, y lo que tiene que valer 0 es lo que queda. Si no pagas nada, queda mucho. ¿Qué cuota seguro que es demasiado?
```

```empieza
def cuota(prestamo, interes, meses):
    falta = lambda pago: ___
    return biseccion(falta, 0, ___)


def queda(prestamo, interes, pago, meses):
    for mes in range(meses):
        prestamo = prestamo * (1 + interes / 1200) - pago
    return prestamo
```

```resuelto
def cuota(prestamo, interes, meses):
    falta = lambda pago: queda(prestamo, interes, pago, meses)
    return biseccion(falta, 0, 2 * prestamo)


def queda(prestamo, interes, pago, meses):
    for mes in range(meses):
        prestamo = prestamo * (1 + interes / 1200) - pago
    return prestamo
```

La función que se le da a `biseccion` no es una fórmula: por dentro lleva un bucle de meses. Le da igual. Solo le pregunta cuánto sale y mira el signo.

## Pista

Prueba la función del escalón con un 5 y con un 10. Con uno acabas pagando de más, y la deuda queda por debajo de 0. Con el otro te quedas corto. **El interés está en medio.** Escribe una función que reciba el interés y devuelva lo que queda, como la del escalón, y deja que otra de esta etapa haga las pruebas por ti.

## Solución

```solucion
prestamo = 12000
cuota = 300
meses = 48


def queda(interes):
    debe = prestamo
    for mes in range(meses):
        debe = debe * (1 + interes / 1200) - cuota
    return debe


respuesta = round(biseccion(queda, 0, 20), 2)
```

## Después

Casi el doble de lo que parecía. Es un 9,24 %, y no un 5. Un anuncio que solo diga la cuota no te lo cuenta, y ahora puedes sacarlo tú con tres números. Si al lado ves escrita la TAE, será algo mayor, 9,64: cuenta también los intereses de los intereses.

`biseccion` no sabe nada de préstamos. Es la misma que buscaba a qué hora empezó a helar, y no ha cambiado ni una línea. Tú has escrito lo que hace un préstamo, que se cuenta fácil hacia delante, y ella lo ha recorrido **hacia atrás**. Con Newton también sale, en unas cuatro vueltas.

En esta etapa se preguntaba cómo se calcula algo que no tiene una fórmula exacta. Mira lo que has hecho hoy: una respuesta mala, una manera de saber hacia qué lado está la buena y una manera de decidir que ya basta. Lo que sale no es exacto, y no importa: sabes en cuánto se equivoca, y es mucho menos que un céntimo.
