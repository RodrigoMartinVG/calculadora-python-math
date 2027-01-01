<script lang="ts">
	import { resolve } from '$app/paths';
	import '@fontsource-variable/geist';
	import '@fontsource-variable/geist-mono';
	import '#lib/estilo.css';
	import { page } from '$app/state';
	import { onMount } from 'svelte';
	import House from '@lucide/svelte/icons/house';
	import Moon from '@lucide/svelte/icons/moon';
	import Search from '@lucide/svelte/icons/search';
	import Sun from '@lucide/svelte/icons/sun';
	import { almacen } from '#lib/almacen.svelte.ts';
	import Buscar from '#lib/componentes/Buscar.svelte';
	import Estado from '#lib/componentes/Estado.svelte';
	import { mesa } from '#lib/laboratorio.svelte.ts';
	import { tema } from '#lib/tema.svelte.ts';
	import { enMac } from '#lib/texto.ts';

	let { children } = $props();

	const enAprender = $derived(/^\/(aprender|fichas)/.test(page.route.id ?? ''));
	const enLaboratorio = $derived(page.route.id === '/laboratorio');
	const enConsulta = $derived(page.route.id?.startsWith('/consulta') ?? false);
	/** Al construir la web no se sabe qué tema tiene cada equipo. */
	let abierta = $state(false);
	onMount(() => {
		almacen.abrir();
		abierta = true;
	});

	function atajo(evento: KeyboardEvent) {
		if (evento.key.toLowerCase() !== 'k' || !(evento.metaKey || evento.ctrlKey) || evento.altKey)
			return;
		evento.preventDefault();
		evento.stopPropagation();
		mesa.buscando = true;
	}
</script>

<svelte:window onkeydowncapture={atajo} />

<!-- El laboratorio ocupa la ventana entera, y cada zona se desplaza por su cuenta. -->
<div class={{ ventana: enLaboratorio }}>
	<header>
		<nav aria-label="Principal">
			<a class="inicio" href={resolve('/')}><House /><span>Algoritmos</span></a>
			<a href={resolve('/aprender')} class={{ aqui: enAprender }}>Aprender</a>
			<a href={resolve('/laboratorio')} class={{ aqui: enLaboratorio }}>Laboratorio</a>
			<a href={resolve('/consulta')} class={{ aqui: enConsulta }}>Consulta</a>
		</nav>
		<div class="equipo">
			<Estado />
			{#if abierta}
				<button
					type="button"
					class="buscar"
					aria-keyshortcuts="Control+K Meta+K"
					onclick={() => (mesa.buscando = true)}
				>
					<Search /><span>Buscar</span> <kbd class="etiqueta">{enMac() ? '⌘ K' : 'Ctrl K'}</kbd>
				</button>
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
{#if mesa.buscando}<Buscar alCerrar={() => (mesa.buscando = false)} />{/if}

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
	.buscar {
		min-height: 2rem;
		padding: 0 0.35rem 0 0.6rem;
		font-size: 0.875rem;
		font-weight: 400;
		color: var(--gris);
		background: var(--pieza);
	}
	.inicio > :global(.lucide-icon) {
		display: none;
	}
	/* En un teléfono, los enlaces ocupan casi todo: el inicio y la búsqueda son un icono. */
	@media (max-width: 34rem) {
		header {
			gap: 0;
			padding: 0 0.5rem;
		}
		nav {
			flex: 1;
			gap: 0;
			justify-content: space-between;
			/* La mayor con la que caben los tres, desde 320 píxeles. */
			font-size: min((100vw - 9.75rem) / 13.6, 1rem);
		}
		a {
			padding: 0.35rem 0.3rem;
		}
		.inicio {
			display: grid;
			place-items: center;
			width: 2.25rem;
			height: 2.75rem;
			margin-left: 0;
			padding: 0;
		}
		.inicio > :global(.lucide-icon) {
			display: block;
		}
		.inicio span,
		.buscar span,
		.buscar kbd {
			position: absolute;
			width: 1px;
			height: 1px;
			overflow: hidden;
			clip-path: inset(50%);
		}
		.buscar {
			justify-content: center;
			width: 2.25rem;
			min-height: 2.75rem;
			padding: 0;
			color: var(--texto);
			background: none;
			border-color: transparent;
		}
		.equipo {
			gap: 0;
		}
	}
	@media (pointer: coarse) {
		kbd {
			display: none;
		}
		.buscar {
			min-height: 2.75rem;
			padding: 0 0.75rem;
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
