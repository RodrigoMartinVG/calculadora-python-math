<script lang="ts">
	import { almacen } from '#lib/almacen.svelte.ts';
	import type { Cierre } from '#lib/fichas.ts';
	import { mensajeDe } from '#lib/python/errores.ts';
	import { cuaderno } from '#lib/python/cuaderno.svelte.ts';
	import Codigo from './Codigo.svelte';

	let { cierre }: { cierre: Cierre } = $props();

	const clave = $derived(`cierre-${cierre.etapa}`);
	const resuelto = $derived(!!almacen.avance(clave).resuelta);
	let veredicto = $state('');

	async function comprobar() {
		veredicto = '';
		try {
			const { valor, bien } = await cuaderno.comprobar(cierre.respuesta);
			if (bien) almacen.resolver(clave);
			veredicto = bien
				? `Sí: respuesta vale ${valor}.`
				: valor === null
					? 'Todavía no hay ninguna variable que se llame respuesta. Guarda en ella tu resultado y ejecuta el bloque.'
					: `Todavía no: respuesta vale ${valor}.`;
		} catch (error) {
			veredicto = mensajeDe(error);
		}
	}
</script>

<section aria-labelledby="problema">
	<div class="cabeza">
		<h2 id="problema">{cierre.titulo}</h2>
		<button type="button" class="discreto" onclick={() => almacen.abrirProblema(null)}>
			Cerrar
		</button>
	</div>
	<div class="lectura enunciado">
		{@html cierre.enunciado}
		<p>Guarda el resultado en una variable llamada <code>respuesta</code>.</p>
	</div>
	<div class="fila">
		<button type="button" class="principal" disabled={cuaderno.ocupado} onclick={comprobar}>
			Comprobar
		</button>
		<p class="veredicto" aria-live="polite">{veredicto}</p>
	</div>
	<div class="lectura">
		{#if resuelto}{@html cierre.despues}{/if}
		<details>
			<summary>Una pista</summary>
			{@html cierre.pista}
		</details>
		<details>
			<summary>Ver una solución</summary>
			<Codigo lineas={cierre.solucion} />
		</details>
	</div>
</section>

<style>
	section {
		margin: 2rem 0 2.5rem;
		padding: 1.25rem clamp(1rem, 3vw, 1.75rem);
		border: 1px solid var(--linea);
		border-radius: 8px;
	}
	.cabeza {
		display: flex;
		align-items: baseline;
		justify-content: space-between;
	}
	h2 {
		margin: 0;
	}
	.veredicto {
		margin: 0 0.5rem;
		font-size: 1rem;
	}
	details {
		margin-top: 0.75rem;
	}
	summary {
		cursor: pointer;
		color: var(--gris);
	}
</style>
