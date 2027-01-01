/** Lo que comparten todas las operaciones: cómo se escribe su código y cómo se cuenta lo que da. */
import { latex, Escritor, type Medidas } from './escribir.ts';
import type { Nodo } from './papel.ts';

/* ---------- Lo que entra ---------- */

/** Una casilla dentro de un botón: «Integrar de [0] a [1]». */
export interface Campo {
	id: string;
	/** Lo que se lee delante. */
	antes: string;
	/** Lo que lleva al empezar. */
	de: string;
	/** Solo vale un entero entre estos dos. */
	entero?: [minimo: number, maximo: number];
}
export interface Matriz {
	nombre: string;
	filas: Nodo[][];
}
export interface Formula {
	nombre: string;
	nodo: Nodo;
}
/** Los datos con los que se hace una cuenta: los de la pantalla, ya leídos. */
export interface Datos {
	matrices: Matriz[];
	formulas: Formula[];
	/** Lo escrito en las casillas de su botón. */
	campos: Record<string, Nodo>;
	/** La letra de la que se deriva, se integra… */
	x: string;
}

/* ---------- Lo que sale ---------- */

/** Lo que dice `lectura.py` de un resultado. */
export type Lectura =
	| { varios: Lectura[] }
	| {
			varios?: undefined;
			/** Como lo escribe Python. */
			texto: string;
			formula?: string;
			decimal?: string;
			/** El decimal es el número entero, y no uno que se le acerca. */
			justo?: boolean;
			/** El exacto no hay quien lo lea. */
			largo?: boolean;
			casillas?: string[][];
	  };
/** Un trozo de un resultado: su fórmula, con su decimal, y lo que hace falta para usarlo. */
export interface Parte {
	/** Cómo se llama, si hay varios: `L`. En LaTeX. */
	nombre?: string;
	/** Lo que va entre el nombre y la fórmula, si no es un «=». */
	signo?: string;
	formula: string;
	decimal?: string;
	justo?: boolean;
	largo?: boolean;
	/** Cada casilla, o la fórmula, como texto. */
	casillas?: string[][];
	texto?: string;
}
export interface Respuesta {
	/** Lo que se dice en lugar de un resultado, o antes de él. */
	frase?: string;
	/** Que no haya resultado, o que no se sepa. */
	sin?: boolean;
	partes: Parte[];
	notas: string[];
	/** No llegó a terminar. */
	detenida?: boolean;
	/** Lo que da es una gráfica, que no se guarda. */
	dibuja?: boolean;
}

/* ---------- La operación ---------- */

/** El código de una cuenta, sin sus datos. */
export interface Codigo {
	/** Lo que se trae de `sympy`, además de lo que usen los datos. */
	de?: string[];
	/** Otros `import`. */
	trae?: string[];
	/** Las líneas que calculan. La última enseña el resultado. */
	lineas: string[];
	/** Lo que llevan escrito que no está en los datos. */
	con?: Nodo[];
	/** Letras que hacen falta, aunque no estén en los datos. */
	letras?: string[];
}
export interface Operacion {
	id: string;
	/** Lo que pone el botón. */
	texto: string;
	/** Cómo se pide en la búsqueda, y otras palabras con las que se encuentra. */
	busca?: [texto: string, claves?: string];
	/** Lo que se lee detrás de la última casilla. */
	campos?: Campo[];
	/** Cómo se escribe en matemáticas, para decirlo también así. */
	signo?: string;
	/** Va en «Más». */
	mas?: boolean;
	titulo: (datos: Datos) => string;
	/** Por qué no se puede hacer con estos datos. Vacío, si se puede. */
	no?: (datos: Datos) => string;
	/** Lo que se pregunta a Python antes, para saber cómo calcularlo. Ya están puestos los datos. */
	pregunta?: (datos: Datos) => { de?: string[]; expresion: string } | null;
	codigo: (datos: Datos, escritor: Escritor, respuesta: string | null) => Codigo;
	/** Otra forma de calcularlo, si con la primera no salió. */
	otra?: (texto: string, datos: Datos, escritor: Escritor) => Codigo | null;
	/** Lo que se pidió, en LaTeX, hasta el signo igual. */
	enunciado: (datos: Datos) => string;
	leer?: (lectura: Lectura, datos: Datos, respuesta: string | null) => Respuesta;
	/** Lo que significa un error de Python en esta operación. */
	falla?: (error: { tipo: string; mensaje: string }, datos: Datos) => string;
}

