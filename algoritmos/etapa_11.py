"""Etapa 11: estructuras por dentro."""


class Pila:
    def __init__(self):
        self.datos = []

    def poner(self, dato):
        self.datos.append(dato)

    def quitar(self):
        return self.datos.pop()

    def __len__(self):
        return len(self.datos)


def equilibrados(texto):
    pareja = {")": "(", "]": "[", "}": "{"}
    abiertos = Pila()
    for letra in texto:
        if letra in "([{":
            abiertos.poner(letra)
        elif letra in pareja:
            if len(abiertos) == 0 or abiertos.quitar() != pareja[letra]:
                return False
    return len(abiertos) == 0


class Cola:
    def __init__(self, sitios):
        self.datos = [None] * sitios
        self.primero = 0
        self.cuantos = 0

    def poner(self, dato):
        if self.cuantos == len(self.datos):
            raise OverflowError("la cola está llena")
        sitio = (self.primero + self.cuantos) % len(self.datos)
        self.datos[sitio] = dato
        self.cuantos += 1

    def quitar(self):
        dato = self.datos[self.primero]
        self.primero = (self.primero + 1) % len(self.datos)
        self.cuantos -= 1
        return dato

    def __len__(self):
        return self.cuantos


def quien_queda(personas, cada):
    corro = Cola(len(personas))
    for persona in personas:
        corro.poner(persona)
    while len(corro) > 1:
        for vez in range(cada - 1):
            corro.poner(corro.quitar())
        corro.quitar()
    return corro.quitar()


class Nodo:
    def __init__(self, valor, siguiente):
        self.valor = valor
        self.siguiente = siguiente


class ListaEnlazada:
    def __init__(self):
        self.primero = None

    def insertar(self, valor):
        antes, nodo = None, self.primero
        while nodo is not None and nodo.valor < valor:
            antes, nodo = nodo, nodo.siguiente
        nuevo = Nodo(valor, nodo)
        if antes is None:
            self.primero = nuevo
        else:
            antes.siguiente = nuevo

    def valores(self):
        salida, nodo = [], self.primero
        while nodo is not None:
            salida.append(nodo.valor)
            nodo = nodo.siguiente
        return salida


def ordenar_enlazando(numeros):
    lista = ListaEnlazada()
    for numero in numeros:
        lista.insertar(numero)
    return lista.valores()


class Tabla:
    def __init__(self, cuantas):
        self.casillas = [[] for _ in range(cuantas)]

    def casilla(self, clave):
        lugar = 0
        for letra in clave:
            lugar = (lugar * 31 + ord(letra)) % len(self.casillas)
        return self.casillas[lugar]

    def poner(self, clave, valor):
        casilla = self.casilla(clave)
        for par in casilla:
            if par[0] == clave:
                par[1] = valor
                return
        casilla.append([clave, valor])

    def buscar(self, clave, si_no=None):
        for otra, valor in self.casilla(clave):
            if otra == clave:
                return valor
        return si_no


def contar(palabras, cuantas):
    tabla = Tabla(cuantas)
    for palabra in palabras:
        lleva = tabla.buscar(palabra, 0)
        tabla.poner(palabra, lleva + 1)
    return [par for casilla in tabla.casillas for par in casilla]


class ArbolBusqueda:
    def __init__(self, valor):
        self.valor = valor
        self.menor = None
        self.mayor = None

    def insertar(self, valor):
        if valor < self.valor:
            if self.menor is None:
                self.menor = ArbolBusqueda(valor)
            else:
                self.menor.insertar(valor)
        elif valor > self.valor:
            if self.mayor is None:
                self.mayor = ArbolBusqueda(valor)
            else:
                self.mayor.insertar(valor)

    def en_orden(self):
        antes = self.menor.en_orden() if self.menor is not None else []
        despues = self.mayor.en_orden() if self.mayor is not None else []
        return antes + [self.valor] + despues


def ordenar_con_arbol(numeros):
    arbol = ArbolBusqueda(numeros[0])
    for numero in numeros[1:]:
        arbol.insertar(numero)
    return arbol.en_orden()


class Monticulo:
    def __init__(self):
        self.datos = []

    def poner(self, dato):
        self.datos.append(dato)
        i = len(self.datos) - 1
        while i > 0 and self.datos[i] < self.datos[(i - 1) // 2]:
            arriba = (i - 1) // 2
            self.datos[i], self.datos[arriba] = self.datos[arriba], self.datos[i]
            i = arriba

    def quitar(self):
        self.datos[0], self.datos[-1] = self.datos[-1], self.datos[0]
        menor = self.datos.pop()
        i = 0
        while 2 * i + 1 < len(self.datos):
            abajo = 2 * i + 1
            if abajo + 1 < len(self.datos) and self.datos[abajo + 1] < self.datos[abajo]:
                abajo += 1
            if self.datos[i] <= self.datos[abajo]:
                break
            self.datos[i], self.datos[abajo] = self.datos[abajo], self.datos[i]
            i = abajo
        return menor

    def __len__(self):
        return len(self.datos)


def los_menores(numeros, cuantos):
    monticulo = Monticulo()
    for numero in numeros:
        monticulo.poner(numero)
    salida = []
    while len(salida) < cuantos and len(monticulo) > 0:
        salida.append(monticulo.quitar())
    return salida
