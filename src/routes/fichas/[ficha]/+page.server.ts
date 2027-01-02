import { redirect } from '@sveltejs/kit';
import { resolve } from '$app/paths';
import { fichas } from '#lib/server/fichas.ts';
import type { EntryGenerator, PageServerLoad } from './$types';

export const entries: EntryGenerator = () => fichas.map(({ id }) => ({ ficha: id }));

/** Sin decir el paso, se abre el primero. */
export const load: PageServerLoad = ({ params }) =>
	redirect(308, resolve('/fichas/[ficha]/[paso]', { ficha: params.ficha, paso: 'a-mano' }));
