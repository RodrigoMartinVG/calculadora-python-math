import { error } from '@sveltejs/kit';
import { bloques } from '#lib/server/tour.ts';
import type { EntryGenerator, PageServerLoad } from './$types';

export const entries: EntryGenerator = () =>
	bloques.flatMap(({ paginas }) => paginas.map(({ id }) => ({ pagina: id })));

export const load: PageServerLoad = ({ params }) => {
	for (const [i, { titulo, pregunta, programa, paginas }] of bloques.entries()) {
		const numero = paginas.findIndex(({ id }) => id === params.pagina);
		const pagina = paginas[numero];
		if (!pagina) continue;
		const breve = (lugar: number) => {
			const otra = paginas[lugar];
			return otra ? { id: otra.id, titulo: otra.titulo } : null;
		};
		return {
			bloque: { titulo, pregunta, programa, numero: `${i + 1}` },
			numero,
			paginas: paginas.map(({ id, cuantas }) => ({ id, cuantas })),
			pagina,
			anterior: breve(numero - 1),
			siguiente: breve(numero + 1)
		};
	}
	error(404, 'Esta página no existe');
};
