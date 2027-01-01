import type { Nombre } from '#lib/python/cuaderno.svelte.ts';
import { libre } from '../python.ts';
import { hacer, losOtros, si, type Accion, type Contexto } from './escribir.ts';

const medidas = ({ es }: Nombre) => (es?.clase === 'matriz' && es.medidas) || [0, 0];
const conDecimales = ({ texto }: Nombre) => /\d(\.|e[+-])/.test(texto);
const MATRIX = 'from sympy import Matrix';

/**
 * Una cuenta exacta con matrices. Un 0.1 no es una décima justa, y con él se dan por buenas una
 * inversa que no existe o una sola solución donde hay infinitas. Antes se pasa a fracción.
 */
function exacta(datos: Nombre[], trae: string[], cuenta: (matrices: string) => string) {
	const matrices = datos
		.map(({ nombre, es }) => (es?.de === 'sympy' ? nombre : `Matrix(${nombre})`))
		.join(', ');
	const varias = datos.length > 1 ? `(${matrices})` : matrices;
	const decimales = datos.some(conDecimales);
	const usa = [
		...trae,
		...si(matrices.includes('Matrix('), 'Matrix'),
		...si(decimales, 'nsimplify')
	];
	return {
		trae: usa.length ? `from sympy import ${usa.sort().join(', ')}` : '',
		nota: decimales ? 'Los decimales se pasan a fracciones, para que la cuenta sea exacta.' : '',
		cuenta: cuenta(decimales ? `nsimplify(${varias}, rational=True)` : varias)
	};
}

/** Cómo se hace cada cosa con listas de Python, con sympy y con numpy. */
function conListas(una: Nombre) {
	const A = una.nombre;
	const enListas = ({ nombre, es }: Nombre) => (es?.de === 'lista' ? nombre : `${nombre}.tolist()`);
	/** Con una matriz que ya se llama `fila`, la vuelta de dentro leería la que no es. */
	const deFila = (otra: string) => libre(['fila', 'renglon'], [otra]);
	const justa = (texto: string, da: string, que: string) => {
		const { cuenta, ...resto } = exacta([una], [], (matriz) => `${matriz}${que}`);
		return hacer(texto, cuenta, { ...resto, da });
	};
	return {
		trasponer: { cuenta: `[list(columna) for columna in zip(*${A})]`, trae: '' },
		por: (B: Nombre): { cuenta: string; trae: string; nota?: string } => {
			const fila = deFila(B.nombre);
			const casilla = `sum(a * b for a, b in zip(${fila}, columna))`;
			return {
				cuenta: `[[${casilla} for columna in zip(*${enListas(B)})] for ${fila} in ${A}]`,
				nota: 'Cada casilla: una fila de la primera por una columna de la segunda.',
				trae: ''
			};
		},
		mas: (B: Nombre) => ({
			cuenta: `[[x + y for x, y in zip(f, g)] for f, g in zip(${A}, ${enListas(B)})]`,
			trae: ''
		}),
		aplicar: (v: string) => {
			const fila = deFila(v);
			return {
				cuenta: `[sum(a * x for a, x in zip(${fila}, ${v})) for ${fila} in ${A}]`,
				trae: ''
			};
		},
		resolver: (b: Nombre) => exacta([una, b], ['linsolve'], (dos) => `linsolve(${dos})`),
		determinante: justa('Determinante', `${A}_determinante`, '.det()'),
		inversa: justa('Inversa', `${A}_inversa`, '.inv()'),
		otras: [] as Accion[]
	};
}
function conSympy(una: Nombre): ReturnType<typeof conListas> {
	const M = una.nombre;
	const enSympy = ({ nombre, es }: Nombre) =>
		es?.de === 'sympy' ? { otra: nombre, trae: '' } : { otra: `Matrix(${nombre})`, trae: MATRIX };
	return {
		trasponer: { cuenta: `${M}.T`, trae: '' },
		por: (B) => ({ cuenta: `${M} * ${enSympy(B).otra}`, trae: enSympy(B).trae }),
		mas: (B) => ({ cuenta: `${M} + ${enSympy(B).otra}`, trae: enSympy(B).trae }),
		aplicar: (v) => ({ cuenta: `${M} * Matrix(${v})`, trae: MATRIX }),
		resolver: (b) => exacta([una, b], ['linsolve'], (dos) => `linsolve(${dos})`),
		determinante: hacer('Determinante', `${M}.det()`, { da: `${M}_determinante` }),
		inversa: hacer('Inversa', `${M}.inv()`, { da: `${M}_inversa` }),
		otras: [
			hacer('Con decimales', `${M}.evalf(6)`, { da: `${M}_decimal` }),
			hacer('Pasarla a listas de Python', `${M}.tolist()`, { da: `${M}_listas` })
		]
	};
}
function conNumpy({ nombre: N }: Nombre): ReturnType<typeof conListas> {
	const np = 'import numpy as np';
	const enNumpy = ({ nombre, es }: Nombre) =>
		es?.de === 'numpy'
			? { otra: nombre, trae: '' }
			: { otra: `np.array(${nombre}, dtype=float)`, trae: np };
	return {
		trasponer: { cuenta: `${N}.T`, trae: '' },
		por: (B) => ({ cuenta: `${N} @ ${enNumpy(B).otra}`, trae: enNumpy(B).trae }),
		mas: (B) => ({ cuenta: `${N} + ${enNumpy(B).otra}`, trae: enNumpy(B).trae }),
		aplicar: (v) => ({ cuenta: `${N} @ ${v}`, trae: '' }),
		resolver: (b) => ({ cuenta: `np.linalg.solve(${N}, ${b.nombre})`, trae: np, nota: '' }),
		determinante: hacer('Determinante', `np.linalg.det(${N})`, {
			trae: np,
			nota: 'numpy calcula con decimales: las últimas cifras pueden fallar.',
			da: `${N}_determinante`
		}),
		inversa: hacer('Inversa', `np.linalg.inv(${N})`, { trae: np, da: `${N}_inversa` }),
		otras: [hacer('Pasarla a listas de Python', `${N}.tolist()`, { da: `${N}_listas` })]
	};
}

