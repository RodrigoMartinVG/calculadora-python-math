/** Los tipos y datos de las fichas que comparten el servidor y el navegador. */
import type { Guion } from '#lib/python/python.svelte.ts';

/** Los tres últimos solo están en las etapas que ya se han rehecho. */
export const PASOS = [
	{ id: 'a-mano', titulo: 'A mano' },
	{ id: 'predecir', titulo: 'Predecir' },
	{ id: 'ejecutar', titulo: 'Ejecutar' },
	{ id: 'entender', titulo: 'Entender' },
	{ id: 'cambiar', titulo: 'Cambiar' },
	{ id: 'al-limite', titulo: 'Llevar al límite' },
	{ id: 'variantes', titulo: 'Variantes' },
	{ id: 'en-la-practica', titulo: 'En la práctica' },
	{ id: 'resolver', titulo: 'Resolver' }
] as const;
export type Paso = (typeof PASOS)[number]['id'];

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
	/** Cómo se llama ya arreglada. Vacío si el programa no cambia. */
	funcion: string;
	/** Su código, y cuáles de sus líneas son nuevas. */
	lineas: string[];
	nuevas: number[];
	/** Lo que se pierde a cambio. */
	cuesta: string | null;
	terminos: Termino[];
}

/** Uno de los dos métodos que se comparan. */
export interface Metodo {
	funcion: string;
	fuente: string;
	lineas: string[];
	/** Las líneas que no están en el otro. */
	distintas: number[];
	/** Qué se cuenta de él, y en qué líneas. Sin líneas, sus vueltas. */
	mide: string;
	cuenta: number[];
}

/** Otra forma de hacer lo mismo, al lado de la oficial. */
export interface Variante {
	/** En qué se diferencia: «Otra idea». */
	tipo: string;
	oficial: Metodo;
	otra: Metodo;
	/** Los nombres de las entradas, y un valor de ejemplo de cada una. */
	entradas: Algoritmo['entradas'];
	/** Los datos con los que empieza la tabla. */
	datos: string[][];
}

/** Un código para ejecutarlo tal cual o cambiarlo, y lo que da. */
export interface Muestra {
	codigo: string;
	lineas: string[];
	/** Lo que imprime y el valor de su última línea. */
	salida: string;
	graficas: { archivo: string; describe: string }[];
	/** Los archivos que necesita. */
	archivos: Record<string, string>;
}

/** Dos formas de calcular lo mismo, para medirlas con datos cada vez más grandes. */
export interface Ventaja {
	/** En HTML. Se apuesta antes de medir. */
	pregunta: string;
	explicacion: string;
	/** Las dos llamadas, tal como se escriben. La segunda es de la que se pregunta. */
	una: string;
	otra: string;
	importa: string;
	/** Las líneas que preparan los datos, a partir de `n`. */
	prepara: string;
	/** Qué es `n`: «cifras». */
	crece: string;
	con: number[];
	/** Lo más grande que se puede pedir sin que tarde demasiado. */
	hasta: number;
}

/** Qué pasa con cada límite al usar la librería. */
export const DESTINOS = ['Desaparece', 'Avisa', 'Sigue', 'Aparece'] as const;
export interface Destino {
	/** Lo que daba el algoritmo de la ficha, si es que tenía ese límite. */
	antes: { expresion: string; daba: string } | null;
	expresion: string;
	tipo: (typeof DESTINOS)[number];
	/** En HTML. */
	comentario: string;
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
	predecir: Predecir;
	fuente: string;
	lineas: string[];
}

/** Una pregunta que se contesta antes de ejecutar. */
export interface Predecir {
	tipo: 'predecir';
	pregunta: string;
	comprobar: string;
	explicacion: string;
	/** Con pista, la primera vez que se falla se puede volver a intentar. */
	pista: string | null;
	/** Una pista para cada error típico, por lo que se contestó. */
	errores: Record<string, string>;
}

export type Bloque =
	| { tipo: 'texto'; html: string }
	| Predecir
	| { tipo: 'dibujo'; nombre: string }
	| { tipo: 'ejecutar' }
	| { tipo: 'lineas' }
	/** La oficial y la variante, una al lado de la otra. */
	| { tipo: 'variante'; variante: Variante }
	/** Una pregunta sobre la variante, y después el trabajo de las dos. */
	| { tipo: 'medir'; variante: Variante; predecir: Predecir }
	| { tipo: 'python-nuevo'; terminos: Termino[] }
	| { tipo: 'muestra'; muestra: Muestra }
	| { tipo: 'ventaja'; ventaja: Ventaja }
	/** Los límites, con la librería. `importa` son las líneas que la traen. */
	| { tipo: 'destinos'; importa: string; destinos: Destino[] }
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
