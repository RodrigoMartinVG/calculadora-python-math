/** Leen los valores tal como los escribe Python. */

/** Un entero que JavaScript pueda manejar sin perder cifras. */
export function entero(texto: string | undefined) {
	const n = /^-?\d+$/.test(texto ?? '') ? Number(texto) : NaN;
	return Number.isSafeInteger(n) ? n : null;
}

/** Un número con o sin decimales. Los de Python y los de JavaScript son los mismos. */
export function decimal(texto: string | undefined) {
	const n = /^-?\d+(\.\d+)?(e[+-]?\d+)?$/.test(texto ?? '') ? Number(texto) : NaN;
	return Number.isFinite(n) ? n : null;
}

/** Un decimal para la etiqueta de un dibujo, con unas pocas cifras y escrito como en Python. */
export const corto = (n: number, cuantas = 5) => `${Number(n.toPrecision(cuantas))}`;

/**
 * Un número para leer: 2144 y 45 760. El espacio, y no un punto, porque para Python
 * 45.760 es un decimal.
 */
export const cifras = (n: number) =>
	n.toLocaleString('es', { useGrouping: 'min2' }).replaceAll('.', '\u00a0');

/** Un resultado con unas pocas cifras, para leer: 25,44 y 125 000. Lo que es casi nada, 0. */
export const decir = (n: number, cuantas = 4) =>
	(Math.abs(n) < 1e-4 ? 0 : n)
		.toLocaleString('es', { maximumSignificantDigits: cuantas, useGrouping: 'min2' })
		.replaceAll('.', '\u00a0')
		.replace('-', '−');

/** Una lista entera: '[2, 3]' pasa a ['2', '3'], y '[{1, 2}, {3}]', a ['{1, 2}', '{3}']. */
export function lista(texto: string | undefined) {
	const dentro = /^\[(.*)\]$/.exec(texto ?? '')?.[1];
	if (!dentro) return [];
	const elementos = [''];
	let hondo = 0;
	for (const trozo of dentro.match(/'(?:[^'\\]|\\.)*'|"(?:[^"\\]|\\.)*"|, |[^]/g)!) {
		if (/^[[({]$/.test(trozo)) hondo++;
		if (/^[\])}]$/.test(trozo)) hondo--;
		if (trozo === ', ' && !hondo) elementos.push('');
		else elementos[elementos.length - 1] += trozo;
	}
	return elementos;
}

/** Lo de dentro de una lista de numpy, escrito como una de Python: `array([1., 2.])` es `[1., 2.]`. */
export const comoLista = (texto: string) =>
	texto.replace(/^array\((\[[^]*?\]).*\)$/s, '$1').replace(/,\s+/g, ', ');

/** Una lista de filas: '[[1, 2], [3, 4]]' pasa a [['1', '2'], ['3', '4']]. */
export const matriz = (texto: string | undefined) =>
	/^\[\[.*\]\]$/.test(texto ?? '') ? lista(texto).map(lista) : [];

/** Un diccionario entero: '{2: 1, (3, 1): 1}' pasa a [['2', '1'], ['(3, 1)', '1']]. */
export const diccionario = (texto: string | undefined) =>
	[...(texto ?? '').matchAll(/(\([^)]*\)|[^\s{,:]+): ([^,}]+)/g)].map(
		([, clave = '', valor = '']): [string, string] => [clave, valor]
	);

/** Las barras que pone Python al escribir un texto: `\'` es una comilla, y `\n`, un salto de línea. */
const SALTOS: Record<string, string> = { n: '\n', t: '\t', r: '\r' };
const sinBarras = (texto: string) =>
	texto.replace(/\\(.)/g, (_, letra: string) => SALTOS[letra] ?? letra);

/** Cualquier lista de Python, con textos y listas dentro: "['a', None]" pasa a ['a', null]. */
export function leer(texto: string | undefined): unknown {
	const literales: Record<string, string> = { None: 'null', True: 'true', False: 'false' };
	const json = (texto ?? '').replace(
		/'((?:[^'\\]|\\.)*)'|"((?:[^"\\]|\\.)*)"|None|True|False|[()]/g,
		(todo, simple?: string, doble?: string) =>
			literales[todo] ??
			(todo === '(' ? '[' : todo === ')' ? ']' : JSON.stringify(sinBarras(simple ?? doble ?? '')))
	);
	try {
		return JSON.parse(json);
	} catch {
		return null; // una lista muy larga, que llega abreviada
	}
}

