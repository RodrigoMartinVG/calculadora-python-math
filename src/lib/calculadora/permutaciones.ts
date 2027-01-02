/** Permutaciones: cómo se leen, `(1 3 2)(4 5)`, y lo que se hace con una o con dos. */
import {
	conSusNombres,
	frase,
	textoDe,
	trozos,
	enRenglones,
	type Datos,
	type Lectura,
	type Operacion,
	type Parte,
	type Propio
} from './operacion.ts';
import { Ilegible } from './papel.ts';

/** A dónde va cada uno: en el sitio 0, a dónde va el 1. */
type Va = number[];
export interface Permutacion extends Propio {
	clase: 'permutacion';
	va: Va;
}
const TOPE = 60;

/* ---------- Leerlas y escribirlas ---------- */

const ciclosDe = (va: Va) => {
	const vistos = new Set<number>();
	const ciclos: number[][] = [];
	for (let x = 1; x <= va.length; x++) {
		const ciclo: number[] = [];
		for (let y = x; !vistos.has(y); y = va[y - 1]!) {
			vistos.add(y);
			ciclo.push(y);
		}
		if (ciclo.length > 1) ciclos.push(ciclo);
	}
	return ciclos;
};
const enCiclos = (va: Va, separa = ' ') =>
	ciclosDe(va)
		.map((ciclo) => `(${ciclo.join(separa)})`)
		.join('') || '(1)';
const aTexto = (va: Va) =>
	// Si el último no se mueve, sus ciclos no dicen que está.
	va.at(-1) === va.length ? `[${va.join(', ')}]` : enCiclos(va);
const enDosFilas = (va: Va) =>
	`\\left(\\begin{matrix}${va.map((_, i) => i + 1).join(' & ')} \\\\ ${va.join(' & ')}\\end{matrix}\\right)`;

export const pareceCiclos = (texto: string) =>
	/^\s*(?:\(\s*\d+(?:[\s,]+\d+)*\s*\)\s*)+$/.test(texto);
function leerVa(texto: string): Va {
	const limpio = texto.trim();
	const numeros = (trozo: string) =>
		trozo
			.split(/[\s,;]+/)
			.filter(Boolean)
			.map(Number);
	const lista = /^\[([\d\s,;]*)\]$/.exec(limpio)?.[1];
	if (lista !== undefined) {
		const va = numeros(lista);
		if (!va.length || va.toSorted((a, b) => a - b).some((uno, i) => uno !== i + 1))
			throw new Ilegible(
				`Entre corchetes va a dónde va cada uno: los números del 1 al ${va.length || 3}, sin repetir.`
			);
		return va;
	}
	if (!pareceCiclos(limpio))
		throw new Ilegible('Una permutación se escribe por sus ciclos: (1 3 2)(4 5).');
	const ciclos = [...limpio.matchAll(/\(([^()]*)\)/g)].map(([, dentro]) => numeros(dentro!));
	if (ciclos.some((ciclo) => new Set(ciclo).size < ciclo.length))
		throw new Ilegible('En un ciclo cada número va una vez: (1 3 2).');
	if (ciclos.flat().includes(0)) throw new Ilegible('Se cuentan desde el 1.');
	const ultimo = Math.max(...ciclos.flat());
	if (ultimo > TOPE) throw new Ilegible(`Aquí caben números hasta ${TOPE}.`);
	// El de la derecha va primero, como en f(g(x)).
	return Array.from({ length: ultimo }, (_, i) =>
		ciclos.reduceRight((x, ciclo) => {
			const sitio = ciclo.indexOf(x);
			return sitio < 0 ? x : ciclo[(sitio + 1) % ciclo.length]!;
		}, i + 1)
	);
}
const CICLOS = `

def ciclos(s):
    vistos, todos = set(), []
    for x in s:
        ciclo = []
        while x not in vistos:
            vistos.add(x)
            ciclo.append(x)
            x = s[x]
        if len(ciclo) > 1:
            todos.append(ciclo)
    return todos

`;
const hacer = (nombre: string, va: Va): Permutacion => ({
	clase: 'permutacion',
	nombre,
	va,
	latex: enCiclos(va, '\\;'),
	dice: `Una permutación de ${va.length} cosas`,
	lineas: [
		enRenglones(
			`${nombre} = {`,
			va.map((a, i) => `${i + 1}: ${a}`),
			'}'
		),
		CICLOS
	]
});
export const leerPermutacion = (nombre: string, texto: string) => hacer(nombre, leerVa(texto));
/** Dos que mueven cosas distintas: las que le faltan a cada una se quedan quietas. */
export function igualar(unas: Permutacion[]) {
	const largo = Math.max(...unas.map(({ va }) => va.length));
	return unas.map(({ nombre, va }) =>
		hacer(
			nombre,
			Array.from({ length: largo }, (_, i) => va[i] ?? i + 1)
		)
	);
}

