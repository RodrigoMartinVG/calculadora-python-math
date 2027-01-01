# Tres notas a la vez
respuesta: "do mi la"

## Enunciado

Alguien ha tocado **tres teclas** de un piano a la vez, al lado de una nevera vieja que zumba. De eso queda una grabación de un octavo de segundo: 256 medidas, a 2048 por segundo.

**¿Qué tres teclas son?** Escríbelas de la más grave a la más aguda, separadas por un espacio, como «re fa si».

Estas son las siete que había, con las vueltas por segundo de cada una. La nevera no da ninguna nota: zumba a unas 50, y mucho más fuerte que el piano.

```inicio
por_segundo = 2048
teclas = {"do": 262, "re": 294, "mi": 330, "fa": 349, "sol": 392, "la": 440, "si": 494}
grabacion = [
    26, 29, -2, -3, 10, 35, 25, 17, 23, 42, 49, 36, 17, 14, 26, 8,
    11, 29, 39, 23, -5, -40, -33, 1, 18, 0, -31, -31, -35, -31, -45, -38,
    -12, -9, -22, -45, -29, -12, -4, -16, -20, 12, 37, 24, -6, -12, 15, 35,
    47, 34, 35, 27, 14, 0, 15, 44, 59, 38, -9, -14, -1, 13, 4, -8,
    -6, -7, -15, -38, -42, -29, -18, -24, -28, -26, -10, -19, -47, -62, -24, 13,
    23, -2, -21, -15, -5, 14, 22, 33, 43, 35, 4, 3, 23, 50, 49, 23,
    7, 17, 32, 16, -8, -7, 10, 20, -2, -12, -22, -16, -30, -44, -27, 1,
    -3, -38, -62, -60, -23, 3, -6, -17, -17, -7, -4, -13, -9, 20, 27, 22,
    5, 18, 40, 36, 11, 5, 34, 64, 51, 7, -5, 3, 24, 29, 12, 14,
    7, -10, -40, -44, -10, 14, -6, -40, -51, -35, -21, -28, -33, -32, -9, 1,
    -14, -34, -20, -7, 0, -9, 10, 37, 36, 1, -12, 14, 45, 69, 43, 8,
    13, 21, 27, 14, 31, 34, 29, -3, -20, -8, 5, -2, -20, -33, -15, 0,
    -20, -49, -55, -32, -7, -6, -20, -30, -28, -26, -29, -11, 18, 38, 13, -15,
    -17, 11, 42, 37, 33, 32, 31, 37, 14, 11, 28, 33, 40, 16, 11, 28,
    3, -13, -31, -8, 23, 15, -19, -53, -44, -31, -21, -24, -16, -14, -30, -51,
    -47, -22, 10, 7, -10, -23, -10, 15, 9, 2, 3, 31, 48, 38, 19, 26,
]
```

## Escalón

### Cuánto hay de una nota

La transformada no sabe de segundos. En el lugar `k` está la onda que da `k` vueltas **en toda la grabación**. Escribe `fuerza_de`, que recibe la señal, las vueltas **por segundo** de una nota y cuántas medidas se toman por segundo, y devuelve cuánto hay de ella. Rellena los dos huecos, escritos `___`.

```problema
casos: round(fuerza_de([6, 1, 0, 1], 1, 4)) = 6; round(fuerza_de([5, 0, -5, 0, 5, 0, -5, 0], 2, 8)) = 20; round(fuerza_de([5, 0, -5, 0, 5, 0, -5, 0], 4, 16)) = 20; round(fuerza_de([5, 0, -5, 0], 3, 12)) = 10; round(fuerza_de([5, 0, -5, 0, 5, 0, -5, 0], 2, 16)) = 0
pista: ¿Cuánto dura la grabación? Las medidas que hay, entre las que se toman por segundo.
pista: Si da `nota` vueltas en un segundo, en toda la grabación da `nota * len(senal) / por_segundo`.
```

```empieza
def fuerza_de(senal, nota, por_segundo):
    notas = fft(senal)
    vueltas = nota * ___ / ___
    return abs(notas[round(vueltas)])
```

```resuelto
def fuerza_de(senal, nota, por_segundo):
    notas = fft(senal)
    vueltas = nota * len(senal) / por_segundo
    return abs(notas[round(vueltas)])
```

Hay que redondear, porque casi ninguna nota da un número entero de vueltas en ese rato. El do da 32,75. Va a parar sobre todo al lugar 33, y un poco a los de al lado.

## Pista

No busques las tres ondas más fuertes de todas: una sería la nevera, y las otras, lo que la nevera deja en los lugares vecinos. Solo hay siete teclas. **Pregunta por esas siete**, y quédate con las tres que más suenen.

El diccionario ya viene de la más grave a la más aguda. Si recorres `teclas` y dejas pasar solo las buenas, salen en orden.

