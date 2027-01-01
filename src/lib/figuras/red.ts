/** Lo que comparten los dibujos de las redes: leer las conexiones, unir y separar. */
import type { Recorrido } from '#lib/python/python.svelte.ts';
import { leer } from './numeros.ts';

/** Dos puntos unidos y, en las carreteras, los minutos. */
export type Conexion = [uno: string, otro: string, minutos?: number];

const esConexion = (dato: unknown): dato is Conexion =>
	Array.isArray(dato) &&
	typeof dato[0] === 'string' &&
	typeof dato[1] === 'string' &&
	(dato.length === 2 || (dato.length === 3 && typeof dato[2] === 'number'));

/** La lista de conexiones, tal como está escrita en la llamada. Nada, si no se entiende. */
export function conexionesDe({ expresion }: Recorrido): Conexion[] | null {
	const escritas = leer(/\[\s*\[.*\]\s*\]/s.exec(expresion)?.[0]);
	return Array.isArray(escritas) && escritas.every(esConexion) ? escritas : null;
}

/** Los nombres, en el orden en que salen. */
export const nombresDe = (conexiones: readonly Conexion[]) => [
	...new Set(conexiones.flatMap(([uno, otro]) => [uno, otro]))
];

export const sonLosMismos = (
	[a, b]: readonly [string, string, ...unknown[]],
	uno: string,
	otro: string
) => (a === uno && b === otro) || (a === otro && b === uno);

/** Une dos puntos o, si ya lo estaban, los separa. */
export function unirOSeparar(conexiones: Conexion[], nueva: Conexion): Conexion[] {
	const otras = conexiones.filter((suya) => !sonLosMismos(suya, nueva[0], nueva[1]));
	return otras.length < conexiones.length ? otras : [...conexiones, nueva];
}

/** Como se escribe en Python. */
export const escribirConexiones = (conexiones: Conexion[]) =>
	`[${conexiones.map((suya) => `[${suya.map((dato) => JSON.stringify(dato)).join(', ')}]`).join(', ')}]`;

export const AVISO_RED =
	'El dibujo sale con hasta 10 nombres, de 7 letras como mucho, y hasta 18 líneas.';

/** Si la red cabe en el dibujo: de dos a diez nombres cortos, y sin recortar ningún paso. */
export function cabeLaRed(recorrido: Recorrido, conMinutos = false) {
	const conexiones = conexionesDe(recorrido);
	if (!conexiones?.length || recorrido.total_pasos !== recorrido.pasos.length) return false;
	const nombres = nombresDe(conexiones);
	return (
		nombres.length <= 10 &&
		conexiones.length <= 18 &&
		nombres.every((nombre) => nombre.length > 0 && nombre.length <= 7) &&
		conexiones.every((suya) => suya[0] !== suya[1] && suya.length === (conMinutos ? 3 : 2))
	);
}
