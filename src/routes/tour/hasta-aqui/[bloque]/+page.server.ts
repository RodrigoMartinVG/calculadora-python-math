import { error } from '@sveltejs/kit';
import { breves, cierresBreves, fichas } from '#lib/server/fichas.ts';
import { bloques } from '#lib/server/tour.ts';
import type { EntryGenerator, PageServerLoad } from './$types';

export const entries: EntryGenerator = () => bloques.map((_, i) => ({ bloque: `${i + 1}` }));

/** Lo que se sabe leer al acabar la primera parte. */
const euclides = fichas.find(({ id }) => id === 'euclides')!.algoritmo.lineas;

export const load: PageServerLoad = ({ params }) => {
	const numero = Number(params.bloque);
	const bloque = bloques[numero - 1];
	if (!bloque) error(404, 'Este bloque no existe');
	const sigue = bloques[numero];
	return {
		titulo: bloque.titulo,
		podras: bloque.podras,
		puerta: bloque.puerta,
		parte: bloque.parte,
		/** Su programa, para llevárselo. */
		suyo: bloque.acabado,
		paginas: bloque.paginas.map(({ id, titulo }) => ({ id, titulo })),
		siguiente: sigue && {
			titulo: sigue.titulo,
			pregunta: sigue.pregunta,
			programa: sigue.programa,
			acabado: sigue.acabado,
			pagina: sigue.paginas[0]!.id
		},
		euclides: bloque.puerta === 'aprender' ? euclides : null,
		fichas: breves,
		cierres: cierresBreves
	};
};
