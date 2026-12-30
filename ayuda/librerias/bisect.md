# bisect

resumen: Búsqueda binaria en una lista ordenada, y dónde poner algo nuevo.
pesa: viene con Python
documentacion: https://docs.python.org/es/3/library/bisect.html

Búsqueda binaria en una lista ordenada. Dice dónde va un valor, aunque no esté.

## Para empezar

```python
import bisect

lista = [10, 20, 30, 40]
buscar_ordenada(lista, 30), bisect.bisect_left(lista, 30), bisect.bisect_left(lista, 35)
```

```salida
(2, 2, 3)
```
