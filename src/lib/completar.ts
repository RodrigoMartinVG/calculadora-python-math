/** Lo que propone el editor mientras se escribe en el laboratorio. */
import type { Completion, CompletionContext, CompletionResult } from '@codemirror/autocomplete';
import { localCompletionSource } from '@codemirror/lang-python';
import { syntaxTree } from '@codemirror/language';
import { almacen } from './almacen.svelte.ts';
import { esCodigo, modulo } from './archivos.ts';
import { enCurso } from './python/cuaderno.svelte.ts';
import variantes from '../../algoritmos/variantes.py?raw';

const PALABRA = /^[\p{L}\p{N}_]*$/u;
/** Las que más se importan. Escribir otra no está mal: solo que no se propone. */
const LIBRERIAS =
	'algoritmos algoritmos.variantes bisect collections csv decimal difflib fractions functools heapq itertools json math matplotlib networkx numpy pandas random runpy scipy statistics sympy time'.split(
		' '
	);

/** Los nombres que define un archivo, que todavía puede no haberse importado. */
const define = (contenido: string) =>
	[...contenido.matchAll(/^(?:(?:def|class)\s+([\p{L}\p{N}_]+)|([\p{L}\p{N}_]+)\s*=(?!=))/gmu)].map(
		([, funcion, valor]) => ({
			label: funcion ?? valor ?? '',
			type: funcion ? 'function' : 'variable'
		})
	);

export async function completar(contexto: CompletionContext): Promise<CompletionResult | null> {
	const { state, pos, explicit } = contexto;
	if (/String|Comment/.test(syntaxTree(state).resolveInner(pos, -1).name)) return null;
	const linea = state.doc.lineAt(pos);
	const antes = linea.text.slice(0, pos - linea.from);
	const escrito = /[\p{L}\p{N}_.]*$/u.exec(antes)?.[0] ?? '';
	const principio = escrito.slice(escrito.lastIndexOf('.') + 1);
	const dar = (options: Completion[]) =>
		options.length ? { from: pos - principio.length, options, validFor: PALABRA } : null;

	const importa = /^\s*from\s+([\p{L}\p{N}_.]+)\s+import\s/u.exec(antes)?.[1];
	if (importa === 'algoritmos')
		return dar(Object.keys(enCurso().ayuda).map((label) => ({ label, type: 'function' })));
	if (importa === 'algoritmos.variantes') return dar(define(variantes));
	if (importa) return dar(define(almacen.archivos[`${importa}.py`] ?? ''));
	if (/^\s*(from|import)\s+[\p{L}\p{N}_]*$/u.test(antes)) {
		const propios = Object.keys(almacen.archivos).filter(esCodigo).map(modulo);
		return dar([...propios, ...LIBRERIAS].map((label) => ({ label, type: 'namespace' })));
	}
	// Al poner un nombre nuevo no hay nada que proponer.
	if (/\b(def|class|as|for)\s+[\p{L}\p{N}_]*$/u.test(antes)) return null;
	const conPunto = escrito.includes('.');
	if (!/^[\p{L}_]/u.test(escrito) || (!conPunto && principio.length < 2 && !explicit)) return null;

	const deAqui = conPunto ? null : localCompletionSource(contexto);
	const propuestas = await enCurso().completar(escrito);
	const vistos = new Map<string, Completion>();
	for (const { nombre, clase, datos } of propuestas)
		vistos.set(nombre, { label: nombre, type: clase, detail: datos });
	for (const opcion of deAqui?.options ?? [])
		if (!vistos.has(opcion.label)) vistos.set(opcion.label, { ...opcion, boost: 1 });
	return dar([...vistos.values()]);
}
