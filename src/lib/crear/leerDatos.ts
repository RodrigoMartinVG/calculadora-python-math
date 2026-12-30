/** Lee tablas, redes y datos al azar que ya están escritos. */
import { hijos, type Nodo, type Texto } from './arbol.ts';
import type { Columna } from './tablas.ts';

export interface Tabla {
	que: 'tabla';
	pandas: boolean;
	columnas: Columna[];
	/** Lo que se ve en cada casilla, sin comillas. */
	filas: string[][];
}
export interface Linea {
	de: string;
	a: string;
	peso: string;
}
export interface Red {
	que: 'red';
	puntos: string[];
	lineas: Linea[];
	/** Cada línea va en un solo sentido. */
	dirigida: boolean;
	pesada: boolean;
}
/** Cada tipo, con sus números tal como están escritos. */
export type Sorteo =
	| { tipo: 'dados'; caras: string; dados: string }
	| { tipo: 'elegir'; entre: string }
	| { tipo: 'enteros'; desde: string; hasta: string }
	| { tipo: 'decimales'; desde: string; hasta: string; cifras: string }
	| { tipo: 'campana'; centro: string; ancho: string; cifras: string }
	| { tipo: 'sorteo'; desde: string; hasta: string };
export type Azar = { que: 'azar'; cuantos: string; semilla: string } & Sorteo;

export const MAX_FILAS = 40;
export const MAX_COLUMNAS = 10;
export const MAX_PUNTOS = 26;

const NUMERO = /^-?\d+(\.\d+)?$/;

