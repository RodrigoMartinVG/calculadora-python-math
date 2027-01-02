<script lang="ts">
	import BookOpen from '@lucide/svelte/icons/book-open';
	import FolderTree from '@lucide/svelte/icons/folder-tree';
	import PanelRightClose from '@lucide/svelte/icons/panel-right-close';
	import Target from '@lucide/svelte/icons/target';
	import Upload from '@lucide/svelte/icons/upload';
	import Variable from '@lucide/svelte/icons/variable';
	import { onMount, untrack } from 'svelte';
	import { almacen } from '#lib/almacen.svelte.ts';
	import Archivo from '#lib/componentes/Archivo.svelte';
	import Barra from '#lib/componentes/Barra.svelte';
	import Cosas from '#lib/componentes/Cosas.svelte';
	import Cuaderno from '#lib/componentes/Cuaderno.svelte';
	import { iconoDe } from '#lib/componentes/iconos.ts';
	import Memoria from '#lib/componentes/Memoria.svelte';
	import Paneles from '#lib/componentes/Paneles.svelte';
	import Problema from '#lib/componentes/Problema.svelte';
	import Teclas from '#lib/componentes/Teclas.svelte';
	import Consulta from '#lib/consulta/Panel.svelte';
	import { ABRE, traerDelEquipo } from '#lib/documentos.ts';
	import { mesa, type Panel } from '#lib/laboratorio.svelte.ts';
	import { enCurso } from '#lib/python/cuaderno.svelte.ts';

	let { data } = $props();

	/** Si el archivo abierto ya no está, se vuelve al cuaderno. */
	const archivo = $derived(
		mesa.archivo !== null && mesa.archivo in almacen.archivos ? mesa.archivo : null
	);
	const problema = $derived(data.cierres.find(({ etapa }) => etapa === almacen.problema));
	const panel = $derived(mesa.panel === 'problema' && !problema ? 'memoria' : mesa.panel);
	const paneles = $derived<{ id: Panel; texto: string }[]>([
		...(problema ? [{ id: 'problema' as const, texto: 'Problema' }] : []),
		{ id: 'memoria', texto: 'Memoria' },
		{ id: 'consulta', texto: 'Consulta' }
	]);

	const ICONOS = { problema: Target, memoria: Variable, consulta: BookOpen };
	const IconoCentro = $derived(iconoDe(archivo));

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

	/** Hay un archivo del equipo encima de la página, sin soltar. */
	let encima = $state(false);
	const conArchivos = (evento: DragEvent) => evento.dataTransfer?.types.includes('Files');
	function alPasar(evento: DragEvent) {
		if (!conArchivos(evento)) return;
		evento.preventDefault();
		encima = true;
	}
	async function alSoltar(evento: DragEvent) {
		if (!conArchivos(evento)) return;
		// Si no, el editor de un bloque escribiría dentro lo que hay en el archivo.
		evento.preventDefault();
		evento.stopPropagation();
		encima = false;
		for (const archivo of [...evento.dataTransfer!.files]) await traerDelEquipo(archivo);
	}
</script>

<svelte:window
	ondragovercapture={alPasar}
	ondropcapture={alSoltar}
	ondragleave={({ relatedTarget }) => relatedTarget ?? (encima = false)}
/>
<svelte:head>
	<title>{archivo ?? almacen.cuaderno.nombre} · Laboratorio</title>
	<meta
		name="description"
		content="Cuadernos de Python en el navegador, sin instalar nada: con NumPy, SymPy, Matplotlib y los algoritmos de las fichas."
	/>
</svelte:head>

