/** Escribe una cuenta ya leída: su fórmula, como en un libro, y su Python, con `sympy`. */
import { Ilegible, letras, todos, type Nodo, type Relacion } from './papel.ts';

/* ---------- La fórmula, en LaTeX ---------- */

const EN_LATEX: Record<string, string> = {
	pi: '\\pi',
	E: 'e',
	I: 'i',
	oo: '\\infty',
	asin: '\\arcsin',
	acos: '\\arccos',
	atan: '\\arctan',
	log: '\\ln',
	det: '\\det',
	gamma: '\\Gamma',
	zeta: '\\zeta',
	Max: '\\max',
	Min: '\\min',
	sign: '\\operatorname{sgn}',
	tr: '\\operatorname{tr}',
	rango: '\\operatorname{rango}',
	gcd: '\\operatorname{mcd}',
	lcm: '\\operatorname{mcm}',
	arg: '\\arg',
	re: '\\operatorname{Re}',
	im: '\\operatorname{Im}'
};
/** Las demás que LaTeX conoce por su nombre. */
const CONOCIDAS = /^(sin|cos|tan|cot|sec|csc|sinh|cosh|tanh)$/;
const entre = (dentro: string, abre = '(', cierra = ')') =>
	`\\left${abre}${dentro}\\right${cierra}`;
const suelto = ({ que }: Nodo) => /^(numero|letra|constante|matriz)$/.test(que);

export function latex(nodo: Nodo): string {
	switch (nodo.que) {
		case 'numero': {
			const [cifras, lugar] = nodo.texto.split('e');
			return lugar ? `${cifras} \\cdot 10^{${Number(lugar)}}` : cifras!;
		}
		case 'letra': {
			const [suya, indice] = nodo.nombre.split('_');
			return indice ? `${suya}_{${indice}}` : suya!;
		}
		case 'constante':
			return EN_LATEX[nodo.nombre]!;
		case 'matriz':
			return nodo.nombre;
		case 'menos':
			return `-${conParentesis(nodo.de, /^(mas|resta|menos)$/)}`;
		case 'mas':
			return `${latex(nodo.a)} + ${conParentesis(nodo.b, /^menos$/)}`;
		case 'resta':
			return `${latex(nodo.a)} - ${conParentesis(nodo.b, /^(mas|resta|menos)$/)}`;
		case 'por': {
			const a = conParentesis(nodo.a, /^(mas|resta)$/);
			const b = conParentesis(nodo.b, /^(mas|resta|menos)$/);
			// Sin el punto, 2·3 sería 23, y 2·½, un número mixto.
			return `${a} ${/^(\d|\\frac\{-?\d)/.test(b) ? '\\cdot ' : ''}${b}`;
		}
		case 'entre':
			return `\\frac{${latex(nodo.a)}}{${latex(nodo.b)}}`;
		case 'elevado': {
			const { a } = nodo;
			const exponente = `^{${latex(nodo.b)}}`;
			if (a.que === 'funcion' && (CONOCIDAS.test(a.nombre) || a.nombre === 'log') && !a.datos[1])
				return `${nombreDe(a.nombre)}${exponente}${entre(latex(a.datos[0]!))}`;
			const sinMas = suelto(a) || (a.que === 'funcion' && a.nombre === 'Abs');
			return `${sinMas ? latex(a) : entre(latex(a))}${exponente}`;
		}
		case 'traspuesta':
			return `${suelto(nodo.de) ? latex(nodo.de) : entre(latex(nodo.de))}^{T}`;
		case 'funcion': {
			const [x, y] = nodo.datos.map(latex);
			if (nodo.nombre === 'sqrt') return `\\sqrt{${x}}`;
			if (nodo.nombre === 'Abs') return entre(x!, '|', '|');
			if (nodo.nombre === 'exp') return `e^{${x}}`;
			if (nodo.nombre === 'floor') return entre(x!, '\\lfloor ', '\\rfloor ');
			if (nodo.nombre === 'ceiling') return entre(x!, '\\lceil ', '\\rceil ');
			if (nodo.nombre === 'binomial') return `\\binom{${x}}{${y}}`;
			if (nodo.nombre === 'ff') return `V_{${x},\\,${y}}`;
			if (nodo.nombre === 'Mod') {
				const [a, b] = nodo.datos.map((dato) => conParentesis(dato, /^(mas|resta|menos)$/));
				return `${a} \\bmod ${b}`;
			}
			if (nodo.nombre === 'conjugate') return `\\overline{${x}}`;
			if (nodo.nombre === 'factorial') return `${suelto(nodo.datos[0]!) ? x : entre(x!)}!`;
			if (nodo.nombre === 'log' && y) return `\\log_{${y}}${entre(x!)}`;
			return `${nombreDe(nodo.nombre)}${entre(nodo.datos.map(latex).join(', '))}`;
		}
		case 'trozos': {
			const casos = nodo.casos.map(
				({ vale, si }) =>
					`${latex(vale)} & ${si.length ? `\\text{si }\\: ${lineasDe(si).join('\\text{ y }')}` : '\\text{si no}'}`
			);
			return `\\begin{cases} ${casos.join(' \\\\ ')} \\end{cases}`;
		}
		case 'derivada': {
			const { nombre, veces, en } = nodo;
			const primas = veces > 3 ? `^{(${veces})}` : "'".repeat(veces);
			return `${latex({ que: 'letra', nombre })}${primas}${en ? entre(latex(en)) : ''}`;
		}
		case 'valor':
			return `${latex({ que: 'letra', nombre: nodo.nombre })}${entre(latex(nodo.en))}`;
	}
}
const nombreDe = (nombre: string) =>
	EN_LATEX[nombre] ?? (CONOCIDAS.test(nombre) ? `\\${nombre}` : `\\operatorname{${nombre}}`);
