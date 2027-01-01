<script lang="ts">
	import Barras from '#lib/figuras/Barras.svelte';
	import EnElPlano from '#lib/figuras/EnElPlano.svelte';
	import Movimiento from '#lib/figuras/Movimiento.svelte';
	import { comoLista, lista, matriz, real, resumir } from '#lib/figuras/numeros.ts';
	import type { Nombre } from '#lib/python/cuaderno.svelte.ts';
	import Formula from './Formula.svelte';
	import Matriz from './Matriz.svelte';

	/** El contenido de una variable, dibujado si se puede. */
	let { nombre, texto, forma, guarda, es }: Nombre = $props();

	const numeros = $derived(
		forma === 'lista' || (es?.clase === 'lista' && !es.compleja)
			? lista(comoLista(texto)).map(real)
			: []
	);
	const filas = $derived(es?.filas ?? (forma === 'matriz' ? matriz(texto) : []));
	const decimales = $derived(filas.map((fila) => fila.map(real)));
	const deDosPorDos = $derived(
		decimales.length === 2 &&
			decimales.every((fila) => fila.length === 2 && fila.every(Number.isFinite))
	);
</script>

{#if numeros.length > 1 && numeros.every(Number.isFinite)}
	<Barras {nombre} {numeros} />
{:else if filas.length && filas.length <= 20 && filas.every((fila) => fila.length <= 20)}
	<Matriz {filas} />
	{#if deDosPorDos}<Movimiento {nombre} filas={decimales} />{/if}
{:else if es?.formula}
	<Formula latex={es.formula} />
{/if}
{#if es?.partes?.length}<EnElPlano {nombre} numeros={es.partes} />{/if}
{#if guarda}
	<dl aria-label="Lo que guarda {nombre}">
		{#each Object.entries(guarda) as [suyo, valor] (suyo)}
			<dt>{nombre}.{suyo}</dt>
			<dd>{resumir(valor, 60)}</dd>
		{/each}
	</dl>
{/if}
<pre>{texto.length > 400 ? `${texto.slice(0, 400)}…` : texto}</pre>

<style>
	dl {
		display: grid;
		grid-template-columns: auto 1fr;
		gap: 0.25rem 1rem;
		margin: 0.75rem 0 0;
		padding: 0.5rem 0.75rem;
		font: 0.875rem/1.5 var(--mono);
		border: 1px solid var(--linea);
		border-radius: 4px;
	}
	dt {
		color: var(--gris);
	}
	dd {
		margin: 0;
		overflow-wrap: anywhere;
	}
	pre {
		margin: 0.75rem 0 0;
		font: 0.875rem/1.6 var(--mono);
		white-space: pre-wrap;
		overflow-wrap: anywhere;
	}
</style>
