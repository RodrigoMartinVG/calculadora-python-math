/** Un polinomio, por sus coeficientes: el de mayor grado, primero, como los pide `evaluar`. */
import { escribirNumero, leerNumero, opuesto, por, sumar, UNO, type Racional } from './racional.ts';

/** Los coeficientes de un polinomio que vale cero en esos números, y solo en ellos. */
export function desdeCeros(ceros: string[]): string[] | null {
	let coeficientes: Racional[] = [UNO];
	for (const cero of ceros) {
		const donde = leerNumero(cero);
		if (!donde) return null;
		// Multiplicar por (x - cero): lo mismo un grado más arriba, menos cero veces lo mismo.
		const menos = opuesto(donde);
		coeficientes = [...coeficientes, null].map((c, i) => {
			const antes = coeficientes[i - 1];
			const suyo = antes && por(menos, antes);
			return c && suyo ? sumar(c, suyo) : (c ?? suyo)!;
		});
	}
	return coeficientes.map(escribirNumero);
}

/** La fórmula, en Python: `x**2 - 3*x + 2`. */
export function escribirFormula(coeficientes: string[]): string {
	let formula = '';
	for (const [i, escrito] of coeficientes.entries()) {
		const grado = coeficientes.length - 1 - i;
		const simple = /^-?[\p{L}\d._]+$/u.test(escrito);
		if (/^-?0(\.0*)?$/.test(escrito)) continue;
		const negativo = simple && escrito.startsWith('-');
		const valor = simple ? escrito.replace('-', '') : `(${escrito})`;
		const potencia = grado > 1 ? `x**${grado}` : grado ? 'x' : '';
		formula += formula ? (negativo ? ' - ' : ' + ') : negativo ? '-' : '';
		formula += potencia ? (valor === '1' ? potencia : `${valor}*${potencia}`) : valor;
	}
	return formula || '0';
}

/** Dónde cruza la curva el cero o lo toca, más o menos. */
export function cruces(puntos: [x: number, y: number | null][]): number[] {
	const donde: number[] = [];
	const alto = Math.max(...puntos.map(([, y]) => Math.abs(y ?? 0)));
	for (const [i, [x, y]] of puntos.entries()) {
		const [x0, y0] = puntos[i - 1] ?? [];
		const y2 = puntos[i + 1]?.[1];
		if (y === 0) donde.push(x);
		else if (!y || !y0 || x0 === undefined) continue;
		else if (y * y0 < 0) donde.push(x0 + ((x - x0) * y0) / (y0 - y));
		else if (y2 && y * y2 > 0 && Math.abs(y) <= Math.min(Math.abs(y0), Math.abs(y2))) {
			// Se acerca y se aleja sin cruzar. Por tres puntos pasa una parábola: su punta dice si toca.
			const curva = y0 - 2 * y + y2;
			const punta = y - (y2 - y0) ** 2 / (8 * curva);
			if (Math.abs(punta) < 1e-6 * alto) donde.push(x - ((x - x0) * (y2 - y0)) / (2 * curva));
		}
	}
	return donde;
}

/** Desde dónde y hasta dónde mirar para que se vean los ceros. */
export function tramoDe(ceros: number[]): [number, number] {
	if (!ceros.length) return [-5, 5];
	const [a, b] = [Math.min(...ceros), Math.max(...ceros)];
	const lado = Math.max(1, Math.ceil((b - a) / 3));
	return [Math.floor(a) - lado, Math.ceil(b) + lado];
}
/** Los ceros que hay entre -10 y 10, si todos los coeficientes son números. */
export function cerosCerca(coeficientes: string[]): number[] {
	const numeros = coeficientes.map(Number);
	if (numeros.some(Number.isNaN)) return [];
	return cruces(
		Array.from({ length: 801 }, (_, i) => {
			const x = (i - 400) / 40;
			return [x, numeros.reduce((suma, c) => suma * x + c, 0)];
		})
	);
}
