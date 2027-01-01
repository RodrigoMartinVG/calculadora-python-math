# random

resumen: Números al azar, elegir, barajar y repetir un experimento.
pesa: viene con Python
documentacion: https://docs.python.org/es/3/library/random.html

Da números que parecen salir al azar. En realidad salen de una cuenta muy larga que empieza en un número, la semilla. Por eso se puede pedir que salgan otra vez los mismos.

## Cuándo usarla

- **Sí**, para juegos, sorteos, simulaciones y para probar un programa con datos inventados.
- **Con millones de números**, mejor el azar de [numpy](libreria/numpy), que los da de golpe.
- **Para contraseñas**, no: con unos cuantos resultados se adivinan los siguientes. Para eso está `secrets`.

## Para empezar

```python
import random

random.seed(1)
[random.randint(1, 6) for tirada in range(10)]
```

```salida
[2, 5, 1, 3, 1, 4, 4, 4, 6, 4]
```

## Lo principal

### random.randint(a, b)

Un entero entre a y b. Entran los dos, al revés que en `range`.

```python
import random

random.seed(1)
[random.randint(0, 1) for moneda in range(12)]
```

```salida
[0, 0, 1, 0, 1, 1, 1, 1, 0, 0, 1, 0]
```

### random.random()

Un número con decimales desde 0 hasta casi 1. Sirve para que algo pase con cierta probabilidad.

```python
import random

random.seed(1)
llueve = [random.random() < 0.3 for dia in range(1000)]
sum(llueve)
```

```salida
280
```

### random.choice(lista)

Uno cualquiera de la lista.

```python
import random

random.seed(3)
random.choice(["piedra", "papel", "tijera"])
```

```salida
'piedra'
```

### random.sample(lista, k)

k distintos, sin repetir ninguno. Como sacar bolas de una bolsa sin devolverlas.

```python
import random

random.seed(1)
random.sample(range(1, 50), 6)
```

```salida
[9, 37, 5, 17, 8, 32]
```

### random.choices(lista, weights, k)

k que se pueden repetir. `weights` dice cuántas veces más sale uno que otro.

```python
import random

random.seed(1)
random.choices(["gana", "pierde"], weights=[1, 3], k=8)
```

```salida
['gana', 'pierde', 'pierde', 'pierde', 'pierde', 'pierde', 'pierde', 'pierde']
```

### random.shuffle(lista)

Desordena la lista en su sitio. No devuelve nada.

```python
import random

random.seed(1)
cartas = [1, 2, 3, 4, 5]
random.shuffle(cartas)
cartas
```

```salida
[3, 4, 5, 1, 2]
```

### random.seed(n)

Elige por dónde empieza. Con la misma semilla sale siempre lo mismo, y así otra persona puede repetir tu prueba.

```python
import random

random.seed(7)
antes = random.random()
random.seed(7)
antes == random.random()
```

```salida
True
```

## Tareas completas

### Cuántas veces suman 7 dos dados

De las 36 parejas, seis suman 7: una de cada seis. Al repetirlo muchas veces, el resultado se acerca.

```python
import random

random.seed(1)
veces = 60000
sietes = 0
for tirada in range(veces):
    if random.randint(1, 6) + random.randint(1, 6) == 7:
        sietes = sietes + 1
print(sietes / veces, 1 / 6)
```

```salida
0.16748333333333335 0.16666666666666666
```

### Calcular π tirando puntos

Se tiran puntos en un cuadrado. La parte que cae dentro del cuarto de círculo es π/4.

```python
import random

random.seed(1)
total = 100000
dentro = 0
for punto in range(total):
    x, y = random.random(), random.random()
    if x * x + y * y < 1:
        dentro = dentro + 1
print(4 * dentro / total)
```

```salida
3.13784
```

### Probar una función con datos inventados

Se compara con otra de la que te fías. Si alguna vez no coinciden, `assert` dice con qué lista.

```python
import random

random.seed(1)
for prueba in range(200):
    lista = [random.randint(-9, 9) for k in range(random.randint(0, 8))]
    assert insercion(lista) == sorted(lista), lista
print("200 listas bien ordenadas")
```

```salida
200 listas bien ordenadas
```

## Dónde se tropieza

### shuffle no devuelve la lista

Cambia la que le das. Guardar lo que devuelve es quedarse sin nada.

```python
import random

cartas = [1, 2, 3]
mezcladas = random.shuffle(cartas)
print(mezcladas)
```

```salida
None
```

### Poner la semilla dentro del bucle

Cada vuelta empieza desde el mismo sitio y sale siempre lo mismo. Va una sola vez, al principio.

```python
import random

salen = []
for tirada in range(5):
    random.seed(1)
    salen.append(random.randint(1, 6))
salen
```

```salida
[2, 2, 2, 2, 2]
```

## Por dentro

Para barajar recorre la lista desde el final y cambia cada carta por una de las que quedan. Se llama Fisher-Yates, y todas las ordenaciones salen con la misma probabilidad. Es tu [barajar](algoritmo/barajar): con la misma semilla, sale el mismo orden.

```python
import random

cartas = ["as", "dos", "tres", "sota"]
bien = barajar(cartas, 1)
random.Random(1).shuffle(cartas)
print(bien, cartas)
```

```salida
['sota', 'as', 'tres', 'dos'] ['sota', 'as', 'tres', 'dos']
```

## Además

`random.uniform(a, b)`, `random.randrange(a, b, paso)`, `random.gauss(media, desviacion)`, `random.expovariate(ritmo)`, `random.binomialvariate(n, p)`, `random.getrandbits(k)`.
