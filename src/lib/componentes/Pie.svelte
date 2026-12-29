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
		justify-content: space-between;
		gap: 0.5rem 1.5rem;
		margin-top: 4rem;
		padding-top: 1.25rem;
		border-top: 1px solid var(--linea);
	}
	footer :global(a) {
		color: var(--gris);
		text-decoration: none;
	}
	footer :global(a:is(:hover, .sigue)) {
		color: var(--texto);
	}
	footer :global(.sigue) {
		font-weight: 500;
	}
</style>
