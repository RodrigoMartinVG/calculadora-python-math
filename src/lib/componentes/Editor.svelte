<script lang="ts">
	import { defaultKeymap, history, historyKeymap, indentWithTab } from '@codemirror/commands';
	import { python } from '@codemirror/lang-python';
	import { bracketMatching, indentUnit, syntaxHighlighting } from '@codemirror/language';
	import { EditorState } from '@codemirror/state';
	import { EditorView, keymap, lineNumbers } from '@codemirror/view';
	import { classHighlighter } from '@lezer/highlight';
	import { onMount } from 'svelte';

	interface Props {
		codigo: string;
		etiqueta: string;
		alCambiar: (codigo: string) => void;
		/** Con Mayúsculas + Intro se ejecuta y se sigue; con Ctrl o Cmd + Intro, sin moverse. */
		alEjecutar?: (seguir: boolean) => void;
	}
	let { codigo, etiqueta, alCambiar, alEjecutar }: Props = $props();

	let caja: HTMLDivElement;
	let vista: EditorView | undefined;

	const ejecutar = (seguir: boolean) => () => {
		alEjecutar?.(seguir);
		return !!alEjecutar;
	};

	export function enfocar() {
		vista?.focus();
	}

	onMount(() => {
		vista = new EditorView({
			parent: caja,
			state: EditorState.create({
				doc: codigo,
				extensions: [
					lineNumbers(),
					history(),
					bracketMatching(),
					indentUnit.of('    '),
					python(),
					syntaxHighlighting(classHighlighter),
					keymap.of([
						{ key: 'Shift-Enter', run: ejecutar(true) },
						{ key: 'Mod-Enter', run: ejecutar(false) },
						{ key: 'Ctrl-Enter', run: ejecutar(false) }, // en un Mac, Mod es solo Cmd
						...defaultKeymap,
						...historyKeymap,
						indentWithTab
					]),
					EditorView.contentAttributes.of(() => ({
						'aria-label': etiqueta,
						'aria-description': 'Para salir con el teclado, Escape y después Tab.'
					})),
					EditorView.updateListener.of((cambio) => {
						if (cambio.docChanged) alCambiar(cambio.state.doc.toString());
					})
				]
			})
		});
		return () => vista?.destroy();
	});

	// La etiqueta de un bloque del laboratorio cambia al añadir otro antes.
	$effect(() => {
		if (etiqueta) vista?.dispatch({});
	});

	// Cuando el código cambia desde fuera, como al volver al inicial.
	$effect(() => {
		const nuevo = codigo;
		if (vista && nuevo !== vista.state.doc.toString()) {
			vista.dispatch({ changes: { from: 0, to: vista.state.doc.length, insert: nuevo } });
		}
	});
</script>

<div bind:this={caja}></div>

<style>
	div :global(.cm-editor) {
		border: 1px solid var(--tenue);
		border-radius: 6px;
		font-size: 0.9375rem;
	}
	div :global(.cm-editor.cm-focused) {
		outline: 2px solid var(--acento);
	}
	div :global(.cm-scroller) {
		font-family: var(--mono);
		line-height: 1.7;
		padding: 0.5rem 0;
	}
	div :global(.cm-gutters) {
		background: var(--fondo); /* tapa el código al desplazarlo */
		border: 0;
		border-radius: 6px;
		color: var(--gris);
	}
	div :global(.cm-content) {
		caret-color: var(--texto);
	}
	div :global(.cm-matchingBracket) {
		background: var(--tinte);
	}
</style>
