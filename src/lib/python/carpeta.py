"""La carpeta con los archivos de quien escribe, la primera donde Python busca."""

import importlib
import os
import sys
import tempfile

import algoritmos

MAX_ARCHIVO = 1_000_000  # más grandes no caben en lo que guarda el navegador
CARPETA = os.path.realpath(tempfile.mkdtemp())
LIBRERIA = os.path.dirname(os.path.abspath(algoritmos.__file__))
MAX_ATRIBUTOS = 40
puestos = {}  # lo que la web sabe que hay en la carpeta
cambiados = set()  # los `.py` que se han cambiado alguna vez desde que se encendió Python
grandes = {}  # lo que la web no puede guardar, y cuándo se escribió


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
    codigo = {nombre for nombre in cambian if nombre.endswith(".py")}
    if codigo:
        cambiados.update(codigo)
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
    """Los archivos de texto que un programa creó, cambió o borró. Los borrados, como None.

    Aparte van los nombres de los que acaba de escribir y la web no puede guardar: los que pasan
    del tope y los que no son texto.
    """
    cambios = {nombre: None for nombre in puestos}
    fuera = {}
    for entrada in os.scandir(CARPETA):
        if not entrada.is_file():
            cambios.pop(entrada.name, None)
            continue
        datos = entrada.stat()
        if datos.st_size > MAX_ARCHIVO:
            cambios.pop(entrada.name, None)
            fuera[entrada.name] = datos.st_mtime_ns
            continue
        try:
            with open(entrada.path, encoding="utf-8", newline="") as archivo:
                contenido = archivo.read()
        except UnicodeDecodeError:  # una imagen, por ejemplo
            contenido = puestos.get(entrada.name)
            fuera[entrada.name] = datos.st_mtime_ns
        cambios[entrada.name] = contenido
    sin_guardar = sorted(nombre for nombre in fuera if grandes.get(nombre) != fuera[nombre])
    grandes.clear()
    grandes.update(fuera)
    cambios = {n: c for n, c in cambios.items() if c != puestos.get(n)}
    puestos.update(cambios)
    for nombre in [n for n, contenido in cambios.items() if contenido is None]:
        del puestos[nombre]
    return cambios, sin_guardar


def atributos(valor):
    """Lo que guarda un objeto, `{"num": 1, "den": 2}`, si su clase es tuya o de los algoritmos.

    Los de otras librerías guardan muchas cosas que no están hechas para leerse.
    """
    if isinstance(valor, type) or not hasattr(valor, "__dict__"):
        return {}
    clase = type(valor)
    modulo = sys.modules.get(clase.__module__)
    archivo = getattr(modulo, "__file__", None) or ""
    suya = clase.__module__ == "__main__" or os.path.dirname(archivo) in (CARPETA, LIBRERIA)
    return {**vars(valor)} if suya and len(vars(valor)) <= MAX_ATRIBUTOS else {}
