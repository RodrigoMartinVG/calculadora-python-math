import { json } from '@sveltejs/kit';
import { indice } from '#lib/server/consulta.ts';
import { etapas } from '#lib/server/fichas.ts';
import { bloques } from '#lib/server/tour.ts';

export const prerender = true;

/** Lo que se puede buscar desde cualquier página. Se descarga al abrir la búsqueda. */
export const GET = () =>
	json({
		indice,
		tour: bloques.flatMap(({ paginas }) =>
			paginas.map(({ id, titulo, idea }) => ({
				id,
				titulo,
				idea: idea.replace(/<[^>]+>/g, '')
			}))
		),
		fichas: etapas.flatMap(({ numero, titulo, fichas }) =>
			fichas.map((ficha) => ({
				id: ficha.id,
				titulo: ficha.titulo,
				de: `${ficha.funcion}, etapa ${numero}, ${titulo}`
			}))
		)
	});
