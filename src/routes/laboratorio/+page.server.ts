import { librerias, paseo, recetas, terminos } from '#lib/server/ayuda.ts';
import { cierres, funciones } from '#lib/server/fichas.ts';

export const load = () => ({ cierres, funciones, recetas, librerias, terminos, paseo });
