/** Un resultado, otra vez en una casilla: como se escribiría en papel. */
import type { Parte } from './operacion.ts';
import { leer } from './papel.ts';

/** `2*x**2*cos(x)` pasa a `2x^2 cos(x)`. Vacío, si es algo que no se puede escribir en una casilla. */
export function enPapel(texto: string) {
	const escrito = texto
		.replace(/ \+ O\(.*\)$/, '') // lo que falta de un desarrollo
		.replaceAll('**', '^')
		.replace(/(?<![\w.)])(\d+)\*(?=[\p{L}(])/gu, '$1')
		.replace(/\*(?!\d)/g, ' ')
		.replace(/\btau(\d)/g, 'τ_$1');
	try {
		leer(escrito);
		return escrito;
	} catch {
		return '';
	}
}

export type Dato = { matriz: string[][] } | { formula: string };
/** Lo que se pone en la pantalla al usar un trozo de un resultado, o null si no sirve. */
export function comoDato({ casillas, texto }: Parte): Dato | null {
	if (casillas) {
		const matriz = casillas.map((fila) => fila.map(enPapel));
		return matriz.flat().every(Boolean) ? { matriz } : null;
	}
	const formula = texto ? enPapel(texto) : '';
	return formula ? { formula } : null;
}

const ABAJO = '₀₁₂₃₄₅₆₇₈₉';
/** El nombre de una parte, de LaTeX a texto: `λ_{1}` pasa a `λ₁`. */
export const enLetra = (nombre: string) =>
	nombre
		.replace(/_\{?(\d+)\}?/g, (_, n: string) => [...n].map((cifra) => ABAJO[+cifra]).join(''))
		.replace(/\\(?:text|operatorname)\{(.+?)\}/g, '$1')
		.replace('\\nabla ', '∇')
		.replace(/\\lim_.*\^\{-\}\}$/, 'El de la izquierda')
		.replace(/\\lim_.*\^\{\+\}\}$/, 'El de la derecha')
		.replace(/\\/g, '');
