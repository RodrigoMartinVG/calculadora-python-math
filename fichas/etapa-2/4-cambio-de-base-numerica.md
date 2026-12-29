# Cambio de base numérica
funcion: a_base
entradas: n = 26, base = 2
columnas: n, cifras
observar: n % base
resumen: Escribe un número en binario, en hexadecimal o en la base que quieras.

## A mano

Cuando escribes 352, cada cifra vale diez veces más que la de su derecha: 3 × 100 + 5 × 10 + 2. En **binario** solo hay dos cifras, 0 y 1, y cada una vale el **doble** que la de su derecha.

Para pasar 26 a binario, reparte entre 2 y anota lo que sobra:

| Número | Mitad | Sobra |
|---|---|---|
| 26 | 13 | 0 |
| 13 | 6 | 1 |
| 6 | 3 | 0 |
| 3 | 1 | 1 |
| 1 | 0 | 1 |

Lee la última columna **de abajo arriba**: 11010. Compruébalo: 16 + 8 + 2 = 26.

Hazlo en papel con 13. Deberían salirte cuatro cifras.

## Predecir

La idea nueva es el **texto**: letras y cifras entre comillas. Un texto se alarga con `+`, y se puede pedir una de sus letras como si fuera una casilla.

```predecir
pregunta: ¿Cuántas cifras tendrá 1000 escrito en binario?
respuesta: 10
comprobar: vueltas a_base(1000, 2)
explicacion: Sale una cifra por vuelta, y 1000 se puede partir por la mitad 10 veces: 1000, 500, 250, 125, 62, 31, 15, 7, 3 y 1. Son las mismas mitades de la potencia rápida. Las filas impares, las que se usaban, son los unos del binario.
```

## Ejecutar

Encima de cada casilla está lo que vale. Antes de colocar cada cifra te pregunta cuál es y de qué lado va.

Después prueba con 255 y base 16, donde faltan cifras y se usan letras: la A vale 10 y la F, 15.

```frases
2: Se prepara un texto vacío. Aquí se irán juntando las cifras.
3 si n > 0: n vale {n}: todavía quedan cifras por sacar.
3: n vale {n}: el bucle termina.
4 si n % base == 1: Al repartir {n} en grupos de {base} sobra 1.
4: Al repartir {n} en grupos de {base} sobran {n % base}.
5 si not cifras: Sale un {cifra}. Es la primera cifra, la de las unidades.
5: Sale un {cifra}. Se pone delante de {cifras}.
6: Se cuentan los grupos: en {n} hay {n // base} de {base}. Se sigue con ese número.
7: Ya están todas las cifras: {cifras}.
```

```pregunta
4 si veces[4] <= 3 and base <= 16: ¿Qué cifra sale al repartir {n} en grupos de {base}?
opciones: {list("0123456789ABCDEF"[:base])}
respuesta: {"0123456789ABCDEF"[n % base]}
comprobar: {cifra}
acierto si n % base == 0: Son {n // base} grupos justos. No sobra nada.
acierto: {n // base} grupos de {base} son {n // base * base}. Hasta {n} sobran {n % base}.
fallo: La cifra es lo que sobra. {n // base} grupos de {base} son {n // base * base}: cuenta lo que falta hasta {n}.

5 si len(cifras) == 1 and cifra != cifras: Sale un {cifra} y ya está puesto el {cifras}. ¿De qué lado va?
opciones: {["A la izquierda", "A la derecha"]}
respuesta: {"A la izquierda"}
comprobar: {"A la izquierda" if cifras[0] == cifra else "A la derecha"}
acierto: Lo primero que sobró fueron las unidades. Lo que sobra ahora son grupos de {base}, que valen más.
fallo: A la derecha van las que valen menos. Esta cuenta grupos de {base}: vale más que la primera.
```

## Entender

**Por qué funciona.** Lo que sobra al repartir 26 de a dos es la cifra de las unidades. Los 13 grupos que se formaron son un número más chico, y con él se repite la misma pregunta. Ahora lo que sobra ya no son unidades, sino grupos de 2. Después, grupos de 4.

**Por qué salen al revés.** Las unidades son lo primero que se sabe, y se escriben a la derecha del todo. Por eso cada cifra nueva se pone delante: `cifra + cifras`, y no `cifras + cifra`.

**Por qué termina.** Al repartir entre 2 o más, `n` se achica en cada vuelta hasta llegar a 0.

**Cuánto cuesta.** Una vuelta por cifra. Un millón tiene 7 cifras en base 10, y 20 en binario.

```datos
vueltas("a_base(1000000, 10)") = 7
vueltas("a_base(1000000, 2)") = 20
```

```lineas
1: Define la función `a_base`, que recibe el número y la base.
2: Prepara un texto vacío.
3: Repite mientras quede número.
4: Calcula lo que sobra y busca su cifra en el texto: la casilla 0 tiene el 0, y la 10 tiene la A.
5: Pone la cifra nueva delante de las que ya había.
6: Sigue con la cantidad de grupos.
7: Devuelve el texto completo.
```

```python-nuevo
`""`: Es un texto. Lo que va entre comillas se guarda tal cual, y sin nada dentro está vacío.
Unir textos con `+`: Pone uno a continuación del otro: `"11" + "010"` es `"11010"`. No suma aunque parezcan números.
Una casilla de un texto: Funciona como en las listas: `"0123456789ABCDEF"[10]` es `"A"`.
```

## Cambiar

Ahora al revés: recibe un número escrito solo con unos y ceros, como 1101, y devuelve **cuánto vale** en decimal.

```cambiar
funcion: a_decimal
pista: La última cifra es `binario % 10`, y para quitarla se usa `binario // 10`. La primera que sacas vale 1; la siguiente, 2; la siguiente, 4. Hace falta un bucle.
casos: a_decimal(1101) = 13; a_decimal(11010) = 26; a_decimal(1) = 1; a_decimal(0) = 0; a_decimal(11111111) = 255
```

```inicio
def a_decimal(binario):
    total = 0
    peso = 1
    total = total + binario % 10 * peso
    return total
```

```solucion
def a_decimal(binario):
    total = 0
    peso = 1
    while binario > 0:
        total = total + binario % 10 * peso
        binario = binario // 10
        peso = peso * 2
    return total
```

En la ficha siguiente verás otra forma, sin necesidad de `peso`.

## Llevar al límite

```limite
a_base(255, 16) = "FF" | Correcto. Quince grupos de 16, y sobran 15. Los colores de las páginas web se escriben así.
a_base(0, 2) = "" | Falla. Debería dar 0. El bucle no empieza y el texto queda vacío.
a_base(-5, 2) = "" | Falla por lo mismo: el programa solo sabe tratar números mayores que 0.
a_base(100, 40) = IndexError | Falla, y al menos avisa. Sobran 20, y el texto de las cifras solo llega hasta la casilla 15.
```

**En la práctica.** Python trae `bin` y `hex`: `hex(255)` es `'0xff'`. Lo que va delante indica la base.

**Dónde vuelve.** En las reglas de Wolfram (etapa 14), donde los unos y ceros de un número deciden cómo crece un dibujo.
