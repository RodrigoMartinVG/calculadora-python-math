# scipy

resumen: Ecuaciones sin fórmula, integrales y estadística.
pesa: 17 MB
documentacion: https://docs.scipy.org/doc/scipy/

Métodos para calcular lo que no tiene una fórmula cómoda: dónde vale cero una función, el área que deja debajo o la curva que mejor pasa por unos puntos. Da números muy cercanos al resultado, no el resultado exacto.

## Cuándo usarla

- **Sí**, para ecuaciones, áreas, mínimos, ajustar curvas y estadística.
- **Para el resultado exacto**, con raíces y fracciones, mejor [sympy](libreria/sympy).
- **Para cuentas con matrices**, casi siempre basta con [numpy](libreria/numpy), que pesa menos.

## Para empezar

```python
from scipy import integrate, optimize

raiz_de_2 = optimize.bisect(lambda x: x * x - 2, 0, 2)
area, error = integrate.quad(lambda x: x * x, 0, 3)
round(raiz_de_2, 6), round(area, 6)
```

```salida
(1.414214, 9.0)
```

## Lo principal

### optimize.brentq(f, a, b)

Dónde vale cero una función, entre dos puntos en los que cambia de signo.

```python
from math import cos

from scipy import optimize

x = optimize.brentq(lambda x: cos(x) - x, 0, 1)
print(round(x, 6), round(cos(x), 6))
```

```salida
0.739085 0.739085
```

### optimize.minimize_scalar(f)

Dónde es más pequeña una función de una variable, y cuánto vale ahí.

```python
from scipy import optimize

r = optimize.minimize_scalar(lambda x: (x - 3) ** 2 + 1)
print(f"En x = {r.x:.4f} vale {r.fun:.4f}")
```

```salida
En x = 3.0000 vale 1.0000
```

### integrate.quad(f, a, b)

El área debajo de una curva. Da dos números: el área y cuánto puede fallar.

```python
from math import pi, sin

from scipy import integrate

area, error = integrate.quad(sin, 0, pi)
round(area, 6), error < 1e-9
```

```salida
(2.0, True)
```

### optimize.curve_fit(f, x, y)

Los números que hacen que una fórmula pase lo más cerca posible de unos puntos.

```python
import numpy as np
from scipy import optimize


def recta(x, a, b):
    return a * x + b


x = np.array([0, 1, 2, 3])
y = np.array([1.1, 2.9, 5.2, 6.8])
(a, b), _ = optimize.curve_fit(recta, x, y)
print(f"y = {a:.2f} x + {b:.2f}")
```

```salida
y = 1.94 x + 1.09
```

### stats.linregress(x, y)

La recta que mejor pasa por unos puntos, y lo bien que lo hace: `rvalue` cerca de 1 es muy bien.

```python
from scipy import stats

r = stats.linregress([1, 2, 3, 4], [2.1, 3.9, 6.2, 7.8])
print(f"y = {r.slope:.2f} x + {r.intercept:.2f}, con rvalue {r.rvalue:.3f}")
```

```salida
y = 1.94 x + 0.15, con rvalue 0.998
```

### stats.norm(media, desviación)

La campana. `cdf` dice qué parte queda por debajo de un valor, y `ppf`, al revés.

```python
from scipy import stats

alturas = stats.norm(175, 7)
print(f"Por debajo de 185: {alturas.cdf(185):.1%}")
print(f"La mitad no llega a {alturas.ppf(0.5):.0f}")
```

```salida
Por debajo de 185: 92.3%
La mitad no llega a 175
```

### interpolate.CubicSpline(x, y)

Una curva suave que pasa por todos los puntos, para saber qué hay entre ellos.

```python
from scipy import interpolate

temperatura = interpolate.CubicSpline([8, 12, 16, 20], [11, 19, 23, 16])
print("A las 14:", round(float(temperatura(14)), 1), "grados")
```

```salida
A las 14: 21.9 grados
```

## Tareas completas

### La caja con más capacidad

De un cartón de 30 por 20 se cortan cuatro esquinas y se dobla. ¿De qué tamaño?

```python
from scipy import optimize


def capacidad(corte):
    return corte * (30 - 2 * corte) * (20 - 2 * corte)


r = optimize.minimize_scalar(lambda corte: -capacidad(corte), bounds=(0, 10))
print(f"Esquinas de {r.x:.2f} cm: caben {capacidad(r.x):.0f} cm³")
```

```salida
Esquinas de 3.92 cm: caben 1056 cm³
```

### Cuánto dura un café caliente

Cada minuto pierde una parte de lo que le saca al aire. `solve_ivp` sigue el cambio paso a paso.

```python
from scipy import integrate

aire = 20
cafe = integrate.solve_ivp(lambda t, T: -0.05 * (T - aire), (0, 60), [80], t_eval=[0, 15, 30, 60])
for minuto, grados in zip(cafe.t, cafe.y[0]):
    print(f"{minuto:3.0f} min: {grados:.0f} grados")
```

```salida
  0 min: 80 grados
 15 min: 48 grados
 30 min: 33 grados
 60 min: 23 grados
```

### Si una moneda está trucada

Con 100 tiradas salieron 61 caras. Se calcula cada cuánto pasaría algo así, o más raro, con una moneda normal.

```python
from scipy import stats

r = stats.binomtest(61, 100, 0.5)
print(f"{r.pvalue:.1%} de las veces")
```

```salida
3.5% de las veces
```

## Dónde se tropieza

### Sin cambio de signo no busca

`brentq` necesita un punto por debajo de cero y otro por encima.

```python
from scipy import optimize

try:
    optimize.brentq(lambda x: x * x + 1, -1, 1)
except ValueError as error:
    print(error)
```

```salida
f(a) and f(b) must have different signs
```

### Solo encuentra una

Una ecuación con varias soluciones da la que haya en el trozo que se le dice. Hay que buscar en cada trozo.

```python
from scipy import optimize


def f(x):
    return x**2 - 4


round(optimize.brentq(f, 0, 5), 6), round(optimize.brentq(f, -5, 0), 6)
```

```salida
(2.0, -2.0)
```

### Confundir el valor con el error

`quad` da dos números. Si se guarda en un solo nombre, queda una pareja.

```python
from scipy import integrate

r = integrate.quad(lambda x: x, 0, 2)
type(r).__name__, r[0]
```

```salida
('tuple', 2.0)
```

## Por dentro

`optimize.bisect` parte el intervalo por la mitad y se queda con el trozo donde cambia de signo. Es la idea de tu [buscar_ordenada](algoritmo/buscar_ordenada), con números que no están en una lista.

```python
from scipy import optimize

a, b = 0, 2
while b - a > 1e-9:
    medio = (a + b) / 2
    if medio * medio < 2:
        a = medio
    else:
        b = medio
print(round(a, 6), round(optimize.bisect(lambda x: x * x - 2, 0, 2), 6))
```

```salida
1.414214 1.414214
```

## Además

`optimize.minimize()`, `optimize.linprog()`, `optimize.root()`, `linalg.solve()`, `linalg.lu()`, `stats.ttest_ind()`, `stats.describe()`, `spatial.distance`, `fft.fft()`, `signal`, `constants`.
