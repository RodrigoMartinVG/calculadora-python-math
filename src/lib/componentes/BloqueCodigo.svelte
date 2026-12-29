<script lang="ts">
	import { almacen, type Trozo } from '#lib/almacen.svelte.ts';
	import { explicarBloque } from '#lib/python/errores.ts';
	import { cuaderno } from '#lib/python/cuaderno.svelte.ts';
	import type Editor from './Editor.svelte';
	import Matriz from './Matriz.svelte';

	interface Props {
		bloque: Trozo;
		/** Su lugar en el cuaderno, empezando por 1. */
		lugar: number;
		alSeguir: () => void;
		alInsertar: () => void;
		alBorrar: () => void;
	}
	let { bloque, lugar, alSeguir, alInsertar, alBorrar }: Props = $props();

	const TOPE = 1500;
	let entera = $state(false);
	let editor = $state<ReturnType<typeof Editor>>();

	const resultado = $derived(cuaderno.resultados[bloque.id]);
	const error = $derived(
		resultado?.error ? explicarBloque(resultado.error, resultado.numero ?? 0) : null
	);
	const larga = $derived(
		[resultado?.salida, resultado?.valor].some((texto) => (texto?.length ?? 0) > TOPE)
	);
	const cortar = (texto: string) => (entera ? texto : texto.slice(0, TOPE));
	const orden = $derived(
		resultado?.estado === 'espera' || resultado?.estado === 'ejecutando'
			? '…'
			: resultado?.viejo
				? ' '
				: (resultado?.numero ?? ' ')
	);

	function ejecutar(seguir = false) {
		entera = false;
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
	</div>
	<div class="cuerpo">
		<div class="editor" style:min-height="{bloque.codigo.split('\n').length * 1.6 + 1.1}rem">
			{#await import('./Editor.svelte') then { default: Editor }}
				<Editor
					bind:this={editor}
					codigo={bloque.codigo}
					etiqueta="Código del bloque {lugar}"
					alCambiar={(codigo) => almacen.escribir(bloque.id, codigo)}
					alEjecutar={ejecutar}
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
		<div class="salida" aria-live="polite">
			{#if resultado?.estado === 'ejecutando'}
				<p class="nota">
					{cuaderno.python.estado === 'cargando'
						? 'Preparando Python…'
						: cuaderno.python.aviso || 'Ejecutando…'}
				</p>
			{:else if resultado?.estado === 'espera'}
				<p class="nota">En espera</p>
			{:else if resultado?.estado === 'detenido'}
				<p class="nota">Detenido</p>
			{:else if resultado?.fallo}
				<p class="aviso">{resultado.fallo}</p>
			{:else if resultado}
				{#if resultado.salida}<pre>{cortar(resultado.salida)}</pre>{/if}
				{#if error}
					<p class="aviso">{error.explicacion}</p>
					<pre class="original">{error.original}</pre>
				{:else if resultado.valor}
					<pre class="valor">{cortar(resultado.valor)}</pre>
					{#if resultado.forma === 'matriz' && !larga}<Matriz texto={resultado.valor} />{/if}
				{/if}
				{#if larga}
					<button type="button" onclick={() => (entera = !entera)}>
						{entera ? 'Ver menos' : 'Ver la salida entera'}
					</button>
				{/if}
			{/if}
		</div>
	</div>
</section>

<style>
	section {
		display: grid;
		grid-template-columns: 2.75rem minmax(0, 1fr);
	}
	.orden {
		padding-top: 0.75rem;
		font: 0.8125rem/1.6 var(--mono);
		color: var(--gris);
		white-space: pre;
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
	.salida {
		grid-column: 1 / -1;
		padding: 0 0.75rem;
	}
	.salida p {
		margin: 0.75rem 0 0;
	}
	pre {
		margin: 0.75rem 0 0;
		font: 0.9375rem/1.6 var(--mono);
		white-space: pre-wrap;
		overflow-wrap: anywhere;
	}
	.valor {
		font-weight: 500;
		color: var(--acento);
	}
	.original {
		margin-top: 0.25rem;
		font-size: 0.875rem;
		color: var(--gris);
	}
	.salida > :global(.rueda) {
		margin-top: 0.75rem;
	}
	.salida button {
		margin-top: 0.75rem;
	}
	/* En un teléfono los mandos van debajo del código, que necesita todo el ancho. */
	@media (max-width: 34rem) {
		section {
			grid-template-columns: minmax(0, 1fr);
		}
		.orden {
			padding: 0 0 0.25rem;
		}
		.cuerpo {
			grid-template-columns: minmax(0, 1fr);
		}
		.salida {
			padding: 0;
		}
	}
</style>
