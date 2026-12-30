<script lang="ts">
	import { goto } from '$app/navigation';
	import { resolve } from '$app/paths';
	import { almacen } from '#lib/almacen.svelte.ts';
	import type { Cierre } from '#lib/fichas.ts';
	import { mesa } from '#lib/laboratorio.svelte.ts';
	import { llevarAlLaboratorio } from '#lib/llevar.ts';

	/** El problema de cierre, en la página de su etapa. */
	let { cierre }: { cierre: Cierre } = $props();

	const resuelto = $derived(!!almacen.avance(`cierre-${cierre.etapa}`).resuelta);

	function resolver() {
		almacen.abrirProblema(cierre.etapa);
		mesa.ver('problema');
		if (cierre.inicio) llevarAlLaboratorio(cierre.inicio);
		else goto(resolve('/laboratorio'));
	}
</script>

<section aria-labelledby="cierre">
	<h2 id="cierre">Para cerrar la etapa: {cierre.titulo}</h2>
	{@html cierre.enunciado}
	<div class="fila">
		<button type="button" onclick={resolver}>Resolver en el laboratorio</button>
		{#if resuelto}<span>Resuelto</span>{/if}
	</div>
</section>

<style>
	span {
		margin-left: 0.5rem;
		color: var(--gris);
	}
</style>
