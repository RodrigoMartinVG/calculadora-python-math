# Funciones que se llaman a sí mismas

parte: Programas que crecen
pregunta: ¿Y si dentro de una caja hay más cajas?
programa: cuenta lo que hay en cajas dentro de cajas
podras: resolver un problema apoyándote en otro más pequeño, y recorrer cosas que llevan dentro otras iguales

```python
def cuenta(caja):
    total = 0
    for cosa in caja:
        if isinstance(cosa, list):
            total += cuenta(cosa)
        else:
            total += 1
    return total


print(cuenta(["a", ["b", "c"], ["d", ["e"]]]))
```

```salida
5
```

## Llamarse a sí misma

id: llamarse
idea: Una función puede llamarse a sí misma: hace un poco, y deja el resto a otra llamada con algo más pequeño.
mas: python#escribir-una-funcion-recursiva

`cuenta_atras(3)` escribe el 3 y pide que cuenten desde el 2. Esa llamada hace lo mismo con el 1, y así hasta el 0. Cada una tiene su propia `n`.

Hacen falta dos cosas: un caso tan pequeño que se contesta sin llamar a nadie, y que cada llamada se acerque a él. A esto se le llama recursión.

```python
def cuenta_atras(n):
    if n == 0:
        print("ya")
    else:
        print(n)
        cuenta_atras(n - 1)


cuenta_atras(3)
```

```salida
3
2
1
ya
```

```cambia
pide: Haz que empiece en 6 y baje de dos en dos.
da: 6 | 4 | 2 | ya
con: def
pista: Cambian dos números: cuánto se resta en la llamada de dentro, y desde dónde se empieza, en la última línea.
bien: Desde el 5 no acabaría: del 1 pasa al -1. Con `if n <= 0:`, sí.
```

```solucion
def cuenta_atras(n):
    if n == 0:
        print("ya")
    else:
        print(n)
        cuenta_atras(n - 2)


cuenta_atras(6)
```

### 2

```ordena
pide: `suma(4)` es 4 + 3 + 2 + 1. Ordena las líneas para que salga 10. Una sobra.
da: 10
pista: Primero, el caso que se contesta solo: la suma hasta el 0 es 0. Después, lo demás.
bien: La que sobra se llama con el mismo número. No se acerca al 0, y no acabaría nunca.
```

```lineas
        return 0
    return n + suma(n)
print(suma(4))
    return n + suma(n - 1)
def suma(n):
    if n == 0:
```

```solucion
def suma(n):
    if n == 0:
        return 0
    return n + suma(n - 1)


print(suma(4))
```

### 3

```python
# Escribe aquí tu función


print(potencia(2, 3))
```

```salida
NameError: name 'potencia' is not defined
```

```escribe
pide: Escribe `potencia(b, n)`, que multiplique `b` por sí mismo `n` veces. Sin `**` y sin bucles: que se llame a sí misma.
pista: Con `n` igual a 0 da 1. Si no, es `b` por la potencia con un paso menos.
bien: Con un bucle sale igual de bien. La recursión gana cuando dentro de una cosa hay otras iguales, y a eso va este bloque.
```

```casos
potencia(2, 3) => 8
potencia(5, 0) => 1
potencia(3, 4) => 81
```

```solucion
def potencia(b, n):
    if n == 0:
        return 1
    return b * potencia(b, n - 1)


print(potencia(2, 3))
```

## Ir y volver

id: ir-y-volver
idea: Cada llamada espera a que acabe la de dentro, y después sigue por donde iba.
mas: ficha/torres-de-hanoi

Al llamar a otra, la función no se acaba. Se queda esperando en esa línea, con su `n` guardada.

Por eso, lo que va antes de la llamada se hace a la ida, y lo que va detrás, a la vuelta. Pulsa «Ver paso a paso» si no lo ves claro: ahí salen todas las que están esperando.

```python
def baja(n):
    if n > 0:
        print("entra", n)
        baja(n - 1)
        print("sale", n)


baja(2)
```

```salida
entra 2
entra 1
sale 1
sale 2
```

```adivina
pide: Sin ejecutarlo: ¿cuál es la última línea que sale?
opciones: sale 2 | sale 1 | entra 1
bien: La primera en entrar es la última en salir, como en un montón de platos.
```

### 2

```python
def cuenta(n):
    if n > 0:
        print(n)
        cuenta(n - 1)


cuenta(3)
```

```salida
3
2
1
```