const conParentesis = (nodo: Nodo, cuales: RegExp) =>
	cuales.test(nodo.que) ? entre(latex(nodo)) : latex(nodo);

const SIGNOS = { '=': '=', '<': '<', '>': '>', '<=': '\\le', '>=': '\\ge', '!=': '\\ne' };
function lineasDe(relaciones: Relacion[]) {
	const lineas: string[] = [];
	relaciones.forEach(({ signo, a, b }, i) => {
		// 1 < x < 3 son dos, y se escriben juntas.
		const sigue = i > 0 && relaciones[i - 1]!.b === a;
		if (sigue) lineas[lineas.length - 1] += ` ${SIGNOS[signo]} ${latex(b)}`;
		else lineas.push(`${latex(a)} ${SIGNOS[signo]} ${latex(b)}`);
	});
	return lineas;
}
/** Lo que se tiene que cumplir. Si son varias cosas, una debajo de otra y con su llave. */
export function latexDe(relaciones: Relacion[]) {
	const lineas = lineasDe(relaciones);
	return lineas.length > 1
		? `\\left\\{\\begin{array}{l}${lineas.join(' \\\\ ')}\\end{array}\\right.`
		: lineas[0]!;
}

/* ---------- El código, en Python ---------- */

/** Lo que trae `sympy` y no puede ser el nombre de una letra, y las palabras de Python. */
const OCUPADOS = /^(E|I|S|N|O|Q|A|B|f|g|as|if|in|is|or)$/;
/** El nombre de una letra en el código. */
export const variable = (letra: string) => (OCUPADOS.test(letra) ? `${letra}_` : letra);

/** Un entero, con signo o sin él. */
const entero = (nodo: Nodo): boolean =>
	nodo.que === 'menos' ? entero(nodo.de) : nodo.que === 'numero' && /^\d+$/.test(nodo.texto);
/**
 * Solo con enteros y sin dividir: Python lo calcula antes de que `sympy` lo vea. Al dividir o al
 * elevar a menos uno, saldría un decimal.
 */
