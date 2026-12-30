import { error } from '@sveltejs/kit';
import { librerias } from '#lib/server/consulta.ts';
import type { EntryGenerator, PageServerLoad } from './$types';

export const entries: EntryGenerator = () => librerias.map(({ nombre }) => ({ nombre }));

export const load: PageServerLoad = ({ params }) => {
	const libreria = librerias.find(({ nombre }) => nombre === params.nombre);
	if (!libreria) error(404, 'Esta página no existe');
	return { libreria };
};
