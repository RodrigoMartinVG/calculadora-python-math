<script lang="ts">
	/** Un valor de Python. Si es una tabla y no cabe, se parte entre filas y no por dentro de una. */
	let { texto }: { texto: string } = $props();
	const filas = $derived(texto.split(/(?<=,) (?=\[)/));
</script>

{#each filas as fila, i (i)}{i ? ' ' : ''}<span>{fila}</span>{/each}

<style>
	span {
		display: inline-block;
		max-width: 100%;
		overflow-wrap: anywhere;
	}
</style>
