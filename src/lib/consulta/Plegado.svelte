<script lang="ts">
	import ChevronRight from '@lucide/svelte/icons/chevron-right';
	import type { Ejemplo as Uno } from '#lib/server/consulta.ts';
	import { enlazar } from './enlaces.ts';
	import Ejemplo from './Ejemplo.svelte';

	/** Un ejemplo del que se ve el nombre, y lo demás al abrirlo. */
	interface Props {
		ejemplo: Uno;
		/** El nombre es código, y al lado se dice qué hace. */
		funcion?: boolean;
	}
	let { ejemplo, funcion = false }: Props = $props();
</script>

<details id={ejemplo.id}>
	<summary>
		<ChevronRight />
		<span>
			{#if funcion}
				<code>{ejemplo.titulo}</code>
				<span class="breve">{@html ejemplo.breve}</span>
			{:else}
				{ejemplo.titulo}
			{/if}
		</span>
	</summary>
	<div class="texto">{@html enlazar(ejemplo.texto)}</div>
	<Ejemplo {ejemplo} suelto />
</details>

<style>
	summary code {
		font-weight: 600;
	}
	.breve {
		margin-left: 0.5rem;
		color: var(--gris);
	}
	/* Abierto, la primera frase ya está en el texto. */
	details[open] .breve {
		display: none;
	}
	.texto {
		padding: 0.25rem 1rem 0.75rem;
	}
	.texto.texto :global(p) {
		margin: 0;
	}
	.texto.texto :global(:is(p + p, table)) {
		margin-top: 0.75rem;
	}
	.texto.texto :global(:is(th, td code)) {
		white-space: normal;
	}
	/* En una tabla estrecha pasa entero a la línea de abajo, y se parte solo si no cabe. */
	.texto.texto :global(td code) {
		display: inline-block;
		max-width: 100%;
		overflow-wrap: anywhere;
	}
	.texto.texto :global(:is(th, td)) {
		padding: 0.5rem 1rem 0.5rem 0;
	}
</style>