function deEnteros(nodo: Nodo): boolean {
	if (nodo.que === 'menos') return deEnteros(nodo.de);
	if (/^(mas|resta|por)$/.test(nodo.que) && 'a' in nodo)
		return deEnteros(nodo.a) && deEnteros(nodo.b);
	if (nodo.que === 'elevado') return deEnteros(nodo.a) && nodo.b.que === 'numero' && entero(nodo.b);
	return entero(nodo);
}

/** Lo que liga cada operación: la que liga menos necesita paréntesis dentro de la que liga más. */
const LIGA: Record<string, number> = { mas: 1, resta: 1, por: 2, entre: 2, menos: 3, elevado: 4 };

export class Escritor {
	/** Lo que hay que traer de `sympy`. */
	usa = new Set<string>();
	/** Las filas de la identidad. */
	lado = 0;

	/** Una fórmula entera. Un número suelto también es de `sympy`: si no, no se podría derivar. */
	formula(nodo: Nodo) {
		if (!deEnteros(nodo)) return this.escribir(nodo);
		this.usa.add('S');
		return `S(${this.escribir(nodo)})`;
	}

	#dentro(nodo: Nodo, minimo: number) {
		const texto = this.escribir(nodo);
		// Lo que se escribe como una llamada, `Rational(1, 2)` o `exp(x)`, ya va junto.
		const suelta = /^[\p{L}_][\p{L}\d_.]*(\([^()]*\))?$/u.test(texto);
		return suelta || (LIGA[nodo.que] ?? 9) >= minimo ? texto : `(${texto})`;
	}
	#deSympy(nodo: Nodo) {
		this.usa.add('S');
		return `S(${this.escribir(nodo)})`;
	}
	#llamar(nombre: string, datos: Nodo[]) {
		this.usa.add(nombre);
		return `${nombre}(${datos.map((dato) => this.escribir(dato)).join(', ')})`;
	}

	escribir(nodo: Nodo): string {
		switch (nodo.que) {
			case 'numero':
				if (/^\d+$/.test(nodo.texto)) return nodo.texto.replace(/^0+(?=\d)/, '');
				this.usa.add('Rational');
				return `Rational("${nodo.texto}")`;
			case 'letra':
				return variable(nodo.nombre);
			case 'constante':
				this.usa.add(nodo.nombre);
				return nodo.nombre;
			case 'matriz':
				if (nodo.nombre !== 'I') return nodo.nombre;
				this.usa.add('eye');
				return `eye(${this.lado})`;
			case 'menos':
				return `-${this.#dentro(nodo.de, 2)}`;
			case 'mas':
			case 'resta': {
				const signo = nodo.que === 'mas' ? '+' : '-';
				const minimo = nodo.que === 'mas' ? 1 : 2;
				const b = this.#dentro(nodo.b, nodo.b.que === 'menos' ? 9 : minimo);
				return `${this.#dentro(nodo.a, 1)} ${signo} ${b}`;
			}
			case 'por':
				return `${this.#dentro(nodo.a, 2)}*${this.#dentro(nodo.b, 3)}`;
			case 'entre': {
				if (entero(nodo.a) && entero(nodo.b)) return this.#llamar('Rational', [nodo.a, nodo.b]);
				const exacta = deEnteros(nodo.a) && deEnteros(nodo.b);
				const a = exacta ? this.#deSympy(nodo.a) : this.#dentro(nodo.a, 2);
				return `${a}/${this.#dentro(nodo.b, 3)}`;
			}
			case 'elevado': {
				if (nodo.a.que === 'constante' && nodo.a.nombre === 'E')
					return esMatriz(nodo.b)
						? `${this.#dentro(nodo.b, 9)}.exp()`
						: this.#llamar('exp', [nodo.b]);
				const exacta = deEnteros(nodo.a) && deEnteros(nodo.b) && !deEnteros(nodo);
				const a = exacta ? this.#deSympy(nodo.a) : this.#dentro(nodo.a, 9);
				return `${a}**${this.#dentro(nodo.b, 3)}`;
			}
			case 'traspuesta':
				return `${this.#dentro(nodo.de, 9)}.T`;
			case 'funcion': {
				const [dato] = nodo.datos;
				const suya = { det: 'det', tr: 'trace', rango: 'rank', exp: 'exp' }[nodo.nombre];
				if (suya && esMatriz(dato!)) return `${this.#dentro(dato!, 9)}.${suya}()`;
				// Con más de dos, piden una lista.
				if (/^(gcd|lcm)$/.test(nodo.nombre) && nodo.datos.length > 2) {
					this.usa.add(nodo.nombre);
					return `${nodo.nombre}([${nodo.datos.map((uno) => this.escribir(uno)).join(', ')}])`;
				}
				if (nodo.nombre === 'Mod' && deEnteros(nodo.datos[1]!)) {
					const modulo = this.escribir(nodo.datos[1]!);
					// Así no se calcula la potencia entera, que puede ser enorme. Con −1, es el inverso.
					if (dato!.que === 'elevado' && deEnteros(dato!.a) && entero(dato!.b))
						return `pow(${this.escribir(dato!.a)}, ${this.escribir(dato!.b)}, ${modulo})`;
					// Con restos, 1/3 es el número que multiplicado por 3 da 1.
					if (dato!.que === 'entre' && deEnteros(dato!.a) && deEnteros(dato!.b))
						return `${this.#dentro(dato!.a, 2)}*pow(${this.escribir(dato!.b)}, -1, ${modulo}) % ${this.#dentro(nodo.datos[1]!, 3)}`;
				}
				return this.#llamar(nodo.nombre, nodo.datos);
			}
			case 'trozos': {
				this.usa.add('Piecewise');
				const casos = nodo.casos.map(({ vale, si }) => {
					const suyas = si.map((una) => this.relacion(una));
					if (suyas.length > 1) this.usa.add('And');
					const cuando = suyas.length > 1 ? `And(${suyas.join(', ')})` : (suyas[0] ?? 'True');
					return `(${this.escribir(vale)}, ${cuando})`;
				});
				return `Piecewise(${casos.join(', ')})`;
			}
			case 'derivada': {
				const [y, x] = [variable(nodo.nombre), variable(nodo.respecto)];
				const suya = `${y}.diff(${x}${nodo.veces > 1 ? `, ${nodo.veces}` : ''})`;
				return nodo.en ? `${suya}.subs(${x}, ${this.escribir(nodo.en)})` : suya;
			}
			case 'valor':
				return `${variable(nodo.nombre)}.subs(${variable(nodo.respecto)}, ${this.escribir(nodo.en)})`;
		}
	}

	/** `Eq(x**2, 4)` o `x < 3`. */
	relacion({ signo, a, b }: Relacion) {
		if (signo === '=') {
			this.usa.add('Eq');
			return `Eq(${this.escribir(a)}, ${this.escribir(b)})`;
		}
		if (signo === '!=') {
			this.usa.add('Ne');
			return `Ne(${this.escribir(a)}, ${this.escribir(b)})`;
		}
		// Con un número delante, sympy le daría la vuelta.
		return `${this.formula(a)} ${signo} ${this.escribir(b)}`;
	}

	/** `x, y = symbols("x y", real=True)`, con las letras de unas cuentas y alguna más. */
	deLetras(nodos: Nodo[], otras: string[] = [], complejas = false, menos = '') {
		const suyas = [...new Set([...letras(...nodos), ...otras])]
			.filter((letra) => letra !== menos)
			.sort();
		if (!suyas.length) return '';
		this.usa.add('symbols');
		return `${suyas.map(variable).join(', ')} = symbols("${suyas.join(' ')}"${complejas ? '' : ', real=True'})`;
	}
}

