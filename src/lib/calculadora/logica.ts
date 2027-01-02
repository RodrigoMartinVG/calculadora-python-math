/** Frases que son verdad o no: cómo se leen, `p y q -> r`, y lo que se hace con una o con dos. */
import {
	frase,
	funcion,
	textoDe,
	trozos,
	type Datos,
	type Lectura,
	type Operacion,
	type Propio,
	type Respuesta
} from './operacion.ts';
import { Ilegible } from './papel.ts';

/* ---------- Leerlas ---------- */

type Une = 'y' | 'o' | 'xor' | 'si' | 'sii';
export type Frase =
	| { que: 'letra'; nombre: string }
	| { que: 'vale'; verdad: boolean }
	| { que: 'no'; de: Frase }
	| { que: Une; a: Frase; b: Frase };
export interface FraseLogica extends Propio {
	clase: 'frase';
	nodo: Frase;
	letras: string[];
}
/** Con 7 letras ya son 128 casos, que nadie mira. */
const MAX_LETRAS = 6;

/** Una palabra suelta, y no un trozo de otra. */
const palabra = (suyas: string) => String.raw`(?<!\p{L})(?:${suyas})(?!\p{L})`;
const SIGNOS: [que: Une | 'no' | 'V' | 'F' | 'cuando' | '(' | ')', signo: RegExp][] = [
	['sii', new RegExp(`<[-–=]+>|[↔⇔≡]|${palabra('si y s[oó]lo si|sii|iff')}`, 'iuy')],
	['si', new RegExp(`[-–=]+>|[→⇒⊃]|${palabra('entonces|implica')}`, 'iuy')],
	['cuando', new RegExp(palabra('si|if'), 'iuy')],
	['xor', new RegExp(`[⊕⊻^]|${palabra('xor|o bien')}`, 'iuy')],
	['y', new RegExp(`∧|&&?|${palabra('y|e|and')}`, 'iuy')],
	['o', new RegExp(String.raw`∨|\|\|?|${palabra('o|u|v|or')}`, 'uy')],
	['no', new RegExp(`[¬~!]|${palabra('no|not')}`, 'iuy')],
	['V', new RegExp(`⊤|${palabra('V|True|verdad|verdadero')}`, 'uy')],
	['F', new RegExp(`⊥|${palabra('F|False|falso')}`, 'uy')],
	['(', /[([{]/uy],
	[')', /[)\]}]/uy]
];
const LETRA = /\p{L}\d*(?![\p{L}\d])/uy;
type Pieza = { que: (typeof SIGNOS)[number][0] } | { que: 'letra'; nombre: string };

function enPiezas(texto: string) {
	const piezas: Pieza[] = [];
	let i = 0;
	const casa = (signo: RegExp) => {
		signo.lastIndex = i;
		return signo.exec(texto)?.[0];
	};
	while (i < texto.length) {
		if (/\s/.test(texto[i]!)) {
			i++;
			continue;
		}
		const signo = SIGNOS.map(([que, suyo]) => ({ que, hay: casa(suyo) })).find(({ hay }) => hay);
		const letra = signo ? undefined : casa(LETRA);
		if (signo) piezas.push({ que: signo.que });
		else if (letra) piezas.push({ que: 'letra', nombre: letra });
		else {
			const suya = /^\p{L}+/u.exec(texto.slice(i))?.[0] ?? texto[i];
			throw new Ilegible(
				`No sé qué es «${suya}» en una frase lógica. Van letras, y entre ellas y, o, no, ->.`
			);
		}
		i += (signo?.hay ?? letra)!.length;
	}
	return piezas;
}
/** De lo que une menos a lo que une más. `p -> q -> r` es `p -> (q -> r)`. */
const ORDEN: Une[][] = [['sii'], ['si'], ['o', 'xor'], ['y']];

