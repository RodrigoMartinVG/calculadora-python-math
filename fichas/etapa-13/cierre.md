# La caja más grande
respuesta: 10

## Enunciado

Tienes una plancha de cartón de 80 por 50 centímetros, y quieres hacer una caja sin tapa. Cortas un cuadrado en cada esquina, los cuatro iguales, y doblas los lados hacia arriba.

Si cortas poco, la caja sale muy baja. Si cortas mucho, sale muy estrecha. **¿Cuántos centímetros tiene que medir el lado de los cuadrados para que quepa lo más posible?**

Si x es lo que cortas, el alto de la caja es x. El fondo pierde dos cuadrados por cada lado: mide 80 − 2x por 50 − 2x. Lo que cabe es el producto de las tres medidas.

```inicio
cabe_dentro = "x * ( 80 + -2 * x ) * ( 50 + -2 * x )"
```

## Escalón

### Una calculadora que deriva

Escribe `cuanto_cambia`, que recibe una fórmula **en texto**, con la letra x, y un número. Devuelve cuánto cambia la fórmula en ese punto. Rellena los dos huecos, escritos `___`.

```problema
casos: cuanto_cambia("x * x", 3) = 6.0; cuanto_cambia("5 * x + 2", 100) = 5.0; cuanto_cambia("x * x * x", 2) = 12.0; cuanto_cambia("( x + 1 ) * ( x + 2 )", 0) = 3.0; cuanto_cambia("7", 4) = 0.0
pista: En el primero, la función que recibe una fórmula ya leída y devuelve otra: lo que cambia.
pista: En el segundo, lo que se pone en lugar de la x. Tiene que ser un texto, así que hay que convertir el número.
```

```empieza
def cuanto_cambia(formula, x):
    cambio = ___(leer_formula(formula), "x")
    return calcular(str(simplificar(cambio)).replace("x", ___))
```

```resuelto
def cuanto_cambia(formula, x):
    cambio = derivar(leer_formula(formula), "x")
    return calcular(str(simplificar(cambio)).replace("x", str(x)))
```

Lee, deriva, simplifica, escribe y calcula. Cada ficha de la etapa es un paso.

## Pista

Empieza sin cortar nada: no cabe nada. Al ir cortando más, cabe cada vez más, hasta que empieza a caber menos. **Justo en lo más alto, no sube ni baja.** ¿Cuánto vale ahí la derivada?

Para buscar dónde vale eso una función, ya tenías un método en la etapa 5: el que va partiendo por la mitad. Necesita saber entre qué dos números buscar. ¿Cuánto es lo máximo que se puede cortar de un lado de 50?

## Solución

```solucion
cabe_dentro = "x * ( 80 + -2 * x ) * ( 50 + -2 * x )"
cambio = str(simplificar(derivar(leer_formula(cabe_dentro), "x")))


def pendiente(x):
    return calcular(cambio.replace("x", str(x)))


respuesta = round(biseccion(pendiente, 0, 25), 2)
```

## Después

Cortando 10 centímetros, la caja mide 60 por 30 por 10. Caben **18 litros**. Con 5 centímetros cabrían 14, y con 15, 15.

¿Hacía falta tanto? Aquí podías probar de centímetro en centímetro y habría salido, porque el número es redondo. Con una plancha de 70 por 50, el corte bueno es de 9,59. Probando, tendrías que bajar a los milímetros, y luego a las décimas. Con la derivada no se prueban cortes: **se busca el punto en el que deja de subir**, y la bisección acierta una cifra más cada tres o cuatro pasos.

Hay otro corte en el que la derivada vale 0: 33,3 centímetros. Cámbialo en la solución, buscando entre 25 y 40, y lo verás. Pero con ese corte el fondo mediría −16,7 por un lado. La fórmula no sabe que una caja no puede ser así. Eso lo sabes tú, y se lo dices al elegir dónde buscar.

Es el mismo método con el que se decide la forma de una lata, el precio de una entrada o la ruta de un avión. Se escribe una fórmula de lo que se quiere, se deriva y se busca el 0. Y cuando hay millones de letras en lugar de una, es como aprende una red neuronal: no busca el 0 de golpe, sino que baja un poco cada vez, hacia donde dice la derivada.

En esta etapa se preguntaba cómo trabaja un programa con fórmulas en lugar de números. **Guardándolas por partes.** Una fórmula es un signo con dos lados, y cada lado es otra fórmula, más pequeña. Por eso una función que se llama a sí misma la recorre entera en pocas líneas, y cada regla de las matemáticas acaba siendo una línea del programa. Lo que no sabe es qué significa. Aplica las reglas sin cansarse y sin entender nada. Decidir qué fórmula escribir, y qué hacer con lo que sale, sigue siendo cosa tuya.