export function conMatriz(una: Nombre, { memoria, escrito }: Contexto): Accion[] {
	const [alto, ancho] = medidas(una);
	const A = una.nombre;
	const suya = { lista: conListas, exacta: conListas, sympy: conSympy, numpy: conNumpy };
	const con = suya[una.es?.de ?? 'lista'](una);
	const poner = (
		texto: string,
		{ cuenta, ...resto }: { cuenta: string; trae: string; nota?: string },
		da: string
	) => hacer(texto, cuenta, { ...resto, da });

	const otras = losOtros(una, memoria);
	const deAlto = otras.filter((otra) => medidas(otra)[0] === ancho).slice(0, 2);
	const iguales = otras.find((otra) => medidas(otra).join() === [alto, ancho].join());
	const listas = otras.filter(({ es }) => es?.clase === 'lista' && !es.compleja);
	const vector = listas.find(({ es }) => es?.cuantos === ancho)?.nombre;
	const suyos = escrito?.que === 'sistema' && escrito.nombreResultados;
	const resultados = listas.find(
		({ nombre, es }) => es?.cuantos === alto && (!suyos || nombre === suyos)
	);
	const cuadrada = alto === ancho;
	const resolver = resultados
		? [
				poner(
					`Resolver el sistema con ${resultados.nombre}`,
					con.resolver(resultados),
					`${A}_solucion`
				)
			]
		: [];
	return [
		...si(suyos, ...resolver),
		poner('Trasponer', con.trasponer, `${A}_traspuesta`),
		...si(cuadrada, poner('Multiplicar por sí misma', con.por(una), `${A}_al_cuadrado`)),
		...deAlto.map((B) => poner(`Multiplicar por ${B.nombre}`, con.por(B), `${A}_por_${B.nombre}`)),
		...(iguales
			? [poner(`Sumar con ${iguales.nombre}`, con.mas(iguales), `${A}_mas_${iguales.nombre}`)]
			: []),
		poner(
			`Aplicarla a ${vector ?? 'un vector'}`,
			con.aplicar(vector ?? `[${Array(ancho).fill('1').join(', ')}]`),
			`${A}_por_${vector ?? 'vector'}`
		),
		...si(cuadrada, con.determinante, con.inversa),
		...si(!suyos, ...resolver),
		...con.otras
	];
}
