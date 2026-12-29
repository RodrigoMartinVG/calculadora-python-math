import { goto } from '$app/navigation';
import { resolve } from '$app/paths';
import { almacen } from './almacen.svelte.ts';

/** Abre el laboratorio con ese código en un bloque. No se ejecuta hasta que se pulsa el botón. */
export const llevarAlLaboratorio = (codigo: string) =>
	goto(`${resolve('/laboratorio')}#bloque-${almacen.llevar(codigo)}`);
