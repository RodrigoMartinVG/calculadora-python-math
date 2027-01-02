<script lang="ts">
	import { mesa } from '#lib/laboratorio.svelte.ts';

	/** Lo que hay abajo en la página, para no taparlo cuando no hay teclado. */
	let { suelo = '0px' }: { suelo?: string } = $props();

	/** En un teléfono, encima del teclado: lo que más cuesta encontrar al escribir código. */
	const TECLAS = [
		['\t', 'Sangría'],
		['=', '='],
		['(', '('],
		[')', ')'],
		['"', '"'],
		[':', ':'],
		['[', '['],
		[']', ']'],
		['{', '{'],
		['}', '}'],
		['%', '%'],
		['*', '*'],
		['/', '/'],
		['_', '_'],
		['<', '<'],
		['>', '>'],
		['#', '#']
	] as const;

	/** Lo que tapa el teclado: al salir, la página no cambia de tamaño. Sin él, van sobre el suelo. */
	let tapado = $state(0);
	function medir() {
		const ventana = window.visualViewport;
		if (ventana) tapado = Math.max(0, innerHeight - ventana.height - ventana.offsetTop);
	}
	$effect(() => {
		const ventana = window.visualViewport;
		medir();
		ventana?.addEventListener('resize', medir);
		ventana?.addEventListener('scroll', medir);
		return () => {
			ventana?.removeEventListener('resize', medir);
			ventana?.removeEventListener('scroll', medir);
		};
	});
</script>

<div
	class="teclas"
	role="group"
	aria-label="Teclas para escribir código"
	style:bottom="max({tapado}px, {suelo})"
>
	{#each TECLAS as [texto, nombre] (nombre)}
		<!-- Al tocarla, el cursor sigue en el código. -->
		<button
			type="button"
			tabindex="-1"
			onpointerdown={(evento) => evento.preventDefault()}
			onclick={() => mesa.escribir?.(texto)}
		>
			{nombre}
		</button>
	{/each}
</div>

<style>
	.teclas {
		display: none;
	}
	@media (max-width: 62rem) and (pointer: coarse) {
		.teclas {
			position: fixed;
			z-index: 2;
			right: 0;
			left: 0;
			display: flex;
			gap: 0.25rem;
			padding: 0.35rem 0.5rem;
			overflow-x: auto;
			background: var(--lado);
			border-top: 1px solid var(--linea);
		}
	}
	button {
		flex: 1 0 auto;
		min-width: 2rem;
		padding: 0 0.5rem;
		font-family: var(--mono);
		font-weight: 400;
		background: var(--pieza);
	}
</style>
