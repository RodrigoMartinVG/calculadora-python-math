<script lang="ts">
	import type { Variante } from '#lib/fichas.ts';
	import Codigo from './Codigo.svelte';

	/** La oficial y una variante, con lo que no tienen en común marcado. */
	let { variante }: { variante: Variante } = $props();
	const { oficial, otra, tipo } = $derived(variante);
</script>

<div class="dos">
	<div><Codigo titulo="El algoritmo" lineas={oficial.lineas} marcadas={oficial.distintas} /></div>
	<div><Codigo titulo="Variante. {tipo}" lineas={otra.lineas} marcadas={otra.distintas} /></div>
</div>
{#if otra.distintas.length}<p class="nota">Marcado, lo que no está en la otra.</p>{/if}

<style>
	.dos {
		display: grid;
		gap: 1rem;
		margin-top: 1.25rem;
	}
	.dos > div {
		min-width: 0;
	}
	@media (min-width: 52rem) {
		.dos {
			grid-template-columns: repeat(2, minmax(0, 1fr));
		}
	}
</style>
