# Los primos hasta 1000
respuesta: 168

## Enunciado

¿Cuántos números primos hay entre 1 y 1000? Contarlos es tu primer programa entero. En el laboratorio ya tienes `es_primo`, la función de la cuarta ficha: falta preguntarle por cada número y llevar la cuenta.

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
