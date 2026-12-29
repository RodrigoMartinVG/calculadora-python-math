import { classHighlighter, highlightCode } from '@lezer/highlight';
import { parser } from '@lezer/python';

const escapar = (texto: string) =>
	texto.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;');

/** Colorea código Python y devuelve el HTML de cada línea. */
export function resaltar(fuente: string): string[] {
	const lineas = [''];
	highlightCode(
		fuente,
		parser.parse(fuente),
		classHighlighter,
		(texto, clases) => {
			const html = escapar(texto);
			lineas[lineas.length - 1] += clases ? `<span class="${clases}">${html}</span>` : html;
		},
		() => lineas.push('')
	);
	return lineas;
}
