# scipy

resumen: Ecuaciones sin fórmula, integrales y estadística.
pesa: 17 MB
documentacion: https://docs.scipy.org/doc/scipy/

Ecuaciones sin fórmula, integrales y estadística.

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
