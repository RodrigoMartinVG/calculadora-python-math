<script lang="ts">
	import type { Snippet } from 'svelte';

	// Los enlaces para ir atrás y adelante. El principal lleva la clase «sigue».
	let { children }: { children: Snippet } = $props();
</script>

<footer>{@render children()}</footer>

<style>
	footer {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		justify-content: space-between;
		gap: 0.5rem;
		margin-top: 4rem;
		padding-top: 1.25rem;
		border-top: 1px solid var(--linea);
	}
	footer :global(a) {
		padding: 0.5rem 1rem;
		font-size: 0.9375rem;
		color: var(--gris);
		text-decoration: none;
		border: 1px solid var(--linea);
		border-radius: 6px;
	}
	footer :global(a:is(:hover, .sigue)) {
		color: var(--texto);
	}
	footer :global(a:hover) {
		border-color: var(--tenue);
	}
	footer :global(.sigue) {
		font-weight: 500;
		background: var(--pieza);
	}
	footer :global(.duda) {
		border-color: transparent;
	}
	/* En un teléfono, atrás y adelante en la misma fila. */
	@media (max-width: 34rem) {
		footer :global(.duda) {
			order: 1;
			flex-basis: 100%;
			text-align: center;
		}
	}
</style>
