/**
 * Qué se propone al escribir lo de cada día, sin abrir un navegador. La barra es el cursor, y lo que
 * se espera tiene que salir lo primero.
 */
import { readFileSync } from 'node:fs';
import process from 'node:process';
import { CompletionContext } from '@codemirror/autocomplete';
import { python } from '@codemirror/lang-python';
import { EditorState } from '@codemirror/state';
import { importar, proponer } from '../src/lib/completar/proponer.ts';

const librerias = JSON.parse(readFileSync('src/lib/completar/nombres.json', 'utf8'));
const NADA = null;
const TODO = 'from sympy import *';
const M = `${TODO}\nM = Matrix([[2, 1], [1, 3]])\nx, y = symbols("x y")\nf = x**2 + 1`;

/** Lo que ponen los demás bloques, lo que se escribe y lo que sale primero. */
const CASOS = [
	// Importar.
	['', 'imp|', 'import'],
	['', 'import num|', 'numpy'],
	['', 'import numpy.li|', 'linalg'],
	['', 'import numpy as n|', NADA],
	['', 'from sym|', 'sympy'],
	['', 'from sympy import sol|', 'solve'],
	['', 'from sympy import solve, dif|', 'diff'],
	['', 'from sympy import (\n    solve,\n    dif|', 'diff'],
	['', 'from sympy import *|', NADA],
	['', 'from math import sq|', 'sqrt'],
	['', 'from algoritmos import mc|', 'mcd'],
	['', 'from mis_funciones import ar|', 'area'],
	['', 'import mis_|', 'mis_funciones'],
	// Una librería, también sin haberla ejecutado.
	['', 'import numpy as np\nnp.li|', 'linspace'],
	['import numpy as np', 'np.li|', 'linspace'],
	['import numpy as np', 'np.ze|', 'zeros'],
	['import numpy as np', 'np.sin|', 'sin'],
	['import numpy as np', 'np.ta|', 'tan'],
	['import numpy as np', 'np.so|', 'sort'],
	['import numpy as np', 'np.linalg.in|', 'inv'],
	['import numpy as np', 'from numpy import linalg as al\nal.de|', 'det'],
	['', 'import sympy as sp\nsp.so|', 'solve'],
	['', 'import mis_funciones\nmis_funciones.ar|', 'area'],
	['', 'import matplotlib.pyplot as plt\nplt.pl|', 'plot'],
	['', 'np.li|', 'linspace'], // se trae al elegirlo
	// Lo que tiene cada cosa.
	[M, 'M.in|', 'inv'],
	[M, 'M.|', 'inv'],
	[M, 'M.ra|', 'rank'],
	[M, 'M.tr|', 'trace'],
	[M, 'M.eig|', 'eigenvals'],
	[M, 'M.T.de|', 'det'],
	[M, 'M.inv().de|', 'det'],
	[M, '(M * M).de|', 'det'],
	[M, '(2 * M).de|', 'det'],
	[M, 'M[0, 0].sim|', 'simplify'],
	[M, 'x.su|', 'subs'],
	[M, 'f.di|', 'diff'],
	[M, 'f.diff(x).sub|', 'subs'],
	[M, '(x**2).di|', 'diff'],
	[M, '(x**2 + 1).fac|', 'factor'],
	[M, 'sin(x).se|', 'series'],
	[M, 'N = M.inv()\nN.de|', 'det'],
	[M, 'M = [1, 2]\nM.ap|', 'append'],
	[TODO, 'M = Matrix([[2, 1], [1, 3]])\nM.in|', 'inv'],
	[TODO, 'M = Matrix([[2, 1]])\nM = M.T\nM.de|', 'det'],
	[TODO, 'Matrix([[2, 1], [1, 3]]).in|', 'inv'],
	['', 'v = [3, 1, 2]\nv.so|', 'sort'],
	['', 'v = [n**2 for n in range(5)]\nv.ap|', 'append'],
	['', '"hola".up|', 'upper'],
	['', 'd = {"a": 1}\nd.it|', 'items'],
	['', 'z = 3 + 4j\nz.co|', 'conjugate'],
	['import numpy as np', 'a = np.array([1, 2])\na.me|', 'mean'],
	['import numpy as np', 'a = np.linspace(0, 1)\n(2 * a).su|', 'sum'],
	['', 'from fractions import Fraction\nq = Fraction(1, 3)\nq.nu|', 'numerator'],
	['', 'import pandas as pd\nt = pd.DataFrame({"a": [1]})\nt.de|', 'describe'],
	['', 'import networkx as nx\nred = nx.Graph()\nred.add_e|', 'add_edge'],
	['', 'from algoritmos import Pila\np = Pila()\np.po|', 'poner'],
	[
		'',
		'class Punto:\n    def __init__(self, x):\n        self.lado = x\n    def mover(self, dx):\n        self.la|',
		'lado'
	],
	['class Punto:\n    def mover(self, dx):\n        pass', 'p = Punto()\np.mo|', 'mover'],
	['', 'v: list = [3, 1]\nv.ap|', 'append'],
	['', 'for i, v in enumerate([1]):\n    v.ap|', NADA],
	['', 'def f():\n    v = [1]\nv.ap|', NADA],
	['', 'algo.in|', NADA],
	['', 'x = 3.|', NADA],
	// Lo suelto.
	[TODO, 'mat|', 'Matrix'],
	[TODO, 'integ|', 'integrate'],
	[TODO, 'sol|', 'solve'],
	[TODO, 'cos|', 'cos'],
	['', 'integ|', 'integrate'],
	['', 'gcd|', 'gcd'],
	['', 'np|', 'np'],
	['', 'pri|', 'print'],
	['', 'sor|', 'sorted'],
	['', 'mc|', 'mcd'],
	['', 'whi|', 'while'],
	['def area(r):\n    return 3 * r', 'are|', 'area'],
	['velocidad = 3', 'velo|', 'velocidad'],
	['mi_velocidad = 3', 'velo|', 'mi_velocidad'],
	['resultado = 3', 're|', 'resultado'],
	['', 'def f(radio):\n    return rad|', 'radio'],
	['', 'f"{pri|}"', 'print'],
	// Los datos de una función.
	['import numpy as np', 'np.linspace(0, 1, nu|', 'num='],
	['', 'sorted([3, 1], re|', 'reverse='],
	['def area(base, altura):\n    return base * altura', 'area(alt|', 'altura='],
	[M, 'f.diff(x).subs(x, ma|', 'max'],
	// Donde no toca proponer nada.
	['', '# pri|', NADA],
	['', '"pri|"', NADA],
	['', 'def pri|', NADA],
	['', 'def f(pri|', NADA],
	['', 'for pri|', NADA],
	['', 'x|', NADA],
	['', '12ab|', NADA],
	['', 'print|', NADA]
];
/** Qué queda al elegir algo que estaba sin importar. */
const TRAER = [
	['', 'gcd', 'from math import gcd\n\n'],
	['import csv\n', 'gcd', 'from math import gcd\nimport csv\n'],
	['from math import pi\npi', 'gcd', 'from math import pi, gcd\npi'],
	['from math import pi  # el de siempre\n', 'gcd', 'from math import pi, gcd  # el de siempre\n'],
	[
		'from math import (\n    pi,\n)\n',
		'gcd',
		'from math import gcd\nfrom math import (\n    pi,\n)\n'
	]
];