/* ---------- Las medidas de una cuenta con matrices ---------- */

export type Medidas = [filas: number, columnas: number];
export const esMatriz = (nodo: Nodo): boolean => {
	if (nodo.que === 'matriz' || nodo.que === 'traspuesta') return true;
	if (nodo.que === 'funcion') return nodo.nombre === 'exp' && esMatriz(nodo.datos[0]!);
	if (nodo.que === 'elevado') return esMatriz(nodo.a) || esMatriz(nodo.b);
	if ('a' in nodo) return esMatriz(nodo.a) || esMatriz(nodo.b);
	return 'de' in nodo && esMatriz(nodo.de);
};
const comoTexto = ([filas, columnas]: Medidas) => `${filas} × ${columnas}`;

/** El lado de la identidad que hace falta: el de la matriz cuadrada que hay al lado. */
export function ladoDe(nodo: Nodo, suyas: Record<string, Medidas>) {
	const nombres = [...todos(nodo)].flatMap((n) => (n.que === 'matriz' ? [n.nombre] : []));
	if (!nombres.includes('I')) return 0;
	const cuadradas = nombres
		.filter((nombre) => nombre !== 'I')
		.map((nombre) => suyas[nombre]!)
		.filter(([filas, columnas]) => filas === columnas);
	if (!cuadradas.length) throw new Ilegible('I es la identidad, y necesita al lado una cuadrada.');
	return cuadradas[0]![0];
}

