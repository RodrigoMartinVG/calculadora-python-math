import { indice, paseo } from '#lib/server/consulta.ts';
import { cierres, funciones, porEtapas } from '#lib/server/fichas.ts';

export const load = () => ({ cierres, etapas: porEtapas, funciones, indice, paseo });
