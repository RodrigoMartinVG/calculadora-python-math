# Señales y sonido

resumen: Medidas tomadas cada poco tiempo, como un sonido o un pulso: qué se repite en ellas, y cada cuánto.
algoritmos: dft, fft
librerias: numpy, scipy

Una señal es una lista de medidas hechas siempre cada el mismo tiempo. Un sonido son miles por segundo. Casi todo lo que se le pregunta es lo mismo: qué ondas hay dentro, y cuánto de cada una.

| Quieres | Usa |
|---|---|
| Saber qué notas suenan | `np.fft.rfft` y `np.fft.rfftfreq` |
| Entender cómo se sabe | [dft](algoritmo/dft), y después [fft](algoritmo/fft) |
| Saber si suena una nota concreta | `cuanto_suena` |
| Quitar los temblores | Una media de los vecinos, con `np.convolve` |

## Fabricar una señal

Una nota de 440 hercios sube y baja 440 veces por segundo. Con 8000 medidas por segundo, la medida `i` se toma en el segundo `i / 8000`.

```python
import math

por_segundo = 8000
la = [math.sin(2 * math.pi * 440 * i / por_segundo) for i in range(por_segundo)]
print(len(la), [round(x, 2) for x in la[:6]])
```

```salida
8000 [0.0, 0.34, 0.64, 0.86, 0.98, 0.99]
```

## Saber qué nota suena

`rfft` dice cuánto hay de cada onda, y `rfftfreq`, cuántos hercios son. Con más tiempo de grabación se distinguen notas más parecidas.

```python
import numpy as np

por_segundo = 8000
t = np.arange(4000) / por_segundo
senal = np.sin(2 * np.pi * 440 * t) + 0.5 * np.sin(2 * np.pi * 660 * t)

fuerza = abs(np.fft.rfft(senal))
hercios = np.fft.rfftfreq(len(senal), 1 / por_segundo)
mas_fuertes = np.argsort(fuerza)[-2:]
print(hercios[mas_fuertes])
```

```salida
[660. 440.]
```

## Cada cuánto se repite algo

No hace falta que sea un sonido. Aquí son las ventas de ocho semanas enteras. Se quita la media, para que no tape lo demás, y se mira qué onda es la mayor. Las medidas divididas entre sus vueltas dicen cada cuánto se repite. Con dos días buenos por semana puede salir 3,5.

```python
import numpy as np

ventas = np.array([20, 22, 21, 25, 40, 60, 35] * 8)
fuerza = abs(np.fft.rfft(ventas - ventas.mean()))
vueltas = int(fuerza.argmax())
print(f"cada {len(ventas) / vueltas:.0f} días")
```

```salida
cada 7 días
```

## Quitar una onda que molesta

Se pone a cero y se vuelve atrás con `irfft`. Aquí hay un zumbido que da 50 vueltas.

```python
import numpy as np

t = np.arange(400) / 400
limpia = np.sin(2 * np.pi * 3 * t)
con_zumbido = limpia + 0.8 * np.sin(2 * np.pi * 50 * t)

notas = np.fft.rfft(con_zumbido)
notas[50] = 0
arreglada = np.fft.irfft(notas)
print(abs(con_zumbido - limpia).max().round(3), abs(arreglada - limpia).max().round(3))
```

```salida
0.8 0.0
```

## Encontrar los picos

`find_peaks` da en qué medidas hay un pico. `height` dice desde qué altura cuentan, y `distance`, cuántas medidas tiene que haber entre dos. Sin decirle nada, cuenta también los temblores.

```python
from scipy.signal import find_peaks

pulso = [0, 1, 9, 2, 0, 1, 0, 2, 8, 1, 0, 1, 0, 1, 9, 1]
print(find_peaks(pulso)[0])
print(find_peaks(pulso, height=5)[0])
```

```salida
[ 2  5  8 11 14]
[ 2  8 14]
```

## Suavizar una línea con temblores

Cada punto se cambia por la media de él y sus vecinos. Con más vecinos queda más suave, y los picos de verdad también se aplastan.

```python
import numpy as np

medidas = [5, 7, 4, 8, 6, 9, 7, 10, 8]
np.convolve(medidas, np.ones(3) / 3, mode="valid").round(2)
```

```salida
array([5.33, 6.33, 6.  , 7.67, 7.33, 8.67, 8.33])
```
