# pandas

resumen: Tablas de datos: leer archivos CSV, filtrar y agrupar.
pesa: 8 MB
documentacion: https://pandas.pydata.org/docs/

Una tabla con columnas que tienen nombre, como una hoja de cálculo que se maneja con código. Las cuentas se hacen con columnas enteras, sin escribir el bucle.

## Cuándo usarla

- **Sí**, con archivos `.csv`, con varias columnas o para agrupar y resumir.
- **Para una lista de números**, basta con [statistics](libreria/statistics) o [numpy](libreria/numpy).
- **Para leer un archivo pequeño una vez**, basta con el módulo `csv`, que viene con Python.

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

## Lo principal

### pd.DataFrame(datos)

Una tabla desde un diccionario de columnas, o desde una lista de diccionarios.

```python
import pandas as pd

pd.DataFrame({"fruta": ["pera", "uva"], "kilos": [3, 5]})
```

```salida
  fruta  kilos
0  pera      3
1   uva      5
```

### pd.read_csv("archivo.csv")

Lee un archivo entero, y reconoce qué columnas son números. Si viene de Excel en español, `sep=";"` y `decimal=","`.

```archivo ventas.csv
día;kilos;precio
lunes;3;1,50
martes;5;1,20
```

```python
import pandas as pd

ventas = pd.read_csv("ventas.csv", sep=";", decimal=",")
print(ventas)
print("Suma:", ventas["precio"].sum())
```

```salida
      día  kilos  precio
0   lunes      3     1.5
1  martes      5     1.2
Suma: 2.7
```

### tabla["columna"]

Una columna. Las cuentas se hacen con toda a la vez.

```python
import pandas as pd

tabla = pd.DataFrame({"kilos": [3, 5], "precio": [1.5, 1.2]})
tabla["total"] = tabla["kilos"] * tabla["precio"]
tabla
```

```salida
   kilos  precio  total
0      3     1.5    4.5
1      5     1.2    6.0
```

### tabla[condición]

Las filas que cumplen algo. Dos condiciones se unen con `&`, cada una entre paréntesis.

```python
import pandas as pd

tabla = pd.DataFrame({"fruta": ["pera", "uva", "kiwi"], "kilos": [3, 5, 1]})
tabla[(tabla["kilos"] > 2) & (tabla["fruta"] != "uva")]
```

```salida
  fruta  kilos
0  pera      3
```

### tabla.loc[fila, columna]

Una casilla, o un trozo, por sus nombres.

```python
import pandas as pd

tabla = pd.DataFrame({"kilos": [3, 5]}, index=["pera", "uva"])
print(tabla.loc["uva", "kilos"])
```

```salida
5
```

### tabla.sort_values("columna")

Ordena por una columna. Con `ascending=False`, de mayor a menor.

```python
import pandas as pd

tabla = pd.DataFrame({"fruta": ["pera", "uva", "kiwi"], "kilos": [3, 5, 1]})
tabla.sort_values("kilos", ascending=False)
```

```salida
  fruta  kilos
1   uva      5
0  pera      3
2  kiwi      1
```

### tabla.groupby("columna")

Junta las filas que tienen lo mismo en una columna, para sumar o hacer la media de cada grupo.

```python
import pandas as pd

ventas = pd.DataFrame({"fruta": ["pera", "uva", "pera"], "kilos": [3, 5, 4]})
ventas.groupby("fruta")["kilos"].agg(["sum", "mean"])
```

```salida
       sum  mean
fruta           
pera     7   3.5
uva      5   5.0
```

### tabla.describe()

Un resumen de cada columna de números: cuántos hay, la media, el menor, el mayor y los cuartos.

```python
import pandas as pd

pd.DataFrame({"kilos": [1, 2, 3, 4, 5]}).describe()
```

```salida
          kilos
count  5.000000
mean   3.000000
std    1.581139
min    1.000000
25%    2.000000
50%    3.000000
75%    4.000000
max    5.000000
```

## Tareas completas