const fallos = [];
for (const [otro, escrito, esperado] of CASOS) {
	const pos = escrito.indexOf('|');
	const state = EditorState.create({ doc: escrito.replace('|', ''), extensions: [python()] });
	const salida = await proponer(
		new CompletionContext(state, pos, false),
		{
			librerias,
			otros: otro ? [otro] : [],
			memoria: {},
			archivos: { 'mis_funciones.py': 'def area(r):\n    return 3 * r\n' },
			enteras: [],
			puestas: ['algoritmos']
		},
		async () => []
	);
	const salen = salida?.options.map(({ label }) => label) ?? [];
	if ((salen[0] ?? NADA) !== esperado)
		fallos.push(
			`${JSON.stringify(escrito)}: se esperaba ${esperado} y sale ${salen.slice(0, 4).join(', ') || 'nada'}`
		);
}
for (const [antes, nombre, queda] of TRAER) {
	const { from, insert } = importar(
		antes,
		{ modulo: 'math', linea: `from math import ${nombre}` },
		nombre
	);
	const sale = antes.slice(0, from) + insert + antes.slice(from);
	if (sale !== queda)
		fallos.push(`traer ${nombre} en ${JSON.stringify(antes)}: ${JSON.stringify(sale)}`);
}

if (fallos.length) {
	console.error(fallos.join('\n'));
	process.exit(1);
}
console.log(`${CASOS.length + TRAER.length} casos, todos como se esperaba.`);
