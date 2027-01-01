"""Otras formas de los algoritmos del recorrido, para compararlas con la oficial.

Cada una se enseña en el paso «Variantes» de su ficha. Se traen por su nombre:

    from algoritmos.variantes import mcd_restando
"""

import cmath
import math
import random
import secrets
from decimal import Decimal, localcontext
from fractions import Fraction
from itertools import accumulate

from .ayuda import DE_VARIANTES
from .etapa_1 import mcd, potencia, raiz
from .etapa_2 import a_base, criba, evaluar
from .etapa_3 import producto, producto_escalar, sumar, transpuesta, vecinos
from .etapa_4 import acumular, insercion
from .etapa_5 import cifras_binarias, derivada, newton, trapecio
from .etapa_6 import determinante, factorial, mezclar, permutaciones
from .etapa_7 import distancia, fibonacci, monedas, subsecuencia
from .etapa_8 import Polinomio, clases, dividir, es_equivalencia
from .etapa_9 import determinante_rapido, identidad, inversa, potencia_matriz, resolver
from .etapa_10 import (
    azar,
    delata,
    es_primo_probable,
    euclides_extendido,
    inverso,
    potencia_modular,
)
from .etapa_11 import ArbolBusqueda, Cola, Monticulo, Nodo, Pila, desenlazar
from .etapa_12 import cabe, distancias, recorrer, reinas
from .etapa_13 import (
    Operacion,
    Producto,
    Suma,
    calcular,
    derivar,
    leer_formula,
    operar,
    simplificar,
)
from .etapa_14 import estimar_pi, paseo, quickselect, resumir
from .etapa_15 import euler, logistico, runge_kutta, se_escapa
from .etapa_16 import (
    ajustar_recta,
    dft,
    minimos_cuadrados,
    ortogonalizar,
    resolver_estable,
)


def mcd_corto(a, b):
    while b:
        a, b = b, a % b
    return a


def mcd_restando(a, b):
    while b != 0:
        while a >= b:
            a = a - b
        resto = a
        a = b
        b = resto
    return a


def mcd_con_negativos(a, b):
    while b != 0:
        resto = a % b
        a = b
        b = resto
    return abs(a)


def multiplicar_sumando(a, b):
    total = 0
    while a > 0:
        total = total + b
        a = a - 1
    return total


def multiplicar_corto_primero(a, b):
    if a > b:
        guardado = a
        a = b
        b = guardado
    total = 0
    while a > 0:
        if a % 2 == 1:
            total = total + b
        a = a // 2
        b = b + b
    return total


def multiplicar_con_signo(a, b):
    if a < 0:
        a = -a
        b = -b
    total = 0
    while a > 0:
        if a % 2 == 1:
            total = total + b
        a = a // 2
        b = b + b
    return total


def potencia_de_una_en_una(base, exp):
    total = 1
    while exp > 0:
        total = total * base
        exp = exp - 1
    return total


def potencia_sin_sobras(base, exp):
    total = 1
    while exp > 1:
        if exp % 2 == 1:
            total = total * base
        exp = exp // 2
        base = base * base
    return total * base


def potencia_con_negativos(base, exp):
    if exp < 0:
        base = 1 / base
        exp = -exp
    total = 1
    while exp > 0:
        if exp % 2 == 1:
            total = total * base
        exp = exp // 2
        base = base * base
    return total


def potencia_segura(base, exp):
    if exp % 1 != 0:
        raise ValueError("el exponente tiene que ser entero")
    if exp < 0:
        base = 1 / base
        exp = -exp
    total = 1
    while exp > 0:
        if exp % 2 == 1:
            total = total * base
        exp = exp // 2
        base = base * base
    return total


def es_primo_probando_todos(n):
    if n < 2:
        return False
    d = 2
    while d < n:
        if n % d == 0:
            return False
        d = d + 1
    return True


def es_primo_impares(n):
    if n < 2:
        return False
    if n % 2 == 0:
        return n == 2
    d = 3
    while d * d <= n:
        if n % d == 0:
            return False
        d = d + 2
    return True


def parece_primo(n):
    if n < 4:
        return n > 1
    return pow(2, n - 1, n) == 1


def raiz_de_uno_en_uno(n):
    lado = 0
    while (lado + 1) * (lado + 1) <= n:
        lado = lado + 1
    return lado