/** Un texto entre comillas, sin ellas. Null si lleva algo que el formulario no sabría escribir. */
function sinComillas(nodo: Nodo, texto: Texto) {
	if (nodo.name !== 'String') return null;
	const partes = /^(["'])((?:(?!\1)[^\\\n]|\\["'\\])*)\1$/.exec(texto(nodo));
	return partes && !/^(["'])\1\1/.test(texto(nodo)) ? partes[2]!.replace(/\\(.)/g, '$1') : null;
}

/** Los pares de un diccionario. Null si alguno no lleva clave, como `**otro`. */
function pares(nodo: Nodo): [clave: Nodo, valor: Nodo][] | null {
	if (nodo.name !== 'DictionaryExpression') return null;
	const suyos = hijos(nodo);
	let puntos = 0;
	for (let hijo = nodo.firstChild; hijo; hijo = hijo.nextSibling) if (hijo.name === ':') puntos++;
	if (suyos.length !== 2 * puntos) return null;
	return Array.from({ length: puntos }, (_, i) => [suyos[2 * i]!, suyos[2 * i + 1]!]);
}

/** `[{"día": "lunes", "kilos": 3}, …]`, con las mismas columnas en todas las filas. */
export function leerTabla(nodo: Nodo, texto: Texto): Tabla | null {
	let lista = nodo;
	if (nodo.name === 'CallExpression') {
		const [llamada, datos] = hijos(nodo);
		const dentro = datos ? hijos(datos) : [];
		if (!llamada || !/^(pd|pandas)\.DataFrame$/.test(texto(llamada)) || dentro.length !== 1)
			return null;
		lista = dentro[0]!;
	}
	if (lista.name !== 'ArrayExpression') return null;
	const leidas = hijos(lista).map(pares);
	const nombres = leidas[0]?.map(([clave]) => sinComillas(clave, texto));
	if (!nombres?.length || nombres.length > MAX_COLUMNAS || leidas.length > MAX_FILAS) return null;
	if (nombres.some((nombre) => !nombre) || new Set(nombres).size < nombres.length) return null;

	const conComillas = nombres.map(() => false);
	const filas: string[][] = [];
	for (const fila of leidas) {
		if (fila?.length !== nombres.length) return null;
		const casillas: string[] = [];
		for (const [j, [clave, valor]] of fila.entries()) {
			if (sinComillas(clave, texto) !== nombres[j]) return null;
			const escrito = texto(valor);
			const suyo = sinComillas(valor, texto);
			if (suyo === null && !NUMERO.test(escrito) && !/^(True|False|None)$/.test(escrito))
				return null;
			// Un texto vacío no es lo mismo que no tener dato, y aquí se verían igual.
			if (suyo !== null && !suyo.trim()) return null;
			if (suyo !== null) conComillas[j] = true;
			casillas.push(suyo ?? (escrito === 'None' ? '' : escrito));
		}
		filas.push(casillas);
	}
	// Con números y textos en la misma columna, al volver a escribirla cambiaría.
	for (const [j, hay] of conComillas.entries())
		if (hay && leidas.some((fila) => /^(-?\d|True|False)/.test(texto(fila![j]![1])))) return null;
	return {
		que: 'tabla',
		pandas: lista !== nodo,
		columnas: nombres.map((nombre, j) => ({
			nombre: nombre!,
			comoTexto: conComillas[j]!
		})),
		filas
	};
}

/** `{"A": ["B", "C"], "B": ["A"], "C": ["A"]}`, o con un número para cada vecino. */
export function leerRed(nodo: Nodo, texto: Texto): Red | null {
	const leidos = pares(nodo);
	if (!leidos?.length || leidos.length > MAX_PUNTOS) return null;
	/** Los nombres que son números se escriben sin comillas. */
	const nombre = (suyo: Nodo) => {
		if (suyo.name === 'Number') return /^\d+$/.test(texto(suyo)) ? texto(suyo) : null;
		const escrito = sinComillas(suyo, texto);
		return escrito?.trim() && !/^\d+$/.test(escrito) ? escrito : null;
	};
	const puntos = leidos.map(([clave]) => nombre(clave));
	if (puntos.some((punto) => punto === null) || new Set(puntos).size < puntos.length) return null;

	const pesada = leidos.every(([, valor]) => valor.name === 'DictionaryExpression');
	const lineas: Linea[] = [];
	for (const [i, [, valor]] of leidos.entries()) {
		const de = puntos[i]!;
		const suyos = pesada ? pares(valor) : valor.name === 'ArrayExpression' ? hijos(valor) : null;
		if (!suyos) return null;
		for (const uno of suyos) {
			const [vecino, peso] = Array.isArray(uno) ? uno : [uno, null];
			const a = nombre(vecino);
			const suPeso = peso ? texto(peso) : '1';
			if (a === null || a === de || !puntos.includes(a) || !NUMERO.test(suPeso)) return null;
			if (lineas.some((linea) => linea.de === de && linea.a === a)) return null;
			lineas.push({ de, a, peso: suPeso });
		}
	}
	if (!lineas.length) return null;
	const vuelve = ({ de, a, peso }: Linea) =>
		lineas.some((otra) => otra.de === a && otra.a === de && otra.peso === peso);
	const dirigida = !lineas.every(vuelve);
	return {
		que: 'red',
		puntos: puntos as string[],
		dirigida,
		pesada,
		// En los dos sentidos es la misma línea: basta con apuntarla una vez.
		lineas: dirigida ? lineas : lineas.filter(({ de, a }) => puntos.indexOf(de) < puntos.indexOf(a))
	};
}

const N = String.raw`(-?\d+(?:\.\d+)?)`;
const E = String.raw`(-?\d+)`;
const TIPOS: [RegExp, (partes: string[]) => Sorteo][] = [
	[
		RegExp(`^random\\.randint\\(1, ${E}\\)$`),
		([caras]) => ({ tipo: 'dados', caras: caras!, dados: '1' })
	],
	[
		RegExp(`^sum\\(random\\.randint\\(1, ${E}\\) for _ in range\\(${E}\\)\\)$`),
		([caras, dados]) => ({ tipo: 'dados', caras: caras!, dados: dados! })
	],
	[
		RegExp(`^random\\.randint\\(${E}, ${E}\\)$`),
		([desde, hasta]) => ({ tipo: 'enteros', desde: desde!, hasta: hasta! })
	],
	[/^random\.choice\(\[(.+)\]\)$/, ([entre]) => ({ tipo: 'elegir', entre: entre! })],
	...(['uniform', 'gauss'] as const).flatMap((cual) => {
		const armar = ([a, b, cifras = '']: string[]): Sorteo =>
			cual === 'uniform'
				? { tipo: 'decimales', desde: a!, hasta: b!, cifras }
				: { tipo: 'campana', centro: a!, ancho: b!, cifras };
		const llamada = `random\\.${cual}\\(${N}, ${N}\\)`;
		return [
			[RegExp(`^${llamada}$`), armar],
			[RegExp(`^round\\(${llamada}, (\\d+)\\)$`), armar]
		] as [RegExp, (partes: string[]) => Sorteo][];
	})
];

/** `[random.randint(1, 6) for _ in range(100)]`, si es de los que sabe escribir el formulario. */
export function leerAzar(nodo: Nodo, texto: Texto, semilla: string): Azar | null {
	const escrito = texto(nodo).replace(/\s+/g, ' ');
	const comun = (cuantos: string) => ({ que: 'azar' as const, cuantos, semilla });
	const boletos = RegExp(`^random\\.sample\\(range\\(${E}, ${E}\\), (\\d+)\\)$`).exec(escrito);
	if (boletos) {
		const [, desde, fin, cuantos] = boletos;
		return { ...comun(cuantos!), tipo: 'sorteo', desde: desde!, hasta: String(Number(fin) - 1) };
	}
	const [, cada, cuantos] = /^\[(.+) for _ in range\((\d+)\)\]$/.exec(escrito) ?? [];
	if (!cada || !cuantos) return null;
	for (const [forma, armar] of TIPOS) {
		const partes = forma.exec(cada);
		if (partes) return { ...comun(cuantos), ...armar(partes.slice(1)) };
	}
	return null;
}
