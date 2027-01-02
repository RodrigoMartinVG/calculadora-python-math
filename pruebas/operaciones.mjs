/**
 * Pulsa todos los botones de la memoria, con el Python de la web: los de cada clase de cosa y los
 * que salen con cada resultado. Lo que da cada uno está calculado a mano.
 */
import process from 'node:process';
import { acciones, CLASES, claseDeNombre } from '../src/lib/crear/hacer.ts';
import { esPolinomio, hallar } from '../src/lib/crear/leer.ts';
import { python } from './encender.mjs';

/** La clase, el código que lo define con el nombre por el que se pregunta, y lo que da cada botón. */
const CASOS = [
	[
		'matriz',
		'A',
		'A = [[2, 1], [5, 3]]\nB = [[1, 2], [3, 4]]\nb = [5, 13]',
		{
			Trasponer: '[[2, 5], [1, 3]]',
			'Multiplicar por sí misma': '[[9, 5], [25, 14]]',
			'Multiplicar por B': '[[5, 8], [14, 22]]',
			'Sumar con B': '[[3, 3], [8, 7]]',
			'Aplicarla a b': '[23, 64]',
			Determinante: '1',
			Inversa: 'Matrix([[3, -1], [-5, 2]])',
			'Resolver el sistema con b': '{(2, 1)}'
		}
	],
	// Lo que salió de un botón no quita el sitio a lo que escribió uno.
	[
		'matriz',
		'A',
		'B = [[1, 2], [3, 4]]\nb = [5, 13]\nA = [[2, 1], [5, 3]]\nA_traspuesta = [[2, 5], [1, 3]]\nA_por_b = [23, 64]',
		{
			Trasponer: '[[2, 5], [1, 3]]',
			'Multiplicar por sí misma': '[[9, 5], [25, 14]]',
			'Multiplicar por B': '[[5, 8], [14, 22]]',
			'Multiplicar por A_traspuesta': '[[5, 13], [13, 34]]',
			'Sumar con B': '[[3, 3], [8, 7]]',
			'Aplicarla a b': '[23, 64]',
			Determinante: '1',
			Inversa: 'Matrix([[3, -1], [-5, 2]])',
			'Resolver el sistema con b': '{(2, 1)}'
		}
	],
	[
		'matriz',
		'A',
		'from fractions import Fraction\nA = [[Fraction(1, 2), 1], [0, 4]]\nb = [1, 4]',
		{
			Trasponer: '[[Fraction(1, 2), 0], [1, 4]]',
			'Multiplicar por sí misma': '[[Fraction(1, 4), Fraction(9, 2)], [Fraction(0, 1), 16]]',
			'Aplicarla a b': '[Fraction(9, 2), 16]',
			Determinante: '2',
			Inversa: 'Matrix([[2, -1/2], [0, 1/4]])',
			'Resolver el sistema con b': '{(0, 1)}'
		}
	],
	// Los nombres que usa el propio código no se pisan con los de uno.
	[
		'matriz',
		'columna',
		'columna = [[2, 1], [5, 3]]\nfila = [[1, 2], [3, 4]]\na = [5, 13]',
		{
			Trasponer: '[[2, 5], [1, 3]]',
			'Multiplicar por sí misma': '[[9, 5], [25, 14]]',
			'Multiplicar por fila': '[[5, 8], [14, 22]]',
			'Sumar con fila': '[[3, 3], [8, 7]]',
			'Aplicarla a a': '[23, 64]',
			Determinante: '1',
			Inversa: 'Matrix([[3, -1], [-5, 2]])',
			'Resolver el sistema con a': '{(2, 1)}'
		}
	],
	[
		'matriz',
		'M',
		'from sympy import Matrix\nM = Matrix([[2, 1], [5, 3]])\nB = [[1, 2], [3, 4]]\nb = [5, 13]',
		{
			Trasponer: 'Matrix([[2, 5], [1, 3]])',
			'Multiplicar por sí misma': 'Matrix([[9, 5], [25, 14]])',
			'Multiplicar por B': 'Matrix([[5, 8], [14, 22]])',
			'Sumar con B': 'Matrix([[3, 3], [8, 7]])',
			'Aplicarla a b': 'Matrix([[23], [64]])',
			Determinante: '1',
			Inversa: 'Matrix([[3, -1], [-5, 2]])',
			'Resolver el sistema con b': '{(2, 1)}',
			'Con decimales': 'Matrix([[2.0, 1.0], [5.0, 3.0]])',
			'Pasarla a listas de Python': '[[2, 1], [5, 3]]'
		}
	],
	[
		'matriz',
		'N',
		'import numpy as np\nN = np.array([[2, 0], [0, 4]])\nB = [[1, 2], [3, 4]]\nb = [2, 8]',
		{
			Trasponer: 'array([[2, 0],',
			'Multiplicar por sí misma': '[ 0, 16]',
			'Multiplicar por B': '[12., 16.]',
			'Sumar con B': '[3., 8.]',
			'Aplicarla a b': 'array([ 4, 32])',
			Determinante: /^np\.float64\((8\.0|7\.9999)/,
			Inversa: '[0.  , 0.25]',
			'Resolver el sistema con b': 'array([1., 2.])',
			'Pasarla a listas de Python': '[[2, 0], [0, 4]]'
		}
	],
	[
		'polinomio',
		'p',
		'# Polinomio: x**2 - 3*x + 2\np = [1, -3, 2]',
		{
			'Su valor en un punto': '0',
			'Convertirlo en la función f': null,
			Derivarlo: '[2, -3]',
			'Raíces: dónde vale cero': 'array([2., 1.])'
		}
	],
	[
		'lista',
		'v',
		'v = [4, 8, 1, 4]',
		{
			Ordenar: '[1, 4, 4, 8]',
			'Dónde está el mayor': '1',
			'Dónde aparece 4': '[0, 3]',
			'Sumas acumuladas': '[4, 12, 13, 17]',
			'Cuántos, mínimo, máximo y media': '(4, 1, 8, 4.25)',
			'Cuántas veces sale cada uno': 'Counter({4: 2, 8: 1, 1: 1})',
			'Usarla como polinomio': '[4, 8, 1, 4]'
		}
	],
	[
		'lista',
		'v',
		'from fractions import Fraction\nv = [Fraction(1, 2), Fraction(1, 4)]',
		{
			Ordenar: '[Fraction(1, 4), Fraction(1, 2)]',
			'Dónde está el mayor': '0',
			'Sumas acumuladas': '[Fraction(1, 2), Fraction(3, 4)]',
			'Cuántos, mínimo, máximo y media': '(2, Fraction(1, 4), Fraction(1, 2), Fraction(3, 8))',
			'Cuántas veces sale cada uno': 'Fraction(1, 2): 1',
			'Con decimales': '[0.5, 0.25]'
		}
	],
	[
		'array',
		'v',
		'import numpy as np\nv = np.array([3, 1, 2])',
		{
			Ordenar: 'array([1, 2, 3])',
			'Dónde está el mayor': '0',
			'Sumas acumuladas': 'array([3, 4, 6])',
			'Cuántos, mínimo, máximo y media': '1',
			'Cuántas veces sale cada uno': 'Counter({3: 1, 1: 1, 2: 1})',
			Dibujarla: null,
			'Pasarla a una lista de Python': '[3, 1, 2]'
		}
	],
	[
		'puntos',
		'p',
		'p = [(1, 2), (2, 4), (3, 7)]',
		{
			Dibujarlos: null,
			'La recta que más se acerca': 'slope=2.5',
			'Los primeros números': '[1, 2, 3]',
			'Los segundos números': '[2, 4, 7]',
			'Ordenarlos por el segundo': '[(1, 2), (2, 4), (3, 7)]'
		}
	],
	// Todos en la misma vertical: no hay recta.
	[
		'puntos',
		'p',
		'p = [(1, 2), (1, 0)]',
		{
			Dibujarlos: null,
			'Los primeros números': '[1, 1]',
			'Los segundos números': '[2, 0]',
			'Ordenarlos por el segundo': '[(1, 0), (1, 2)]'
		}
	],
	[
		'uniones',
		'u',
		'u = [("A", "B"), ("B", "C")]',
		{
			'Convertirlas en una red': "{'A': ['B'], 'B': ['A', 'C'], 'C': ['B']}",
			'Cuántas uniones hay': '2'
		}
	],
	[
		'uniones',
		'u',
		'u = [["A", "B", 3], ["B", "C", 1]]',
		{
			'Convertirlas en una red': "{'A': {'B': 3}, 'B': {'A': 3, 'C': 1}, 'C': {'B': 1}}",
			'Cuántas uniones hay': '2'
		}
	],
	[
		'textos',
		'v',
		'v = ["sol", "luna", "sol"]',
		{
			'Cuántas veces sale cada uno': "Counter({'sol': 2, 'luna': 1})",
			Ordenarlos: "['luna', 'sol', 'sol']",
			'Juntarlos en uno': "'sol luna sol'"
		}
	],
	[
		'texto',
		't',
		't = "ana va"',
		{
			'Cuántas veces sale cada letra': "'a': 3",
			'Separarlo en palabras': "['ana', 'va']",
			'Darle la vuelta': "'av ana'",
			'Cuántas letras tiene': '6'
		}
	],
	[
		'cuentas',
		'c',
		'from collections import Counter\nc = Counter("banana")',
		{
			'De mayor a menor': "[('a', 3), ('n', 2), ('b', 1)]",
			'Cuánto suman': '6',
			'La que más': "'a'",
			Dibujarlas: null
		}
	],
	[
		'parejas',
		'p',
		'p = [("a", 3), ("n", 2), ("b", 1), ("c", 1)]',
		{
			'Las tres primeras': "[('a', 3), ('n', 2), ('b', 1)]",
			'Pasarlas a un diccionario': "{'a': 3, 'n': 2, 'b': 1, 'c': 1}",
			Dibujarlas: null
		}
	],
	['varios', 'v', 'v = [{1}, {2, 3}]', { 'La primera': '{1}', 'Cuántas cosas tiene': '2' }],
	[
		'conjunto',
		's',
		't = {3, 4}\ns = {3, 1, 2}\ns_y_t = {3}',
		{
			'Lo que comparte con t': '{3}',
			'Juntarlo con t': '{1, 2, 3, 4}',
			'Lo que no está en t': '{1, 2}',
			'En una lista, en orden': '[1, 2, 3]',
			'Cuántos tiene': '3',
			'Todas las parejas': '[(1, 2), (1, 3), (2, 3)]',
			'Todos sus subconjuntos': '[set(), {1}, {2}, {3}, {1, 2}, {1, 3}, {2, 3}, {1, 2, 3}]'
		}
	],
	[
		'entero',
		'n',
		'n = 12',
		{
			'Factores primos': '[2, 2, 3]',
			'Si es primo': 'False',
			Divisores: '[1, 2, 3, 4, 6, 12]',
			'En base 2': "'1100'"
		}
	],
	// Primo por primo, de los que más cuestan.
	[
		'entero',
		'n',
		'n = 999999937 * 999999929',
		{
			'Factores primos': '[999999929, 999999937]',
			'Si es primo': 'False',
			Divisores: '[1, 999999929, 999999937, 999999866000004473]',
			'En base 2': "'110111100000101101101001010001110100010111100101010101111001'"
		}
	],
	[
		'decimal',
		'd',
		'd = 0.3333',
		{
			'Redondearlo a dos decimales': '0.33',
			'La fracción que más se le parece': 'Fraction(1, 3)'
		}
	],
	[
		'fraccion',
		'q',
		'from fractions import Fraction\nq = Fraction(22, 7)',
		{
			'Con decimales': '3.142857142857143',
			'La parte entera y lo que sobra': '(3, Fraction(1, 7))',
			'Lo de arriba y lo de abajo': '(22, 7)',
			'Una parecida y más sencilla': 'Fraction(22, 7)'
		}
	],
	[
		'exacto',
		'r',
		'from sympy import sqrt\nr = sqrt(2)',
		{
			'Con decimales': '1.4142135623730951',
			'Con treinta cifras': '1.41421356237309504880168872421'
		}
	],
	[
		'exacto',
		'r',
		'from sympy import Integer\nr = Integer(7)',
		{
			'Como entero de Python': '7'
		}
	],
	[
		'complejo',
		'z',
		'z = 3 + 4j',
		{
			'Módulo y argumento': '(5.0, 0.9272952180016122)',
			'El ángulo, en grados': '53.13010235415598',
			'Sus dos partes': '(3.0, 4.0)',
			'Su conjugado': '(3-4j)',
			'Su inverso': '(0.12-0.16j)'
		}
	],
	// El cero no tiene inverso.
	[
		'complejo',
		'z',
		'z = 0j',
		{
			'Módulo y argumento': '(0.0, 0.0)',
			'El ángulo, en grados': '0.0',
			'Sus dos partes': '(0.0, 0.0)',
			'Su conjugado': '-0j'
		}
	],
	[
		'exacto_complejo',
		'z',
		'from sympy import I\nz = 3 + 4*I',
		{
			'Con decimales': '(3+4j)',
			'Módulo y argumento': '(5.0, 0.9272952180016122)',
			'El ángulo, en grados': '53.13010235415598',
			'Su inverso': '(3 - 4*I)/25'
		}
	],
	[
		'complejos',
		'v',
		'v = [1j, 2 + 0j]',
		{
			'Sus módulos': '[1.0, 2.0]',
			'Sus ángulos, en radianes': '[1.5707963267948966, 0.0]',
			'Los que no tienen parte imaginaria': '[2.0]'
		}
	],
	[
		'formula',
		'f',
		'from sympy import symbols\nx = symbols("x")\nf = x**2 - 3*x + 2',
		{
			Derivarla: '2*x - 3',
			Integrarla: 'x**3/3 - 3*x**2/2 + 2*x',
			'Dónde vale cero': '{1, 2}',
			'Su valor en un punto': '0',
			Dibujarla: null,
			'A qué se acerca': '2',
			Simplificarla: 'x**2 - 3*x + 2',
			'Quitar los paréntesis': 'x**2 - 3*x + 2',
			'Ponerla como un producto': '(x - 2)*(x - 1)',
			'Convertirla en función': null
		}
	],
	// La letra ya no está en el cuaderno, y su nombre es de otra cosa.
	[
		'formula',
		'f',
		'from sympy import symbols\nx = symbols("x", positive=True)\nf = x**2 - 4\nx = 5',
		{
			Derivarla: '2*x',
			Integrarla: 'x**3/3 - 4*x',
			'Dónde vale cero': '{-2, 2}',
			'Su valor en un punto': '0',
			Dibujarla: null,
			'A qué se acerca': '-4',
			Simplificarla: 'x**2 - 4',
			'Quitar los paréntesis': 'x**2 - 4',
			'Ponerla como un producto': '(x - 2)*(x + 2)',
			'Convertirla en función': null
		}
	],
	[
		'formula',
		'f',
		'from sympy import symbols\na, x = symbols("a x")\nf = a*x - 6',
		{
			Derivarla: 'a',
			Integrarla: 'a*x**2/2 - 6*x',
			'Despejar x cuando vale cero': '[6/a]',
			'Su valor en un punto': '2*a - 6',
			Simplificarla: 'a*x - 6',
			'Quitar los paréntesis': 'a*x - 6',
			'Ponerla como un producto': 'a*x - 6',
			'Convertirla en función': null
		}
	],
	[
		'ecuacion',
		'e',
		'from sympy import Eq, symbols\nx = symbols("x")\ne = Eq(x**2, 4)',
		{
			'Despejar x': '{-2, 2}',
			'Pasarlo todo a un lado': 'x**2 - 4'
		}
	],
	[
		'soluciones',
		's',
		'from sympy import Matrix, linsolve\ns = linsolve((Matrix([[1, 1], [1, -1]]), Matrix([3, 1])))',
		{
			'Sus números, en una lista': '[2, 1]'
		}
	],
	[
		'soluciones',
		's',
		'from sympy import S, solveset, symbols\nx = symbols("x")\ns = solveset(x**2 - 1, x, S.Reals)',
		{
			'En una lista': '[-1, 1]'
		}
	],
	[
		'funcion',
		'f',
		'def f(x):\n    return x**2 - 3',
		{
			'Su valor en un punto': '1',
			'Tabla de valores': '[(1, -2), (2, 1), (3, 6), (4, 13)',
			'Dónde vale cero': '[(-1.8, -1.7), (1.7, 1.8)]',
			'Pendiente en un punto': /^(4\.0000|3\.9999)/,
			'Área debajo': '-3.335'
		}
	],
	[
		'tabla',
		't',
		't = [\n    {"día": "lunes", "kilos": 3},\n    {"día": "martes", "kilos": 5},\n    {"día": "lunes", "kilos": 1},\n]',
		{
			'La columna kilos': '[3, 5, 1]',
			'Sumar kilos': '9',
			'Ordenar por kilos': "[{'día': 'lunes', 'kilos': 1}, {'día': 'lunes', 'kilos': 3}",
			'Sumar kilos por día': "{'lunes': 4, 'martes': 5}",
			'Cuántas filas hay de cada día': "Counter({'lunes': 2, 'martes': 1})",
			'Pasarla a pandas': '5'
		}
	],
	[
		'pandas',
		't',
		'import pandas as pd\nt = pd.DataFrame([{"día": "lunes", "kilos": 3}, {"día": "martes", "kilos": 5}])',
		{
			'Resumen de los números': 'mean',
			'Sumar kilos': '8',
			'Ordenar por kilos': 'martes',
			'Sumar kilos por día': 'lunes',
			'Cuántas filas hay de cada día': 'martes'
		}
	],
	[
		'pandas',
		't',
		'import io\nimport pandas as pd\nt = pd.read_csv(io.StringIO("mes;total;nota\\nenero;1,5;\\nmayo;3;bien"), sep=";", decimal=",")',
		{
			'Resumen de los números': 'mean',
			'Sumar total': '4.5',
			'Ordenar por total': 'mayo',
			'Sumar total por mes': 'enero',
			'Cuántas filas hay de cada mes': 'mayo'
		}
	],
	[
		'red',
		'red',
		'red = {"A": {"B": 9, "C": 2}, "B": {"D": 1}, "C": {"B": 1}, "D": {}}',
		{
			'Los vecinos de A': "{'B': 9, 'C': 2}",
			'Cuántas uniones tiene cada uno': "{'A': 2, 'B': 1, 'C': 1, 'D': 0}",
			'Hasta dónde se llega desde A': "['A', 'B', 'C', 'D']",
			'El camino que menos cuesta de A a D': "['A', 'C', 'B', 'D']",
			Dibujarla: null
		}
	]
];
/** Resultados con los que no hay nada más que hacer. */
const FINALES = /^(LinearRegression|Series|Symbol|function)$/;

process.on('uncaughtException', (error) => {
	console.log(String(error.stack ?? error).slice(-2000));
	process.exit(1);
});
/** `sympy` y `numpy` ponen cada fila de una matriz en su línea. */
const junto = (texto) => String(texto).replace(/\s/g, '');
const elegidas = process.argv.slice(2);
const { atender } = python.pyimport('cuaderno');
const fallos = [];
let pulsados = 0;

async function ejecutar(codigo) {
	await python.loadPackagesFromImports(codigo, { messageCallback: () => {} });
	return JSON.parse(atender('ejecutar', JSON.stringify([codigo, ++pulsados, {}, false])));
}
const deCero = () =>
	python.runPython(`import cuaderno
cuaderno.ambiente.clear()
cuaderno.ambiente["__name__"] = "__main__"
exec(cuaderno.INICIO, cuaderno.ambiente)`);

/** Lo que se ofrece con un nombre, como lo mira el laboratorio. */
function ofrecer(nombre, memoria, codigo) {
	const uno = memoria.find((otro) => otro.nombre === nombre);
	if (!uno) return { clase: null, botones: [] };
	const contexto = {
		memoria,
		escrito: hallar(codigo).findLast((hallado) => hallado.nombre === nombre),
		polinomio: esPolinomio(codigo, nombre)
	};
	return { uno, clase: claseDeNombre(uno, contexto), botones: acciones(uno, contexto) };
}

for (const [clase, nombre, codigo, esperado] of CASOS) {
	if (elegidas.length && !elegidas.includes(clase)) continue;
	deCero();
	const caso = `${clase} (${codigo.split('\n').at(-1)})`;
	const inicio = await ejecutar(codigo);
	const { clase: suya, botones } = ofrecer(nombre, inicio.nombres, codigo);
	if (inicio.error || suya !== clase) {
		fallos.push(`${caso}: es ${suya}. ${inicio.error?.mensaje ?? ''}`);
		continue;
	}
	const textos = botones.map(({ texto }) => texto);
	for (const texto of Object.keys(esperado))
		if (!textos.includes(texto)) fallos.push(`${caso}: no ofrece «${texto}»`);
	for (const { texto, codigo: suyo, da } of botones) {
		const fallar = (que) => fallos.push(`${caso}, «${texto}»: ${que}\n${suyo}\n`);
		if (!(texto in esperado)) {
			fallar('no está en esta prueba');
			continue;
		}
		deCero();
		await ejecutar(codigo);
		const { error, valor, nombres, graficas } = await ejecutar(suyo);
		const debe = esperado[texto];
		if (error) fallar(error.mensaje);
		else if (
			debe instanceof RegExp ? !debe.test(valor) : debe && !junto(valor).includes(junto(debe))
		)
			fallar(`da ${valor}, y no ${debe}`);
		else if (/^Dibujar/.test(texto) && !graficas?.length) fallar('no dibuja nada');
		if (error || !da) continue;

		// Con lo que da se puede seguir, y todo lo que se ofrece funciona.
		const { uno, clase: otra, botones: siguientes } = ofrecer(da, nombres, suyo);
		if (!uno) fallar(`${da} no queda en la memoria`);
		else if (!siguientes.length && !FINALES.test(uno.tipo) && uno.texto !== '1')
			fallar(`con ${da}, que es ${uno.tipo} (${otra}), no se puede seguir`);
		for (const siguiente of siguientes) {
			const { error } = await ejecutar(siguiente.codigo);
			if (error) fallar(`y con ${da}, «${siguiente.texto}»: ${error.mensaje}\n${siguiente.codigo}`);
		}
	}
}
const probadas = new Set(CASOS.map(([clase]) => clase));
for (const clase of Object.keys(CLASES))
	if (!probadas.has(clase)) fallos.push(`${clase}: no está en esta prueba`);

console.log(fallos.join('\n'));
console.log(`${pulsados} códigos, ${fallos.length} con fallos`);
process.exit(fallos.length ? 1 : 0);
