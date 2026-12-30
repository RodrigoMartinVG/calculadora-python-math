import { goto } from '$app/navigation';
import { resolve } from '$app/paths';
import { almacen, type Archivos } from './almacen.svelte.ts';
import { mesa } from './laboratorio.svelte.ts';

/**
 * Abre el laboratorio con ese código en un bloque y los archivos que necesite.
 * No se ejecuta hasta que se pulsa el botón.
 */
export function llevarAlLaboratorio(codigo: string, archivos: Archivos = {}) {
	almacen.abrir();
	almacen.completarArchivos(archivos);
	mesa.archivo = null;
	return goto(`${resolve('/laboratorio')}#bloque-${almacen.llevar(codigo)}`);
}