/* ---------- Ayudas para leer ---------- */

export const parte = (lectura: Lectura, nombre?: string): Parte => {
	if (lectura.varios) {
		const suyas = lectura.varios.map((uno) => parte(uno));
		return { nombre, formula: `\\left[${suyas.map(({ formula }) => formula).join(', ')}\\right]` };
	}
	const { texto, formula = `\\text{${texto}}`, ...resto } = lectura;
	return { nombre, formula, texto, ...resto };
};
export const sola = (lectura: Lectura, ...notas: string[]): Respuesta => ({
	partes: [parte(lectura)],
	notas
});
export const frase = (texto: string, ...notas: string[]): Respuesta => ({
	frase: texto,
	sin: true,
	partes: [],
	notas
});
/** Los trozos de un resultado que son varios. */
export const trozos = (lectura: Lectura): Lectura[] => lectura.varios ?? [lectura];
export const textoDe = (lectura: Lectura): string =>
	lectura.varios ? lectura.varios.map(textoDe).join(', ') : lectura.texto;

/** «1, 2 y 3». */
export const enumerar = (cosas: (string | number)[]) =>
	cosas.length < 2 ? cosas.join('') : `${cosas.slice(0, -1).join(', ')} y ${cosas.at(-1)}`;
export const hundido = (letra: string, i: number, cuantos = 2) =>
	cuantos > 1 ? `${letra}_{${i + 1}}` : letra;

/* ---------- Ayudas para escribir ---------- */

export const medidas = ({ filas }: Matriz): Medidas => [filas.length, filas[0]?.length ?? 0];
export const esCuadrada = (matriz: Matriz) => medidas(matriz)[0] === medidas(matriz)[1];
/** Más grande no cabe en una línea: se queda con su nombre, y está en el código. */
const MAX_ENUNCIADO = 8;
export function enLatex(matriz: Matriz) {
	const [alto, ancho] = medidas(matriz);
	if (alto > MAX_ENUNCIADO || ancho > MAX_ENUNCIADO) return matriz.nombre;
	return enCorchetes(matriz.filas.map((fila) => fila.map(latex)));
}
export const enCorchetes = (filas: string[][]) =>
	`\\left[\\begin{matrix}${filas.map((fila) => fila.join(' & ')).join(' \\\\ ')}\\end{matrix}\\right]`;

/** El código entero: qué calcula, lo que trae, los datos y la cuenta. Funciona en cualquier sitio. */
export function escribirCodigo(titulo: string, datos: Datos, codigo: Codigo, escritor: Escritor) {
	const { de = [], trae = [], con = [], letras = [], lineas } = codigo;
	const usados = lineas.join('\n');
	const lleva = (nombre: string) => new RegExp(`(?<![\\w.])${nombre}(?!\\w)`).test(usados);
	const matrices = datos.matrices.filter(({ nombre }) => lleva(nombre));
	const formulas = datos.formulas.filter(({ nombre }) => lleva(nombre));
	const nodos = [...matrices.flatMap(({ filas }) => filas.flat()), ...formulas.map((f) => f.nodo)];
	const campos = Object.values(datos.campos);
	// Hay que escribirlos antes: así se sabe qué traen.
	const escritas = [
		escritor.deLetras([...nodos, ...campos, ...con], letras),
		...matrices.map(({ nombre, filas }) => {
			escritor.usa.add('Matrix');
			const casillas = filas.map((fila) => `[${fila.map((c) => escritor.escribir(c)).join(', ')}]`);
			const junta = `${nombre} = Matrix([${casillas.join(', ')}])`;
			// Una matriz grande, una fila en cada línea.
			return junta.length < 90
				? junta
				: `${nombre} = Matrix([\n    ${casillas.join(',\n    ')},\n])`;
		}),
		...formulas.map(({ nombre, nodo }) => `${nombre} = ${escritor.formula(nodo)}`)
	];
	for (const nombre of de) escritor.usa.add(nombre);
	const suyos = [...escritor.usa].sort((a, b) => a.localeCompare(b, 'en', { sensitivity: 'base' }));
	return [
		`# ${titulo}`,
		...trae,
		suyos.length ? `from sympy import ${suyos.join(', ')}` : '',
		'',
		...escritas,
		...lineas
	]
		.filter((linea, i, todas) => linea || (i > 1 && todas[i - 1]))
		.join('\n');
}
