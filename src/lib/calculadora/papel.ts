/**
 * Lee una cuenta escrita como en papel, `2x^2 sin x`, y la da como un árbol. De él salen su
 * fórmula, para ver qué se ha entendido, y su Python, que es lo que se guarda.
 */
import { CONSTANTES, FUNCIONES, GRIEGAS, INVERSAS, PALABRAS } from './palabras.ts';

export type Nodo =
	/** Como se escribió, con punto: `3` o `0.5`. */
	| { que: 'numero'; texto: string }
	| { que: 'letra'; nombre: string }
	/** Por su nombre en `sympy`: `pi`, `E`, `I` u `oo`. */
	| { que: 'constante'; nombre: string }
	/** Una de las matrices que hay en la pantalla, o la identidad, que es `I`. */
	| { que: 'matriz'; nombre: string }
	| { que: 'menos'; de: Nodo }
	| { que: 'mas' | 'resta' | 'por' | 'entre' | 'elevado'; a: Nodo; b: Nodo }
	/** Por su nombre en `sympy`: `sin`, `Abs`, `factorial`… */
	| { que: 'funcion'; nombre: string; datos: Nodo[] }
	| { que: 'traspuesta'; de: Nodo };

/** Lo que impide leerlo, dicho para quien lo escribe. */
export class Ilegible extends Error {}

interface Pieza {
	clase: 'numero' | 'nombre' | 'signo' | 'indice';
	texto: string;
	/** No hay un espacio delante. */
	pegada: boolean;
}
export interface Modo {
	/** Las matrices que se pueden nombrar. Con ellas, `I` es la identidad. */
	matrices?: string[];
}

const ELEVADOS = '⁰¹²³⁴⁵⁶⁷⁸⁹';
const HUNDIDOS = '₀₁₂₃₄₅₆₇₈₉';
const HUNDIDO = new RegExp(`^(?:_\\{?(\\d+|\\p{L}+)\\}?|[${HUNDIDOS}]+)`, 'u');
const ELEVADO = new RegExp(`^(⁻?)([${ELEVADOS}]+|ⁿ|ᵀ)`, 'u');
const IGUALES: Record<string, string> = {
	'−': '-',
	'–': '-',
	'·': '*',
	'×': '*',
	º: '°',
	'⋅': '*',
	'÷': '/',
	'[': '(',
	'{': '(',
	']': ')',
	'}': ')',
	'’': "'",
	'′': "'"
};
/** Los grados se pasan a radianes, que es como los quiere Python. */
const PI: Nodo = { que: 'constante', nombre: 'pi' };
const MEDIA_VUELTA: Nodo = { que: 'numero', texto: '180' };
/** `f(x) = …` o `y = …`: lo que va delante solo le pone nombre. */
const DELANTE = /^\s*[fghyFGH]\s*(?:\(\s*\p{L}\s*\))?\s*=(?!=)/u;

/** Las palabras que hay en unas letras seguidas: `xsen` son `x` y `sen`. */
function separar(letras: string, conocidas: Set<string>) {
	const partes: string[] = [];
	let sueltas = 0;
	for (let i = 0; i < letras.length;) {
		let largo = letras.length - i;
		while (largo > 1 && !conocidas.has(letras.slice(i, i + largo))) largo--;
		const parte = letras.slice(i, i + largo);
		if (largo === 1 && !conocidas.has(parte)) sueltas++;
		partes.push(parte);
		i += largo;
	}
	// Cuatro letras seguidas que no dicen nada son una palabra mal escrita, y no un producto.
	if (sueltas > 3)
		throw new Ilegible(
			`No conozco «${letras}». Si son letras que se multiplican, sepáralas: ${[...letras].join(' ')}.`
		);
	return partes;
}

