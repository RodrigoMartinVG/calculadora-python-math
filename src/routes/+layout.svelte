<script lang="ts">
	import { resolve } from '$app/paths';
	import '@fontsource-variable/geist';
	import '@fontsource-variable/geist-mono';
	import '#lib/estilo.css';
	import { page } from '$app/state';
	import { onMount } from 'svelte';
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

	const enTour = $derived(page.route.id?.startsWith('/tour') ?? false);
	const enAprender = $derived(/^\/(aprender|fichas)/.test(page.route.id ?? ''));
	const enCalculadora = $derived(page.route.id === '/calculadora');
	const enLaboratorio = $derived(page.route.id === '/laboratorio');
	/** Una página del tour cabe en la pantalla sin bajar: no se le quita sitio con márgenes. */
	const justa = $derived(page.route.id === '/tour/[pagina]');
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
			<a class="inicio" href={resolve('/')}>Algoritmos</a>
			<a href={resolve('/tour')} class={['tour', { aqui: enTour }]}>Tour</a>
			<a href={resolve('/aprender')} class={{ aqui: enAprender }}>Aprender</a>
			<a href={resolve('/calculadora')} class={{ aqui: enCalculadora }}>Calculadora</a>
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

	<main class={{ justa }}>{@render children()}</main>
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
	/* Donde no cabe todo en una línea, los enlaces van en la suya. */
	@media (max-width: 52rem) {
		header {
			flex-wrap: wrap;
			gap: 0;
			height: auto;
			padding: 0.25rem 0.5rem;
		}
		/* Parte la línea: lo que va después empieza en otra. */
		header::before {
			flex-basis: 100%;
			order: 1;
			content: '';
		}
		nav {
			display: contents;
		}
		.inicio {
			margin-left: 0;
			padding: 0.2rem 0.5rem;
		}
		.equipo {
			margin-left: auto;
		}
		a:not(.inicio) {
			display: grid;
			flex: 1 1 auto;
			order: 2;
			place-items: center;
			min-height: 2.5rem;
			padding: 0 0.25rem;
			/* La mayor con la que caben los cinco. */
			font-size: min((100vw - 4rem) / 21.2, 1rem);
		}
	}
	/* En el laboratorio la cabecera no se va al bajar, y cada línea es una menos de código. */
	@media (min-width: 22rem) and (max-width: 34rem) {
		.ventana > header {
			flex-wrap: nowrap;
			padding: 0.25rem 0.35rem;
		}
		.ventana > header::before,
		.ventana .tour,
		.ventana .inicio {
			display: none;
		}
		.ventana a:not(.inicio) {
			order: 0;
			min-height: 2.75rem;
			padding: 0 0.15rem;
			font-size: min((100vw - 7rem) / 19, 1rem);
		}
		.ventana .equipo {
			gap: 0;
		}
		.ventana .buscar {
			justify-content: center;
			width: 2.5rem;
			padding: 0;
			color: var(--texto);
			background: none;
			border-color: transparent;
		}
		.ventana .buscar span {
			position: absolute;
			clip-path: inset(50%);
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
	.justa {
		padding-block: 1.25rem 1.5rem;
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
	/* En papel, lo que hay en la página y entero. */
	@media print {
		header {
			display: none;
		}
		main {
			max-width: none;
			padding: 0;
		}
		.ventana {
			display: block;
			height: auto;
		}
	}
</style>
