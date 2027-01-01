# Dos salidas
respuesta: 37

## Enunciado

Estás en la `E`. Los `#` son muros, y se pasa por los huecos: arriba, abajo, a la izquierda o a la derecha. Hay dos salidas, marcadas con `S`. **¿Cuántos pasos hay hasta la que te queda más cerca?** Pasar a la casilla de al lado es un paso, y entrar en la `S`, también.

La de arriba parece más cercana. Nadie te da la red: hay que **verla en el dibujo**.

```inicio
dibujo = """
###################################
S #         #         #         # #
# # ##### # ####### # # ### ### # #
#     #   #   #   # # # #   #   # #
##### # ##### # # # # ### ### ### #
#     # #       #         # #     #
# # ### ################### # ### #
# #   #     #   #E          #     #
# # # # ### # ### ### ##### # #####
#   # #     #     # #     # # #   #
# ### # ##### ##### ##### ### # # #
#     # #     #         #     # # #
# ### # # # ####### # ######### # #
#       # #       # #           # #
######### # # ### ############### #
#             #                   S
###################################
"""
filas = dibujo.strip().split("\n")
```

## Escalón

### La red de un dibujo

Cada hueco es un punto, y está unido con los huecos que toca por un lado. Escribe `red_del_dibujo`, que recibe las filas de un laberinto y devuelve su red: de cada casilla, `(fila, columna)`, las que tiene al lado, en este orden: la de arriba, la de abajo, la de la izquierda y la de la derecha. Rellena los dos huecos, escritos `___`.

```problema
casos: red_del_dibujo(["E ", "#S"]) = {(0, 0): [(0, 1)], (0, 1): [(1, 1), (0, 0)], (1, 1): [(0, 1)]}; red_del_dibujo(["#E#", "#S#"]) = {(0, 1): [(1, 1)], (1, 1): [(0, 1)]}; red_del_dibujo(["E#S"]) = {(0, 0): [], (0, 2): []}; red_del_dibujo(["##"]) = {}; red_del_dibujo(["E  "]) = {(0, 0): [(0, 1)], (0, 1): [(0, 0), (0, 2)], (0, 2): [(0, 1)]}
pista: En el primero, qué casillas son huecos. Las de la `E` y la `S` también lo son: es más fácil decir cuáles no.
pista: En el segundo, la que falta: la de la derecha. Está en la misma fila, una columna más allá.
```

```empieza
def red_del_dibujo(filas):
    huecos = {(f, c) for f, fila in enumerate(filas) for c, letra in enumerate(fila) if ___}
    red = {}
    for f, c in huecos:
        lados = [(f - 1, c), (f + 1, c), (f, c - 1), ___]
        red[(f, c)] = [lado for lado in lados if lado in huecos]
    return red
```

```resuelto
def red_del_dibujo(filas):
    huecos = {(f, c) for f, fila in enumerate(filas) for c, letra in enumerate(fila) if letra != "#"}
    red = {}
    for f, c in huecos:
        lados = [(f - 1, c), (f + 1, c), (f, c - 1), (f, c + 1)]
        red[(f, c)] = [lado for lado in lados if lado in huecos]
    return red
```

No hace falta mirar si una casilla se sale del dibujo. La que no existe no está entre los huecos, y ya está.

## Pista

Con la red hecha, queda saber dónde está la `E`, dónde están las dos `S`, y a cuántos pasos se llega a cada una. Todos los pasos cuestan lo mismo: ¿cuál de las tres búsquedas te da el camino **con menos pasos**?

Para encontrar las letras, recorre el dibujo igual que para los huecos, con otra condición.

## Solución

```solucion
dibujo = """
###################################
S #         #         #         # #
# # ##### # ####### # # ### ### # #
#     #   #   #   # # # #   #   # #
##### # ##### # # # # ### ### ### #
#     # #       #         # #     #
# # ### ################### # ### #
# #   #     #   #E          #     #
# # # # ### # ### ### ##### # #####
#   # #     #     # #     # # #   #
# ### # ##### ##### ##### ### # # #
#     # #     #         #     # # #
# ### # # # ####### # ######### # #
#       # #       # #           # #
######### # # ### ############### #
#             #                   S
###################################
"""
filas = dibujo.strip().split("\n")
huecos = {(f, c): letra for f, fila in enumerate(filas) for c, letra in enumerate(fila) if letra != "#"}
red = {}
for f, c in huecos:
    lados = [(f - 1, c), (f + 1, c), (f, c - 1), (f, c + 1)]
    red[(f, c)] = [lado for lado in lados if lado in huecos]
entrada = [casilla for casilla in huecos if huecos[casilla] == "E"][0]
pasos = distancias(red, entrada)
respuesta = min(pasos[casilla] for casilla in huecos if huecos[casilla] == "S")
```

## Después

Era la de abajo. La de arriba, que en línea recta queda más cerca, está a **75 pasos**: el doble. En una red, lo lejos que están dos cosas no se ve a simple vista.

Hasta la de abajo hay cuatro rutas distintas, y hasta la de arriba, 68. Es un laberinto pequeño, y no ha hecho falta probar ninguna entera: cada casilla se mira una sola vez, y son 282.

Cambia ahora la cola por la pila. También sales, pero por un camino de 45 pasos en lugar de 37. Es lo que haría alguien que anda por dentro: sigue adelante hasta que no puede más, y vuelve. Desde los años setenta hay concursos de ratones robot que hacen las dos cosas. Primero exploran el laberinto a oscuras, apuntando los muros. Después calculan el mejor camino, vuelven al principio y corren.

En esta etapa se preguntaba cómo se busca una salida cuando hay demasiados caminos. **No buscando caminos, sino sitios.** Caminos hay una barbaridad, porque cada cruce los multiplica. Sitios hay los que hay. Si apuntas por dónde has pasado, no vuelves a pasar. Si guardas lo que te falta por mirar, no te dejas nada. Y según de dónde saques lo siguiente, de una cola, de una pila o de un montículo, llegas por donde hay menos pasos, por donde te lleve el pasillo o por donde menos cuesta. Cuando no hay sitios que apuntar, solo decisiones, como con las reinas, queda lo otro: **darte la vuelta en cuanto sepas que por ahí no es**.
