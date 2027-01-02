# Caminos en una red
respuesta: 6

## Enunciado

En esta red, cada línea une dos puntos. ¿De cuántas formas se puede ir del 0 al 4 en **exactamente 4 pasos**? Se puede volver atrás y pasar varias veces por el mismo sitio.

<svg class="red" viewBox="0 0 340 150" role="img" aria-label="Red de cinco puntos. El 0 está unido al 1 y al 2; el 1, al 2 y al 3; el 2, al 4; y el 3, al 4"><path d="M30 75L120 25M30 75L120 125M120 25V125M120 25H220M120 125H220M220 25L220 125"/><g><circle cx="30" cy="75" r="14"/><circle cx="120" cy="25" r="14"/><circle cx="120" cy="125" r="14"/><circle cx="220" cy="25" r="14"/><circle cx="220" cy="125" r="14"/></g><text x="30" y="75">0</text><text x="120" y="25">1</text><text x="120" y="125">2</text><text x="220" y="25">3</text><text x="220" y="125">4</text></svg>

La matriz `red` dice lo mismo con números: la casilla (i, j) vale 1 si los puntos `i` y `j` están unidos.

```inicio
red = [
    [0, 1, 1, 0, 0],
    [1, 0, 1, 1, 0],
    [1, 1, 0, 0, 1],
    [0, 1, 0, 0, 1],
    [0, 0, 1, 1, 0],
]
```

## Escalón

### Dos pasos

En esta red de cuatro puntos, el 0 está unido al 1 y al 2, y los dos están unidos al 3. ¿De cuántas formas se llega del 0 al 3 en dos pasos? A ojo son dos: por el 1 o por el 2. Haz que lo diga `producto`. Rellena los dos huecos, escritos `___`.

```problema
casos: en_dos_pasos([[0, 1, 1, 0], [1, 0, 0, 1], [1, 0, 0, 1], [0, 1, 1, 0]], 0, 3) = 2; en_dos_pasos([[0, 1, 1, 0], [1, 0, 0, 1], [1, 0, 0, 1], [0, 1, 1, 0]], 0, 1) = 0; en_dos_pasos([[0, 1, 0], [1, 0, 1], [0, 1, 0]], 1, 1) = 2; en_dos_pasos([[0, 1, 0], [0, 0, 1], [0, 0, 0]], 0, 2) = 1
pista: `red` dice adónde se llega en un paso. Para dar dos, el segundo se da por la misma red.
pista: La fila dice de dónde se sale, y la columna, adónde se llega.
```

```empieza
def en_dos_pasos(red, desde, hasta):
    dos = producto(red, ___)
    return dos[desde][___]
```

```resuelto
def en_dos_pasos(red, desde, hasta):
    dos = producto(red, red)
    return dos[desde][hasta]
```

Para la casilla (0, 3) se multiplica la fila 0, adónde se llega desde el 0, por la columna 3, desde dónde se llega al 3. Suma 1 por cada punto que está en las dos: el 1 y el 2. Cada multiplicación por `red` añade un paso más.

## Pista

Calcula `producto(red, red)` y mira la casilla (0, 3). ¿Cuántos caminos de 2 pasos hay del 0 al 3? Cada multiplicación por `red` añade un paso.

## Solución

```solucion
red = [
    [0, 1, 1, 0, 0],
    [1, 0, 1, 1, 0],
    [1, 1, 0, 0, 1],
    [0, 1, 0, 0, 1],
    [0, 0, 1, 1, 0],
]
dos = producto(red, red)
cuatro = producto(dos, dos)
respuesta = cuatro[0][4]
```

## Después

Para ir de `i` a `j` en dos pasos hay que pasar por algún punto intermedio. El producto escalar prueba todos los intermedios y suma los que sirven. Por eso multiplicar matrices cuenta caminos.

Y no hicieron falta tres multiplicaciones, sino dos: 4 pasos son 2 y 2. Es la potencia rápida otra vez, ahora con matrices. Prueba a llegar a 32 pasos: son cinco multiplicaciones, y salen más de 650 000 millones de caminos. De uno en uno no acabarías nunca.

Fíjate en qué ha pasado en esta etapa. El triángulo de Pascal también contaba caminos, y sumaba los de las dos casillas de arriba. Aquí, desde qué puntos se llega lo dice la tabla. Es la misma idea, para cualquier red.
