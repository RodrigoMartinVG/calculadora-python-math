<script lang="ts">
	import { resolve } from '$app/paths';
	import '@fontsource-variable/geist';
	import '@fontsource-variable/geist-mono';
	import '#lib/estilo.css';
	import { page } from '$app/state';
	import { onMount } from 'svelte';
	import { almacen } from '#lib/almacen.svelte.ts';
	import { enCurso } from '#lib/python/cuaderno.svelte.ts';
	import { aparte } from '#lib/python/aparte.svelte.ts';
	import { python as deFichas } from '#lib/python/python.svelte.ts';

	let { children } = $props();

	const enAprender = $derived(/^\/(aprender|fichas)/.test(page.route.id ?? ''));
	const enLaboratorio = $derived(page.route.id === '/laboratorio');
	const enConsulta = $derived(page.route.id?.startsWith('/consulta') ?? false);
	const python = $derived(enLaboratorio ? enCurso().python : enConsulta ? aparte : deFichas);
	onMount(() => almacen.abrir());
</script>

<!-- El laboratorio ocupa la ventana entera, y cada zona se desplaza por su cuenta. -->
<div class={{ ventana: enLaboratorio }}>
	<header>
		<nav aria-label="Principal">
			<a class="inicio" href={resolve('/')}>Algoritmos</a>
			<a href={resolve('/aprender')} class={{ aqui: enAprender }}>Aprender</a>
			<a href={resolve('/laboratorio')} class={{ aqui: enLaboratorio }}>Laboratorio</a>
			<a href={resolve('/consulta')} class={{ aqui: enConsulta }}>Consulta</a>
		</nav>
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
</div>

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
	/* En un teléfono, los enlaces ocupan todo el ancho. Lo que se ejecuta ya dice cómo va Python. */
	@media (max-width: 34rem) {
		nav {
			flex: 1;
			gap: 0.5rem;
			justify-content: space-between;
			font-size: clamp(0.8125rem, 4vw, 1rem);
		}
		span {
			position: absolute;
			clip-path: inset(50%);
		}
	}
	main {
		padding-top: 1.5rem;
		padding-bottom: 5rem;
	}
	.ventana {
		display: grid;
		grid-template-rows: auto minmax(0, 1fr);
		grid-template-columns: minmax(0, 1fr);
		height: 100dvh;
	}
	.ventana > header,
	.ventana > main {
		width: 100%;
		max-width: none;
	}
	.ventana > header {
		height: 3rem;
		padding: 0 1.25rem;
		border-bottom: 1px solid var(--linea);
	}
	.ventana > main {
		padding: 0;
	}
</style>
