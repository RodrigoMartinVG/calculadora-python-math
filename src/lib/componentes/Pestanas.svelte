<script lang="ts" generics="T extends string | null">
	import type { Snippet } from 'svelte';

	interface Props {
		etiqueta: string;
		opciones: { id: T; texto: string; codigo?: boolean }[];
		elegida: T;
		alElegir: (id: T) => void;
		/** Lo que va al final de la fila, como un botón para añadir. */
		children?: Snippet;
	}
	let { etiqueta, opciones, elegida, alElegir, children }: Props = $props();
</script>

<nav aria-label={etiqueta}>
	{#each opciones as { id, texto, codigo } (id)}
		<button
			type="button"
			class={{ codigo }}
			aria-current={id === elegida ? 'true' : undefined}
			onclick={() => alElegir(id)}
		>
			{texto}
		</button>
	{/each}
	{@render children?.()}
</nav>

<style>
	nav {
		display: flex;
		gap: 1.5rem;
		margin-bottom: 1.5rem;
		overflow-x: auto;
		border-bottom: 1px solid var(--linea);
	}
	nav :global(button) {
		flex: none;
		padding: 0;
		color: var(--gris);
		font-weight: 400;
		border: 0;
		border-bottom: 2px solid transparent;
		border-radius: 0;
	}
	nav :global(button:hover:not(:disabled)) {
		color: var(--texto);
		border-color: transparent;
	}
	nav button[aria-current] {
		color: var(--texto);
		font-weight: 500;
		border-color: var(--texto);
	}
	.codigo {
		font-family: var(--mono);
		font-size: 0.875rem;
	}
	nav :global(:focus-visible) {
		outline-offset: -2px;
	}
</style>