export function leerFrase(texto: string): Frase {
	const piezas = enPiezas(texto);
	let i = 0;
	const unir = (nivel: number): Frase => {
		if (nivel === ORDEN.length) return una();
		let a = unir(nivel + 1);
		for (;;) {
			const que = piezas[i]?.que as Une;
			if (!ORDEN[nivel]!.includes(que)) return a;
			i++;
			if (que === 'si') return { que, a, b: unir(nivel) };
			a = { que, a, b: unir(nivel + 1) };
		}
	};
	const una = (): Frase => {
		const pieza = piezas[i++];
		switch (pieza?.que) {
			case 'letra':
				return pieza;
			case 'V':
			case 'F':
				return { que: 'vale', verdad: pieza.que === 'V' };
			case 'no':
				return { que: 'no', de: una() };
			case 'cuando': {
				// «si p, entonces q».
				const a = unir(2);
				if (piezas[i++]?.que !== 'si')
					throw new Ilegible('Detrás de ese «si» falta su «entonces»: si p entonces q.');
				return { que: 'si', a, b: unir(1) };
			}
			case '(': {
				const dentro = unir(0);
				if (piezas[i++]?.que !== ')') throw new Ilegible('Falta cerrar un paréntesis.');
				return dentro;
			}
			default:
				throw new Ilegible(
					pieza ? 'Ahí falta una letra: p y q, no p, p -> q.' : 'La frase se queda a medias.'
				);
		}
	};
	const nodo = unir(0);
	if (i < piezas.length)
		throw new Ilegible(
			piezas[i]!.que === ')' ? 'Sobra un paréntesis.' : 'Entre dos letras falta algo: y, o, ->.'
		);
	return nodo;
}
const letrasDe = (nodo: Frase): string[] =>
	nodo.que === 'letra'
		? [nodo.nombre]
		: nodo.que === 'vale'
			? []
			: nodo.que === 'no'
				? letrasDe(nodo.de)
				: [...letrasDe(nodo.a), ...letrasDe(nodo.b)];
const enOrden = (letras: string[]) => [...new Set(letras)].sort();

/* ---------- Escribirlas ---------- */

/** Cuánto une cada una. La que une menos que lo que la rodea lleva paréntesis. */
const UNE = { sii: 1, si: 2, o: 3, xor: 3, y: 4, no: 5, letra: 6, vale: 6 };
type Signos = Record<Une, string> & { no: string; vale: [si: string, no: string] };
const EN_LATEX: Signos = {
	sii: ' \\leftrightarrow ',
	si: ' \\to ',
	o: ' \\lor ',
	xor: ' \\oplus ',
	y: ' \\land ',
	no: '\\lnot ',
	vale: ['\\text{V}', '\\text{F}']
};
const EN_TEXTO: Signos = {
	sii: ' <-> ',
	si: ' -> ',
	o: ' o ',
	xor: ' xor ',
	y: ' y ',
	no: 'no ',
	vale: ['V', 'F']
};
function conSignos(nodo: Frase, signos: Signos, dentroDe = 0): string {
	if (nodo.que === 'letra') return nodo.nombre;
	if (nodo.que === 'vale') return signos.vale[nodo.verdad ? 0 : 1];
	const suyo = UNE[nodo.que];
	// (p ∧ q) ∨ r: los paréntesis sobran, pero sin ellos cuesta leerlo.
	const lado = (uno: Frase, une: number) =>
		nodo.que === 'o' && uno.que === 'y'
			? `(${conSignos(uno, signos)})`
			: conSignos(uno, signos, une);
	const escrito =
		nodo.que === 'no'
			? signos.no + conSignos(nodo.de, signos, suyo)
			: // Con las que no da igual dónde se agrupan, los dos lados van cerrados.
				lado(nodo.a, /^si/.test(nodo.que) ? suyo + 1 : suyo) +
				signos[nodo.que] +
				lado(nodo.b, nodo.que === 'y' || nodo.que === 'o' ? suyo : suyo + 1);
	return suyo < dentroDe || (dentroDe === 3 && nodo.que === 'xor') ? `(${escrito})` : escrito;
}
/** Como se escribe en Python: con `and`, `or` y `not`. Una flecha es `not p or q`. */
function enPython(nodo: Frase, dentroDe = 0): string {
	const entre = (suyo: number, escrito: string) => (suyo < dentroDe ? `(${escrito})` : escrito);
	const enO = (uno: Frase) => enPython(uno, uno.que === 'y' ? 3 : 1);
	switch (nodo.que) {
		case 'letra':
			return nodo.nombre.toLowerCase();
		case 'vale':
			return nodo.verdad ? 'True' : 'False';
		case 'no':
			return entre(3, `not ${enPython(nodo.de, 3)}`);
		case 'y':
			return entre(2, `${enPython(nodo.a, 2)} and ${enPython(nodo.b, 2)}`);
		case 'o':
			return entre(1, `${enO(nodo.a)} or ${enO(nodo.b)}`);
		case 'si':
			return entre(1, `${enO({ que: 'no', de: nodo.a })} or ${enO(nodo.b)}`);
		case 'sii':
			return entre(4, `${enPython(nodo.a, 5)} == ${enPython(nodo.b, 5)}`);
		case 'xor':
			return entre(4, `${enPython(nodo.a, 5)} != ${enPython(nodo.b, 5)}`);
	}
}
/** Como lo quiere `sympy`: con `&`, `|` y `~`, y las flechas con su nombre. */
export function enSympy(nodo: Frase, usa: Set<string>, dentroDe = 0): string {
	const entre = (suyo: number, escrito: string) => (suyo < dentroDe ? `(${escrito})` : escrito);
	const conNombre = (nombre: string, a: Frase, b: Frase) => {
		usa.add(nombre);
		return `${nombre}(${enSympy(a, usa)}, ${enSympy(b, usa)})`;
	};
	switch (nodo.que) {
		case 'letra':
			return nodo.nombre.toLowerCase();
		case 'vale':
			usa.add(nodo.verdad ? 'true' : 'false');
			return nodo.verdad ? 'true' : 'false';
		case 'no':
			return entre(3, `~${enSympy(nodo.de, usa, 3)}`);
		case 'y':
			return entre(2, `${enSympy(nodo.a, usa, 2)} & ${enSympy(nodo.b, usa, 2)}`);
		case 'o':
			return entre(1, `${enSympy(nodo.a, usa, 1)} | ${enSympy(nodo.b, usa, 1)}`);
		case 'si':
			return conNombre('Implies', nodo.a, nodo.b);
		case 'sii':
			return conNombre('Equivalent', nodo.a, nodo.b);
		case 'xor':
			return conNombre('Xor', nodo.a, nodo.b);
	}
}

