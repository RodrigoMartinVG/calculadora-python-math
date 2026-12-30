/** Una red que se dibuja con puntos y líneas, y cómo queda en un diccionario. */
import type { Linea } from './leerDatos.ts';
import { comoNumero, entreComillas } from './tablas.ts';

export interface Punto {
	nombre: string;
	/** De 0 a 1, para que quepa igual en cualquier ancho. */
	x: number;
	y: number;
}
export interface Dibujo {
	puntos: Punto[];
	lineas: Linea[];
	dirigida: boolean;
	pesada: boolean;
}

/** Repartidos en un círculo, el primero arriba. */
export const enCirculo = (nombres: string[]): Punto[] =>
	nombres.map((nombre, i) => {
		const giro = (2 * Math.PI * i) / nombres.length - Math.PI / 2;
		return { nombre, x: 0.5 + 0.4 * Math.cos(giro), y: 0.5 + 0.38 * Math.sin(giro) };
	});

/** El siguiente nombre que no está usado: A, B, C… o 1, 2, 3… si ya son números. */
export function nombreNuevo(puntos: Punto[]) {
	const usados = puntos.map(({ nombre }) => nombre);
	const conNumeros = usados.length > 0 && usados.every((n) => /^\d+$/.test(n));
	const posibles = conNumeros
		? Array.from({ length: 100 }, (_, i) => String(i + 1))
		: [...'ABCDEFGHIJKLMNOPQRSTUVWXYZ'];
	return posibles.find((n) => !usados.includes(n)) ?? `P${usados.length + 1}`;
}

export const FORMAS = {
	linea: 'En línea',
	anillo: 'En anillo',
	estrella: 'En estrella',
	arbol: 'En árbol',
	todos: 'Todos con todos'
};
export type Forma = keyof typeof FORMAS;

/** Une los puntos que hay de una de las formas más usadas, y los coloca para que se vea. */
export function unirEn(forma: Forma, nombres: string[]): Pick<Dibujo, 'puntos' | 'lineas'> {
	const n = nombres.length;
	const linea = (i: number, j: number): Linea => ({ de: nombres[i]!, a: nombres[j]!, peso: '1' });
	const desde = (primero: number) =>
		Array.from({ length: Math.max(0, n - primero) }, (_, i) => i + primero);
	const enNivel = (i: number) => Math.floor(Math.log2(i + 1));
	const niveles = enNivel(n - 1) + 1;
	const lugares = {
		linea: () =>
			nombres.map((nombre, i) => ({
				nombre,
				x: n > 1 ? 0.08 + (0.84 * i) / (n - 1) : 0.5,
				y: i % 2 ? 0.65 : 0.35
			})),
		anillo: () => enCirculo(nombres),
		estrella: () => [{ nombre: nombres[0]!, x: 0.5, y: 0.5 }, ...enCirculo(nombres.slice(1))],
		arbol: () =>
			nombres.map((nombre, i) => {
				const nivel = enNivel(i);
				const caben = 2 ** nivel;
				return {
					nombre,
					x: (i + 1 - caben + 0.5) / caben,
					y: niveles > 1 ? 0.12 + (0.76 * nivel) / (niveles - 1) : 0.5
				};
			}),
		todos: () => enCirculo(nombres)
	};
	const uniones = {
		linea: () => desde(1).map((i) => linea(i - 1, i)),
		anillo: () => [...desde(1).map((i) => linea(i - 1, i)), ...(n > 2 ? [linea(n - 1, 0)] : [])],
		estrella: () => desde(1).map((i) => linea(0, i)),
		arbol: () => desde(1).map((i) => linea(Math.floor((i - 1) / 2), i)),
		todos: () => desde(0).flatMap((i) => desde(i + 1).map((j) => linea(i, j)))
	};
	return { puntos: lugares[forma](), lineas: uniones[forma]() };
}

/** Los nombres que son números van sin comillas. */
export const enPython = (nombre: string) =>
	/^(0|[1-9]\d*)$/.test(nombre) ? nombre : entreComillas(nombre);

/** A quién se llega desde un punto, con lo que cuesta. */
export const vecinosDe = ({ puntos, lineas, dirigida }: Dibujo, nombre: string) =>
	puntos.flatMap((otro) => {
		const suya = lineas.find(
			({ de, a }) =>
				(de === nombre && a === otro.nombre) || (!dirigida && a === nombre && de === otro.nombre)
		);
		return suya ? [{ nombre: otro.nombre, peso: suya.peso }] : [];
	});

/** Lo que guarda el diccionario de un punto: `["B", "C"]` o `{"B": 4, "C": 2}`. */
export function escribirVecinos(dibujo: Dibujo, nombre: string) {
	const suyos = vecinosDe(dibujo, nombre);
	return dibujo.pesada
		? `{${suyos.map((v) => `${enPython(v.nombre)}: ${comoNumero(v.peso) ?? v.peso}`).join(', ')}}`
		: `[${suyos.map((v) => enPython(v.nombre)).join(', ')}]`;
}
export function escribirRed(dibujo: Dibujo) {
	const pares = dibujo.puntos.map(
		({ nombre }) => `${enPython(nombre)}: ${escribirVecinos(dibujo, nombre)}`
	);
	const seguida = `{${pares.join(', ')}}`;
	return seguida.length <= 70 ? seguida : `{\n    ${pares.join(',\n    ')},\n}`;
}
