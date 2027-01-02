<script lang="ts">
	import {
		acceptCompletion,
		autocompletion,
		closeBrackets,
		closeBracketsKeymap,
		closeCompletion,
		moveCompletionSelection,
		selectedCompletion,
		startCompletion,
		type CompletionSource
	} from '@codemirror/autocomplete';
	import {
		defaultKeymap,
		history,
		historyKeymap,
		indentMore,
		indentWithTab
	} from '@codemirror/commands';
	import { python } from '@codemirror/lang-python';
	import {
		bracketMatching,
		indentOnInput,
		indentUnit,
		syntaxHighlighting,
		syntaxTree
	} from '@codemirror/language';
	import { EditorState, Prec } from '@codemirror/state';
	import { EditorView, keymap, lineNumbers } from '@codemirror/view';
	import { classHighlighter } from '@lezer/highlight';
	import { onMount } from 'svelte';

	interface Props {
		codigo: string;
		etiqueta: string;
		alCambiar: (codigo: string) => void;
		/** Con Mayúsculas + Intro se ejecuta y se sigue; con Ctrl o Cmd + Intro, sin moverse. */
		alEjecutar?: (seguir: boolean) => void;
		/** Lo que se propone mientras se escribe. */
		completar?: CompletionSource;
		/** Para los archivos que son datos y no código. */
		plano?: boolean;
		/** Al entrar el cursor da cómo escribir en él desde fuera, y al salir, null. */
		alEntrar?: (escribir: ((texto: string) => void) | null) => void;
		/** El nombre en el que está el cursor, como `math.gcd`. En un texto o un comentario, nada. */
		alMover?: (palabra: string) => void;
	}
	let {
		codigo,
		etiqueta,
		alCambiar,
		alEjecutar,
		completar,
		plano = false,
		alEntrar,
		alMover
	}: Props = $props();

	/** Sin las comillas triples: cerrarlas de golpe deja dos de más al escribir las del final. */
	const CIERRAN = EditorState.languageData.of(() => [
		{
			closeBrackets: {
				brackets: ['(', '[', '{', "'", '"'],
				stringPrefixes: ['f', 'F', 'r', 'R', 'b', 'B']
			}
		}
	]);

	let caja: HTMLDivElement;
	let vista: EditorView | undefined;

	const ejecutar = (seguir: boolean) => () => {
		alEjecutar?.(seguir);
		return !!alEjecutar;
	};

	/** Intro acepta lo propuesto. Si no cambiaría nada, porque ya está entero, es una línea nueva. */
	function aceptar(vista: EditorView) {
		const { label = '', apply } = selectedCompletion(vista.state) ?? {};
		const { head } = vista.state.selection.main;
		const escrito = vista.state.sliceDoc(Math.max(0, head - label.length), head);
		return (escrito !== label || !!apply) && acceptCompletion(vista);
	}
	const teclas = keymap.of([
		{ key: 'Tab', run: acceptCompletion },
		{ key: 'Enter', run: aceptar },
		{ key: 'ArrowDown', run: moveCompletionSelection(true) },
		{ key: 'ArrowUp', run: moveCompletionSelection(false) },
		{ key: 'Escape', run: closeCompletion },
		{ key: 'Ctrl-Space', run: startCompletion }
	]);

	export function enfocar() {
		vista?.focus();
	}

	/** Un tabulador añade una sangría; lo demás se escribe donde está el cursor. */
	let dentro = false;
	function escribir(texto: string) {
		if (!vista) return;
		if (texto === '\t') indentMore(vista);
		else vista.dispatch(vista.state.replaceSelection(texto));
	}

	/** `math.gcd` con el cursor en `gcd`, y `math` con el cursor en `math`. */
	function palabraEn(estado: EditorState) {
		const { head } = estado.selection.main;
		if (/String|Comment/.test(syntaxTree(estado).resolveInner(head, -1).name)) return '';
		const { text, from } = estado.doc.lineAt(head);
		const antes = /[\w.]*$/.exec(text.slice(0, head - from))?.[0] ?? '';
		const despues = /^\w*/.exec(text.slice(head - from))?.[0] ?? '';
		return antes + despues;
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
					plano ? [] : closeBrackets(),
					indentUnit.of('    '),
					// «else:» vuelve solo a la altura de su «if».
					plano ? [] : [Prec.high(CIERRAN), python(), indentOnInput()],
					completar
						? [
								Prec.highest(teclas),
								EditorState.phrases.of({ Completions: 'Cómo puede seguir' }),
								autocompletion({
									override: [completar],
									defaultKeymap: false,
									icons: false,
									interactionDelay: 0
								})
							]
						: [],
					syntaxHighlighting(classHighlighter),
					keymap.of([
						{ key: 'Shift-Enter', run: ejecutar(true) },
						{ key: 'Mod-Enter', run: ejecutar(false) },
						{ key: 'Ctrl-Enter', run: ejecutar(false) }, // en un Mac, Mod es solo Cmd
						...closeBracketsKeymap,
						...defaultKeymap,
						...historyKeymap,
						indentWithTab
					]),
					EditorView.contentAttributes.of(() => ({
						'aria-label': etiqueta,
						// Se puede entrar con el teclado igual, pero así consta: dentro hay algo que se desplaza.
						tabindex: '0',
						'aria-description': 'Para salir con el teclado, Escape y después Tab.'
					})),
					EditorView.updateListener.of((cambio) => {
						if (cambio.docChanged) alCambiar(cambio.state.doc.toString());
						if (cambio.focusChanged) {
							dentro = cambio.view.hasFocus;
							alEntrar?.(dentro ? escribir : null);
						}
						if (cambio.view.hasFocus && (cambio.selectionSet || cambio.focusChanged))
							alMover?.(palabraEn(cambio.state));
					})
				]
			})
		});
		return () => {
			if (dentro) alEntrar?.(null); // lo quitan con el cursor dentro
			vista?.destroy();
		};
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
		font-size: var(--codigo, 0.9375rem);
	}
	/* Su borde y su foco los pone la pieza en la que está. */
	div :global(.cm-editor.cm-focused) {
		outline: 0;
	}
	div :global(.cm-scroller) {
		font-family: var(--mono);
		line-height: 1.7;
		padding: 0.5rem 0;
	}
	div :global(.cm-gutters) {
		background: var(--pieza); /* tapa el código al desplazarlo */
		border: 0;
		border-radius: 8px;
		color: var(--gris);
	}
	div :global(.cm-lineNumbers .cm-gutterElement) {
		padding: 0 0.6rem 0 0.75rem;
	}
	div :global(.cm-content) {
		caret-color: var(--texto);
	}
	div :global(.cm-tooltip.cm-tooltip-autocomplete) {
		background: var(--pieza);
		border: 1px solid var(--tenue);
		border-radius: 6px;
	}
	div :global(.cm-tooltip.cm-tooltip-autocomplete > ul) {
		font: 0.875rem/1.6 var(--mono);
		max-width: min(36rem, calc(100vw - 2rem));
		border-radius: 5px;
	}
	div :global(.cm-tooltip.cm-tooltip-autocomplete > ul > li) {
		display: flex;
		gap: 0.75rem;
		padding: 0.15rem 0.75rem;
	}
	div :global(.cm-tooltip.cm-tooltip-autocomplete > ul > li[aria-selected]) {
		background: var(--tinte);
		color: var(--texto);
	}
	div :global(.cm-completionMatchedText) {
		font-weight: 600;
		text-decoration: none;
	}
	/* Lo que no cabe se corta. El nombre se ve siempre entero. */
	div :global(.cm-completionDetail) {
		overflow: hidden;
		margin: 0;
		font: 0.8125rem/1.72 var(--letra);
		text-overflow: ellipsis;
		color: var(--gris);
	}
	/* Lo que pide una función, al elegirla. */
	div :global(.cm-tooltip.cm-completionInfo) {
		width: max-content;
		max-width: min(24rem, calc(100vw - 2rem));
		margin: 0;
		padding: 0.3rem 0.75rem;
		font: 0.8125rem/1.6 var(--mono);
		color: var(--gris);
		background: var(--pieza);
		border: 1px solid var(--tenue);
		border-radius: 6px;
	}
	/* Si no cabe al lado, taparía la lista. */
	div :global(.cm-completionInfo-left-narrow),
	div :global(.cm-completionInfo-right-narrow) {
		display: none;
	}
	div :global(.cm-matchingBracket) {
		background: var(--tinte);
	}
</style>
