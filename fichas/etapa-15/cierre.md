# La isla
respuesta: 20

## Enunciado

En una isla hay 80 conejos, y cada vez son más. Se van a soltar zorros para que no se coman toda la hierba. Pero si se sueltan pocos, no sirve. Y si se sueltan muchos, acaban con casi todos los conejos, se mueren de hambre, y entonces los conejos vuelven a crecer sin que nadie los pare.

**¿Cuántos zorros hay que soltar para que, en los próximos 40 meses, el momento con más conejos sea lo más bajo posible?**

Esto es lo que se sabe de un mes cualquiera, si no cambiara nada mientras tanto:

- Por cada conejo nacen 0,6.
- Cada zorro se come 0,03 por cada conejo que haya: con 100 conejos, se come 3.
- De cada 10 zorros, se mueren 5.
- Por cada zorro y cada conejo, nacen 0,01 zorros: con 100 conejos, cada zorro tiene una cría.

```inicio
conejos = 80
meses = 40
```

## Escalón

### Un mes cualquiera

Antes de buscar nada, hay que saber cómo cambia la isla. Escribe `cambio`, que recibe el momento y el estado, `[conejos, zorros]`, y devuelve **a qué ritmo cambia cada uno**. Rellena los dos huecos, escritos `___`.

```problema
casos: [round(x, 6) for x in cambio(0, [100, 0])] = [60.0, 0.0]; [round(x, 6) for x in cambio(0, [0, 10])] = [0.0, -5.0]; [round(x, 6) for x in cambio(0, [100, 10])] = [30.0, 5.0]; [round(x, 6) for x in cambio(0, [50, 20])] = [0.0, 0.0]; [round(x, 6) for x in cambio(0, [80, 20])] = [0.0, 6.0]
pista: El primero es lo que se comen entre todos los zorros: 0,03 por cada conejo **y** por cada zorro.
pista: El segundo son los zorros que nacen: 0,01 por cada zorro y cada conejo.
```

```empieza
def cambio(t, estado):
    conejos, zorros = estado
    return [0.6 * conejos - ___, ___ - 0.5 * zorros]
```

```resuelto
def cambio(t, estado):
    conejos, zorros = estado
    return [0.6 * conejos - 0.03 * conejos * zorros, 0.01 * conejos * zorros - 0.5 * zorros]
```

Mira el cuarto caso: con 50 conejos y 20 zorros no cambia nada. Nacen tantos como mueren, y la isla se queda así para siempre. Pero la tuya empieza con 80.

## Pista

Para un número de zorros, una simulación te dice todo lo que pasa en 40 meses, y de ahí sacas el momento con más conejos. ¿Y para saber qué número de zorros es el mejor? No hay que pensar mucho: son enteros, y no hay tantos. **Pruébalos todos.**

Cuidado con los pasos. `simular` se equivoca siempre hacia el mismo lado, como viste con el columpio: cada vuelta sale un poco más grande que la anterior. Con cien pasos por mes, o más, aquí no cambia la respuesta.

## Solución

```solucion
conejos = 80
meses = 40


def cambio(t, estado):
    conejos, zorros = estado
    return [0.6 * conejos - 0.03 * conejos * zorros, 0.01 * conejos * zorros - 0.5 * zorros]


def mas_conejos(zorros):
    camino = simular(cambio, [conejos, zorros], 0, meses, 4000)
    return max(estado[0] for estado in camino)


respuesta = min(range(1, 101), key=mas_conejos)
```

## Después

Con **20** zorros, los conejos no pasan de unos 80. Con 5, llegan casi al doble. Y lo raro: con 40 también se disparan, hasta casi 120. Los zorros arrasan, se quedan sin comida, se mueren casi todos, y los pocos conejos que quedaban se encuentran con una isla entera para ellos.

¿Por qué 20? Mira la primera línea de la regla: nacen 0,6 por conejo, y cada zorro quita 0,03. Con 20 zorros, lo que nace y lo que se comen es lo mismo, así que los conejos ya no suben. Con menos, seguirían subiendo. Con más, bajan demasiado, y luego rebotan. La simulación lo encuentra sin saber nada de esto, y mirándola se entiende.

Estas dos líneas tienen historia. En 1926, el biólogo Umberto D'Ancona miró los datos de los mercados de pescado del Adriático y vio algo raro: durante la guerra, cuando casi no se pescó, había más tiburones y menos de los peces que se comen. ¿Por qué pescar menos favorecía a los tiburones? Se lo preguntó a su futuro suegro, el matemático Vito Volterra, que escribió estas mismas ecuaciones. Pescar quita peces de los dos tipos. Pero a los pequeños les compensa: pierden a unos cuantos y se libran de sus enemigos. Por eso echar veneno contra una plaga a veces la empeora: también mata a quien se la comía.

En esta etapa se preguntaba cómo se predice el futuro de algo conociendo solo cómo cambia. **Dando pasos pequeños**: se mira cómo cambia ahora, se avanza un poco y se vuelve a mirar. Da igual que sea un número, como el café, o una lista de ellos, como esta isla. Cuánto te equivocas depende del tamaño del paso y de cuántas veces mires en cada uno. Pero hay cosas que no se dejan. Si dos comienzos casi iguales acaban en sitios distintos, no hay paso que lo arregle: lo que falta no es calcular mejor, sino saber con más cifras cómo empezó. Por eso se sabe cuándo será cada eclipse de este siglo, y no si lloverá dentro de veinte días.
