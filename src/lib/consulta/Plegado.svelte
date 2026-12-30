<script lang="ts">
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
		{#if funcion}
			<code>{ejemplo.titulo}</code>
			<span>{@html ejemplo.breve}</span>
		{:else}
			{ejemplo.titulo}
		{/if}
	</summary>
	<div class="texto">{@html enlazar(ejemplo.texto)}</div>
	<Ejemplo {ejemplo} />
</details>

<style>
	details {
		border-top: 1px solid var(--linea);
		scroll-margin-top: 1rem;
	}
	details:last-of-type {
		border-bottom: 1px solid var(--linea);
	}
	details[open] {
		padding-bottom: 1.25rem;
	}
	summary {
		margin-left: 1.1rem;
		padding: 0.6rem 0;
		list-style-position: outside;
		cursor: pointer;
	}
	summary::marker {
		color: var(--tenue);
	}
	summary code {
		font-weight: 600;
	}
	summary span {
		margin-left: 0.75rem;
		color: var(--gris);
	}
	/* Abierto, la primera frase ya está en el texto. */
	details[open] summary span {
		display: none;
	}
	.texto.texto :global(p) {
		margin: 0 0 0.75rem;
	}
</style>
