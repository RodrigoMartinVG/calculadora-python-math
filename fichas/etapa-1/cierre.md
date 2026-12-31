# Los primos hasta 1000
respuesta: 168

## Enunciado

¿Cuántos números primos hay entre 1 y 1000? Contarlos es tu primer programa entero. En el laboratorio ya tienes `es_primo`, la función de la cuarta ficha: falta preguntarle por cada número y llevar la cuenta.

## Escalón

### Los múltiplos de 7

¿Cuántos números del 1 al 100 se pueden dividir entre 7 sin que sobre nada? El programa está casi entero: hay que rellenar los dos huecos, escritos `___`. El primero dice hasta cuándo se sigue. El segundo, qué se hace al encontrar uno.

```problema
casos: cuantos_multiplos(7, 100) = 14; cuantos_multiplos(7, 7) = 1; cuantos_multiplos(3, 10) = 3; cuantos_multiplos(5, 4) = 0; cuantos_multiplos(1, 6) = 6
tuyo: 4, 20
pista: Hay que mirar todos los números hasta el último, también ese. ¿Qué tiene que cumplir `n` para que valga la pena seguir?
pista: `cuantos` lleva la cuenta. Cada vez que aparece uno, pasa a valer lo que valía y uno más, igual que `n` en la línea de abajo.
```

```empieza
def cuantos_multiplos(de, hasta):
    cuantos = 0
    n = 1
    while ___:
        if n % de == 0:
            cuantos = ___
        n = n + 1
    return cuantos
```

```resuelto
def cuantos_multiplos(de, hasta):
    cuantos = 0
    n = 1
    while n <= hasta:
        if n % de == 0:
            cuantos = cuantos + 1
        n = n + 1
    return cuantos
```

Tiene tres piezas: una variable que va pasando por los números, una pregunta y una cuenta. Con esas tres piezas se cuenta cualquier cosa. En el problema de cierre lo único que cambia es la pregunta.

## Pista

Hacen falta dos variables: el número por el que vas y cuántos primos llevas. El bucle se repite mientras el número no se pase de 1000. Dentro, un `if` decide si se suma uno a la cuenta.

## Solución

```solucion
cuantos = 0
n = 1
while n <= 1000:
    if es_primo(n):
        cuantos = cuantos + 1
    n = n + 1
respuesta = cuantos
```

## Después

Acabas de escribir un programa que usa otro. Cambia el 1000 por `10000` y mira cuánto tarda más. En la etapa siguiente, la criba los encuentra todos de una vez.
