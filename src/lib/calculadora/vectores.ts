/** Lo que se hace con un vector o con dos: una matriz de una sola fila, o de una sola columna. */
import type { Medidas } from './escribir.ts';
import {
	conSusNombres,
	enLatex,
	medidas,
	sola,
	textoDe,
	trozos,
	type Datos,
	type Lectura,
	type Matriz,
	type Operacion,
	type Respuesta
} from './operacion.ts';
import { letras } from './papel.ts';

export const esVector = ([filas, columnas]: Medidas) => (filas === 1) !== (columnas === 1);
const una = ({ matrices }: Datos) => matrices[0]!;
const dos = ({ matrices }: Datos) => [matrices[0]!, matrices[1]!] as const;
const cuantos = (matriz: Matriz) => Math.max(...medidas(matriz));
const comoDos = (d: Datos, signo: string) => dos(d).map(enLatex).join(signo);
const conLetras = (d: Datos) => letras(...d.matrices.flatMap(({ filas }) => filas.flat())).length;

const DE_UNO = { cuando: ([a]: Medidas[]) => esVector(a!) };
const NORMA: Operacion = {
	...DE_UNO,
	id: 'norma',
	texto: 'Longitud',
	busca: ['Longitud de un vector', 'norma, módulo'],
	titulo: (d) => `Longitud de ${una(d).nombre}`,
	codigo: (d) => ({ de: ['simplify'], lineas: [`simplify(${una(d).nombre}.norm())`] }),
	enunciado: (d) => `\\left\\|${enLatex(una(d))}\\right\\|`
};
const UNITARIO: Operacion = {
	...DE_UNO,
	id: 'unitario',
	texto: 'Con longitud 1',
	busca: ['Vector de longitud 1', 'unitario, normalizar, dirección'],
	titulo: (d) => `${una(d).nombre}, con longitud 1`,
	no: (d) =>
		una(d)
			.filas.flat()
			.every((nodo) => nodo.que === 'numero' && !Number(nodo.texto))
			? 'El vector de ceros no apunta a ningún sitio.'
			: '',
	codigo: (d) => ({ de: ['simplify'], lineas: [`simplify(${una(d).nombre}.normalized())`] }),
	enunciado: (d) =>
		`\\frac{${una(d).nombre}}{\\left\\|${una(d).nombre}\\right\\|},\\; ${una(d).nombre} = ${enLatex(una(d))}`,
	leer: (lectura) => sola(lectura, 'Apunta al mismo sitio, y mide 1.')
};
const TODO: Operacion = {
	...DE_UNO,
	id: 'todo_vector',
	texto: 'Ver todo',
	titulo: (d) => `Todo sobre ${una(d).nombre}`,
	junta: () => [
		{ nombre: 'longitud', operacion: NORMA },
		{ nombre: 'unitario', operacion: UNITARIO }
	],
	remate: (dieron) => ({ lineas: [conSusNombres(dieron)] }),
	codigo: () => ({ lineas: [] }),
	enunciado: (d) => enLatex(una(d))
};
export const DE_UN_VECTOR: Operacion[] = [TODO, NORMA, UNITARIO];

/* ---------- Con dos ---------- */

const DE_DOS = { cuando: (suyas: Medidas[]) => suyas.every(esVector) };
const igualDeLargos = (d: Datos) => {
	const [a, b] = dos(d).map(cuantos) as [number, number];
	return a === b ? '' : `Tienen que llevar los mismos números: A tiene ${a}, y B, ${b}.`;
};
const mismaForma = (d: Datos) => {
	const [a, b] = dos(d).map((uno) => medidas(uno).join());
	return igualDeLargos(d) || (a === b ? '' : 'Uno está en una fila y el otro en una columna.');
};
/** Lo que se ve en el ángulo que forman, a partir de lo que da su producto escalar. */
const SON = (texto: string) => (texto === '0' ? ['Es 0: son perpendiculares.'] : []);

