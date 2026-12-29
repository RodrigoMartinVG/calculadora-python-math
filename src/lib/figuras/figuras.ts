import type { Component } from 'svelte';
import type { Recorrido } from '#lib/python/python.svelte.ts';
import Criba from './Criba.svelte';
import Doblar from './Doblar.svelte';
import Euclides from './Euclides.svelte';
import Intervalos from './Intervalos.svelte';
import { entero } from './numeros.ts';
import Puntos from './Puntos.svelte';

/** Un dibujo recibe lo que anotó Python y el paso que se está mirando. */
export interface PropsFigura {
	recorrido: Recorrido;
	actual: number;
	/** Lo último que se contestó en este paso. */
	dicha?: string | undefined;
	/** Está cuando hay una pregunta abierta: se contesta señalando en el dibujo. */
	alElegir?: ((respuesta: string) => void) | undefined;
}
interface Figura {
	componente: Component<PropsFigura>;
	/** Si la pregunta se contesta señalando en él. Si no, salen botones. */
	senala?: boolean;
	/** Con qué números se puede dibujar. */
	cabe: (recorrido: Recorrido) => boolean;
	aviso: string;
}

const entradas = ({ pasos }: Recorrido) => Object.values(pasos[0]?.variables ?? {}).map(entero);
const positivas = (r: Recorrido) => entradas(r).every((n) => n !== null && n > 0);
const cortas = (r: Recorrido) => r.total_vueltas <= 12;

/** El dibujo de cada algoritmo, por el nombre de su función. */
export const figuras: Record<string, Figura> = {
	mcd: {
		componente: Euclides,
		cabe: (r) => {
			if (!positivas(r) || !cortas(r)) return false;
			const cuadros = r.vueltas.reduce(
				(suma, { valores: { a, b } }) => suma + (Number(b) ? Math.floor(Number(a) / Number(b)) : 0),
				0
			);
			return cuadros <= 40;
		},
		aviso: 'El dibujo sale con enteros positivos que no sean muy distintos entre sí.'
	},
	multiplicar: {
		componente: Doblar,
		cabe: (r) => positivas(r) && cortas(r),
		aviso: 'El dibujo sale con enteros positivos, y con «a» menor que 4096.'
	},
	potencia: {
		componente: Doblar,
		cabe: (r) => positivas(r) && cortas(r),
		aviso: 'El dibujo sale con enteros positivos, y con «exp» menor que 4096.'
	},
	es_primo: {
		componente: Puntos,
		cabe: (r) => entradas(r).every((n) => n !== null && n >= 2 && n <= 200),
		aviso: 'El dibujo sale con enteros del 2 al 200.'
	},
	raiz: {
		componente: Intervalos,
		cabe: (r) => entradas(r).every((n) => n !== null && n >= 0) && cortas(r),
		aviso: 'El dibujo sale con enteros positivos y no muy grandes.'
	},
	criba: {
		componente: Criba,
		senala: true,
		cabe: (r) => entradas(r).every((n) => n !== null && n >= 2 && n <= 100),
		aviso: 'El dibujo sale con enteros del 2 al 100.'
	}
};
