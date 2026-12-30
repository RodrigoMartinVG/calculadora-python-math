/** El árbol de un código de Python, tal como lo entiende el editor. */
import { parser } from '@lezer/python';

export type Nodo = ReturnType<typeof parser.parse>['topNode'];
export type Texto = (nodo: Nodo) => string;

export const raizDe = (codigo: string) => parser.parse(codigo).topNode;

/** Los hijos de un nodo, sin comas ni corchetes. */
export function hijos(nodo: Nodo) {
	const suyos: Nodo[] = [];
	for (let hijo = nodo.firstChild; hijo; hijo = hijo.nextSibling)
		if (/^[A-Z]/.test(hijo.name) && hijo.name !== 'Comment') suyos.push(hijo);
	return suyos;
}

/** Algo está a medio escribir. */
export function conErrores(nodo: Nodo) {
	let hay = false;
	nodo.cursor().iterate(({ type }) => {
		if (type.isError) hay = true;
	});
	return hay;
}
