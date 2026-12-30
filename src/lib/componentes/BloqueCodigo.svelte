<script lang="ts">
	import Check from '@lucide/svelte/icons/check';
	import ChartSpline from '@lucide/svelte/icons/chart-spline';
	import Grid from '@lucide/svelte/icons/grid-3x3';
	import List from '@lucide/svelte/icons/list';
	import Play from '@lucide/svelte/icons/play';
	import X from '@lucide/svelte/icons/x';
	import type { Snippet } from 'svelte';
	import { almacen, type Trozo } from '#lib/almacen.svelte.ts';
	import { hallar } from '#lib/crear/leer.ts';
	import { tipoYMedida } from '#lib/figuras/numeros.ts';
	import { editar, insertar, mesa } from '#lib/laboratorio.svelte.ts';
	import { enCurso } from '#lib/python/cuaderno.svelte.ts';
	import type Editor from './Editor.svelte';
	import PasarArchivo from './PasarArchivo.svelte';
	import Salida from './Salida.svelte';

	interface Props {
		bloque: Trozo;
		/** Su lugar en el cuaderno, empezando por 1. */
		lugar: number;
		/** Lo demás que se puede hacer con él. */
		menu: Snippet;
		pasando: boolean;
		alCerrar: () => void;
	}
	let { bloque, lugar, menu, pasando, alCerrar }: Props = $props();

	let editor = $state<ReturnType<typeof Editor>>();

	const cuaderno = $derived(enCurso());
	const resultado = $derived(cuaderno.resultados[bloque.id]);
	const orden = $derived(
		resultado?.estado === 'espera' || resultado?.estado === 'ejecutando'
			? '…'
			: resultado?.viejo
				? ' '
				: (resultado?.numero ?? ' ')
	);
	/** Lo de debajo es de un código que ya no es este. */
	const cambiado = $derived(
		resultado?.estado === 'hecho' && !resultado.viejo && resultado.codigo !== bloque.codigo
	);

	/** Lo que se puede volver a abrir en un formulario. */
	const hallados = $derived(hallar(bloque.codigo).slice(0, 4));
	const CON = {
		matriz: { donde: 'en la cuadrícula', Icono: Grid },
		funcion: { donde: 'con su curva', Icono: ChartSpline },
		lista: { donde: 'en su formulario', Icono: List }
	};
	const tipo = $derived(
		resultado?.valor && resultado.tipo && !resultado.error
			? tipoYMedida(resultado.tipo, resultado.forma, resultado.valor)
			: ''
	);
	const mal = $derived(!!(resultado?.error || resultado?.fallo));

	/** Lo que tardó, con las cifras que importan: 3 ms, 0,25 s o 12,4 s. */
	const tiempo = $derived.by(() => {
		const s = resultado?.segundos;
		if (s === undefined) return '';
		if (s < 0.1) return `${Math.max(1, Math.round(s * 1000))} ms`;
		return `${s.toLocaleString('es', { maximumFractionDigits: s < 1 ? 2 : 1 })} s`;
	});

	function ejecutar(seguir = false) {
		cuaderno.ejecutar($state.snapshot(bloque));
		if (!seguir) return;
		const siguiente = almacen.bloques.slice(lugar).find(({ nota }) => !nota);
		if (siguiente) mesa.enfocar = siguiente.id;
		else insertar();
	}

	// En un bloque nuevo, el editor tarda un momento en aparecer.
	$effect(() => {
		if (mesa.enfocar !== bloque.id || !editor) return;
		editor.enfocar();
		mesa.enfocar = null;
	});
</script>

