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
	}
	let { codigo, etiqueta, alCambiar }: Props = $props();

	let caja: HTMLDivElement;
	let vista: EditorView | undefined;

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
					keymap.of([...defaultKeymap, ...historyKeymap, indentWithTab]),
					EditorView.contentAttributes.of({ 'aria-label': etiqueta }),
					EditorView.updateListener.of((cambio) => {
						if (cambio.docChanged) alCambiar(cambio.state.doc.toString());
					})
				]
			})
		});
		return () => vista?.destroy();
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
		background: var(--panel);
		border: 1px solid var(--linea);
		border-radius: 8px;
		font-size: 0.98rem;
	}
	div :global(.cm-editor.cm-focused) {
		outline: 2px solid var(--tinta);
	}
	div :global(.cm-scroller) {
		font-family: var(--mono);
		line-height: 1.6;
		padding: 0.4rem 0;
	}
	div :global(.cm-gutters) {
		background: none;
		border: 0;
		color: var(--suave);
	}
	div :global(.cm-content) {
		caret-color: var(--texto);
	}
	div :global(.cm-matchingBracket) {
		background: var(--marca);
	}
</style>
