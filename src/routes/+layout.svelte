<script lang="ts">
	import { resolve } from '$app/paths';
	import '@fontsource-variable/geist';
	import '@fontsource-variable/geist-mono';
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
	header,
	main {
		max-width: 70rem;
		margin: 0 auto;
		padding: 0 clamp(1.25rem, 4vw, 2.5rem);
	}
	header {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 1rem;
		height: 4.5rem;
	}
	a {
		font-weight: 600;
		text-decoration: none;
	}
	span {
		color: var(--gris);
		font-size: 0.9375rem;
	}
	main {
		padding-top: 1.5rem;
		padding-bottom: 5rem;
	}
</style>
