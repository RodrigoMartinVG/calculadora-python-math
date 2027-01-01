<script lang="ts">
	/** Un valor de Python. Si es una tabla y no cabe, se parte entre filas y no por dentro de una. */
	let { texto }: { texto: string } = $props();
	const filas = $derived(texto.includes('[[') ? texto.split(/(?<=,) (?=\[)/) : [texto]);
</script>

{#each filas as fila, i (i)}{i ? ' ' : ''}<span>{fila}</span>{/each}

<style>
	/* Un renglón por fila. Con una sola, el texto sigue como cualquier otro. */
	span:not(:only-child) {
		display: inline-block;
		max-width: 100%;
		overflow-wrap: anywhere;
	}
</style>
