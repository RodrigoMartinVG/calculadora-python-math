import { error } from '@sveltejs/kit';
import { oficial } from '#lib/server/consulta.ts';
import { fichas } from '#lib/server/fichas.ts';
import type { EntryGenerator, PageServerLoad } from './$types';

export const entries: EntryGenerator = () =>
	fichas.flatMap(({ id, pasos }) => pasos.map((paso) => ({ ficha: id, paso: paso.id })));

export const load: PageServerLoad = ({ params }) => {
	const posicion = fichas.findIndex((ficha) => ficha.id === params.ficha);
	const ficha = fichas[posicion];
	const numero = ficha?.pasos.findIndex((paso) => paso.id === params.paso) ?? -1;
	const paso = ficha?.pasos[numero];
	if (!ficha || !paso) error(404, 'Esta página no existe');
	const siguiente = fichas[posicion + 1];
	return {
		id: ficha.id,
		etapa: ficha.etapa,
		titulo: ficha.titulo,
		algoritmo: ficha.algoritmo,
		numero,
		pasos: ficha.pasos.map(({ id }) => id),
		bloques: paso.bloques,
		oficial: oficial(ficha.algoritmo.funcion),
		acompanan: ficha.acompanan.map(({ nombre }) => nombre),
		siguiente:
			siguiente?.etapa === ficha.etapa
				? { id: siguiente.id, titulo: siguiente.titulo, motivo: ficha.siguiente }
				: null
	};
};
