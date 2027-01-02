/** El Python de Consulta, del tour y de las fichas: prueba un código sin tocar ningún cuaderno. */
import type { Archivos } from '#lib/almacen.svelte.ts';
import { nuevoPython, type Pedido, type Resultado } from './cuaderno.svelte.ts';
import { mensajeDe } from './errores.ts';
import { tema } from '#lib/tema.svelte.ts';

export const aparte = nuevoPython();
let ultimo = 0;

/** Lo que da un ejemplo. Los archivos que escriba no se guardan. */
export async function probar(codigo: string, archivos: Archivos): Promise<Resultado> {
	try {
		await aparte.pedir('preparar', codigo, archivos, []);
		const numero = ++ultimo;
		const salida = await aparte.pedir('ejecutar', codigo, numero, archivos, tema.oscuro);
		return { ...salida, estado: 'hecho', codigo, numero, archivos: {} };
	} catch (error) {
		return { estado: 'hecho', codigo, salida: aparte.impreso, fallo: mensajeDe(error) };
	}
}

/** Lo que da un programa que empieza de cero, como un archivo: no ve lo que se ejecutó antes. */
export async function probarPrograma(codigo: string, archivos: Archivos = {}): Promise<Resultado> {
	const nombre = 'programa.py';
	try {
		const salida = await aparte.pedir(
			'ejecutar_archivo',
			nombre,
			{ ...archivos, [nombre]: codigo },
			tema.oscuro
		);
		// Si falla el programa, y no un archivo suyo, no hace falta decir en cuál.
		const error = salida.error && {
			...salida.error,
			archivo: salida.error.archivo === nombre ? null : salida.error.archivo
		};
		return { ...salida, error, estado: 'hecho', codigo, archivos: {} };
	} catch (error) {
		return { estado: 'hecho', codigo, salida: aparte.impreso, fallo: mensajeDe(error) };
	}
}

/** Sigue paso a paso la llamada a una función. Solo ve la librería y los archivos propios. */
export async function seguir(
	{ codigo, nombre, antes = '', vigiladas = [] }: Pedido,
	archivos: Archivos
) {
	await aparte.pedir('preparar', `${antes}\n${codigo}`, archivos, []);
	return aparte.pedir('seguir', codigo, nombre, archivos, antes, null, vigiladas, true);
}
