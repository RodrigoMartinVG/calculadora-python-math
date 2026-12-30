"""La carpeta con los archivos de quien escribe, la primera donde Python busca."""

import importlib
import os
import sys
import tempfile

MAX_ARCHIVO = 1_000_000  # más grandes no caben en lo que guarda el navegador
CARPETA = os.path.realpath(tempfile.mkdtemp())
puestos = {}  # lo que la web sabe que hay en la carpeta


def abrir():
    if CARPETA not in sys.path:
        sys.path.insert(0, CARPETA)
    os.chdir(CARPETA)
    # Sin guardar nada ya preparado: un cambio rápido del mismo tamaño no se notaría.
    sys.dont_write_bytecode = True


def poner(archivos):
    """Deja en la carpeta los archivos tal como están en la web."""
    cambian = {n for n in archivos.keys() | puestos.keys() if archivos.get(n) != puestos.get(n)}
    for nombre in cambian:
        ruta = os.path.join(CARPETA, nombre)
        if nombre in archivos:
            with open(ruta, "w", encoding="utf-8", newline="") as archivo:
                archivo.write(archivos[nombre])
        elif os.path.exists(ruta):
            os.remove(ruta)
    puestos.clear()
    puestos.update(archivos)
    if any(nombre.endswith(".py") for nombre in cambian):
        olvidar_importados()


def importados():
    """Los archivos propios que ya se han importado."""
    return [
        modulo
        for nombre, modulo in list(sys.modules.items())
        if f"{nombre}.py" in puestos
        or os.path.dirname(getattr(modulo, "__dict__", {}).get("__file__") or "") == CARPETA
    ]


def olvidar_importados():
    """El próximo `import` de un archivo propio lo lee otra vez."""
    for modulo in importados():
        sys.modules.pop(modulo.__name__, None)
    importlib.invalidate_caches()


def tomar():
    """Los archivos de texto que un programa creó, cambió o borró. Los borrados, como None."""
    cambios = {nombre: None for nombre in puestos}
    for entrada in os.scandir(CARPETA):
        if not entrada.is_file() or entrada.stat().st_size > MAX_ARCHIVO:
            cambios.pop(entrada.name, None)
            continue
        try:
            with open(entrada.path, encoding="utf-8", newline="") as archivo:
                contenido = archivo.read()
        except UnicodeDecodeError:  # una imagen, por ejemplo
            contenido = puestos.get(entrada.name)
        cambios[entrada.name] = contenido
    cambios = {n: c for n, c in cambios.items() if c != puestos.get(n)}
    puestos.update(cambios)
    for nombre in [n for n, contenido in cambios.items() if contenido is None]:
        del puestos[nombre]
    return cambios
