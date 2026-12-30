import { almacen } from '#lib/almacen.svelte.ts';
import { enCurso } from '#lib/python/cuaderno.svelte.ts';
import { escritos } from './python.ts';

/** Los nombres que se pueden usar: los que hay en la memoria y los que define algún bloque. */
export function conocidos() {
	const { nombres, algoritmos } = enCurso().definido;
	return [
		...nombres.map(({ nombre }) => nombre),
		...algoritmos,
		...almacen.bloques.flatMap(({ codigo, nota }) => (nota ? [] : escritos(codigo)))
	];
}
