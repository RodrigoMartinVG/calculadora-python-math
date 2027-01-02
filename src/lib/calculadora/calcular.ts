/** Hace una cuenta de principio a fin: elige el código, lo ejecuta y cuenta lo que dio. */
import * as deAzar from './azar.ts';
import * as deConjuntos from './conjuntos.ts';
import * as deListas from './datos.ts';
import { Escritor } from './escribir.ts';
import * as deEcuaciones from './ecuaciones.ts';
import * as deFormulas from './formulas.ts';
import * as deMatrices from './matrices.ts';
import * as deNumeros from './numeros.ts';
import * as deRedes from './redes.ts';
import {
	escribirCodigo,
	frase,
	sola,
	textoDe,
	type Codigo,
	type Dado,
	type Datos,
	type Fila,
	type Lectura,
	type Operacion,
	type Respuesta,
	porQueNo
} from './operacion.ts';
import {
	conDecimales,
	Ilegible,
	ladosDe,
	leer,
	leerRelaciones,
	letras,
	type Nodo
} from './papel.ts';

export const AREAS = {
	formulas: {
		texto: 'Fórmulas',
		nombres: ['f', 'g'],
		con: 'Con las dos',
		ejemplo: 'Por ejemplo, x^2 sin x',
		...deFormulas
	},
	ecuaciones: {
		texto: 'Ecuaciones',
		nombres: ['ecuacion_1', 'ecuacion_2'],
		con: 'Con las dos',
		ejemplo: 'Por ejemplo, x^2 - 5x = -6',
		...deEcuaciones
	},
	matrices: {
		texto: 'Matrices',
		nombres: ['A', 'B'],
		con: 'Con las dos',
		ejemplo: '',
		...deMatrices
	},
	numeros: {
		texto: 'Números',
		nombres: ['a', 'b'],
		con: 'Con los dos',
		ejemplo: 'Por ejemplo, 360',
		...deNumeros
	},
	datos: {
		texto: 'Datos',
		nombres: ['x', 'y'],
		con: 'Con las dos',
		ejemplo: 'Por ejemplo, 4; 8; 6',
		CON_UNA: deListas.CON_UNA,
		CON_DOS: deListas.CON_DOS
	},
	probabilidad: {
		texto: 'Probabilidad',
		nombres: ['X', 'Y'],
		con: 'Con las dos',
		ejemplo: 'Por ejemplo, Normal(0, 1)',
		CON_UNA: deAzar.CON_UNA,
		CON_DOS: deAzar.CON_DOS
	},
	conjuntos: {
		texto: 'Conjuntos',
		nombres: ['conjunto_A', 'conjunto_B'],
		con: 'Con los dos',
		ejemplo: 'Por ejemplo, {1, 2, 3}',
		CON_UNA: deConjuntos.CON_UNA,
		CON_DOS: deConjuntos.CON_DOS
	},
	redes: {
		texto: 'Redes',
		nombres: ['G', 'H'],
		con: 'Con las dos',
		ejemplo: 'Por ejemplo, a-b, b-c, c-a',
		CON_UNA: deRedes.CON_UNA,
		CON_DOS: deRedes.CON_DOS
	}
} as const;
/** Cómo se llama un dato en la pantalla: `ecuacion_1` es «Ecuación 1», y `conjunto_A`, «A». */
export const rotulo = (nombre: string) =>
	nombre.replace('ecuacion_', 'Ecuación ').replace('conjunto_', '');
export type Area = keyof typeof AREAS;
export const deArea = (area: Area): Operacion[] => [...AREAS[area].CON_UNA, ...AREAS[area].CON_DOS];

/** Lo que se le pide a Python. En la web, al del cuaderno. */
export interface Python {
	/** El valor de una expresión, como lo escribe Python. */
	mirar: (antes: string, expresion: string) => Promise<string | null>;
	ejecutar: (codigo: string) => Promise<{
		lectura?: Lectura | null;
		error?: { tipo: string; mensaje: string } | null;
		/** Python se detuvo, o no se pudo ejecutar. */
		fallo?: string;
	}>;
	/** Lo que se sabe hasta ahora, si se hace por partes. */
	avisar?: (respuesta: Respuesta) => void;
}
export interface Hecha {
	codigo: string;
	/** Lo que calcula, sin lo que prepara los datos. */
	cuenta: string;
	respuesta: Respuesta;
	/** El código da un error: no sirve para el cuaderno. */
	fallida?: boolean;
}
/** Con lo que hace falta para ponerla con otras en un solo programa. */
interface Entera extends Hecha {
	suyo: Codigo;
	lectura?: Lectura | null;
	/** Python se detuvo. */
	parada: boolean;
}

