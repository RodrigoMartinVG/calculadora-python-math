import type { Component } from 'svelte';
import type { Recorrido } from '#lib/python/python.svelte.ts';
import Cifras from './Cifras.svelte';
import Criba from './Criba.svelte';
import Divisores from './Divisores.svelte';
import Doblar from './Doblar.svelte';
import Escalera from './Escalera.svelte';
import Euclides from './Euclides.svelte';
import Horner from './Horner.svelte';
import Intervalos from './Intervalos.svelte';
import { entero, lista } from './numeros.ts';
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
const entre = (r: Recorrido, desde: number, hasta: number) =>
	entradas(r).every((n) => n !== null && n >= desde && n <= hasta);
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
		cabe: (r) => entre(r, 2, 200),
		aviso: 'El dibujo sale con enteros del 2 al 200.'
	},
	raiz: {
		componente: Intervalos,
		cabe: (r) => entre(r, 0, Infinity) && cortas(r),
		aviso: 'El dibujo sale con enteros positivos y no muy grandes.'
	},
	criba: {
		componente: Criba,
		senala: true,
		cabe: (r) => entre(r, 2, 100),
		aviso: 'El dibujo sale con enteros del 2 al 100.'
	},
	factorizar: {
		componente: Escalera,
		cabe: (r) => positivas(r) && r.total_pasos === r.pasos.length,
		aviso: 'El dibujo sale con enteros positivos y sin factores muy grandes.'
	},
	divisores: {
		componente: Divisores,
		cabe: (r) => entre(r, 1, 100),
		aviso: 'El dibujo sale con enteros del 1 al 100.'
	},
	a_base: {
		componente: Cifras,
		cabe: (r) => positivas(r) && r.total_vueltas <= 10,
		aviso: 'El dibujo sale con enteros positivos de hasta 10 cifras en esa base.'
	},
	evaluar: {
		componente: Horner,
		cabe: ({ pasos }) => {
			const cuantos = lista(pasos[0]?.variables.coeficientes).length;
			const cortos = pasos.every(({ variables }) => (variables.total ?? '').length <= 7);
			return cuantos > 0 && cuantos <= 6 && cortos;
		},
		aviso: 'El dibujo sale con entre 1 y 6 coeficientes, y resultados cortos.'
	}
};
