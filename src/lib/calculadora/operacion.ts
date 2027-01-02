/** Lo que comparten todas las operaciones: cómo se escribe su código y cómo se cuenta lo que da. */
import type { Azar } from './azar.ts';
import type { Conjunto } from './conjuntos.ts';
import type { Lista } from './datos.ts';
import { latex, Escritor, variable, type Medidas } from './escribir.ts';
import type { FraseLogica } from './logica.ts';
import { ladosDe, laFuncion, type Nodo, type Relacion } from './papel.ts';
import type { Permutacion } from './permutaciones.ts';
import type { Red } from './redes.ts';

/* ---------- Lo que entra ---------- */

/** Una casilla dentro de un botón: «Integrar de [0] a [1]». */
export interface Campo {
	id: string;
	/** Lo que se lee delante. */
	antes: string;
	/** Lo que lleva al empezar. */
	de: string;
	/** Lo mismo, si depende de los datos: con una normal de media 170, un 3 no dice nada. */
	segun?: (datos: Datos) => string;
	/** Si lo escrito vale también para otros datos. En una red, si ese punto sigue estando. */
	sigue?: (escrito: string, datos: Datos) => boolean;
	/** Solo vale un entero entre estos dos. */
	entero?: [minimo: number, maximo: number];
	/** Va un nombre, tal como se escribe, y no una fórmula. */
	palabra?: boolean;
}
export interface Matriz {
	nombre: string;
	filas: Nodo[][];
}
export interface Formula {
	nombre: string;
	nodo: Nodo;
}
/** Una ecuación, una desigualdad o varias cosas que se tienen que cumplir a la vez. */
export interface Ecuacion {
	nombre: string;
	relaciones: Relacion[];
}
/** Un dato que no es una fórmula: una lista de números, algo que sale al azar, un conjunto, una red… */
export interface Propio {
	nombre: string;
	/** Cómo se ve, y lo que se ha entendido. */
	latex: string;
	dice: string;
	/** Lo que lo deja puesto en Python, y lo que trae. */
	lineas: string[];
	trae?: string[];
	/** Lo que trae de `sympy`. */
	de?: string[];
}
/** Lo que va en el área de Conjuntos. Cada clase tiene sus botones. */
export type Cosa = Conjunto | Permutacion | FraseLogica;
export type Clase = Cosa['clase'];
/** Los datos con los que se hace una cuenta: los de la pantalla, ya leídos. */
export interface Datos {
	matrices: Matriz[];
	/** También los números: son fórmulas sin letras. */
	formulas: Formula[];
	ecuaciones: Ecuacion[];
	listas: Lista[];
	azares: Azar[];
	conjuntos: Cosa[];
	redes: Red[];
	/** Lo escrito en las casillas de su botón. */
	campos: Record<string, Nodo>;
	/** La letra de la que se deriva, se integra… Con ecuaciones, las que se buscan: `x y`. */
	x: string;
}

/* ---------- Lo que sale ---------- */

/** Lo que dice `lectura.py` de un resultado. */
export type Lectura =
	| {
			varios: Lectura[];
			/** Van entre llaves: no tienen orden. */
			conjunto?: boolean;
	  }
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
	/** Es un conjunto o una red: `texto` ya está como se escribe en la pantalla. */
	como?: 'conjuntos' | 'redes';
}
export interface Tabla {
	cabeza: string[];
	filas: string[][];
	/** La cabeza, en LaTeX, si son fórmulas. */
	formulas?: string[];
}
export interface Respuesta {
	/** Lo que se dice en lugar de un resultado, o antes de él. */
	frase?: string;
	/** Que no haya resultado, o que no se sepa. */
	sin?: boolean;
	partes: Parte[];
	/** Muchos números sueltos, que se leen seguidos. */
	lista?: string[];
	tabla?: Tabla;
	notas: string[];
	/** De «Ver todo»: lo que dio cada cuenta, con su nombre. */
	filas?: Fila[];
	/** No llegó a terminar. */
	detenida?: boolean;
	/** Lo que da es una gráfica, que no se guarda. */
	dibuja?: boolean;
}

