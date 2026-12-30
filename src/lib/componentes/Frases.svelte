<script lang="ts">
	import type { Frase } from '#lib/pasos.ts';

	/** Frases con código dentro. */
	let { frases }: { frases: Frase[] } = $props();
</script>

{#each frases as { textos, codigos }, i (i)}
	{#each textos as texto, j (j)}
		{texto}{#if j < codigos.length}<code>{codigos[j]}</code>{/if}
	{/each}{' '}
{/each}
