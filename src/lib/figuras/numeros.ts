/** Leen los valores tal como los escribe Python. */

/** Un entero que JavaScript pueda manejar sin perder cifras. */
export function entero(texto: string | undefined) {
	const n = /^-?\d+$/.test(texto ?? '') ? Number(texto) : NaN;
	return Number.isSafeInteger(n) ? n : null;
}

/** Un número para leer, con puntos en los millares: 2.144. */
export const cifras = (n: number) => n.toLocaleString('es', { useGrouping: 'always' });

/** Una lista entera: '[2, 3]' pasa a ['2', '3']. */
export function lista(texto: string | undefined) {
	const dentro = /^\[(.*)\]$/.exec(texto ?? '')?.[1];
	return dentro ? dentro.split(', ') : [];
}

/** Una lista de filas: '[[1, 2], [3, 4]]' pasa a [['1', '2'], ['3', '4']]. */
export const matriz = (texto: string | undefined) =>
	/^\[\[.*\]\]$/.test(texto ?? '')
		? texto!
				.slice(1, -1)
				.split(/(?<=\]), /)
				.map(lista)
		: [];

/** Un texto de Python, sin sus comillas. */
export const sinComillas = (texto: string | null | undefined) =>
	(texto ?? '').replace(/^(['"])(.*)\1$/, '$2');

/** Las listas y las matrices que no caben, abreviadas. */
export function resumir(texto: string, tope = 44) {
	if (texto.length <= tope) return texto;
	const filas = matriz(texto);
	if (filas.length) {
		const cuantas = `${filas.length} ${filas.length === 1 ? 'fila' : 'filas'}`;
		const ancho = filas[0]!.length;
		return filas.every((fila) => fila.length === ancho) ? `${cuantas} de ${ancho}` : cuantas;
	}
	const elementos = lista(texto);
	if (elementos.length < 5) return texto;
	return `[${elementos.slice(0, 3).join(', ')}, …] (${elementos.length} elementos)`;
}
