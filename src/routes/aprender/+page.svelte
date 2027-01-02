<script lang="ts">
	import { resolve } from '$app/paths';
	import Avance from '#lib/componentes/Avance.svelte';
	import Copia from '#lib/componentes/Copia.svelte';
	import Seguir from '#lib/componentes/Seguir.svelte';
	import Entrada from '#lib/tour/Entrada.svelte';

	let { data } = $props();
</script>

<svelte:head>
	<title>Aprender · Algoritmos</title>
	<meta
		name="description"
		content="Los algoritmos de las matemáticas, uno por ficha y en orden: se hacen a mano, se ven funcionar paso a paso, se programan en Python y se llevan al límite."
	/>
</svelte:head>

<h1>Aprender</h1>
<p class="lectura">
	Cuatro bloques, y en cada uno cuatro etapas que empiezan con una pregunta. El orden importa,
	porque cada etapa usa lo de las anteriores, pero nada está bloqueado.
</p>
<Seguir fichas={data.fichas} cierres={data.cierres} entero />
<Entrada bloques={data.tour} />

{#each data.bloques as { titulo, podras, etapas } (titulo)}
	<h2>{titulo}</h2>
	<p class="lectura"><b>Al terminar podrás</b> {@html podras}</p>
	<ol class="pieza filas">
		{#each etapas as { numero, titulo, pregunta, temas, fichas } (numero)}
			<li>
				{#if fichas.length}
					<a href={resolve('/aprender/[etapa]', { etapa: `${numero}` })}>
						<span class="numero">{numero}</span>
						<span>
							<strong>{titulo}</strong>
							{@html pregunta}
						</span>
						<Avance {fichas} total={temas.length} />
					</a>
				{:else}
					<div>
						<span class="numero">{numero}</span>
						<span>
							<strong>{titulo}</strong>
							{@html pregunta}
						</span>
					</div>
					<details>
						<summary>En preparación: {temas.length} temas</summary>
						<p>{temas.join(', ')}.</p>
					</details>
				{/if}
			</li>
		{/each}
	</ol>
{/each}
<Copia />

<style>
	p {
		margin: 1rem 0 0;
	}
	h2 {
		margin: 3.5rem 0 0;
		font-size: 1.5rem;
	}
	h2 + p {
		margin-top: 0.35rem;
	}
	ol {
		margin-top: 1.25rem;
	}
	li > a,
	li > div {
		display: grid;
		grid-template-columns: 1.75rem minmax(0, 1fr) auto;
		gap: 0.25rem 1rem;
		align-items: center;
		padding: 1rem 1.25rem;
	}
	li > div {
		color: var(--gris);
	}
	.numero {
		width: auto;
		padding: 0;
		font: 500 1rem var(--mono);
		text-align: center;
	}
	a .numero {
		color: var(--acento);
	}
	strong {
		display: block;
		font-size: 1.0625rem;
		font-weight: 600;
		letter-spacing: -0.01em;
	}
	a span:not(.numero) {
		color: var(--gris);
	}
	a strong {
		color: var(--texto);
	}
	details {
		margin: -0.5rem 1.25rem 1rem 4rem;
		font-size: 0.875rem;
		color: var(--gris);
	}
	details p {
		margin: 0.25rem 0 0;
	}
	@media (max-width: 34rem) {
		li > a,
		li > div {
			grid-template-columns: 1.25rem minmax(0, 1fr);
			gap: 0.25rem 0.75rem;
			padding: 1rem;
		}
		.numero {
			align-self: start;
			line-height: 1.6;
		}
		li > a > :global(:last-child) {
			grid-column: 2;
			margin-top: 0.35rem;
		}
		details {
			margin: -0.5rem 1rem 1rem 3rem;
		}
	}
</style>
