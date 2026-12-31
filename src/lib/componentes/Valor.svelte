<script lang="ts">
	import Barras from '#lib/figuras/Barras.svelte';
	import Movimiento from '#lib/figuras/Movimiento.svelte';
	import { lista, matriz, resumir } from '#lib/figuras/numeros.ts';
	import type { Nombre } from '#lib/python/cuaderno.svelte.ts';
	import Matriz from './Matriz.svelte';

	/** El contenido de una variable, dibujado si se puede. */
	let { nombre, texto, forma, guarda }: Nombre = $props();

	const numeros = $derived(forma === 'lista' ? lista(texto).map(Number) : []);
	const filas = $derived(forma === 'matriz' ? matriz(texto) : []);
	const deDosPorDos = $derived(
		filas.length === 2 &&
			filas.every((fila) => fila.length === 2 && fila.every((v) => isFinite(+v)))
	);
</script>

{#if numeros.length > 1 && numeros.every(Number.isFinite)}
	<Barras {nombre} {numeros} />
{:else if filas.length && filas.length <= 20 && filas.every((fila) => fila.length <= 20)}
	<Matriz {texto} />
	{#if deDosPorDos}<Movimiento {nombre} {filas} />{/if}
{/if}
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
