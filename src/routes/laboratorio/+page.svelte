<script lang="ts">
	import { onMount, untrack } from 'svelte';
	import { almacen } from '#lib/almacen.svelte.ts';
	import Archivo from '#lib/componentes/Archivo.svelte';
	import Ayuda from '#lib/componentes/Ayuda.svelte';
	import Barra from '#lib/componentes/Barra.svelte';
	import Buscar from '#lib/componentes/Buscar.svelte';
	import Cosas from '#lib/componentes/Cosas.svelte';
	import Cuaderno from '#lib/componentes/Cuaderno.svelte';
	import Librerias from '#lib/componentes/Librerias.svelte';
	import Memoria from '#lib/componentes/Memoria.svelte';
	import Problema from '#lib/componentes/Problema.svelte';
	import Teclas from '#lib/componentes/Teclas.svelte';
	import { mesa, type Panel } from '#lib/laboratorio.svelte.ts';
	import { enCurso } from '#lib/python/cuaderno.svelte.ts';

	let { data } = $props();

	let buscando = $state(false);
	/** Si el archivo abierto ya no está, se vuelve al cuaderno. */
	const archivo = $derived(
		mesa.archivo !== null && mesa.archivo in almacen.archivos ? mesa.archivo : null
	);
	const problema = $derived(data.cierres.find(({ etapa }) => etapa === almacen.problema));
	const panel = $derived(mesa.panel === 'problema' && !problema ? 'memoria' : mesa.panel);
	const paneles = $derived<{ id: Panel; texto: string }[]>([
		...(problema ? [{ id: 'problema' as const, texto: 'Problema' }] : []),
		{ id: 'memoria', texto: 'Memoria' },
		{ id: 'ayuda', texto: 'Ayuda' },
		{ id: 'librerias', texto: 'Librerías' }
	]);

	onMount(() => {
		almacen.abrir();
		mesa.recordar();
	});
	// Cada cuaderno enciende su Python al abrirlo.
	$effect(() => {
		if (!almacen.abierto) return;
		const cuaderno = enCurso();
		untrack(() => cuaderno.encender());
	});

	function atajo(evento: KeyboardEvent) {
		if (evento.key.toLowerCase() !== 'k' || !(evento.metaKey || evento.ctrlKey) || evento.altKey)
			return;
		evento.preventDefault();
		evento.stopPropagation();
		buscando = true;
	}
</script>

<svelte:window onkeydowncapture={atajo} />
<svelte:head>
	<title>{archivo ?? almacen.cuaderno.nombre} · Laboratorio</title>
</svelte:head>