/** Un texto de Python, sin sus comillas. */
export const sinComillas = (texto: string | null | undefined) =>
	(texto ?? '').replace(/^(['"])(.*)\1$/, '$2');

/** Las listas y las matrices que no caben, abreviadas. */
export function resumir(texto: string, tope = 44) {
	if (texto.length <= tope) return texto;
	const filas = matriz(texto);
	if (filas.length) {
		const cuantas = `${filas.length} ${filas.length === 1 ? 'fila' : 'filas'}`;
		const ancho = filas[0]!.length;
		return filas.every((fila) => fila.length === ancho) ? `${cuantas} de ${ancho}` : cuantas;
	}
	const elementos = lista(texto);
	if (elementos.length < 5) return texto;
	return `[${elementos.slice(0, 3).join(', ')}, …] (${elementos.length} elementos)`;
}

/** En qué se distinguen dos resultados que, abreviados, se leen igual. */
export function diferencia(una: string, otra: string): string {
	const [unos, otros] = [una, otra].map((texto) => lista(texto.replace(/^\((.*)\)$/, '[$1]')));
	if (!unos || !otros || unos.length !== otros.length || unos.length < 2)
		return `Cambia algo: ${una} y ${otra}.`;
	if (`${unos.toSorted()}` === `${otros.toSorted()}`) return 'Lo mismo, en otro orden.';
	const i = unos.findIndex((elemento, i) => elemento !== otros[i]);
	return diferencia(unos[i]!, otros[i]!);
}

/** Desde cuántas letras un resultado ya no se lee: llena la pantalla. */
export const MUY_LARGO = 160;
/** La última frase, con el resultado abreviado si es muy largo. */
export const abreviar = (frase: string, resultado: string) =>
	frase.replace(resultado, () => resumir(resultado, MUY_LARGO));

/** Los tipos de sympy que no se llaman como lo que son. */
const TIPOS: Record<string, string> = {
	Add: 'fórmula',
	Mul: 'fórmula',
	Pow: 'fórmula',
	MutableDenseMatrix: 'Matrix',
	ImmutableDenseMatrix: 'Matrix'
};
/** El tipo de un valor y, si es una lista de números, cuánto mide: `list 2 × 2` o `list de 3`. */
export function tipoYMedida(
	suyo: string,
	forma: string | null | undefined,
	texto: string,
	es?: { clase: string | null; medidas?: [number, number]; cuantos?: number } | null
) {
	const tipo = es?.clase === 'formula' ? 'fórmula' : (TIPOS[suyo] ?? suyo);
	if (es?.medidas) return `${tipo} ${es.medidas.join(' × ')}`;
	if (es?.cuantos) return `${tipo} de ${es.cuantos}`;
	if (!texto.endsWith(']')) return tipo; // se cortó por ser muy larga
	const filas = forma === 'matriz' ? matriz(texto) : [];
	const ancho = filas[0]?.length ?? 0;
	if (ancho && filas.every((fila) => fila.length === ancho))
		return `${tipo} ${filas.length} × ${ancho}`;
	return forma === 'lista' ? `${tipo} de ${lista(texto).length}` : tipo;
}

/** Un número o una fracción de Python, `3/2`, como decimal. */
export function real(texto: string | undefined) {
	const [num, den = '1'] = (texto ?? '').split('/');
	return Number(num) / Number(den);
}

/** Una tabla, escrita como en Python. */
export const escribirTabla = (filas: (string | number)[][]) =>
	`[${filas.map((fila) => `[${fila.join(', ')}]`).join(', ')}]`;

/** La tabla con un número más grande. Después del 9 va el 0. */
export const subir = (filas: string[][], fila: number, columna: number) =>
	filas.map((suya, f) =>
		suya.map((x, c) => (f === fila && c === columna ? (Number(x) >= 9 ? 0 : Number(x) + 1) : x))
	);

/** Un entero de cualquier tamaño, para leer: los que no caben, con sus puntas y cuántas cifras tienen. */
export const enorme = (texto: string) =>
	texto.length <= 12
		? texto.replace(/\B(?=(\d{3})+$)/g, texto.length > 4 ? '\u00a0' : '')
		: `${texto.slice(0, 3)}…${texto.slice(-3)} (${texto.length} cifras)`;

/** El sitio `i` de un montículo, visto como árbol: dónde cae a lo ancho, de 0 a 1, y en qué piso. */
export function enMonton(i: number) {
	const piso = Math.floor(Math.log2(i + 1));
	return { piso, x: (i + 1 - 2 ** piso + 0.5) / 2 ** piso };
}

/** base elevado a exp, en un reloj de m horas. Con enteros de cualquier tamaño. */
export function elevar(base: bigint, exp: bigint, m: bigint) {
	let total = 1n % m;
	for (let b = base % m, e = exp; e > 0n; e /= 2n, b = (b * b) % m)
		if (e % 2n === 1n) total = (total * b) % m;
	return total;
}

const PARTE = String.raw`[+-]?(?:\d+\.?\d*|\.\d+)(?:e[+-]?\d+)?`;
const COMPLEJO = new RegExp(String.raw`^(?:(${PARTE})|(${PARTE})j|(${PARTE})((?=[+-])${PARTE})j)$`);
/** Un número complejo de Python, como `(0.4-0.5j)`, en sus dos partes. Uno real tiene la segunda a 0. */
export function complejo(texto: string | undefined): [number, number] | null {
	const partes = COMPLEJO.exec(texto?.replace(/^\((.*)\)$/, '$1') ?? '');
	return partes && [Number(partes[1] ?? partes[3] ?? 0), Number(partes[2] ?? partes[4] ?? 0)];
}
