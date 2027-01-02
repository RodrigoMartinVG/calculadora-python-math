/** Los archivos de quien escribe, y lo que se baja del navegador. */
import NOMBRES from './nombres.json';
import type { Archivos, Trozo } from './almacen.svelte.ts';

/** Más grande no cabe: el navegador guarda unos 5 MB en total. */
export const MAX_ARCHIVO = 1_000_000;
/** Donde se guardan las funciones que se escriben en las fichas. */
export const MIS_FUNCIONES = 'mis_funciones.py';

export const esCodigo = (nombre: string) => nombre.endsWith('.py');
/** Cómo se llama un archivo en un `import`: sin la extensión. */
export const modulo = (nombre: string) => nombre.replace(/\.py$/, '');

/** Lo que tiene de malo un nombre de archivo, o nada si sirve. */
export function malNombre(nombre: string, archivos: Archivos): string {
	if (nombre in archivos) return `Ya hay un archivo que se llama ${nombre}.`;
	if (!/\.(py|txt|csv|json)$/.test(nombre))
		return 'El nombre tiene que acabar en .py, .txt, .csv o .json.';
	if (!esCodigo(nombre))
		return /^[\p{L}\p{N}_][\p{L}\p{N}_ .,()-]*$/u.test(nombre)
			? ''
			: 'El nombre solo puede llevar letras, números, espacios, puntos, comas, guiones y paréntesis.';
	if (!/^[\p{L}_][\p{L}\p{N}_]*$/u.test(modulo(nombre)))
		return 'Para poder importarlo, el nombre solo puede llevar letras, números y guiones bajos, y no empezar por un número.';
	if (NOMBRES.includes(modulo(nombre)))
		return `Python ya usa el nombre ${modulo(nombre)}, y tu archivo lo taparía. Ponle otro.`;
	return '';
}

/** Sin extensión se le pone la que tenía, o la del código: `areas` pasa a ser `areas.py`. */
export const completarNombre = (escrito: string, antes = '.py') => {
	const nombre = escrito.trim();
	return !nombre || nombre.includes('.') ? nombre : nombre + antes.slice(antes.lastIndexOf('.'));
};

/** Un nombre que no tenga otro archivo: `areas.py`, `areas_2.py`… */
export function nombreLibre(nombre: string, archivos: Archivos) {
	const punto = nombre.lastIndexOf('.');
	let libre = nombre;
	for (let n = 2; libre in archivos; n++)
		libre = `${nombre.slice(0, punto)}_${n}${nombre.slice(punto)}`;
	return libre;
}

/** Lee un archivo del equipo. Excel en español no siempre guarda en UTF-8. */
export async function leer(archivo: File) {
	const datos = await archivo.arrayBuffer();
	try {
		return new TextDecoder('utf-8', { fatal: true }).decode(datos);
	} catch {
		return new TextDecoder('windows-1252').decode(datos);
	}
}

/** Si un nombre aparece entero en un texto, y no como parte de otro. */
export const menciona = (texto: string, nombre: string) =>
	new RegExp(
		`(?<![\\p{L}\\p{N}_])${nombre.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}(?![\\p{L}\\p{N}_])`,
		'u'
	).test(texto);

/** Los archivos que usa un código: los que importa, los que abre y los que usan ellos a su vez. */
export function losQueUsa(codigo: string, archivos: Archivos): Archivos {
	const textos = [codigo];
	const usados: Archivos = {};
	for (const texto of textos)
		for (const [nombre, contenido] of Object.entries(archivos)) {
			if (nombre in usados || !menciona(texto, modulo(nombre))) continue;
			usados[nombre] = contenido;
			if (esCodigo(nombre)) textos.push(contenido);
		}
	return usados;
}

export function bajar(nombre: string, contenido: BlobPart, tipo = 'text/plain') {
	const url = URL.createObjectURL(new Blob([contenido], { type: tipo }));
	const enlace = document.createElement('a');
	enlace.href = url;
	enlace.download = nombre;
	enlace.click();
	URL.revokeObjectURL(url);
}

export type Algoritmo = { nombre: string; codigo: string };

/** El código de los algoritmos que usa un cuaderno, y de los que usan ellos. */
export function losAlgoritmosQueUsa(bloques: Trozo[], algoritmos: Algoritmo[]) {
	const usados = new Set<string>();
	const buscar = (codigo: string) => {
		for (const algoritmo of algoritmos) {
			if (usados.has(algoritmo.nombre) || !menciona(codigo, algoritmo.nombre)) continue;
			usados.add(algoritmo.nombre);
			buscar(algoritmo.codigo);
		}
	};
	bloques.forEach(({ codigo, nota }) => nota || buscar(codigo));
	return algoritmos.filter(({ nombre }) => usados.has(nombre)).map(({ codigo }) => codigo);
}

/**
 * El cuaderno como un archivo de Python que funciona solo: delante van los algoritmos que usa.
 * Las marcas `# %%` separan los bloques, y muchos editores los ejecutan de uno en uno.
 */
export const comoPython = (nombre: string, bloques: Trozo[], algoritmos: Algoritmo[]) =>
	unir(nombre, losAlgoritmosQueUsa(bloques, algoritmos), bloques);

/** El cuaderno que va junto a sus archivos: los algoritmos se importan, como en el laboratorio. */
export const conArchivos = (nombre: string, bloques: Trozo[]) =>
	unir(nombre, ['from algoritmos import *'], bloques);

function unir(nombre: string, antes: string[], bloques: Trozo[]) {
	const comentar = (texto: string) => texto.trimEnd().replace(/^/gm, '# ').replace(/ +$/gm, '');
	const partes = [
		...antes,
		...bloques.map(({ codigo, nota }, i) =>
			nota ? `# %% [markdown]\n${comentar(codigo)}` : `# %% Bloque ${i + 1}\n${codigo.trimEnd()}`
		)
	];
	return `# ${nombre}\n\n\n${partes.join('\n\n\n')}\n`;
}

/** El camino de vuelta: los bloques de un cuaderno que se bajó como `.py`, o nada si es otra cosa. */
export function dePython(texto: string): { nombre: string; bloques: Omit<Trozo, 'id'>[] } | null {
	const [delante = '', ...partes] = texto
		.replaceAll('\r\n', '\n')
		.split(/^(?=# %% (?:\[markdown\]|Bloque \d+)$)/m);
	const nombre = /^# (.+)\n\n\n/.exec(delante)?.[1];
	if (!nombre || !partes.length) return null;
	const bloques = partes.map((parte) => {
		const [cabeza = '', ...lineas] = parte.trimEnd().split('\n');
		if (!cabeza.endsWith('[markdown]')) return { codigo: lineas.join('\n') };
		return { codigo: lineas.map((linea) => linea.replace(/^# ?/, '')).join('\n'), nota: true };
	});
	return { nombre, bloques };
}

/** El nombre de un cuaderno como nombre de archivo: «Más primos» pasa a ser `mas_primos`. */
export const comoArchivo = (nombre: string) =>
	nombre
		.normalize('NFD')
		.replace(/\p{Diacritic}/gu, '')
		.toLowerCase()
		.replace(/[^a-z0-9]+/g, '_')
		.replace(/^_+|_+$/g, '') || 'cuaderno';
