<script lang="ts">
	import { resolve } from '$app/paths';

	let { data } = $props();
</script>

<svelte:head><title>Algoritmos</title></svelte:head>

<p class="etapa">Etapa 1</p>
<h1>Repetir y decidir</h1>
<ol>
	{#each data.fichas as { id, titulo, resumen } (id)}
		<li>
			<a href={resolve('/fichas/[ficha]/[paso]', { ficha: id, paso: 'a-mano' })}>{titulo}</a>
			<p>{@html resumen}</p>
		</li>
	{/each}
</ol>

<style>
	.etapa {
		margin: 0;
		color: var(--suave);
	}
	ol {
		list-style: none;
		margin: 0;
		padding: 0;
	}
	li {
		padding: 1rem 0;
		border-top: 1px solid var(--linea);
	}
	a {
		font-size: 1.2rem;
		font-weight: 600;
	}
	p {
		margin: 0.2rem 0 0;
		color: var(--suave);
	}
</style>