export const DE_DOS_VECTORES: Operacion[] = [
	{
		...DE_DOS,
		id: 'escalar',
		texto: 'Producto escalar',
		busca: ['Producto escalar de dos vectores', 'punto, interno'],
		titulo: () => 'A por B, producto escalar',
		no: igualDeLargos,
		codigo: () => ({ de: ['simplify'], lineas: ['simplify(A.dot(B))'] }),
		enunciado: (d) => comoDos(d, ' \\cdot '),
		leer: (lectura) => sola(lectura, ...SON(textoDe(lectura)))
	},
	{
		...DE_DOS,
		id: 'vectorial',
		texto: 'Producto vectorial',
		busca: ['Producto vectorial de dos vectores', 'cruz, perpendicular'],
		titulo: () => 'A por B, producto vectorial',
		no: (d) =>
			dos(d).every((uno) => cuantos(uno) === 3)
				? mismaForma(d)
				: 'El producto vectorial es de dos vectores de 3 números.',
		codigo: () => ({ de: ['simplify'], lineas: ['simplify(A.cross(B))'] }),
		enunciado: (d) => comoDos(d, ' \\times '),
		leer: (lectura) =>
			sola(
				lectura,
				/^Matrix\(\[+0\]?, \[?0\]?, \[?0\]+\)$/.test(textoDe(lectura))
					? 'Es 0: van en la misma dirección.'
					: 'Es perpendicular a los dos, y mide lo que el área del paralelogramo que forman.'
			)
	},
	{
		...DE_DOS,
		id: 'angulo',
		texto: 'Ángulo',
		busca: ['Ángulo entre dos vectores', 'grados, perpendiculares'],
		titulo: () => 'El ángulo entre A y B',
		no: igualDeLargos,
		codigo: () => ({
			de: ['acos', 'N', 'pi', 'simplify'],
			lineas: ['angulo = simplify(acos(A.dot(B)/(A.norm()*B.norm())))', 'angulo, N(angulo*180/pi)']
		}),
		enunciado: (d) => `\\text{ángulo entre } ${comoDos(d, '\\text{ y }')}`,
		leer(lectura, d): Respuesta {
			const [radianes, grados] = trozos(lectura) as [Lectura, Lectura];
			const suyos = Number(textoDe(grados));
			if (/nan/.test(textoDe(radianes)))
				return {
					frase: 'El vector de ceros no forma ángulo con nada.',
					sin: true,
					partes: [],
					notas: []
				};
			if (conLetras(d) || !Number.isFinite(suyos)) return sola(radianes, 'Va en radianes.');
			const en = { 0: ': van al mismo sitio', 90: ': son perpendiculares', 180: ': van al revés' };
			const redondo = Number(suyos.toFixed(6));
			return sola(
				radianes,
				`Son ${Number(suyos.toPrecision(6))}°${en[redondo as keyof typeof en] ?? ''}.`
			);
		}
	},
	{
		...DE_DOS,
		id: 'proyeccion',
		texto: 'Proyectar A sobre B',
		busca: ['Proyección de un vector sobre otro', 'sombra'],
		titulo: () => 'La proyección de A sobre B',
		no: igualDeLargos,
		codigo: () => ({ de: ['simplify'], lineas: ['simplify(A.dot(B)/B.dot(B)*B)'] }),
		enunciado: (d) => `\\frac{A \\cdot B}{B \\cdot B}\\, B,\\; A = ${comoDos(d, ',\\; B = ')}`,
		leer: (lectura) =>
			/nan|zoo/.test(textoDe(lectura))
				? {
						frase: 'B es el vector de ceros: no tiene dirección.',
						sin: true,
						partes: [],
						notas: []
					}
				: sola(lectura, 'Es la parte de A que va en la dirección de B, como su sombra.')
	},
	{
		...DE_DOS,
		id: 'distancia',
		texto: 'Distancia',
		busca: ['Distancia entre dos puntos', 'entre vectores'],
		titulo: () => 'La distancia entre A y B',
		no: mismaForma,
		codigo: () => ({ de: ['simplify'], lineas: ['simplify((A - B).norm())'] }),
		enunciado: (d) => `\\left\\|${comoDos(d, ' - ')}\\right\\|`
	},
	{
		...DE_DOS,
		id: 'dibujar',
		texto: 'Dibujarlos',
		busca: ['Dibujar dos vectores', 'flechas'],
		titulo: () => 'Gráfica de A, de B y de su suma',
		no: (d) =>
			dos(d).some((uno) => cuantos(uno) !== 2)
				? 'Se dibujan en un papel los que tienen 2 números.'
				: conLetras(d)
					? 'Con letras no se sabe dónde van.'
					: '',
		codigo: () => ({
			trae: ['import matplotlib.pyplot as plt'],
			lineas: [
				'a, b = [float(n) for n in A], [float(n) for n in B]',
				'suma = [a[0] + b[0], a[1] + b[1]]',
				'for (x, y), nombre, color in [(a, "A", "C0"), (b, "B", "C1"), (suma, "A + B", "C2")]:',
				'    plt.annotate("", (x, y), (0, 0), arrowprops={"arrowstyle": "-|>", "color": color})',
				'    plt.plot([0, x], [0, y], color=color, label=nombre)',
				'# B, puesta al final de A: llega a la suma.',
				'plt.plot([a[0], suma[0]], [a[1], suma[1]], "--", color="C1", alpha=0.6)',
				'plt.legend()',
				'plt.axis("equal")',
				'plt.grid()'
			]
		}),
		enunciado: (d) => `A = ${comoDos(d, ',\\; B = ')}`,
		leer: () => ({ partes: [], notas: ['A + B es ir por A y, desde donde acaba, por B.'] })
	}
];
