<script lang="ts">
	import Barras from '#lib/figuras/Barras.svelte';
	import Movimiento from '#lib/figuras/Movimiento.svelte';
	import { lista, matriz } from '#lib/figuras/numeros.ts';
	import type { Nombre } from '#lib/python/cuaderno.svelte.ts';
	import Matriz from './Matriz.svelte';

	/** El contenido de una variable, dibujado si se puede. */
	let { nombre, texto, forma }: Nombre = $props();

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
<pre>{texto.length > 400 ? `${texto.slice(0, 400)}…` : texto}</pre>

<style>
	pre {
		margin: 0.75rem 0 0;
		font: 0.875rem/1.6 var(--mono);
		white-space: pre-wrap;
		overflow-wrap: anywhere;
	}
</style>