<div class="lado">
	<button
		type="button"
		aria-label="Ejecutar el bloque {lugar}"
		title="Ejecutar. También con Mayúsculas + Intro"
		onclick={() => ejecutar()}
	>
		<Play class="lleno" />
	</button>
	<div class="orden" title="El orden en que se ejecutó">
		<span class="oculto">Ejecutado en el lugar</span>[{orden}]
	</div>
	{#if tiempo}
		<div class={['tiempo', { mal }]}>
			{#if mal}<X />{:else}<Check />{/if}<span class="oculto">Tardó</span>
			{tiempo}
		</div>
	{/if}
</div>
<div class={['pieza', { trabaja: resultado?.estado === 'ejecutando' }]}>
	<div class="editor" style:--lineas={bloque.codigo.split('\n').length}>
		{#await Promise.all( [import('./Editor.svelte'), import('#lib/completar.ts')] ) then [{ default: Editor }, { completar }]}
			<Editor
				bind:this={editor}
				codigo={bloque.codigo}
				etiqueta="Código del bloque {lugar}"
				alCambiar={(codigo) => almacen.escribir(bloque.id, codigo)}
				alEjecutar={ejecutar}
				alEntrar={(escribir) => {
					mesa.escribir = escribir;
					mesa.aqui = bloque.id;
				}}
				alMover={(palabra) => (mesa.palabra = palabra)}
				{completar}
			/>
		{/await}
	</div>
	<div class="menu">{@render menu()}</div>
	<div class="debajo">
		{#if cambiado}
			<p class="cambiado">Sin ejecutar: lo de debajo es del código de antes.</p>
		{/if}
		<Salida {resultado} de="del bloque {lugar}" />
		{#if tipo || hallados.length}
			<div class="datos">
				{#if hallados.length && mesa.creando?.editar?.bloque !== bloque.id}
					{#each hallados as hallado (hallado.principio)}
						{const { donde, Icono } = $derived(CON[hallado.que])}
						<button type="button" class="discreto" onclick={() => editar(bloque.id, hallado)}>
							<Icono />Editar <code>{hallado.nombre}</code>
							{donde}
						</button>
					{/each}
				{/if}
				{#if tipo}<span class="etiqueta">{tipo}</span>{/if}
			</div>
		{/if}
		{#if pasando}<PasarArchivo {bloque} {lugar} {alCerrar} />{/if}
	</div>
</div>

<style>
	.lado {
		padding-top: 0.35rem;
	}
	.lado button {
		width: 2rem;
		min-height: 2rem;
		padding: 0;
		background: var(--pieza);
	}
	.lado button :global(.lucide-icon) {
		width: 0.8rem;
		height: 0.8rem;
	}
	.lado button:hover {
		color: var(--acento);
		border-color: var(--acento);
	}
	.orden,
	.tiempo {
		font: 0.75rem/1.5 var(--mono);
		color: var(--gris);
		white-space: pre;
	}
	.orden {
		padding-top: 0.15rem;
	}
	.tiempo {
		display: flex;
		gap: 0.2rem;
		align-items: center;
		font-size: 0.6875rem;
		white-space: nowrap;
	}
	.tiempo :global(.lucide-icon) {
		width: 0.75rem;
		height: 0.75rem;
		color: var(--bien);
	}
	.tiempo.mal :global(.lucide-icon) {
		color: var(--mal);
	}
	/* El código y lo que da, en una sola pieza. */
	.pieza {
		position: relative;
		min-width: 0;
		background: var(--pieza);
		border: 1px solid var(--linea);
		border-radius: 8px;
		transition: border-color 0.15s;
	}
	.pieza:focus-within,
	.trabaja {
		border-color: var(--acento);
	}
	.editor {
		min-height: calc(var(--lineas) * var(--codigo) * 1.7 + 1rem);
	}
	.editor :global(.cm-editor) {
		border: 0;
		border-radius: 8px;
	}
	.editor :global(.cm-editor.cm-focused) {
		outline: 0;
	}
	.editor :global(.cm-gutters) {
		border-radius: 8px;
	}
	.editor :global(.cm-content) {
		padding-right: 2.75rem;
	}
	.menu {
		position: absolute;
		top: 0.3rem;
		right: 0.3rem;
	}
	.debajo {
		display: flex;
		flex-wrap: wrap;
		gap: 0 1rem;
		padding: 0.6rem 0.75rem;
		background: var(--resultado);
		border-top: 1px solid var(--linea);
		border-radius: 0 0 7px 7px;
	}
	/* Sin nada que decir, no ocupa. */
	.debajo:not(:has(:global(.salida > *), .datos, .cambiado, :global(.pasar))) {
		padding: 0;
		border: 0;
	}
	.debajo > :global(.salida) {
		flex: 1 1 12rem;
		min-width: 0;
	}
	.debajo > :global(.pasar),
	.cambiado {
		flex-basis: 100%;
	}
	.cambiado {
		margin: 0 0 0.35rem;
		font-size: 0.8125rem;
		color: var(--ojo);
	}
	.datos {
		display: flex;
		flex-wrap: wrap;
		gap: 0.25rem 0.75rem;
		align-items: center;
		align-self: flex-start;
		justify-content: flex-end;
		margin-left: auto;
	}
	.datos button {
		gap: 0.35em;
		min-height: 1.5rem;
		padding: 0;
		font-size: 0.8125rem;
	}
	@media (pointer: coarse) {
		.datos button {
			min-height: 2.75rem;
		}
	}
	/* En un teléfono el código necesita todo el ancho: el botón y el orden van encima. */
	@media (max-width: 34rem) {
		.lado {
			display: flex;
			gap: 0.75rem;
			align-items: center;
			padding: 0 0 0.35rem;
		}
		.lado button {
			width: 2.75rem;
			min-height: 2.75rem;
		}
		.orden {
			padding: 0;
		}
		.menu {
			top: -3.1rem;
			right: 0;
		}
		.menu :global(button[popovertarget]) {
			width: 2.75rem;
			min-height: 2.75rem;
		}
		.editor :global(.cm-content) {
			padding-right: 0;
		}
	}
</style>
