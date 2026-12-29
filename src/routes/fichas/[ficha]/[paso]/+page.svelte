<script lang="ts">
	import { resolve } from '$app/paths';
	import { onMount } from 'svelte';
	import Bloques from '#lib/componentes/Bloques.svelte';
	import { PASOS } from '#lib/fichas.ts';
	import { python } from '#lib/python/python.svelte.ts';
	import { enlaceNoEntendi } from '#lib/repositorio.ts';

	let { data } = $props();

	const paso = $derived(PASOS[data.numero] ?? PASOS[0]);
	const anterior = $derived(PASOS[data.numero - 1]);
	const siguiente = $derived(PASOS[data.numero + 1]);
	const enlace = (ficha: string, paso: string) =>
		resolve('/fichas/[ficha]/[paso]', { ficha, paso });

	onMount(() => python.encender());
</script>

<svelte:head><title>{data.titulo} · {paso.titulo}</title></svelte:head>

<h1>{data.titulo}</h1>
<nav aria-label="Pasos de la ficha">
	<ol>
		{#each PASOS as { id, titulo }, i (id)}
			<li>
				<a href={enlace(data.id, id)} aria-current={i === data.numero ? 'step' : undefined}>
					{titulo}
				</a>
			</li>
		{/each}
	</ol>
</nav>

{#key `${data.id}/${paso.id}`}
	<Bloques id={data.id} algoritmo={data.algoritmo} bloques={data.bloques} />
{/key}

<footer>
	{#if anterior}
		<a href={enlace(data.id, anterior.id)}>← {anterior.titulo}</a>
	{:else}
		<a href={resolve('/')}>← Todas las fichas</a>
	{/if}
	<a class="duda" href={enlaceNoEntendi(data.titulo, paso.titulo)} target="_blank" rel="noopener">
		No entendí esto
	</a>
	{#if siguiente}
		<a class="sigue" href={enlace(data.id, siguiente.id)}>{siguiente.titulo} →</a>
	{:else if data.siguiente}
		<a class="sigue" href={enlace(data.siguiente, 'a-mano')}>Siguiente ficha →</a>
	{:else}
		<a class="sigue" href={resolve('/')}>Volver al inicio →</a>
	{/if}
</footer>

<style>
	nav {
		margin: 1.25rem 0 2.5rem;
	}
	ol {
		display: flex;
		flex-wrap: wrap;
		gap: 0 1.75rem;
		margin: 0;
		padding: 0;
		list-style: none;
		border-bottom: 1px solid var(--linea);
	}
	nav a {
		display: block;
		padding: 0.6rem 0;
		margin-bottom: -1px;
		color: var(--gris);
		text-decoration: none;
		border-bottom: 1px solid transparent;
	}
	nav a:hover {
		color: var(--texto);
	}
	nav a[aria-current] {
		color: var(--texto);
		border-color: var(--texto);
	}
	footer {
		display: flex;
		flex-wrap: wrap;
		justify-content: space-between;
		gap: 0.5rem 1.5rem;
		margin-top: 4rem;
		padding-top: 1.25rem;
		border-top: 1px solid var(--linea);
	}
	footer a {
		color: var(--gris);
		text-decoration: none;
	}
	footer a:hover,
	footer .sigue {
		color: var(--texto);
	}
	.sigue {
		font-weight: 500;
	}
</style>