```cambia
pide: Haz que cuente hacia arriba, 1, 2 y 3, cambiando solo dos líneas de sitio.
da: 1 | 2 | 3
con: cuenta(n - 1)
pista: El `print` tiene que hacerse a la vuelta, cuando los más pequeños ya han salido.
bien: Las mismas líneas, en otro orden, hacen lo contrario. El 3 espera a que salgan el 1 y el 2.
```

```solucion
def cuenta(n):
    if n > 0:
        cuenta(n - 1)
        print(n)


cuenta(3)
```

### 3

```python
# Escribe aquí tu función


print(al_reves("roma"))
```

```salida
NameError: name 'al_reves' is not defined
```

```escribe
pide: Escribe `al_reves(t)`, que dé la vuelta a un texto sin `[::-1]` y sin bucles.
pista: Es el revés de `t[1:]`, con la primera letra detrás. Y el revés de un texto vacío es él mismo.
bien: Ninguna llamada da la vuelta a nada: solo cambia una letra de sitio. El trabajo lo hacen entre todas.
```

```casos
al_reves("roma") => amor
al_reves("a") => a
al_reves("python") => nohtyp
```

```solucion
def al_reves(t):
    if t == "":
        return ""
    return al_reves(t[1:]) + t[0]


print(al_reves("roma"))
```

## La que no para nunca

id: no-para
idea: Sin un caso que se conteste solo, una función se llama a sí misma sin fin.
mas: python#escribir-una-funcion-recursiva

Después del 1 pide la suma del 0, y luego la del -1, la del -2… Python no lo deja seguir para siempre. Cuando hay unas mil esperando se para con un `RecursionError`.

Ese error quiere decir casi siempre una de dos cosas: falta el caso más pequeño, o la llamada no se acerca a él.

```python
def suma(n):
    return n + suma(n - 1)


print(suma(4))
```

```salida
RecursionError: maximum recursion depth exceeded
```

```cambia
pide: Arréglalo: la suma del 1 al 4 es 10.
da: 10
con: def suma
sin: 10
pista: La suma hasta el 0 es 0. Dilo al principio de la función, antes de llamar a nadie.
bien: El límite de mil cuenta también para las que están bien: `suma(5000)` fallaría. Un bucle no tiene ese problema.
```

```solucion
def suma(n):
    if n == 0:
        return 0
    return n + suma(n - 1)


print(suma(4))
```

## Usar lo que devuelve

id: usar-lo-que-devuelve
idea: La respuesta del problema entero sale de la de uno un poco más pequeño.
mas: ficha/mergesort

La suma de una lista es el primero más la suma de los demás, y `v[1:]` son los demás. La suma de una lista vacía es 0. `not v` pregunta eso, si no queda nada.

El truco para escribirlas es fiarse. Das por hecho que `suma(v[1:])` ya funciona, y piensas solo en qué falta por hacer con lo que devuelve.

```python
def suma(v):
    if not v:
        return 0
    return v[0] + suma(v[1:])


print(suma([4, 7, 9]))
```

```salida
20
```

```cambia
pide: Haz que los multiplique en lugar de sumarlos. Son 252.
da: 252
con: def
sin: 252
pista: Cambia el signo. Y piensa cuánto tiene que dar la lista vacía: con un 0, todo daría 0.
bien: Otra vez el 1: es lo que no cambia nada al multiplicar. El caso más pequeño hay que pensarlo siempre.
```

```solucion
def producto(v):
    if not v:
        return 1
    return v[0] * producto(v[1:])


print(producto([4, 7, 9]))
```

### 2

```ordena
pide: El mayor de una lista es el primero o el mayor de los demás. Ordena las líneas para que salga 9. Una sobra.
da: 9
pista: Con un solo valor, el mayor es ese. Si hay más, primero se pide el mayor del resto y después se comparan.
bien: La que sobra se olvida del primero en todas las llamadas, y daría el último de la lista.
```

```lineas
    return max(v[0], resto)
    resto = mayor(v[1:])
print(mayor([4, 9, 2]))
        return v[0]
    return resto
def mayor(v):
    if len(v) == 1:
```

```solucion
def mayor(v):
    if len(v) == 1:
        return v[0]
    resto = mayor(v[1:])
    return max(v[0], resto)


print(mayor([4, 9, 2]))
```

### 3

```python
# Escribe aquí tu función


print(cifras(472))
```

```salida
NameError: name 'cifras' is not defined
```

