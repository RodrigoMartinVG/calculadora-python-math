import { breves, cierresBreves } from '#lib/server/fichas.ts';
import { bloques } from '#lib/server/tour.ts';

export const load = () => {
	const { podras, paginas } = bloques[0]!;
	return {
		podras,
		paginas: paginas.map(({ id, titulo }) => ({ id, titulo })),
		fichas: breves,
		cierres: cierresBreves
	};
};