### Cuánto se vendió cada mes

Con las fechas leídas como fechas, se puede pedir el mes.

```archivo caja.csv
fecha,importe
2026-01-05,40
2026-01-20,60
2026-02-03,30
2026-02-14,90
```

```python
import pandas as pd

caja = pd.read_csv("caja.csv", parse_dates=["fecha"])
caja.groupby(caja["fecha"].dt.month)["importe"].sum()
```

```salida
fecha
1    100
2    120
Name: importe, dtype: int64
```

### Unir dos tablas

Como buscar en otra hoja: a cada venta se le pone el precio de su fruta.

```python
import pandas as pd

ventas = pd.DataFrame({"fruta": ["pera", "uva", "pera"], "kilos": [3, 5, 4]})
precios = pd.DataFrame({"fruta": ["pera", "uva"], "precio": [1.5, 2]})
todo = ventas.merge(precios, on="fruta")
todo["total"] = todo["kilos"] * todo["precio"]
print(todo)
print("Total:", todo["total"].sum())
```

```salida
  fruta  kilos  precio  total
0  pera      3     1.5    4.5
1   uva      5     2.0   10.0
2  pera      4     1.5    6.0
Total: 20.5
```

### Dibujar una columna

```python
import matplotlib.pyplot as plt
import pandas as pd

lluvia = pd.DataFrame({"mes": ["ene", "feb", "mar", "abr"], "litros": [60, 45, 38, 52]})
lluvia.plot.bar(x="mes", y="litros", legend=False, rot=0)
plt.ylabel("litros")
plt.show()
```

![Barras con la lluvia de cuatro meses: 60 litros en enero, 45 en febrero, 38 en marzo y 52 en abril](libreria-pandas-barras.png)

## Dónde se tropieza

### Casillas vacías

Llegan como `NaN`, y la columna pasa a tener decimales. Las sumas y las medias se las saltan.

```archivo notas.csv
nombre,nota
Ana,8
Luis,
Eva,6
```

```python
import pandas as pd

notas = pd.read_csv("notas.csv")
print(notas["nota"].tolist(), notas["nota"].mean())
print(notas.dropna())
```

```salida
[8.0, nan, 6.0] 7.0
  nombre  nota
0    Ana   8.0
2    Eva   6.0
```

### Escribir and en vez de &

`and` pregunta por la columna entera, y eso no es ni verdad ni mentira.

```python
import pandas as pd

n = pd.Series([1, 5, 9])
try:
    n[(n > 2) and (n < 8)]
except ValueError as error:
    print(str(error)[:41])
n[(n > 2) & (n < 8)].tolist()
```

```salida
The truth value of a Series is ambiguous.
[5]
```

### Cambiar un trozo filtrado

Lo que se filtra es una copia: cambiarla no toca la tabla. Se hace de una vez, con `loc`.

```python
import pandas as pd

tabla = pd.DataFrame({"fruta": ["pera", "uva"], "kilos": [3, 5]})
tabla.loc[tabla["fruta"] == "uva", "kilos"] = 0
tabla["kilos"].tolist()
```

```salida
[3, 0]
```

## Por dentro

`groupby` reparte las filas en grupos y suma cada uno. A mano es un diccionario que va juntando.

```python
import pandas as pd

ventas = [("pera", 3), ("uva", 5), ("pera", 4)]
suma = {}
for fruta, kilos in ventas:
    suma[fruta] = suma.get(fruta, 0) + kilos
tabla = pd.DataFrame(ventas, columns=["fruta", "kilos"])
suma, tabla.groupby("fruta")["kilos"].sum().to_dict()
```

```salida
({'pera': 7, 'uva': 5}, {'pera': 7, 'uva': 5})
```

## Además

`tabla.head()`, `tabla.drop()`, `tabla.rename()`, `tabla.fillna()`, `tabla.pivot_table()`, `tabla.to_csv()`, `tabla["c"].value_counts()`, `tabla["c"].str`, `pd.concat()`, `pd.cut()`.
