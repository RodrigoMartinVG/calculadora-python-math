# El mensaje interceptado
respuesta: "17:45"

## Enunciado

Has oído esto por la radio, y lo ha oído también todo el que estuviera escuchando:

| | |
|---|---|
| La clave pública de quien recibe | (21 000 128 000 051, 5) |
| El mensaje cerrado | 5 721 144 605 097 |

Sabes una cosa más: el mensaje es una hora, escrita con cinco caracteres, como `09:30`. **¿A qué hora han quedado?** Da la respuesta como texto, entre comillas.

No tienes la llave. Pero ese reloj es demasiado pequeño.

```inicio
publica = (21000128000051, 5)
cerrado = 5721144605097
```

## Escalón

### Fabricar la llave

Si sabes de qué dos primos sale un reloj, puedes hacer la llave igual que la hizo su dueño. Escribe `llave_de`, que recibe la clave pública y devuelve la privada. Rellena los dos huecos, escritos `___`.

```problema
casos: llave_de((33, 3)) = (33, 7); llave_de((91, 5)) = (91, 29); llave_de((3233, 7)) = (3233, 1783); llave_de((55, 3)) = (55, 27)
pista: `factorizar` te da los dos primos. ¿Qué cuenta hacía `crear_claves` con ellos para saber cuánto mide la vuelta?
pista: La vuelta es `(p - 1) * (q - 1)`. Y la llave es el número que deshace elevar a `e`: con `pow` se pide poniendo un exponente especial.
```

```empieza
def llave_de(publica):
    n, e = publica
    p, q = factorizar(n)
    vuelta = ___
    return n, pow(e, ___, vuelta)
```

```resuelto
def llave_de(publica):
    n, e = publica
    p, q = factorizar(n)
    vuelta = (p - 1) * (q - 1)
    return n, pow(e, -1, vuelta)
```

Todo lo que hay aquí lo puede hacer cualquiera menos una línea: la de `factorizar`. Con números pequeños no se nota.

## Pista

Hay que separar 21 000 128 000 051 en dos primos. `factorizar`, de la etapa 2, prueba divisores de uno en uno hasta la raíz, que tiene siete cifras: tarda un momento.

Con los dos primos, `vuelta` es una multiplicación, y la llave, `pow(5, -1, vuelta)`. Después, `descifrar` hace el resto.

## Solución

```solucion
publica = (21000128000051, 5)
cerrado = 5721144605097
n, e = publica
p, q = factorizar(n)
llave = pow(e, -1, (p - 1) * (q - 1))
respuesta = descifrar(cerrado, (n, llave))
```

## Después

Los dos primos eran 3 000 017 y 7 000 003. Separarlos ha costado tres millones de divisiones. Con dos cifras más en cada primo costaría cien veces más. Las claves de verdad tienen primos de **trescientas** cifras. Aunque cada átomo de la Tierra fuera un ordenador, y todos llevaran probando desde el principio del universo, no habrían hecho más que empezar.

Pero había otro camino, sin separar nada. El mensaje es una hora, y solo hay 1440. El candado es público, así que puedes **cerrarlas todas y mirar cuál da ese número**. En otro bloque, debajo de la solución:

`[f"{h:02}:{m:02}" for h in range(24) for m in range(60) if cifrar(f"{h:02}:{m:02}", publica) == cerrado]`

Ese camino funciona igual con primos de trescientas cifras. Romper la cerradura y entrar por la ventana son dos cosas distintas, y casi todos los secretos que se han perdido en la vida real se han perdido por la ventana.

En esta etapa se preguntaba cómo se manda un secreto por un canal que todos escuchan. **Con una cuenta fácil de hacer y muy difícil de deshacer.** Multiplicar dos primos es un momento; separarlos, no. Quien escucha tiene todos los datos menos uno. Y fíjate en qué es lo que se guarda: no el método, que lo conoce todo el mundo y lo acabas de escribir tú, sino **un número**. Por eso lo han podido revisar miles de personas, y por eso te puedes fiar.
