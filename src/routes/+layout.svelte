<script lang="ts">
	import { resolve } from '$app/paths';
	import '@fontsource-variable/geist';
	import '@fontsource-variable/geist-mono';
	import '#lib/estilo.css';
	import { page } from '$app/state';
	import { onMount } from 'svelte';
	import { almacen } from '#lib/almacen.svelte.ts';
	import { python } from '#lib/python/python.svelte.ts';

	let { children } = $props();

	const enAprender = $derived(/^\/(aprender|fichas)/.test(page.route.id ?? ''));
	onMount(() => almacen.abrir());
</script>

<header>
	<nav aria-label="Principal">
		<a class="inicio" href={resolve('/')}>Algoritmos</a>
		<a href={resolve('/aprender')} class={{ aqui: enAprender }}>Aprender</a>
	</nav>
	<span role="status" class={python.estado}>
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
	nav {
		display: flex;
		gap: 1.5rem;
	}
	a {
		color: var(--gris);
		text-decoration: none;
	}
	a:hover,
	.aqui,
	.inicio {
		color: var(--texto);
	}
	.inicio {
		font-weight: 600;
	}
	span {
		color: var(--gris);
		font-size: 0.9375rem;
	}
	/* En un teléfono, la versión de Python no cabe junto a los enlaces. */
	@media (max-width: 34rem) {
		.listo {
			position: absolute;
			clip-path: inset(50%);
		}
	}
	main {
		padding-top: 1.5rem;
		padding-bottom: 5rem;
	}
</style>
