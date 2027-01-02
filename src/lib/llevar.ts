import { goto } from '$app/navigation';
import { resolve } from '$app/paths';
import { almacen, type Archivos } from './almacen.svelte.ts';
import { mesa, traerArchivos } from './laboratorio.svelte.ts';

/**
 * Abre el laboratorio con ese código en un bloque y los archivos que necesite.
 * No se ejecuta hasta que se pulsa el botón. Si usa `math` y no lo trae, se añade la línea.
 */
export function llevarAlLaboratorio(codigo: string, archivos: Archivos = {}) {
	const trae = /^(import|from) math\b/m.test(codigo) || !/\bmath\./.test(codigo);
	almacen.abrir();
	traerArchivos(archivos);
	mesa.archivo = null;
	return goto(
		`${resolve('/laboratorio')}#bloque-${almacen.llevar(trae ? codigo : `import math\n\n${codigo}`)}`
	);
}
