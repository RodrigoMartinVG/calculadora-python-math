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

/** Dónde pasa la curva de un lado a otro del cero, más o menos. */
export function cruces(puntos: [x: number, y: number | null][]): number[] {
	const donde: number[] = [];
	for (const [i, [x, y]] of puntos.entries()) {
		const [x0, y0] = puntos[i - 1] ?? [];
		if (y === 0) donde.push(x);
		else if (y && y0 && x0 !== undefined && y * y0 < 0) donde.push(x0 + ((x - x0) * y0) / (y0 - y));
	}
	return donde;
}