export interface Fila {
	que: string;
	respuesta: Respuesta;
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
	/** Las letras pueden ser números complejos. */
	complejas?: boolean;
	/** Los enteros, como los de Python y no como los de `sympy`. */
	enteros?: boolean;
	/** Lo que hay que saber de lo que da, cuando no es la primera forma de calcularlo. */
	nota?: string;
	/** Cómo se lee lo que da, si no es como con la primera forma. */
	leer?: Operacion['leer'];
}
/** Una de las cuentas de «Ver todo». */
export interface Junta {
	operacion: Operacion;
	/** Cómo se llama en la fila, si no es como en su botón. */
	que?: string;
	/** La variable, o variables, donde queda en el código. */
	nombre: string;
	/** No dice nada nuevo: no se pone. */
	sobra?: (respuesta: Respuesta) => boolean;
}
/** Lo que salió de la primera forma de calcularlo: su texto, o su error. */
export interface Dado {
	texto: string;
	lectura?: Lectura | null;
	error?: { tipo: string; mensaje: string } | null;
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
	/** Solo tiene sentido con matrices de estas medidas. Con las demás no se enseña su botón. */
	cuando?: (medidas: Medidas[]) => boolean;
	/** Lo mismo en Conjuntos: la clase de cosa con la que se hace. */
	clase?: Clase;
	/** Por qué no se puede hacer con estos datos. Vacío, si se puede. */
	no?: (datos: Datos) => string;
	/** Lo que se pregunta a Python antes, para saber cómo calcularlo. Ya están puestos los datos. */
	pregunta?: (datos: Datos) => { de?: string[]; expresion: string } | null;
	codigo: (datos: Datos, escritor: Escritor, respuesta: string | null) => Codigo;
	/** Otra forma de calcularlo, si con la primera no salió. */
	otra?: (dado: Dado, datos: Datos, respuesta: string | null) => Codigo | null;
	/** Lo que se pidió, en LaTeX, hasta el signo igual. */
	enunciado: (datos: Datos) => string;
	leer?: (lectura: Lectura, datos: Datos, respuesta: string | null) => Respuesta;
	/** Lo que significa un error de Python en esta operación. */
	falla?: (error: { tipo: string; mensaje: string }, datos: Datos) => string;
	/** De «Ver todo»: las cuentas que hace, una detrás de otra. */
	junta?: (datos: Datos) => Junta[];
	/** Y con qué acaba, a partir de lo que dio cada variable que salió. */
	remate?: (dieron: Map<string, Lectura | null | undefined>, datos: Datos) => Codigo;
}

/** Lo que puede ser cada cosa en Conjuntos. */
export const CLASES: Record<Clase, { una: string; varias: string }> = {
	conjunto: { una: 'un conjunto', varias: 'conjuntos' },
	permutacion: { una: 'una permutación', varias: 'permutaciones' },
	frase: { una: 'una frase lógica', varias: 'frases lógicas' }
};
/** Por qué no se puede hacer con estos datos. Vacío, si se puede. */
export const porQueNo = ({ no, cuando, clase }: Operacion, datos: Datos) => {
	const otra = clase && datos.conjuntos.find((una) => una.clase !== clase);
	if (otra)
		return `Eso se hace con ${CLASES[clase].varias}, y ${otra.nombre} es ${CLASES[otra.clase].una}.`;
	return (
		no?.(datos) ||
		(cuando && !cuando(datos.matrices.map(medidas))
			? 'Eso se hace con vectores: una matriz de una sola fila o de una sola columna.'
			: '')
	);
};

/* ---------- Ayudas para leer ---------- */

/** Lo que enseña al acabar: todas las variables. */
export const conSusNombres = (dieron: Map<string, unknown>) => [...dieron.keys()].join(', ');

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

/** «1, 2 y 3», «x e y». */
export const enumerar = (cosas: (string | number)[]) =>
	cosas.length < 2
		? cosas.join('')
		: `${cosas.slice(0, -1).join(', ')} ${/^[yY]$/.test(`${cosas.at(-1)}`) ? 'e' : 'y'} ${cosas.at(-1)}`;
export const hundido = (letra: string, i: number, cuantos = 2) =>
	cuantos > 1 ? `${letra}_{${i + 1}}` : letra;

/* ---------- Ayudas para escribir ---------- */

