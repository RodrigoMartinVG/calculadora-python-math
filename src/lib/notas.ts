/** El texto de una nota, en HTML. Una nota puede venir en una copia de otra persona: no lleva código. */
import { Marked, type TokenizerAndRendererExtension } from 'marked';

const escapar = (texto: string) => texto.replace(/[&<>"]/g, (c) => `&#${c.charCodeAt(0)};`);

/** Se trae solo si hay alguna fórmula. */
let comoMathML: (typeof import('./formulas.ts'))['comoMathML'];

/** Una fórmula entre signos de dólar, como en Jupyter. */
const formula = (
	name: string,
	level: 'block' | 'inline',
	regla: RegExp,
	enSuLinea: boolean
): TokenizerAndRendererExtension => ({
	name,
	level,
	start: (texto) => {
		const donde = texto.indexOf(enSuLinea ? '$$' : '$');
		return donde < 0 ? undefined : donde;
	},
	tokenizer(texto) {
		const hallada = regla.exec(texto);
		return hallada ? { type: name, raw: hallada[0], text: hallada[1]!.trim() } : undefined;
	},
	// Si está mal escrita, se ve lo que se escribió.
	renderer: ({ raw, text }) =>
		comoMathML(text, enSuLinea) ?? `<code class="aviso">${escapar(raw.trim())}</code>`
});

const notas = new Marked({
	breaks: true,
	extensions: [
		formula('formulaAparte', 'block', /^\$\$([^$]+)\$\$(?:\n|$)/, true),
		formula('formulaCentrada', 'inline', /^\$\$([^$]+)\$\$/, true),
		// Pegada a sus signos, y sin una cifra detrás: «de $5 a $10» son precios.
		formula('formula', 'inline', /^\$(?![\s$])((?:\\.|[^\\$\n])*?(?<!\s))\$(?!\d)/, false)
	],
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

export async function comoHtml(texto: string) {
	if (texto.includes('$')) ({ comoMathML } = await import('./formulas.ts'));
	return notas.parse(texto, { async: false });
}
