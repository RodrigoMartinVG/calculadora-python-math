import { error } from '@sveltejs/kit';
import { etapas, mezclados } from '#lib/server/fichas.ts';
import type { EntryGenerator, PageServerLoad } from './$types';

export const entries: EntryGenerator = () => mezclados.map(({ etapa }) => ({ etapa: `${etapa}` }));

export const load: PageServerLoad = ({ params }) => {
	const suyos = mezclados.find(({ etapa }) => `${etapa}` === params.etapa);
	const etapa = etapas.find(({ numero }) => `${numero}` === params.etapa);
	if (!suyos || !etapa) error(404, 'Esta página no existe');
	return { ...suyos, tituloEtapa: etapa.titulo };
};
