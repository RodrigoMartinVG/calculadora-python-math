/** Tablas de datos: qué hay en cada columna y cómo se escribe en Python. */

export type Clase = 'números' | 'textos' | 'sí o no';
/** Lo que se ve en una casilla, sin comillas. Vacía es que no hay dato. */
export interface Columna {
	nombre: string;
	/** Aunque parezcan números, son textos: un código postal, un teléfono. */
	comoTexto: boolean;
}

/** Python no admite ceros delante: `007` es un texto. */
const NUMERO = /^-?(0|[1-9]\d*)(\.\d+)?$/;

/** Como lo escribe Python: `1,5` y `1.234,50` pasan a `1.5` y `1234.50`. */
export function comoNumero(escrito: string): string | null {
	let valor = escrito.trim().replace('−', '-');
	if (/^-?\d{1,3}(\.\d{3})+,\d+$/.test(valor)) valor = valor.replaceAll('.', '');
	valor = valor.replace(/^(-?\d+),(\d+)$/, '$1.$2');
	return NUMERO.test(valor) ? valor : null;
}

export function claseDe(valores: string[], comoTexto: boolean): Clase {
	const escritos = valores.map((v) => v.trim()).filter(Boolean);
	if (comoTexto || !escritos.length) return 'textos';
	if (escritos.every((v) => comoNumero(v) !== null)) return 'números';
	return escritos.every((v) => /^(True|False)$/.test(v)) ? 'sí o no' : 'textos';
}

/** Un texto con sus comillas. Lo que JSON escapa, Python lo entiende igual. */
export const entreComillas = (texto: string) => JSON.stringify(texto);

/** Una casilla, en Python. */
export function escribirCasilla(valor: string, clase: Clase) {
	const limpio = valor.trim();
	if (!limpio) return 'None';
	if (clase === 'números') return comoNumero(limpio)!;
	return clase === 'sí o no' ? limpio : entreComillas(limpio);
}

/** Lo pegado de una hoja de cálculo o de un CSV, en filas. Null si es un solo valor. */
export function partirTabla(texto: string): string[][] | null {
	const limpio = texto.replace(/\r\n?/g, '\n').replace(/\n+$/, '');
	const primera = limpio.split('\n')[0]!;
	const corte = ['\t', ';', ','].find((c) => primera.includes(c));
	if (!corte && !limpio.includes('\n')) return null;
	const filas: string[][] = [[]];
	let valor = '';
	let dentro = false;
	const cerrar = () => {
		filas.at(-1)!.push(valor.trim());
		valor = '';
	};
	// Entre comillas, el corte y el salto de línea son del texto, y dos comillas son una.
	for (let i = 0; i < limpio.length; i++) {
		const letra = limpio[i]!;
		if (letra === '"' && (dentro || !valor.trim())) {
			if (dentro && limpio[i + 1] === '"') valor += limpio[++i];
			else dentro = !dentro;
		} else if (!dentro && letra === corte) cerrar();
		else if (!dentro && letra === '\n') {
			cerrar();
			filas.push([]);
		} else valor += letra;
	}
	cerrar();
	return filas.filter((fila) => fila.some(Boolean));
}

/** Si la primera fila son los nombres de las columnas: nada en ella es un número ni se repite. */
export function conNombres(filas: string[][]) {
	const [primera, ...resto] = filas;
	return (
		!!primera &&
		resto.length > 0 &&
		new Set(primera).size === primera.length &&
		primera.every((nombre) => nombre && comoNumero(nombre) === null) &&
		resto.some((fila) => fila.some((valor) => comoNumero(valor) !== null))
	);
}
