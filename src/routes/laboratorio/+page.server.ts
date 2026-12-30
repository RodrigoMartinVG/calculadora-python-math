import { indice, paseo } from '#lib/server/consulta.ts';
import { cierres, funciones } from '#lib/server/fichas.ts';

export const load = () => ({ cierres, funciones, indice, paseo });
