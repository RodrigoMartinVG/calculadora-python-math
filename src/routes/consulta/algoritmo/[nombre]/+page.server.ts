import { error } from '@sveltejs/kit';
import { algoritmos } from '#lib/server/consulta.ts';
import type { EntryGenerator, PageServerLoad } from './$types';

export const entries: EntryGenerator = () => algoritmos.map(({ nombre }) => ({ nombre }));

export const load: PageServerLoad = ({ params }) => {
	const algoritmo = algoritmos.find(({ nombre }) => nombre === params.nombre);
	if (!algoritmo) error(404, 'Esta página no existe');
	return { algoritmo };
};
