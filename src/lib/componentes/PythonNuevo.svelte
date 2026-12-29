<script lang="ts">
	let { terminos }: { terminos: { termino: string; significado: string }[] } = $props();
</script>

<section>
	<h2>Python nuevo</h2>
	<dl>
		{#each terminos as { termino, significado } (termino)}
			<dt>{@html termino}</dt>
			<dd>{@html significado}</dd>
		{/each}
	</dl>
</section>

<style>
	dt {
		font-weight: 600;
		margin-top: 0.8rem;
	}
	dd {
		margin: 0;
	}
</style>