const textoDeCodigo = (operacion: Operacion, datos: Datos, hacer: (e: Escritor) => Codigo) => {
	const escritor = new Escritor();
	const codigo = hacer(escritor);
	// Lo que usan sus líneas se sabe después de escribirlas.
	const suyo = { ...codigo, de: [...(codigo.de ?? []), ...escritor.usa] };
	return {
		suyo,
		codigo: escribirCodigo(operacion.titulo(datos), datos, codigo, escritor),
		cuenta: codigo.lineas.join('\n')
	};
};

export async function calcular(operacion: Operacion, datos: Datos, python: Python): Promise<Hecha> {
	return operacion.junta ? juntar(operacion, datos, python) : hacerUna(operacion, datos, python);
}
async function hacerUna(operacion: Operacion, datos: Datos, python: Python): Promise<Entera> {
	const pregunta = operacion.pregunta?.(datos);
	let sabido: string | null = null;
	if (pregunta) {
		const { codigo } = textoDeCodigo(operacion, datos, () => ({
			de: pregunta.de,
			lineas: [pregunta.expresion]
		}));
		const corte = codigo.lastIndexOf('\n');
		sabido = await python.mirar(codigo.slice(0, corte), codigo.slice(corte + 1));
	}
	let hecha = textoDeCodigo(operacion, datos, (e) => operacion.codigo(datos, e, sabido));
	let dado = await python.ejecutar(hecha.codigo);
	const otra = dado.fallo ? null : operacion.otra?.(enDado(dado), datos, sabido);
	if (otra) {
		hecha = textoDeCodigo(operacion, datos, () => otra);
		dado = await python.ejecutar(hecha.codigo);
	}
	return {
		...hecha,
		...contar(operacion, datos, dado, sabido, otra),
		lectura: dado.lectura,
		parada: !!dado.fallo
	};
}
/** Varias cuentas seguidas, y al final un solo programa con todas las que salieron. */
async function juntar(operacion: Operacion, datos: Datos, python: Python): Promise<Hecha> {
	const filas: Fila[] = [];
	const dieron = new Map<string, Lectura | null | undefined>();
	const suyos: Codigo[] = [];
	for (const { operacion: una, que = una.texto, nombre, sobra } of operacion.junta!(datos)) {
		const alEmpezar = Object.fromEntries(
			(una.campos ?? []).map(({ id, de, segun }) => [id, segun?.(datos) ?? de])
		);
		const suyas = { ...datos, campos: leerCampos(una, alEmpezar) };
		const no = porQueNo(una, suyas);
		if (no) filas.push({ que, respuesta: frase(no) });
		else {
			const { suyo, lectura, respuesta, fallida, parada } = await hacerUna(una, suyas, python);
			if (parada) return { codigo: '', cuenta: '', respuesta: { ...respuesta, filas }, fallida };
			if (sobra?.(respuesta)) continue;
			respuesta.notas = respuesta.notas.filter((nota) => nota !== CON_FRACCIONES);
			filas.push({ que, respuesta });
			if (!fallida) {
				dieron.set(nombre, lectura);
				suyos.push({ ...suyo, lineas: conNombre(que, nombre, suyo.lineas) });
			}
		}
		python.avisar?.({ partes: [], notas: [], filas: [...filas] });
	}
	const { suyo: fin } = textoDeCodigo(operacion, datos, () => operacion.remate!(dieron, datos));
	suyos.push(fin);
	suyos[0]!.lineas.unshift(''); // una línea en blanco detrás de los datos
	const de = (que: 'de' | 'trae' | 'letras') => [
		...new Set(suyos.flatMap((uno) => uno[que] ?? []))
	];
	const { codigo, cuenta } = textoDeCodigo(operacion, datos, () => ({
		de: de('de'),
		trae: unir(de('trae')),
		letras: de('letras'),
		enteros: suyos.some(({ enteros }) => enteros),
		lineas: sinRepetir(suyos.flatMap(({ lineas }) => lineas))
	}));
	const { error, fallo } = await python.ejecutar(codigo);
	const notas = hayDecimales(datos) ? [CON_FRACCIONES] : [];
	return { codigo, cuenta, respuesta: { partes: [], notas, filas }, fallida: !!(error || fallo) };
}
/** Las líneas de una cuenta, con lo que da guardado en una variable. */
function conNombre(que: string, nombre: string, lineas: string[]) {
	const ultima = lineas.at(-1)!;
	// «a, b = a, b + 1» es «b = b + 1».
	const [primera, ...demas] = nombre.split(', ');
	const yaEsta = demas.length > 0 && ultima.startsWith(`${primera}, `);
	return [
		`# ${que}`,
		...lineas.slice(0, -1),
		...(ultima === nombre
			? []
			: yaEsta
				? [`${demas.join(', ')} = ${ultima.slice(primera!.length + 2)}`]
				: [`${nombre} = ${ultima}`]),
		''
	];
}
/** Lo que ya se calculó antes, y no ha cambiado, no se calcula otra vez. */
function sinRepetir(lineas: string[]) {
	const puestas = new Map<string, string>();
	return lineas.filter((linea) => {
		const nombre = /^(\w+) = /.exec(linea)?.[1];
		if (!nombre) return true;
		const repetida = puestas.get(nombre) === linea;
		puestas.set(nombre, linea);
		return !repetida;
	});
}
/** Dos `from numpy import …` pasan a uno. */
function unir(trae: string[]) {
	const sueltos = new Map<string, Set<string>>();
	const otros: string[] = [];
	for (const una of trae) {
		const [, modulo, nombres] = /^(from \S+) import ([\w, ]+)$/.exec(una) ?? [];
		if (!modulo) otros.push(una);
		else sueltos.set(modulo, new Set([...(sueltos.get(modulo) ?? []), ...nombres!.split(', ')]));
	}
	return [
		...otros,
		...[...sueltos].map(([modulo, suyos]) => `${modulo} import ${[...suyos].sort().join(', ')}`)
	].sort();
}
const enDado = ({ lectura, error }: Awaited<ReturnType<Python['ejecutar']>>): Dado => ({
	texto: lectura ? textoDe(lectura) : '',
	lectura,
	error
});