```escribe
pide: Escribe `cifras(n)`, que devuelva la suma de las cifras de un número. Sin bucles.
pista: La última es `n % 10`, y las demás están en `n // 10`. Un número de una cifra se contesta solo.
bien: Es el programa de «Seguirlo vuelta a vuelta», sin el bucle. Lo que allí guardaba `suma`, aquí lo guardan las que esperan.
```

```casos
cifras(472) => 13
cifras(5) => 5
cifras(9999) => 36
```

```solucion
def cifras(n):
    if n < 10:
        return n
    return n % 10 + cifras(n // 10)


print(cifras(472))
```

## Dos llamadas

id: dos-llamadas
idea: Una función puede llamarse dos veces, y juntar las dos respuestas.
mas: ficha/fibonacci

¿De cuántas formas se sube una escalera, de uno en uno o de dos en dos? Piensa en el último paso: fue de uno o fue de dos. En el primer caso, antes había que subir un escalón menos. En el segundo, dos menos.

Las formas de llegar son las de un sitio más las del otro. Con 0 o con 1 escalón solo hay una.

```python
def formas(n):
    if n <= 1:
        return 1
    return formas(n - 1) + formas(n - 2)


print(formas(5))
```

```salida
8
```

```cambia
pide: Ahora también se puede subir de tres en tres. Con 5 escalones son 13 formas.
da: 13
con: def
sin: 13
pista: Una llamada más, con `n - 3`. Y con 2 escalones no se pueden subir 3: si `n < 0`, hay 0 formas.
bien: Cada llamada hace otras tres, y cada una de esas, otras tres. Con 40 escalones tardaría muchísimo. Cómo se arregla está en el bloque siguiente.
```

```solucion
def formas(n):
    if n < 0:
        return 0
    if n <= 1:
        return 1
    return formas(n - 1) + formas(n - 2) + formas(n - 3)


print(formas(5))
```

## Cajas dentro de cajas

id: cajas
idea: Si dentro de una cosa puede haber otras iguales, la función se llama a sí misma con cada una.
mas: ficha/recorrido-en-profundidad

Un bucle dentro de otro abre dos cajas, y tres bucles, tres. Aquí no se sabe cuántas hay. `isinstance(x, list)` pregunta si `x` es una lista. Si lo es, se la da a la misma función, que la abrirá igual.

Así son las carpetas de un ordenador, con carpetas dentro, y las fórmulas, con paréntesis dentro de paréntesis.

```python
def cuenta(caja):
    total = 0
    for x in caja:
        if isinstance(x, list):
            total += cuenta(x)
        else:
            total += 1
    return total


print(cuenta([10, [20, 30], [40, [50]]]))
```

```salida
5
```

```cambia
pide: Haz que sume los números en lugar de contarlos. Son 150.
da: 150
con: def
sin: 150
pista: Solo cambia lo que se suma cuando `x` no es una caja.
bien: Con más cajas dentro no habría que tocar nada. Prueba a poner unos corchetes de más.
```

```solucion
def suma(caja):
    total = 0
    for x in caja:
        if isinstance(x, list):
            total += suma(x)
        else:
            total += x
    return total


print(suma([10, [20, 30], [40, [50]]]))
```

## Desde cero: lo más hondo

id: mas-hondo
idea: Cuántas cajas hay que abrir para llegar a la última. Lo escribes tú.

Una caja sin otras dentro tiene una de hondo. Si lleva más, es una más que la más honda de las que tiene. Escribe `hondo(caja)`:

1. Empieza con un `mayor` que vale 0.
2. Recorre lo que hay dentro. Si algo es otra caja, pregúntale cuánto tiene de hondo.
3. Quédate con el número más grande.
4. Devuelve uno más, por la caja que tienes en la mano.

```python
# Escribe aquí tu función


print(hondo([1, [2, 3], [4, [5]]]))
```

```salida
NameError: name 'hondo' is not defined
```

```escribe
pide: Escribe la función en lugar de la primera línea.
pista: Dentro del `if isinstance(x, list):`, `mayor = max(mayor, hondo(x))`. Y al final, `return mayor + 1`.
bien: La misma función dice cuántas carpetas hay una dentro de otra, o cuántos paréntesis seguidos abre una fórmula.
```

```casos
hondo([1, [2, 3], [4, [5]]]) => 3
hondo([1, 2]) => 1
hondo([]) => 1
hondo([[[[]]]]) => 4
```

```solucion
def hondo(caja):
    mayor = 0
    for x in caja:
        if isinstance(x, list):
            mayor = max(mayor, hondo(x))
    return mayor + 1


print(hondo([1, [2, 3], [4, [5]]]))
```
