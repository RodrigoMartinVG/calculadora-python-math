<script lang="ts">
	import { resolve } from '$app/paths';
	import '#lib/estilo.css';
	import { python } from '#lib/python/python.svelte.ts';

	let { children } = $props();
</script>

<header>
	<a href={resolve('/')}>Algoritmos</a>
	<span role="status">
		{#if python.estado === 'cargando'}
			Preparando Python…
		{:else if python.estado === 'listo'}
			Python {python.version}
		{:else if python.estado === 'fallo'}
			Python no se pudo cargar
		{/if}
	</span>
</header>

<main>{@render children()}</main>

<style>
	header {
		display: flex;
		justify-content: space-between;
		gap: 1rem;
		padding: 0.75rem 1.25rem;
		border-bottom: 1px solid var(--linea);
	}
	a {
		font-weight: 650;
		color: inherit;
		text-decoration: none;
	}
	span {
		color: var(--suave);
		font-size: 0.9375rem;
	}
	main {
		max-width: 46rem;
		margin: 0 auto;
		padding: 2rem 1.25rem 4rem;
	}
</style>
