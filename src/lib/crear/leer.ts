/**
 * Lee un código y encuentra lo que se puede volver a abrir en un creador: matrices, listas,
 * funciones, tablas… Solo mira lo escrito. No guarda nada aparte, y lo que no reconoce no lo toca.
 */
import { conErrores, hijos, raizDe, type Nodo, type Texto } from './arbol.ts';
import { leerSistema, type Sistema } from './ecuaciones.ts';
import { leerAzar, leerRed, leerTabla, type Azar, type Red, type Tabla } from './leerDatos.ts';
import { leerNumero } from './racional.ts';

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
	| { que: 'funcion'; letra: string; ajustes: Record<string, string>; trozos: Trozo[] }
	| { que: 'polinomio'; coeficientes: string[] }
	| ({ que: 'sistema'; nombreResultados: string } & Sistema)
	| Tabla
	| Red
	| Azar;
export type Hallado = Leido & {
	nombre: string;
	/** Dónde empieza y dónde acaba en el código. */
	principio: number;
	fin: number;
};

/** Los formularios solo escriben números enteros en los tamaños y en los límites. */
const ENTERO = /^-?\d+$/;
const MUCHAS = 30;

/** Los nombres que se escriben en un código, sin los que solo existen dentro de una cuenta. */
export function usados(codigo: string) {
	const nombres = new Set<string>();
	raizDe(codigo)
		.cursor()
		.iterate(({ name, from, to }) => {
			if (name === 'VariableName') nombres.add(codigo.slice(from, to));
		});
	for (const [, letras] of codigo.matchAll(/\bfor ([\p{L}\d_, ]+) in\b/gu))
		for (const letra of letras!.split(/, */)) nombres.delete(letra);
	return nombres;
}

/** Los nombres que deja definidos un código al ejecutarlo. Dentro de una función no cuentan. */
export function queDefine(codigo: string) {
	const nombres = new Set<string>();
	const apuntar = (nodo: Nodo) =>
		nodo.cursor().iterate(({ name, from, to }) => {
			if (name === 'VariableName') nombres.add(codigo.slice(from, to));
			return !/^(Member|Call)Expression$/.test(name); // `a[0] = 1` no define `a`
		});
	raizDe(codigo)
		.cursor()
		.iterate(({ name, node }) => {
			if (/^(Function|Class)Definition$/.test(name)) {
				const suyo = node.getChild('VariableName');
				if (suyo) apuntar(suyo);
				return false;
			}
			if (name !== 'AssignStatement') return;
			const ultimo = node.getChildren('AssignOp').at(-1);
			for (const hijo of hijos(node)) if (ultimo && hijo.to <= ultimo.from) apuntar(hijo);
		});
	return nombres;
}

/** Si encima de donde se define pone que es un polinomio. */
export const esPolinomio = (codigo: string, nombre: string) =>
	new RegExp(`^# Polinomio:.*\\n${nombre} =`, 'mu').test(codigo);

const NOMBRE = /^[\p{L}_][\p{L}\p{Nd}_]*$/u;
/** Los nombres que usa una expresión, o null si no está bien escrita. */
export function nombresDe(expresion: string): string[] | null {
	if (!expresion.trim() || expresion.includes('\n')) return null;
	const nombres = new Set<string>();
	let bien = true;
	// Entre paréntesis solo cabe una expresión: así `x = 1` no pasa por buena.
	const texto = `(${expresion})`;
	const arbol = raizDe(texto);
	const suya = arbol.firstChild?.firstChild;
	if (suya?.name !== 'ParenthesizedExpression' || suya.to !== texto.length) return null;
	arbol.cursor().iterate(({ type, from, to }) => {
		if (type.isError) bien = false;
		if (type.name === 'VariableName') nombres.add(texto.slice(from, to));
	});
	// El editor deja pasar x² como un nombre, y Python no.
	return bien && [...nombres].every((uno) => NOMBRE.test(uno)) ? [...nombres] : null;
}

