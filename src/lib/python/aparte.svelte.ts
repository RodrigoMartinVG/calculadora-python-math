/** El Python de Consulta y de las fichas: prueba un código sin tocar ningún cuaderno. */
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
		return { estado: 'hecho', codigo, fallo: mensajeDe(error) };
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