def raiz_heron(n):
    lado = n
    while lado * lado > n:
        lado = (lado + n // lado) // 2
    return lado


def raiz_segura(n):
    if n < 0:
        raise ValueError("un número negativo no tiene raíz")
    bajo = 0
    alto = n + 1
    while alto - bajo > 1:
        medio = (bajo + alto) // 2
        if medio * medio <= n:
            bajo = medio
        else:
            alto = medio
    return bajo


def factorizar_sin_parar(n):
    factores = []
    d = 2
    while n > 1:
        if n % d == 0:
            factores.append(d)
            n = n // d
        else:
            d = d + 1
    return factores


def factorizar_de_golpe(n):
    factores = []
    d = 2
    while d * d <= n:
        while n % d == 0:
            factores.append(d)
            n = n // d
        d = d + 1
    if n > 1:
        factores.append(n)
    return factores


def factorizar_con_signo(n):
    factores = []
    if n < 0:
        factores.append(-1)
        n = -n
    d = 2
    while d * d <= n:
        if n % d == 0:
            factores.append(d)
            n = n // d
        else:
            d = d + 1
    if n > 1:
        factores.append(n)
    return factores


def factores_cercanos(n):
    medio = raiz(n)
    if medio * medio < n:
        medio = medio + 1
    lado = raiz(medio * medio - n)
    while medio * medio - lado * lado != n:
        medio = medio + 1
        lado = raiz(medio * medio - n)
    return [medio - lado, medio + lado]


def divisores_hasta_la_mitad(n):
    encontrados = []
    for d in range(1, n // 2 + 1):
        if n % d == 0:
            encontrados.append(d)
    encontrados.append(n)
    return encontrados


def divisores_con_while(n):
    encontrados = []
    d = 1
    while d <= n:
        if n % d == 0:
            encontrados.append(d)
        d = d + 1
    return encontrados


def divisores_segura(n):
    if n < 1:
        raise ValueError("tiene que ser mayor que 0")
    encontrados = []
    for d in range(1, n + 1):
        if n % d == 0:
            encontrados.append(d)
    return encontrados


def divisores_en_parejas(n):
    chicos = []
    grandes = []
    for d in range(1, raiz(n) + 1):
        if n % d == 0:
            chicos.append(d)
            if d != n // d:
                grandes = [n // d] + grandes
    return chicos + grandes


def criba_preguntando(n):
    primos = []
    for candidato in range(2, n + 1):
        d = 2
        while candidato % d != 0:
            d = d + 1
        if d == candidato:
            primos.append(candidato)
    return primos


def criba_en_dos_partes(n):
    tachado = [False] * (n + 1)
    for p in range(2, raiz(n) + 1):
        if not tachado[p]:
            for multiplo in range(p * p, n + 1, p):
                tachado[multiplo] = True
    primos = []
    for p in range(2, n + 1):
        if not tachado[p]:
            primos.append(p)
    return primos


def primos_entre(desde, hasta):
    tachado = [False] * (hasta - desde + 1)
    for p in criba(raiz(hasta)):
        primero = p * p
        if primero < desde:
            primero = (desde + p - 1) // p * p
        for multiplo in range(primero, hasta + 1, p):
            tachado[multiplo - desde] = True
    primos = []
    for n in range(desde, hasta + 1):
        if not tachado[n - desde]:
            primos.append(n)
    return primos


def a_base_desde_la_izquierda(n, base):
    peso = 1
    while peso * base <= n:
        peso = peso * base
    cifras = ""
    while peso > 0:
        cifras = cifras + "0123456789ABCDEF"[n // peso]
        n = n % peso
        peso = peso // base
    return cifras


def a_base_corta(n, base):
    cifras = ""
    while n:
        n, cifra = divmod(n, base)
        cifras = "0123456789ABCDEF"[cifra] + cifras
    return cifras


def a_base_con_cero(n, base):
    if n == 0:
        return "0"
    cifras = ""
    while n > 0:
        cifra = "0123456789ABCDEF"[n % base]
        cifras = cifra + cifras
        n = n // base
    return cifras


def a_base_con_signo(n, base):
    if n == 0:
        return "0"
    signo = ""
    if n < 0:
        signo = "-"
        n = -n
    cifras = ""
    while n > 0:
        cifra = "0123456789ABCDEF"[n % base]
        cifras = cifra + cifras
        n = n // base
    return signo + cifras


def a_base_segura(n, base):
    if base < 2:
        raise ValueError("hacen falta al menos dos cifras")
    if base > 16:
        raise ValueError("solo hay 16 cifras, de la 0 a la F")
    if n == 0:
        return "0"
    signo = ""
    if n < 0:
        signo = "-"
        n = -n
    cifras = ""
    while n > 0:
        cifra = "0123456789ABCDEF"[n % base]
        cifras = cifra + cifras
        n = n // base
    return signo + cifras


def evaluar_por_separado(coeficientes, x):
    total = 0
    exponente = len(coeficientes) - 1
    for c in coeficientes:
        for vez in range(exponente):
            c = c * x
        total = total + c
        exponente = exponente - 1
    return total


def evaluar_desde_el_final(coeficientes, x):
    total = 0
    peso = 1
    for c in reversed(coeficientes):
        total = total + c * peso
        peso = peso * x
    return total


def evaluar_con_exponentes(terminos, x):
    total = 0
    for coeficiente, exponente in terminos:
        total = total + coeficiente * potencia(x, exponente)
    return total


def pascal_camino_a_camino(filas):
    triangulo = []
    for n in range(filas):
        fila = [0] * (n + 1)
        for camino in range(2**n):
            derechas = 0
            queda = camino
            while queda > 0:
                derechas = derechas + queda % 2
                queda = queda // 2
            fila[derechas] = fila[derechas] + 1
        triangulo.append(fila)
    return triangulo


def pascal_con_ceros(filas):
    triangulo = []
    fila = [1]
    for n in range(filas):
        triangulo.append(fila)
        arriba = [0] + fila + [0]
        fila = []
        for k in range(n + 2):
            fila.append(arriba[k] + arriba[k + 1])
    return triangulo


def pascal_segura(filas):
    if filas < 0:
        raise ValueError("no hay triángulos con menos de 0 filas")
    triangulo = []
    for n in range(filas):
        fila = [1] * (n + 1)
        for k in range(1, n):
            fila[k] = triangulo[n - 1][k - 1] + triangulo[n - 1][k]
        triangulo.append(fila)
    return triangulo


def fila_sola(n):
    fila = [1]
    for k in range(1, n + 1):
        fila.append(fila[k - 1] * (n - k + 1) // k)
    return fila


def producto_escalar_emparejando(u, v):
    total = 0
    for a, b in zip(u, v, strict=True):
        total += a * b
    return total


def producto_con_distancias(u, v):
    largo_u = 0
    largo_v = 0
    separacion = 0
    for i in range(len(u)):
        largo_u += u[i] * u[i]
        largo_v += v[i] * v[i]
        separacion += (u[i] - v[i]) * (u[i] - v[i])
    return (largo_u + largo_v - separacion) // 2


def producto_escalar_seguro(u, v):
    if len(u) != len(v):
        raise ValueError("las dos listas tienen que ser igual de largas")
    total = 0
    for i in range(len(u)):
        total += u[i] * v[i]
    return total


def producto_escalar_sin_perder(u, v):
    total = 0
    falta = 0
    for i in range(len(u)):
        nuevo = u[i] * v[i] + falta
        suma = total + nuevo
        falta = nuevo - (suma - total)
        total = suma
    return total


def transpuesta_corta(a):
    nueva = []
    for columna in zip(*a, strict=True):
        nueva.append(list(columna))
    return nueva


def transpuesta_colocando(a):
    nueva = []
    for j in range(len(a[0])):
        nueva.append([0] * len(a))
    for i in range(len(a)):
        for j in range(len(a[0])):
            nueva[j][i] = a[i][j]
    return nueva


def transpuesta_revisada(a):
    for fila in a:
        if len(fila) != len(a[0]):
            raise ValueError("todas las filas tienen que medir lo mismo")
    nueva = []
    for j in range(len(a[0])):
        fila = []
        for i in range(len(a)):
            fila.append(a[i][j])
        nueva.append(fila)
    return nueva


def transpuesta_segura(a):
    if len(a) == 0:
        return []
    for fila in a:
        if len(fila) != len(a[0]):
            raise ValueError("todas las filas tienen que medir lo mismo")
    nueva = []
    for j in range(len(a[0])):
        fila = []
        for i in range(len(a)):
            fila.append(a[i][j])
        nueva.append(fila)
    return nueva


def producto_con_tres_bucles(a, b):
    resultado = []
    for i in range(len(a)):
        nueva = []
        for j in range(len(b[0])):
            total = 0
            for k in range(len(b)):
                total += a[i][k] * b[k][j]
            nueva.append(total)
        resultado.append(nueva)
    return resultado


def producto_por_filas(a, b):
    resultado = []
    for fila in a:
        nueva = [0] * len(b[0])
        for k in range(len(b)):
            if fila[k] != 0:
                for j in range(len(b[0])):
                    nueva[j] += fila[k] * b[k][j]
        resultado.append(nueva)
    return resultado


def producto_con_medidas(a, b):
    if len(a[0]) != len(b):
        raise ValueError(f"no encajan: a tiene {len(a[0])} columnas, y b, {len(b)} filas")
    columnas = transpuesta(b)
    resultado = []
    for fila in a:
        nueva = []
        for columna in columnas:
            nueva.append(producto_escalar(fila, columna))
        resultado.append(nueva)
    return resultado


def vida_con_ocho_vecinas(tablero):
    alto = len(tablero)
    ancho = len(tablero[0])
    alrededor = [(-1, -1), (-1, 0), (-1, 1), (0, -1), (0, 1), (1, -1), (1, 0), (1, 1)]
    nuevo = []
    for i in range(alto):
        fila = []
        for j in range(ancho):
            n = 0
            for f, c in alrededor:
                n += tablero[(i + f) % alto][(j + c) % ancho]
            if n == 3 or (n == 2 and tablero[i][j] == 1):
                fila.append(1)
            else:
                fila.append(0)
        nuevo.append(fila)
    return nuevo


def vida_por_sumas(tablero):
    cuadros = tablero
    for vez in range(2):
        sube = cuadros[1:] + cuadros[:1]
        baja = cuadros[-1:] + cuadros[:-1]
        cuadros = sumar(cuadros, sube)
        cuadros = sumar(cuadros, baja)
        cuadros = transpuesta(cuadros)
    nuevo = []
    for i in range(len(tablero)):
        fila = []
        for j in range(len(tablero[0])):
            n = cuadros[i][j] - tablero[i][j]
            if n == 3 or (n == 2 and tablero[i][j] == 1):
                fila.append(1)
            else:
                fila.append(0)
        nuevo.append(fila)
    return nuevo


def vida_con_borde(tablero):
    ancho = len(tablero[0])
    rodeado = [[0] * (ancho + 2)]
    for fila in tablero:
        rodeado.append([0] + fila + [0])
    rodeado.append([0] * (ancho + 2))
    nuevo = []
    for i in range(1, len(tablero) + 1):
        fila = []
        for j in range(1, ancho + 1):
            n = vecinos(rodeado, i, j)
            if n == 3 or (n == 2 and rodeado[i][j] == 1):
                fila.append(1)
            else:
                fila.append(0)
        nuevo.append(fila)
    return nuevo


def vida_repartiendo(tablero):
    alto = len(tablero)
    ancho = len(tablero[0])
    avisos = []
    for i in range(alto):
        avisos.append([0] * ancho)
    for i in range(alto):
        for j in range(ancho):
            if tablero[i][j] == 1:
                for f in range(i - 1, i + 2):
                    for c in range(j - 1, j + 2):
                        avisos[f % alto][c % ancho] += 1
                avisos[i][j] = avisos[i][j] - 1
    nuevo = []
    for i in range(alto):
        fila = []
        for j in range(ancho):
            n = avisos[i][j]
            if n == 3 or (n == 2 and tablero[i][j] == 1):
                fila.append(1)
            else:
                fila.append(0)
        nuevo.append(fila)
    return nuevo


def maximo_comparando_todos(lista):
    for i in range(len(lista)):
        superado = False
        for x in lista:
            if x > lista[i]:
                superado = True
        if not superado:
            return i
    return None


def maximo_por_eliminatorias(lista):
    quedan = list(range(len(lista)))
    while len(quedan) > 1:
        pasan = []
        for k in range(1, len(quedan), 2):
            uno = quedan[k - 1]
            otro = quedan[k]
            if lista[otro] > lista[uno]:
                pasan.append(otro)
            else:
                pasan.append(uno)
        if len(quedan) % 2 == 1:
            pasan.append(quedan[len(quedan) - 1])
        quedan = pasan
    return quedan[0]


def buscar_maximo_segun(lista, medida):
    if len(lista) == 0:
        return None
    mejor = 0
    for i in range(1, len(lista)):
        if medida(lista[i]) > medida(lista[mejor]):
            mejor = i
    return mejor


def buscar_maximo_con_huecos(lista):
    mejor = None
    for i in range(len(lista)):
        if lista[i] is not None:
            if mejor is None or lista[i] > lista[mejor]:
                mejor = i
    return mejor


def buscar_con_una_pregunta(lista, x):
    desde = 0
    hasta = len(lista)
    while desde < hasta:
        medio = (desde + hasta) // 2
        if lista[medio] < x:
            desde = medio + 1
        else:
            hasta = medio
    if desde < len(lista) and lista[desde] == x:
        return desde
    return None


def buscar_a_ojo(lista, x):
    desde = 0
    hasta = len(lista) - 1
    while desde <= hasta and lista[desde] <= x and x <= lista[hasta]:
        if lista[desde] == lista[hasta]:
            return desde
        parte = (x - lista[desde]) * (hasta - desde)
        lugar = desde + parte // (lista[hasta] - lista[desde])
        if lista[lugar] == x:
            return lugar
        elif lista[lugar] < x:
            desde = lugar + 1
        else:
            hasta = lugar - 1
    return None


def buscar_la_primera(lista, x):
    desde = 0
    hasta = len(lista) - 1
    lugar = None
    while desde <= hasta:
        medio = (desde + hasta) // 2
        if lista[medio] == x:
            lugar = medio
            hasta = medio - 1
        elif lista[medio] < x:
            desde = medio + 1
        else:
            hasta = medio - 1
    return lugar


def seleccion(lista):
    lista = list(lista)
    for i in range(len(lista) - 1):
        menor = i
        for j in range(i + 1, len(lista)):
            if lista[j] < lista[menor]:
                menor = j
        lista[i], lista[menor] = lista[menor], lista[i]
    return lista


def insercion_a_mitades(lista):
    mano = []
    for carta in lista:
        desde = 0
        hasta = len(mano)
        while desde < hasta:
            medio = (desde + hasta) // 2
            if mano[medio] <= carta:
                desde = medio + 1
            else:
                hasta = medio
        mano.insert(desde, carta)
    return mano


def insercion_a_saltos(lista):
    lista = list(lista)
    salto = len(lista) // 2
    while salto > 0:
        for i in range(salto, len(lista)):
            j = i
            while j >= salto and lista[j - salto] > lista[j]:
                lista[j - salto], lista[j] = lista[j], lista[j - salto]
                j = j - salto
        salto = salto // 2
    return lista


def insercion_alfabetica(palabras):
    parejas = []
    for palabra in palabras:
        clave = palabra.lower().replace("ñ", "n~")
        for cambio in ["áa", "ée", "íi", "óo", "úu", "üu"]:
            clave = clave.replace(cambio[0], cambio[1])
        parejas.append([clave, palabra])
    lista = []
    for clave, palabra in insercion(parejas):
        lista.append(palabra)
    return lista


def acumular_desde_cero(lista):
    sumas = []
    for hasta in range(len(lista) + 1):
        total = 0
        for i in range(hasta):
            total += lista[i]
        sumas.append(total)
    return sumas


def acumular_por_rondas(lista):
    sumas = [0] + lista
    salto = 1
    while salto < len(sumas):
        nuevas = sumas[:salto]
        for i in range(salto, len(sumas)):
            antes = sumas[i - salto]
            nuevas.append(antes + sumas[i])
        sumas = nuevas
        salto = salto * 2
    return sumas


def acumular_en_centimos(precios):
    sumas = [0]
    for x in precios:
        sumas.append(sumas[-1] + round(x * 100))
    return sumas


def mejor_tramo_probando_todos(lista):
    mejor = 0
    for desde in range(len(lista)):
        for hasta in range(desde, len(lista)):
            total = 0
            for i in range(desde, hasta + 1):
                total += lista[i]
            mejor = max(mejor, total)
    return mejor


def mejor_tramo_con_totales(lista):
    sumas = acumular(lista)
    mejor = 0
    for desde in range(len(sumas)):
        for hasta in range(desde + 1, len(sumas)):
            mejor = max(mejor, sumas[hasta] - sumas[desde])
    return mejor


def mejor_tramo_con_el_menor(lista):
    menor = 0
    total = 0
    mejor = 0
    for x in lista:
        total += x
        mejor = max(mejor, total - menor)
        menor = min(menor, total)
    return mejor


def mejor_tramo_con_alguno(lista):
    if len(lista) == 0:
        raise ValueError("hace falta al menos un número")
    mejor = lista[0]
    actual = lista[0]
    for x in lista[1:]:
        actual = max(actual + x, x)
        mejor = max(mejor, actual)
    return mejor


def mejor_racha(lista, normal):
    mejor = 0
    actual = 0
    for x in lista:
        actual = max(actual + x - normal, 0)
        mejor = max(mejor, actual)
    return mejor


def raiz_cifra_a_cifra(x, lado):
    paso = 1
    for _ in range(11):
        while lado * lado > x:
            lado = lado - paso
        while (lado + paso) * (lado + paso) <= x:
            lado = lado + paso
        paso = paso / 10
    return lado


def raiz_por_mitades(x, lado):
    bajo = 0
    while lado - bajo > 1e-10 * lado:
        medio = (bajo + lado) / 2
        if medio * medio <= x:
            bajo = medio
        else:
            lado = medio
    return lado


def heron_sin_margen(x, lado):
    lado = (lado + x / lado) / 2
    mejor = (lado + x / lado) / 2
    while mejor < lado:
        lado = mejor
        mejor = (lado + x / lado) / 2
    return lado


def heron_seguro(x, lado):
    if x < 0:
        raise ValueError("un número negativo no tiene raíz")
    if x == 0:
        return 0
    while abs(lado * lado - x) > 1e-10 * x:
        otro = x / lado
        lado = (lado + otro) / 2
    return lado


def cifras_de_un_decimal(num, den, cuantas):
    x = num / den
    cifras = ""
    for _ in range(cuantas):
        x = x * 2
        if x >= 1:
            cifras += "1"
            x = x - 1
        else:
            cifras += "0"
    return cifras


def cifras_de_una_vez(num, den, cuantas):
    entero = num * 2**cuantas // den
    cifras = a_base(entero, 2)
    return "0" * (cuantas - len(cifras)) + cifras


def cifras_con_entero(num, den, cuantas):
    signo = ""
    if num < 0:
        signo = "-"
        num = -num
    entero = "0"
    if num >= den:
        entero = a_base(num // den, 2)
    return signo + entero + "." + cifras_binarias(num % den, den, cuantas)


def biseccion_en_diez(f, a, b):
    while b - a > 1e-10:
        paso = (b - a) / 10
        b = a + paso
        while f(a) * f(b) > 0:
            a = b
            b = b + paso
    return (a + b) / 2


def biseccion_guardando(f, a, b):
    signo = f(a)
    while b - a > 1e-10:
        medio = (a + b) / 2
        valor = f(medio)
        if signo * valor <= 0:
            b = medio
        else:
            a = medio
            signo = valor
    return (a + b) / 2


def regla_falsa(f, a, b):
    en_a = f(a)
    en_b = f(b)
    margen = 1e-12 * abs(en_b - en_a)
    corte = a
    valor = en_a
    while abs(valor) > margen:
        corte = b - en_b * (b - a) / (en_b - en_a)
        valor = f(corte)
        if en_a * valor <= 0:
            b = corte
            en_b = valor
        else:
            a = corte
            en_a = valor
    return corte


def biseccion_con_signos(f, a, b):
    if f(a) * f(b) > 0:
        raise ValueError("en los dos extremos tiene el mismo signo")
    while b - a > 1e-10:
        medio = (a + b) / 2
        if f(a) * f(medio) <= 0:
            b = medio
        else:
            a = medio
    return (a + b) / 2


def biseccion_que_comprueba(f, a, b):
    antes = abs(f(a)) + abs(f(b))
    while b - a > 1e-10:
        medio = (a + b) / 2
        if f(a) * f(medio) <= 0:
            b = medio
        else:
            a = medio
    medio = (a + b) / 2
    if abs(f(medio)) > antes:
        raise ValueError("ahí la función salta, y no pasa por 0")
    return medio


def biseccion_sin_margen(f, a, b):
    medio = (a + b) / 2
    while a < medio < b:
        if f(a) * f(medio) <= 0:
            b = medio
        else:
            a = medio
        medio = (a + b) / 2
    return medio


def derivada_con_lados(f, x, h=1e-6):
    izquierda = (f(x) - f(x - h)) / h
    derecha = (f(x + h) - f(x)) / h
    if abs(derecha - izquierda) > 0.001 * (1 + abs(derecha)):
        raise ValueError("a cada lado sube de una forma distinta")
    return (izquierda + derecha) / 2


def derivada_en_proporcion(f, x, h=1e-6):
    h = h * max(1, abs(x))
    antes = f(x - h)
    despues = f(x + h)
    return (despues - antes) / (2 * h)


def derivada_acercando(f, x, h=1):
    antes = derivada(f, x, 2 * h)
    ahora = derivada(f, x, h)
    otra = derivada(f, x, h / 2)
    while abs(otra - ahora) < abs(ahora - antes):
        h = h / 2
        antes = ahora
        ahora = otra
        otra = derivada(f, x, h / 2)
    return ahora


def derivada_afinada(f, x, h=1e-3):
    gruesa = derivada(f, x, h)
    fina = derivada(f, x, h / 2)
    return fina + (fina - gruesa) / 3


def newton_sin_salirse(f, a, b):
    x = (a + b) / 2
    while b - a > 1e-10 and abs(f(x)) > 1e-10:
        if f(a) * f(x) <= 0:
            b = x
        else:
            a = x
        pendiente = derivada(f, x)
        if pendiente != 0:
            x = x - f(x) / pendiente
        if not a < x < b:
            x = (a + b) / 2
    return x


def newton_con_empujon(f, x):
    for _ in range(50):
        if abs(f(x)) < 1e-10:
            return x
        pendiente = derivada(f, x)
        if pendiente == 0:
            x = x + 0.1
        else:
            x = x - f(x) / pendiente
    return None


def newton_hasta_pararse(f, x):
    for _ in range(50):
        siguiente = x - f(x) / derivada(f, x)
        if abs(siguiente - x) <= 1e-12 * (1 + abs(siguiente)):
            return siguiente
        x = siguiente
    return None


def secante(f, x):
    antes = x + 0.001
    en_antes = f(antes)
    for _ in range(50):
        valor = f(x)
        if abs(valor) < 1e-10:
            return x
        corte = x - valor * (x - antes) / (valor - en_antes)
        antes = x
        en_antes = valor
        x = corte
    return None


def newton_guardando(f, x):
    for _ in range(50):
        valor = f(x)
        if abs(valor) < 1e-10:
            return x
        x = x - valor / derivada(f, x)
    return None


def area_con_rectangulos(f, a, b, n):
    ancho = (b - a) / n
    total = 0
    for i in range(n):
        x = a + i * ancho
        total += ancho * f(x)
    return total


def trapecio_sin_repetir(f, a, b, n):
    ancho = (b - a) / n
    total = (f(a) + f(b)) / 2
    for i in range(1, n):
        total += f(a + i * ancho)
    return ancho * total


def trapecio_afinando(f, a, b, n):
    antes = trapecio(f, a, b, n)
    ahora = trapecio(f, a, b, 2 * n)
    while abs(ahora - antes) > 1e-6 * abs(ahora):
        n = 2 * n
        antes = ahora
        ahora = trapecio(f, a, b, 2 * n)
    return ahora


def simpson_con_trapecios(f, a, b, n):
    gruesa = trapecio(f, a, b, n // 2)
    fina = trapecio(f, a, b, n)
    return fina + (fina - gruesa) / 3


def gauss_de_tres(f, a, b, n):
    ancho = (b - a) / n
    lado = ancho / 2 * 0.6**0.5
    total = 0
    for i in range(n):
        x = a + (i + 0.5) * ancho
        total += ancho * (5 * f(x - lado) + 8 * f(x) + 5 * f(x + lado)) / 18
    return total


def simpson_par(f, a, b, n):
    if n % 2 == 1:
        n = n + 1
    ancho = (b - a) / n
    total = f(a) + f(b)
    for i in range(1, n):
        if i % 2 == 1:
            total += 4 * f(a + i * ancho)
        else:
            total += 2 * f(a + i * ancho)
    return total * ancho / 3


def factorial_acumulando(n, hecho=1):
    if n == 0:
        return hecho
    return factorial_acumulando(n - 1, hecho * n)


def factorial_por_mitades(n, desde=1):
    if n < desde:
        return 1
    if n == desde:
        return n
    mitad = (desde + n) // 2
    return factorial_por_mitades(mitad, desde) * factorial_por_mitades(n, mitad + 1)


def factorial_con_bucle(n):
    total = 1
    for k in range(2, n + 1):
        total *= k
    return total


def factorial_comprobando(n):
    if n != int(n) or n < 0:
        raise ValueError("Hace falta un número entero, desde 0")
    if n == 0:
        return 1
    return n * factorial_comprobando(n - 1)


def hanoi_con_pila(n, desde, hasta, libre):
    movimientos = []
    pendientes = [[n, desde, hasta, libre]]
    while pendientes != []:
        n, desde, hasta, libre = pendientes.pop()
        if n == 1:
            movimientos.append(desde + hasta)
        elif n > 1:
            pendientes.append([n - 1, libre, hasta, desde])
            pendientes.append([1, desde, hasta, libre])
            pendientes.append([n - 1, desde, libre, hasta])
    return movimientos


def hanoi_si_hace_falta(n, desde, hasta, libre):
    if n == 0 or desde == hasta:
        return []
    movimientos = hanoi_si_hace_falta(n - 1, desde, libre, hasta)
    movimientos.append(desde + hasta)
    return movimientos + hanoi_si_hace_falta(n - 1, libre, hasta, desde)


def hanoi_girando(n, desde, hasta, libre):
    ruta = [desde, hasta, libre]
    if n % 2 == 0:
        ruta = [desde, libre, hasta]
    torres = [list(range(n + 1, 0, -1)), [n + 1], [n + 1]]
    movimientos = []
    chico = 0
    for turno in range(1, 2**n):
        if turno % 2 == 1:
            sale = chico
            chico = (chico + 1) % 3
            llega = chico
        else:
            sale = (chico + 1) % 3
            llega = (chico + 2) % 3
            if torres[sale][-1] > torres[llega][-1]:
                sale, llega = llega, sale
        torres[llega].append(torres[sale].pop())
        movimientos.append(ruta[sale] + ruta[llega])
    return movimientos


def hanoi_movimiento(k, n, desde, hasta, libre):
    medio = 2 ** (n - 1)
    if k == medio:
        return desde + hasta
    if k < medio:
        return hanoi_movimiento(k, n - 1, desde, libre, hasta)
    return hanoi_movimiento(k - medio, n - 1, libre, hasta, desde)


def permutaciones_insertando(lista):
    if len(lista) <= 1:
        return [lista]
    todas = []
    for orden in permutaciones_insertando(lista[1:]):
        for i in range(len(lista)):
            todas.append(orden[:i] + [lista[0]] + orden[i:])
    return todas


def permutaciones_una_tras_otra(lista):
    actual = sorted(lista)
    todas = [actual]
    while True:
        i = len(actual) - 2
        while i >= 0 and actual[i] >= actual[i + 1]:
            i -= 1
        if i < 0:
            return todas
        j = len(actual) - 1
        while actual[j] <= actual[i]:
            j -= 1
        actual = actual[:i] + [actual[j]] + sorted(actual[i:j] + actual[j + 1 :])
        todas.append(actual)


def permutaciones_sin_repetir(lista):
    if len(lista) <= 1:
        return [lista]
    todas = []
    for i in range(len(lista)):
        if lista[:i].count(lista[i]) == 0:
            resto = lista[:i] + lista[i + 1 :]
            for orden in permutaciones_sin_repetir(resto):
                todas.append([lista[i]] + orden)
    return todas


def permutacion_numero(k, lista):
    if lista == []:
        return []
    cada_una = factorial(len(lista) - 1)
    i = k // cada_una
    return [lista[i]] + permutacion_numero(k % cada_una, lista[:i] + lista[i + 1 :])


def subconjuntos_con_bucle(lista):
    todos = [[]]
    for x in reversed(lista):
        todos = todos + [[x] + elegidos for elegidos in todos]
    return todos


def subconjuntos_contando(lista):
    todos = []
    for numero in range(2 ** len(lista)):
        elegidos = []
        for x in reversed(lista):
            if numero % 2 == 1:
                elegidos = [x] + elegidos
            numero //= 2
        todos.append(elegidos)
    return todos


def subconjuntos_cambiando_una(lista):
    if lista == []:
        return [[]]
    sin = subconjuntos_cambiando_una(lista[1:])
    con = [[lista[0]] + elegidos for elegidos in reversed(sin)]
    return sin + con


def subconjuntos_sin_repetir(lista):
    if lista == []:
        return [[]]
    primera = lista[0]
    demas = [x for x in lista if x != primera]
    todos = []
    for cuantas in range(lista.count(primera) + 1):
        for elegidos in subconjuntos_sin_repetir(demas):
            todos.append([primera] * cuantas + elegidos)
    return todos


def subconjunto_numero(numero, lista):
    elegidos = []
    for x in reversed(lista):
        if numero % 2 == 1:
            elegidos = [x] + elegidos
        numero //= 2
    return elegidos


def determinante_comprobando(a):
    for fila in a:
        if len(fila) != len(a):
            raise ValueError("Hacen falta tantas filas como columnas")
    return determinante(a)


def determinante_exacto(a, decimales):
    veces = 10**decimales
    enteros = [[round(x * veces) for x in fila] for fila in a]
    return determinante(enteros) / veces ** len(a)


def determinante_condensando(a, antes=1):
    if len(a) == 1:
        return a[0][0]
    i = 0
    while i < len(a) and a[i][0] == 0:
        i += 1
    if i == len(a):
        return 0
    arriba = a[0]
    if i > 0:
        arriba = [a[0][j] + a[i][j] for j in range(len(a))]
    chica = []
    for fila in a[1:]:
        nueva = [arriba[0] * fila[j] - fila[0] * arriba[j] for j in range(1, len(a))]
        chica.append([x // antes for x in nueva])
    return determinante_condensando(chica, arriba[0])


def determinante_saltando_ceros(a):
    if len(a) == 1:
        return a[0][0]
    total = 0
    signo = 1
    for j in range(len(a)):
        if a[0][j] != 0:
            menor = [fila[:j] + fila[j + 1 :] for fila in a[1:]]
            total += signo * a[0][j] * determinante_saltando_ceros(menor)
        signo = -signo
    return total


def determinante_con_permutaciones(a):
    total = 0
    for orden in permutaciones(list(range(len(a)))):
        producto = 1
        for i in range(len(a)):
            producto *= a[i][orden[i]]
            for k in range(i):
                if orden[k] > orden[i]:
                    producto = -producto
        total += producto
    return total


def mergesort_de_uno_en_uno(lista):
    if len(lista) <= 1:
        return lista
    primero = lista[:1]
    demas = mergesort_de_uno_en_uno(lista[1:])
    return mezclar(primero, demas)


def mergesort_de_abajo_arriba(lista):
    if len(lista) <= 1:
        return lista
    trozos = []
    for x in lista:
        trozos.append([x])
    while len(trozos) > 1:
        if len(trozos) % 2 == 1:
            trozos.append([])
        juntos = []
        for i in range(0, len(trozos), 2):
            juntos.append(mezclar(trozos[i], trozos[i + 1]))
        trozos = juntos
    return trozos[0]


def mergesort_con_insercion(lista):
    if len(lista) <= 8:
        return insercion(lista)
    mitad = len(lista) // 2
    izquierda = mergesort_con_insercion(lista[:mitad])
    derecha = mergesort_con_insercion(lista[mitad:])
    return mezclar(izquierda, derecha)


def mergesort_mirando_antes(lista):
    if len(lista) <= 1:
        return lista
    mitad = len(lista) // 2
    izquierda = mergesort_mirando_antes(lista[:mitad])
    derecha = mergesort_mirando_antes(lista[mitad:])
    if izquierda[-1] <= derecha[0]:
        return izquierda + derecha
    return mezclar(izquierda, derecha)


def mergesort_segun(lista, medida):
    if len(lista) <= 1:
        return lista
    mitad = len(lista) // 2
    a = mergesort_segun(lista[:mitad], medida)
    b = mergesort_segun(lista[mitad:], medida)
    juntas = []
    i = 0
    j = 0
    while i < len(a) and j < len(b):
        if medida(a[i]) <= medida(b[j]):
            juntas.append(a[i])
            i += 1
        else:
            juntas.append(b[j])
            j += 1
    return juntas + a[i:] + b[j:]


def fibonacci_sin_apuntar(n):
    if n < 2:
        return n
    con_uno = fibonacci_sin_apuntar(n - 1)
    con_dos = fibonacci_sin_apuntar(n - 2)
    return con_uno + con_dos


def fibonacci_de_abajo_arriba(n):
    antes, ahora = 0, 1
    for _ in range(n):
        antes, ahora = ahora, antes + ahora
    return antes


def fibonacci_doblando(n, vistos):
    if n < 2:
        return n
    if n == 2:
        return 1
    if n not in vistos:
        mitad = n // 2
        a = fibonacci_doblando(mitad, vistos)
        b = fibonacci_doblando(mitad + 1, vistos)
        if n % 2 == 0:
            vistos[n] = a * (2 * b - a)
        else:
            vistos[n] = a * a + b * b
    return vistos[n]


def fibonacci_comprobando(n, vistos):
    if n < 0:
        raise ValueError("Los peldaños se cuentan desde 0")
    if n < 2:
        return n
    if n not in vistos:
        con_uno = fibonacci_comprobando(n - 1, vistos)
        con_dos = fibonacci_comprobando(n - 2, vistos)
        vistos[n] = con_uno + con_dos
    return vistos[n]


def fibonacci_por_tramos(n, vistos):
    for k in range(0, n, 100):
        fibonacci(k, vistos)
    return fibonacci(n, vistos)


def fibonacci_con_su_cuaderno(n):
    return fibonacci(n, {})


def particiones_sin_apuntar(n, mayor):
    if n == 0:
        return 1
    if n < 0 or mayor == 0:
        return 0
    con = particiones_sin_apuntar(n - mayor, mayor)
    sin = particiones_sin_apuntar(n, mayor - 1)
    return con + sin


def particiones_por_tamanos(n, mayor):
    formas = [1] + [0] * n
    for tamano in range(1, mayor + 1):
        for gente in range(tamano, n + 1):
            formas[gente] += formas[gente - tamano]
    return formas[n]


def particiones_de_euler(n):
    formas = [1]
    for gente in range(1, n + 1):
        total, signo, k = 0, 1, 1
        while k * (3 * k - 1) // 2 <= gente:
            total += signo * formas[gente - k * (3 * k - 1) // 2]
            if k * (3 * k + 1) // 2 <= gente:
                total += signo * formas[gente - k * (3 * k + 1) // 2]
            signo = -signo
            k += 1
        formas.append(total)
    return formas[n]


def particiones_comprobando(n, mayor, vistos):
    if n == 0:
        return 1
    if n < 0 or mayor <= 0:
        return 0
    if (n, mayor) not in vistos:
        con = particiones_comprobando(n - mayor, mayor, vistos)
        sin = particiones_comprobando(n, mayor - 1, vistos)
        vistos[n, mayor] = con + sin
    return vistos[n, mayor]


def monedas_la_mayor_primero(total, valores):
    cuantas = 0
    for valor in sorted(valores, reverse=True):
        cuantas += total // valor
        total = total % valor
    if total > 0:
        return math.inf
    return cuantas


def monedas_por_rondas(total, valores):
    vistas = {0: 0}
    ahora = [0]
    while total not in vistas and ahora != []:
        luego = []
        for cantidad in ahora:
            for valor in valores:
                nueva = cantidad + valor
                if nueva <= total and nueva not in vistas:
                    vistas[nueva] = vistas[cantidad] + 1
                    luego.append(nueva)
        ahora = luego
    if total in vistas:
        return vistas[total]
    return math.inf


def monedas_en_centimos(total, valores):
    centimos = [round(valor * 100) for valor in valores]
    return monedas(round(total * 100), centimos)


def monedas_de_una_vez(total, valores):
    mayor = max(valores)
    grandes = max(0, (total - mayor * mayor) // mayor)
    return grandes + monedas(total - grandes * mayor, valores)


def subsecuencia_sin_apuntar(a, b):
    if a == "" or b == "":
        return ""
    if a[-1] == b[-1]:
        return subsecuencia_sin_apuntar(a[:-1], b[:-1]) + a[-1]
    sin_a = subsecuencia_sin_apuntar(a[:-1], b)
    sin_b = subsecuencia_sin_apuntar(a, b[:-1])
    if len(sin_a) >= len(sin_b):
        return sin_a
    return sin_b


def subsecuencia_en_dos_filas(a, b):
    arriba = [""] * (len(b) + 1)
    for letra in a:
        fila = [""]
        for j in range(1, len(b) + 1):
            if letra == b[j - 1]:
                fila.append(arriba[j - 1] + letra)
            elif len(arriba[j]) >= len(fila[j - 1]):
                fila.append(arriba[j])
            else:
                fila.append(fila[j - 1])
        arriba = fila
    return arriba[-1]


def subsecuencia_sin_mayusculas(a, b):
    return subsecuencia(a.lower(), b.lower())


def subsecuencia_recortando(a, b):
    i = 0
    while i < min(len(a), len(b)) and a[i] == b[i]:
        i += 1
    comienzo, a, b = a[:i], a[i:], b[i:]
    k = 0
    while k < min(len(a), len(b)) and a[len(a) - 1 - k] == b[len(b) - 1 - k]:
        k += 1
    en_medio = subsecuencia(a[: len(a) - k], b[: len(b) - k])
    return comienzo + en_medio + a[len(a) - k :]


def distancia_sin_apuntar(a, b):
    if a == "" or b == "":
        return len(a) + len(b)
    if a[0] == b[0]:
        return distancia_sin_apuntar(a[1:], b[1:])
    quitar = distancia_sin_apuntar(a[1:], b)
    poner = distancia_sin_apuntar(a, b[1:])
    cambiar = distancia_sin_apuntar(a[1:], b[1:])
    return 1 + min(quitar, poner, cambiar)


def distancia_sin_tildes(a, b):
    a, b = a.lower(), b.lower()
    for con, sin in [("á", "a"), ("é", "e"), ("í", "i"), ("ó", "o"), ("ú", "u")]:
        a = a.replace(con, sin)
        b = b.replace(con, sin)
    return distancia(a, b)


def distancia_con_tabla(a, b):
    cuesta = [[0] * (len(b) + 1) for _ in range(len(a) + 1)]
    for i in range(len(a) + 1):
        for j in range(len(b) + 1):
            if i == 0 or j == 0:
                cuesta[i][j] = i + j
            elif a[i - 1] == b[j - 1]:
                cuesta[i][j] = cuesta[i - 1][j - 1]
            else:
                quitar = cuesta[i - 1][j]
                poner = cuesta[i][j - 1]
                cambiar = cuesta[i - 1][j - 1]
                cuesta[i][j] = 1 + min(quitar, poner, cambiar)
    return cuesta[-1][-1]


def distancia_con_tope(a, b, tope=2):
    if tope < 0:
        return math.inf
    if a == "" or b == "":
        faltan = len(a) + len(b)
        if faltan > tope:
            return math.inf
        return faltan
    if a[0] == b[0]:
        return distancia_con_tope(a[1:], b[1:], tope)
    quitar = distancia_con_tope(a[1:], b, tope - 1)
    poner = distancia_con_tope(a, b[1:], tope - 1)
    cambiar = distancia_con_tope(a[1:], b[1:], tope - 1)
    return 1 + min(quitar, poner, cambiar)


def sumar_fracciones(a, b, c, d):
    num = a * d + c * b
    den = b * d
    comun = mcd(num, den)
    return [num // comun, den // comun]


class FraccionPerezosa:
    def __init__(self, num, den):
        if den == 0:
            raise ZeroDivisionError("el denominador no puede ser 0")
        self.num = num
        self.den = den

    def __add__(self, otra):
        den = self.den * otra.den
        num = self.num * otra.den + otra.num * self.den
        return FraccionPerezosa(num, den)

    def simplificada(self):
        comun = mcd(self.num, self.den)
        return FraccionPerezosa(self.num // comun, self.den // comun)

    def __repr__(self):
        return f"{self.num}/{self.den}"


class FraccionConEnteros:
    def __init__(self, num, den):
        if den == 0:
            raise ZeroDivisionError("el denominador no puede ser 0")
        comun = mcd(num, den)
        self.num = num // comun
        self.den = den // comun

    def __add__(self, otra):
        if isinstance(otra, int):
            otra = FraccionConEnteros(otra, 1)
        den = self.den * otra.den
        num = self.num * otra.den + otra.num * self.den
        return FraccionConEnteros(num, den)

    def __repr__(self):
        return f"{self.num}/{self.den}"


class FraccionDeEnteros:
    def __init__(self, num, den):
        if not (isinstance(num, int) and isinstance(den, int)):
            raise TypeError("los dos tienen que ser enteros")
        if den == 0:
            raise ZeroDivisionError("el denominador no puede ser 0")
        comun = mcd(num, den)
        self.num = num // comun
        self.den = den // comun

    def __add__(self, otra):
        den = self.den * otra.den
        num = self.num * otra.den + otra.num * self.den
        return FraccionDeEnteros(num, den)

    def __repr__(self):
        return f"{self.num}/{self.den}"


class PolinomioLimpio:
    def __init__(self, coeficientes):
        self.coeficientes = list(coeficientes)
        while len(self.coeficientes) > 1 and self.coeficientes[0] == 0:
            self.coeficientes.pop(0)

    def __mul__(self, otro):
        largo = len(self.coeficientes) + len(otro.coeficientes) - 1
        total = [0] * largo
        for i, a in enumerate(self.coeficientes):
            for j, b in enumerate(otro.coeficientes):
                total[i + j] += a * b
        return PolinomioLimpio(total)

    def __repr__(self):
        return f"PolinomioLimpio({self.coeficientes})"


def multiplicar_de_golpe(p, q):
    mayor = max(p) * max(q) * min(len(p), len(q))
    sitio = 10 ** len(str(mayor))
    resultado = evaluar(p, sitio) * evaluar(q, sitio)
    total = []
    for _ in range(len(p) + len(q) - 1):
        total.append(resultado % sitio)
        resultado = resultado // sitio
    return total[::-1]


def multiplicar_por_columnas(p, q):
    total = []
    for k in range(len(p) + len(q) - 1):
        suma = 0
        for i in range(len(p)):
            if 0 <= k - i < len(q):
                suma += p[i] * q[k - i]
        total.append(suma)
    return total


def karatsuba(p, q):
    if len(p) == 1:
        return [p[0] * q[0]]
    mitad = len(p) // 2
    alto = karatsuba(p[:mitad], q[:mitad])
    bajo = karatsuba(p[mitad:], q[mitad:])
    de_p = [x + y for x, y in zip(p[:mitad], p[mitad:], strict=True)]
    de_q = [x + y for x, y in zip(q[:mitad], q[mitad:], strict=True)]
    juntos = karatsuba(de_p, de_q)
    total = [0] * (2 * len(p) - 1)
    for i in range(len(alto)):
        total[i] += alto[i]
        total[i + mitad] += juntos[i] - alto[i] - bajo[i]
        total[i + 2 * mitad] += bajo[i]
    return total


def dividir_recursivo(p, q):
    if len(p) < len(q):
        return [], p
    factor = p[0] / q[0]
    resto = list(p)
    for j, c in enumerate(q):
        resto[j] -= factor * c
    cociente, final = dividir_recursivo(resto[1:], q)
    return [factor] + cociente, final


def dividir_en_su_sitio(p, q):
    tabla = list(p)
    cuantos = len(p) - len(q) + 1
    for i in range(cuantos):
        tabla[i] = tabla[i] / q[0]
        for j in range(1, len(q)):
            tabla[i + j] -= tabla[i] * q[j]
    return tabla[:cuantos], tabla[cuantos:]


def dividir_sin_ceros(p, q):
    while len(q) > 1 and q[0] == 0:
        q = q[1:]
    return dividir(p, q)


def dividir_exacto(p, q):
    p = [Fraction(str(c)) for c in p]
    q = [Fraction(str(c)) for c in q]
    return dividir(p, q)


def interseccion_con_listas(a, b):
    comunes = []
    for x in a:
        for y in b:
            if x == y and x not in comunes:
                comunes.append(x)
    return comunes


def interseccion_ordenada(a, b):
    comunes = []
    i, j = 0, 0
    while i < len(a) and j < len(b):
        if a[i] == b[j]:
            comunes.append(a[i])
            i, j = i + 1, j + 1
        elif a[i] < b[j]:
            i += 1
        else:
            j += 1
    return comunes


def interseccion_de_filas(a, b):
    buscados = {tuple(fila) for fila in b}
    comunes = set()
    for fila in a:
        if tuple(fila) in buscados:
            comunes.add(tuple(fila))
    return comunes


def interseccion_en_orden(a, b):
    buscados = set(b)
    comunes = []
    for x in a:
        if x in buscados:
            comunes.append(x)
    return comunes


def clases_con_ejemplo(elementos, relacion):
    grupos = {}
    for x in elementos:
        suyo = x
        for ejemplo in grupos:
            if relacion(ejemplo, x):
                suyo = ejemplo
                break
        if suyo not in grupos:
            grupos[suyo] = set()
        grupos[suyo].add(x)
    return list(grupos.values())


def clases_por_etiqueta(elementos, etiqueta):
    grupos = {}
    for x in elementos:
        suya = etiqueta(x)
        if suya not in grupos:
            grupos[suya] = set()
        grupos[suya].add(x)
    return list(grupos.values())


def clases_revisadas(elementos, relacion):
    if not es_equivalencia(elementos, relacion):
        raise ValueError("con esa relación los grupos se pisarían")
    return clases(elementos, relacion)


def clases_en_cadena(elementos, relacion):
    grupos = []
    for x in elementos:
        suyo = {x}
        otros = []
        for grupo in grupos:
            if any(relacion(x, y) for y in grupo):
                suyo = suyo | grupo
            else:
                otros.append(grupo)
        grupos = otros + [suyo]
    return grupos


def determinante_de_lo_escrito(a):
    return determinante_rapido([[Fraction(str(x)) for x in fila] for fila in a])


def determinante_rapido_comprobando(a):
    if any(len(fila) != len(a) for fila in a):
        raise ValueError("tiene que tener tantas filas como columnas")
    return determinante_rapido(a)


def determinante_con_euclides(a):
    a = [list(fila) for fila in a]
    total = 1
    for i in range(len(a)):
        for k in range(i + 1, len(a)):
            while a[k][i] != 0:
                veces = a[i][i] // a[k][i]
                a[i] = [x - veces * y for x, y in zip(a[i], a[k], strict=True)]
                a[i], a[k] = a[k], a[i]
                total = -total
        total *= a[i][i]
    return total


def determinante_con_decimales(a):
    a = [list(fila) for fila in a]
    total = 1.0
    for i in range(len(a)):
        p = max(range(i, len(a)), key=lambda k: abs(a[k][i]))
        if a[p][i] == 0:
            return 0.0
        if p != i:
            a[i], a[p] = a[p], a[i]
            total = -total
        total *= a[i][i]
        for k in range(i + 1, len(a)):
            factor = a[k][i] / a[i][i]
            a[k] = [x - factor * y for x, y in zip(a[k], a[i], strict=True)]
    return total


def rango_con_margen(a, margen):
    a = [list(fila) for fila in a]
    rango = 0
    for j in range(len(a[0])):
        quedan = range(rango, len(a))
        p = max(quedan, key=lambda i: abs(a[i][j]), default=None)
        if p is not None and abs(a[p][j]) > margen:
            a[rango], a[p] = a[p], a[rango]
            for i in range(rango + 1, len(a)):
                factor = a[i][j] / a[rango][j]
                a[i] = [x - factor * y for x, y in zip(a[i], a[rango], strict=True)]
            rango += 1
    return rango


def rango_hacia_abajo(a):
    a = [[Fraction(x) for x in fila] for fila in a]
    rango = 0
    for j in range(len(a[0])):
        p = rango
        while p < len(a) and a[p][j] == 0:
            p += 1
        if p < len(a):
            a[rango], a[p] = a[p], a[rango]
            for i in range(rango + 1, len(a)):
                factor = a[i][j] / a[rango][j]
                a[i] = [x - factor * y for x, y in zip(a[i], a[rango], strict=True)]
            rango += 1
    return rango


def rango_de_una_en_una(a):
    base = {}
    for fila in a:
        fila = [Fraction(x) for x in fila]
        for j in range(len(fila)):
            if fila[j] != 0:
                if j not in base:
                    base[j] = fila
                    break
                factor = fila[j] / base[j][j]
                fila = [x - factor * y for x, y in zip(fila, base[j], strict=True)]
    return len(base)


def mejor_solucion(a, b):
    columnas = transpuesta(a)
    juntas = producto(columnas, a)
    totales = [producto_escalar(columna, b) for columna in columnas]
    return resolver(juntas, totales)


def resolver_hacia_atras(a, b):
    a = [[Fraction(x) for x in fila + [y]] for fila, y in zip(a, b, strict=True)]
    n = len(a)
    for i in range(n):
        p = i
        while a[p][i] == 0:
            p += 1
        a[i], a[p] = a[p], a[i]
        for k in range(i + 1, n):
            factor = a[k][i] / a[i][i]
            a[k] = [x - factor * y for x, y in zip(a[k], a[i], strict=True)]
    solucion = [0] * n
    for i in range(n - 1, -1, -1):
        falta = a[i][n]
        for j in range(i + 1, n):
            falta -= a[i][j] * solucion[j]
        solucion[i] = falta / a[i][i]
    return solucion


def resolver_por_vueltas(a, b, vueltas=50):
    x = [0] * len(b)
    for vuelta in range(vueltas):
        for i in range(len(a)):
            falta = b[i]
            for j in range(len(a)):
                if j != i:
                    falta -= a[i][j] * x[j]
            x[i] = falta / a[i][i]
    return x


def inversa_comprobando(a):
    if any(len(fila) != len(a) for fila in a):
        raise ValueError("tiene que tener tantas filas como columnas")
    return inversa(a)


def inversa_por_columnas(a):
    columnas = [resolver(a, unidad) for unidad in identidad(len(a))]
    return [list(fila) for fila in zip(*columnas, strict=True)]


def inversa_con_determinantes(a):
    n = len(a)
    d = determinante_rapido(a)
    total = []
    for i in range(n):
        fila = []
        for j in range(n):
            menor = [f[:i] + f[i + 1 :] for f in a[:j] + a[j + 1 :]]
            fila.append((-1) ** (i + j) * determinante_rapido(menor) / d)
        total.append(fila)
    return total


def potencia_con_vuelta(a, n):
    if n < 0:
        return potencia_matriz(inversa(a), -n)
    return potencia_matriz(a, n)


def potencia_matriz_de_una_en_una(a, n):
    total = identidad(len(a))
    for vez in range(n):
        total = producto(total, a)
    return total


def potencia_matriz_recursiva(a, n):
    if n == 0:
        return identidad(len(a))
    mitad = potencia_matriz_recursiva(a, n // 2)
    total = producto(mitad, mitad)
    if n % 2 == 1:
        total = producto(total, a)
    return total


def cesar_con_alfabeto(texto, clave, alfabeto="ABCDEFGHIJKLMNÑOPQRSTUVWXYZ"):
    for con, sin in zip("ÁÉÍÓÚÜ", "AEIOUU", strict=True):
        texto = texto.upper().replace(con, sin)
    cifrado = ""
    for letra in texto:
        if letra in alfabeto:
            letra = alfabeto[(alfabeto.index(letra) + clave) % len(alfabeto)]
        cifrado += letra
    return cifrado


def cesar_buscando(texto, clave):
    letras = "ABCDEFGHIJKLMNOPQRSTUVWXYZ"
    cifrado = ""
    for letra in texto:
        if letra in letras:
            letra = letras[(letras.index(letra) + clave) % 26]
        cifrado += letra
    return cifrado


def cesar_con_tabla(texto, clave):
    letras = "ABCDEFGHIJKLMNOPQRSTUVWXYZ"
    corte = clave % 26
    tabla = dict(zip(letras, letras[corte:] + letras[:corte], strict=True))
    return "".join([tabla.get(letra, letra) for letra in texto])


def euclides_ordenado(a, b):
    divisor, x, y = euclides_extendido(a, b)
    if divisor == 0:
        return 0, 0, 0
    if divisor < 0:
        divisor, x, y = -divisor, -x, -y
    if b == 0:
        return divisor, x, 0
    nueva = x % abs(b // divisor)
    return divisor, nueva, (divisor - a * nueva) // b


def euclides_extendido_recursivo(a, b):
    if b == 0:
        return a, 1, 0
    divisor, x, y = euclides_extendido_recursivo(b, a % b)
    return divisor, y, x - a // b * y


def euclides_probando(a, b):
    divisor = mcd(a, b)
    x = 0
    while (divisor - a * x) % b != 0:
        x += 1
    return divisor, x, (divisor - a * x) // b


def todas_las_que_valen(a, b, m):
    divisor = mcd(a, m)
    if b % divisor != 0:
        return []
    salto = m // divisor
    primera = b // divisor * inverso(a // divisor, salto) % salto
    return list(range(primera, m, salto))


def inverso_a_saltos(a, m):
    lugar = 0
    for saltos in range(1, m + 1):
        lugar = (lugar + a) % m
        if lugar == 1 % m:
            return saltos % m
    return None


def todos_los_inversos(p):
    inversos = [None, 1]
    for a in range(2, p):
        inversos.append(-(p // a) * inversos[p % a] % p)
    return inversos


def potencia_modular_completa(base, exp, m):
    if exp < 0:
        base, exp = inverso(base, m), -exp
        if base is None:
            raise ValueError("ese número no se puede deshacer en ese reloj")
    return potencia_modular(base, exp, m) % m


def potencia_y_resto(base, exp, m):
    total = 1
    for vez in range(exp):
        total *= base
    return total % m


def potencia_por_bits(base, exp, m):
    total = 1
    for cifra in bin(exp)[2:]:
        total = total * total % m
        if cifra == "1":
            total = total * base % m
    return total


def desde_restos_cualquiera(restos, modulos):
    x, salto = 0, 1
    for resto, modulo in zip(restos, modulos, strict=True):
        comun = mcd(salto, modulo)
        if (resto - x) % comun != 0:
            return None
        horas = modulo // comun
        saltos = (resto - x) // comun * pow(salto // comun, -1, horas) % horas
        x += salto * saltos
        salto *= horas
    return x


def desde_restos_a_saltos(restos, modulos):
    x, salto = 0, 1
    for resto, modulo in zip(restos, modulos, strict=True):
        while x % modulo != resto % modulo:
            x += salto
        salto *= modulo
    return x


def desde_restos_por_piezas(restos, modulos):
    todas = 1
    for modulo in modulos:
        todas *= modulo
    total = 0
    for resto, modulo in zip(restos, modulos, strict=True):
        otras = todas // modulo
        total += resto * otras * pow(otras, -1, modulo)
    return total % todas


def azar_por_arriba(semilla, cuantos, hasta):
    return [x * hasta // 2**31 for x in azar(semilla, cuantos)]


def azar_del_centro(semilla, cuantos):
    salida = []
    for vez in range(cuantos):
        semilla = semilla * semilla // 100 % 10000
        salida.append(semilla)
    return salida


def azar_mezclando(semilla, cuantos):
    salida = []
    for vez in range(cuantos):
        semilla ^= semilla * 2**13 % 2**32
        semilla ^= semilla // 2**17
        semilla ^= semilla * 2**5 % 2**32
        salida.append(semilla)
    return salida


def es_primo_fermat(n):
    if n < 4:
        return n > 1
    for base in (2, 3, 5, 7):
        if base < n and pow(base, n - 1, n) != 1:
            return False
    return True


def es_primo_al_azar(n):
    if n < 4:
        return n > 1
    if n % 2 == 0:
        return False
    for vez in range(20):
        if delata(random.randrange(2, n - 1), n):
            return False
    return True


def es_primo_seguro(n):
    if n >= 3317044064679887385961981:
        raise ValueError("con más de 24 cifras no está demostrado")
    if n < 4:
        return n > 1
    if n % 2 == 0:
        return False
    for testigo in (2, 3, 5, 7, 11, 13, 17, 19, 23, 29, 31, 37, 41):
        if testigo < n and delata(testigo, n):
            return False
    return True


def crear_claves_probando(p, q):
    n = p * q
    vuelta = (p - 1) * (q - 1)
    e = 3
    while math.gcd(e, vuelta) != 1:
        e += 2
    d = 1
    while e * d % vuelta != 1:
        d += 1
    return (n, e), (n, d)


def crear_claves_estandar(p, q):
    if p == q or not es_primo_probable(p) or not es_primo_probable(q):
        raise ValueError("hacen falta dos primos distintos")
    n = p * q
    vuelta = math.lcm(p - 1, q - 1)
    e = 65537
    d = pow(e, -1, vuelta)
    return (n, e), (n, d)


def cifrar_por_trozos(mensaje, publica):
    n, e = publica
    letras = mensaje.encode()
    cabe = (n.bit_length() - 1) // 8 - 1
    trozos = []
    for i in range(0, len(letras), cabe):
        delante = bytes([secrets.randbelow(255) + 1])
        numero = int.from_bytes(delante + letras[i : i + cabe])
        trozos.append(pow(numero, e, n))
    return trozos


def descifrar_por_trozos(trozos, privada):
    n, d = privada
    letras = b""
    for trozo in trozos:
        numero = pow(trozo, d, n)
        largo = (numero.bit_length() + 7) // 8
        letras += numero.to_bytes(largo)[1:]
    return letras.decode()


def equilibrados_con_lista(texto):
    pareja = {")": "(", "]": "[", "}": "{"}
    abiertos = []
    for letra in texto:
        if letra in "([{":
            abiertos.append(letra)
        elif letra in pareja:
            if not abiertos or abiertos.pop() != pareja[letra]:
                return False
    return not abiertos


def equilibrados_borrando(texto):
    quedan = "".join(letra for letra in texto if letra in "([{}])")
    antes = None
    while quedan != antes:
        antes = quedan
        for pareja in ("()", "[]", "{}"):
            quedan = quedan.replace(pareja, "")
    return quedan == ""


def equilibrados_en_codigo(texto):
    pareja = {")": "(", "]": "[", "}": "{"}
    abiertos = Pila()
    comillas = None
    for letra in texto:
        if comillas is not None:
            if letra == comillas:
                comillas = None
        elif letra in "\"'":
            comillas = letra
        elif letra in "([{":
            abiertos.poner(letra)
        elif letra in pareja:
            if len(abiertos) == 0 or abiertos.quitar() != pareja[letra]:
                return False
    return len(abiertos) == 0 and comillas is None


def quien_queda_con_lista(personas, cada):
    corro = list(personas)
    while len(corro) > 1:
        for vez in range(cada - 1):
            corro.append(corro.pop(0))
        corro.pop(0)
    return corro.pop(0)


def quien_queda_sin_corro(personas, cada):
    lugar = 0
    for cuantos in range(2, len(personas) + 1):
        lugar = (lugar + cada) % cuantos
    return personas[lugar]


def quien_queda_contando_mucho(personas, cada):
    corro = Cola(len(personas))
    for persona in personas:
        corro.poner(persona)
    while len(corro) > 1:
        for vez in range((cada - 1) % len(corro)):
            corro.poner(corro.quitar())
        corro.quitar()
    return corro.quitar()


class ColaQueCrece:
    def __init__(self, sitios=1):
        self.datos = [None] * sitios
        self.primero = 0
        self.cuantos = 0

    def poner(self, dato):
        if self.cuantos == len(self.datos):
            delante, detras = self.datos[self.primero :], self.datos[: self.primero]
            self.datos = delante + detras + [None] * max(self.cuantos, 1)
            self.primero = 0
        sitio = (self.primero + self.cuantos) % len(self.datos)
        self.datos[sitio] = dato
        self.cuantos += 1

    def quitar(self):
        if self.cuantos == 0:
            raise IndexError("la cola está vacía")
        dato = self.datos[self.primero]
        self.primero = (self.primero + 1) % len(self.datos)
        self.cuantos -= 1
        return dato

    def __len__(self):
        return self.cuantos


def ordenar_con_nodo_falso(numeros):
    falso = Nodo(None, None)
    for numero in numeros:
        antes = falso
        while antes.siguiente is not None and antes.siguiente.valor < numero:
            antes = antes.siguiente
        antes.siguiente = Nodo(numero, antes.siguiente)
    return desenlazar(falso.siguiente)


def ordenar_con_posiciones(numeros):
    siguiente = [None] * len(numeros)
    primero = None
    for nuevo in range(len(numeros)):
        antes, i = None, primero
        while i is not None and numeros[i] < numeros[nuevo]:
            antes, i = i, siguiente[i]
        siguiente[nuevo] = i
        if antes is None:
            primero = nuevo
        else:
            siguiente[antes] = nuevo
    salida, i = [], primero
    while i is not None:
        salida.append(numeros[i])
        i = siguiente[i]
    return salida


def ordenar_con_dedo(numeros):
    falso = Nodo(None, None)
    dedo = falso
    for numero in numeros:
        if dedo is not falso and numero < dedo.valor:
            dedo = falso
        while dedo.siguiente is not None and dedo.siguiente.valor < numero:
            dedo = dedo.siguiente
        dedo.siguiente = Nodo(numero, dedo.siguiente)
        dedo = dedo.siguiente
    return desenlazar(falso.siguiente)


def contar_buscando(palabras):
    pares = []
    for palabra in palabras:
        for par in pares:
            if par[0] == palabra:
                par[1] += 1
                break
        else:
            pares.append([palabra, 1])
    return pares


def contar_ordenando(palabras):
    pares = []
    for palabra in sorted(palabras):
        if pares and pares[-1][0] == palabra:
            pares[-1][1] += 1
        else:
            pares.append([palabra, 1])
    return pares


def contar_a_saltos(palabras, cuantas):
    casillas = [None] * cuantas
    for palabra in palabras:
        lugar = 0
        for letra in palabra:
            lugar = (lugar * 31 + ord(letra)) % cuantas
        while casillas[lugar] is not None and casillas[lugar][0] != palabra:
            lugar = (lugar + 1) % cuantas
        if casillas[lugar] is None:
            casillas[lugar] = [palabra, 0]
        casillas[lugar][1] += 1
    return [par for par in casillas if par is not None]


class TablaQueCrece:
    def __init__(self, cuantas=8):
        self.casillas = [[] for _ in range(cuantas)]
        self.cuantos = 0

    def casilla(self, clave):
        return self.casillas[hash(clave) % len(self.casillas)]

    def poner(self, clave, valor):
        casilla = self.casilla(clave)
        for par in casilla:
            if par[0] == clave:
                par[1] = valor
                return
        casilla.append([clave, valor])
        self.cuantos += 1
        if self.cuantos > len(self.casillas):
            pares = [par for casilla in self.casillas for par in casilla]
            self.casillas = [[] for _ in range(2 * len(self.casillas))]
            for par in pares:
                self.casilla(par[0]).append(par)

    def buscar(self, clave, si_no=None):
        for otra, valor in self.casilla(clave):
            if otra == clave:
                return valor
        return si_no


def contar_con_tabla_que_crece(cosas):
    tabla = TablaQueCrece()
    for cosa in cosas:
        lleva = tabla.buscar(cosa, 0)
        tabla.poner(cosa, lleva + 1)
    return [par for casilla in tabla.casillas for par in casilla]


def ordenar_con_arbol_bajando(numeros):
    arbol = ArbolBusqueda(numeros[0])
    for numero in numeros[1:]:
        rama = arbol
        while rama is not None and numero != rama.valor:
            encima = rama
            rama = rama.menor if numero < rama.valor else rama.mayor
        if rama is None:
            if numero < encima.valor:
                encima.menor = ArbolBusqueda(numero)
            else:
                encima.mayor = ArbolBusqueda(numero)
    return arbol.en_orden()


def ordenar_con_mitades(numeros):
    puestos = []
    for numero in numeros:
        desde, hasta = 0, len(puestos)
        while desde < hasta:
            medio = (desde + hasta) // 2
            if puestos[medio] < numero:
                desde = medio + 1
            else:
                hasta = medio
        if desde == len(puestos) or puestos[desde] != numero:
            puestos.insert(desde, numero)
    return puestos


def ordenar_con_arbol_barajando(numeros):
    if len(numeros) == 0:
        return []
    barajados = list(numeros)
    random.shuffle(barajados)
    arbol = ArbolBusqueda(barajados[0])
    veces = {}
    for numero in barajados:
        arbol.insertar(numero)
        veces[numero] = veces.get(numero, 0) + 1
    return [numero for numero in arbol.en_orden() for vez in range(veces[numero])]


def los_menores_ordenando(numeros, cuantos):
    return sorted(numeros)[:cuantos]


def los_menores_de_paso(numeros, cuantos):
    guardados = Monticulo()
    for numero in numeros:
        if len(guardados) < cuantos:
            guardados.poner(-numero)
        elif cuantos > 0 and -numero > guardados.datos[0]:
            guardados.quitar()
            guardados.poner(-numero)
    salida = []
    while len(guardados) > 0:
        salida.append(-guardados.quitar())
    return salida[::-1]


def atender_por_llegada(personas):
    espera = Monticulo()
    for llegada, (urgencia, nombre) in enumerate(personas):
        espera.poner((urgencia, llegada, nombre))
    salida = []
    while len(espera) > 0:
        urgencia, llegada, nombre = espera.quitar()
        salida.append(nombre)
    return salida


def reinas_probando(n):
    for tablero in permutaciones(list(range(n))):
        if all(cabe(tablero[:fila], tablero[fila]) for fila in range(n)):
            return tablero
    return None


def reinas_apuntando(n, puestas, ocupadas):
    fila = len(puestas)
    if fila == n:
        return puestas
    for columna in range(n):
        suyas = {("columna", columna), ("suma", fila + columna), ("resta", fila - columna)}
        if len(suyas & ocupadas) == 0:
            tablero = reinas_apuntando(n, puestas + [columna], ocupadas | suyas)
            if tablero is not None:
                return tablero
    return None


def reinas_revisando(n, puestas):
    for fila in range(len(puestas)):
        if not cabe(puestas[:fila], puestas[fila]):
            return None
    return reinas(n, puestas)


def ataques(puestas, fila, columna):
    cuantos = 0
    for otra in range(len(puestas)):
        if otra != fila:
            if puestas[otra] == columna or abs(puestas[otra] - columna) == abs(fila - otra):
                cuantos += 1
    return cuantos


def reinas_arreglando(n, semilla):
    azar = random.Random(semilla)
    while True:
        puestas = [azar.randrange(n) for _ in range(n)]
        for _ in range(10 * n):
            malas = [fila for fila in range(n) if ataques(puestas, fila, puestas[fila]) > 0]
            if len(malas) == 0:
                return puestas
            fila = azar.choice(malas)
            cuentas = [ataques(puestas, fila, columna) for columna in range(n)]
            menos = min(cuentas)
            puestas[fila] = azar.choice([c for c in range(n) if cuentas[c] == menos])


def grafo_buscando(conexiones):
    red = {}
    for pareja in conexiones:
        for quien in pareja:
            if quien not in red:
                red[quien] = []
                for uno, otro in conexiones:
                    if uno == quien:
                        red[quien].append(otro)
                    if otro == quien:
                        red[quien].append(uno)
    return red


def grafo_en_tabla(conexiones):
    nombres = []
    for pareja in conexiones:
        for nombre in pareja:
            if nombre not in nombres:
                nombres.append(nombre)
    tabla = [[0] * len(nombres) for _ in nombres]
    for uno, otro in conexiones:
        fila, columna = nombres.index(uno), nombres.index(otro)
        tabla[fila][columna] = tabla[columna][fila] = 1
    return nombres, tabla


def grafo_sin_repetir(conexiones):
    red = {}
    for uno, otro in conexiones:
        red.setdefault(uno, set()).add(otro)
        red.setdefault(otro, set()).add(uno)
    return red


def grafo_con_todos(nombres, conexiones):
    red = {nombre: [] for nombre in nombres}
    for uno, otro in conexiones:
        red[uno].append(otro)
        red[otro].append(uno)
    return red


def distancias_por_dias(red, inicio):
    lejos = {inicio: 0}
    hoy = [inicio]
    while len(hoy) > 0:
        manana = []
        for actual in hoy:
            for vecino in red[actual]:
                if vecino not in lejos:
                    lejos[vecino] = lejos[actual] + 1
                    manana.append(vecino)
        hoy = manana
    return lejos


def distancias_corrigiendo(red, inicio):
    lejos = {inicio: 0}
    cambia = True
    while cambia:
        cambia = False
        for uno in red:
            for otro in red[uno]:
                if uno in lejos and lejos[uno] + 1 < lejos.get(otro, math.inf):
                    lejos[otro] = lejos[uno] + 1
                    cambia = True
    return lejos


def distancia_por_los_dos_lados(red, inicio, fin):
    if inicio == fin:
        return 0
    vistos, otros = {inicio}, {fin}
    borde, otro_borde = {inicio}, {fin}
    pasos = 0
    while len(borde) > 0 and len(otro_borde) > 0:
        if len(borde) > len(otro_borde):
            vistos, otros = otros, vistos
            borde, otro_borde = otro_borde, borde
        nuevos = set()
        for actual in borde:
            nuevos = nuevos | set(red[actual])
        borde = nuevos - vistos
        pasos += 1
        if len(borde & otros) > 0:
            return pasos
        vistos = vistos | borde
    return None


def distancias_de_ida(red, inicio):
    completa = dict(red)
    for punto in red:
        for vecino in red[punto]:
            completa.setdefault(vecino, [])
    return distancias(completa, inicio)


def recorrer_en_lista(red, inicio):
    return list(recorrer(red, inicio))


def recorrer_en_anchura(red, inicio):
    vistos = set()
    pendientes = Cola(1 + sum(len(red[sitio]) for sitio in red))
    pendientes.poner(inicio)
    while len(pendientes) > 0:
        actual = pendientes.quitar()
        if actual not in vistos:
            vistos.add(actual)
            yield actual
            for vecino in red[actual]:
                pendientes.poner(vecino)


def recorrer_llamandose(red, actual, vistos):
    vistos.add(actual)
    yield actual
    for vecino in red[actual]:
        if vecino not in vistos:
            yield from recorrer_llamandose(red, vecino, vistos)


def componentes_pintando(red):
    color = {}
    for punto in red:
        color[punto] = len(color)
    cambia = True
    while cambia:
        cambia = False
        for punto in red:
            for vecino in red[punto]:
                if color[punto] < color[vecino]:
                    color[vecino] = color[punto]
                    cambia = True
    grupos = {}
    for punto in red:
        grupos.setdefault(color[punto], set()).add(punto)
    return list(grupos.values())


def componentes_uniendo(red):
    suyo = {punto: {punto} for punto in red}
    for punto in red:
        for vecino in red[punto]:
            if vecino not in suyo[punto]:
                chico, grande = sorted([suyo[punto], suyo[vecino]], key=len)
                grande |= chico
                for otro in chico:
                    suyo[otro] = grande
    grupos = []
    vistos = set()
    for punto in red:
        if punto not in vistos:
            grupos.append(suyo[punto])
            vistos |= suyo[punto]
    return grupos


def componentes_ida_y_vuelta(red):
    al_reves = {punto: [] for punto in red}
    for punto in red:
        for vecino in red[punto]:
            al_reves[vecino].append(punto)
    grupos = []
    vistos = set()
    for punto in red:
        if punto not in vistos:
            grupo = set(recorrer(red, punto)) & set(recorrer(al_reves, punto))
            grupos.append(grupo)
            vistos |= grupo
    return grupos


def dijkstra_sin_monton(red, inicio):
    lejos = {}
    apuntados = {inicio: 0}
    while len(apuntados) > 0:
        actual = min(apuntados, key=lambda pueblo: apuntados[pueblo])
        lejos[actual] = apuntados.pop(actual)
        for vecino, minutos in red[actual].items():
            if vecino not in lejos:
                total = lejos[actual] + minutos
                apuntados[vecino] = min(total, apuntados.get(vecino, total))
    return lejos


def dijkstra_corrigiendo(red, inicio):
    lejos = {inicio: 0}
    for vuelta in range(len(red) + 1):
        cambia = False
        for uno in red:
            for otro, minutos in red[uno].items():
                if uno in lejos and lejos[uno] + minutos < lejos.get(otro, math.inf):
                    lejos[otro] = lejos[uno] + minutos
                    cambia = True
        if not cambia:
            return lejos
    raise ValueError("hay una vuelta que siempre mejora")


def dijkstra_hacia(red, inicio, fin, falta):
    mejor = {}
    pendientes = Monticulo()
    pendientes.poner((falta(inicio), 0, inicio))
    while len(pendientes) > 0:
        parece, total, actual = pendientes.quitar()
        if actual == fin:
            return total
        if total < mejor.get(actual, math.inf):
            mejor[actual] = total
            for vecino, minutos in red[actual].items():
                pendientes.poner((total + minutos + falta(vecino), total + minutos, vecino))
    return None


def dijkstra_minuto_a_minuto(red, inicio):
    lejos = {}
    llegan = {0: [inicio]}
    minuto = 0
    while len(llegan) > 0:
        for actual in llegan.pop(minuto, []):
            if actual not in lejos:
                lejos[actual] = minuto
                for vecino, minutos in red[actual].items():
                    llegan.setdefault(minuto + minutos, []).append(vecino)
        minuto += 1
    return lejos


def calcular_por_vueltas(texto):
    trozos = texto.split()
    while "(" in trozos:
        fin = trozos.index(")")
        inicio = max(i for i in range(fin) if trozos[i] == "(")
        dentro = " ".join(trozos[inicio + 1 : fin])
        trozos = trozos[:inicio] + [str(calcular_por_vueltas(dentro))] + trozos[fin + 1 :]
    for vuelta in [["*", "/"], ["+", "-"]]:
        i = 1
        while i < len(trozos):
            if trozos[i] in vuelta:
                a, b = float(trozos[i - 1]), float(trozos[i + 1])
                trozos = trozos[: i - 1] + [str(operar(a, trozos[i], b))] + trozos[i + 2 :]
            else:
                i += 2
    return float(trozos[0])


def calcular_partiendo(texto):
    fuerza = {"+": 1, "-": 1, "*": 2, "/": 2}
    trozos = texto.split()
    dentro, corte, menor = 0, None, 2
    for i, trozo in enumerate(trozos):
        if trozo == "(":
            dentro += 1
        elif trozo == ")":
            dentro -= 1
        elif dentro == 0 and trozo in fuerza and fuerza[trozo] <= menor:
            corte, menor = i, fuerza[trozo]
    if len(trozos) == 1:
        return float(texto)
    if corte is None:
        return calcular_partiendo(" ".join(trozos[1:-1]))
    a = calcular_partiendo(" ".join(trozos[:corte]))
    b = calcular_partiendo(" ".join(trozos[corte + 1 :]))
    return operar(a, trozos[corte], b)


def calcular_sin_espacios(texto):
    for signo in "()+-*/":
        texto = texto.replace(signo, f" {signo} ")
    return calcular(texto)


def calcular_con_aviso(texto):
    abiertos = 0
    toca_numero = True
    for trozo in texto.split():
        va_detras = trozo in (")", "+", "-", "*", "/")
        if va_detras == toca_numero:
            raise ValueError(f"aquí no puede ir {trozo}")
        if trozo == "(":
            abiertos += 1
        elif trozo == ")":
            abiertos -= 1
        else:
            toca_numero = not toca_numero
        if abiertos < 0:
            raise ValueError("se cierra un paréntesis que no está abierto")
    if toca_numero or abiertos > 0:
        raise ValueError("está a medias")
    return calcular(texto)


def leer_partiendo(texto):
    fuerza = {"+": 1, "*": 2}
    trozos = texto.split()
    dentro, corte, menor = 0, None, 2
    for i, trozo in enumerate(trozos):
        if trozo == "(":
            dentro += 1
        elif trozo == ")":
            dentro -= 1
        elif dentro == 0 and trozo in fuerza and fuerza[trozo] <= menor:
            corte, menor = i, fuerza[trozo]
    if len(trozos) == 1:
        return texto if texto.isalpha() else int(texto)
    if corte is None:
        return leer_partiendo(" ".join(trozos[1:-1]))
    clase = Suma if menor == 1 else Producto
    return clase(
        leer_partiendo(" ".join(trozos[:corte])),
        leer_partiendo(" ".join(trozos[corte + 1 :])),
    )


def leer_en_listas(texto):
    fuerza = {"(": 0, ")": 1, "+": 2, "*": 3}
    partes, signos = [], []
    for trozo in f"( {texto} )".split():
        if trozo not in fuerza:
            partes.append(trozo if trozo.isalpha() else int(trozo))
        elif trozo == "(":
            signos.append(trozo)
        else:
            while fuerza[signos[-1]] >= fuerza[trozo]:
                b, a = partes.pop(), partes.pop()
                partes.append([a, signos.pop(), b])
            if trozo == ")":
                signos.pop()
            else:
                signos.append(trozo)
    return partes.pop()


def escribir_formula(e):
    if not isinstance(e, Operacion):
        return str(e)
    lados = []
    for lado in e.a, e.b:
        texto = escribir_formula(lado)
        if isinstance(e, Producto) and isinstance(lado, Suma):
            texto = f"( {texto} )"
        lados.append(texto)
    return f" {e.signo} ".join(lados)


def leer_con_restas(texto):
    return leer_formula(texto.replace(" - ", " + -1 * "))


def derivar_con_match(e, x):
    match e:
        case Suma(a=a, b=b):
            return Suma(derivar_con_match(a, x), derivar_con_match(b, x))
        case Producto(a=a, b=b):
            una = Producto(derivar_con_match(a, x), b)
            otra = Producto(a, derivar_con_match(b, x))
            return Suma(una, otra)
        case _:
            return 1 if e == x else 0


def cambio_de_cerca(e, x, donde):
    poco = 0.001
    antes = calcular(str(e).replace(x, str(donde - poco)))
    despues = calcular(str(e).replace(x, str(donde + poco)))
    return (despues - antes) / (2 * poco)


def valor_y_cambio(e, x, valores):
    if isinstance(e, str):
        return valores[e], 1 if e == x else 0
    if isinstance(e, int):
        return e, 0
    a, cambia_a = valor_y_cambio(e.a, x, valores)
    b, cambia_b = valor_y_cambio(e.b, x, valores)
    if isinstance(e, Suma):
        return a + b, cambia_a + cambia_b
    return a * b, cambia_a * b + a * cambia_b


def derivar_con_aviso(e, x):
    if isinstance(e, str) and not e.isalpha():
        raise ValueError("esto es un texto: primero hay que leerlo con leer_formula")
    return derivar(e, x)


def simplificar_por_vueltas(e):
    if not isinstance(e, Operacion):
        return e
    if isinstance(e.a, int) and isinstance(e.b, int):
        return operar(e.a, e.signo, e.b)
    if isinstance(e, Producto) and 0 in (e.a, e.b):
        return 0
    nada = 0 if isinstance(e, Suma) else 1
    if e.a == nada:
        return simplificar_por_vueltas(e.b)
    if e.b == nada:
        return simplificar_por_vueltas(e.a)
    nueva = type(e)(simplificar_por_vueltas(e.a), simplificar_por_vueltas(e.b))
    if str(nueva) == str(e):
        return e
    return simplificar_por_vueltas(nueva)


def simplificar_con_reglas(e):
    if not isinstance(e, Operacion):
        return e
    a, b = simplificar_con_reglas(e.a), simplificar_con_reglas(e.b)
    if isinstance(a, int) and isinstance(b, int):
        return operar(a, e.signo, b)
    reglas = [
        (0, "+", "?", b),
        ("?", "+", 0, a),
        (1, "*", "?", b),
        ("?", "*", 1, a),
        (0, "*", "?", 0),
        ("?", "*", 0, 0),
    ]
    for izquierda, signo, derecha, queda in reglas:
        if e.signo == signo and izquierda in ("?", a) and derecha in ("?", b):
            return queda
    return type(e)(a, b)


def simplificar_numeros_delante(e):
    if not isinstance(e, Operacion):
        return e
    numero = 0 if isinstance(e, Suma) else 1
    otras = []
    por_ver = [type(e)(simplificar_numeros_delante(e.a), simplificar_numeros_delante(e.b))]
    while len(por_ver) > 0:
        parte = por_ver.pop()
        if type(parte) is type(e):
            por_ver += [parte.b, parte.a]
        elif isinstance(parte, int):
            numero = operar(numero, e.signo, parte)
        else:
            otras.append(parte)
    junta = numero
    for otra in otras:
        junta = type(e)(junta, otra)
    return simplificar(junta)


def en_potencias(e, x):
    if not isinstance(e, Operacion):
        return [1, 0] if e == x else [e]
    a, b = en_potencias(e.a, x), en_potencias(e.b, x)
    if isinstance(e, Producto):
        total = (Polinomio(a) * Polinomio(b)).coeficientes
    else:
        largo = max(len(a), len(b))
        a, b = [0] * (largo - len(a)) + a, [0] * (largo - len(b)) + b
        total = [suyo + otro for suyo, otro in zip(a, b, strict=True)]
    while len(total) > 1 and total[0] == 0:
        total = total[1:]
    return total


def barajar_a_lo_loco(lista, semilla=None):
    suerte = random.Random(semilla)
    lista = list(lista)
    for i in range(len(lista)):
        j = suerte.randrange(len(lista))
        lista[i], lista[j] = lista[j], lista[i]
    return lista


def barajar_ordenando(lista, semilla=None):
    suerte = random.Random(semilla)

    def numero(carta):
        return suerte.random()

    return sorted(lista, key=numero)


def barajar_en_secreto(lista):
    lista = list(lista)
    for i in range(len(lista) - 1, 0, -1):
        j = secrets.randbelow(i + 1)
        lista[i], lista[j] = lista[j], lista[i]
    return lista


def barajar_repartiendo(lista, semilla=None):
    suerte = random.Random(semilla)
    sitios = []
    for suya in sorted(set(lista)):
        hueco = 1 / lista.count(suya)
        primera = hueco * suerte.random()
        for i in range(lista.count(suya)):
            sitios.append((primera + i * hueco, suya))
    return [suya for sitio, suya in sorted(sitios)]


def quickselect_con_el_primero(lista, k):
    quedan = list(lista)
    while quedan:
        pivote = quedan[0]
        menores = [x for x in quedan if x < pivote]
        iguales = [x for x in quedan if x == pivote]
        if k < len(menores):
            quedan = menores
        elif k < len(menores) + len(iguales):
            return pivote
        else:
            quedan = [x for x in quedan if x > pivote]
            k -= len(menores) + len(iguales)
    raise IndexError("no hay nadie en ese puesto")


def quickselect_en_su_sitio(lista, k, semilla=None):
    suerte = random.Random(semilla)
    lista = list(lista)
    desde, hasta = 0, len(lista) - 1
    while desde < hasta:
        j = suerte.randrange(desde, hasta + 1)
        lista[j], lista[hasta] = lista[hasta], lista[j]
        corte = desde
        for i in range(desde, hasta):
            if lista[i] < lista[hasta]:
                lista[i], lista[corte] = lista[corte], lista[i]
                corte += 1
        lista[corte], lista[hasta] = lista[hasta], lista[corte]
        if k < corte:
            hasta = corte - 1
        elif k > corte:
            desde = corte + 1
        else:
            return lista[k]
    return lista[k]


def quickselect_seguro(lista, k):
    if len(lista) <= 5:
        return sorted(lista)[k]
    grupos = [lista[i : i + 5] for i in range(0, len(lista), 5)]
    medios = [sorted(grupo)[len(grupo) // 2] for grupo in grupos]
    pivote = quickselect_seguro(medios, len(medios) // 2)
    menores = [x for x in lista if x < pivote]
    iguales = [x for x in lista if x == pivote]
    if k < len(menores):
        return quickselect_seguro(menores, k)
    if k < len(menores) + len(iguales):
        return pivote
    mayores = [x for x in lista if x > pivote]
    return quickselect_seguro(mayores, k - len(menores) - len(iguales))


def quickselect_por(lista, k, medida, semilla=None):
    suerte = random.Random(semilla)
    quedan = list(lista)
    while quedan:
        pivote = suerte.choice(quedan)
        menores = [x for x in quedan if medida(x) < medida(pivote)]
        iguales = [x for x in quedan if medida(x) == medida(pivote)]
        if k < len(menores):
            quedan = menores
        elif k < len(menores) + len(iguales):
            return pivote
        else:
            quedan = [x for x in quedan if medida(x) > medida(pivote)]
            k -= len(menores) + len(iguales)
    raise IndexError("no hay nadie en ese puesto")


def quickselect_sin_huecos(lista, k, semilla=None):
    datos = [x for x in lista if not math.isnan(x)]
    return quickselect(datos, k, semilla)


def estimar_pi_con_margen(puntos, semilla=None):
    valor = estimar_pi(puntos, semilla)
    parte = valor / 4
    margen = 8 * (parte * (1 - parte) / puntos) ** 0.5
    return valor, margen


def estimar_pi_repartiendo(puntos, semilla=None):
    suerte = random.Random(semilla)
    lado = raiz(puntos)
    dentro = 0
    for fila in range(lado):
        for columna in range(lado):
            x = (columna + suerte.random()) / lado
            y = (fila + suerte.random()) / lado
            if x * x + y * y <= 1:
                dentro += 1
    return 4 * dentro / lado**2


def estimar_pi_en_rejilla(puntos):
    lado = raiz(puntos)
    dentro = 0
    for fila in range(lado):
        for columna in range(lado):
            x = (columna + 0.5) / lado
            y = (fila + 0.5) / lado
            if x * x + y * y <= 1:
                dentro += 1
    return 4 * dentro / lado**2


def estimar_pi_por_alturas(puntos, semilla=None):
    suerte = random.Random(semilla)
    suma = 0
    for _ in range(puntos):
        x = suerte.random()
        suma += (1 - x * x) ** 0.5
    return 4 * suma / puntos


def resumir_con_cuadrados(datos):
    suma, cuadrados = 0, 0
    for x in datos:
        suma += x
        cuadrados += x * x
    media = suma / len(datos)
    desviacion = (cuadrados / len(datos) - media**2) ** 0.5
    mediana = quickselect(datos, len(datos) // 2)
    return media, desviacion, mediana


def resumir_al_vuelo(datos):
    media, lejos = 0, 0
    for cuantos, x in enumerate(datos, start=1):
        antes = x - media
        media += antes / cuantos
        lejos += antes * (x - media)
    return media, (lejos / cuantos) ** 0.5


def resumir_con_pares(datos):
    media, desviacion, mediana = resumir(datos)
    otra = quickselect(datos, (len(datos) - 1) // 2)
    return media, desviacion, (mediana + otra) / 2


def media_recortada(datos, fuera):
    quedan = sorted(datos)[fuera : len(datos) - fuera]
    return sum(quedan) / len(quedan)


def paseo_de_golpe(pasos, semilla=None):
    suerte = random.Random(semilla)
    monedas = [suerte.choice([-1, 1]) for _ in range(pasos)]
    return list(accumulate(monedas, initial=0))


def donde_acaba(pasos):
    maneras = {0: 1}
    for _ in range(pasos):
        siguiente = {}
        for lugar, cuantas in maneras.items():
            for otro in (lugar - 1, lugar + 1):
                siguiente[otro] = siguiente.get(otro, 0) + cuantas
        maneras = siguiente
    return maneras


def distancia_tipica(pasos, veces, semilla=None):
    suerte = random.Random(semilla)
    cuadrados = 0
    for _ in range(veces):
        final = paseo(pasos, suerte.random())[-1]
        cuadrados += final**2
    return (cuadrados / veces) ** 0.5


def final_de_paseo(pasos, semilla=None):
    monedas = random.Random(semilla).getrandbits(pasos)
    caras = monedas.bit_count()
    return caras - (pasos - caras)


def encadenar_con_pesos(sigue, estado, pasos, semilla=None):
    suerte = random.Random(semilla)
    camino = [estado]
    for _ in range(pasos):
        veces = sigue[estado]
        estado = suerte.choices(list(veces), list(veces.values()))[0]
        camino.append(estado)
    return camino


def repartir_gente(sigue, estado, pasos):
    gente = {estado: 1}
    for _ in range(pasos):
        siguiente = {}
        for aqui, parte in gente.items():
            for otro in sigue[aqui]:
                llega = parte / len(sigue[aqui])
                siguiente[otro] = siguiente.get(otro, 0) + llega
        gente = siguiente
    return gente


def encadenar_sin_atascarse(sigue, estado, pasos, semilla=None):
    suerte = random.Random(semilla)
    camino = [estado]
    for _ in range(pasos):
        if estado in sigue:
            estado = suerte.choice(sigue[estado])
        else:
            estado = suerte.choice(list(sigue))
        camino.append(estado)
    return camino


def encadenar_con_saltos(sigue, estado, pasos, semilla=None):
    suerte = random.Random(semilla)
    camino = [estado]
    for _ in range(pasos):
        if suerte.random() < 0.15:
            estado = suerte.choice(list(sigue))
        else:
            estado = suerte.choice(sigue[estado])
        camino.append(estado)
    return camino


def euler_sumando(f, y, t0, t1, h):
    camino = [y]
    t = t0
    while t < t1:
        y = y + h * f(t, y)
        t = t + h
        camino.append(y)
    return camino


def euler_de_golpe(f, y, t0, t1, pasos):
    h = (t1 - t0) / pasos
    horas = [t0 + i * h for i in range(pasos)]
    return list(accumulate(horas, lambda y, t: y + h * f(t, y), initial=y))


def euler_hacia_atras(f, y, t0, t1, pasos):
    h = (t1 - t0) / pasos

    def avanzar(t, y):
        return newton(lambda nueva: nueva - y - h * f(t, nueva), y)

    camino = [y]
    for i in range(1, pasos + 1):
        y = avanzar(t0 + i * h, y)
        camino.append(y)
    return camino


def euler_afinado(f, y, t0, t1, pasos):
    una = euler(f, y, t0, t1, pasos)
    doble = euler(f, y, t0, t1, 2 * pasos)
    return [2 * buena - mala for mala, buena in zip(una, doble[::2], strict=True)]


def runge_kutta_tres_octavos(f, y, t0, t1, pasos):
    h = (t1 - t0) / pasos
    camino = [y]
    for i in range(pasos):
        t = t0 + i * h
        k1 = f(t, y)
        k2 = f(t + h / 3, y + h * k1 / 3)
        k3 = f(t + 2 * h / 3, y + h * (k2 - k1 / 3))
        k4 = f(t + h, y + h * (k1 - k2 + k3))
        y = y + h * (k1 + 3 * k2 + 3 * k3 + k4) / 8
        camino.append(y)
    return camino


def adams(f, y, t0, t1, pasos):
    h = (t1 - t0) / pasos
    camino = [y]
    antes = f(t0, y)
    for i in range(pasos):
        ahora = f(t0 + i * h, y)
        y = y + h * (3 * ahora - antes) / 2
        antes = ahora
        camino.append(y)
    return camino


def runge_kutta_con_cuidado(f, y, t0, t1, margen):
    t, h = t0, (t1 - t0) / 10
    camino = [(t, y)]
    while t < t1:
        h = min(h, t1 - t)
        entero = runge_kutta(f, y, t, t + h, 1)[-1]
        mitades = runge_kutta(f, y, t, t + h, 2)[-1]
        if abs(entero - mitades) > margen:
            h = h / 2
        else:
            t, y = t + h, mitades
            camino.append((t, y))
            h = 2 * h
    return camino


def runge_kutta_por_tramos(tramos, y, t0, pasos):
    camino = [y]
    for f, hasta in tramos:
        camino += runge_kutta(f, camino[-1], t0, hasta, pasos)[1:]
        t0 = hasta
    return camino


def soltar_pendulo(angulo, velocidad, segundos, pasos):
    h = segundos / pasos
    camino = [[angulo, velocidad]]
    for _ in range(pasos):
        tira = -9.8 * math.sin(angulo)
        angulo, velocidad = angulo + h * velocidad, velocidad + h * tira
        camino.append([angulo, velocidad])
    return camino


class Numeros:
    def __init__(self, valores):
        self.valores = list(valores)

    def __add__(self, otros):
        return Numeros(a + b for a, b in zip(self.valores, otros.valores, strict=True))

    def __rmul__(self, cuanto):
        return Numeros(cuanto * a for a in self.valores)


def simular_con_euler(f, estado, t0, t1, pasos):
    camino = euler(lambda t, y: Numeros(f(t, y.valores)), Numeros(estado), t0, t1, pasos)
    return [uno.valores for uno in camino]


def simular_fino(f, estado, t0, t1, pasos):
    h = (t1 - t0) / pasos

    def mover(cuanto, cambios):
        return [y + cuanto * cambio for y, cambio in zip(estado, cambios, strict=True)]

    camino = [estado]
    for i in range(pasos):
        t = t0 + i * h
        k1 = f(t, estado)
        k2 = f(t + h / 2, mover(h / 2, k1))
        k3 = f(t + h / 2, mover(h / 2, k2))
        k4 = f(t + h, mover(h, k3))
        juntas = zip(k1, k2, k3, k4, strict=True)
        estado = mover(h / 6, [a + 2 * b + 2 * c + d for a, b, c, d in juntas])
        camino.append(estado)
    return camino


def simular_por_turnos(fuerza, sitio, velocidad, t0, t1, pasos):
    h = (t1 - t0) / pasos
    camino = [sitio]
    for i in range(pasos):
        tira = fuerza(t0 + i * h, sitio)
        velocidad = [v + h * a for v, a in zip(velocidad, tira, strict=True)]
        sitio = [x + h * v for x, v in zip(sitio, velocidad, strict=True)]
        camino.append(sitio)
    return camino


def logistico_restando(r, x, pasos):
    camino = [x]
    for _ in range(pasos):
        x = r * x - r * x * x
        camino.append(x)
    return camino


def donde_se_queda(r):
    return 1 - 1 / r if r > 1 else 0


def ricker(r, x, pasos):
    camino = [x]
    for _ in range(pasos):
        x = x * math.exp(r * (1 - x))
        camino.append(x)
    return camino


def logistico_con_cifras(r, x, pasos, cifras):
    with localcontext(prec=cifras):
        r, x = Decimal(str(r)), Decimal(str(x))
        camino = [x]
        for _ in range(pasos):
            x = r * x * (1 - x)
            camino.append(x)
    return [float(x) for x in camino]


def bifurcacion_por_anos(desde, hasta, columnas):
    todas = [desde + (hasta - desde) * i / (columnas - 1) for i in range(columnas)]
    peces = [0.5] * columnas
    puntos = [set() for _ in todas]
    for ano in range(1, 601):
        peces = [r * x * (1 - x) for r, x in zip(todas, peces, strict=True)]
        if ano > 536:
            for suyos, x in zip(puntos, peces, strict=True):
                suyos.add(round(x, 4))
    return [(r, sorted(suyos)) for r, suyos in zip(todas, puntos, strict=True)]


def desorden(r):
    camino = logistico(r, 0.3, 2000)[500:]
    estira = [abs(r * (1 - 2 * x)) for x in camino]
    return sum(math.log(max(cuanto, 1e-12)) for cuanto in estira) / len(estira)


def bifurcacion_con_paciencia(desde, hasta, columnas):
    mapa = []
    for i in range(columnas):
        r = desde + (hasta - desde) * i / (columnas - 1)
        espera, antes, ahora = 600, 65, 64
        while ahora < antes:
            antes = ahora
            valores = {round(x, 4) for x in logistico(r, 0.5, espera)[-64:]}
            ahora = len(valores)
            espera = 4 * espera
        mapa.append((r, sorted(valores)))
    return mapa


def bifurcacion_desde(desde, hasta, columnas, x):
    mapa = []
    for i in range(columnas):
        r = desde + (hasta - desde) * i / (columnas - 1)
        ultimos = logistico(r, x, 600)[-64:]
        mapa.append((r, sorted({round(y, 4) for y in ultimos})))
    return mapa


def se_escapa_sin_complejos(a, b, vueltas):
    x = y = 0
    for vuelta in range(vueltas):
        if x * x + y * y > 4:
            return vuelta
        x, y = x * x - y * y + a, 2 * x * y + b
    return vueltas


def se_escapa_con_atajo(c, vueltas):
    if abs(c + 1) < 0.25 or abs(1 - (1 - 4 * c) ** 0.5) < 1:
        return vueltas
    return se_escapa(c, vueltas)


def se_escapa_o_se_repite(c, vueltas):
    z = guardado = 0
    for vuelta in range(vueltas):
        if abs(z) > 2:
            return vuelta
        z = z * z + c
        if z == guardado:
            return vueltas
        if vuelta & (vuelta + 1) == 0:
            guardado = z
    return vueltas


def se_escapa_suave(c, vueltas):
    z = 0
    for vuelta in range(vueltas):
        if abs(z) > 1000:
            return vuelta - math.log2(math.log(abs(z)) / math.log(1000))
        z = z * z + c
    return vueltas


def resolver_sin_cambiar(a, b):
    a = [[float(x) for x in fila] + [y] for fila, y in zip(a, b, strict=True)]
    n = len(a)
    for i in range(n):
        for k in range(i + 1, n):
            factor = a[k][i] / a[i][i]
            a[k] = [x - factor * y for x, y in zip(a[k], a[i], strict=True)]
    solucion = [0.0] * n
    for i in range(n - 1, -1, -1):
        falta = a[i][n] - producto_escalar(a[i][:n], solucion)
        solucion[i] = falta / a[i][i]
    return solucion


def resolver_limpiando_todo(a, b):
    a = [[float(x) for x in fila] + [y] for fila, y in zip(a, b, strict=True)]
    n = len(a)
    for i in range(n):
        p = max(range(i, n), key=lambda k: abs(a[k][i]))
        a[i], a[p] = a[p], a[i]
        for k in range(n):
            if k != i:
                factor = a[k][i] / a[i][i]
                a[k] = [x - factor * y for x, y in zip(a[k], a[i], strict=True)]
    return [a[i][n] / a[i][i] for i in range(n)]


def resolver_con_escala(a, b):
    mayores = [max(abs(x) for x in fila) for fila in a]
    a = [[x / mayor for x in fila] for fila, mayor in zip(a, mayores, strict=True)]
    b = [y / mayor for y, mayor in zip(b, mayores, strict=True)]
    return resolver_estable(a, b)


def resolver_repasando(a, b):
    solucion = resolver_estable(a, b)
    exactas = [[Fraction(x) for x in fila] for fila in a]
    for _ in range(20):
        x = [Fraction(y) for y in solucion]
        falta = [
            float(Fraction(y) - producto_escalar(f, x)) for f, y in zip(exactas, b, strict=True)
        ]
        solucion = sumar([solucion], [resolver_estable(a, falta)])[0]
    return solucion


def ortogonalizar_de_golpe(vectores):
    base = []
    for v in vectores:
        sombras = [producto_escalar(v, u) for u in base]
        for sombra, u in zip(sombras, base, strict=True):
            v = [x - sombra * y for x, y in zip(v, u, strict=True)]
        largo = producto_escalar(v, v) ** 0.5
        if largo > 1e-10:
            base.append([x / largo for x in v])
    return base


def ortogonalizar_sin_raices(vectores):
    base = []
    for v in vectores:
        v = [Fraction(x) for x in v]
        for u in base:
            parte = producto_escalar(v, u) / producto_escalar(u, u)
            v = [x - parte * y for x, y in zip(v, u, strict=True)]
        if any(v):
            base.append(v)
    return base


def ortogonalizar_dos_veces(vectores):
    base = []
    for v in vectores:
        for u in base + base:
            sombra = producto_escalar(v, u)
            v = [x - sombra * y for x, y in zip(v, u, strict=True)]
        largo = producto_escalar(v, v) ** 0.5
        if largo > 1e-10:
            base.append([x / largo for x in v])
    return base


def ortogonalizar_en_proporcion(vectores):
    base = []
    for v in vectores:
        entero = producto_escalar(v, v) ** 0.5
        for u in base:
            sombra = producto_escalar(v, u)
            v = [x - sombra * y for x, y in zip(v, u, strict=True)]
        largo = producto_escalar(v, v) ** 0.5
        if largo > 1e-10 * entero:
            base.append([x / largo for x in v])
    return base


def minimos_tanteando(a, b):
    def fallo(x):
        return sum((producto_escalar(fila, x) - y) ** 2 for fila, y in zip(a, b, strict=True))

    x = [0.0] * len(a[0])
    paso = 1.0
    while paso > 1e-7:
        mejor = x
        for j in range(len(x)):
            for cambio in (paso, -paso):
                otra = x[:j] + [x[j] + cambio] + x[j + 1 :]
                if fallo(otra) < fallo(mejor):
                    mejor = otra
        if mejor is x:
            paso = paso / 2
        x = mejor
    return x


def minimos_bajando(a, b, vueltas):
    columnas = transpuesta(a)
    paso = 1 / sum(producto_escalar(fila, fila) for fila in a)
    x = [0.0] * len(columnas)
    for _ in range(vueltas):
        sobra = [producto_escalar(fila, x) - y for fila, y in zip(a, b, strict=True)]
        cuesta = [producto_escalar(columna, sobra) for columna in columnas]
        x = [v - paso * c for v, c in zip(x, cuesta, strict=True)]
    return x


def minimos_con_sombras(a, b):
    columnas = transpuesta(a)
    base = ortogonalizar(columnas)
    if len(base) < len(columnas):
        raise ValueError("una columna sobra, o es diminuta")
    juntas = producto(base, a)
    totales = [producto_escalar(u, b) for u in base]
    return resolver_estable(juntas, totales)


def minimos_con_freno(a, b, freno):
    n = len(a[0])
    frenos = [[freno * x for x in fila] for fila in identidad(n)]
    return minimos_cuadrados(a + frenos, b + [0] * n)


def recta_de_una_pasada(x, y):
    n = sx = sy = sxy = sxx = 0
    for a, b in zip(x, y, strict=True):
        n += 1
        sx += a
        sy += b
        sxy += a * b
        sxx += a * a
    sube = (n * sxy - sx * sy) / (n * sxx - sx * sx)
    return (sy - sube * sx) / n, sube


def recta_con_minimos(x, y):
    return tuple(minimos_cuadrados([[1, a] for a in x], y))


def recta_por_medianas(x, y):
    cuestas = []
    for i in range(len(x)):
        for j in range(i):
            if x[i] != x[j]:
                cuestas.append((y[i] - y[j]) / (x[i] - x[j]))
    sube = resumir(cuestas)[2]
    return resumir([b - sube * a for a, b in zip(x, y, strict=True)])[2], sube


def ajustar_crecimiento(x, y):
    empieza, sube = ajustar_recta(x, [math.log(b) for b in y])
    return math.exp(empieza), math.exp(sube)


def autovalor_sin_encoger(a, vueltas):
    v = [1] * len(a)
    for _ in range(vueltas):
        antes = v
        v = [producto_escalar(fila, v) for fila in a]
    largo = producto_escalar(v, v) ** 0.5
    return largo / producto_escalar(antes, antes) ** 0.5, [x / largo for x in v]


def autovalor_doblando(a, veces):
    b = a
    for _ in range(veces):
        b = producto(b, b)
        mayor = max(abs(x) for fila in b for x in fila)
        b = [[x / mayor for x in fila] for fila in b]
    v = [sum(fila) for fila in b]
    largo = producto_escalar(v, v) ** 0.5
    v = [x / largo for x in v]
    w = [producto_escalar(fila, v) for fila in a]
    return producto_escalar(w, w) ** 0.5, v


def autovalor_con_signo(a, vueltas):
    v = [1.0] * len(a)
    for _ in range(vueltas):
        antes = v
        v = [producto_escalar(fila, v) for fila in a]
        cuanto = producto_escalar(v, v) ** 0.5
        v = [x / cuanto for x in v]
    if producto_escalar(antes, v) < 0:
        cuanto = -cuanto
    return cuanto, v


def autovalor_desde(a, vueltas, v):
    for _ in range(vueltas):
        v = [producto_escalar(fila, v) for fila in a]
        cuanto = producto_escalar(v, v) ** 0.5
        v = [x / cuanto for x in v]
    return cuanto, v


def autovalor_si_para(a, vueltas):
    v = [1.0] * len(a)
    for _ in range(vueltas):
        antes = v
        v = [producto_escalar(fila, v) for fila in a]
        cuanto = producto_escalar(v, v) ** 0.5
        v = [x / cuanto for x in v]
        if max(abs(x - y) for x, y in zip(v, antes, strict=True)) < 1e-9:
            return cuanto, v
    return None


def dft_con_senos(senal):
    n = len(senal)
    notas = []
    for k in range(n):
        de_lado = de_alto = 0
        for i in range(n):
            angulo = 2 * math.pi * k * i / n
            de_lado += senal[i] * math.cos(angulo)
            de_alto -= senal[i] * math.sin(angulo)
        notas.append(complex(de_lado, de_alto))
    return notas


def cuanto_suena(senal, k):
    gira = 2 * math.cos(2 * math.pi * k / len(senal))
    antes = ahora = 0
    for x in senal:
        antes, ahora = ahora, x + gira * ahora - antes
    return max(ahora * ahora + antes * antes - gira * ahora * antes, 0) ** 0.5


def dft_con_ventana(senal):
    n = len(senal)
    suave = [x * (1 - math.cos(2 * math.pi * i / n)) for i, x in enumerate(senal)]
    return dft(suave)


def dft_limpia(senal):
    notas = dft(senal)
    polvo = 1e-12 * sum(abs(x) for x in senal)
    return [0 if abs(nota) <= polvo else nota for nota in notas]


def fft_de_cualquier_largo(senal):
    n = len(senal)
    if n % 2 == 1:
        return dft(senal)
    if n < 2:
        return senal
    pares = fft_de_cualquier_largo(senal[::2])
    impares = fft_de_cualquier_largo(senal[1::2])
    notas = [0] * n
    for k in range(n // 2):
        girada = cmath.exp(-2j * cmath.pi * k / n) * impares[k]
        notas[k] = pares[k] + girada
        notas[k + n // 2] = pares[k] - girada
    return notas


def fft_con_tabla(senal):
    n = len(senal)
    giros = []
    for k in range(n // 2):
        giros.append(cmath.exp(-2j * cmath.pi * k / n))

    def partir(senal):
        n = len(senal)
        if n < 2:
            return senal
        pares, impares = partir(senal[::2]), partir(senal[1::2])
        salto = 2 * len(giros) // n
        giradas = [giros[k * salto] * impares[k] for k in range(n // 2)]
        suben = [x + y for x, y in zip(pares, giradas, strict=True)]
        bajan = [x - y for x, y in zip(pares, giradas, strict=True)]
        return suben + bajan

    return partir(senal)


def fft_sin_llamadas(senal):
    grupos = [[x] for x in senal]
    while len(grupos) > 1:
        mitad = len(grupos) // 2
        juntos = []
        for pares, impares in zip(grupos[:mitad], grupos[mitad:], strict=True):
            largo = 2 * len(pares)
            giradas = [cmath.exp(-2j * cmath.pi * k / largo) * x for k, x in enumerate(impares)]
            suben = [x + y for x, y in zip(pares, giradas, strict=True)]
            bajan = [x - y for x, y in zip(pares, giradas, strict=True)]
            juntos.append(suben + bajan)
        grupos = juntos
    return grupos[0]


__all__ = list(DE_VARIANTES)
for nombre in __all__:
    globals()[nombre].__doc__ = DE_VARIANTES[nombre]
del nombre
