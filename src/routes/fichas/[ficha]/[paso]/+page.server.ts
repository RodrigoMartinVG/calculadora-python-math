import { error } from '@sveltejs/kit';
import { PASOS } from '#lib/fichas.ts';
import { fichas } from '#lib/server/fichas.ts';
import type { EntryGenerator, PageServerLoad } from './$types';

export const entries: EntryGenerator = () =>
	fichas.flatMap(({ id, pasos }) => pasos.map((_, i) => ({ ficha: id, paso: PASOS[i]?.id ?? '' })));

export const load: PageServerLoad = ({ params }) => {
	const posicion = fichas.findIndex((ficha) => ficha.id === params.ficha);
	const numero = PASOS.findIndex((paso) => paso.id === params.paso);
	const ficha = fichas[posicion];
	const bloques = ficha?.pasos[numero];
	if (!ficha || !bloques) error(404, 'Esta página no existe');
	const siguiente = fichas[posicion + 1];
	return {
		id: ficha.id,
		etapa: ficha.etapa,
		titulo: ficha.titulo,
		algoritmo: ficha.algoritmo,
		numero,
		cuantos: ficha.pasos.length,
		bloques,
		siguiente:
			siguiente?.etapa === ficha.etapa
				? { id: siguiente.id, titulo: siguiente.titulo, motivo: ficha.siguiente }
				: null
	};
};
