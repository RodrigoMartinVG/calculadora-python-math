<script lang="ts">
	import Check from '@lucide/svelte/icons/check';
	import { resolve } from '$app/paths';
	import { onMount, untrack } from 'svelte';
	import { almacen } from '#lib/almacen.svelte.ts';
	import EnLaCalculadora from '#lib/calculadora/EnLaCalculadora.svelte';
	import Bloques from '#lib/componentes/Bloques.svelte';
	import Oficial from '#lib/componentes/Oficial.svelte';
	import Pie from '#lib/componentes/Pie.svelte';
	import { PASOS } from '#lib/fichas.ts';
	import { python } from '#lib/python/python.svelte.ts';
	import { enlaceNoEntendi } from '#lib/repositorio.ts';

	let { data } = $props();

	const paso = $derived(PASOS[data.numero] ?? PASOS[0]);
	const anterior = $derived(PASOS[data.numero - 1]);
	const siguiente = $derived(PASOS[data.numero + 1]);
	const enlace = (ficha: string, paso: string) =>
		resolve('/fichas/[ficha]/[paso]', { ficha, paso });

	const etapa = $derived({ etapa: `${data.etapa}` });

	const vistos = $derived(almacen.avance(data.id).vistos ?? []);

	onMount(() => python.encender());
	$effect(() => {
		const [ficha, abierto] = [data.id, paso.id];
		untrack(() => almacen.visitar(ficha, abierto));
	});
</script>

<svelte:head><title>{data.titulo} · {paso.titulo}</title></svelte:head>

<p class="etapa">
	<a href={resolve('/aprender')}>Aprender</a> ·
	<a href={resolve('/aprender/[etapa]', etapa)}>Etapa {data.etapa}</a>
</p>
<h1>{data.titulo}</h1>
<Oficial oficial={data.oficial} acompanan={data.acompanan} lineas={data.algoritmo.lineas} />
<nav aria-label="Pasos de la ficha">
	<ol>
		{#each PASOS as { id, titulo }, i (id)}
			<li>
				<a href={enlace(data.id, id)} aria-current={i === data.numero ? 'step' : undefined}>
					{titulo}{#if i !== data.numero && vistos.includes(id)}<Check aria-label="visto" />{/if}
				</a>
			</li>
		{/each}
	</ol>
</nav>

{#key `${data.id}/${paso.id}`}
	<Bloques id={data.id} algoritmo={data.algoritmo} bloques={data.bloques} />
{/key}
{#if data.cuentas.length}<EnLaCalculadora cuentas={data.cuentas} />{/if}

{#if !siguiente && data.siguiente?.motivo}
	<p class="lectura">
		<strong>Siguiente: {data.siguiente.titulo}.</strong>
		{@html data.siguiente.motivo}
	</p>
{/if}

<Pie>
	{#if anterior}
		<a href={enlace(data.id, anterior.id)}>← {anterior.titulo}</a>
	{:else}
		<a href={resolve('/aprender/[etapa]', etapa)}>← Etapa {data.etapa}</a>
	{/if}
	<a class="duda" href={enlaceNoEntendi(data.titulo, paso.titulo)} target="_blank" rel="noopener">
		Avisar de que no se entiende
	</a>
	{#if siguiente}
		<a class="sigue" href={enlace(data.id, siguiente.id)}>{siguiente.titulo} →</a>
	{:else if data.siguiente}
		<a class="sigue" href={enlace(data.siguiente.id, 'a-mano')}>{data.siguiente.titulo} →</a>
	{:else}
		<a class="sigue" href={resolve('/aprender/[etapa]', etapa)}>Volver a la etapa {data.etapa} →</a>
	{/if}
</Pie>

<style>
	nav {
		margin: 1.25rem 0 2rem;
	}
	ol {
		display: flex;
		flex-wrap: wrap;
		gap: 0 0.25rem;
		margin: 0;
		padding: 0;
		list-style: none;
		border-bottom: 1px solid var(--linea);
	}
	nav a {
		display: block;
		padding: 0.6rem 0.75rem;
		margin-bottom: -1px;
		color: var(--gris);
		text-decoration: none;
		border-bottom: 2px solid transparent;
	}
	nav a:hover {
		color: var(--texto);
	}
	nav a > :global(.lucide-icon) {
		width: 0.8rem;
		height: 0.8rem;
		margin-left: 0.3rem;
		vertical-align: -0.05em;
		color: var(--acento);
	}
	nav a[aria-current] {
		font-weight: 500;
		color: var(--acento);
		border-color: var(--acento);
	}
</style>