<div class={['mesa', `ve-${mesa.zona}`, { 'sin-cosas': !mesa.cosas, 'sin-panel': !panel }]}>
	<Barra funciones={data.funciones} {archivo} {paneles} {panel} />

	<aside class="cosas" aria-label="Lo guardado">
		<Cosas alBuscar={() => (buscando = true)} />
	</aside>

	<div class="centro">
		{#if almacen.lleno}
			<p class="aviso" role="alert">
				No queda sitio en el navegador, y lo último que escribiste no está guardado. Baja una copia
				y borra algún archivo grande.
			</p>
		{/if}
		{#if almacen.abierto}
			{#if archivo !== null}
				{#key archivo}<Archivo nombre={archivo} />{/key}
			{/if}
			<!-- El cuaderno se queda montado: así no se pierden ni el cursor ni el deshacer. -->
			<div hidden={archivo !== null}>
				{#key almacen.cuaderno.id}<Cuaderno paseo={data.paseo} />{/key}
			</div>
		{/if}
	</div>

	<aside class="panel" aria-label="Consulta">
		{#if panel === 'problema' && problema}
			{#key problema.etapa}<Problema cierre={problema} />{/key}
		{:else if panel === 'memoria'}
			<Memoria />
		{:else if panel === 'ayuda'}
			<Ayuda funciones={data.funciones} recetas={data.recetas} terminos={data.terminos} />
		{:else if panel === 'librerias'}
			<Librerias librerias={data.librerias} />
		{/if}
	</aside>

	{#if mesa.borrado}
		<p class="borrado" role="status">
			<span>{mesa.borrado.texto}</span>
			<button
				type="button"
				onclick={() => {
					mesa.borrado?.devolver();
					mesa.borrado = null;
				}}
			>
				Deshacer
			</button>
			<button type="button" class="discreto" onclick={() => (mesa.borrado = null)}>Cerrar</button>
		</p>
	{/if}

	<!-- En un teléfono, la barra y su título solo están en la zona del centro. -->
	{#if mesa.zona !== 'centro'}<h1 class="oculto">Laboratorio</h1>{/if}
	<nav class="abajo" aria-label="Zonas">
		<button
			type="button"
			aria-pressed={mesa.zona === 'centro'}
			onclick={() => (mesa.zona = 'centro')}
		>
			{archivo === null ? 'Cuaderno' : 'Archivo'}
		</button>
		<button
			type="button"
			aria-pressed={mesa.zona === 'cosas'}
			onclick={() => (mesa.zona = 'cosas')}
		>
			Tus cosas
		</button>
		{#each paneles as { id, texto } (id)}
			<button
				type="button"
				aria-pressed={mesa.zona === 'panel' && panel === id}
				onclick={() => mesa.ver(id)}
			>
				{texto}
			</button>
		{/each}
	</nav>
	{#if mesa.escribir}<Teclas />{/if}
</div>

{#if buscando}
	<Buscar
		funciones={data.funciones}
		recetas={data.recetas}
		librerias={data.librerias}
		alCerrar={() => (buscando = false)}
	/>
{/if}

<style>
	.mesa {
		position: relative;
		display: grid;
		grid-template:
			'barra barra barra' auto 'cosas centro panel' minmax(0, 1fr) /
			13rem minmax(0, 1fr) 20rem;
		height: 100%;
	}
	.mesa > :global(.barra) {
		grid-area: barra;
	}
	.cosas,
	.centro,
	.panel {
		overflow: auto;
		overscroll-behavior: contain;
	}
	.cosas {
		grid-area: cosas;
		padding: 1rem 1.25rem 2rem;
		border-right: 1px solid var(--linea);
	}
	.centro {
		grid-area: centro;
		--pie: 6rem; /* lo de abajo de un formulario se pega al borde */
		padding: 1rem 1.25rem var(--pie);
	}
	.centro > :global(*) {
		max-width: 60rem;
	}
	.panel {
		grid-area: panel;
		padding: 1.25rem 1.25rem 2rem;
		border-left: 1px solid var(--linea);
	}
	.sin-cosas {
		grid-template-columns: 0 minmax(0, 1fr) 20rem;
	}
	.sin-panel {
		grid-template-columns: 13rem minmax(0, 1fr) 0;
	}
	.sin-cosas.sin-panel {
		grid-template-columns: 0 minmax(0, 1fr) 0;
	}
	.borrado {
		position: absolute;
		z-index: 1;
		bottom: 1rem;
		left: 50%;
		display: flex;
		gap: 0.5rem;
		align-items: center;
		width: max-content;
		max-width: calc(100% - 2rem);
		margin: 0;
		padding: 0.35rem 0.35rem 0.35rem 1rem;
		background: var(--fondo);
		border: 1px solid var(--tenue);
		border-radius: 8px;
		transform: translateX(-50%);
	}
	.abajo,
	h1 {
		display: none;
	}
	/* En el panel el código es para leer de un vistazo: sin números, y sin salirse. */
	.panel :global(.codigo .numero) {
		display: none;
	}
	.panel :global(.codigo .linea) {
		width: auto;
		padding: 0;
		line-height: 1.7;
	}
	.panel :global(.codigo code) {
		min-width: 0;
		font-size: 0.8125rem;
		white-space: pre-wrap;
		overflow-wrap: anywhere;
	}
	/* Con los dos lados abiertos, lo plegado no se enseña. */
	@media (min-width: 62.01rem) {
		.sin-cosas .cosas,
		.sin-panel .panel {
			display: none;
		}
	}
	/* No caben las tres zonas: se ve una, y se elige abajo. */
	@media (max-width: 62rem) {
		.mesa.mesa {
			grid-template: 'barra' auto 'zona' minmax(0, 1fr) 'abajo' auto / minmax(0, 1fr);
		}
		.cosas,
		.centro,
		.panel {
			--pie: 1rem;
			grid-area: zona;
			padding: 1rem;
			border: 0;
		}
		.mesa:not(.ve-cosas) .cosas,
		.mesa:not(.ve-centro) .centro,
		.mesa:not(.ve-panel) .panel {
			display: none;
		}
		.mesa:not(.ve-centro) > :global(.barra) {
			display: none;
		}
		h1 {
			display: block;
		}
		.abajo {
			grid-area: abajo;
			display: flex;
			border-top: 1px solid var(--linea);
		}
		.abajo button {
			flex: 1;
			min-height: 3.25rem;
			padding: 0;
			font-size: 0.75rem;
			font-weight: 400;
			color: var(--gris);
			border: 0;
			border-top: 2px solid transparent;
			border-radius: 0;
		}
		.abajo button[aria-pressed='true'] {
			color: var(--texto);
			font-weight: 500;
			border-color: var(--texto);
		}
		.borrado {
			bottom: 4.25rem;
		}
	}
</style>
