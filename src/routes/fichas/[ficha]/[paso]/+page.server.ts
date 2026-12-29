import { error } from '@sveltejs/kit';
import { PASOS } from '#lib/fichas.ts';
import { fichas } from '#lib/server/fichas.ts';
import type { EntryGenerator, PageServerLoad } from './$types';

export const entries: EntryGenerator = () =>
	fichas.flatMap((ficha) => PASOS.map((paso) => ({ ficha: ficha.id, paso: paso.id })));

export const load: PageServerLoad = ({ params }) => {
	const posicion = fichas.findIndex((ficha) => ficha.id === params.ficha);
	const numero = PASOS.findIndex((paso) => paso.id === params.paso);
	const ficha = fichas[posicion];
	if (!ficha || numero < 0) error(404, 'Esta página no existe');
	return {
		id: ficha.id,
		titulo: ficha.titulo,
		algoritmo: ficha.algoritmo,
		numero,
		bloques: ficha.pasos[numero] ?? [],
		siguiente: fichas[posicion + 1]?.id ?? null
	};
};
