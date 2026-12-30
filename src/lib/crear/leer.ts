/**
 * Lee un código y encuentra lo que se puede volver a abrir en un creador: matrices, listas y
 * funciones. Solo mira lo escrito. No guarda nada aparte, y lo que no reconoce no lo toca.
 */
import { parser } from '@lezer/python';

type SyntaxNode = ReturnType<typeof parser.parse>['topNode'];

/** Una lista que se cuenta: `[n**2 for n in range(1, 11) if n % 2 == 0]`. */
export interface Cuenta {
	formula: string;
	letra: string;
	desde: string;
	hasta: string;
	paso: string;
	/** La condición, o nada. */
	si: string;
}
export interface Trozo {
	/** Vacía en el último: es lo que vale en los demás casos. */
	si: string;
	valor: string;
}
export type Leido =
	| { que: 'matriz'; numpy: boolean; casillas: string[][] }
	| { que: 'matriz'; numpy: boolean; formula: string; filas: string; columnas: string }
	| { que: 'lista'; valores: string[] }
	| ({ que: 'lista' } & Cuenta)
	| { que: 'funcion'; letra: string; ajustes: Record<string, string>; trozos: Trozo[] };
export type Hallado = Leido & {
	nombre: string;
	/** Dónde empieza y dónde acaba en el código. */
	principio: number;
	fin: number;
};

/** Los hijos de un nodo, sin comas ni corchetes. */
function hijos(nodo: SyntaxNode) {
	const suyos: SyntaxNode[] = [];
	for (let hijo = nodo.firstChild; hijo; hijo = hijo.nextSibling)
		if (/^[A-Z]/.test(hijo.name) && hijo.name !== 'Comment') suyos.push(hijo);
	return suyos;
}

/** Algo está a medio escribir. */
function conErrores(nodo: SyntaxNode) {
	let hay = false;
	nodo.cursor().iterate(({ type }) => {
		if (type.isError) hay = true;
	});
	return hay;
}
/** Los formularios solo escriben números enteros en los tamaños y en los límites. */
const ENTERO = /^-?\d+$/;
const MUCHAS = 30;

/** Los nombres que usa una expresión, o null si no está bien escrita. */
export function nombresDe(expresion: string): string[] | null {
	if (!expresion.trim() || expresion.includes('\n')) return null;
	const nombres = new Set<string>();
	let bien = true;
	// Entre paréntesis solo cabe una expresión: así `x = 1` no pasa por buena.
	const texto = `(${expresion})`;
	const arbol = parser.parse(texto);
	const suya = arbol.topNode.firstChild?.firstChild;
	if (suya?.name !== 'ParenthesizedExpression' || suya.to !== texto.length) return null;
	arbol.iterate({
		enter: ({ type, from, to }) => {
			if (type.isError) bien = false;
			if (type.name === 'VariableName') nombres.add(texto.slice(from, to));
		}
	});
	return bien ? [...nombres] : null;
}

export function hallar(codigo: string): Hallado[] {
	const texto = ({ from, to }: SyntaxNode) => codigo.slice(from, to);
	const hallados: Hallado[] = [];
	/** Los `a = 2` que hay justo encima de lo que se está mirando. */
	let encima: { nombre: string; valor: string; principio: number }[] = [];

	for (const nodo of hijos(parser.parse(codigo).topNode)) {
		if (conErrores(nodo)) {
			encima = [];
			continue;
		}
		if (nodo.name === 'AssignStatement') {
			const [quien, igual, valor, ...mas] = hijos(nodo);
			if (quien?.name !== 'VariableName' || igual?.name !== 'AssignOp' || !valor || mas.length) {
				encima = [];
				continue;
			}
			const nombre = texto(quien);
			const leido = leerMatriz(valor, texto) ?? leerLista(valor, texto);
			if (leido) hallados.push({ ...leido, nombre, principio: nodo.from, fin: valor.to });
			if (/^-?\d+(\.\d+)?$/.test(texto(valor)))
				encima.push({ nombre, valor: texto(valor), principio: nodo.from });
			else encima = [];
			continue;
		}
		if (nodo.name === 'FunctionDefinition') {
			const leida = leerFuncion(nodo, texto);
			if (leida) {
				const usados = new Set(
					leida.trozos.flatMap(({ si, valor }) => [si, valor].flatMap((e) => nombresDe(e) ?? []))
				);
				// Son de la función si están pegados a ella y los usa todos.
				let suyos = encima;
				while (suyos.length && !suyos.every(({ nombre }) => usados.has(nombre)))
					suyos = suyos.slice(1);
				hallados.push({
					...leida,
					ajustes: Object.fromEntries(suyos.map(({ nombre, valor }) => [nombre, valor])),
					principio: suyos[0]?.principio ?? nodo.from,
					fin: nodo.from + texto(nodo).trimEnd().length
				});
			}
		}
		encima = [];
	}
	return hallados;
}

