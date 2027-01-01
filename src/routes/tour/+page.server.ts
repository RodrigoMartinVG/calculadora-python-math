import { bloques } from '#lib/server/tour.ts';

export const load = () => ({
	bloques: bloques.map(({ titulo, paginas }) => ({
		titulo,
		paginas: paginas.map(({ id, titulo, idea }) => ({ id, titulo, idea }))
	}))
});
