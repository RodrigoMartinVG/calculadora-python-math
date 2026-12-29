<script lang="ts">
	import { resolve } from '$app/paths';
	import FilaFicha from '#lib/componentes/FilaFicha.svelte';

	let { data } = $props();
</script>

<svelte:head><title>Algoritmos</title></svelte:head>

<p class="etapa">Etapa 1</p>
<h1>Repetir y decidir</h1>
<ol>
	{#each data.fichas as { id, titulo, resumen, funcion } (id)}
		<li>
			<FilaFicha
				{funcion}
				{titulo}
				{resumen}
				href={resolve('/fichas/[ficha]/[paso]', { ficha: id, paso: 'a-mano' })}
			/>
		</li>
	{/each}
</ol>

<style>
	.etapa {
		margin: 0 0 0.25rem;
		color: var(--gris);
	}
	ol {
		list-style: none;
		margin: 2.5rem 0 0;
		padding: 0;
		border-bottom: 1px solid var(--linea);
	}
	li {
		border-top: 1px solid var(--linea);
	}
</style>
