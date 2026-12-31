# Problemas mezclados

Seis problemas de toda la etapa, sin decir de qué ficha sale cada uno. En casi todos hay un reloj, y no se ve a la primera: lo que hay que encontrar es cuántas horas tiene. Al resolver cada uno se dice de dónde venía.

### ¿Qué día caerá?

Hoy es jueves. ¿Qué día será dentro de 10¹⁰⁰ días? Escribe `dia_de_la_semana`, que recibe qué día es hoy, una base y un exponente, y dice qué día será cuando hayan pasado `base` elevado a `exp` días.

```problema
casos: dia_de_la_semana("jueves", 10, 100) = "lunes"; dia_de_la_semana("lunes", 2, 3) = "martes"; dia_de_la_semana("lunes", 7, 50) = "lunes"; dia_de_la_semana("domingo", 10, 1) = "miércoles"; dia_de_la_semana("lunes", 2, 10**18) = "miércoles"; dia_de_la_semana("sábado", 5, 0) = "domingo"
pista: Este código solo mira la base, como si pasaran `base` días. ¿Cuántas horas tiene aquí el reloj?
pista: Siete. Hace falta el resto de una potencia enorme al dividir entre 7, sin llegar a calcularla.
```

```empieza
def dia_de_la_semana(hoy, base, exp):
    dias = ["lunes", "martes", "miércoles", "jueves", "viernes", "sábado", "domingo"]
    pasan = base % 7
    return dias[(dias.index(hoy) + pasan) % 7]
```

```resuelto
def dia_de_la_semana(hoy, base, exp):
    dias = ["lunes", "martes", "miércoles", "jueves", "viernes", "sábado", "domingo"]
    pasan = potencia_modular(base, exp, 7)
    return dias[(dias.index(hoy) + pasan) % 7]
```

```python-nuevo
`.index()`: En qué lugar de la lista está algo. El primero es el 0.
```

**Venía de Potencia modular.** 10¹⁰⁰ días son muchísimos más de los que tiene el universo, y aun así caen en lunes. La semana es un reloj de siete horas, y todo lo que se repite cada tanto es un reloj de algo.

### Los tres cometas

Un cometa se ve cada 7 años, otro cada 11 y otro cada 13. La última vez que se vio cada uno fue en 2019, en 2021 y en 2024. Escribe `tres_cometas`, que recibe esos años y cada cuánto vuelven, y dice el **próximo** año en que se verán todos a la vez. Los tiempos no comparten divisores.

```problema
casos: tres_cometas([2019, 2021, 2024], [7, 11, 13]) = 2362; tres_cometas([2000, 2001, 2002], [3, 5, 7]) = 2051; tres_cometas([1986, 1997, 2020], [76, 33, 7]) = 15362; tres_cometas([2025, 2025, 2025], [2, 3, 5]) = 2055; tres_cometas([1, 2], [2, 3]) = 5
pista: Este código da un año que cumple las tres condiciones, pero puede haber pasado hace siglos. ¿Cada cuánto se repite la coincidencia?
pista: Cada 7 × 11 × 13 años. Desde el año que ya tienes, avanza de tanto en tanto hasta pasar el último en que se vio alguno.
```

```empieza
def tres_cometas(vistos, vuelven):
    return desde_restos(vistos, vuelven)
```

```resuelto
def tres_cometas(vistos, vuelven):
    cada = 1
    for tiempo in vuelven:
        cada *= tiempo
    año = desde_restos(vistos, vuelven)
    while año <= max(vistos):
        año += cada
    return año
```

**Venía de Teorema chino del resto.** Un año visto cada 7 es un resto al dividir entre 7. El teorema dice cuándo coinciden, y también que no vuelve a pasar hasta 1001 años después.

```datos
7 * 11 * 13 = 1001
```

### La cifra borrada

Hasta 2007, los libros llevaban un código de diez cifras. La primera se multiplica por 10, la segunda por 9, y así hasta la última, por 1. La suma de todo es siempre **un múltiplo de 11**. A un libro viejo se le ha borrado una cifra: `030?406152`. La última puede valer 10, y entonces se imprime una X. Escribe `cifra_borrada`, que dice cuánto valía la que falta. Las demás son siempre del 0 al 9.

```problema
casos: cifra_borrada("030?406152") = 6; cifra_borrada("013110?628") = 3; cifra_borrada("?131103628") = 0; cifra_borrada("842041214?") = 7; cifra_borrada("0306406?52") = 1; cifra_borrada("020161622?") = 10
pista: Suma lo que sí se lee. Lo que falta, que es la cifra por su peso, tiene que completar un múltiplo de 11. ¿Por qué no vale dividir entre el peso?
pista: Es un reloj de 11 horas. La cifra por el peso es `-total`, y para deshacer esa multiplicación se multiplica por `inverso(peso, 11)`.
```

```empieza
def cifra_borrada(codigo):
    total = 0
    for lugar, cifra in enumerate(codigo):
        if cifra == "?":
            peso = 10 - lugar
        else:
            total += (10 - lugar) * int(cifra)
    return -total // peso
```

```resuelto
def cifra_borrada(codigo):
    total = 0
    for lugar, cifra in enumerate(codigo):
        if cifra == "?":
            peso = 10 - lugar
        else:
            total += (10 - lugar) * int(cifra)
    return -total * inverso(peso, 11) % 11
```

