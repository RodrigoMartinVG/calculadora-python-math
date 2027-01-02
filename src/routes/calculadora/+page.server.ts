import { FICHAS } from '#lib/calculadora/fichas.ts';
import { breves } from '#lib/server/fichas.ts';

/** El título de cada ficha a la que llevan los resultados. */
const titulos = Object.fromEntries(
	Object.values(FICHAS)
		.flatMap((suyas) => Object.values(suyas))
		.map((id) => {
			const ficha = breves.find((una) => una.id === id);
			if (!ficha) throw new Error(`La Calculadora enlaza una ficha que no existe: ${id}`);
			return [id, ficha.titulo];
		})
);

export const load = () => ({ titulos });
