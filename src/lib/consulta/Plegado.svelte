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
	.texto.texto :global(p + p) {
		margin-top: 0.75rem;
	}
</style>