/** Las líneas de comentario que están pegadas encima de un lugar, sin la almohadilla. */
function comentario(codigo: string, lugar: number) {
	const suyo = /(?:^[ \t]*#.*\n)+$/m.exec(codigo.slice(0, lugar));
	return {
		principio: suyo ? suyo.index : lugar,
		lineas: suyo
			? suyo[0]
					.trimEnd()
					.split('\n')
					.map((linea) => linea.replace(/^\s*#\s*/, ''))
			: []
	};
}
/** La línea `random.seed(1)` que está justo encima. */
function semillaDe(codigo: string, lugar: number) {
	const [escrita, semilla] =
		/(?:^|(?<=\n))random\.seed\((\d+)\)\n$/.exec(codigo.slice(0, lugar)) ?? [];
	return { principio: lugar - (escrita?.length ?? 0), semilla: semilla ?? '' };
}

export function hallar(codigo: string): Hallado[] {
	const texto = ({ from, to }: Nodo) => codigo.slice(from, to);
	const hallados: Hallado[] = [];
	/** Los `a = 2` que hay justo encima de lo que se está mirando. */
	let encima: { nombre: string; valor: string; principio: number }[] = [];

	for (const nodo of hijos(raizDe(codigo))) {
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
			const { principio, semilla } = semillaDe(codigo, nodo.from);
			const azar = leerAzar(valor, texto, semilla);
			const leido =
				azar ??
				leerTabla(valor, texto) ??
				leerRed(valor, texto) ??
				leerMatriz(valor, texto) ??
				leerLista(valor, texto);
			const suyo = { nombre, principio: azar ? principio : nodo.from, fin: valor.to };
			const anterior = hallados.at(-1);
			const sistema = leido && juntar(codigo, anterior, { ...leido, ...suyo });
			if (sistema) hallados.splice(-1, 1, sistema);
			else if (leido) hallados.push(comoPolinomio(codigo, { ...leido, ...suyo }));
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

/** Una lista con `# Polinomio: …` encima. Si la fórmula ya no es esa, valen los números. */
function comoPolinomio(codigo: string, lista: Hallado): Hallado {
	const { principio, lineas } = comentario(codigo, lista.principio);
	const { nombre, fin } = lista;
	return lista.que === 'lista' && 'valores' in lista && /^Polinomio:/.test(lineas.at(-1) ?? '')
		? {
				que: 'polinomio',
				coeficientes: lista.valores,
				nombre,
				principio: codigo.lastIndexOf('#', lista.principio - 1 - lineas.at(-1)!.length),
				fin
			}
		: lista;
}

/**
 * Una matriz y, en la línea siguiente, una lista: es un sistema si encima están sus ecuaciones.
 * De ellas salen los nombres de las incógnitas. Los números, de la matriz y de la lista.
 */
function juntar(codigo: string, matriz: Hallado | undefined, lista: Hallado): Hallado | null {
	if (matriz?.que !== 'matriz' || !('casillas' in matriz) || matriz.numpy) return null;
	if (lista.que !== 'lista' || !('valores' in lista)) return null;
	if (codigo.slice(matriz.fin, lista.principio) !== '\n') return null;
	const { principio, lineas } = comentario(codigo, matriz.principio);
	const leido = leerSistema(lineas.join('\n'));
	const { casillas } = matriz;
	const cuadra =
		'incognitas' in leido &&
		leido.incognitas.length === casillas[0]!.length &&
		casillas.length === lista.valores.length &&
		[...casillas.flat(), ...lista.valores].every((valor) => leerNumero(valor));
	return cuadra
		? {
				que: 'sistema',
				incognitas: leido.incognitas,
				filas: casillas,
				resultados: lista.valores,
				nombre: matriz.nombre,
				nombreResultados: lista.nombre,
				principio,
				fin: lista.fin
			}
		: null;
}

/** Dentro de estos, los datos de una llamada son nombres que solo existen ahí. */
const APARTE = /^(Lambda|.*Comprehension)Expression$/;

/** Una llamada a una de esas funciones, tal como está escrita: `mediana([3, 1, 2])`. */
function llamadaEn(nodo: Nodo, codigo: string, funciones: string[]) {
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
const deAntes = (nodos: Nodo[], codigo: string) =>
	nodos
		.filter(({ name }) => !/^(Function|Class|Decorated)/.test(name))
		.map(({ from, to }) => codigo.slice(from, to).trimEnd())
		.join('\n');

/** La última llamada que no está dentro de un bucle ni de otra función, y dónde está. */
export function ultimaLlamada(codigo: string, funciones: string[]) {
	const nodos = hijos(raizDe(codigo));
	for (const [i, nodo] of [...nodos.entries()].toReversed()) {
		if (!/^(Expression|Assign)Statement$/.test(nodo.name) || conErrores(nodo)) continue;
		const llamada = llamadaEn(nodo, codigo, funciones);
		if (llamada) return { ...llamada, antes: deAntes(nodos.slice(0, i), codigo), desde: nodo.from };
	}
	return null;
}

/** Las funciones que define un código, con los datos que pide cada una: `a, b=2`. */
export function definidas(codigo: string) {
	return hijos(raizDe(codigo)).flatMap((nodo) => {
		const suya = nodo.name === 'DecoratedStatement' ? nodo.getChild('FunctionDefinition') : nodo;
		const [nombre, datos] = [suya?.getChild('VariableName'), suya?.getChild('ParamList')];
		if (suya?.name !== 'FunctionDefinition' || suya.getChild('async') || !nombre || !datos)
			return [];
		const pide = codigo.slice(datos.from + 1, datos.to - 1);
		return [{ nombre: codigo.slice(nombre.from, nombre.to), pide }];
	});
}

/** Un código que solo define funciones: al ejecutarlo todavía no pasa nada que ver. */
export const soloDefine = (codigo: string) =>
	definidas(codigo).length > 0 &&
	hijos(raizDe(codigo)).every(({ name }) => /^(Function|Class|Decorated|Import)/.test(name));

/** `np.array(…)` es la misma matriz, guardada de otra forma. */
function sinNumpy(nodo: Nodo, texto: Texto): [Nodo, boolean] {
	if (nodo.name !== 'CallExpression') return [nodo, false];
	const [llamada, datos] = hijos(nodo);
	const dentro = datos ? hijos(datos) : [];
	return llamada && /^(np|numpy)\.array$/.test(texto(llamada)) && dentro.length === 1
		? [dentro[0]!, true]
		: [nodo, false];
}

function leerMatriz(nodo: Nodo, texto: Texto): Leido | null {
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

function leerLista(nodo: Nodo, texto: Texto): Leido | null {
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

function leerRango(nodo: Nodo, texto: Texto) {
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
function leerCuenta(nodo: Nodo, texto: Texto): Cuenta | null {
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
function leerFuncion(nodo: Nodo, texto: Texto) {
	const [nombre, parametros, cuerpo, ...mas] = hijos(nodo);
	if (!nombre || parametros?.name !== 'ParamList' || cuerpo?.name !== 'Body' || mas.length)
		return null;
	const letra = /^\((\p{L}[\p{L}\d_]*)\)$/u.exec(texto(parametros))?.[1];
	const trozos = letra && valorDe(cuerpo, texto);
	return trozos ? { que: 'funcion' as const, nombre: texto(nombre), letra, trozos } : null;
}

function valorDe(cuerpo: Nodo, texto: Texto): Trozo[] | null {
	const [primero, segundo, ...mas] = hijos(cuerpo);
	if (!primero || mas.length) return null;
	const devuelve = (nodo: Nodo | undefined) => {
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
