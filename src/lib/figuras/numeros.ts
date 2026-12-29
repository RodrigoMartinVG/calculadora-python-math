/** Lee un entero que JavaScript pueda manejar sin perder cifras. */
export function entero(texto: string | undefined) {
	const n = /^-?\d+$/.test(texto ?? '') ? Number(texto) : NaN;
	return Number.isSafeInteger(n) ? n : null;
}
