/** El Python de las fichas. Sigue encendido al pasar de una página a otra. */
import type { Archivos } from '#lib/almacen.svelte.ts';
import { Conexion } from './conexion.svelte.ts';

export interface ErrorPython {
	tipo: string;
	mensaje: string;
	linea: number | null;
}
export interface Resumen {
	/** null si hubo un error o se detuvo. */
	resultado: string | null;
	error: ErrorPython | null;
	detenido: boolean;
	limite: number;
}
export interface Paso {
	linea: number;
	variables: Record<string, string>;
	/** Qué está por hacer la línea, si la ficha lo cuenta. */
	frase?: string | null;
	pregunta?: Pregunta | null;
	/** El trabajo que lleva hecho cada método que se compara. */
	comparar: (number | null)[];
	devuelve?: string;
	/** De qué llamada es, cuando la función se llama a sí misma. */
	llamada?: number;
	/** Lo que ha entregado hasta ahora una función con `yield`. */
	entregado?: string[];
	/** La función de encima en la que se está, si no es la de la ficha. */
	dentro?: string;
	/** Los objetos creados hasta ahora, y a cuáles apuntan las variables. Cada uno es su número. */
	objetos?: {
		todos: { clase: string; datos: Record<string, string | number> }[];
		variables: Record<string, number>;
	};
	/** Cuál de las curvas es la de ahora. */
	curva?: number;
}
/** Los valores de una función entre dos extremos, a distancias iguales. Donde no existe, null. */
export interface Curva {
	desde: number;
	hasta: number;
	valores: (number | null)[];
	/** Los puntos detrás de los que da un salto, y no hay línea que dibujar. */
	huecos: number[];
}
/** Una de las veces que se llamó a una función que se llama a sí misma. */
export interface Llamada {
	/** La que la hizo. */
	madre: number | null;
	nivel: number;
	datos: Record<string, string>;
	/** Paso en el que empieza, y primer paso en el que ya ha terminado. */
	entra: number;
	sale: number | null;
	devuelve: string | null;
}
export interface Pregunta {
	frase: string;
	respuesta: string;
	/** Lo que se contesta a cada respuesta posible. */
	contesta: Record<string, string>;
}
/** Lo que una ficha añade a la ejecución de su algoritmo. Lo lee motor.py. */
export interface Guion {
	/** Expresión que no cambia de una vuelta a otra. */
	invariante: string | null;
	/** Expresión que interesa ver en cada vuelta. */
	observar: string | null;
	frases: string;
	pregunta: string | null;
	comparar: string | null;
	/** La función que se dibuja y entre qué extremos: «f, a, b». */
	curva: string | null;
	/** Otra curva que no cambia: «f, min(visto['x']), max(visto['x'])». Se calcula al terminar. */
	entera: string | null;
	/** Lo que el dibujo necesita y el programa no calcula. */
	ademas: string | null;
}
export interface Vuelta {
	/** null en la fila final, al salir del bucle. */
	numero: number | null;
	/** Paso en el que empieza y paso en el que acaba. */
	paso: number;
	cierre: number | null;
	valores: Record<string, string>;
	nuevas: Record<string, string>;
	/** Vueltas que dieron los bucles de dentro. */
	dentro: number | null;
	extra?: string;
}
export interface Recorrido extends Resumen {
	expresion: string;
	pasos: Paso[];
	vueltas: Vuelta[];
	columnas: string[];
	nuevas: string[];
	total_pasos: number;
	total_vueltas: number;
	/** null si no hay un bucle dentro de otro. */
	total_dentro: number | null;
	/** null si la función no se llama a sí misma. */
	llamadas: Llamada[] | null;
	/** Con muchos pasos solo se guardan las primeras. */
	total_llamadas: number;
	/** Vacía si la ficha no dibuja ninguna. */
	curvas: Curva[];
	entera: Curva | null;
	/** Lo que diga la ficha en «ademas». Cada dibujo sabe qué es. */
	ademas: unknown;
}
/** Un archivo con una función más. Con `linea`, estaba mal escrito y no se tocó. */
export type Guardada =
	{ linea: number } | { linea: null; contenido: string; nombres: string[]; cambiadas: string[] };
export interface Caso extends Resumen {
	expresion: string;
	esperado: string;
	bien: boolean;
}

/**
 * Por qué no sirven unos datos: no son los que pide la función, no son de los que admite, la
 * solución tampoco puede con ellos o tarda demasiado. O lo que se espera no es un valor de Python.
 */
export type Mal = 'datos' | 'vale' | 'falla' | 'tarda' | 'esperado';

/** Lo que da cada método con los mismos datos, y cuánto trabaja. */
export interface Comparacion {
	datos: string[];
	medidas: (Resumen & { cuenta: number })[];
}

/** Las clases de datos que se pueden escribir como entrada. */
export type Forma =
	| 'numero'
	| 'complejo'
	| 'lista'
	| 'matriz'
	| 'funcion'
	| 'relacion'
	| 'texto'
	| 'textos'
	| 'parejas'
	| 'tramos'
	| 'diccionario';

type Ordenes = {
	medir: { argumentos: [fuente: string, orden: string]; salida: string };
	una: { argumentos: [fuente: string, expresion: string]; salida: Resumen };
	casos: {
		argumentos: [
			fuente: string,
			casos: string,
			archivos: Archivos,
			propios: [expresion: string, esperado: string][]
		];
		salida: Caso[];
	};
	caso: {
		argumentos: [oficial: string, funcion: string, datos: string, esperado: string];
		salida: { mal: Mal } | { mal: null; expresion: string; esperado: string; bien: boolean };
	};
	romper: {
		argumentos: [rota: string, oficial: string, funcion: string, datos: string, vale: string];
		salida: { mal: Mal } | ({ mal: null } & Caso);
	};
	comparar: {
		argumentos: [
			/** El código, cómo se llama y las líneas que se cuentan. Sin líneas, las vueltas. */
			metodos: [fuente: string, llamada: string, lineas: number[]][],
			entradas: string[],
			ejemplos: string[]
		];
		salida: Comparacion | { entrada_mala: string; forma: Forma };
	};
	guardar: { argumentos: [contenido: string, codigo: string]; salida: Guardada };
	pasos: {
		argumentos: [
			fuente: string,
			/** Con un hueco para cada dato: `mcd({0}, {1})`. */
			llamada: string,
			entradas: string[],
			ejemplos: string[],
			guion: Guion
		];
		salida: Recorrido | { entrada_mala: string; forma: Forma };
	};
};

/** Un cálculo que tarda más de diez segundos se detiene: seguramente no termina. */
export const python = new Conexion<Ordenes>(
	() => new Worker(new URL('./trabajador.ts', import.meta.url), { type: 'module' }),
	10_000
);
