import { bloques, breves, cierresBreves } from '#lib/server/fichas.ts';
import { breves as tour } from '#lib/server/tour.ts';

export const load = () => ({ bloques, fichas: breves, cierres: cierresBreves, tour });
