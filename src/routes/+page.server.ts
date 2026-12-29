import { fichas } from '#lib/server/fichas.ts';

export const load = () => ({
	fichas: fichas.map(({ id, titulo, resumen, algoritmo }) => ({
		id,
		titulo,
		resumen,
		funcion: algoritmo.funcion
	}))
});
