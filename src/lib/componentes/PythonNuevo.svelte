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
	section {
		margin-bottom: 1.5rem;
	}
	dt {
		font-weight: 500;
		margin-top: 1rem;
	}
	dd {
		margin: 0.1rem 0 0;
		color: var(--gris);
	}
</style>