/** Las medidas de lo que da, o null si es un número. Lanza `Ilegible` si no se puede hacer. */
export function medir(nodo: Nodo, suyas: Record<string, Medidas>): Medidas | null {
	const de = (uno: Nodo) => medir(uno, suyas);
	const cuadrada = (medidas: Medidas | null, para: string) => {
		if (!medidas || medidas[0] === medidas[1]) return medidas;
		throw new Ilegible(`${para} necesita una matriz cuadrada, y esa es ${comoTexto(medidas)}.`);
	};
	switch (nodo.que) {
		case 'matriz':
			return suyas[nodo.nombre]!;
		case 'menos':
			return de(nodo.de);
		case 'traspuesta': {
			const suya = de(nodo.de);
			if (!suya) throw new Ilegible('Solo se traspone una matriz.');
			return [suya[1], suya[0]];
		}
		case 'mas':
		case 'resta': {
			const [a, b] = [de(nodo.a), de(nodo.b)];
			if (!a && !b) return null;
			if (!a || !b)
				throw new Ilegible('A una matriz no se le suma un número. Con la identidad, sí: A + 2I.');
			if (a.join() !== b.join())
				throw new Ilegible(
					`Para sumar o restar tienen que medir lo mismo, y son de ${comoTexto(a)} y ${comoTexto(b)}.`
				);
			return a;
		}
		case 'por': {
			const [a, b] = [de(nodo.a), de(nodo.b)];
			if (!a || !b) return a ?? b;
			if (a[1] !== b[0])
				throw new Ilegible(
					`No se pueden multiplicar: la primera tiene ${a[1]} columnas y la segunda, ${b[0]} filas.`
				);
			return [a[0], b[1]];
		}
		case 'entre':
			if (de(nodo.b)) throw new Ilegible('No se divide entre una matriz. Multiplica por B^-1.');
			return de(nodo.a);
		case 'elevado':
			if (de(nodo.b) && !(nodo.a.que === 'constante' && nodo.a.nombre === 'E'))
				throw new Ilegible('Una matriz solo puede ser el exponente de e.');
			return cuadrada(de(nodo.a), 'Elevar') ?? cuadrada(de(nodo.b), 'Elevar');
		case 'funcion': {
			const [dato] = nodo.datos.map(de);
			if (/^(det|tr|rango)$/.test(nodo.nombre)) {
				if (!dato) throw new Ilegible(`${nodo.nombre} es de una matriz.`);
				if (nodo.nombre === 'rango') return null;
				cuadrada(dato, nodo.nombre === 'det' ? 'El determinante' : 'La traza');
				return null;
			}
			if (dato && nodo.nombre !== 'exp')
				throw new Ilegible('Esa función es de números, y no de matrices.');
			return cuadrada(dato ?? null, 'Elevar');
		}
		default:
			return null;
	}
}
