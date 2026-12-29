<script lang="ts">
	import { resolve } from '$app/paths';
	import FilaFicha from '#lib/componentes/FilaFicha.svelte';

	let { data } = $props();
</script>

<svelte:head><title>Algoritmos</title></svelte:head>

<h1 class="oculto">Algoritmos</h1>
{#each data.etapas as { numero, titulo, pregunta, total, fichas } (numero)}
	<section aria-labelledby="etapa-{numero}">
		<p class="etapa">
			Etapa {numero}{fichas.length < total ? ` · ${fichas.length} de ${total} fichas` : ''}
		</p>
		<h2 id="etapa-{numero}">{titulo}</h2>
		<p class="pregunta">{pregunta}</p>
		<ol>
			{#each fichas as { id, titulo, resumen, funcion } (id)}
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
	</section>
{/each}

<style>
	section + section {
		margin-top: 5rem;
	}
	.etapa {
		margin: 0 0 0.25rem;
		color: var(--gris);
	}
	h2 {
		margin: 0;
		font-size: 2.125rem;
	}
	.pregunta {
		margin: 0.75rem 0 0;
		font-size: 1.125rem;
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