/* ---------- Ayudas ---------- */

const suyas = (d: Datos) => d.conjuntos as Permutacion[];
const una = (d: Datos) => suyas(d)[0]!;
const n = (d: Datos) => una(d).nombre;
/** Un diccionario de Python, `{1: 3, 2: 1}`, como permutación. */
function enPermutacion(lectura: Lectura): Parte {
	const va = [...textoDe(lectura).matchAll(/(\d+): (\d+)/g)]
		.toSorted(([, a], [, b]) => Number(a) - Number(b))
		.map(([, , a]) => Number(a));
	const ciclos = ciclosDe(va).length ? enCiclos(va, '\\;') : '\\text{id}';
	return { formula: `${enDosFilas(va)} = ${ciclos}`, texto: aTexto(va), como: 'conjuntos' };
}
const daOtra = (lectura: Lectura, ...notas: string[]) => ({
	partes: [enPermutacion(lectura)],
	notas
});
const ORDEN: Operacion = {
	id: 'orden',
	clase: 'permutacion',
	texto: 'Orden',
	busca: ['Orden de una permutación', 'cuántas veces hasta volver'],
	titulo: (d) => `Orden de ${n(d)}`,
	codigo: (d) => ({
		trae: ['from math import lcm'],
		lineas: [`lcm(*[len(ciclo) for ciclo in ciclos(${n(d)})])`]
	}),
	enunciado: (d) => `\\text{orden de } ${una(d).latex}`,
	leer: (lectura) => ({
		partes: [{ formula: textoDe(lectura) }],
		notas:
			textoDe(lectura) === '1'
				? ['No mueve nada.']
				: [`Al hacerla ${textoDe(lectura)} veces, todo vuelve a su sitio.`]
	})
};
const SIGNO: Operacion = {
	id: 'signo',
	clase: 'permutacion',
	texto: 'Signo',
	busca: ['Signo de una permutación', 'paridad, par o impar'],
	titulo: (d) => `Signo de ${n(d)}`,
	codigo: (d) => ({
		lineas: [`(-1)**sum(len(ciclo) - 1 for ciclo in ciclos(${n(d)}))`]
	}),
	enunciado: (d) => `\\text{signo de } ${una(d).latex}`,
	leer: (lectura) => ({
		partes: [{ formula: textoDe(lectura) }],
		notas: [
			textoDe(lectura) === '1'
				? 'Es par: se hace con un número par de cambios de dos en dos.'
				: 'Es impar: se hace con un número impar de cambios de dos en dos.'
		]
	})
};
const LOS_CICLOS: Operacion = {
	id: 'ciclos',
	clase: 'permutacion',
	texto: 'Ciclos',
	busca: ['Ciclos de una permutación', 'descomponer, disjuntos'],
	titulo: (d) => `Ciclos de ${n(d)}`,
	codigo: (d) => ({ lineas: [`ciclos(${n(d)})`] }),
	enunciado: (d) => enDosFilas(una(d).va),
	leer(lectura, d) {
		const suyos = trozos(lectura);
		if (!suyos.length) return frase('No tiene: no mueve nada.');
		const quietos = una(d).va.flatMap((a, i) => (a === i + 1 ? [a] : []));
		return {
			partes: [
				{
					formula: suyos.map((ciclo) => `(${trozos(ciclo).map(textoDe).join('\\;')})`).join('')
				}
			],
			notas: [
				'Cada uno va al que tiene a su derecha, y el último, al primero.',
				...(quietos.length ? [`No se mueven: ${quietos.join(', ')}.`] : [])
			]
		};
	}
};
const INVERSA: Operacion = {
	id: 'inversa',
	clase: 'permutacion',
	texto: 'Inversa',
	busca: ['Inversa de una permutación', 'deshacer'],
	titulo: (d) => `Inversa de ${n(d)}`,
	codigo: (d) => ({ lineas: [`{b: a for a, b in sorted(${n(d)}.items())}`] }),
	enunciado: (d) => `${una(d).latex}^{-1}`,
	leer: (lectura) => daOtra(lectura)
};

