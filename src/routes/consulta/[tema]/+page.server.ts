import { error } from '@sveltejs/kit';
import { paginaTema, temas } from '#lib/server/consulta.ts';
import type { EntryGenerator, PageServerLoad } from './$types';

export const entries: EntryGenerator = () => temas.map(({ id }) => ({ tema: id }));

export const load: PageServerLoad = ({ params }) => {
	const tema = paginaTema(params.tema);
	if (!tema) error(404, 'Esta página no existe');
	return { tema };
};
