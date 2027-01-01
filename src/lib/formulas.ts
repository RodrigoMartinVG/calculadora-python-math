/** Dibuja fórmulas. Lo hace el navegador: Temml solo pasa el LaTeX a MathML, sin letras propias. */
import temml from 'temml';

/** La fórmula en MathML, o nada si no se entiende. No admite enlaces ni imágenes. */
export function comoMathML(latex: string, enSuLinea = true) {
	try {
		return temml.renderToString(latex, { displayMode: enSuLinea, throwOnError: true });
	} catch {
		return null;
	}
}
