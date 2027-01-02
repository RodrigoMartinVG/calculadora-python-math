# Tres el mismo día
respuesta: 8

## Enunciado

En una empresa trabajan 116 personas. Un día coinciden **tres** cumpleaños, y todo el mundo dice que es increíble.

¿Lo es? Piensa en muchas empresas como esa, con 116 personas cada una. **¿En cuántas de cada 10 hay algún día del año en el que cumplen años tres personas o más?**

Cada cumpleaños puede caer en cualquiera de los 365 días, todos igual de probables. Redondea al entero más cercano.

```inicio
import random
from collections import Counter

gente = 116
```

## Escalón

### Con dos basta

Primero, una pregunta más famosa: en una clase, ¿hay **dos** personas que cumplen años el mismo día? Escribe `dos_el_mismo_dia`, que recibe cuánta gente hay, cuántas clases se simulan y la semilla, y devuelve en qué parte de las clases pasa. Rellena los dos huecos, escritos `___`.

```problema
casos: dos_el_mismo_dia(1, 10, 1) = 0.0; dos_el_mismo_dia(366, 10, 1) = 1.0; abs(dos_el_mismo_dia(23, 5000, 2) - 0.507) < 0.03 = True; abs(dos_el_mismo_dia(30, 5000, 3) - 0.706) < 0.03 = True; abs(dos_el_mismo_dia(2, 20000, 4) - 1 / 365) < 0.002 = True
pista: En el primero, entre cuántos días se elige cada cumpleaños.
pista: En el segundo, cuántas personas tienen que compartir el día que más se repite.
```

```empieza
import random
from collections import Counter


def dos_el_mismo_dia(gente, clases, semilla=None):
    suerte = random.Random(semilla)
    pasa = 0
    for _ in range(clases):
        dias = Counter(suerte.randrange(___) for _ in range(gente))
        if max(dias.values()) >= ___:
            pasa += 1
    return pasa / clases
```

```resuelto
import random
from collections import Counter


def dos_el_mismo_dia(gente, clases, semilla=None):
    suerte = random.Random(semilla)
    pasa = 0
    for _ in range(clases):
        dias = Counter(suerte.randrange(365) for _ in range(gente))
        if max(dias.values()) >= 2:
            pasa += 1
    return pasa / clases
```

Con 23 personas ya pasa la mitad de las veces. Con 30, en 7 de cada 10 clases. Parece demasiado, porque casi todo el mundo piensa en **su** cumpleaños. Pero valen todas las parejas, y entre 30 personas hay 435.

## Pista

Una tirada es una empresa entera: 116 cumpleaños al azar. ¿Qué hay que mirar en cada una? El día que más se repite, y si llega a tres.

Con una empresa no se sabe nada. ¿Con cuántas te fías? Solo hay que acertar cuántas de cada 10, así que con un margen de dos o tres puntos de cada 100 sobra. En Monte Carlo viste cuántas tiradas hacen falta para eso.

## Solución

```solucion
import random
from collections import Counter

gente = 116
suerte = random.Random(2027)
empresas = 2000
pasa = 0
for _ in range(empresas):
    dias = Counter(suerte.randrange(365) for _ in range(gente))
    if max(dias.values()) >= 3:
        pasa += 1
respuesta = round(10 * pasa / empresas)
```

## Después

En **8 de cada 10** empresas de ese tamaño pasa. Lo increíble sería que no pasara nunca.

Fíjate en lo que ha cambiado desde el escalón: un 2 por un 3. Con dos personas hay una fórmula corta, que se escribe en una línea. Con tres, la cuenta se llena de casos: un trío y nada más, un trío y dos parejas, dos tríos… A la simulación le da igual. Cambia el 3 por un 4, o haz que en septiembre nazca más gente, como pasa de verdad, y sigue siendo el mismo programa.

Y otra cosa, que sirve fuera de las matemáticas. «¿Qué probabilidad hay de que **nos pase a nosotros**?» y «¿qué probabilidad hay de que **le pase a alguien**?» son preguntas muy distintas. A alguien le toca la lotería todas las semanas. Cada vez que oigas una coincidencia asombrosa, pregúntate cuántas otras también te habrían asombrado.

En esta etapa se preguntaba cómo se responde con dados a una pregunta que no se sabe calcular. **Jugando muchas veces y contando.** Una tirada no dice nada, pero el conjunto es muy terco: con la misma pregunta sale casi lo mismo, y se sabe cuánto es ese «casi». Con cien solitarios, Ulam habría sabido cuántos se ganan con unos diez puntos de margen. Para tener una cifra más hacen falta cien veces más, así que nunca da un resultado muy fino. A cambio contesta preguntas para las que no hay fórmula, y casi sin cambiar el programa. Con una condición: que el azar esté bien hecho. Un fallo pequeño al barajar no da ningún error. Solo da, para siempre, resultados un poco torcidos.