/** Dentro de estos, los datos de una llamada son nombres que solo existen ahí. */
const APARTE = /^(Lambda|.*Comprehension)Expression$/;

/** Una llamada a una de esas funciones, tal como está escrita: `mediana([3, 1, 2])`. */
function llamadaEn(nodo: SyntaxNode, codigo: string, funciones: string[]) {
	let hallada: { nombre: string; codigo: string } | null = null;
	nodo.cursor().iterate(({ name, node }) => {
		if (hallada || APARTE.test(name)) return false;
		const quien = name === 'CallExpression' ? node.firstChild : null;
		const nombre = quien?.name === 'VariableName' ? codigo.slice(quien.from, quien.to) : '';
		if (funciones.includes(nombre)) hallada = { nombre, codigo: codigo.slice(node.from, node.to) };
	});
	return hallada as { nombre: string; codigo: string } | null;
}

/** Lo que prepara los datos de una llamada: lo que hay encima, sin las funciones. */
const deAntes = (nodos: SyntaxNode[], codigo: string) =>
	nodos
		.filter(({ name }) => !/^(Function|Class|Decorated)/.test(name))
		.map(({ from, to }) => codigo.slice(from, to).trimEnd())
		.join('\n');

/** La última llamada que no está dentro de un bucle ni de otra función. */
export function ultimaLlamada(codigo: string, funciones: string[]) {
	const nodos = hijos(parser.parse(codigo).topNode);
	for (const [i, nodo] of [...nodos.entries()].toReversed()) {
		if (!/^(Expression|Assign)Statement$/.test(nodo.name) || conErrores(nodo)) continue;
		const llamada = llamadaEn(nodo, codigo, funciones);
		if (llamada) return { ...llamada, antes: deAntes(nodos.slice(0, i), codigo) };
	}
	return null;
}

/**
 * Lo que merece verse paso a paso de un bloque: entero, si tiene un bucle o una condición, o la
 * función a la que llama al final. Las que define él mismo también cuentan.
 */
export function queSeguir(codigo: string, funciones: string[]) {
	const nodos = hijos(parser.parse(codigo).topNode);
	if (nodos.some(conErrores)) return null;
	if (nodos.some(({ name }) => /^(For|While|If)Statement$/.test(name)))
		return { nombre: null, codigo, antes: '' };
	const ultimo = nodos.at(-1);
	if (!ultimo || !/^(Expression|Assign)Statement$/.test(ultimo.name)) return null;
	const suyas = [...codigo.matchAll(/^def (\w+)/gm)].map(([, nombre]) => nombre!);
	const llamada = llamadaEn(ultimo, codigo, [...funciones, ...suyas]);
	return llamada && { ...llamada, antes: deAntes(nodos.slice(0, -1), codigo) };
}

type Texto = (nodo: SyntaxNode) => string;

/** `np.array(…)` es la misma matriz, guardada de otra forma. */
function sinNumpy(nodo: SyntaxNode, texto: Texto): [SyntaxNode, boolean] {
	if (nodo.name !== 'CallExpression') return [nodo, false];
	const [llamada, datos] = hijos(nodo);
	const dentro = datos ? hijos(datos) : [];
	return llamada && /^(np|numpy)\.array$/.test(texto(llamada)) && dentro.length === 1
		? [dentro[0]!, true]
		: [nodo, false];
}

function leerMatriz(nodo: SyntaxNode, texto: Texto): Leido | null {
	const [valor, numpy] = sinNumpy(nodo, texto);
	if (valor.name === 'ArrayExpression') {
		const filas = hijos(valor);
		if (!filas.length || filas.some(({ name }) => name !== 'ArrayExpression')) return null;
		const casillas = filas.map((fila) => hijos(fila));
		const ancho = casillas[0]!.length;
		const bien =
			ancho > 0 &&
			Math.max(ancho, filas.length) <= MUCHAS &&
			casillas.every((fila) => fila.length === ancho) &&
			!casillas.flat().some(({ name }) => /^(Array|Dictionary|Set|Tuple)/.test(name));
		return bien
			? { que: 'matriz', numpy, casillas: casillas.map((fila) => fila.map(texto)) }
			: null;
	}
	// [[formula for j in range(columnas)] for i in range(filas)]
	const fuera = leerCuenta(valor, texto);
	const [fila] = fuera ? hijos(valor) : [];
	const dentro = fila && leerCuenta(fila, texto);
	if (!fuera || !dentro || fuera.letra !== 'i' || dentro.letra !== 'j') return null;
	const deCero = [fuera, dentro].every((c) => c.desde === '0' && c.paso === '1' && !c.si);
	return deCero
		? {
				que: 'matriz',
				numpy,
				formula: dentro.formula,
				filas: fuera.hasta,
				columnas: dentro.hasta
			}
		: null;
}

