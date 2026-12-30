/** Moverse por una tabla de cajas de texto con el teclado. */

/**
 * La casilla a la que lleva una tecla, o null si no lleva a ninguna. Dentro de un texto, izquierda
 * y derecha lo recorren. Intro pasa a la siguiente, y en la última no hace nada.
 */
export function pasar(
	evento: KeyboardEvent,
	[i, j]: [fila: number, columna: number],
	[filas, columnas]: [filas: number, columnas: number]
): [number, number] | null {
	const caja = evento.target as HTMLInputElement;
	const fin = caja.value.length;
	const lugar = caja.selectionStart === caja.selectionEnd ? caja.selectionStart : null;
	const pasos: Record<string, [number, number] | false> = {
		ArrowUp: [i - 1, j],
		ArrowDown: [i + 1, j],
		ArrowLeft: (lugar === 0 || (lugar === null && fin > 0)) && [i, j - 1],
		ArrowRight: (lugar === fin || (lugar === null && fin > 0)) && [i, j + 1],
		Enter: j + 1 < columnas ? [i, j + 1] : i + 1 < filas && [i + 1, 0]
	};
	return pasos[evento.key] || null;
}

export function enfocar(tabla: HTMLTableElement | undefined, [i, j]: [number, number]) {
	const caja = tabla?.rows[i]?.cells[j]?.querySelector('input');
	caja?.focus();
	caja?.select();
}
