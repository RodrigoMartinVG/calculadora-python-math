<script lang="ts">
	import { resolve } from '$app/paths';
	import { almacen } from '#lib/almacen.svelte.ts';
	import Cierre from '#lib/componentes/Cierre.svelte';
	import FilaFicha from '#lib/componentes/FilaFicha.svelte';
	import Pie from '#lib/componentes/Pie.svelte';
	import Repaso from '#lib/componentes/Repaso.svelte';
	import { PASOS } from '#lib/fichas.ts';

	let { data } = $props();

	const etapa = $derived(data.etapa);
	function estado(id: string) {
		const { paso, resuelta } = almacen.avance(id);
		if (resuelta) return 'Reto resuelto';
		const titulo = PASOS.find((otro) => otro.id === paso)?.titulo;
		return titulo ? `Vas por ${titulo}` : '';
	}
</script>

<svelte:head><title>{etapa.titulo} · Algoritmos</title></svelte:head>

<p class="etapa"><a href={resolve('/aprender')}>Aprender</a> · Etapa {etapa.numero}</p>
<h1>{etapa.titulo}</h1>
<p class="pregunta">{@html etapa.pregunta}</p>
{#if etapa.presentacion}<p class="lectura">{@html etapa.presentacion}</p>{/if}

<ol>
	{#each etapa.fichas as { id, titulo, resumen, aprendes, funcion } (id)}
		<li>
			<FilaFicha
				{funcion}
				{titulo}
				{resumen}
				{aprendes}
				estado={estado(id)}
				href={resolve('/fichas/[ficha]/[paso]', { ficha: id, paso: 'a-mano' })}
			/>
		</li>
	{/each}
</ol>

{#if data.cierre}
	<div class="lectura"><Cierre cierre={data.cierre} /></div>
{/if}

{#if etapa.respuesta}
	<details class="lectura">
		<summary>Al terminar: {@html etapa.pregunta}</summary>
		<p>{@html etapa.respuesta}</p>
	</details>
{/if}

{#if data.repaso.length}
	<div class="lectura">
		{#key etapa.numero}<Repaso fichas={data.repaso} />{/key}
	</div>
{/if}

<Pie>
	{#if data.anterior}
		<a href={resolve('/aprender/[etapa]', { etapa: data.anterior.numero })}>
			← {data.anterior.titulo}
		</a>
	{:else}
		<a href={resolve('/aprender')}>← Todas las etapas</a>
	{/if}
	{#if data.siguiente}
		<a class="sigue" href={resolve('/aprender/[etapa]', { etapa: data.siguiente.numero })}>
			{data.siguiente.titulo} →
		</a>
	{:else}
		<a class="sigue" href={resolve('/aprender')}>Todas las etapas →</a>
	{/if}
</Pie>

<style>
	.pregunta {
		margin: 0.75rem 0 0;
		font-size: 1.25rem;
	}
	details {
		margin-top: 3rem;
	}
	summary {
		font-weight: 500;
		cursor: pointer;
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
