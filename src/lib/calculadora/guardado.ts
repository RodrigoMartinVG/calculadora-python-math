/** Lo que se guarda de la Calculadora: los datos, tal como se escribieron, y los resultados. */
import type { Area } from './calcular.ts';
import type { Respuesta } from './operacion.ts';

/** Lo que había en la pantalla al pulsar. Con esto se puede repetir la cuenta. */
export interface Entrada {
	operacion: string;
	/** Cada dato que usa: `{A: [['2', '1'], ['5', '3']]}` o `{f: 'x^2 sin x'}`. */
	datos: Record<string, string | string[][]>;
	campos: Record<string, string>;
	/** La letra de la que se deriva, se integra… */
	x: string;
	/** La cuenta escrita con las dos matrices. */
	libre?: string;
}
export interface Cuenta {
	id: number;
	area: Area;
	entrada: Entrada;
	titulo: string;
	/** Lo que se pidió, en LaTeX. */
	enunciado: string;
	/** El código entero y, aparte, las líneas que calculan. */
	codigo: string;
	lineas: string;
	/** Su bloque en el cuaderno, si tiene. Una cuenta que falla no lo deja. */
	bloque: number | null;
	/** Null, mientras no se sabe. */
	respuesta: Respuesta | null;
	/** Lo que salió al hacerla por otro camino. Null, mientras se hace. */
	prueba?: Comprobada | null;
}
/** Una cuenta comprobada: si coincide, lo que se dice y con qué código. Sin saberlo, null. */
export interface Comprobada {
	bien: boolean | null;
	texto: string;
	codigo: string;
	lineas: string;
}
export interface Calculos {
	/** El cuaderno en el que quedan, o null si aún no hay. */
	cuaderno: number | null;
	area: Area;
	matrices: Record<string, string[][]>;
	/** Lo que se escribe en una línea: todo lo que no es una matriz. */
	formulas: Record<string, string>;
	/** La letra que se eligió en cada una, si tiene varias. En una ecuación, las que se buscan. */
	letras: Record<string, string>;
	/** Lo escrito dentro de los botones: `{'f.limite.a': '0'}`. */
	campos: Record<string, string>;
	libre: string;
	/** La última, primero. */
	cuentas: Cuenta[];
}

/** Las filas y las columnas que caben en una matriz de la pantalla. */
export const MAX_LADO = 12;

/** Con un ejemplo puesto, el primer botón que se pulse ya da algo. */
export const EJEMPLOS: Record<string, string> = {
	f: 'x^2 sin x',
	g: 'x^2 + 1',
	ecuacion_1: 'x^2 - 5x = -6',
	ecuacion_2: 'x - y = 1',
	a: '360',
	b: '84',
	x: '4; 8; 6; 5; 3; 7; 9; 5',
	y: '50; 71; 62; 58; 45; 66; 80; 60',
	X: 'Binomial(10, 1/2)',
	Y: 'Normal(5, 2)',
	conjunto_A: '{1, 2, 3, 4}',
	conjunto_B: '{3, 4, 5}',
	G: 'a-b, b-c, c-a, c-d, d-e',
	H: 'a-b, b-c, c-d, d-e, e-c'
};
export const alEmpezar = (): Calculos => ({
	cuaderno: null,
	area: 'matrices',
	matrices: {
		A: [
			['2', '1'],
			['5', '3']
		],
		B: [
			['1', '2'],
			['0', '1']
		]
	},
	formulas: {},
	letras: {},
	campos: {},
	libre: '2A + 3B',
	cuentas: []
});

const sonTextos = (valor: unknown): boolean =>
	typeof valor === 'object' && valor !== null
		? Object.values(valor).every((uno) => typeof uno === 'string' || sonTextos(uno))
		: false;
/** Si lo que trae una copia se puede usar. */
export const sonCalculos = (datos: Calculos) =>
	sonTextos(datos.matrices) &&
	sonTextos(datos.formulas) &&
	sonTextos(datos.campos) &&
	['A', 'B'].every((n) => datos.matrices[n]?.length && datos.matrices[n]!.every(Array.isArray)) &&
	Array.isArray(datos.cuentas) &&
	datos.cuentas.every(({ id, entrada }) => Number.isInteger(id) && sonTextos(entrada.datos));