## Solución

```solucion
por_segundo = 2048
teclas = {"do": 262, "re": 294, "mi": 330, "fa": 349, "sol": 392, "la": 440, "si": 494}
grabacion = [
    26, 29, -2, -3, 10, 35, 25, 17, 23, 42, 49, 36, 17, 14, 26, 8,
    11, 29, 39, 23, -5, -40, -33, 1, 18, 0, -31, -31, -35, -31, -45, -38,
    -12, -9, -22, -45, -29, -12, -4, -16, -20, 12, 37, 24, -6, -12, 15, 35,
    47, 34, 35, 27, 14, 0, 15, 44, 59, 38, -9, -14, -1, 13, 4, -8,
    -6, -7, -15, -38, -42, -29, -18, -24, -28, -26, -10, -19, -47, -62, -24, 13,
    23, -2, -21, -15, -5, 14, 22, 33, 43, 35, 4, 3, 23, 50, 49, 23,
    7, 17, 32, 16, -8, -7, 10, 20, -2, -12, -22, -16, -30, -44, -27, 1,
    -3, -38, -62, -60, -23, 3, -6, -17, -17, -7, -4, -13, -9, 20, 27, 22,
    5, 18, 40, 36, 11, 5, 34, 64, 51, 7, -5, 3, 24, 29, 12, 14,
    7, -10, -40, -44, -10, 14, -6, -40, -51, -35, -21, -28, -33, -32, -9, 1,
    -14, -34, -20, -7, 0, -9, 10, 37, 36, 1, -12, 14, 45, 69, 43, 8,
    13, 21, 27, 14, 31, 34, 29, -3, -20, -8, 5, -2, -20, -33, -15, 0,
    -20, -49, -55, -32, -7, -6, -20, -30, -28, -26, -29, -11, 18, 38, 13, -15,
    -17, 11, 42, 37, 33, 32, 31, 37, 14, 11, 28, 33, 40, 16, 11, 28,
    3, -13, -31, -8, 23, 15, -19, -53, -44, -31, -21, -24, -16, -14, -30, -51,
    -47, -22, 10, 7, -10, -23, -10, 15, 9, 2, 3, 31, 48, 38, 19, 26,
]


def fuerza_de(senal, nota, por_segundo):
    notas = fft(senal)
    vueltas = nota * len(senal) / por_segundo
    return abs(notas[round(vueltas)])


fuerzas = {tecla: fuerza_de(grabacion, teclas[tecla], por_segundo) for tecla in teclas}
mas_fuertes = sorted(teclas, key=lambda tecla: fuerzas[tecla])[-3:]
respuesta = " ".join(tecla for tecla in teclas if tecla in mas_fuertes)
```

## Después

Sonaban **do, mi y la**. En los números de la grabación no hay quien lo vea: el zumbido manda, y encima hay ruido. Pasada a notas, no hay duda. El do, el mi y el la salen por encima de 1200, y ninguna de las otras cuatro llega a 100.

El ruido no ha desaparecido: se ha **repartido**. Como no tiene ningún ritmo, le toca un poco a cada una de las ondas. Una nota, en cambio, se junta toda en un sitio. Por eso se puede oír algo muy débil en medio de mucho ruido, si se sabe a qué ritmo va y se escucha el rato suficiente.

Con un octavo de segundo, los lugares van de 8 en 8 vueltas por segundo. Basta para distinguir un mi de un fa, que se llevan 19. Más abajo en el piano, las notas están más juntas y no bastaría: habría que escuchar más tiempo. No es culpa del programa. Para saber el ritmo de algo hay que dejar que se repita.

En esta etapa se preguntaba cómo se saca una respuesta fiable de datos con ruido y redondeo. **Aceptando que ninguna respuesta va a cuadrar del todo, y buscando la que menos se equivoca con todos a la vez.** Esa es siempre una sombra: lo más cerca que se puede llegar. Con ella se ajusta una recta, se reparte un error entre tres pesadas o se sabe cuánto hay de un do en un ruido. El redondeo es otra cosa: no viene de fuera, lo pone el ordenador en cada cuenta. Con un orden se queda en la última cifra, y con otro se lo come todo. Y a veces la pregunta está mal hecha: si dos datos dicen casi lo mismo, un cambio pequeño da una respuesta muy distinta. Por eso una respuesta fiable son dos: el resultado, y cuánto te puedes fiar.

Y con esto se acaba el temario. Empezó con un algoritmo de hace 2300 años, el de Euclides, que cabe en tres líneas. Ha terminado con uno de 1965 que cabe en doce. Entre los dos, casi siempre las mismas pocas ideas: repetir hasta que no cambie, partir por la mitad, guardar lo que ya se sabe, probar y comprobar. Cuando te encuentres un problema nuevo, empieza por ahí.
