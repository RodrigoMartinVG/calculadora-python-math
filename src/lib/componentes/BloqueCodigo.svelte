<script lang="ts">
	import { almacen, type Trozo } from '#lib/almacen.svelte.ts';
	import { cuaderno } from '#lib/python/cuaderno.svelte.ts';
	import type Editor from './Editor.svelte';
	import PasarArchivo from './PasarArchivo.svelte';
	import Salida from './Salida.svelte';

	interface Props {
		bloque: Trozo;
		/** Su lugar en el cuaderno, empezando por 1. */
		lugar: number;
		alSeguir: () => void;
		alInsertar: () => void;
		alBorrar: () => void;
	}
	let { bloque, lugar, alSeguir, alInsertar, alBorrar }: Props = $props();

	let pasando = $state(false);
	let editor = $state<ReturnType<typeof Editor>>();

	const resultado = $derived(cuaderno.resultados[bloque.id]);
	/** Solo hay algo que pasar a un archivo si el bloque define una función o una clase. */
	const define = $derived(/^(async def|def|class|@)/m.test(bloque.codigo));
	const orden = $derived(
		resultado?.estado === 'espera' || resultado?.estado === 'ejecutando'
			? '…'
			: resultado?.viejo
				? ' '
				: (resultado?.numero ?? ' ')
	);

	/** Lo que tardó, con las cifras que importan: 3 ms, 0,25 s o 12,4 s. */
	const tiempo = $derived.by(() => {
		const s = resultado?.segundos;
		if (s === undefined) return '';
		if (s < 0.1) return `${Math.max(1, Math.round(s * 1000))} ms`;
		return `${s.toLocaleString('es', { maximumFractionDigits: s < 1 ? 2 : 1 })} s`;
	});

	function ejecutar(seguir = false) {
		cuaderno.ejecutar($state.snapshot(bloque));
		if (seguir) alSeguir();
	}

	// En un bloque nuevo, el editor tarda un momento en aparecer.
	let porEnfocar = $state(false);
	$effect(() => {
		if (!porEnfocar || !editor) return;
		editor.enfocar();
		porEnfocar = false;
	});
	export function enfocar() {
		porEnfocar = true;
	}
</script>

<section id="bloque-{bloque.id}" aria-label="Bloque {lugar}">
	<div class="orden" title="El orden en que se ejecutó">
		<span class="oculto">Ejecutado en el lugar</span>[{orden}]
		{#if tiempo}<span class="tiempo">
				<span class="oculto">Tardó</span>
				{tiempo}
			</span>{/if}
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
					{completar}
				/>
			{/await}
		</div>
		<div class="mandos">
			<button type="button" aria-label="Ejecutar el bloque {lugar}" onclick={() => ejecutar()}>
				<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M4.5 2.5v11l9-5.5z" /></svg>
			</button>
			<button
				type="button"
				class="discreto"
				aria-label="Añadir un bloque debajo del {lugar}"
				onclick={alInsertar}
			>
				<svg viewBox="0 0 16 16" aria-hidden="true">
					<path d="M7.3 3h1.4v4.3H13v1.4H8.7V13H7.3V8.7H3V7.3h4.3z" />
				</svg>
			</button>
			<button
				type="button"
				class="discreto"
				aria-label="Borrar el bloque {lugar}"
				onclick={alBorrar}
			>
				<svg viewBox="0 0 16 16" aria-hidden="true">
					<path d="m4.5 3.5 3.5 3.5 3.5-3.5 1 1L9 8l3.5 3.5-1 1L8 9l-3.5 3.5-1-1L7 8 3.5 4.5z" />
				</svg>
			</button>
		</div>
		<div class="debajo">
			{#if define && !pasando}
				<button type="button" class="discreto pasar" onclick={() => (pasando = true)}>
					Pasar a un archivo
				</button>
			{/if}
			{#if pasando}<PasarArchivo {bloque} {lugar} alCerrar={() => (pasando = false)} />{/if}
			<Salida {resultado} de="del bloque {lugar}" />
		</div>
	</div>
</section>

<style>
	section {
		display: grid;
		grid-template-columns: 3.25rem minmax(0, 1fr);
	}
	.orden {
		padding-top: 0.75rem;
		font: 0.8125rem/1.6 var(--mono);
		color: var(--gris);
		white-space: pre;
	}
	.tiempo {
		display: block;
		font-size: 0.6875rem;
	}
	.cuerpo {
		display: grid;
		grid-template-columns: minmax(0, 1fr) auto;
		column-gap: 0.25rem;
	}
	.mandos {
		display: flex;
		align-items: flex-start;
	}
	.mandos button {
		width: 2.75rem;
		padding: 0;
	}
	.debajo {
		grid-column: 1 / -1;
		padding: 0 0.75rem;
	}
	.pasar {
		padding: 0;
		font-size: 0.875rem;
	}
	/* En un teléfono los mandos van debajo del código, que necesita todo el ancho. */
	@media (max-width: 34rem) {
		section {
			grid-template-columns: minmax(0, 1fr);
		}
		.orden {
			display: flex;
			gap: 0.75rem;
			align-items: baseline;
			padding: 0 0 0.25rem;
		}
		.cuerpo {
			grid-template-columns: minmax(0, 1fr);
		}
		.debajo {
			padding: 0;
		}
	}
</style>
