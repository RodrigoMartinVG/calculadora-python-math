/** Un resultado, otra vez en una casilla: como se escribiría en papel. */
import type { Parte } from './operacion.ts';
import { leer, partir } from './papel.ts';

/** `Piecewise((a, x < 0), (b, True))` pasa a `a si x < 0; b si no`. */
function aTrozos(texto: string) {
	const dentro = /^Piecewise\((.*)\)$/.exec(texto)?.[1];
	if (!dentro) return texto;
	const casos = partir(dentro, /,\s*/).trozos.map((caso) => {
		const [vale, cuando] = partir(caso.slice(1, -1), /,\s*/).trozos;
		const suya = cuando!.replace(/^\((.*)\)$/, '$1').replaceAll(') & (', ' y ');
		return cuando === 'True' ? `${vale} si no` : `${vale} si ${suya}`;
	});
	return casos.join('; ');
}
/** `2*x**2*cos(x)` pasa a `2x^2 cos(x)`. Vacío, si es algo que no se puede escribir en una casilla. */
export function enPapel(texto: string) {
	const escrito = aTrozos(texto)
		.replace(/ \+ O\(.*\)$/, '') // lo que falta de un desarrollo
		.replaceAll('**', '^')
		.replace(/(?<![\w.)])(\d+)\*(?=[\p{L}(])/gu, '$1')
		.replace(/\*(?!\d)/g, ' ')
		.replace(/\btau(\d)/g, 'τ_$1')
		// En papel, e e i van en minúscula. E_ es la letra E, que en sympy es otra cosa.
		.replace(/(?<![\p{L}\d_])[EI](?![\p{L}\d_(])/gu, (una) => una.toLowerCase())
		.replace(/(?<![\p{L}\d_])(\p{L})_(?![\p{L}\d])/gu, '$1');
	try {
		leer(escrito);
		return escrito;
	} catch {
		return '';
	}
}

export type Dato = { matriz: string[][] } | { formula: string };
/** Lo que se pone en la pantalla al usar un trozo de un resultado, o null si no sirve. */
export function comoDato({ casillas, texto, como }: Parte): Dato | null {
	if (como) return { formula: texto! }; // ya está como se escribe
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
		.replace(/\\(?:left|right)/g, '')
		.replace(/ +\)/g, ')')
		.replace(/\\(?:text|operatorname)\{(.+?)\}/g, '$1')
		.replace('\\nabla ', '∇')
		.replace(/\\lim_.*\^\{-\}\}$/, 'El de la izquierda')
		.replace(/\\lim_.*\^\{\+\}\}$/, 'El de la derecha')
		.replace(/\\/g, '');
