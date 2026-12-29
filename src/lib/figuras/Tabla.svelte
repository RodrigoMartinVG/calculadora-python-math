<script lang="ts">
	import Rejilla, { type Casilla, type Elegir } from './Rejilla.svelte';

	interface Props {
		/** El nombre de la matriz en el código. */
		nombre: string;
		/** Una lista por fila. Las casillas que falten quedan en blanco. */
		filas: Casilla[][];
		/** Cuántas filas y columnas llegará a tener. */
		alto?: number;
		ancho?: number;
		alElegir?: Elegir;
	}
	let {
		nombre,
		filas,
		alto = filas.length,
		ancho = filas[0]?.length ?? 0,
		alElegir
	}: Props = $props();

	const casillas = $derived(
		Array.from(
			{ length: alto * ancho },
			(_, i): Casilla => filas[Math.floor(i / ancho)]?.[i % ancho] ?? { texto: '', estado: 'nada' }
		)
	);
</script>

{#snippet indices(cuantos: number)}
	{#each { length: cuantos }, i}<span>{i}</span>{/each}
{/snippet}

<div class="tabla" style:--propias={ancho}>
	<code>{nombre}</code>
	<div class="columnas" aria-hidden="true">{@render indices(ancho)}</div>
	<div class="filas" aria-hidden="true">{@render indices(alto)}</div>
	<Rejilla {casillas} porFila={ancho} filas={alto} {alElegir} />
</div>

<style>
	/* --columnas: cuántas casillas hay a lo ancho del dibujo, si hay varias tablas al lado. */
	.tabla {
		--lado: min(2.75rem, (100cqw - 3.5rem) / var(--columnas, var(--propias)) - 4px);
		display: grid;
		grid-template-columns: 1.25rem max-content;
		width: max-content;
	}
	code {
		grid-column: 2;
		font-size: 0.8125rem;
		color: var(--gris);
	}
	.columnas,
	.filas {
		display: grid;
		gap: 4px;
		font: 0.75rem var(--mono);
		color: var(--gris);
	}
	.columnas {
		grid-column: 2;
		grid-auto-flow: column;
		grid-auto-columns: var(--lado);
		justify-content: start;
		margin: 0.35rem 0;
		text-align: center;
	}
	.filas {
		grid-auto-rows: var(--lado);
		align-content: start;
		align-items: center;
	}
</style>
