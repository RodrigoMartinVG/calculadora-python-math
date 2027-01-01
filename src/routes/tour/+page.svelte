<script lang="ts">
	import ArrowRight from '@lucide/svelte/icons/arrow-right';
	import Check from '@lucide/svelte/icons/check';
	import { onMount } from 'svelte';
	import { resolve } from '$app/paths';
	import { almacen } from '#lib/almacen.svelte.ts';
	import { direccion } from '#lib/consulta/enlaces.ts';
	import { porDonde } from '#lib/tour/tour.ts';

	let { data } = $props();

	const todas = $derived(data.bloques.flatMap(({ paginas }) => paginas));
	const sigue = $derived(porDonde(todas, almacen.tour));

	onMount(() => almacen.abrir());
</script>

<svelte:head>
	<title>El tour de Python · Algoritmos</title>
	<meta
		name="description"
		content="Lo mínimo de Python para leer y escribir un programa pequeño, en páginas cortas que se ejecutan en el navegador."
	/>
</svelte:head>

<p class="etapa"><a href={resolve('/aprender')}>Aprender</a></p>
<h1>El tour de Python</h1>
<p class="lectura">
	{todas.length} páginas cortas para saber leer y escribir un programa pequeño, aunque no hayas programado
	nunca. Cada una cuenta una idea, trae un código que se ejecuta ahí mismo y te pide una sola cosa.
</p>
<div class="fila">
	{#if sigue}
		<a class="boton principal" href={resolve('/tour/[pagina]', { pagina: sigue.id })}>
			<span>
				{#if almacen.tour.ultima}Seguir con <b>{sigue.titulo}</b>{:else}Empezar{/if}
			</span>
			<ArrowRight />
		</a>
	{:else}
		<a class="boton principal" href={resolve('/tour/hasta-aqui')}>
			<span>Ver qué puedes hacer ya</span><ArrowRight />
		</a>
	{/if}
</div>
<p class="nota lectura">
	¿Ya programas en otro lenguaje? Te bastará con
	<a href={direccion('python#lo-que-ya-sabes-escrito-en-python')}>
		lo que ya sabes, escrito en Python
	</a>. Y si prefieres aprenderlo con los algoritmos, ve directamente a
	<a href={resolve('/aprender')}>Aprender</a>: allí se explica cada pieza cuando hace falta.
</p>

{#each data.bloques as { titulo, paginas } (titulo)}
	<h2>{titulo}</h2>
	<ol class="pieza filas">
		{#each paginas as { id, titulo, idea }, i (id)}
			<li>
				<a href={resolve('/tour/[pagina]', { pagina: id })}>
					<span class="lugar">{i + 1}</span>
					<span class="que"><strong>{titulo}</strong> <span>{@html idea}</span></span>
					{#if almacen.tour.hechas.includes(id)}<Check aria-label="hecha" />{/if}
				</a>
			</li>
		{/each}
	</ol>
{/each}

<style>
	.lectura {
		margin: 1rem 0 0;
	}
	.fila {
		margin-top: 1.5rem;
	}
	.boton {
		padding-block: 0.5rem;
	}
	.nota {
		margin-top: 1.25rem;
	}
	li a {
		display: grid;
		grid-template-columns: 1.5rem minmax(0, 1fr) auto;
		gap: 0 1rem;
		align-items: baseline;
		padding: 0.7rem 1.25rem;
	}
	.lugar {
		font: 500 0.9375rem var(--mono);
		text-align: right;
		color: var(--acento);
	}
	.que {
		display: grid;
		grid-template-columns: minmax(0, 15rem) minmax(0, 1fr);
		gap: 0 1rem;
	}
	.que > span {
		color: var(--gris);
	}
	li :global(.lucide-icon) {
		align-self: center;
		color: var(--bien);
	}
	@media (max-width: 48rem) {
		li a {
			padding: 0.7rem 1rem;
		}
		.que {
			grid-template-columns: minmax(0, 1fr);
		}
	}
</style>
