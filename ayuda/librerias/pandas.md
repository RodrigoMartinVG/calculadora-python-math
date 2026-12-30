# pandas

resumen: Tablas de datos: leer archivos CSV, filtrar y agrupar.
pesa: 8 MB
documentacion: https://pandas.pydata.org/docs/

Tablas de datos: leer archivos CSV, filtrar y agrupar.

## Para empezar

```python
import pandas as pd

tabla = pd.DataFrame({"n": range(1, 9)})
tabla["primo"] = tabla["n"].map(es_primo)
tabla.groupby("primo")["n"].sum()
```

```salida
primo
False    19
True     17
Name: n, dtype: int64
```
