/** El texto de una nota, en HTML. Una nota puede venir en una copia de otra persona: no lleva código. */
import { Marked } from 'marked';

const escapar = (texto: string) => texto.replace(/[&<>"]/g, (c) => `&#${c.charCodeAt(0)};`);

const notas = new Marked({
	breaks: true,
	renderer: {
		html: ({ text }) => escapar(text),
		image: ({ text }) => escapar(text),
		link({ href, tokens }) {
			const texto = this.parser.parseInline(tokens);
			return /^https?:\/\//.test(href)
				? `<a href="${escapar(href)}" target="_blank" rel="noreferrer">${texto}</a>`
				: texto;
		},
		// El título de la página es el del cuaderno.
		heading({ depth, tokens }) {
			const nivel = Math.min(depth + 1, 4);
			return `<h${nivel}>${this.parser.parseInline(tokens)}</h${nivel}>`;
		}
	}
});

export const comoHtml = (texto: string) => notas.parse(texto, { async: false });
