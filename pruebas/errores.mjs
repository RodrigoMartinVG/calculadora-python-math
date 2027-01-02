/**
 * Los errores de cada día, hechos a propósito con el Python de la web: qué se dice de cada uno.
 * Basta con un trozo de la explicación, el que dice qué hay que arreglar.
 */
import process from 'node:process';
import { explicarBloque } from '../src/lib/python/errores.ts';
import { python } from './encender.mjs';

const CASOS = [
	// Cómo está escrito.
	['if 1 < 2\n    print(1)', 'Faltan los dos puntos'],
	['if 1:\n    pass\nelse if 2:\n    pass', 'se escribe elif'],
	['if 1:\n    pass\nelse 3 < 2:\n    pass', 'else no lleva pregunta'],
	['print("hola)', 'le falta una de sus dos comillas'],
	['print(hola")', 'le falta una de sus dos comillas'],
	['print("hola"', 'un paréntesis o un corchete que no se cierra'],
	['print([1, 2)]', 'que no es el que se abrió'],
	['print "hola"', 'va entre paréntesis'],
	['v = [1 2]', 'falta algo: una coma'],
	['print(f"{1 + 2")', 'una llave que no se cierra'],
	['print(“hola”)', 'son rectas'],
	['3²', 'se escribe **'],
	['2 × 3', 'los del teclado'],
	['a = 1 ¿ 2', 'Hay un signo que no es de Python'],
	['a // 3 = b', 'A la izquierda del = va un nombre'],
	['if a = 3:\n    pass', 'con dos signos'],
	['True = 3', 'son de Python'],
	['d = {1: 2, 3}', 'cada clave lleva detrás dos puntos'],
	['n = 2x', 'falta el *'],
	['n = 08', 'no empieza por 0'],
	['return 3', 'dentro de una función'],
	['def f():\nreturn 1', 'empieza con cuatro espacios'],
	['a = 1\n  b = 2', 'espacios de más'],
	['if 1:\n        a = 1\n    b = 2', 'no queda a la altura'],
	['a b', 'no entiende cómo está escrita'],
	// Nombres.
	['print(hola)', 'le faltan las comillas'],
	['print(___)', 'Queda un hueco'],
	['total = 0\ndef f():\n    total += 1\nf()', 'Dentro de la función ese nombre'],
	['from math import raiz', 'Ahí dentro no hay nada con ese nombre'],
	['import matematicas', 'ninguna librería con ese nombre'],
	['import math\nmath.raiz(4)', 'no tiene lo que le pides'],
	// Datos que no son lo que parecen.
	['"500" // 60', 'un texto y un número'],
	['"hola" + 3', 'un texto y un número'],
	['[1] + 3', 'no se pueden operar juntos'],
	['v = [3, 1].sort()\nv[0]', 'None, que es nada'],
	['v = [3, 1].sort()\nv + 1', 'None, que es nada'],
	['v = [3, 1].sort()\nv.append(1)', 'None, que es nada'],
	['3(4)', 'falta el *'],
	['v = [1]\nv(0)', 'van corchetes'],
	['n = 3\nn[0]', 'no tiene casillas'],
	['for n in 5:\n    pass', 'está range'],
	['int("nueve")', 'no es un número entero'],
	['float("1,5")', 'Los decimales van con punto'],
	['a, b = 1, 2, 3', 'Hay más valores que nombres'],
	['a, b = [1]', 'Hay más nombres que valores'],
	['max([])', 'no hay ningún dato'],
	['import statistics\nstatistics.mean([])', 'No hay datos suficientes'],
	['import math\nmath.sqrt(-1)', 'no admite ese número'],
	['import math\nmath.log(0)', 'no admite ese número'],
	['[1, 2]["a"]', 'el lugar de la casilla'],
	['[1, 2][1.0]', 'el lugar de la casilla'],
	['"hola"["a"]', 'el lugar de la casilla'],
	['range(5 / 2)', 'y // no'],
	['t = (1, 2)\nt[0] = 5', 'no se pueden cambiar por dentro'],
	['t = "hola"\nt[0] = "H"', 'no se pueden cambiar por dentro'],
	['{[1]: 2}', 'Una tupla sí'],
	['{[1], [2]}', 'Una tupla sí'],
	['len(5)', 'es un solo valor'],
	['", ".join([1, 2])', 'solo junta textos'],
	['sorted([1, "a"])', 'no se pueden comparar'],
	['abs("a")', 'no es de la clase que hace falta'],
	['[1].index(5)', 'pregunta con in'],
	['[1].remove(5)', 'pregunta con in'],
	['from datetime import date\ndate(2023, 2, 30)', 'no existen'],
	['from datetime import date\ndate(2023, 13, 1)', 'no existen'],
	['print(2**20000)', 'más de 4300 cifras'],
	['import json\njson.loads("{\'a\': 1}")', 'comillas dobles'],
	['next(iter([]))', 'next pide otro'],
	['exit()', 'ha pedido pararse'],
	['from decimal import Decimal\nDecimal("3,5")', 'Los decimales van con punto'],
	['from decimal import Decimal\nDecimal(0) / Decimal(0)', 'decimales exactos'],
	['1 / 0', 'se divide entre 0'],
	['10.0 ** 400', 'demasiado grande'],
	['[1, 2][5]', 'una casilla que la lista no tiene'],
	['{}["a"]', 'una clave que no está'],
	['d = {1: 2}\nfor k in d:\n    d[k + 1] = 3', 'mientras se recorre'],
	// Funciones y clases.
	['def f(a):\n    pass\nf()', 'le falta algún dato'],
	['def f(a):\n    pass\nf(1, 2)', 'más datos de los que recibe'],
	['class A:\n    def m():\n        pass\nA().m()', 'mira si le falta self'],
	['def f(a):\n    pass\nf(1, b=2)', 'ningún dato con ese nombre'],
	['len(1, 2)', 'más datos de los que recibe'],
	['class A:\n    def __repr__(self):\n        "a"\nprint(A())', 'tiene que ser un texto'],
	['def f(n):\n    return f(n)\nf(1)', 'demasiadas veces'],
	// Archivos.
	['open("nada.txt")', 'ningún archivo con ese nombre'],
	['open("a.txt", "w").close()\nopen("a.txt").write("a")', 'está abierto para leer'],
	['open("a.txt", "w").read()', 'está abierto para escribir']
];

python.runPython(`
def fallar(codigo):
    try:
        exec(compile(codigo, "programa.py", "exec"), {"__name__": "__main__"})
    except BaseException as error:
        mensaje = error.msg if isinstance(error, SyntaxError) else str(error)
        return type(error).__name__, mensaje
    return "", ""
`);
const fallar = python.globals.get('fallar');
let mal = 0;
for (const [codigo, esperado] of CASOS) {
	const [tipo, mensaje] = fallar(codigo).toJs();
	const { explicacion } = explicarBloque({ tipo, mensaje, linea: 1, bloque: null }, null, false);
	if (process.env.VER) console.log(`${codigo}\n   ${tipo}: ${mensaje}\n   ${explicacion}\n`);
	if (explicacion.includes(esperado)) continue;
	mal++;
	console.log(`✘ ${codigo}\n  ${tipo}: ${mensaje}\n  Dice: ${explicacion}\n  Y no: ${esperado}\n`);
}
console.log(`${CASOS.length} errores, ${mal} mal explicados.`);
process.exit(mal ? 1 : 0);
