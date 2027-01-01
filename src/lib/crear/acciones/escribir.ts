/** Lo que comparten las operaciones de la memoria: cómo se escribe el bloque de cada una. */
import type { Nombre } from '#lib/python/cuaderno.svelte.ts';
import type { Hallado } from '../leer.ts';

export interface Accion {
	texto: string;
	codigo: string;
	/** El nombre con el que se queda el resultado, para seguir con él. */
	da?: string;
}
/** Lo que se sabe de alrededor: lo demás que hay, y cómo está escrito en el cuaderno. */
export interface Contexto {
	memoria: Nombre[];
	/** Lo que dice el código en el que se define, si se reconoce. */
	escrito?: Hallado;
	/** Encima pone `# Polinomio:`. Sin eso, unos coeficientes son una lista. */
	polinomio?: boolean;
}

interface Bloque {
	trae?: string;
	/** Lo que hay que saber para entenderlo, o de qué no fiarse. */
	nota?: string;
	/** Lo que va entre la nota y la cuenta. */
	antes?: string;
	da?: string;
}
/** Una operación. Con nombre, la última línea lo enseña. */
export function hacer(texto: string, cuenta: string, { trae, nota, antes, da }: Bloque = {}) {
	const codigo = [
		trae && `${trae}\n`,
		nota && `# ${nota}`,
		antes,
		da ? `${da} = ${cuenta}\n${da}` : cuenta
	];
	return { texto, codigo: codigo.filter(Boolean).join('\n'), da };
}
/** Lo que solo se ofrece a veces. */
export const si = <T>(vale: unknown, ...acciones: T[]): T[] => (vale ? acciones : []);

/** Un texto cualquiera, como el nombre de una columna, dentro de un nombre de Python. */
export const enNombre = (texto: string) => texto.replace(/[^\p{L}\d_]+/gu, '_');

/**
 * Con qué más se puede hacer una cuenta: antes lo que escribió uno, y después lo que salió de un
 * botón, que se llama como lo suyo y algo más. De cada clase, lo último primero.
 */
export function losOtros({ nombre }: Nombre, memoria: Nombre[]) {
	const deBoton = (otro: Nombre) => memoria.some((uno) => otro.nombre.startsWith(`${uno.nombre}_`));
	return memoria
		.filter((otro) => otro.nombre !== nombre)
		.toReversed()
		.toSorted((a, b) => Number(deBoton(a)) - Number(deBoton(b)));
}
