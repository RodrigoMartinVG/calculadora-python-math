<script lang="ts">
	import { goto } from '$app/navigation';
	import { resolve } from '$app/paths';
	import { almacen } from '#lib/almacen.svelte.ts';
	import { enlazar } from '#lib/consulta/enlaces.ts';
	import type { Cierre } from '#lib/fichas.ts';
	import { mesa } from '#lib/laboratorio.svelte.ts';
	import { llevarAlLaboratorio } from '#lib/llevar.ts';
	import Problemas from './Problemas.svelte';

	/** El problema de cierre, en la página de su etapa. */
	let { cierre }: { cierre: Cierre } = $props();

	const id = $derived(`cierre-${cierre.etapa}`);
	const resuelto = $derived(!!almacen.avance(id).resuelta);

	function resolver() {
		almacen.abrirProblema(cierre.etapa);
		mesa.ver('problema');
		if (cierre.inicio) llevarAlLaboratorio(cierre.inicio);
		else goto(resolve('/laboratorio'));
	}
</script>

<section aria-labelledby="cierre">
	<h2 id="cierre">Para cerrar la etapa: {cierre.titulo}</h2>
	{@html enlazar(cierre.enunciado)}
	<p>
		Se escribe desde cero. Si te parece mucho salto, antes hay uno más corto, con casi todo escrito
		y dos huecos por rellenar.
	</p>
	<Problemas {id} problemas={[{ ...cierre.escalon, clase: 'Un escalón antes' }]} plegados />
	<div class="fila">
		<button type="button" onclick={resolver}>Resolver en el laboratorio</button>
		{#if resuelto}<span>Resuelto</span>{/if}
	</div>
	{#if resuelto}{@html enlazar(cierre.despues)}{/if}
</section>

<style>
	span {
		margin-left: 0.5rem;
		color: var(--gris);
	}
</style>
