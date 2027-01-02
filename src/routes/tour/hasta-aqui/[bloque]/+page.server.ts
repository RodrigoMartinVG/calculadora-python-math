import { error } from '@sveltejs/kit';
import { breves, cierresBreves, fichas } from '#lib/server/fichas.ts';
import { bloques } from '#lib/server/tour.ts';
import type { EntryGenerator, PageServerLoad } from './$types';

export const entries: EntryGenerator = () => bloques.map((_, i) => ({ bloque: `${i + 1}` }));

/** Lo que se sabe leer al acabar la primera parte. */
const euclides = fichas.find(({ id }) => id === 'euclides')!.algoritmo.lineas;

/** Dónde se usa de verdad lo de la última parte. */
const USOS = {
	'derivada-numerica': 'Recibe una función y calcula con ella, sin saber cuál es.',
	fibonacci: 'La misma función, cada vez más rápida: recordar lo calculado es el primer paso.',
	'fracciones-exactas': 'Una clase con su suma, su producto y su manera de escribirse.',
	'suma-y-producto-de-polinomios': 'Otro objeto con sus signos, hecho de una lista.'
};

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
		programa: bloque.programa,
		paginas: bloque.paginas.map(({ id, titulo }) => ({ id, titulo })),
		siguiente: sigue && {
			titulo: sigue.titulo,
			pregunta: sigue.pregunta,
			programa: sigue.programa,
			acabado: sigue.acabado,
			pagina: sigue.paginas[0]!.id
		},
		euclides: bloque.puerta === 'aprender' ? euclides : null,
		usos:
			bloque.puerta === 'etapas'
				? Object.entries(USOS).map(([id, para]) => {
						const ficha = fichas.find((una) => una.id === id)!;
						return { id, titulo: ficha.titulo, etapa: ficha.etapa, para };
					})
				: [],
		fichas: breves,
		cierres: cierresBreves
	};
};
