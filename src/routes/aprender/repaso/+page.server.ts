import { fichas } from '#lib/server/fichas.ts';

export const load = () => ({ fichas: fichas.map(({ repaso }) => repaso) });
