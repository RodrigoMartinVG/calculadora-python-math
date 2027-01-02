/**
 * Lee una cuenta escrita como en papel, `2x^2 sin x`, y la da como un árbol. De él salen su
 * fórmula, para ver qué se ha entendido, y su Python, que es lo que se guarda.
 */
import {
	ARCO,
	comoSiempre,
	CON_PARENTESIS,
	CONSTANTES,
	DE_ENTEROS,
	EN_OTRO_SITIO,
	FUNCIONES,
	GRIEGAS,
	INVERSAS,
	PALABRAS
} from './palabras.ts';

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
	| { que: 'traspuesta'; de: Nodo }
	/** `x^2 si x < 0; x + 1 si no`. Sin condiciones, es lo que vale en los demás casos. */
	| { que: 'trozos'; casos: { vale: Nodo; si: Relacion[] }[] }
	/** `y''`, o `y'(0)` si se dice dónde. En una ecuación diferencial. */
	| { que: 'derivada'; nombre: string; veces: number; respecto: string; en?: Nodo }
	/** `y(0)`. */
	| { que: 'valor'; nombre: string; respecto: string; en: Nodo };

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
	/** La función que se busca en una ecuación diferencial, y la letra de la que depende. */
	funcion?: { nombre: string; respecto: string };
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
	':': '/',
	'[': '(',
	'{': '(',
	']': ')',
	'}': ')',
	'’': "'",
	'′': "'"
};
/** Una fracción en un solo signo: `½` y, con un entero delante, `2½`. */
const FRACCIONES: Record<string, string> = {
	'½': '1/2',
	'⅓': '1/3',
	'⅔': '2/3',
	'¼': '1/4',
	'¾': '3/4',
	'⅕': '1/5',
	'⅛': '1/8'
};
const limpiar = (texto: string) =>
	texto
		.replace(ARCO, 'arc')
		.replace(/(\d*)([½⅓⅔¼¾⅕⅛])/g, (_, entero: string, suya: string) =>
			entero ? `(${entero} + ${FRACCIONES[suya]})` : `(${FRACCIONES[suya]})`
		)
		.replace(/⌊([^⌊⌋]*)⌋/g, 'floor($1)')
		.replace(/⌈([^⌈⌉]*)⌉/g, 'ceil($1)');
/** Los grados se pasan a radianes, que es como los quiere Python. */
const PI: Nodo = { que: 'constante', nombre: 'pi' };
const MEDIA_VUELTA: Nodo = { que: 'numero', texto: '180' };
const CIEN: Nodo = { que: 'numero', texto: '100' };
/** `f(x) = …` o `y = …`: lo que va delante solo le pone nombre. */
const DELANTE = /^\s*[fghyFGH]\s*(?:\(\s*\p{L}\s*\))?\s*=(?!=)/u;

/** Las palabras que hay en unas letras seguidas: `xsen` son `x` y `sen`. */
function separar(letras: string, conocidas: Set<string>, conParentesis: boolean) {
	const partes: string[] = [];
	let sueltas = 0;
	const esPalabra = (parte: string, alFinal: boolean) =>
		parte in EN_OTRO_SITIO ||
		(conocidas.has(parte) && (!CON_PARENTESIS.test(parte) || (alFinal && conParentesis)));
	for (let i = 0; i < letras.length;) {
		let largo = letras.length - i;
		while (largo > 1 && !esPalabra(letras.slice(i, i + largo), i + largo === letras.length))
			largo--;
		const parte = letras.slice(i, i + largo);
		if (!conocidas.has(parte) && EN_OTRO_SITIO[parte]) throw new Ilegible(EN_OTRO_SITIO[parte]);
		if (largo === 1 && !conocidas.has(parte)) sueltas++;
		partes.push(parte);
		i += largo;
	}
	// Cuatro letras seguidas que no dicen nada son una palabra mal escrita, y no un producto.
	if (sueltas > 3)
		throw new Ilegible(
			`No conozco «${letras}».` +
				(sueltas > 6
					? ''
					: ` Si son letras que se multiplican, sepáralas: ${[...letras].join(' ')}.`)
		);
	return partes;
}

