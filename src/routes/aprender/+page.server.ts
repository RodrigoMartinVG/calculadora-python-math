import { bloques, breves, cierresBreves } from '#lib/server/fichas.ts';

export const load = () => ({ bloques, fichas: breves, cierres: cierresBreves });