/** Lo que se ha escrito en la pantalla. */
export function leerLogica(nombre: string, texto: string): FraseLogica {
	const nodo = leerFrase(texto.replace(/\s*,(?=\s*entonces\b)/gi, ''));
	const letras = enOrden(letrasDe(nodo));
	if (!letras.length) throw new Ilegible('Hace falta alguna letra: p y q, por ejemplo.');
	if (letras.length > MAX_LETRAS)
		throw new Ilegible(
			`Con ${letras.length} letras serían ${2 ** letras.length} casos. Aquí caben ${MAX_LETRAS}.`
		);
	if (new Set(letras.map((una) => una.toLowerCase())).size < letras.length)
		throw new Ilegible('Una letra está en mayúscula y en minúscula. ¿Son la misma? Usa otra.');
	const enMinuscula = letras.map((una) => una.toLowerCase());
	return {
		clase: 'frase',
		nombre,
		nodo,
		letras,
		latex: conSignos(nodo, EN_LATEX),
		dice: `Una frase lógica. Son ${2 ** letras.length} casos`,
		lineas: [funcion(`${nombre}(${enMinuscula.join(', ')})`, enPython(nodo))]
	};
}

/* ---------- Ayudas ---------- */

const suyas = (d: Datos) => d.conjuntos as FraseLogica[];
const una = (d: Datos) => suyas(d)[0]!;
const todasLasLetras = (d: Datos) => enOrden(suyas(d).flatMap(({ letras }) => letras));
const PRODUCTO = 'from itertools import product';
const losDos = (d: Datos) =>
	suyas(d)
		.map(({ nombre, latex }) => `${nombre} = ${latex}`)
		.join(',\\quad ');
