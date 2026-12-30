<script lang="ts">
	import type { Snippet } from 'svelte';
	import { page } from '$app/state';

	/** El nombre de la página. En el laboratorio, el título principal ya es el del cuaderno. */
	let { children }: { children: Snippet } = $props();
	const etiqueta = $derived(page.route.id === '/laboratorio' ? 'h2' : 'h1');
</script>

<svelte:element this={etiqueta} class="titulo">{@render children()}</svelte:element>

<style>
	.titulo {
		margin: 0;
	}
	.titulo > :global(.lucide-icon) {
		width: 0.85em;
		height: 0.85em;
		margin-right: 0.4em;
		vertical-align: -0.08em;
		color: var(--acento);
	}
	.titulo :global(code) {
		font-size: 0.875em;
		overflow-wrap: anywhere;
	}
</style>
