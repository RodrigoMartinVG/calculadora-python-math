<script lang="ts">
	import { resolve } from '$app/paths';
	import '@fontsource-variable/geist';
	import '@fontsource-variable/geist-mono';
	import '#lib/estilo.css';
	import { page } from '$app/state';
	import { onMount } from 'svelte';
	import Moon from '@lucide/svelte/icons/moon';
	import Sun from '@lucide/svelte/icons/sun';
	import { almacen } from '#lib/almacen.svelte.ts';
	import { enCurso } from '#lib/python/cuaderno.svelte.ts';
	import { aparte } from '#lib/python/aparte.svelte.ts';
	import { python as deFichas } from '#lib/python/python.svelte.ts';
	import { tema } from '#lib/tema.svelte.ts';

	let { children } = $props();

	const enAprender = $derived(/^\/(aprender|fichas)/.test(page.route.id ?? ''));
	const enLaboratorio = $derived(page.route.id === '/laboratorio');
	const enConsulta = $derived(page.route.id?.startsWith('/consulta') ?? false);
	const python = $derived(enLaboratorio ? enCurso().python : enConsulta ? aparte : deFichas);
	const trabajando = $derived(enLaboratorio && python.estado === 'listo' && enCurso().ocupado);
	/** Al construir la web no se sabe qué tema tiene cada equipo. */
	let abierta = $state(false);
	onMount(() => {
		almacen.abrir();
		abierta = true;
	});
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
		<div class="equipo">
			<span role="status" class={['python', python.estado, { trabajando }]}>
				{#if python.estado === 'cargando'}
					Preparando Python…
				{:else if python.estado === 'listo'}
					Python {python.version}
				{:else if python.estado === 'fallo'}
					Python no se pudo cargar
				{/if}
			</span>
			{#if abierta}
				{const nombre = $derived(tema.oscuro ? 'Tema claro' : 'Tema oscuro')}
				<button
					type="button"
					class="icono"
					aria-label={nombre}
					title={nombre}
					onclick={() => tema.cambiar()}
				>
					{#if tema.oscuro}<Sun />{:else}<Moon />{/if}
				</button>
			{/if}
		</div>
	</header>

	<main>{@render children()}</main>
</div>

<style>
	header {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 1rem;
		height: 3.25rem;
		padding: 0 1.25rem;
		background: var(--lado);
		border-bottom: 1px solid var(--linea);
	}
	nav {
		display: flex;
		gap: 0.25rem;
		align-items: center;
	}
	a {
		padding: 0.2rem 0.7rem;
		color: var(--gris);
		text-decoration: none;
		border: 1px solid transparent;
		border-radius: 6px;
	}
	a:hover,
	.inicio {
		color: var(--texto);
	}
	.inicio {
		margin-left: -0.7rem;
		font-weight: 600;
	}
	.aqui {
		color: var(--acento);
		background: var(--tinte);
		border-color: color-mix(in srgb, var(--acento), transparent 65%);
	}
	.aqui:hover {
		color: var(--acento);
	}
	.equipo {
		display: flex;
		gap: 0.5rem;
		align-items: center;
		min-height: 2rem;
	}
	.python:not(.apagado) {
		display: flex;
		gap: 0.5rem;
		align-items: center;
		padding: 0.1rem 0.7rem;
		font-size: 0.875rem;
		color: var(--gris);
		border: 1px solid var(--linea);
		border-radius: 6px;
	}
	/* Cómo está Python: gris mientras se prepara, verde si espera y azul si trabaja. */
	.python:not(.apagado)::before {
		width: 0.5rem;
		height: 0.5rem;
		background: var(--tenue);
		border-radius: 50%;
		content: '';
	}
	.python.listo::before {
		background: var(--bien);
	}
	.python.trabajando::before {
		background: var(--acento);
	}
	.python.fallo::before {
		background: var(--mal);
	}
	/* En un teléfono, los enlaces ocupan casi todo. Lo que se ejecuta ya dice cómo va Python. */
	@media (max-width: 34rem) {
		header {
			gap: 0;
			padding: 0 0.5rem;
		}
		nav {
			flex: 1;
			gap: 0;
			justify-content: space-between;
			/* La mayor con la que caben los cuatro, desde 320 píxeles. */
			font-size: min((100vw - 6.75rem) / 18.6, 1rem);
		}
		a {
			padding: 0.35rem 0.3rem;
		}
		.inicio {
			margin-left: 0;
		}
		.python.python {
			position: absolute;
			width: 1px;
			height: 1px;
			padding: 0;
			overflow: hidden;
			clip-path: inset(50%);
		}
	}
	main {
		max-width: 70rem;
		margin: 0 auto;
		padding: 2.5rem clamp(1.25rem, 4vw, 2.5rem) 5rem;
	}
	.ventana {
		display: grid;
		grid-template-rows: auto minmax(0, 1fr);
		grid-template-columns: minmax(0, 1fr);
		height: 100dvh;
	}
	.ventana > main {
		width: 100%;
		max-width: none;
		padding: 0;
	}
</style>
