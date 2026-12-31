# Las palabras que más salen
respuesta: ["de", "los", "y", "que", "la", "con", "en", "las", "más", "no"]

## Enunciado

Así empieza el *Quijote*. **¿Cuáles son las diez palabras que más salen?** Dalas en una lista, de la que más sale a la que menos. Si empatan, en orden alfabético.

Hay una condición: **sin ordenarlas todas**. Aquí son 104 distintas y daría igual. Un buscador tiene que hacer lo mismo con millones, y a todas horas.

```inicio
texto = """
En un lugar de la Mancha, de cuyo nombre no quiero acordarme, no ha mucho tiempo
que vivía un hidalgo de los de lanza en astillero, adarga antigua, rocín flaco y
galgo corredor. Una olla de algo más vaca que carnero, salpicón las más noches,
duelos y quebrantos los sábados, lantejas los viernes, algún palomino de añadidura
los domingos, consumían las tres partes de su hacienda. El resto della concluían
sayo de velarte, calzas de velludo para las fiestas, con sus pantuflos de lo mesmo,
y los días de entresemana se honraba con su vellorí de lo más fino. Tenía en su
casa una ama que pasaba de los cuarenta, y una sobrina que no llegaba a los veinte,
y un mozo de campo y plaza, que así ensillaba el rocín como tomaba la podadera.
Frisaba la edad de nuestro hidalgo con los cincuenta años. Era de complexión recia,
seco de carnes, enjuto de rostro, gran madrugador y amigo de la caza.
"""
palabras = texto.lower().replace(",", "").replace(".", "").split()
```

```python-nuevo
`.lower()`: El mismo texto, en minúsculas.
`.replace()`: Cambia un trozo de texto por otro, todas las veces que salga.
`"""…"""`: Un texto que ocupa varias líneas.
```

## Escalón

### Contar y elegir

Son dos preguntas distintas, y cada una tiene su estructura. «¿Cuántas van de esta?» se le pregunta a una tabla. «¿Cuál es la que más sale?», a un montículo. Escribe `mas_repetidas`, que recibe las palabras y cuántas se quieren, y devuelve cada una con las veces que sale. Rellena los dos huecos, escritos `___`.

```problema
casos: mas_repetidas(["sol", "mar", "sol"], 1) = [("sol", 2)]; mas_repetidas(["b", "a", "b", "a", "c"], 2) = [("a", 2), ("b", 2)]; mas_repetidas(["sol"], 5) = [("sol", 1)]; mas_repetidas([], 3) = []; mas_repetidas(["c", "c", "c", "a", "b", "b"], 3) = [("c", 3), ("b", 2), ("a", 1)]
pista: En el primero, cuántas llevaba esa palabra más una. ¿Y si es la primera vez que sale?
pista: El montículo da siempre la **menor** pareja, y quieres la que más sale. Ya usaste un truco para eso, con el signo.
```

```empieza
def mas_repetidas(palabras, cuantas):
    cuenta = {}
    for palabra in palabras:
        cuenta[palabra] = ___
    monticulo = Monticulo()
    for palabra, veces in cuenta.items():
        monticulo.poner((___, palabra))
    elegidas = []
    while len(elegidas) < cuantas and len(monticulo) > 0:
        veces, palabra = monticulo.quitar()
        elegidas.append((palabra, -veces))
    return elegidas
```

```resuelto
def mas_repetidas(palabras, cuantas):
    cuenta = {}
    for palabra in palabras:
        cuenta[palabra] = cuenta.get(palabra, 0) + 1
    monticulo = Monticulo()
    for palabra, veces in cuenta.items():
        monticulo.poner((-veces, palabra))
    elegidas = []
    while len(elegidas) < cuantas and len(monticulo) > 0:
        veces, palabra = monticulo.quitar()
        elegidas.append((palabra, -veces))
    return elegidas
```

Con las parejas, los empates se arreglan solos: si salen las mismas veces, se comparan las palabras, y la menor es la que va antes en el abecedario.

## Pista

El texto ya está limpio y partido en palabras. Queda contarlas y sacar diez.

Mira qué diez salen antes de darlas por buenas. ¿Esperabas esas?

## Solución

```solucion
texto = """
En un lugar de la Mancha, de cuyo nombre no quiero acordarme, no ha mucho tiempo
que vivía un hidalgo de los de lanza en astillero, adarga antigua, rocín flaco y
galgo corredor. Una olla de algo más vaca que carnero, salpicón las más noches,
duelos y quebrantos los sábados, lantejas los viernes, algún palomino de añadidura
los domingos, consumían las tres partes de su hacienda. El resto della concluían
sayo de velarte, calzas de velludo para las fiestas, con sus pantuflos de lo mesmo,
y los días de entresemana se honraba con su vellorí de lo más fino. Tenía en su
casa una ama que pasaba de los cuarenta, y una sobrina que no llegaba a los veinte,
y un mozo de campo y plaza, que así ensillaba el rocín como tomaba la podadera.
Frisaba la edad de nuestro hidalgo con los cincuenta años. Era de complexión recia,
seco de carnes, enjuto de rostro, gran madrugador y amigo de la caza.
"""
palabras = texto.lower().replace(",", "").replace(".", "").split()
cuenta = {}
for palabra in palabras:
    cuenta[palabra] = cuenta.get(palabra, 0) + 1
monticulo = Monticulo()
for palabra, veces in cuenta.items():
    monticulo.poner((-veces, palabra))
respuesta = [monticulo.quitar()[1] for _ in range(10)]
```

## Después

Ninguna de las diez dice de qué va el libro. *Hidalgo* sale dos veces; *de*, diecinueve. **Las palabras que más se repiten son las que menos cuentan.** Por eso un buscador no se queda con las más frecuentes, sino con las que salen mucho en una página y poco en las demás.

Mira cuántas veces sale cada una: 19, 8, 7, 5, 4. Ahora divide 19 entre 2, entre 3, entre 4 y entre 5: 9,5, 6,3, 4,8 y 3,8. Se parece mucho, y no es casualidad. En casi cualquier texto largo, en cualquier idioma, la segunda palabra sale la mitad de veces que la primera; la tercera, un tercio, y así. Se llama **ley de Zipf**, y nadie sabe del todo por qué se cumple.

Con Python son dos líneas: `Counter(palabras).most_common(10)`. Por dentro hay una tabla hash y un montículo, los dos que acabas de usar.

En esta etapa se preguntaba por qué guardar los mismos datos de otra forma cambia tanto la velocidad. **Porque guardar es adelantar trabajo.** Una lista lo deja todo para cuando preguntas. Una tabla, un árbol o un montículo hacen un poco cada vez que entra algo, y luego contestan casi sin mirar. No hay una mejor que las demás: cada una contesta muy bien **una** pregunta. Por eso se elige al revés de como parece: primero qué le vas a preguntar, y después cómo guardarlo.