<div class={['mesa', `ve-${mesa.zona}`, { 'sin-cosas': !mesa.cosas, 'sin-panel': !panel }]}>
	<aside class="cosas" aria-label="Lo guardado">
		<Cosas funciones={data.funciones} />
	</aside>

	<div class="centro">
		<Barra funciones={data.funciones} {archivo} {paneles} {panel} />
		<div class="corre">
			{#if almacen.lleno}
				<p class="aviso" role="alert">
					No queda sitio en el navegador, y lo último que escribiste no está guardado. Baja una
					copia y borra algún archivo grande.
				</p>
			{/if}
			{#if almacen.abierto}
				{#if archivo !== null}
					{#key archivo}<Archivo nombre={archivo} funciones={data.funciones} />{/key}
				{/if}
				<!-- El cuaderno se queda montado: así no se pierden ni el cursor ni el deshacer. -->
				<div hidden={archivo !== null}>
					{#key almacen.cuaderno.id}<Cuaderno
							paseo={data.paseo}
							etapas={data.etapas}
							funciones={data.funciones}
						/>{/key}
				</div>
			{/if}
		</div>
	</div>

	<aside class="panel" aria-label="A la derecha">
		{#if panel}
			<div class="cabeza">
				<Paneles {paneles} {panel} />
				<button
					type="button"
					class="icono"
					aria-label="Plegar el panel"
					title="Plegar el panel"
					onclick={() => mesa.ver(null)}
				>
					<PanelRightClose />
				</button>
			</div>
		{/if}
		<div class="corre">
			{#if panel === 'problema' && problema}
				{#key problema.etapa}<Problema cierre={problema} />{/key}
			{:else if panel === 'memoria'}
				<Memoria />
			{:else if panel === 'consulta'}
				<Consulta indice={data.indice} />
			{/if}
		</div>
	</aside>

	{#if mesa.aviso}
		{const { texto, devolver } = $derived(mesa.aviso)}
		<p class="dicho" role={devolver ? 'status' : 'alert'}>
			<span>{texto}</span>
			{#if devolver}
				<button
					type="button"
					onclick={() => {
						devolver();
						mesa.aviso = null;
					}}
				>
					Deshacer
				</button>
			{/if}
			<button type="button" class="discreto" onclick={() => (mesa.aviso = null)}>Cerrar</button>
		</p>
	{/if}
	{#if encima}
		<p class="soltar"><Upload />Suelta el archivo para abrirlo: {ABRE.join(', ')}</p>
	{/if}

	<!-- En un teléfono, la barra y su título solo están en la zona del centro. -->
	{#if mesa.zona !== 'centro'}<h1 class="oculto">Laboratorio</h1>{/if}
	<nav class="abajo" aria-label="Zonas">
		<button
			type="button"
			aria-pressed={mesa.zona === 'centro'}
			onclick={() => (mesa.zona = 'centro')}
		>
			<IconoCentro />
			{archivo === null ? 'Cuaderno' : 'Archivo'}
		</button>
		<button
			type="button"
			aria-pressed={mesa.zona === 'cosas'}
			onclick={() => (mesa.zona = 'cosas')}
		>
			<FolderTree />
			Explorador
		</button>
		{#each paneles as { id, texto } (id)}
			{const Icono = $derived(ICONOS[id])}
			<button
				type="button"
				aria-pressed={mesa.zona === 'panel' && panel === id}
				onclick={() => mesa.ver(id)}
			>
				<Icono />
				{texto}
			</button>
		{/each}
	</nav>
	{#if mesa.escribir}<Teclas suelo="3.6rem" />{/if}
</div>

<style>
	.mesa {
		/* Aquí importa ver varios bloques a la vez. */
		--codigo: 0.875rem;
		position: relative;
		display: grid;
		grid-template: 'cosas centro panel' minmax(0, 1fr) / 14rem minmax(0, 1fr) 20rem;
		height: 100%;
		font-size: 0.9375rem;
	}
	/* Cada zona tiene su cabecera fija, y lo demás corre por debajo. */
	.cosas,
	.centro,
	.panel {
		display: flex;
		flex-direction: column;
		min-width: 0;
		min-height: 0;
	}
	/* `relative`: sin él, lo que solo se oye se saldría por debajo y movería la página. */
	.corre {
		position: relative;
		flex: 1;
		min-height: 0;
		overflow: auto;
		overscroll-behavior: contain;
	}
	.cosas,
	.panel {
		background: var(--lado);
	}
	.cosas {
		grid-area: cosas;
		border-right: 1px solid var(--linea);
	}
	.centro {
		grid-area: centro;
		container: centro / inline-size;
	}
	.centro > .corre {
		--pie: 6rem; /* lo de abajo de un formulario se pega al borde */
		padding: 1rem 1.25rem var(--pie);
	}
	.centro > .corre > :global(*) {
		max-width: 60rem;
	}
	.panel {
		grid-area: panel;
		border-left: 1px solid var(--linea);
	}
	.panel > .corre {
		padding: 1.25rem 1.25rem 2rem;
	}
	.cabeza {
		display: flex;
		align-items: center;
		justify-content: space-between;
		min-height: 3.25rem;
		padding: 0 0.75rem 0 0.5rem;
		border-bottom: 1px solid var(--linea);
	}
	.sin-cosas {
		grid-template-columns: 0 minmax(0, 1fr) 20rem;
	}
	.sin-panel {
		grid-template-columns: 14rem minmax(0, 1fr) 0;
	}
	.sin-cosas.sin-panel {
		grid-template-columns: 0 minmax(0, 1fr) 0;
	}
	.soltar {
		position: absolute;
		z-index: 2;
		inset: 0.5rem;
		display: flex;
		gap: 0.6rem;
		align-items: center;
		justify-content: center;
		margin: 0;
		font-weight: 500;
		background: color-mix(in srgb, var(--tinte), transparent 12%);
		border: 2px dashed var(--acento);
		border-radius: 10px;
		pointer-events: none;
	}
	.dicho {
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
		background: var(--pieza);
		border: 1px solid var(--tenue);
		border-radius: 8px;
		transform: translateX(-50%);
	}
	.abajo,
	h1 {
		display: none;
	}
	/* En papel, el cuaderno: su nombre, los bloques y lo que dan. */
	@media print {
		.mesa.mesa {
			display: block;
			height: auto;
		}
		.mesa .cosas,
		.mesa .panel,
		.mesa .dicho {
			display: none;
		}
		.centro > .corre {
			padding: 0;
			overflow: visible;
		}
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
			grid-template: 'zona' minmax(0, 1fr) 'abajo' auto / minmax(0, 1fr);
		}
		.cosas,
		.centro,
		.panel {
			grid-area: zona;
			border: 0;
		}
		.centro > .corre,
		.panel > .corre {
			--pie: 1rem;
			padding: 1rem;
		}
		.cabeza {
			display: none;
		}
		.mesa:not(.ve-cosas) .cosas,
		.mesa:not(.ve-centro) .centro,
		.mesa:not(.ve-panel) .panel {
			display: none;
		}
		h1 {
			display: block;
		}
		.abajo {
			grid-area: abajo;
			display: flex;
			background: var(--lado);
			border-top: 1px solid var(--linea);
		}
		.abajo button {
			flex: 1;
			flex-direction: column;
			gap: 0.15rem;
			min-height: 3.5rem;
			padding: 0;
			font-size: 0.75rem;
			font-weight: 400;
			color: var(--gris);
			border: 0;
			border-top: 2px solid transparent;
			border-radius: 0;
		}
		.abajo button[aria-pressed='true'] {
			color: var(--acento);
			font-weight: 500;
			border-color: var(--acento);
		}
		.dicho {
			bottom: 4.5rem;
		}
	}
</style>
