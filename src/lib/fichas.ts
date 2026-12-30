/** Los tipos y datos de las fichas que comparten el servidor y el navegador. */
import type { Guion } from '#lib/python/python.svelte.ts';

/** El último solo está en las fichas que ya traen problemas. */
export const PASOS = [
	{ id: 'a-mano', titulo: 'A mano' },
	{ id: 'predecir', titulo: 'Predecir' },
	{ id: 'ejecutar', titulo: 'Ejecutar' },
	{ id: 'entender', titulo: 'Entender' },
	{ id: 'cambiar', titulo: 'Cambiar' },
	{ id: 'al-limite', titulo: 'Llevar al límite' },
	{ id: 'resolver', titulo: 'Resolver' }
] as const;

/** Lo que hace falta para nombrar una ficha y enlazarla. */
export interface FichaBreve {
	id: string;
	titulo: string;
	funcion: string;
	/** Cuántos problemas trae. */
	problemas: number;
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

/** Un problema para escribir una función nueva con lo aprendido. Los textos, en HTML. */
export interface Problema {
	funcion: string;
	titulo: string;
	/** Qué se hace con la idea de la ficha: usarla, darle la vuelta o combinarla. */
	clase: string | null;
	enunciado: string;
	inicio: string;
	casos: string;
	pistas: string[];
	solucion: string[];
	despues: string;
}

/** Problemas de toda la etapa, sin decir de qué ficha sale cada uno. */
export interface Mezclados {
	id: string;
	etapa: number;
	titulo: string;
	/** En HTML. */
	presentacion: string;
	problemas: Problema[];
}

/** Cómo se resuelve un caso límite. Los textos, en HTML. */
export interface Arreglo {
	pista: string;
	idea: string;
	/** Lo que se ejecuta para ver que ya funciona. */
	pruebas: string[];
	fuente: string;
	/** El código arreglado y cuáles de sus líneas son nuevas. Vacío si el programa no cambia. */
	lineas: string[];
	nuevas: number[];
	/** Lo que se pierde a cambio. */
	cuesta: string | null;
	terminos: Termino[];
}

/** Algo de Python que se explica por primera vez, en HTML. */
export interface Termino {
	termino: string;
	significado: string;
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
	/** El mismo algoritmo, escrito como lo suelen escribir otras personas. */
	| { tipo: 'otra'; lineas: string[] }
	| { tipo: 'python-nuevo'; terminos: Termino[] }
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
	| {
			tipo: 'limite';
			casos: { expresion: string; comentario: string; arreglo: Arreglo | null }[];
	  }
	| { tipo: 'problemas'; problemas: Problema[] };
