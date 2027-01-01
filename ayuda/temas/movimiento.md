# Cosas que cambian

resumen: Predecir cómo seguirá algo sabiendo cómo cambia ahora: un café, una epidemia, una pelota o una población.
algoritmos: euler, runge_kutta, simular, logistico, bifurcacion, se_escapa, mandelbrot
librerias: scipy, numpy, matplotlib

De muchas cosas no se sabe cómo estarán mañana, pero sí a qué ritmo cambian. Con eso basta: se avanza un poco, se vuelve a mirar y se sigue. Casi todo lo que hay aquí recibe una función que dice ese ritmo.

| Cambia | Usa |
|---|---|
| Una sola cosa | [runge_kutta](algoritmo/runge_kutta) |
| Varias a la vez, o algo que se mueve | [simular](algoritmo/simular), o `simular_fino` si hacen falta más cifras |
| Una vez al año, de golpe | Un bucle, como [logistico](algoritmo/logistico) |
| Lo que sea, y hacen falta muchas cifras o ir muy deprisa | `solve_ivp`, de `scipy` |

## Seguir algo que se enfría

`-0.1 * (y - 20)` es la décima parte de lo que le sobra, cada minuto. El último número es cómo está al final.

```python
def cafe(t, y):
    return -0.1 * (y - 20)


camino = runge_kutta(cafe, 90, 0, 20, 10)
round(camino[-1], 2)
```

```salida
29.47
```

## Dibujar cómo cambia

La lista lleva un número por paso, más el del comienzo. Para las horas, otra lista igual de larga.

```python
import matplotlib.pyplot as plt

horas = [2 * i for i in range(21)]
plt.plot(horas, runge_kutta(lambda t, y: -0.1 * (y - 20), 90, 0, 40, 20))
plt.axhline(20, color="gray")
plt.xlabel("minutos")
plt.ylabel("grados")
plt.show()
```

![Una curva que baja deprisa desde 90 y se va pegando a la línea de 20 grados](cafe.png)

## Saber cuándo llega a un valor

Se hace el camino con pasos cortos y se busca el primero que llega.

```python
camino = runge_kutta(lambda t, y: -0.1 * (y - 20), 90, 0, 60, 600)
for i, y in enumerate(camino):
    if y <= 50:
        print(f"A los {i / 10} minutos está a {y:.1f} grados")
        break
```

```salida
A los 8.5 minutos está a 49.9 grados
```

## Seguir algo que se mueve

Hacen falta dos números: dónde está y a qué velocidad va. Aquí, una pelota que se lanza hacia arriba a 20 metros por segundo. Cada paso es medio segundo.

```python
from algoritmos.variantes import simular_fino

camino = simular_fino(lambda t, estado: [estado[1], -9.8], [0, 20], 0, 4, 8)
for altura, velocidad in camino:
    print(f"{altura:6.2f} m   {velocidad:6.1f} m/s")
```

```salida
  0.00 m     20.0 m/s
  8.77 m     15.1 m/s
 15.10 m     10.2 m/s
 18.98 m      5.3 m/s
 20.40 m      0.4 m/s
 19.38 m     -4.5 m/s
 15.90 m     -9.4 m/s
  9.98 m    -14.3 m/s
  1.60 m    -19.2 m/s
```

## Seguir una epidemia

Sanos, enfermos y curados. Cada día, cada enfermo contagia a 0,4 personas si todos están sanos, y uno de cada diez se cura.

```python
import matplotlib.pyplot as plt

from algoritmos.variantes import simular_fino


def epidemia(dia, estado):
    sanos, enfermos, curados = estado
    contagios = 0.4 * enfermos * sanos / 1000
    return [-contagios, contagios - 0.1 * enfermos, 0.1 * enfermos]


camino = simular_fino(epidemia, [999, 1, 0], 0, 80, 800)
dias = [i / 10 for i in range(801)]
for gente, nombre in zip(zip(*camino), ["sanos", "enfermos", "curados"]):
    plt.plot(dias, gente, label=nombre)
plt.legend()
plt.show()
```

![Los sanos bajan de golpe, los enfermos suben hasta unos cuatrocientos y vuelven a bajar, y los curados suben](epidemia.png)

## Seguir una población, año a año

Los peces de un estanque, como parte de los que caben. Con 2,8 se calma. Con 3,2 va un año arriba y otro abajo.

```python
for r in [2.8, 3.2, 3.9]:
    print(r, [round(x, 2) for x in logistico(r, 0.2, 60)[-4:]])
```

```salida
2.8 [0.64, 0.64, 0.64, 0.64]
3.2 [0.51, 0.8, 0.51, 0.8]
3.9 [0.36, 0.9, 0.35, 0.88]
```

## Ver dónde empieza el caos

Para cada `r`, los valores entre los que acaba moviéndose.

```python
import matplotlib.pyplot as plt

for r, valores in bifurcacion(2.8, 4, 400):
    plt.plot([r] * len(valores), valores, ",", color="C0")
plt.xlabel("r")
plt.show()
```

![Una línea que se parte en dos, después en cuatro, y se deshace en una nube de puntos](bifurcacion.png)

## Dibujar el mapa de Mandelbrot

Cada casilla es en qué vuelta se escapa ese punto. Las que no se escapan son la mancha.

```python
import matplotlib.pyplot as plt

plt.imshow(mandelbrot(240, 200, 60), cmap="magma", extent=(-2, 0.6, -1.2, 1.2))
plt.show()
```

![Una mancha con forma de corazón tumbado, con círculos pegados y un borde de colores](mandelbrot.png)

## Lo mismo, con `scipy`

`solve_ivp` elige el tamaño de cada paso. Con `t_eval` se le dice en qué momentos se quiere saber cómo va.

```python
from scipy.integrate import solve_ivp

cafe = solve_ivp(lambda t, y: -0.1 * (y - 20), (0, 20), [90], t_eval=[0, 10, 20], rtol=1e-8)
cafe.y[0].round(3).tolist()
```

```salida
[90.0, 45.752, 29.473]
```