/** Recorre todos los casos: `for p, q in product([True, False], repeat=2)`. */
function casos(d: Datos) {
	const letras = todasLasLetras(d).map((letra) => letra.toLowerCase());
	const llamar = ({ nombre, letras: lleva }: FraseLogica) =>
		`${nombre}(${lleva.map((letra) => letra.toLowerCase()).join(', ')})`;
	const sola = letras.length === 1;
	return {
		trae: sola ? [] : [PRODUCTO],
		letras: letras.join(', '),
		// Un solo valor no es una tupla.
		caso: sola ? letras[0]! : `(${letras.join(', ')})`,
		recorre: `for ${letras.join(', ')} in ${sola ? '[True, False]' : `product([True, False], repeat=${letras.length})`}`,
		dan: suyas(d).map(llamar)
	};
}
const TOPE_LINEA = 88;
/** Una lista de un `for`. Si no cabe, en tres líneas. */
const enLista = (da: string, recorre: string, si = '') => {
	const entera = `[${[da, recorre, si].filter(Boolean).join(' ')}]`;
	return entera.length <= TOPE_LINEA
		? entera
		: ['[', `    ${da}`, `    ${recorre}`, ...(si ? [`    ${si}`] : []), ']'].join('\n');
};
const VF = (lectura: Lectura) => (textoDe(lectura) === 'True' ? 'V' : 'F');
const filasDe = (lectura: Lectura) => trozos(lectura).map((fila) => trozos(fila).map(VF));

/** Lo que dice la última columna de una tabla. */
function cuantasVeces(filas: string[][]) {
	const si = filas.filter((fila) => fila.at(-1) === 'V').length;
	if (si === filas.length) return 'Siempre es verdad: es una tautología.';
	if (!si) return 'Nunca es verdad: es una contradicción.';
	return `Es verdad en ${si} de los ${filas.length} casos.`;
}
/** Una frase que ha escrito `sympy`, otra vez como en papel. */
function enPapel(lectura: Lectura): Respuesta {
	const texto = textoDe(lectura);
	if (texto === 'True') return frase('Siempre es verdad, valgan lo que valgan las letras.');
	if (texto === 'False') return frase('Nunca es verdad, valgan lo que valgan las letras.');
	const nodo = leerFrase(texto);
	return {
		partes: [
			{ formula: conSignos(nodo, EN_LATEX), texto: conSignos(nodo, EN_TEXTO), como: 'conjuntos' }
		],
		notas: []
	};
}
/** Lo que hace `sympy` con una frase. */
const conSympy = (
	id: string,
	texto: string,
	busca: [string, string],
	titulo: string,
	de: string,
	da: (formula: string) => string,
	resto: Partial<Operacion> = {}
): Operacion => ({
	id,
	clase: 'frase',
	texto,
	busca,
	titulo: (d) => `${titulo} ${una(d).nombre}`,
	codigo(d) {
		const usa = new Set<string>([de, 'symbols']);
		const letras = una(d).letras.map((letra) => letra.toLowerCase());
		const formula = enSympy(una(d).nodo, usa);
		return {
			de: [...usa],
			lineas: [
				`${letras.join(', ')} = symbols("${letras.join(' ')}")`,
				`formula = ${formula}`,
				da('formula')
			]
		};
	},
	enunciado: (d) => una(d).latex,
	leer: enPapel,
	...resto
});

/* ---------- Con una ---------- */

export const CON_UNA: Operacion[] = [
	{
		id: 'tabla',
		clase: 'frase',
		texto: 'Tabla de verdad',
		busca: ['Tabla de verdad', 'lógica, proposición, tautología, contradicción'],
		titulo: (d) => `Tabla de verdad de ${una(d).nombre}`,
		codigo(d) {
			const { trae, letras, recorre, dan } = casos(d);
			return { trae, lineas: [enLista(`(${letras}, ${dan[0]})`, recorre)] };
		},
		enunciado: (d) => una(d).latex,
		leer(lectura, d) {
			const filas = filasDe(lectura);
			return {
				frase: cuantasVeces(filas),
				partes: [],
				tabla: {
					cabeza: [...una(d).letras, una(d).nombre],
					formulas: [...una(d).letras, una(d).latex],
					filas
				},
				notas: []
			};
		}
	},
	conSympy(
		'simplificar',
		'Simplificar',
		['Simplificar una frase lógica', 'proposición, álgebra de Boole'],
		'Más corta,',
		'simplify_logic',
		(formula) => `simplify_logic(${formula})`
	),
	conSympy(
		'negar',
		'Negar',
		['Negar una frase lógica', 'negación, de morgan, lo contrario'],
		'Lo contrario de',
		'to_nnf',
		(formula) => `to_nnf(~(${formula}))`.replace('~(formula)', '~formula'),
		{ enunciado: (d) => conSignos({ que: 'no', de: una(d).nodo }, EN_LATEX) }
	),
	conSympy(
		'conjuntiva',
		'En yes de oes',
		['Forma normal conjuntiva', 'cnf, fnc, lógica'],
		'Forma normal conjuntiva de',
		'to_cnf',
		(formula) => `to_cnf(${formula}, simplify=True)`,
		{ mas: true }
	),
	conSympy(
		'disyuntiva',
		'En oes de yes',
		['Forma normal disyuntiva', 'dnf, fnd, lógica'],
		'Forma normal disyuntiva de',
		'to_dnf',
		(formula) => `to_dnf(${formula}, simplify=True)`,
		{ mas: true }
	)
];

