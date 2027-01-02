<script lang="ts">
	/** Un texto de una ficha en el que lo que va entre acentos graves es código. */
	let { texto }: { texto: string } = $props();
</script>

{#each texto.split('`') as trozo, i (i)}{#if i % 2}<code>{trozo}</code>{:else}{trozo}{/if}{/each}
