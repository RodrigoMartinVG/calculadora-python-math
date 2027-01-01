# Problemas mezclados

Seis problemas de toda la etapa, sin decir de qué ficha sale cada uno. Aquí hay que elegir la idea, que es lo que pasa siempre fuera de un curso. Al resolver cada uno se dice de dónde venía.

### Días sin camión

Por tu calle pasa un camión cada 2 días, otro cada 3 y otro cada 5. Si se empieza a contar hoy, el primero pasa los días 2, 4, 6… ¿Cuántos días de los próximos 30 no pasa ninguno? Escribe `dias_sin_camion`, que recibe los días y una lista con cada cuánto pasa cada camión, y devuelve cuántos quedan libres.

```problema
casos: dias_sin_camion(30, [2, 3, 5]) = 8; dias_sin_camion(10, [3, 4, 7]) = 4; dias_sin_camion(365, [7, 10, 30]) = 282; dias_sin_camion(5, []) = 5; dias_sin_camion(12, [1]) = 0
pista: Restar los días de cada camión no sirve: el día 6 pasan dos, y se restaría dos veces. ¿Cómo sabes si un día ya estaba ocupado?
pista: Una lista con una casilla por día, todas en `False`. Cada camión marca los suyos, de salto en salto. Al final cuentas las que quedan.
```

```empieza
def dias_sin_camion(dias, camiones):
    libres = dias
    for cada in camiones:
        libres = libres - dias // cada
    return libres
```

```resuelto
def dias_sin_camion(dias, camiones):
    pasa = [False] * (dias + 1)
    for cada in camiones:
        for dia in range(cada, dias + 1, cada):
            pasa[dia] = True
    libres = 0
    for dia in range(1, dias + 1):
        if not pasa[dia]:
            libres = libres + 1
    return libres
```

**Venía de la criba.** Los camiones tachan días, igual que los primos tachaban números. Marcar dos veces la misma casilla no estropea nada, y por eso funciona donde restar falla.

### El número más chico con esas cifras

Las cifras de 49 multiplicadas dan 36. También las de 66 y las de 2233, pero 49 es el más chico. Escribe `cifras_que_dan`, que recibe un número mayor que 1 y busca el más chico cuyas cifras, multiplicadas, dan ese número. Si no hay ninguno, devuelve 0.

```problema
casos: cifras_que_dan(36) = 49; cifras_que_dan(140) = 457; cifras_que_dan(22) = 0; cifras_que_dan(1000) = 5558; cifras_que_dan(7) = 7; cifras_que_dan(10) = 25
pista: Cuantas menos cifras, más chico es el número. ¿Por qué cifra conviene empezar a probar: por el 2 o por el 9?
pista: Por el 9, bajando. La primera que sirve va al final del número, y las siguientes se ponen delante. Si al terminar queda algo mayor que 1, no se puede.
```

```empieza
def cifras_que_dan(n):
    numero = 0
    d = 2
    while d < 10:
        if n % d == 0:
            numero = numero * 10 + d
            n = n // d
        else:
            d = d + 1
    return numero
```

```resuelto
def cifras_que_dan(n):
    numero = 0
    peso = 1
    d = 9
    while d > 1:
        if n % d == 0:
            numero = numero + d * peso
            peso = peso * 10
            n = n // d
        else:
            d = d - 1
    if n > 1:
        return 0
    return numero
```

**Venía de la factorización.** Es el mismo bucle, bajando en lugar de subir. Empezando por el 2 salen los primos, que son muchas piezas chicas; empezando por el 9, pocas y grandes. Con 22 no se puede: el 11 no cabe en una cifra.

### El que mejor se reparte

Un minuto tiene 60 segundos y no 100. ¿Por qué? El 60 se reparte en partes iguales de 12 maneras, y el 100, solo de 9. Escribe `el_mas_repartible`, que recibe hasta dónde buscar y devuelve el número que más divisores tiene, desde el 1. Si hay empate, el más chico.

```problema
casos: el_mas_repartible(100) = 60; el_mas_repartible(10) = 6; el_mas_repartible(360) = 360; el_mas_repartible(1) = 1; el_mas_repartible(2) = 2
pista: `len(divisores(k))` dice cuántos tiene `k`. Falta recorrer los números y quedarse con el mejor.
pista: Hacen falta dos variables: el mejor número hasta ahora y cuántos divisores tiene. Cambian las dos a la vez, y solo si el nuevo tiene más.
```

```empieza
def el_mas_repartible(n):
    mejor = 1
    cuantos = 1
    for k in range(1, n + 1):
        suyos = len(divisores(k))
        mejor = k
    return mejor
```

```resuelto
def el_mas_repartible(n):
    mejor = 1
    cuantos = 1
    for k in range(1, n + 1):
        suyos = len(divisores(k))
        if suyos > cuantos:
            mejor = k
            cuantos = suyos
    return mejor
```