/* ---------- Con las dos ---------- */

/** «con p V y q F». */
const ejemplo = (lectura: Lectura, d: Datos) => {
	const valores = trozos(trozos(lectura)[0]!).map(VF);
	return `con ${todasLasLetras(d)
		.map((letra, i) => `${letra} ${valores[i] === 'V' ? 'verdad' : 'falso'}`)
		.join(' y ')}`;
};
const buscando = (
	id: string,
	texto: string,
	busca: [string, string],
	titulo: string,
	signo: string,
	fallan: (a: string, b: string) => string,
	leer: Operacion['leer']
): Operacion => ({
	id,
	clase: 'frase',
	texto,
	busca,
	titulo: () => titulo,
	codigo(d) {
		const { trae, caso, recorre, dan } = casos(d);
		const [a, b] = dan as [string, string];
		return {
			trae,
			lineas: ['# Los casos en los que falla.', enLista(caso, recorre, `if ${fallan(a, b)}`)]
		};
	},
	enunciado: (d) => `${losDos(d)},\\quad A ${signo} B`,
	leer
});
export const CON_DOS: Operacion[] = [
	buscando(
		'equivalen',
		'¿Dicen lo mismo?',
		['¿Dicen lo mismo dos frases lógicas?', 'equivalentes, equivalencia'],
		'¿Dicen lo mismo A y B?',
		'\\equiv',
		(a, b) => `${a} != ${b}`,
		(lectura, d) =>
			trozos(lectura).length
				? {
						frase: `No: ${ejemplo(lectura, d)}, una es verdad y la otra no.`,
						partes: [],
						notas: [enCuantos(lectura, d)]
					}
				: { frase: 'Sí: dan lo mismo en todos los casos.', partes: [], notas: [] }
	),
	buscando(
		'implica',
		'¿De A sale B?',
		['¿De una frase lógica se sigue otra?', 'implica, consecuencia, deducir'],
		'¿De A sale B?',
		'\\Rightarrow',
		(a, b) => `${a} and not ${b}`,
		(lectura, d) =>
			trozos(lectura).length
				? {
						frase: `No: ${ejemplo(lectura, d)}, A es verdad y B no.`,
						partes: [],
						notas: [enCuantos(lectura, d)]
					}
				: { frase: 'Sí: siempre que A es verdad, B también.', partes: [], notas: [] }
	),
	{
		id: 'dos_tablas',
		clase: 'frase',
		texto: 'Las dos en una tabla',
		busca: ['Tabla de verdad de dos frases', 'comparar proposiciones'],
		titulo: () => 'Tabla de verdad de A y B',
		codigo(d) {
			const { trae, letras, recorre, dan } = casos(d);
			return { trae, lineas: [enLista(`(${letras}, ${dan.join(', ')})`, recorre)] };
		},
		enunciado: losDos,
		leer: (lectura, d) => ({
			partes: [],
			tabla: {
				cabeza: [...todasLasLetras(d), ...suyas(d).map(({ nombre }) => nombre)],
				formulas: [...todasLasLetras(d), ...suyas(d).map(({ latex }) => latex)],
				filas: filasDe(lectura)
			},
			notas: []
		})
	}
];
const enCuantos = (lectura: Lectura, d: Datos) => {
	const cuantos = trozos(lectura).length;
	return `Falla en ${cuantos} de los ${2 ** todasLasLetras(d).length} casos.`;
};
