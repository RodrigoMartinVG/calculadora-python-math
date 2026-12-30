<script lang="ts">
	import Check from '@lucide/svelte/icons/check';
	import ChartSpline from '@lucide/svelte/icons/chart-spline';
	import Dices from '@lucide/svelte/icons/dices';
	import Equal from '@lucide/svelte/icons/equal';
	import Footprints from '@lucide/svelte/icons/footprints';
	import Grid from '@lucide/svelte/icons/grid-3x3';
	import List from '@lucide/svelte/icons/list';
	import Play from '@lucide/svelte/icons/play';
	import Table from '@lucide/svelte/icons/table';
	import Waypoints from '@lucide/svelte/icons/waypoints';
	import X from '@lucide/svelte/icons/x';
	import { almacen, type Trozo } from '#lib/almacen.svelte.ts';
	import { hallar, queSeguir } from '#lib/crear/leer.ts';
	import { tipoYMedida } from '#lib/figuras/numeros.ts';
	import { editar, insertar, mesa, seguir } from '#lib/laboratorio.svelte.ts';
	import { enCurso, loQueSeCopia } from '#lib/python/cuaderno.svelte.ts';
	import Copiar from './Copiar.svelte';
	import type Editor from './Editor.svelte';
	import PasarArchivo from './PasarArchivo.svelte';
	import Salida from './Salida.svelte';

	interface Props {
		bloque: Trozo;
		/** Su lugar en el cuaderno, empezando por 1. */
		lugar: number;
		pasando: boolean;
		alCerrar: () => void;
	}
	let { bloque, lugar, pasando, alCerrar }: Props = $props();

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
		lista: { donde: 'en su formulario', Icono: List },
		tabla: { donde: 'en su tabla', Icono: Table },
		red: { donde: 'en su dibujo', Icono: Waypoints },
		azar: { donde: 'en su formulario', Icono: Dices },
		polinomio: { donde: 'con su curva', Icono: ChartSpline },
		sistema: { donde: 'con sus ecuaciones', Icono: Equal }
	};
	/** Lo que se puede ver paso a paso: el bloque, o la función a la que llama. */
	const seguible = $derived.by(() => {
		const { nombres, algoritmos } = cuaderno.definido;
		const propias = nombres.flatMap(({ nombre, propia }) => (propia ? nombre : []));
		return queSeguir(bloque.codigo, [...propias, ...algoritmos]);
	});
	async function verPasos() {
		if (!seguible) return;
		const lo = seguible;
		// Para seguir una función tiene que estar en la memoria, y tal como se lee ahora.
		const alDia = resultado?.estado === 'hecho' && !resultado.viejo && !cambiado;
		if (lo.nombre && !alDia && !(await cuaderno.ejecutar($state.snapshot(bloque)))) return;
		seguir({ ...lo, lugar });
	}
	const tipo = $derived.by(() => {
		if (!resultado?.valor || !resultado.tipo || resultado.error) return '';
		const { tipo, forma, valor, vista } = resultado;
		if (vista && 'matriz' in vista)
			return `${tipo} ${vista.matriz.length} × ${vista.matriz[0]?.length}`;
		if (vista && 'tabla' in vista) return `${tipo} ${vista.tabla.medida.join(' × ')}`;
		return tipoYMedida(tipo, forma, valor);
	});
	const copiable = $derived(loQueSeCopia(resultado));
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
				alEntrar={(escribir) => (mesa.escribir = escribir)}
				alMover={(palabra) => (mesa.palabra = palabra)}
				{completar}
			/>
		{/await}
	</div>
	<div class="debajo">
		{#if cambiado}
			<p class="cambiado">Sin ejecutar: lo de debajo es del código de antes.</p>
		{/if}
		<Salida {resultado} de="del bloque {lugar}" />
		{#if tipo || copiable || hallados.length || seguible}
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
				{#if seguible}
					<button
						type="button"
						class="discreto"
						aria-label="Ver paso a paso el bloque {lugar}"
						title="Avanza línea a línea, hacia delante y hacia atrás, y mira cómo cambia cada variable"
						onclick={verPasos}
					>
						<Footprints />Ver paso a paso
					</button>
				{/if}
				{#if copiable}
					<Copiar
						que="{copiable.que} del bloque {lugar}"
						copiar={() => navigator.clipboard.writeText(copiable.texto)}
					/>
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
		transition: border-color 0.15s;
	}
	.pieza:focus-within,
	.trabaja {
		border-color: var(--acento);
	}
	.editor {
		min-height: calc(var(--lineas) * var(--codigo) * 1.7 + 1rem);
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
	}
</style>