**Venía de los divisores**, con el mismo recuerdo que `record` y `mayor_hueco`. Los que salen te suenan: 24 horas, 60 minutos, 360 grados. No se sabe seguro por qué se eligieron, pero que se repartan tan bien los hace muy cómodos.

### La letra del documento

El documento de identidad español lleva una letra detrás del número, y sale del propio número. Se divide entre 23, y lo que sobra dice qué letra es: con 0, la T; con 1, la R; y así con todas las de `"TRWAGMYFPDXBNJZSQVHLCKE"`. Escribe `letra_dni`, que recibe el número y devuelve su letra.

```problema
casos: letra_dni(12345678) = "Z"; letra_dni(0) = "T"; letra_dni(1) = "R"; letra_dni(22) = "E"; letra_dni(23) = "T"
pista: Lo que sobra es un número del 0 al 22. ¿Cómo se convierte en una letra?
pista: Igual que en `a_base`: es una casilla de un texto.
```

```empieza
def letra_dni(numero):
    letras = "TRWAGMYFPDXBNJZSQVHLCKE"
    return letras[0]
```

```resuelto
def letra_dni(numero):
    letras = "TRWAGMYFPDXBNJZSQVHLCKE"
    return letras[numero % 23]
```

**Venía del cambio de base.** Es la última cifra del número en base 23, con sus propias cifras. Sirve para descubrir errores: si te equivocas en una cifra, o si cambias dos de sitio, la letra ya no coincide. Con 23, que es primo, eso pasa siempre. Con 20 se escaparían muchos.

### ¿Cuándo se acaba la deuda?

Debes 1000 euros. Cada mes la deuda crece un 1 %, y después pagas 100. ¿En cuántos meses terminas? Escribe `meses_para_pagar`, que recibe la deuda y la cuota en céntimos, y olvida lo que no llegue a un céntimo. Si con esa cuota no se acaba nunca, devuelve 0.

```problema
casos: meses_para_pagar(100000, 10000) = 11; meses_para_pagar(100000, 1000) = 0; meses_para_pagar(100000, 500) = 0; meses_para_pagar(100000, 2000) = 70; meses_para_pagar(10000, 10100) = 1; meses_para_pagar(10000, 10099) = 2
pista: Crecer un 1 % es tener 101 partes donde había 100: `deuda * 101 // 100`. Y después se resta la cuota.
pista: No se acaba nunca si después del primer mes debes lo mismo o más. Compruébalo antes de empezar el bucle.
```

```empieza
def meses_para_pagar(deuda, cuota):
    meses = 0
    while deuda > 0:
        deuda = deuda - cuota
        meses = meses + 1
    return meses
```

```resuelto
def meses_para_pagar(deuda, cuota):
    if deuda * 101 // 100 - cuota >= deuda:
        return 0
    meses = 0
    while deuda > 0:
        deuda = deuda * 101 // 100 - cuota
        meses = meses + 1
    return meses
```

**Venía de Horner.** Es el estanque otra vez: lo que hay se multiplica, y después se suma o se resta algo. Pagando 20 euros en lugar de 100 no son cinco veces más meses, son más de seis. Y con 10 no se termina jamás: solo se paga lo que crece.

### Primos hechos de unos

7 en binario es 111, y 31 es 11111. Los dos son primos, y solo tienen unos. Escribe `primos_de_unos`, que recibe hasta dónde buscar y devuelve una lista con todos los que hay así, desde el 3.

```problema
casos: primos_de_unos(100) = [3, 7, 31]; primos_de_unos(2) = []; primos_de_unos(127) = [3, 7, 31, 127]; primos_de_unos(10000) = [3, 7, 31, 127, 8191]; primos_de_unos(1000000) = [3, 7, 31, 127, 8191, 131071, 524287]
pista: Hay muy pocos números con solo unos: 3, 7, 15, 31, 63… Es más rápido construirlos que buscarlos. ¿Cómo se pasa de uno al siguiente?
pista: Añadir un 1 al final de un número en binario es doblarlo y sumar 1. Y para saber si es primo, `es_primo`.
```

```empieza
def primos_de_unos(n):
    encontrados = []
    unos = 3
    while unos <= n:
        encontrados.append(unos)
        unos = unos * 2 + 1
    return encontrados
```

```resuelto
def primos_de_unos(n):
    encontrados = []
    unos = 3
    while unos <= n:
        if es_primo(unos):
            encontrados.append(unos)
        unos = unos * 2 + 1
    return encontrados
```

**Venía del cambio de base**, y de la primera ficha de primos. Se llaman primos de Mersenne, y los más grandes que se conocen casi siempre son de esta clase, con millones de unos. Guarda la lista: en el problema que cierra la etapa, cada uno de ellos esconde un número perfecto.
