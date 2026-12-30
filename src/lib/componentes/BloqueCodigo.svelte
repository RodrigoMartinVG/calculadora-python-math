<script lang="ts">
	import { almacen, type Trozo } from '#lib/almacen.svelte.ts';
	import { hallar } from '#lib/crear/leer.ts';
	import { editar, insertar, mesa } from '#lib/laboratorio.svelte.ts';
	import { enCurso } from '#lib/python/cuaderno.svelte.ts';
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
		matriz: 'en la cuadrícula',
		funcion: 'con su curva',
		lista: 'en su formulario'
	};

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
		<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M4.5 2.5v11l9-5.5z" /></svg>
	</button>
	<div class="orden" title="El orden en que se ejecutó">
		<span class="oculto">Ejecutado en el lugar</span>[{orden}]
	</div>
	{#if tiempo}<div class="tiempo"><span class="oculto">Tardó</span> {tiempo}</div>{/if}
</div>
<div class="cuerpo">
	<div class="editor" style:min-height="{bloque.codigo.split('\n').length * 1.6 + 1.1}rem">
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
	{#if hallados.length && mesa.creando?.editar?.bloque !== bloque.id}
		<div class="editar">
			{#each hallados as hallado (hallado.principio)}
				<button type="button" class="discreto" onclick={() => editar(bloque.id, hallado)}>
					Editar <code>{hallado.nombre}</code>
					{CON[hallado.que]}
				</button>
			{/each}
		</div>
	{/if}
	{#if cambiado}
		<p class="nota cambiado">Sin ejecutar: lo de debajo es del código de antes.</p>
	{/if}
	<div class="debajo">
		<Salida {resultado} de="del bloque {lugar}" />
		{#if pasando}<PasarArchivo {bloque} {lugar} {alCerrar} />{/if}
	</div>
</div>

<style>
	.lado button {
		width: 2.25rem;
		min-height: 2.25rem;
		margin-top: 0.2rem;
		padding: 0;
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
		font-size: 0.6875rem;
	}
	.debajo {
		padding: 0 0.75rem;
	}
	.editar {
		display: flex;
		flex-wrap: wrap;
		gap: 0 1rem;
		padding-left: 0.75rem;
	}
	.editar button {
		gap: 0.3em;
		min-height: 1.75rem;
		padding: 0;
		font-size: 0.8125rem;
	}
	.cambiado {
		margin: 0.35rem 0 0 0.75rem;
		font-size: 0.875rem;
	}
	/* En un teléfono el código necesita todo el ancho: el botón y el orden van encima. */
	@media (max-width: 34rem) {
		.lado {
			display: flex;
			gap: 0.75rem;
			align-items: center;
			padding-bottom: 0.25rem;
		}
		.lado button {
			width: 2.75rem;
			min-height: 2.75rem;
			margin: 0;
		}
		.orden {
			padding: 0;
		}
		.debajo {
			padding: 0;
		}
	}
</style>
