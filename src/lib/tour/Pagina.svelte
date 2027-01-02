<script lang="ts">
	import { onMount, tick, untrack } from 'svelte';
	import { resolve } from '$app/paths';
	import { page } from '$app/state';
	import { almacen } from '#lib/almacen.svelte.ts';
	import Teclas from '#lib/componentes/Teclas.svelte';
	import { direccion } from '#lib/consulta/enlaces.ts';
	import { mesa } from '#lib/laboratorio.svelte.ts';
	import { aparte } from '#lib/python/aparte.svelte.ts';
	import Tarea from './Tarea.svelte';
	import type { Pagina } from './tour.ts';

	/** Una página del tour: la idea, su código y lo que hay que hacer. */
	let { pagina }: { pagina: Pagina } = $props();

	/** Hasta que se abre en el navegador no se sabe qué tarea pide la dirección: `/tour/nombres#2`. */
	let abierta = $state(false);
	const numero = $derived.by(() => {
		const pedido = abierta ? Number(page.url.hash.slice(1)) : 1;
		return pagina.tareas[pedido - 1] ? pedido : 1;
	});

	onMount(() => {
		almacen.abrir();
		aparte.encender();
		abierta = true;
	});

	let hoja: HTMLDivElement;
	/** Al pasar a otra tarea desaparece lo que se pulsó: se sigue en lo que hay que hacer. */
	let antes = 0;
	$effect(() => {
		const ahora = abierta ? numero : 0;
		untrack(() => {
			if (antes && antes !== ahora)
				tick().then(() => {
					const suya = hoja.querySelector<HTMLElement>('.ahora [tabindex="-1"]');
					suya?.focus({ preventScroll: true });
					suya?.scrollIntoView({ block: 'nearest' });
				});
			antes = ahora;
		});
	});
</script>

{#snippet explicacion()}
	{@html pagina.texto}
	{#if pagina.mas}
		<p class="mas">
			Más a fondo:
			{#if pagina.mas.ficha}
				<a href={resolve('/fichas/[ficha]/[paso]', { ficha: pagina.mas.ruta, paso: 'a-mano' })}>
					{pagina.mas.texto}
				</a>, en Aprender
			{:else}
				<a href={direccion(pagina.mas.ruta)}>{pagina.mas.texto}</a>, en Consulta
			{/if}
		</p>
	{/if}
{/snippet}

<div class="pagina" bind:this={hoja}>
	<div class="idea">
		<h1>{pagina.titulo}</h1>
		<p class="lema">{@html pagina.idea}</p>
		{#if numero === 1}{@render explicacion()}
		{:else}
			<!-- Habla del código de la primera tarea, y aquí hay otro. -->
			<details>
				<summary>Repasar la explicación</summary>
				{@render explicacion()}
			</details>
		{/if}
	</div>
	{#key numero}<Tarea {pagina} {numero} />{/key}
</div>
{#if mesa.escribir}<Teclas />{/if}

<style>
	/* A la izquierda se lee y a la derecha se hace. Con el teclado, en el orden en que se usa. */
	.pagina {
		display: grid;
		grid-template:
			'idea codigo' auto
			'ahora codigo' 1fr / minmax(0, 1fr) minmax(0, 1.1fr);
		gap: 1.5rem 2.5rem;
		align-items: start;
	}
	.idea {
		grid-area: idea;
	}
	h1 {
		font-size: 1.75rem;
	}
	.idea :global(p) {
		margin: 0.75rem 0 0;
	}
	.lema {
		font-size: 1.0625rem;
		font-weight: 500;
	}
	.mas {
		font-size: 0.9375rem;
		color: var(--gris);
	}
	summary {
		margin-top: 0.75rem;
		font-size: 0.9375rem;
		color: var(--gris);
	}
	summary:hover {
		color: var(--texto);
	}
	@media (pointer: coarse) {
		summary {
			margin-top: 0.25rem;
			padding: 0.6rem 0;
		}
	}
	@media (max-width: 56rem) {
		.pagina {
			grid-template: 'idea' 'codigo' 'ahora' / minmax(0, 1fr);
			gap: 1.25rem;
		}
	}
</style>