**Venía de Inverso modular.** Con un reloj de 10 horas, el peso 5 o el 2 no tendrían inverso, y la cifra no se podría recuperar. Por eso se eligió el 11, aunque obliga a tener una cifra más, la X. Es la del último caso.

### ¿Está bien escrito el número?

Al comprar en una web, el número de la tarjeta se comprueba antes de mandarlo. Se recorre **desde el final**. Las cifras en los lugares pares, la segunda, la cuarta…, se doblan. Si al doblar una pasa de 9, se le quita 9. Se suma todo, y tiene que ser un múltiplo de 10. Escribe `tarjeta_valida`, que recibe el número como texto.

```problema
casos: tarjeta_valida("79927398713") = True; tarjeta_valida("79927398710") = False; tarjeta_valida("4111111111111111") = True; tarjeta_valida("1411111111111111") = False; tarjeta_valida("59") = True; tarjeta_valida("18") = True; tarjeta_valida("81") = False
pista: Este código dobla las que tocan, pero contando desde el principio, y no quita el 9. ¿Cómo se recorre un texto al revés?
pista: `reversed(numero)`. Y para no quitar siempre el 9, haz primero el doble y mira si se pasa.
```

```empieza
def tarjeta_valida(numero):
    total = 0
    for lugar, cifra in enumerate(numero):
        vale = int(cifra)
        if lugar % 2 == 1:
            vale = vale * 2
        total += vale
    return total % 10 == 0
```

```resuelto
def tarjeta_valida(numero):
    total = 0
    for lugar, cifra in enumerate(reversed(numero)):
        vale = int(cifra)
        if lugar % 2 == 1:
            vale = vale * 2
            if vale > 9:
                vale -= 9
        total += vale
    return total % 10 == 0
```

**Venía de Cifrado César y Vigenère.** Se recorre un texto, y lo que se le hace a cada letra depende de su lugar, como con una clave de dos letras. Aquí no se esconde nada: solo sirve para cazar despistes. Encuentra cualquier cifra equivocada, y casi siempre dos seguidas cambiadas de sitio.

### Dos primos que sumen

De una carta de Christian Goldbach, de 1742, salió esta idea: todo número par mayor que 2 es la suma de dos primos. Nadie ha encontrado uno que no lo sea, y nadie lo ha demostrado. Escribe `dos_primos`, que recibe un número par mayor que 2 y devuelve los dos, con el primero lo más pequeño posible.

```problema
casos: dos_primos(10) = (3, 7); dos_primos(4) = (2, 2); dos_primos(98) = (19, 79); dos_primos(992) = (73, 919); dos_primos(10**30) = (11, 999999999999999999999999999989)
pista: Este código se queda con el primer primo que encuentra. Al otro no lo mira.
pista: Tienen que ser primos los dos: `p` y `n - p`. Con treinta cifras no se puede ir dividiendo.
```

```empieza
def dos_primos(n):
    p = 2
    while not es_primo_probable(p):
        p += 1
    return p, n - p
```

```resuelto
def dos_primos(n):
    p = 2
    while not (es_primo_probable(p) and es_primo_probable(n - p)):
        p += 1
    return p, n - p
```

**Venía de Miller-Rabin.** Sin una manera rápida de saber si un número es primo, con 10³⁰ no se podría ni empezar. Se ha comprobado con todos los pares hasta 4 trillones, y siempre funciona. Pero comprobar no es demostrar.

### El mismo mensaje para tres

Alguien manda el mismo número a tres personas. Las tres tienen su propio reloj, bien hecho, y las tres cierran elevando a 3. Tú ves pasar los tres números cerrados. Escribe `mensaje_repetido`, que recibe los tres y los tres relojes, y devuelve el mensaje.

```problema
casos: mensaje_repetido([8686, 12733, 17137], [10807, 14803, 20413]) = 4242; mensaje_repetido([4450, 8171, 9256], [10807, 14803, 20413]) = 65; mensaje_repetido([7979, 1169, 14377], [10807, 14803, 20413]) = 9999; mensaje_repetido([343, 343, 343], [10807, 14803, 20413]) = 7; mensaje_repetido([0, 0, 0], [10807, 14803, 20413]) = 0
pista: Este código busca un número que al cubo dé el primero. Solo funciona si el cubo no ha dado la vuelta al reloj. Pero tienes el resto del mismo cubo en tres relojes distintos.
pista: Con `desde_restos` sale el cubo entero, porque el mensaje cabe en cada reloj y el cubo cabe en los tres juntos. Lo demás ya está.
```

```empieza
def mensaje_repetido(cerrados, relojes):
    cubo = cerrados[0]
    mensaje = 0
    while mensaje**3 < cubo:
        mensaje += 1
    return mensaje
```

```resuelto
def mensaje_repetido(cerrados, relojes):
    cubo = desde_restos(cerrados, relojes)
    mensaje = 0
    while mensaje**3 < cubo:
        mensaje += 1
    return mensaje
```

**Venía de RSA**, y del teorema chino. No se ha separado ningún primo ni se ha encontrado ninguna llave. Los tres candados eran buenos, y el mensaje se ha leído igual. Es uno de los motivos por los que se cierra con el 65 537, y se pone siempre algo al azar delante.
