<script lang="ts">
	import FileText from '@lucide/svelte/icons/file-text';
	import type { Archivos } from '#lib/almacen.svelte.ts';

	/** Los archivos que vienen con un código, y lo que tienen dentro. */
	let { archivos }: { archivos: Archivos } = $props();
</script>

<div>
	{#each Object.entries(archivos) as [nombre, contenido] (nombre)}
		<figure>
			<figcaption class="nota"><FileText /><code>{nombre}</code></figcaption>
			<pre>{contenido}</pre>
		</figure>
	{/each}
</div>

<style>
	div {
		display: flex;
		flex-wrap: wrap;
		gap: 0.75rem 2.5rem;
		padding: 0.75rem 1rem;
		border-bottom: 1px solid var(--linea);
	}
	figure {
		margin: 0;
	}
	figcaption {
		display: flex;
		gap: 0.4rem;
		align-items: center;
		margin-bottom: 0.25rem;
		font-size: 0.875rem;
	}
	pre {
		margin: 0;
		font: 0.9375rem/1.6 var(--mono);
		white-space: pre-wrap;
		overflow-wrap: anywhere;
	}
</style>