function leerLista(nodo: SyntaxNode, texto: Texto): Leido | null {
	if (nodo.name === 'ArrayExpression') {
		const valores = hijos(nodo);
		return valores.some(({ name }) => /^(Array|Dictionary|Set|Tuple)/.test(name))
			? null
			: { que: 'lista', valores: valores.map(texto) };
	}
	if (nodo.name === 'CallExpression') {
		const [llamada, datos] = hijos(nodo);
		const [rango] = datos ? hijos(datos) : [];
		if (!llamada || texto(llamada) !== 'list' || !rango) return null;
		const limites = leerRango(rango, texto);
		return limites && { que: 'lista', formula: 'n', letra: 'n', si: '', ...limites };
	}
	const cuenta = leerCuenta(nodo, texto);
	return cuenta && !cuenta.formula.startsWith('[') ? { que: 'lista', ...cuenta } : null;
}

function leerRango(nodo: SyntaxNode, texto: Texto) {
	const [llamada, datos] = nodo.name === 'CallExpression' ? hijos(nodo) : [];
	if (!llamada || !datos || texto(llamada) !== 'range') return null;
	const limites = hijos(datos).map(texto);
	if (limites.length === 1) limites.unshift('0');
	const [desde, hasta, paso = '1'] = limites;
	return desde && hasta && limites.length < 4 && [desde, hasta, paso].every((n) => ENTERO.test(n))
		? { desde, hasta, paso }
		: null;
}

/** Una lista por comprensión con un solo `for` sobre un `range`. */
function leerCuenta(nodo: SyntaxNode, texto: Texto): Cuenta | null {
	if (nodo.name !== 'ArrayComprehensionExpression') return null;
	const palabras: string[] = [];
	for (let hijo = nodo.firstChild; hijo; hijo = hijo.nextSibling)
		if (/^(for|in|if|async)$/.test(hijo.name)) palabras.push(hijo.name);
	const [formula, letra, rango, si] = hijos(nodo);
	if (!/^for in( if)?$/.test(palabras.join(' ')) || !formula || !letra || !rango) return null;
	const limites = letra.name === 'VariableName' && leerRango(rango, texto);
	return limites
		? { formula: texto(formula), letra: texto(letra), si: si ? texto(si) : '', ...limites }
		: null;
}

/** Una función de una variable que solo da un valor, o uno distinto según el caso. */
function leerFuncion(nodo: SyntaxNode, texto: Texto) {
	const [nombre, parametros, cuerpo, ...mas] = hijos(nodo);
	if (!nombre || parametros?.name !== 'ParamList' || cuerpo?.name !== 'Body' || mas.length)
		return null;
	const letra = /^\((\p{L}[\p{L}\d_]*)\)$/u.exec(texto(parametros))?.[1];
	const trozos = letra && valorDe(cuerpo, texto);
	return trozos ? { que: 'funcion' as const, nombre: texto(nombre), letra, trozos } : null;
}

function valorDe(cuerpo: SyntaxNode, texto: Texto): Trozo[] | null {
	const [primero, segundo, ...mas] = hijos(cuerpo);
	if (!primero || mas.length) return null;
	const devuelve = (nodo: SyntaxNode | undefined) => {
		const [valor, ...otros] = nodo?.name === 'ReturnStatement' ? hijos(nodo) : [];
		return valor && !otros.length ? texto(valor) : null;
	};
	if (!segundo) {
		const valor = devuelve(primero);
		if (valor !== null) return [{ si: '', valor }];
	}
	if (primero.name !== 'IfStatement') return null;
	// if condición: cuerpo, elif condición: cuerpo, else: cuerpo
	const trozos: Trozo[] = [];
	let si = '';
	for (const parte of hijos(primero)) {
		if (parte.name !== 'Body') {
			si = texto(parte);
			continue;
		}
		const suyos = hijos(parte);
		const valor = suyos.length === 1 ? devuelve(suyos[0]) : null;
		if (valor === null) return null;
		trozos.push({ si, valor });
		si = '';
	}
	// Lo que queda después del `if` es como un `else`.
	if (segundo) {
		const valor = devuelve(segundo);
		if (valor === null || trozos.at(-1)?.si === '') return null;
		trozos.push({ si: '', valor });
	}
	return trozos.at(-1)?.si === '' ? trozos : null;
}
