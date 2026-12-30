<script lang="ts">
	import type { Algoritmo } from '#lib/fichas.ts';
	import Codigo from './Codigo.svelte';

	let { algoritmo }: { algoritmo: Algoritmo } = $props();
	let tocada = $state<number | null>(null);
</script>

<Codigo
	titulo="El algoritmo"
	lineas={algoritmo.lineas}
	partes={algoritmo.partes}
	activa={tocada}
	alTocar={(n) => (tocada = n)}
>
	<p class="nota" aria-live="polite">
		{#if tocada}
			<b>Línea {tocada}.</b>
			{@html algoritmo.explicaciones[tocada - 1] ?? 'Está en blanco: separa las dos funciones.'}
		{:else}
			Toca una línea para ver qué hace.
		{/if}
	</p>
</Codigo>
