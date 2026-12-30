/** Los tipos y datos de las fichas que comparten el servidor y el navegador. */
import type { Guion } from '#lib/python/python.svelte.ts';

export const PASOS = [
	{ id: 'a-mano', titulo: 'A mano' },
	{ id: 'predecir', titulo: 'Predecir' },
	{ id: 'ejecutar', titulo: 'Ejecutar' },
	{ id: 'entender', titulo: 'Entender' },
	{ id: 'cambiar', titulo: 'Cambiar' },
	{ id: 'al-limite', titulo: 'Llevar al límite' }
] as const;

/** Lo que hace falta para nombrar una ficha y enlazarla. */
export interface FichaBreve {
	id: string;
	titulo: string;
	funcion: string;
}

/** El problema con el que se cierra una etapa. Se resuelve en el laboratorio. */
export interface Cierre {
	etapa: number;
	titulo: string;
	/** Lo que tiene que valer la variable `respuesta`, escrito en Python. */
	respuesta: string;
	/** El código con el que se empieza, si hay datos que dar. */
	inicio: string | null;
	/** En HTML. */
	enunciado: string;
	pista: string;
	despues: string;
	solucion: string[];
}

/** Un trozo del código con nombre propio: «¿Queda algo?». */
export interface Parte {
	desde: number;
	hasta: number;
	nombre: string;
}

export interface Algoritmo {
	funcion: string;
	/** El código en Python, tal como se ejecuta. */
	fuente: string;
	/** El mismo código línea por línea, ya coloreado (HTML). */
	lineas: string[];
	/** Qué hace cada línea (HTML). Las que están en blanco no llevan. */
	explicaciones: (string | undefined)[];
	partes: Parte[];
	entradas: { nombre: string; valor: string }[];
	guion: Guion;
	/** Los métodos que se comparan, y qué se cuenta de cada uno. */
	comparar: { mide: string; nombres: string[] } | null;
	/** Las variables que salen en la tabla. Si no se dice, todas. */
	columnas: string[] | null;
}

/** Una pregunta de «Predecir», para volver a ella tiempo después. */
export interface Repasable {
	id: string;
	titulo: string;
	predecir: Extract<Bloque, { tipo: 'predecir' }>;
	fuente: string;
	lineas: string[];
}

export type Bloque =
	| { tipo: 'texto'; html: string }
	| {
			tipo: 'predecir';
			pregunta: string;
			comprobar: string;
			explicacion: string;
			/** Con pista, la primera vez que se falla se puede volver a intentar. */
			pista: string | null;
			/** Una pista para cada error típico, por lo que se contestó. */
			errores: Record<string, string>;
	  }
	| { tipo: 'dibujo'; nombre: string }
	| { tipo: 'ejecutar' }
	| { tipo: 'lineas' }
	| { tipo: 'python-nuevo'; terminos: { termino: string; significado: string }[] }
	| {
			tipo: 'cambiar';
			inicio: string;
			casos: string;
			pista: string;
			solucion: string[];
			/** Lo que se lee después de resolverlo. */
			despues: Bloque[];
	  }
	| { tipo: 'laboratorio'; codigo: string; lineas: string[] }
	| { tipo: 'limite'; casos: { expresion: string; comentario: string }[] };
