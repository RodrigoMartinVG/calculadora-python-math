# Raíz cuadrada entera
funcion: raiz
entradas: n = 30
invariante: bajo * bajo <= n < alto * alto
resumen: Encuentra la raíz cuadrada de un número, sin los decimales.
aprendes: a buscar un número descartando la mitad cada vez.

## A mano

La raíz de 30 no es exacta: 5 × 5 = 25 se queda corto y 6 × 6 = 36 se pasa. La **raíz entera** es 5, el último que no se pasa.

Para encontrarla, juega a adivinar un número cuando te dicen «más» o «menos»: prueba siempre **por el medio** y descarta la mitad que no sirve.

| Bajo | Alto | Medio | Medio × medio | ¿Se pasa de 30? |
|---|---|---|---|---|
| 0 | 31 | 15 | 225 | sí, baja el alto a 15 |
| 0 | 15 | 7 | 49 | sí, baja el alto a 7 |
| 0 | 7 | 3 | 9 | no, sube el bajo a 3 |
| 3 | 7 | 5 | 25 | no, sube el bajo a 5 |
| 5 | 7 | 6 | 36 | sí, baja el alto a 6 |

Entre 5 y 6 ya no queda ningún entero: la respuesta es **5**.

Hazlo en papel con 20, empezando en 0 y 21. Debería darte 4.

## Predecir

La idea nueva es `else`: qué hacer cuando la condición de `if` no se cumple.

```predecir
pregunta: En la multiplicación campesina viste cuántas veces se puede partir un millón por la mitad. ¿Cuántas vueltas dará `raiz(1000000)`?
respuesta: 20
comprobar: vueltas raiz(1000000)
explicacion: Son 20 otra vez. Los dos algoritmos parten algo por la mitad en cada vuelta: allí un número, aquí el tramo donde puede estar la respuesta.
```

## Ejecutar

En cada vuelta se prueba el número del medio, y tú decides con qué mitad quedarte.

La última columna de la tabla comprueba que la respuesta sigue atrapada entre `bajo` y `alto`. Tiene que decir `True` en todas las vueltas.

```frases
2: El extremo de abajo empieza en 0.
3: El extremo de arriba empieza en {n + 1}, que seguro que se pasa.
4 si alto - bajo > 1: Entre {bajo} y {alto} todavía hay números por descartar.
4: Entre {bajo} y {alto} ya no queda ninguno: el bucle termina.
5: Se busca el punto medio entre {bajo} y {alto}.
6 si medio * medio <= n: {medio} × {medio} = {medio * medio}, que no se pasa de {n}.
6: {medio} × {medio} = {medio * medio}, que se pasa de {n}.
7: La respuesta es {medio} o algo mayor. Sube el extremo de abajo.
9: La respuesta es menor que {medio}. Baja el extremo de arriba.
10: El resultado está en bajo: {bajo}.
```

```pregunta
6 si veces[6] <= 5: {medio} × {medio} = {medio * medio}, y se busca {n}. ¿Con qué mitad te quedas?
opciones: {["La de la izquierda", "La de la derecha"]}
respuesta: {"La de la derecha" if medio * medio <= n else "La de la izquierda"}
comprobar: {"La de la derecha" if linea == 7 else "La de la izquierda"}
acierto si medio * medio <= n: {medio * medio} no se pasa de {n}: la respuesta es {medio} o más. Todo lo anterior se descarta.
acierto: {medio * medio} se pasa de {n}: la respuesta es menor que {medio}. Todo lo que sigue se descarta.
fallo si medio * medio <= n: {medio * medio} no se pasa de {n}. A la izquierda los cuadrados son todavía más chicos.
fallo: {medio * medio} ya se pasa de {n}. A la derecha los cuadrados son todavía más grandes.
```

## Entender

**Por qué funciona.** Siempre se cumplen dos cosas: el cuadrado de `bajo` no se pasa de `n`, y el de `alto` sí. La respuesta está atrapada entre los dos. Cada vuelta mueve uno de los extremos al medio, eligiendo el que mantiene la trampa cerrada.

**Por qué `alto` empieza en `n + 1`.** Tiene que ser un número cuyo cuadrado se pase de `n` con seguridad, incluso cuando `n` es 0 o 1.

**Por qué termina.** El tramo se achica en cada vuelta. Cuando `alto` y `bajo` son consecutivos, no queda nada en medio.

**Cuánto cuesta.** Para un 1 seguido de 40 ceros son 133 vueltas. Probando 1, 2, 3… harían falta cien trillones.

```lineas
1: Define la función `raiz`, que recibe un número.
2: El extremo de abajo. El cuadrado de 0 nunca se pasa de `n`.
3: El extremo de arriba. El cuadrado de `n + 1` siempre se pasa de `n`.
4: Repite mientras quede algún entero entre los dos extremos.
5: Calcula el punto medio, descartando la mitad que sobra si la hay.
6: Pregunta si el cuadrado del medio cabe en `n`.
7: Cabe: la respuesta es `medio` o algo mayor. Sube el extremo de abajo.
8: Si no cabe…
9: …la respuesta es menor que `medio`. Baja el extremo de arriba.
10: Los extremos ya son consecutivos: entrega el de abajo.
```

```python-nuevo
`else`: Acompaña a `if` y dice qué hacer cuando la condición no se cumple. Se ejecuta uno de los dos bloques, nunca los dos.
Los paréntesis: Indican qué se calcula primero. Sin ellos, `bajo + alto // 2` partiría solo `alto`.
```

## Cambiar

Conviértelo en una **raíz cúbica** entera: el número más grande que, multiplicado tres veces por sí mismo, no se pasa de `n`.

```cambiar
funcion: raiz_cubica
pista: La búsqueda es exactamente la misma. Solo cambia la pregunta que se hace en la línea 6.
casos: raiz_cubica(30) = 3; raiz_cubica(27) = 3; raiz_cubica(26) = 2; raiz_cubica(1000) = 10; raiz_cubica(1) = 1; raiz_cubica(0) = 0
```

```inicio
def raiz_cubica(n):
    bajo = 0
    alto = n + 1
    while alto - bajo > 1:
        medio = (bajo + alto) // 2
        if medio * medio <= n:
            bajo = medio
        else:
            alto = medio
    return bajo
```

```solucion
def raiz_cubica(n):
    bajo = 0
    alto = n + 1
    while alto - bajo > 1:
        medio = (bajo + alto) // 2
        if medio * medio * medio <= n:
            bajo = medio
        else:
            alto = medio
    return bajo
```

## Llevar al límite

```limite
raiz(0) = 0 | Correcto, sin entrar en el bucle.
raiz(10000000000000000000000000000000000000000) = 100000000000000000000 | La raíz de un número de 41 cifras en 133 vueltas.
raiz(99999999999999999999999999999999) = 9999999999999999 | Exacto. La raíz decimal de Python, `math.sqrt`, da 10000000000000000 y se pasa por uno, porque los decimales solo guardan unas 16 cifras.
raiz(-4) = 0 | Falla. Los negativos no tienen raíz real, pero el programa responde 0 sin avisar.
```

**En la práctica.** Python trae `math.isqrt`, que también es exacta.

**Dónde vuelve.** En la bisección (etapa 5), que resuelve ecuaciones con esta misma trampa, y en la búsqueda binaria (etapa 4).

Es la última ficha de la etapa 1. Con solo `while`, `if` y unas pocas cuentas ya tienes cinco algoritmos que funcionan con números de cualquier tamaño.
