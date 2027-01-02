<script lang="ts">
	import { resolve } from '$app/paths';
	import { almacen } from '#lib/almacen.svelte.ts';
	import { enlazar } from '#lib/consulta/enlaces.ts';
	import type { Cierre } from '#lib/fichas.ts';
	import { mensajeDe } from '#lib/python/errores.ts';
	import { enCurso } from '#lib/python/cuaderno.svelte.ts';
	import Codigo from './Codigo.svelte';

	let { cierre }: { cierre: Cierre } = $props();

	const cuaderno = $derived(enCurso());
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
	<h2 id="problema">{cierre.titulo}</h2>
	<div>
		{@html enlazar(cierre.enunciado)}
		<p>Guarda el resultado en una variable llamada <code>respuesta</code>.</p>
	</div>
	<div class="fila">
		<button type="button" class="principal" disabled={cuaderno.ocupado} onclick={comprobar}>
			Comprobar
		</button>
		<button type="button" class="discreto" onclick={() => almacen.abrirProblema(null)}>
			Dejar el problema
		</button>
	</div>
	<p class="veredicto" aria-live="polite">{veredicto}</p>
	<div>
		{#if resuelto}
			{@html enlazar(cierre.despues)}
			<p>
				<a href={resolve('/aprender/[etapa]', { etapa: `${cierre.etapa}` })}>
					Volver a la etapa {cierre.etapa} →
				</a>
			</p>
		{/if}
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
	h2 {
		margin: 0;
	}
	.veredicto {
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
