import { etapas, fichas } from '#lib/server/fichas.ts';

export const load = () => ({
	etapas: etapas
		.map((etapa) => ({
			...etapa,
			fichas: fichas
				.filter((ficha) => ficha.etapa === etapa.numero)
				.map(({ id, titulo, resumen, algoritmo }) => ({
					id,
					titulo,
					resumen,
					funcion: algoritmo.funcion
				}))
		}))
		.filter((etapa) => etapa.fichas.length > 0)
});
