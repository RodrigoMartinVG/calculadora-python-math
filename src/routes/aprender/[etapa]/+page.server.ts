import { error } from '@sveltejs/kit';
import { cierres, etapas, mezclados, repasables } from '#lib/server/fichas.ts';
import type { EntryGenerator, PageServerLoad } from './$types';

const abiertas = etapas.filter((etapa) => etapa.fichas.length);

export const entries: EntryGenerator = () => abiertas.map(({ numero }) => ({ etapa: `${numero}` }));

export const load: PageServerLoad = ({ params }) => {
	const lugar = abiertas.findIndex(({ numero }) => `${numero}` === params.etapa);
	const etapa = abiertas[lugar];
	if (!etapa) error(404, 'Esta página no existe');
	const enlace = (otra: typeof etapa | undefined) =>
		otra ? { numero: `${otra.numero}`, titulo: otra.titulo } : null;
	return {
		etapa,
		anterior: enlace(abiertas[lugar - 1]),
		siguiente: enlace(abiertas[lugar + 1]),
		cierre: cierres.find(({ etapa: numero }) => numero === etapa.numero) ?? null,
		mezclados: mezclados.find(({ etapa: numero }) => numero === etapa.numero) ?? null,
		repaso: repasables(etapa.numero)
	};
};