function contar(
	operacion: Operacion,
	datos: Datos,
	{ lectura, error, fallo }: Awaited<ReturnType<Python['ejecutar']>>,
	sabido: string | null,
	otra?: Codigo | null
): Pick<Hecha, 'respuesta' | 'fallida'> {
	if (fallo) return { respuesta: frase(fallo), fallida: true };
	if (error) {
		const dicho = operacion.falla?.(error, datos);
		const original = [error.tipo, error.mensaje].filter(Boolean).join(': ');
		const cifras = /Exceeds the limit \((\d+) digits\)/.exec(error.mensaje)?.[1];
		if (!dicho && cifras)
			return {
				respuesta: frase(
					`Sale algo de más de ${cifras} cifras: Python no escribe números tan largos.`
				),
				fallida: true
			};
		return {
			respuesta: dicho ? frase(dicho) : frase('Python no ha podido.', `Python dice: ${original}`),
			fallida: true
		};
	}
	if (!lectura) return { respuesta: { partes: [], notas: [] } };
	const leer = otra?.leer ?? operacion.leer;
	const respuesta = leer?.(lectura, datos, sabido) ?? sola(lectura);
	if (otra?.nota) respuesta.notas.unshift(otra.nota);
	if (hayDecimales(datos)) respuesta.notas.push(CON_FRACCIONES);
	return { respuesta };
}
const CON_FRACCIONES = 'Los decimales que escribiste han entrado como fracciones, sin redondear.';
const hayDecimales = ({ matrices, formulas, ecuaciones, campos }: Datos) =>
	// Con los demás datos, los decimales van como decimales.
	matrices.length + formulas.length + ecuaciones.length > 0 &&
	conDecimales(
		...matrices.flatMap(({ filas }) => filas.flat()),
		...formulas.map(({ nodo }) => nodo),
		...ecuaciones.flatMap(({ relaciones }) => ladosDe(relaciones)),
		...Object.values(campos)
	);

