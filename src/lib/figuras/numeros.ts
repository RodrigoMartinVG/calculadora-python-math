/** Leen los valores tal como los escribe Python. */

/** Un entero que JavaScript pueda manejar sin perder cifras. */
export function entero(texto: string | undefined) {
	const n = /^-?\d+$/.test(texto ?? '') ? Number(texto) : NaN;
	return Number.isSafeInteger(n) ? n : null;
}

/** Una lista entera: '[2, 3]' pasa a ['2', '3']. */
export function lista(texto: string | undefined) {
	const dentro = /^\[(.*)\]$/.exec(texto ?? '')?.[1];
	return dentro ? dentro.split(', ') : [];
}

/** Un texto de Python, sin sus comillas. */
export const sinComillas = (texto: string | null | undefined) =>
	(texto ?? '').replace(/^(['"])(.*)\1$/, '$2');

/** Las listas largas, solo el comienzo: no caben en una casilla. */
export function resumir(texto: string) {
	const elementos = lista(texto);
	if (texto.length <= 44 || elementos.length < 5) return texto;
	return `[${elementos.slice(0, 3).join(', ')}, …] (${elementos.length} elementos)`;
}