/** Una función de una línea, con su sitio alrededor. */
export const funcion = (cabeza: string, da: string) => `\n\ndef ${cabeza}:\n    return ${da}\n\n`;
/** Muchas cosas entre dos signos: si no caben en una línea, en varias. */
export function enRenglones(abre: string, cosas: string[], cierra: string) {
	const entera = `${abre}${cosas.join(', ')}${cierra}`;
	if (entera.length < 90) return entera;
	const renglones: string[] = [];
	for (const cosa of cosas) {
		const ultimo = renglones.at(-1);
		if (ultimo && ultimo.length + cosa.length < 80) renglones.push(`${renglones.pop()} ${cosa},`);
		else renglones.push(`${cosa},`);
	}
	return `${abre}\n    ${renglones.join('\n    ')}\n${cierra}`;
}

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
	const { con = [], letras = [], complejas, enteros, lineas } = codigo;
	const usados = lineas.join('\n');
	const lleva = (nombre: string) => new RegExp(`(?<![\\w.])${nombre}(?!\\w)`).test(usados);
	const matrices = datos.matrices.filter(({ nombre }) => lleva(nombre));
	const formulas = datos.formulas.filter(({ nombre }) => lleva(nombre));
	const ecuaciones = datos.ecuaciones.filter(({ nombre }) => lleva(nombre));
	const propios: Propio[] = [
		...datos.listas.filter(({ nombre }) => lleva(nombre)),
		...datos.azares,
		...datos.conjuntos.filter(({ nombre }) => lleva(nombre)),
		...datos.redes.filter(({ nombre }) => lleva(nombre))
	];
	// De cada uno, solo lo que usa esta cuenta.
	let usado = usados;
	const lineasDe = (uno: Propio) =>
		uno.lineas
			.toReversed()
			.filter((linea) => {
				const [, suyos] = /^\s*(?:def )?(\w+(?:, \w+)*)(?= = |\()/.exec(linea) ?? [];
				const sirve = suyos!.split(', ').some((una) => new RegExp(`\\b${una}\\b`).test(usado));
				if (sirve) usado += `\n${linea}`;
				return sirve;
			})
			.reverse();
	const suyas = propios.toReversed().map(lineasDe).reverse().flat();
	const seUsa = (linea: string) => new RegExp(`\\b${linea.split(' ').at(-1)}\\b`).test(usado);
	const trae = new Set([
		...propios.flatMap((uno) => uno.trae ?? []).filter(seUsa),
		...(codigo.trae ?? [])
	]);
	const de = [...propios.flatMap((uno) => uno.de ?? []).filter(seUsa), ...(codigo.de ?? [])];
	const nodos = [
		...matrices.flatMap(({ filas }) => filas.flat()),
		...formulas.map((f) => f.nodo),
		...ecuaciones.flatMap(({ relaciones }) => ladosDe(relaciones))
	];
	// Con estos datos, lo de los botones lo escribe cada cuenta.
	const campos = propios.length ? [] : Object.values(datos.campos);
	// En una ecuación diferencial, la y no es un número: es una función de x.
	const funcion = laFuncion(ecuaciones.flatMap(({ relaciones }) => relaciones));
	if (funcion) escritor.usa.add('Function');
	// Hay que escribirlos antes: así se sabe qué traen.
	const escritas = [
		escritor.deLetras(
			[...nodos, ...campos, ...con],
			[...letras, ...(funcion ? [funcion.respecto] : [])],
			complejas,
			funcion?.nombre
		),
		...(funcion
			? [
					`${variable(funcion.nombre)} = Function("${funcion.nombre}")(${variable(funcion.respecto)})`
				]
			: []),
		...matrices.map(({ nombre, filas }) => {
			escritor.usa.add('Matrix');
			const casillas = filas.map((fila) => `[${fila.map((c) => escritor.escribir(c)).join(', ')}]`);
			const junta = `${nombre} = Matrix([${casillas.join(', ')}])`;
			// Una matriz grande, una fila en cada línea.
			return junta.length < 90
				? junta
				: `${nombre} = Matrix([\n    ${casillas.join(',\n    ')},\n])`;
		}),
		...formulas.map(
			({ nombre, nodo }) =>
				`${nombre} = ${enteros ? escritor.escribir(nodo) : escritor.formula(nodo)}`
		),
		...ecuaciones.map(({ nombre, relaciones }) => {
			const suyas = relaciones
				.filter(({ condicion }) => !condicion)
				.map((una) => escritor.relacion(una));
			return `${nombre} = ${suyas.length > 1 ? `[${suyas.join(', ')}]` : suyas[0]}`;
		}),
		...suyas
	];
	for (const nombre of de) escritor.usa.add(nombre);
	const suyos = [...escritor.usa].sort((a, b) => a.localeCompare(b, 'en', { sensitivity: 'base' }));
	return [
		`# ${titulo}`,
		...[...trae].filter((una) => !una.startsWith('from sympy.')),
		suyos.length ? `from sympy import ${suyos.join(', ')}` : '',
		...[...trae].filter((una) => una.startsWith('from sympy.')),
		'',
		...escritas,
		...lineas
	]
		.filter((linea, i, todas) => linea || (i > 1 && todas[i - 1]))
		.join('\n')
		.replace(/\n{4,}/g, '\n\n\n');
}
