"""Etapa 15. Movimiento."""


def euler(f, y, t0, t1, pasos):
    h = (t1 - t0) / pasos
    camino = [y]
    for i in range(pasos):
        t = t0 + i * h
        y = y + h * f(t, y)
        camino.append(y)
    return camino


def runge_kutta(f, y, t0, t1, pasos):
    h = (t1 - t0) / pasos
    camino = [y]
    for i in range(pasos):
        t = t0 + i * h
        k1 = f(t, y)
        k2 = f(t + h / 2, y + h / 2 * k1)
        k3 = f(t + h / 2, y + h / 2 * k2)
        k4 = f(t + h, y + h * k3)
        y = y + h * (k1 + 2 * k2 + 2 * k3 + k4) / 6
        camino.append(y)
    return camino


def simular(f, estado, t0, t1, pasos):
    h = (t1 - t0) / pasos
    camino = [estado]
    for i in range(pasos):
        cambios = f(t0 + i * h, estado)
        estado = [y + h * cambio for y, cambio in zip(estado, cambios, strict=True)]
        camino.append(estado)
    return camino


def logistico(r, x, pasos):
    camino = [x]
    for _ in range(pasos):
        x = r * x * (1 - x)
        camino.append(x)
    return camino


def bifurcacion(desde, hasta, columnas):
    mapa = []
    for i in range(columnas):
        r = desde + (hasta - desde) * i / (columnas - 1)
        ultimos = logistico(r, 0.5, 600)[-64:]
        mapa.append((r, sorted({round(x, 4) for x in ultimos})))
    return mapa


def se_escapa(c, vueltas):
    z = 0
    for vuelta in range(vueltas):
        if abs(z) > 2:
            return vuelta
        z = z * z + c
    return vueltas


def mandelbrot(ancho, alto, vueltas):
    mapa = []
    for fila in range(alto):
        y = 1.2 - 2.4 * fila / (alto - 1)
        puntos = [complex(-2 + 2.6 * i / (ancho - 1), y) for i in range(ancho)]
        mapa.append([se_escapa(c, vueltas) for c in puntos])
    return mapa