/* ---------- De lo escrito en la pantalla a los datos ---------- */

/** Lee una matriz. Una casilla vacía es un 0. */
export function leerMatriz(nombre: string, filas: string[][]) {
	if (filas.every((fila) => fila.every((casilla) => !casilla.trim())))
		throw new Ilegible(`Escribe algo en ${nombre}.`);
	return {
		nombre,
		filas: filas.map((fila, i) =>
			fila.map((casilla, j): Nodo => {
				if (!casilla.trim()) return { que: 'numero', texto: '0' };
				try {
					return leer(casilla);
				} catch (error) {
					throw new Ilegible(
						`${nombre}, fila ${i + 1}, columna ${j + 1}. ${(error as Error).message}`
					);
				}
			})
		)
	};
}
/** Los datos de un área, a partir de lo escrito. Lanza `Ilegible` si no se entiende. */
export function leerDatos(
	area: Area,
	escrito: Record<string, string | string[][]>,
	x: string
): Datos {
	const datos: Datos = {
		matrices: [],
		formulas: [],
		ecuaciones: [],
		listas: [],
		azares: [],
		conjuntos: [],
		redes: [],
		campos: {},
		x
	};
	const varios = Object.keys(escrito).length > 1;
	for (const [nombre, suyo] of Object.entries(escrito)) {
		if (typeof suyo !== 'string') datos.matrices.push(leerMatriz(nombre, suyo));
		else if (area === 'ecuaciones')
			datos.ecuaciones.push({ nombre, relaciones: leerRelaciones(suyo) });
		else if (area === 'datos') datos.listas.push(deListas.leerLista(nombre, suyo));
		else if (area === 'probabilidad') datos.azares.push(deAzar.leerAzar(nombre, suyo, varios));
		else if (area === 'conjuntos') datos.conjuntos.push(deConjuntos.leerCosa(rotulo(nombre), suyo));
		else if (area === 'redes') datos.redes.push(deRedes.leerRed(nombre, suyo));
		else {
			const nodo = leer(suyo);
			const no = area === 'numeros' ? deNumeros.sinLetras(letras(nodo)) : '';
			if (no) throw new Ilegible(no);
			datos.formulas.push({ nombre, nodo });
		}
	}
	if (varios) datos.conjuntos = deConjuntos.emparejar(datos.conjuntos);
	return datos;
}
/** La letra de la que se deriva, o las que se buscan: las elegidas, si valen, o las más corrientes. */
export function letraPara(
	area: Area,
	escrito: Record<string, string | string[][]>,
	elegidas?: string
) {
	if (area !== 'formulas' && area !== 'ecuaciones') return 'x';
	const datos = leerDatos(area, escrito, '');
	if (area === 'ecuaciones')
		return deEcuaciones.loQueSeBusca(datos.ecuaciones, elegidas?.split(' ')).join(' ') || 'x';
	const suyas = letras(...datos.formulas.map(({ nodo }) => nodo));
	if (elegidas && suyas.includes(elegidas)) return elegidas;
	return suyas.includes('x') ? 'x' : (suyas[0] ?? 'x');
}
/** Lee lo escrito en las casillas de un botón. */
export function leerCampos(operacion: Operacion, escrito: Record<string, string>) {
	return Object.fromEntries(
		(operacion.campos ?? []).map(({ id, entero, palabra }) => {
			if (palabra) return [id, { que: 'letra', nombre: (escrito[id] ?? '').trim() }];
			const nodo = leer(escrito[id] ?? '');
			if (entero) {
				const numero = enteroDe(nodo);
				const [minimo, maximo] = entero;
				if (numero === null || numero < minimo || numero > maximo)
					throw new Ilegible(`Aquí va un entero entre ${minimo} y ${maximo}.`.replace('-', '−'));
			}
			return [id, nodo];
		})
	);
}
function enteroDe(nodo: Nodo): number | null {
	if (nodo.que === 'menos') {
		const suyo = enteroDe(nodo.de);
		return suyo === null ? null : -suyo;
	}
	return nodo.que === 'numero' && /^\d+$/.test(nodo.texto) ? Number(nodo.texto) : null;
}
