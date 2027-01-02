/** Los tipos y datos de las fichas que comparten el servidor y el navegador. */
import type { Guion } from '#lib/python/python.svelte.ts';

/** Los tienen todas las fichas, en este orden. */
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
/** Los que solo hay que leer. En los otros dos se escribe código. */
export const DE_LEER = PASOS.map(({ id }) => id).filter(
	(id) => id !== 'cambiar' && id !== 'resolver'
);

/** Lo que hace falta para nombrar una ficha y enlazarla. */
export interface FichaBreve {
	id: string;
	etapa: number;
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
	/** Uno más corto, con dos huecos, para hacer antes. */
	escalon: Problema;
	pista: string;
	despues: string;
	solucion: string[];
}
/** Lo que hace falta para nombrarlo. */
export type CierreBreve = Pick<Cierre, 'etapa' | 'titulo'>;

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
	/** La solución, sin colorear: dice si un caso propio es lo que pide el enunciado. */
	oficial: string;
	/** Datos para el primer caso propio. Quien empieza solo tiene que pensar qué debería salir. */
	tuyo: string | null;
	despues: string;
}

/** Una función con un fallo, y hay que dar con unos datos que lo saquen. */
export interface Rompible {
	funcion: string;
	titulo: string;
	/** En HTML. */
	enunciado: string;
	/** Llamadas en las que acierta. */
	casos: string;
	/** Entre qué datos se elige, para quien empieza. Si no hay, se escriben. */
	candidatos: string[];
	/** Con qué datos trabaja, en Python, y cómo se dice. */
	vale: string;
	aviso: string;
	/** Unos datos que la rompen. */
	rompe: string;
	pistas: string[];
	fuente: string;
	lineas: string[];
	/** La función con la que se compara. */
	oficial: string;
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
	/** Cómo se llama, con un hueco para cada dato: `mcd({0}, {1})`. */
	llamada: string;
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

/** Una expresión con sus datos: en `mcd({0}, {1})`, cada uno en su sitio. Igual que `motor.py`. */
export const llenar = (llamada: string, datos: string[]) =>
	llamada.replace(/\{(\d+)\}/g, (_, cual) => datos[Number(cual)] ?? '');

/** Las clases empiezan con mayúscula. Sus casos son expresiones enteras: `a + b`. */
export const esClase = (nombre: string) => /^\p{Lu}/u.test(nombre);

/**
 * La función que pide un reto: de las que escribe su solución, la que usa el primer caso.
 *
 * No siempre es lo primero que se lee en él: `round(rumor(1000, 1, 1), 1)`.
 */
export function laQueSePide(casos: string, solucion: string) {
	const [primero = ''] = casos.split(' = ');
	const suyas = [...solucion.matchAll(/^(?:def|class) (\w+)/gm)].map(([, nombre]) => nombre!);
	return suyas.find((nombre) => new RegExp(`\\b${nombre}\\b`).test(primero)) ?? '';
}

export interface Algoritmo {
	/** El nombre de la función, o de la clase. */
	funcion: string;
	/** Lo que se ejecuta, con un hueco para cada dato: `mcd({0}, {1})`. */
	llamada: string;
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

/** La pregunta con la que se repasa una ficha, tiempo después. */
export interface Repasable {
	id: string;
	titulo: string;
	/** Sus textos llevan huecos, como `{a}`, donde van los datos. */
	predecir: Predecir;
	/** Los nombres de los huecos, y varios juegos de datos para no preguntar siempre lo mismo. */
	huecos: string[];
	datos: string[][];
	fuente: string;
	lineas: string[];
}

/** La pregunta con uno de sus juegos de datos. Una tabla de muchas filas va aparte, por filas. */
export function conDatos({ predecir, huecos, datos }: Repasable, cual: number): Predecir {
	const juego = datos[cual % datos.length]!;
	const dato = (hueco: string) => juego[huecos.indexOf(hueco)] ?? '';
	const poner = (texto: string) =>
		texto
			.replace(/<code>\{(\w+)\}<\/code>/g, (codigo, hueco) =>
				dato(hueco).split('], [').length > 3
					? `<code class="filas">${dato(hueco).replaceAll('], [', '],\n [')}</code>`
					: codigo
			)
			.replace(/\{(\w+)\}/g, (_, hueco) => dato(hueco));
	return {
		...predecir,
		pregunta: poner(predecir.pregunta),
		comprobar: poner(predecir.comprobar),
		pista: predecir.pista && poner(predecir.pista),
		explicacion: poner(predecir.explicacion)
	};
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
	/** Lo que sale en «Ahora tú», plegado. */
	| { tipo: 'respuesta'; html: string }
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
			funcion: string;
			inicio: string;
			casos: string;
			pista: string;
			solucion: string[];
			oficial: string;
			tuyo: string | null;
			/** Lo que se lee después de resolverlo. */
			despues: Bloque[];
	  }
	| { tipo: 'laboratorio'; codigo: string; lineas: string[] }
	| {
			tipo: 'limite';
			casos: {
				expresion: string;
				comentario: string;
				/** El código de la función que nombra: la oficial, o una de las que la acompañan. */
				fuente: string;
				arreglo: Arreglo | null;
			}[];
	  }
	| { tipo: 'problemas'; problemas: Problema[]; romper: Rompible | null };