export const CON_UNA: Operacion[] = [
	{
		id: 'todo_permutacion',
		clase: 'permutacion',
		texto: 'Ver todo',
		busca: ['Todo sobre una permutación', 'analizar, grupo simétrico'],
		titulo: (d) => `Todo sobre ${n(d)}`,
		junta: () => [
			{ nombre: 'sus_ciclos', operacion: LOS_CICLOS },
			{ nombre: 'orden', operacion: ORDEN },
			{ nombre: 'signo', operacion: SIGNO },
			{ nombre: 'inversa', operacion: INVERSA }
		],
		remate: (dieron) => ({ lineas: [conSusNombres(dieron)] }),
		codigo: () => ({ lineas: [] }),
		enunciado: (d) => `${n(d)} = ${enDosFilas(una(d).va)}`
	},
	LOS_CICLOS,
	INVERSA,
	ORDEN,
	SIGNO,
	{
		id: 'repetir',
		clase: 'permutacion',
		texto: 'Repetirla',
		busca: ['Potencia de una permutación', 'repetir, elevar'],
		campos: [{ id: 'k', antes: '', de: '2', entero: [0, 10000] }],
		titulo: (d) => `${n(d)}, ${veces(d)} veces`,
		codigo: (d) => ({
			lineas: [
				`varias = {x: x for x in ${n(d)}}`,
				`for _ in range(${veces(d)}):`,
				`    varias = {x: ${n(d)}[y] for x, y in varias.items()}`,
				'varias'
			]
		}),
		enunciado: (d) => `\\left[${una(d).latex}\\right]^{${veces(d)}}`,
		leer: (lectura) => daOtra(lectura)
	}
];
const veces = (d: Datos) => {
	const { k } = d.campos;
	return k?.que === 'numero' ? k.texto : '';
};

const losDos = (d: Datos) => suyas(d).map(({ latex }) => latex);
export const CON_DOS: Operacion[] = [
	{
		id: 'componer',
		clase: 'permutacion',
		texto: 'A ∘ B',
		busca: ['Componer dos permutaciones', 'producto, multiplicar'],
		titulo: () => 'A ∘ B: primero B, y después A',
		codigo: () => ({ lineas: ['{x: A[B[x]] for x in B}'] }),
		enunciado: (d) => losDos(d).join(' \\circ '),
		leer: (lectura) =>
			daOtra(
				lectura,
				'Primero se hace B y después A, como en f(g(x)). En algunos libros va al revés.'
			)
	},
	{
		id: 'conmutan',
		clase: 'permutacion',
		texto: '¿Da igual el orden?',
		busca: ['¿Conmutan dos permutaciones?', 'el orden, conmutar'],
		titulo: () => '¿Da igual hacer antes A o B?',
		codigo: () => ({
			lineas: ['# Los que acaban en otro sitio.', '[x for x in A if A[B[x]] != B[A[x]]]']
		}),
		enunciado: (d) => `A = ${losDos(d)[0]},\\quad B = ${losDos(d)[1]}`,
		leer(lectura) {
			const otros = trozos(lectura).map(textoDe);
			return {
				frase: otros.length
					? `No: el ${otros[0]} acaba en otro sitio.`
					: 'Sí: conmutan, y todos acaban en el mismo sitio.',
				partes: [],
				notas: otros.length > 1 ? [`Cambian de sitio: ${otros.join(', ')}.`] : []
			};
		}
	}
];