/** Dónde se cierran los datos de una función de varios, si en ella la coma pegada los separa. */
function hastaDonde(texto: string, i: number, nombre: string) {
	const suya = PALABRAS[nombre] ?? nombre;
	if (texto[i] !== '(' || (FUNCIONES[suya]?.[0] ?? 1) < 2) return 0;
	let abiertos = 0;
	let fin = i;
	do {
		if (texto[fin] === '(') abiertos++;
		if (texto[fin] === ')') abiertos--;
	} while (++fin < texto.length && abiertos);
	// En max(1,5; 2) o max(1,5, 2) ya hay otra cosa que los separa.
	return DE_ENTEROS.test(suya) || !/;|,\s/.test(texto.slice(i, fin)) ? fin : 0;
}

function trocear(texto: string, conocidas: Set<string>): Pieza[] {
	const piezas: Pieza[] = [];
	let i = 0;
	/** Hasta dónde una coma entre dos cifras separa datos: en `max(1,5)`, y no en `sin(1,5)`. */
	let separa = 0;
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
		// Como en Python: 0b1011 está en base 2, y 0xff, en base 16.
		const deOtraBase = /^0(?:b[01]+|x[\da-f]+)(?![\p{L}\d])/iu.exec(resto)?.[0];
		if (deOtraBase) {
			poner('numero', `${BigInt(deOtraBase.toLowerCase())}`);
			i += deOtraBase.length;
			continue;
		}
		if (/^d\/d\p{L}/u.test(resto))
			throw new Ilegible(
				'Una derivada se pide con su botón, en Fórmulas: aquí va solo la función.'
			);
		// Una coma pegada entre dos cifras es de un decimal. Con un espacio detrás, separa datos.
		const numero = (
			i < separa
				? /^(?:\d+(?:\.\d+)?|\.\d+)(?:[eE][+-]?\d+)?/
				: /^(?:\d+(?:[.,]\d+)?|\.\d+)(?:[eE][+-]?\d+)?/
		).exec(resto)?.[0];
		// 10C3, las combinaciones.
		const [junto, n, k] = /^(\d+|n)C(\d+|[kr])(?![\p{L}\d.,])/u.exec(resto) ?? [];
		if (junto) {
			poner('nombre', 'binomial');
			for (const [clase, suyo] of [
				['signo', '('],
				[/\d/.test(n!) ? 'numero' : 'nombre', n!],
				['signo', ';'],
				[/\d/.test(k!) ? 'numero' : 'nombre', k!],
				['signo', ')']
			] as const)
				poner(clase, suyo);
			i += junto.length;
			continue;
		}
		if (numero) {
			poner('numero', numero.toLowerCase());
			i += numero.length;
			continue;
		}
		const escritas = /^(?:(?![ⁿᵀº])\p{L})+/u.exec(resto)?.[0];
		if (escritas) {
			const antes = piezas.at(-1);
			const detrasDe = texto.slice(i + escritas.length);
			const corriente = comoSiempre(escritas);
			const letras =
				conocidas.has(escritas) || (CON_PARENTESIS.test(corriente) && !detrasDe.startsWith('('))
					? escritas
					: corriente;
			if (letras === 'de' && antes?.texto === '%') poner('signo', '*');
			else if (letras === 'de' && !pegada && /^\s/.test(detrasDe))
				throw new Ilegible(
					'No sé qué hacer con ese «de». Con un tanto por ciento, sí: 20% de 150.'
				);
			// C(5,2), las combinaciones, y V(5,2), las variaciones. C(x + 1) sigue siendo C por x + 1.
			else if (/^[CV]$/.test(letras) && /^\([^()]*[,;][^()]*\)/.test(detrasDe))
				poner('nombre', letras === 'C' ? 'binomial' : 'ff');
			else
				for (const parte of separar(letras, conocidas, detrasDe.startsWith('(')))
					poner('nombre', parte);
			i += letras.length;
			separa = Math.max(separa, hastaDonde(texto, i, piezas.at(-1)!.texto));
			// Lo que va hundido: x_1, x₁, x1, log_2 y, como en Python, log2(x).
			const detras = texto.slice(i);
			const ultima = piezas.at(-1)!.texto;
			const cifras =
				ultima === 'log'
					? /^(?:[2-9]|[1-9]\d)(?=[\s(])/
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
		if ('<>≤≥≠'.includes(signo))
			throw new Ilegible('Una desigualdad va en Ecuaciones. Aquí va una cuenta.');
		if (!"+-*/^()|!,;'√∞=°%".includes(signo))
			throw new Ilegible(`No sé qué es «${[...resto][0]}» en una cuenta.`);
		poner('signo', signo);
		i++;
	}
	return piezas;
}

const CON_PRIMAS =
	"Con y' va una ecuación diferencial, y se resuelve en Ecuaciones: y' = 2y. Una derivada se pide con su botón.";
const SIN_IGUAL = 'Aquí va una cuenta, sin =. Las ecuaciones tienen su sitio: Ecuaciones.';

/** Un árbol para el texto. Lanza `Ilegible` con lo que le falta o lo que sobra. */
export function leer(texto: string, { matrices = [], funcion: buscada }: Modo = {}): Nodo {
	const limpio = limpiar(matrices.length ? texto : texto.replace(DELANTE, ''));
	if (!limpio.trim()) throw new Ilegible('Falta escribir la cuenta.');
	if (!matrices.length && esATrozos(limpio)) return leerTrozos(limpio);
	const conMatrices = matrices.length > 0;
	const conocidas = new Set([
		...Object.keys(PALABRAS),
		...(conMatrices ? ['det', 'tr', 'traza', 'rango', 'I', ...matrices] : [])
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
		if (conMatrices && /^(det|tr|traza|rango)$/.test(nombre)) return true;
		if (!(nombre in FUNCIONES)) return false;
		// Γ(x) y ζ(x) son funciones. Sin paréntesis, son letras.
		return !(nombre in GRIEGAS) || (pieza === ver() && es('(', 1));
	};
	/** `17 mod 5`, y no `mod(17, 5)`. */
	const esMod = () => ver()?.texto === 'mod' && aqui > 0;
	/** Los tantos por ciento de los que aún no se sabe de qué son. */
	const tantos = new Set<Nodo>();
	/** Si lo que viene empieza algo que se multiplica por lo anterior, sin signo. */
	const empieza = () => {
		const pieza = ver();
		if (!pieza || pieza.clase === 'indice' || esMod()) return false;
		if (pieza.clase !== 'signo') return true;
		return pieza.texto === '|' ? barras === 0 : '(√∞'.includes(pieza.texto);
	};

	function suma(): Nodo {
		// El menos de delante es de todo lo que va hasta el siguiente + o −: -x/2 es −(x/2).
		let a: Nodo = tomar('-') ? { que: 'menos', de: termino() } : termino();
		for (;;) {
			if (tomar('+')) a = { que: 'mas', a, b: sumando() };
			else if (tomar('-')) a = { que: 'resta', a, b: sumando() };
			else if (esMod()) {
				aqui++;
				a = { que: 'funcion', nombre: 'Mod', datos: [a, termino()] };
			} else return a;
		}
	}
	function sumando() {
		const suyo = termino();
		if (!tantos.has(suyo)) return suyo;
		throw new Ilegible('¿De qué es el tanto por ciento? Escribe 150 + 20% de 150.');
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
			else if (tomar('%')) {
				a = { que: 'entre', a, b: CIEN };
				tantos.add(a);
				if (empieza())
					throw new Ilegible(
						'% es un tanto por ciento: 20% de 150. El resto de dividir se escribe 17 mod 5.'
					);
			} else if (conMatrices && tomar("'")) a = { que: 'traspuesta', de: a };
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
			const datos = es('(') ? entreParentesis() : [es('-') ? conSigno() : potencia()];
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
			// |A|, de una matriz, es su determinante.
			if (dentro.que === 'matriz') return { que: 'funcion', nombre: 'det', datos: [dentro] };
			return { que: 'funcion', nombre: 'Abs', datos: [dentro] };
		}
		if (suya.texto === '=') throw new Ilegible(SIN_IGUAL);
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
		if (buscada && !indice && suyo === buscada.nombre) {
			let veces = 0;
			while (tomar("'")) veces++;
			const abre = aqui;
			const punto = es('(') && ver()!.pegada ? entreParentesis()[0]! : null;
			// y(x) es la propia y.
			const en = punto?.que === 'letra' && punto.nombre === buscada.respecto ? null : punto;
			// En y(1 - y) no hay ningún punto: es un producto.
			if (en && letras(en).some((una) => una === buscada.nombre || una === buscada.respecto)) {
				aqui = abre;
				if (!veces) return { que: 'letra', nombre: suyo };
				return { que: 'derivada', ...buscada, veces };
			}
			if (veces) return { que: 'derivada', ...buscada, veces, ...(en ? { en } : {}) };
			return en ? { que: 'valor', ...buscada, en } : { que: 'letra', nombre: suyo };
		}
		if (!indice && /^[fgh]$/.test(suyo) && es('(') && ver()!.pegada)
			throw new Ilegible(
				`${suyo}(…) no se puede usar aquí: escribe su fórmula. Su valor en un punto lo da un botón.`
			);
		if (indice) return { que: 'letra', nombre: `${suyo}_${indice}` };
		if (matrices.includes(suyo) || (conMatrices && suyo === 'I'))
			return { que: 'matriz', nombre: suyo };
		if (conMatrices && /^[A-Z]$/.test(suyo))
			throw new Ilegible(`No hay ninguna matriz ${suyo}. Aquí están ${matrices.join(' y ')}.`);
		const constante = CONSTANTES[suyo];
		return constante ? { que: 'constante', nombre: constante } : { que: 'letra', nombre: suyo };
	}

	function funcion(): Nodo {
		const suyo = nombreDe(piezas[aqui++]).replace('traza', 'tr');
		const escrito = piezas[aqui - 1]!.texto;
		const base = ver()?.clase === 'indice' ? piezas[aqui++]!.texto : '';
		if (base && suyo !== 'log') throw new Ilegible(`${escrito} no lleva nada hundido.`);
		const elevada = tomar('^') ? exponente() : null;
		const datos = es('(') ? entreParentesis() : [dato(escrito)];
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
	function entreParentesis() {
		aqui++;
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
		if (sobra === "'") throw new Ilegible(CON_PRIMAS);
		throw new Ilegible(
			sobra === '='
				? SIN_IGUAL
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
	else if ('casos' in nodo)
		for (const { vale, si } of nodo.casos)
			for (const uno of [vale, ...ladosDe(si)]) yield* todos(uno);
	else if ('en' in nodo && nodo.en) yield* todos(nodo.en);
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

/* ---------- Ecuaciones y desigualdades ---------- */

export type Comparacion = '=' | '<' | '>' | '<=' | '>=' | '!=';
export interface Relacion {
	signo: Comparacion;
	a: Nodo;
	b: Nodo;
	/** De una ecuación diferencial: dice de dónde sale, y no qué se resuelve. */
	condicion?: boolean;
}
const COMPARAN = /<=|>=|=<|=>|==|!=|[=<>≤≥≠]/;
const COMO: Record<string, Comparacion> = {
	'==': '=',
	'=<': '<=',
	'=>': '>=',
	'≤': '<=',
	'≥': '>=',
	'≠': '!='
};
/** Lo que va entre unos separadores, si no están dentro de un paréntesis. */
export function partir(texto: string, separa: RegExp) {
	const trozos = [''];
	const signos: string[] = [];
	let abiertos = 0;
	const aqui = new RegExp(separa, 'y');
	for (let i = 0; i < texto.length;) {
		aqui.lastIndex = i;
		const signo = abiertos ? null : aqui.exec(texto);
		if (signo) {
			signos.push(signo[0]);
			trozos.push('');
			i += signo[0].length;
			continue;
		}
		const suyo = texto[i++]!;
		if ('([{'.includes(suyo)) abiertos++;
		if (')]}'.includes(suyo)) abiertos = Math.max(0, abiertos - 1);
		trozos.push(trozos.pop()! + suyo);
	}
	return { trozos, signos };
}
/** `2x + y = 3; x - y = 1` o `1 < x < 3`: lo que se tiene que cumplir a la vez. */
export function leerRelaciones(texto: string): Relacion[] {
	if (!texto.trim()) throw new Ilegible('Falta escribir la ecuación.');
	const diferencial = comoDiferencial(texto);
	if (diferencial) return deDiferencial(diferencial);
	return comparaciones(texto);
}
function comparaciones(texto: string, funcion?: Modo['funcion'], conDistinto = false): Relacion[] {
	if (/[=<>≤≥≠][^=<>≤≥≠]*[\p{L}\d)]\s+[ou]\s+[^=<>≤≥≠]*[=<>≤≥≠]/u.test(texto))
		throw new Ilegible(
			'Con «o» son dos cuentas: resuelve cada una por su lado. Con un punto y coma se tendrían que cumplir las dos a la vez.'
		);
	if (/=[^=;,\n]*[\p{L}\d)]\s+\p{L}\s*=/u.test(texto))
		throw new Ilegible('Entre dos ecuaciones va un punto y coma: x = 1; y = 2.');
	// Una coma pegada entre dos cifras es de un decimal: x = 1,5.
	const { trozos } = partir(texto, /;|\n|,(?!\d)|(?<!\d),/);
	return trozos
		.filter((trozo) => trozo.trim())
		.flatMap((trozo) => {
			const { trozos: lados, signos } = partir(trozo, COMPARAN);
			if (!signos.length)
				throw new Ilegible(`En «${trozo.trim()}» falta el signo: =, < o >. ¿A qué es igual?`);
			if (!conDistinto && signos.some((signo) => /[≠!]/.test(signo)))
				throw new Ilegible('Lo que es distinto no se resuelve: mira dónde es igual.');
			const leidos = lados.map((lado, i) => {
				if (lado.trim()) return leer(lado, { funcion });
				throw new Ilegible(
					i ? `Detrás de «${signos[i - 1]}» falta algo.` : `Delante de «${signos[0]}» falta algo.`
				);
			});
			return signos.map((signo, i) => ({
				signo: COMO[signo] ?? (signo as Comparacion),
				a: leidos[i]!,
				b: leidos[i + 1]!
			}));
		});
}
export const ladosDe = (relaciones: Relacion[]) => relaciones.flatMap(({ a, b }) => [a, b]);

/* ---------- A trozos: `x^2 si x < 0; x + 1 si no` ---------- */

const SI = /\s(?:si|cuando|if)\s+/iu;
const SI_NO = /\s+(?:si\s+no|en\s+otro\s+caso|en\s+los\s+dem[aá]s(?:\s+casos)?|else)$/iu;
export const esATrozos = (texto: string) => SI.test(texto) || SI_NO.test(texto.trim());

function leerTrozos(texto: string): Nodo {
	const limpio = texto.trim().replace(/^\{\s*/, '');
	const { trozos } = partir(limpio, /;|\n|,\s+/);
	const suyos = trozos.map((trozo) => trozo.trim()).filter(Boolean);
	const casos = suyos.map((trozo, i) => {
		const [vale, condicion] = SI_NO.test(trozo) ? [trozo.replace(SI_NO, '')] : trozo.split(SI, 2);
		if (!condicion && i < suyos.length - 1)
			throw new Ilegible(
				`En «${trozo}» falta cuándo vale eso. Se escribe así: x^2 si x < 0; x + 1 si no.`
			);
		return { vale: leer(vale!), si: condicion ? leerCondicion(condicion) : [] };
	});
	return { que: 'trozos', casos };
}
/** `x < 0`, `0 < x < 1` o `x > 0 y x < 1`. */
function leerCondicion(texto: string): Relacion[] {
	if (!COMPARAN.test(texto))
		throw new Ilegible(`Detrás de «si» va una condición, como x < 0, y no «${texto.trim()}».`);
	if (/\s[ou]\s/.test(texto))
		throw new Ilegible('Con «o» no se entiende: escribe un trozo para cada condición.');
	const partes = texto.split(/\s+y\s+|\s*&\s*/u);
	const suyas = partes.every((parte) => COMPARAN.test(parte)) ? partes : [texto];
	return suyas.flatMap((parte) => comparaciones(parte, undefined, true));
}

/* ---------- Ecuaciones diferenciales: `y'' + y = 0; y(0) = 1` ---------- */

/** La función que se busca en unas relaciones, y de qué letra depende. */
export function laFuncion(relaciones: Relacion[]) {
	for (const nodo of ladosDe(relaciones).flatMap((lado) => [...todos(lado)]))
		if (nodo.que === 'derivada') return { nombre: nodo.nombre, respecto: nodo.respecto };
	return null;
}
interface Diferencial {
	texto: string;
	funcion: { nombre: string; respecto: string };
}
/** Si lleva derivadas, con todas escritas igual: `dy/dx` es `y'`. */
function comoDiferencial(escrito: string): Diferencial | null {
	let respecto = '';
	const texto = escrito
		.replace(/[’′]/g, "'")
		.replace(/''|[″”]/g, "''")
		.replace(
			/d(?:\^?([2²]))?\s*(\p{L})\s*\/\s*d\s*(\p{L})(?:\^?[2²])?/gu,
			(_, dos: string | undefined, y: string, x: string) => {
				respecto = x;
				return dos ? `${y}''` : `${y}'`;
			}
		);
	const buscadas = [...new Set([...texto.matchAll(/(\p{L})\s*'/gu)].map(([, letra]) => letra!))];
	if (!buscadas.length) return null;
	if (buscadas.length > 1)
		throw new Ilegible(
			`Hay derivadas de ${buscadas.join(' y de ')}. Aquí se busca una sola función.`
		);
	const nombre = buscadas[0]!;
	// y'(x): lo que va dentro dice de qué depende. Si no, lo más corriente.
	respecto ||= new RegExp(`${nombre}'*\\(\\s*(\\p{L})\\s*\\)`, 'u').exec(texto)?.[1] ?? '';
	const sueltas: string[] = texto.match(/(?<!\p{L})\p{L}(?!\p{L})/gu) ?? [];
	respecto ||=
		['x', 't'].find((letra) => letra !== nombre && sueltas.includes(letra)) ??
		(nombre === 'x' ? 't' : 'x');
	return { texto, funcion: { nombre, respecto } };
}
function deDiferencial({ texto, funcion }: Diferencial): Relacion[] {
	const relaciones = comparaciones(texto.replace(/(\p{L})\s+'/gu, "$1'"), funcion);
	if (relaciones.some(({ signo }) => signo !== '='))
		throw new Ilegible('Con derivadas se resuelven ecuaciones, y no desigualdades.');
	const conPunto = (lado: Nodo) =>
		[...todos(lado)].some((nodo) => 'en' in nodo && nodo.en !== undefined);
	const suyas = relaciones.map((una) => {
		if (!conPunto(una.a) && !conPunto(una.b)) return una;
		const sola = una.a.que === 'valor' || una.a.que === 'derivada';
		const sabida = !letras(una.b).some((una) => una === funcion.nombre || una === funcion.respecto);
		if (!sola || !sabida || conPunto(una.b))
			throw new Ilegible(`Una condición va así: ${funcion.nombre}(0) = 1.`);
		return { ...una, condicion: true };
	});
	const ecuaciones = suyas.filter(({ condicion }) => !condicion);
	if (ecuaciones.length !== 1 || !laFuncion(ecuaciones))
		throw new Ilegible(
			`Se resuelve una ecuación con derivadas, y detrás van sus condiciones: ${funcion.nombre}'' + ${funcion.nombre} = 0; ${funcion.nombre}(0) = 1.`
		);
	return suyas;
}
