/**
 * Conjuntos: cómo se leen, `{1, 2, 3}`, y lo que se hace con uno o con dos. En su misma área van las
 * permutaciones y las frases lógicas: se cuentan y se combinan igual, sin aproximar nada.
 */
import { Escritor, latex as enLatexDe } from './escribir.ts';
import * as deLogica from './logica.ts';
import { valor } from './numeros.ts';
import {
	conSusNombres,
	enRenglones,
	sola,
	textoDe,
	trozos,
	type Clase,
	type Cosa,
	type Datos,
	type Lectura,
	type Operacion,
	type Parte,
	type Propio,
	type Respuesta
} from './operacion.ts';
import { Ilegible, leer, letras } from './papel.ts';
import * as dePermutaciones from './permutaciones.ts';
import { leerPermutacion, pareceCiclos } from './permutaciones.ts';

/* ---------- Leerlos ---------- */

/** Lo que hay dentro: un número, una palabra, una pareja u otro conjunto. */
interface Elemento {
	que: 'numero' | 'palabra' | 'grupo' | 'conjunto';
	python: string;
	latex: string;
	/** Otra vez como se escribe en la pantalla. */
	texto: string;
	de: Elemento[];
}
export interface Conjunto extends Propio {
	clase: 'conjunto';
	elementos: Elemento[];
}
const TOPE = 500;

/** Por sus comas, sin entrar en lo que va entre llaves o paréntesis. Con «;», por los «;». */
function enTrozos(texto: string) {
	const partir = (separa: string) => {
		const suyos = [''];
		let dentro = 0;
		for (const signo of texto) {
			if ('{([⟨'.includes(signo)) dentro++;
			if ('})]⟩'.includes(signo)) dentro--;
			if (dentro < 0) throw new Ilegible('Sobra una llave o un paréntesis.');
			if (!dentro && separa.includes(signo)) suyos.push('');
			else suyos[suyos.length - 1] += signo;
		}
		if (dentro) throw new Ilegible('Falta cerrar una llave o un paréntesis.');
		return suyos.map((uno) => uno.trim());
	};
	const conPuntos = partir(';\n');
	const suyos = conPuntos.length > 1 ? conPuntos : partir(',');
	return suyos.filter((uno, i) => uno || i < suyos.length - 1);
}
function enPalabra(texto: string) {
	if (/^\p{L}$/u.test(texto)) return texto;
	if (/[\^+*/]/.test(texto))
		try {
			return enLatexDe(leer(texto)); // {x^2, x^3}
		} catch {
			// No es una fórmula: va con sus letras.
		}
	return `\\text{${texto.replace(/[\\{}^~]/g, ' ').replace(/[$%#&_]/g, '\\$&')}}`;
}

