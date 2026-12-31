/** Lo que hace `escalonar` por dentro, paso a paso y con fracciones exactas. */

import { quitar } from './Filas.svelte';

type Racional = [num: number, den: number];

const mcd = (a: number, b: number): number => (b ? mcd(b, a % b) : Math.abs(a));
function simple(num: number, den: number): Racional {
	const d = (mcd(num, den) || 1) * Math.sign(den);
	return [num / d + 0, den / d];
}
const leer = (texto: string): Racional => {
	const [num, den = '1'] = texto.split('/');
	return simple(Number(num), Number(den));
};
const escribir = ([num, den]: Racional) => (den === 1 ? `${num}` : `${num}/${den}`);
const menos = ([a, b]: Racional, [f, g]: Racional, [c, d]: Racional) =>
	simple(a * g * d - f * c * b, b * g * d);

export interface Limpio {
	tabla: string[][];
	/** Qué fila de las dadas está ahora en cada sitio. */
	orden: number[];
	/** Lo que se acaba de hacer, y a qué fila. */
	dicho: string;
	fila: number | null;
	de: number | null;
}

/** La tabla dada, y después una por cada cosa que cambia algo. */
export function limpiar(dada: string[][]): Limpio[] {
	let a = dada.map((fila) => fila.map(leer));
	const orden = dada.map((_, f) => f);
	const pasos: Limpio[] = [];
	const apuntar = (dicho: string, fila: number | null = null, de: number | null = null) =>
		pasos.push({ tabla: a.map((f) => f.map(escribir)), orden: [...orden], dicho, fila, de });
	apuntar('Como se la dan');
	let rango = 0;
	for (let j = 0; j < (a[0]?.length ?? 0); j++) {
		const p = a.findIndex((fila, f) => f >= rango && fila[j]![0] !== 0);
		if (p < 0) continue;
		if (p !== rango) {
			[a[rango], a[p]] = [a[p]!, a[rango]!];
			[orden[rango], orden[p]] = [orden[p]!, orden[rango]!];
			apuntar(`Cambia las filas ${rango} y ${p}`, rango);
		}
		const pivote = a[rango]![j]!;
		if (escribir(pivote) !== '1') {
			a[rango] = a[rango]!.map(([num, den]) => simple(num * pivote[1], den * pivote[0]));
			apuntar(`Fila ${rango}: entre ${escribir(pivote)}`, rango);
		}
		for (let i = 0; i < a.length; i++) {
			const factor = a[i]![j]!;
			if (i === rango || !factor[0]) continue;
			const suya = a[rango]!;
			a = a.map((fila, f) => (f === i ? fila.map((x, c) => menos(x, factor, suya[c]!)) : fila));
			apuntar(`Fila ${i}: ${quitar(escribir(factor), rango)}`, i, rango);
		}
		rango++;
	}
	return pasos;
}
