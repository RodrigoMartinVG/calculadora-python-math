<script lang="ts">
	import ArrowRight from '@lucide/svelte/icons/arrow-right';
	import Check from '@lucide/svelte/icons/check';
	import ChevronRight from '@lucide/svelte/icons/chevron-right';
	import { onMount } from 'svelte';
	import { resolve } from '$app/paths';
	import { almacen } from '#lib/almacen.svelte.ts';
	import { direccion } from '#lib/consulta/enlaces.ts';
	import { hechasDe, porDonde, porPartes } from '#lib/tour/tour.ts';

	let { data } = $props();

	const todas = $derived(data.bloques.flatMap(({ paginas }) => paginas));
	const sigue = $derived(porDonde(todas, almacen.tour));
	const partes = $derived(porPartes(data.bloques));

	onMount(() => almacen.abrir());
</script>

<svelte:head>
	<title>El tour de Python · Algoritmos</title>
	<meta
		name="description"
		content="Python desde cero, en páginas cortas que se ejecutan en el navegador. Cada bloque acaba con un programa que escribes tú."
	/>
</svelte:head>

<h1>El tour de Python</h1>
<p class="lectura">
	Python desde cero, en páginas cortas. Cada una cuenta una idea, trae un código que se ejecuta ahí
	mismo y te pide algo: adivinar, ordenar, arreglar, escribir. Cada bloque responde a una pregunta y
	acaba con un programa que escribes tú.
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
		<a
			class="boton principal"
			href={resolve('/tour/hasta-aqui/[bloque]', { bloque: `${data.bloques.length}` })}
		>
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

{#each partes as { parte, bloques } (parte)}
	<h2>{parte}</h2>
	<div class="pieza filas">
		{#each bloques as { titulo, pregunta, paginas } (titulo)}
			{const van = $derived(paginas.filter(({ id }) => almacen.tour.hechas.includes(id)).length)}
			<details open={!!sigue && paginas.includes(sigue)}>
				<summary>
					<ChevronRight />
					<span class="bloque"><strong>{titulo}</strong> <span>{pregunta}</span></span>
					<span class="van">
						{#if van === paginas.length}<Check />Hecho
						{:else}{van ? `${van} de ` : ''}{paginas.length} páginas{/if}
					</span>
				</summary>
				<ol>
					{#each paginas as pagina, i (pagina.id)}
						{const { id, titulo, idea, cuantas } = $derived(pagina)}
						{const hechas = $derived(hechasDe(pagina, almacen.tour.hechas))}
						<li>
							<a href={resolve('/tour/[pagina]', { pagina: id })}>
								<span class="lugar">{i + 1}</span>
								<span class="que"><strong>{titulo}</strong> <span>{@html idea}</span></span>
								{#if hechas}
									<span class="van">
										{#if hechas < cuantas}{hechas} de {cuantas}{/if}<Check aria-label="hecha" />
									</span>
								{/if}
							</a>
						</li>
					{/each}
				</ol>
			</details>
		{/each}
	</div>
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
	h2 {
		margin: 2.5rem 0 1rem;
		font-size: 1.25rem;
	}
	.bloque,
	.van {
		color: var(--gris);
	}
	.bloque {
		flex: 1;
	}
	.bloque strong {
		margin-right: 0.5rem;
		color: var(--texto);
	}
	.van {
		display: flex;
		gap: 0.3rem;
		align-items: center;
		font-size: 0.9375rem;
		white-space: nowrap;
	}
	ol {
		margin: 0;
		padding: 0 0 0.5rem;
		list-style: none;
	}
	li a {
		text-decoration: none;
		display: grid;
		grid-template-columns: 1.5rem minmax(0, 1fr) auto;
		gap: 0 1rem;
		align-items: baseline;
		padding: 0.5rem 1rem 0.5rem 1.5rem;
	}
	li a:hover {
		background: var(--sutil);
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
	/* Un icono solo no sabe a qué altura va la línea. */
	li .van::before {
		content: '\200b';
		margin-right: -0.3rem;
	}
	.van > :global(.lucide-icon) {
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