function elemento(texto: string): Elemento {
	const llaves = /^\{(.*)\}$/s.exec(texto)?.[1] ?? (texto === '∅' ? '' : undefined);
	if (llaves !== undefined) {
		const de = llaves.trim() ? sinRepetir(enTrozos(llaves).map(elemento)) : [];
		return { que: 'conjunto', de, ...entreLlaves(de, (suyos) => `frozenset(${suyos})`) };
	}
	const parentesis = /^[(⟨](.*)[)⟩]$/s.exec(texto)?.[1];
	if (parentesis !== undefined) {
		const de = enTrozos(parentesis).map(elemento);
		if (de.length < 2) return elemento(parentesis.trim());
		return {
			que: 'grupo',
			de,
			python: `(${de.map((uno) => uno.python).join(', ')})`,
			latex: `(${de.map((uno) => uno.latex).join(', ')})`,
			texto: `(${de.map((uno) => uno.texto).join(', ')})`
		};
	}
	if (!texto) throw new Ilegible('Entre dos comas falta algo.');
	const numero = unNumero(texto);
	if (numero) return numero;
	if (/[{}()"\\|]/.test(texto))
		throw new Ilegible('Dentro va lo que tiene, separado por comas: {1, 2, 3}, {a, b}.');
	if (/[:<>=≤≥≠∈]/.test(texto))
		throw new Ilegible(
			'Con una condición no se puede: aquí va lo que tiene, uno a uno. Por ejemplo: {1, 2, 3}.'
		);
	if (/^(?:[-−]?\d+|\p{L})(?:\s+(?:[-−]?\d+|\p{L}))+$/u.test(texto))
		throw new Ilegible(`Van separados por comas: {${texto.split(/\s+/).join(', ')}}.`);
	return palabra(texto);
}
/** La e y la i de {a, e, i} son letras, y no números. */
function unNumero(texto: string): Elemento | null {
	if (!/\d|π|^pi$/i.test(texto) || /^\p{L}[\p{L}\d]*$/u.test(texto.replace(/^pi$/i, '1')))
		return null;
	try {
		const nodo = leer(texto);
		if (letras(nodo).length) return null;
		const suyo = valor(nodo);
		const entero = suyo?.[1] === 1n ? String(suyo[0]) : '';
		const escrito = entero || new Escritor().formula(nodo);
		return { que: 'numero', python: escrito, latex: enLatexDe(nodo), texto, de: [] };
	} catch (error) {
		if (error instanceof Ilegible) return null;
		throw error;
	}
}
const palabra = (texto: string): Elemento => ({
	que: 'palabra',
	python: JSON.stringify(texto),
	latex: enPalabra(texto),
	texto,
	de: []
});
const sinRepetir = (suyos: Elemento[]) => [
	...new Map(suyos.map((uno) => [uno.python, uno])).values()
];
const entreLlaves = (de: Elemento[], python: (suyos: string) => string) => ({
	python: python(de.length ? `{${de.map((uno) => uno.python).join(', ')}}` : ''),
	latex: de.length ? `\\{${acortar(de.map((uno) => uno.latex)).join(',\\, ')}\\}` : '\\varnothing',
	texto: `{${de.map((uno) => uno.texto).join(', ')}}`
});
/** Con muchos, los primeros y el último. */
const CABEN = 14;
const acortar = (suyos: string[]) =>
	suyos.length > CABEN ? [...suyos.slice(0, CABEN - 2), '\\ldots', suyos.at(-1)!] : suyos;

/** `1, 2, ..., 10`: los que faltan, y su `range`. */
function seguidos(partes: string[]) {
	const puntos = partes.findIndex((parte) => /^(\.{2,}|…)$/.test(parte));
	if (puntos < 0) return null;
	const numeros = partes.filter((_, i) => i !== puntos).map(Number);
	const [desde = 0, sigue = desde + 1] = numeros.slice(0, puntos);
	const hasta = numeros.at(-1)!;
	const paso = sigue - desde;
	const bien =
		puntos > 0 &&
		puntos === partes.length - 2 &&
		numeros.every(Number.isInteger) &&
		paso !== 0 &&
		(hasta - desde) / paso >= puntos &&
		(hasta - desde) % paso === 0 &&
		numeros.slice(0, puntos).every((uno, i) => uno === desde + i * paso);
	if (!bien)
		throw new Ilegible(
			'Con puntos suspensivos van los dos primeros y el último: {1, 2, ..., 10}, {2, 4, ..., 20}.'
		);
	const cuantos = (hasta - desde) / paso + 1;
	caben(cuantos);
	return {
		suyos: Array.from({ length: cuantos }, (_, i) => String(desde + i * paso)),
		python: `set(range(${desde}, ${hasta + Math.sign(paso)}${paso === 1 ? '' : `, ${paso}`}))`
	};
}
function caben(cuantos: number) {
	if (cuantos > TOPE)
		throw new Ilegible(
			`Aquí caben ${TOPE} cosas, y son ${cuantos}. Con tantas, mejor el cuaderno.`
		);
}
/** Lo que traen de `sympy`: `sqrt`, `pi`, `Rational`. */
const nombresDe = (suyos: Elemento[]) => [
	...new Set(
		suyos
			.map(({ python }) => python.replace(/"[^"]*"/g, ''))
			.join(' ')
			.match(/\b(?!frozenset)[A-Za-z]\w*/g) ?? []
	)
];
export function leerConjunto(nombre: string, texto: string): Conjunto {
	const limpio = texto
		.trim()
		.replace(/^\p{Lu}\s*=\s*/u, '')
		.replace(/\.\.\.?(?!\.)/g, (puntos, i: number, todo: string) =>
			// «1..10» son tres partes.
			/[\d\s]/.test(todo[i - 1] ?? '') && /\d/.test(todo[i + puntos.length] ?? '') ? `,…,` : puntos
		)
		.replace(/,\s*,/g, ',');
	if (!limpio) throw new Ilegible('Falta lo que tiene. Por ejemplo: {1, 2, 3}.');
	const dentro = limpio === '∅' ? '' : (/^\{(.*)\}$/s.exec(limpio)?.[1] ?? limpio);
	// {1, 2}, {3} son dos cosas, y no un conjunto sin sus llaves de fuera.
	const partes = enTrozosDe(limpio, dentro);
	const rango = seguidos(partes);
	const escritos = (rango?.suyos ?? partes).map(elemento);
	caben(escritos.length);
	const elementos = sinRepetir(escritos);
	const suyos = entreLlaves(elementos, (uno) => uno || 'set()');
	const cuantas = `${elementos.length} ${elementos.length === 1 ? 'cosa' : 'cosas'}`;
	return {
		clase: 'conjunto',
		nombre,
		elementos,
		latex: suyos.latex,
		dice: !elementos.length
			? 'El conjunto vacío'
			: `Un conjunto de ${cuantas}${elementos.length < escritos.length ? '. Lo repetido cuenta una vez' : ''}`,
		lineas: [
			rango || !elementos.length
				? `${nombre} = ${rango?.python ?? suyos.python}`
				: enRenglones(
						`${nombre} = {`,
						elementos.map((uno) => uno.python),
						'}'
					)
		],
		de: nombresDe(elementos)
	};
}
function enTrozosDe(entero: string, dentro: string) {
	if (!dentro.trim()) return [];
	try {
		return enTrozos(dentro);
	} catch (error) {
		// «{1}, {2}» pierde sus llaves de los lados, y ya no se entiende.
		const sueltos = enTrozos(entero);
		if (sueltos.length > 1) return sueltos;
		throw error;
	}
}

/* ---------- Cada cosa, según cómo se escribe ---------- */

/** Las tres clases, con un ejemplo de cada una para A y para B. */
export const COSAS: { clase: Clase; elegir: string; ejemplos: [a: string, b: string] }[] = [
	{ clase: 'conjunto', elegir: 'Un conjunto', ejemplos: ['{1, 2, 3, 4}', '{3, 4, 5}'] },
	{
		clase: 'permutacion',
		elegir: 'Una permutación',
		ejemplos: ['(1 3 2)(4 5)', '(1 2 3 4 5)']
	},
	{ clase: 'frase', elegir: 'Una frase lógica', ejemplos: ['p y q -> r', 'p -> (q -> r)'] }
];
const DE_LOGICA =
	/[∧∨¬→↔⇒⇔⊕⊻≡&|~!]|[-=]+>|(?<!\p{L})(?:y|o|u|no|not|and|or|xor|sii|entonces|implica)(?!\p{L})/iu;
export function leerCosa(nombre: string, texto: string): Cosa {
	const limpio = texto.trim();
	if (pareceCiclos(limpio) || /^\[[\d\s,;]*\]$/.test(limpio))
		return leerPermutacion(nombre, limpio);
	// «{no, sí}» es un conjunto de dos palabras, y una letra suelta, una frase: p.
	const esFrase =
		/^\p{L}$/u.test(limpio) ||
		(!/^(\p{Lu}\s*=\s*)?[{∅]/u.test(limpio) && !/[,;]/.test(limpio) && DE_LOGICA.test(limpio));
	return esFrase ? deLogica.leerLogica(nombre, limpio) : leerConjunto(nombre, limpio);
}
/** Dos permutaciones mueven las mismas cosas, aunque alguna se quede quieta. */
export function emparejar(cosas: Cosa[]): Cosa[] {
	const suyas = cosas.filter((una) => una.clase === 'permutacion');
	return suyas.length === cosas.length ? dePermutaciones.igualar(suyas) : cosas;
}

/* ---------- Contarlo ---------- */

const enTexto = (lectura: Lectura): string =>
	lectura.varios
		? lectura.conjunto
			? `{${lectura.varios.map(enTexto).join(', ')}}`
			: `(${lectura.varios.map(enTexto).join(', ')})`
		: lectura.texto;
const enFormula = (lectura: Lectura): string => {
	if (!lectura.varios) return lectura.formula ?? enPalabra(lectura.texto);
	const suyos = lectura.varios.map(enFormula);
	if (!lectura.conjunto) return `(${suyos.join(', ')})`;
	return suyos.length ? `\\{${acortar(suyos).join(',\\, ')}\\}` : '\\varnothing';
};
/** Un conjunto que ha salido, para verlo y para volver a usarlo. Si no cabe, van todos debajo. */
function unConjunto(lectura: Lectura, vacio: string): Respuesta {
	const suyos = trozos(lectura);
	const parte: Parte = { formula: enFormula(lectura), texto: enTexto(lectura), como: 'conjuntos' };
	return {
		partes: [parte],
		...(suyos.length > CABEN ? { lista: suyos.map(enTexto) } : {}),
		notas: [
			!suyos.length ? vacio : suyos.length === 1 ? 'Es una sola cosa.' : `Son ${suyos.length}.`
		]
	};
}

/* ---------- Ayudas ---------- */

const suyos = (d: Datos) => d.conjuntos as Conjunto[];
const uno = (d: Datos) => suyos(d)[0]!;
const n = (d: Datos) => uno(d).nombre;
const cuantas = (d: Datos) => uno(d).elementos.length;
/** De qué están hechas: si son todas de lo mismo, Python las sabe ordenar. */
const clases = ({ que, de }: Elemento): string =>
	que === 'grupo' ? `(${de.map(clases).join()})` : que;
function enOrden(d: Datos) {
	const suyas = new Set(uno(d).elementos.map(clases));
	const comparables = suyas.size < 2 && ![...suyas].join().includes('conjunto');
	return comparables ? `sorted(${n(d)})` : `sorted(${n(d)}, key=str)`;
}
/** Hasta cuántas se escriben. Con más, se dice cuántas son. */
const MUCHAS = 300;
const factorial = (k: number): number => (k < 2 ? 1 : k * factorial(k - 1));
const combinaciones = (de: number, k: number) => {
	let total = 1;
	for (let i = 0; i < k; i++) total = (total * (de - i)) / (i + 1);
	return Math.round(total);
};
/** Cuántas formas hay de partir k cosas en grupos. */
function particiones(k: number) {
	let fila = [1];
	for (let i = 1; i < k; i++) {
		const nueva = [fila.at(-1)!];
		for (const antes of fila) nueva.push(nueva.at(-1)! + antes);
		fila = nueva;
	}
	return fila.at(-1)!;
}
/** Una lista de cosas. Si son demasiadas, solo cuántas. */
const listar = (
	resto: Pick<Operacion, 'id' | 'texto' | 'busca' | 'titulo' | 'enunciado'> & Partial<Operacion>,
	cuantasSon: (d: Datos) => number,
	todas: (d: Datos) => { trae: string[]; linea: string },
	solo: (d: Datos) => { trae?: string[]; de?: string[]; linea: string },
	escribir: (lectura: Lectura) => string = enTexto
): Operacion => ({
	clase: 'conjunto',
	codigo(d) {
		const { linea, ...trae } = cuantasSon(d) > MUCHAS ? solo(d) : todas(d);
		return { ...trae, lineas: [linea] };
	},
	leer(lectura, d) {
		if (!lectura.varios)
			return sola(lectura, 'Son demasiadas para escribirlas: esto es cuántas hay.');
		return {
			partes: [],
			lista: trozos(lectura).map(escribir),
			notas: [cuantasSon(d) === 1 ? 'Solo hay una.' : `Son ${cuantasSon(d)}.`]
		};
	},
	...resto
});
const campoK = (d: Datos) => {
	const { k } = d.campos;
	return k?.que === 'numero' ? Number(k.texto) : 0;
};

/* ---------- Con uno ---------- */

/** Una cuenta que solo se hace en «Ver todo». */
const contar = (
	id: string,
	texto: string,
	codigo: Operacion['codigo'],
	leer?: Operacion['leer'],
	no?: Operacion['no']
): Operacion => ({
	id,
	texto,
	titulo: () => texto,
	codigo,
	enunciado: () => '',
	leer,
	no
});
const sonNumeros = (d: Datos) => uno(d).elementos.every(({ que }) => que === 'numero');
const TODO: Operacion = {
	id: 'todo',
	clase: 'conjunto',
	texto: 'Ver todo',
	busca: ['Todo sobre un conjunto', 'cuántos elementos, cardinal, analizar'],
	titulo: (d) => `Todo sobre ${n(d)}`,
	junta: (d) => [
		{
			nombre: 'cuantas',
			operacion: contar('cuantas', 'Cuántas cosas tiene', () => ({ lineas: [`len(${n(d)})`] }))
		},
		...(sonNumeros(d) && cuantas(d) > 1
			? [
					{
						nombre: 'menor, mayor',
						operacion: contar(
							'extremos',
							'El menor y el mayor',
							() => ({ lineas: [`min(${n(d)}), max(${n(d)})`] }),
							(lectura) => ({
								partes: [{ formula: trozos(lectura).map(enFormula).join(' \\text{ y } ') }],
								notas: []
							})
						)
					},
					{
						nombre: 'suma',
						operacion: contar('suma', 'Suman', () => ({ lineas: [`sum(${n(d)})`] }))
					}
				]
			: []),
		{
			nombre: 'subconjuntos',
			operacion: contar('cuantos_subconjuntos', 'Subconjuntos', () => ({
				lineas: [`2**len(${n(d)})`]
			}))
		},
		{
			nombre: 'ordenaciones',
			operacion: contar('cuantas_ordenaciones', 'Formas de ponerlo en orden', () => ({
				trae: ['from math import factorial'],
				lineas: [`factorial(len(${n(d)}))`]
			}))
		},
		{
			nombre: 'particiones',
			operacion: contar('cuantas_particiones', 'Formas de partirlo en grupos', () => ({
				de: ['bell'],
				lineas: [`bell(len(${n(d)}))`]
			}))
		}
	],
	remate: (dieron) => ({ lineas: [conSusNombres(dieron)] }),
	codigo: () => ({ lineas: [] }),
	enunciado: (d) => `${n(d)} = ${uno(d).latex}`
};
const COMBINAR = ['from itertools import combinations'];
const SUBCONJUNTOS = listar(
	{
		id: 'subconjuntos',
		texto: 'Subconjuntos',
		busca: ['Subconjuntos de un conjunto', 'partes, potencia'],
		titulo: (d) => `Subconjuntos de ${n(d)}`,
		enunciado: (d) => `\\text{subconjuntos de } ${uno(d).latex}`
	},
	(d) => 2 ** cuantas(d),
	(d) => ({
		trae: COMBINAR,
		linea: `[set(c) for k in range(len(${n(d)}) + 1) for c in combinations(${enOrden(d)}, k)]`
	}),
	(d) => ({ linea: `2**len(${n(d)})` })
);
const DE_K: Operacion = {
	...listar(
		{
			id: 'de_k',
			texto: 'Subconjuntos de',
			busca: ['Subconjuntos de un tamaño', 'combinaciones, elegir, tomar'],
			campos: [{ id: 'k', antes: '', de: '2', entero: [0, TOPE] }],
			titulo: (d) => `Subconjuntos de ${campoK(d)}, de ${n(d)}`,
			enunciado: (d) =>
				`\\text{de } ${campoK(d)} \\text{ en } ${campoK(d)} \\text{, de } ${uno(d).latex}`
		},
		(d) => combinaciones(cuantas(d), campoK(d)),
		(d) => ({
			trae: COMBINAR,
			linea: `[set(c) for c in combinations(${enOrden(d)}, ${campoK(d)})]`
		}),
		(d) => ({ trae: ['from math import comb'], linea: `comb(len(${n(d)}), ${campoK(d)})` })
	),
	no: (d) => (campoK(d) > cuantas(d) ? `${n(d)} no tiene tantas cosas: tiene ${cuantas(d)}.` : '')
};
const ESTA: Operacion = {
	id: 'esta',
	clase: 'conjunto',
	texto: '¿Está dentro?',
	busca: ['¿Está algo en un conjunto?', 'pertenece, dentro, elemento'],
	campos: [
		{ id: 'x', antes: '', de: '2', palabra: true, segun: (d) => uno(d).elementos[0]?.texto ?? '2' }
	],
	mas: true,
	titulo: (d) => `¿Está ${loQueSeBusca(d).texto} en ${n(d)}?`,
	codigo(d) {
		const suya = loQueSeBusca(d);
		return { de: nombresDe([suya]), lineas: [`${suya.python} in ${n(d)}`] };
	},
	enunciado: (d) => `${loQueSeBusca(d).latex} \\in ${uno(d).latex}`,
	leer: (lectura) => ({
		frase: textoDe(lectura) === 'True' ? 'Sí, está.' : 'No, no está.',
		partes: [],
		notas: []
	})
};
function loQueSeBusca({ campos: { x } }: Datos) {
	return elemento(x?.que === 'letra' ? x.nombre : '');
}
const ORDENACIONES = listar(
	{
		id: 'ordenaciones',
		texto: 'Ordenarlo',
		busca: ['Ordenar un conjunto de todas las formas', 'permutaciones, ordenaciones'],
		titulo: (d) => `Formas de poner ${n(d)} en orden`,
		enunciado: (d) => `\\text{en orden: } ${uno(d).latex}`
	},
	(d) => factorial(cuantas(d)),
	(d) => ({
		trae: ['from itertools import permutations'],
		linea: `list(permutations(${enOrden(d)}))`
	}),
	(d) => ({ trae: ['from math import factorial'], linea: `factorial(len(${n(d)}))` })
);
const PARTICIONES: Operacion = {
	...listar(
		{
			id: 'particiones',
			texto: 'Partirlo en grupos',
			busca: ['Partir un conjunto en grupos', 'particiones, repartir'],
			mas: true,
			titulo: (d) => `Formas de partir ${n(d)} en grupos`,
			enunciado: (d) => `\\text{en grupos: } ${uno(d).latex}`
		},
		(d) => particiones(cuantas(d)),
		(d) => ({
			trae: ['from sympy.utilities.iterables import multiset_partitions'],
			linea: `[[set(grupo) for grupo in grupos] for grupos in multiset_partitions(${enOrden(d)})]`
		}),
		(d) => ({ de: ['bell'], linea: `bell(len(${n(d)}))` }),
		(lectura) => trozos(lectura).map(enTexto).join(' ')
	),
	no: (d) => (cuantas(d) ? '' : `${n(d)} no tiene nada que partir.`)
};
const esRelacion = (d: Datos) =>
	cuantas(d) > 0 && uno(d).elementos.every(({ que, de }) => que === 'grupo' && de.length === 2);
const PROPIEDADES: [nombre: string, bien: string, falla: (pareja: string) => string][] = [
	['Reflexiva', 'cada cosa va consigo misma', (una) => `falta ${una}`],
	['Simétrica', 'si a va con b, b va con a', (una) => `falta ${una}`],
	[
		'Antisimétrica',
		'nunca van dos distintas en los dos sentidos',
		(una) => `está ${una}, y también al revés`
	],
	['Transitiva', 'si a va con b, y b con c, a va con c', (una) => `falta ${una}`]
];
const RELACION: Operacion = {
	id: 'relacion',
	clase: 'conjunto',
	texto: 'Como relación',
	busca: ['Propiedades de una relación', 'reflexiva, simétrica, transitiva, equivalencia, orden'],
	mas: true,
	titulo: (d) => `${n(d)}, como relación`,
	no: (d) => (esRelacion(d) ? '' : 'Hace falta un conjunto de parejas: {(1, 2), (2, 1)}.'),
	codigo: (d) => ({
		lineas: [
			`cosas = {x for pareja in ${n(d)} for x in pareja}`,
			`reflexiva = {(x, x) for x in cosas} - ${n(d)}  # las parejas que lo impiden`,
			`simetrica = {(b, a) for a, b in ${n(d)}} - ${n(d)}`,
			`antisimetrica = {(a, b) for a, b in ${n(d)} if a != b and (b, a) in ${n(d)}}`,
			`transitiva = {(a, d) for a, b in ${n(d)} for c, d in ${n(d)} if b == c} - ${n(d)}`,
			'reflexiva, simetrica, antisimetrica, transitiva'
		]
	}),
	enunciado: (d) => uno(d).latex,
	leer(lectura) {
		const fallan = trozos(lectura).map(trozos);
		const [reflexiva, simetrica, antisimetrica, transitiva] = fallan.map((suyas) => !suyas.length);
		const de = [
			...(reflexiva && simetrica && transitiva ? ['Es una relación de equivalencia.'] : []),
			...(reflexiva && antisimetrica && transitiva ? ['Es un orden.'] : [])
		];
		return {
			...(de.length ? { frase: de.join(' ') } : {}),
			partes: [],
			tabla: {
				cabeza: ['Propiedad', '¿La cumple?', 'Por qué'],
				filas: PROPIEDADES.map(([nombre, bien, falla], i) => [
					nombre,
					fallan[i]!.length ? 'No' : 'Sí',
					fallan[i]!.length ? falla(enTexto(fallan[i]![0]!)) : bien
				])
			},
			notas: []
		};
	}
};

/* ---------- Con los dos ---------- */

const juntar = (
	id: string,
	texto: string,
	busca: [string, string],
	signo: string,
	linea: string,
	vacio: string
): Operacion => ({
	id,
	clase: 'conjunto',
	texto,
	busca,
	signo,
	titulo: () => texto,
	codigo: () => ({ lineas: [linea] }),
	enunciado: (d) =>
		suyos(d)
			.map(({ latex }) => latex)
			.join(` ${signo} `),
	leer: (lectura) => unConjunto(lectura, vacio)
});
/** Cuántas cosas tienen las tres zonas del dibujo. */
function zonas(d: Datos) {
	const [a, b] = suyos(d).map(({ elementos }) => new Set(elementos.map(({ python }) => python)));
	const comunes = [...a!].filter((una) => b!.has(una)).length;
	return [a!.size - comunes, comunes, b!.size - comunes];
}
const DIBUJARLOS: Operacion = {
	id: 'venn',
	clase: 'conjunto',
	texto: 'Dibujarlos',
	busca: ['Diagrama de Venn', 'dibujar conjuntos, círculos'],
	titulo: () => 'A y B, dibujados',
	codigo: (d) => {
		// Con muchas cosas no se leen: va cuántas son.
		const caben = Math.max(...zonas(d)) <= 8;
		const escrito = caben ? '"\\n".join(map(str, sorted(suyas, key=str)))' : 'len(suyas)';
		return {
			trae: ['import matplotlib.pyplot as plt'],
			lineas: [
				'fig, dibujo = plt.subplots()',
				'for nombre, x, color in [("A", -0.6, "C0"), ("B", 0.6, "C1")]:',
				'    dibujo.add_patch(plt.Circle((x, 0), 1, color=color, alpha=0.3))',
				'    dibujo.text(2*x, 0.95, nombre, ha="center", size=14, weight="bold")',
				'for suyas, x in [(A - B, -1), (A & B, 0), (B - A, 1)]:',
				`    dibujo.text(x, 0, ${escrito}, ha="center", va="center", size=12)`,
				'dibujo.set(xlim=(-1.7, 1.7), ylim=(-1.1, 1.15), aspect="equal")',
				'dibujo.axis("off")',
				'plt.show()'
			]
		};
	},
	enunciado: (d) =>
		suyos(d)
			.map(({ nombre, latex }) => `${nombre} = ${latex}`)
			.join(',\\quad '),
	leer: (_, d) => ({
		partes: [],
		notas:
			Math.max(...zonas(d)) > 8 ? ['En cada zona va cuántas cosas hay: todas no se leerían.'] : []
	})
};
const COMPARARLOS: Operacion = {
	id: 'comparar',
	clase: 'conjunto',
	texto: '¿Uno dentro del otro?',
	busca: ['¿Un conjunto está dentro de otro?', 'subconjunto, iguales, disjuntos, comparar'],
	titulo: () => '¿Está A dentro de B, o al revés?',
	codigo: () => ({ lineas: ['A <= B, B <= A, A.isdisjoint(B)'] }),
	enunciado: DIBUJARLOS.enunciado,
	leer(lectura, d) {
		const [dentro, fuera, separados] = trozos(lectura).map((uno) => textoDe(uno) === 'True');
		const [soloA, , soloB] = zonas(d);
		const mas = (cuantas: number) => `${cuantas} ${cuantas === 1 ? 'cosa más' : 'cosas más'}`;
		const dicho =
			dentro && fuera
				? 'Son iguales: tienen las mismas cosas.'
				: dentro
					? `A está dentro de B, que tiene ${mas(soloB!)}.`
					: fuera
						? `B está dentro de A, que tiene ${mas(soloA!)}.`
						: separados
							? 'No: no tienen nada en común.'
							: 'No: comparten cosas, pero cada uno tiene alguna que no está en el otro.';
		return { frase: dicho, partes: [], notas: [] };
	}
};

/* ---------- Las del área ---------- */

export const CON_UNA: Operacion[] = [
	TODO,
	SUBCONJUNTOS,
	DE_K,
	ORDENACIONES,
	ESTA,
	PARTICIONES,
	RELACION,
	...dePermutaciones.CON_UNA,
	...deLogica.CON_UNA
];
export const CON_DOS: Operacion[] = [
	juntar(
		'union',
		'Unión',
		['Unión de dos conjuntos', 'juntar'],
		'\\cup',
		'A | B',
		'No hay nada: los dos están vacíos.'
	),
	juntar(
		'interseccion',
		'Intersección',
		['Intersección de dos conjuntos', 'en común, comparten'],
		'\\cap',
		'A & B',
		'No tienen nada en común.'
	),
	juntar(
		'diferencia',
		'A − B',
		['Diferencia de dos conjuntos', 'restar, quitar, menos'],
		'\\setminus',
		'A - B',
		'No queda nada: todo lo de A está en B.'
	),
	juntar(
		'simetrica',
		'Lo que no comparten',
		['Diferencia simétrica', 'lo que no comparten dos conjuntos'],
		'\\mathbin{\\triangle}',
		'A ^ B',
		'Nada: son iguales.'
	),
	{
		...juntar(
			'producto',
			'Parejas A × B',
			['Producto cartesiano', 'parejas, pares'],
			'\\times',
			'{(a, b) for a in A for b in B}',
			'No sale ninguna: uno está vacío.'
		),
		no(d) {
			const [a, b] = suyos(d).map(({ elementos }) => elementos.length) as [number, number];
			return a * b > 1000 ? `Son ${a * b} parejas, y aquí caben 1000.` : '';
		}
	},
	COMPARARLOS,
	DIBUJARLOS,
	...dePermutaciones.CON_DOS,
	...deLogica.CON_DOS
];
