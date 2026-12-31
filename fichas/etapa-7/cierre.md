# El corrector
respuesta: "el gato negro duerme encima de la mesa de la cocina"

## Enunciado

Un corrector tiene una lista de palabras que están bien escritas. Cuando encuentra una que no está, propone la que más se le parece.

Esta frase tiene cuatro faltas. **Corrígela**: cambia cada palabra por la más cercana de la lista, y vuelve a unirlas con un espacio.

```inicio
palabras = [
    "agua", "alto", "barco", "blanco", "boca", "cama", "casa", "cocina", "comer", "de",
    "debajo", "dormir", "duerme", "el", "encima", "en", "entre", "flor", "gallo", "gato",
    "grande", "la", "lejos", "libro", "luna", "masa", "mes", "mesa", "negro", "nieve",
    "nunca", "pan", "perro", "puerta", "rata", "rojo", "silla", "sol", "ventana", "vino",
]
frase = "el gato negro dueme ensima de la messa de la cosina"
```

## Escalón

### La más cercana

Escribe `la_mas_cercana`, que recibe una palabra y una lista, y devuelve la de la lista que está a menos toques. Si empatan, la primera. Rellena los dos huecos, escritos `___`.

```problema
casos: la_mas_cercana("messa", ["mes", "masa", "mesa"]) = "mesa"; la_mas_cercana("cero", ["perro", "cerro", "pero"]) = "cerro"; la_mas_cercana("gato", ["pato", "gato"]) = "gato"; la_mas_cercana("ncima", ["nunca", "encima"]) = "encima"; la_mas_cercana("sol", ["mar"]) = "mar"
pista: Es como buscar el máximo de una lista, pero quedándote con el menor. `mejor` es la más cercana de las que ya ha visto. ¿Con qué hay que comparar la de ahora?
pista: Con la distancia a `mejor`. Y si la de ahora está más cerca, pasa a ser ella la mejor.
```

```empieza
def la_mas_cercana(escrita, palabras):
    mejor = palabras[0]
    for palabra in palabras:
        if distancia(escrita, palabra) < ___:
            mejor = ___
    return mejor
```

```resuelto
def la_mas_cercana(escrita, palabras):
    mejor = palabras[0]
    for palabra in palabras:
        if distancia(escrita, palabra) < distancia(escrita, mejor):
            mejor = palabra
    return mejor
```

En cada vuelta se vuelve a pedir la distancia a `mejor`, que ya se sabía. Podrías guardarla en una variable. Pero `distancia` recuerda, y contesta sin calcular nada.

## Pista

`frase.split()` parte la frase por los espacios y da la lista de palabras. Busca la más cercana de cada una, también de las que están bien: están a 0 toques de sí mismas. Y `" ".join(lista)` las vuelve a unir.

## Solución

```solucion
palabras = [
    "agua", "alto", "barco", "blanco", "boca", "cama", "casa", "cocina", "comer", "de",
    "debajo", "dormir", "duerme", "el", "encima", "en", "entre", "flor", "gallo", "gato",
    "grande", "la", "lejos", "libro", "luna", "masa", "mes", "mesa", "negro", "nieve",
    "nunca", "pan", "perro", "puerta", "rata", "rojo", "silla", "sol", "ventana", "vino",
]
frase = "el gato negro dueme ensima de la messa de la cosina"


def la_mas_cercana(escrita, palabras):
    mejor = palabras[0]
    for palabra in palabras:
        if distancia(escrita, palabra) < distancia(escrita, mejor):
            mejor = palabra
    return mejor


respuesta = " ".join([la_mas_cercana(palabra, palabras) for palabra in frase.split()])
```

## Después

Ahora escribe `distancia.cache_info()` en otro bloque. `misses` son las preguntas que ha tenido que calcular, y `hits`, las que ha contestado de memoria. La segunda vez que aparece «de la» en la frase no ha calculado **nada**.

Un corrector de verdad añade dos cosas. Un tope, como en la variante, para no comparar con palabras que están lejísimos. Y cuántas veces se usa cada palabra: si escribes «cero» y dudas entre «pero» y «cerro», seguramente querías decir la que más se usa.

En esta etapa se preguntaba cuánto se ahorra guardando lo que ya se calculó. **Casi todo, si las preguntas se repiten, y nada, si no se repiten.** Lo difícil no es guardar, que lo hace una línea. Es encontrar con qué respuestas más chicas se contesta la grande, y ver qué hace que dos preguntas sean la misma. Eso lo has hecho cinco veces: con peldaños, con mesas, con monedas, con líneas y con letras.