function trocear(texto: string, conocidas: Set<string>): Pieza[] {
	const piezas: Pieza[] = [];
	let i = 0;
	let pegada = false;
	const poner = (clase: Pieza['clase'], suyo: string) => {
		piezas.push({ clase, texto: suyo, pegada });
		pegada = true;
	};
	while (i < texto.length) {
		const resto = texto.slice(i);
		const espacio = /^\s+/.exec(resto)?.[0];
		if (espacio) {
			pegada = false;
			i += espacio.length;
			continue;
		}
		const miles = /^\d{1,3}(?:\.\d{3}(?!\d))+(?:,\d+)?/.exec(resto)?.[0];
		if (miles && /\..*[.,]/.test(miles))
			throw new Ilegible(`Los miles van sin puntos: ${miles.replaceAll('.', '')}.`);
		// Una coma pegada entre dos cifras es de un decimal. Con un espacio detrás, separa datos.
		const numero = /^(?:\d+(?:[.,]\d+)?|\.\d+)(?:e[+-]?\d+)?/.exec(resto)?.[0];
		if (numero) {
			poner('numero', numero);
			i += numero.length;
			continue;
		}
		const letras = /^(?:(?![ⁿᵀº])\p{L})+/u.exec(resto)?.[0];
		if (letras) {
			for (const parte of separar(letras, conocidas)) poner('nombre', parte);
			i += letras.length;
			// Lo que va hundido: x_1, x₁, x1, log_2 y, como en Python, log2(x).
			const detras = texto.slice(i);
			const ultima = piezas.at(-1)!.texto;
			const cifras =
				ultima === 'log'
					? /^(?:2|10)(?=[\s(])/
					: (PALABRAS[ultima] ?? '') in FUNCIONES
						? /^$/
						: /^\d+(?![.,]\d)/;
			const hundido = HUNDIDO.exec(detras) ?? cifras.exec(detras);
			if (hundido?.[0]) {
				const suyo = hundido[1] ?? hundido[0];
				poner(
					'indice',
					[...suyo].map((c) => (HUNDIDOS.includes(c) ? HUNDIDOS.indexOf(c) : c)).join('')
				);
				i += hundido[0].length;
			}
			continue;
		}
		const elevado = ELEVADO.exec(resto);
		if (elevado) {
			poner('signo', '^');
			if (elevado[1]) poner('signo', '-');
			const suyo = elevado[2]!;
			if (suyo === 'ⁿ' || suyo === 'ᵀ') poner('nombre', suyo === 'ⁿ' ? 'n' : 'T');
			else poner('numero', [...suyo].map((c) => ELEVADOS.indexOf(c)).join(''));
			i += elevado[0].length;
			continue;
		}
		if (resto.startsWith('**')) {
			poner('signo', '^');
			i += 2;
			continue;
		}
		const signo = IGUALES[resto[0]!] ?? resto[0]!;
		if (!"+-*/^()|!,;'√∞=°".includes(signo))
			throw new Ilegible(`No sé qué es «${[...resto][0]}» en una cuenta.`);
		poner('signo', signo);
		i++;
	}
	return piezas;
}

/** Un árbol para el texto. Lanza `Ilegible` con lo que le falta o lo que sobra. */
export function leer(texto: string, { matrices = [] }: Modo = {}): Nodo {
	const limpio = matrices.length ? texto : texto.replace(DELANTE, '');
	if (!limpio.trim()) throw new Ilegible('Falta escribir la cuenta.');
	const conMatrices = matrices.length > 0;
	const conocidas = new Set([
		...Object.keys(PALABRAS),
		...(conMatrices ? ['det', 'tr', 'I', ...matrices] : [])
	]);
	const piezas = trocear(limpio, conocidas);
	let aqui = 0;
	/** Cuántos `|` hay abiertos: con alguno, el siguiente cierra. */
	let barras = 0;

	const ver = (mas = 0) => piezas[aqui + mas];
	const es = (signo: string, mas = 0) => ver(mas)?.clase === 'signo' && ver(mas)!.texto === signo;
	const tomar = (signo: string) => es(signo) && !!++aqui;
	const nombreDe = (pieza: Pieza | undefined) =>
		pieza?.clase === 'nombre' ? (PALABRAS[pieza.texto] ?? pieza.texto) : '';
	const esFuncion = (pieza = ver()) => {
		const nombre = nombreDe(pieza);
		if (conMatrices && (nombre === 'det' || nombre === 'tr')) return true;
		if (!(nombre in FUNCIONES)) return false;
		// Γ(x) y ζ(x) son funciones. Sin paréntesis, son letras.
		return !(nombre in GRIEGAS) || (pieza === ver() && es('(', 1));
	};
	/** Si lo que viene empieza algo que se multiplica por lo anterior, sin signo. */
	const empieza = () => {
		const pieza = ver();
		if (!pieza || pieza.clase === 'indice') return false;
		if (pieza.clase !== 'signo') return true;
		return pieza.texto === '|' ? barras === 0 : '(√∞'.includes(pieza.texto);
	};

	function suma(): Nodo {
		// El menos de delante es de todo lo que va hasta el siguiente + o −: -x/2 es −(x/2).
		let a: Nodo = tomar('-') ? { que: 'menos', de: termino() } : termino();
		for (;;) {
			if (tomar('+')) a = { que: 'mas', a, b: termino() };
			else if (tomar('-')) a = { que: 'resta', a, b: termino() };
			else return a;
		}
	}
	function termino(): Nodo {
		let a = conSigno();
		for (;;) {
			if (tomar('*')) a = { que: 'por', a, b: conSigno() };
			else if (tomar('/')) a = { que: 'entre', a, b: conSigno() };
			else if (empieza()) {
				const [antes, suya] = [piezas[aqui - 1]!, ver()!];
				if (antes.clase === 'numero' && suya.clase === 'numero')
					throw new Ilegible(`Entre ${antes.texto} y ${suya.texto} falta un signo.`);
				a = { que: 'por', a, b: potencia() };
			} else return a;
		}
	}
	function conSigno(): Nodo {
		if (tomar('-')) return { que: 'menos', de: conSigno() };
		if (tomar('+')) return conSigno();
		return potencia();
	}
	function potencia(): Nodo {
		let a = pieza();
		for (;;) {
			if (tomar('!')) a = { que: 'funcion', nombre: 'factorial', datos: [a] };
			else if (tomar('°')) a = { que: 'entre', a: { que: 'por', a, b: PI }, b: MEDIA_VUELTA };
			else if (conMatrices && tomar("'")) a = { que: 'traspuesta', de: a };
			else if (!tomar('^')) return a;
			else if (conMatrices && /^t$/i.test(ver()?.texto ?? '')) {
				aqui++;
				a = { que: 'traspuesta', de: a };
			} else return trasElevar({ que: 'elevado', a, b: exponente() });
		}
	}
	/** `x^2!` es x²!, y `A^2^T`, la traspuesta de A². */
	function trasElevar(a: Nodo): Nodo {
		return conMatrices && tomar("'") ? { que: 'traspuesta', de: a } : a;
	}
	function exponente(): Nodo {
		if (tomar('-')) return { que: 'menos', de: exponente() };
		if (tomar('+')) return exponente();
		return potencia();
	}

	function pieza(): Nodo {
		const suya = ver();
		if (!suya) throw new Ilegible('La cuenta está a medias.');
		if (suya.clase === 'numero') {
			aqui++;
			return { que: 'numero', texto: suya.texto.replace(',', '.').replace(/^\./, '0.') };
		}
		if (suya.clase === 'nombre') return esFuncion() ? funcion() : nombre();
		if (tomar('∞')) return { que: 'constante', nombre: 'oo' };
		if (tomar('√')) {
			const datos = es('(') ? entreParentesis('sqrt') : [potencia()];
			return { que: 'funcion', nombre: 'sqrt', datos };
		}
		if (tomar('(')) {
			const dentro = suma();
			if (es(',') || es(';')) throw new Ilegible('Ahí hay una coma de más.');
			cerrar();
			return dentro;
		}
		if (tomar('|')) {
			barras++;
			const dentro = suma();
			barras--;
			if (!tomar('|')) throw new Ilegible('Falta cerrar |.');
			return { que: 'funcion', nombre: 'Abs', datos: [dentro] };
		}
		if (suya.texto === '=')
			throw new Ilegible('Aquí va una cuenta, sin =. Pasa todo a un lado y mira dónde vale cero.');
		throw new Ilegible(
			aqui
				? `Delante de «${suya.texto}» falta algo.`
				: `La cuenta no puede empezar por «${suya.texto}».`
		);
	}
	function cerrar() {
		if (tomar(')')) return;
		throw new Ilegible(
			ver() ? `No entiendo «${ver()!.texto}» ahí.` : 'Falta cerrar un paréntesis.'
		);
	}

	function nombre(): Nodo {
		const escrito = nombreDe(piezas[aqui++]);
		const suyo = GRIEGAS[escrito] ?? escrito;
		const indice = ver()?.clase === 'indice' ? piezas[aqui++]!.texto : '';
		if (!indice && /^[fgh]$/.test(suyo) && es('(') && ver()!.pegada)
			throw new Ilegible(
				`${suyo}(…) no se puede usar aquí: escribe su fórmula. Su valor en un punto lo da un botón.`
			);
		if (indice) return { que: 'letra', nombre: `${suyo}_${indice}` };
		if (matrices.includes(suyo) || (conMatrices && suyo === 'I'))
			return { que: 'matriz', nombre: suyo };
		if (conMatrices && /^[A-Z]$/.test(suyo) && suyo !== 'E')
			throw new Ilegible(`No hay ninguna matriz ${suyo}. Aquí están ${matrices.join(' y ')}.`);
		const constante = CONSTANTES[suyo];
		return constante ? { que: 'constante', nombre: constante } : { que: 'letra', nombre: suyo };
	}

	function funcion(): Nodo {
		const suyo = nombreDe(piezas[aqui++]);
		const escrito = piezas[aqui - 1]!.texto;
		const base = ver()?.clase === 'indice' ? piezas[aqui++]!.texto : '';
		if (base && suyo !== 'log') throw new Ilegible(`${escrito} no lleva nada hundido.`);
		const elevada = tomar('^') ? exponente() : null;
		const datos = es('(') ? entreParentesis(suyo) : [dato(escrito)];
		if (base) datos.push(leer(base));
		const [minimo, maximo] = FUNCIONES[suyo] ?? [1, 1];
		if (datos.length < minimo || datos.length > maximo)
			throw new Ilegible(
				minimo === 1
					? `${escrito} solo lleva un dato.`
					: `${escrito} lleva ${minimo} datos, separados por una coma y un espacio.`
			);
		const deMenosUno =
			elevada?.que === 'menos' && elevada.de.que === 'numero' && elevada.de.texto === '1';
		if (deMenosUno && INVERSAS[suyo]) return { que: 'funcion', nombre: INVERSAS[suyo], datos };
		const suya: Nodo = { que: 'funcion', nombre: suyo, datos };
		return elevada ? { que: 'elevado', a: suya, b: elevada } : suya;
	}
	function entreParentesis(suyo: string) {
		aqui++;
		// En max(1,5) la coma separa, aunque vaya pegada: con un solo dato no se hace nada.
		const coma =
			(FUNCIONES[suyo]?.[0] ?? 1) > 1 && es(')', 1) && /^(\d+),(\d+)$/.exec(ver()!.texto);
		if (coma) {
			aqui += 2;
			return coma.slice(1).map((texto): Nodo => ({ que: 'numero', texto }));
		}
		const datos = [suma()];
		while (tomar(',') || tomar(';')) datos.push(suma());
		cerrar();
		return datos;
	}
	/** Sin paréntesis: `sin 2x` es de 2x, y `sin x cos x`, solo de x. */
	function dato(escrito: string): Nodo {
		if (!ver()) throw new Ilegible(`Falta de qué es ${escrito}.`);
		if (tomar('-')) return { que: 'menos', de: dato(escrito) };
		if (esFuncion() || es('|')) return potencia();
		let a = potencia();
		let soloNumeros = a.que === 'numero';
		while (empieza() && !es('(') && !esFuncion() && (ver()!.pegada || soloNumeros)) {
			const b = potencia();
			soloNumeros &&= b.que === 'numero';
			a = { que: 'por', a, b };
		}
		return a;
	}

	const entera = suma();
	if (aqui < piezas.length) {
		const { texto: sobra } = piezas[aqui]!;
		throw new Ilegible(
			sobra === '='
				? 'Aquí va una cuenta, sin =. Pasa todo a un lado y mira dónde vale cero.'
				: sobra === ')'
					? 'Hay un paréntesis de más.'
					: sobra === ','
						? 'Ahí hay una coma de más. Los decimales van sin espacios: 0,5.'
						: `No entiendo «${sobra}» ahí.`
		);
	}
	return entera;
}

/** Los nodos que hay dentro de otro, y él. */
export function* todos(nodo: Nodo): Generator<Nodo> {
	yield nodo;
	if ('a' in nodo) {
		yield* todos(nodo.a);
		yield* todos(nodo.b);
	} else if ('de' in nodo) yield* todos(nodo.de);
	else if ('datos' in nodo) for (const dato of nodo.datos) yield* todos(dato);
}
/** Las letras que lleva, en orden. */
export const letras = (...nodos: Nodo[]) =>
	[
		...new Set(
			nodos.flatMap((nodo) =>
				[...todos(nodo)].flatMap((n) => (n.que === 'letra' ? [n.nombre] : []))
			)
		)
	].sort();
export const conDecimales = (...nodos: Nodo[]) =>
	nodos.some((nodo) => [...todos(nodo)].some((n) => n.que === 'numero' && n.texto.includes('.')));
