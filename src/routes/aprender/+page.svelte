<script lang="ts">
	import { resolve } from '$app/paths';
	import Avance from '#lib/componentes/Avance.svelte';
	import Copia from '#lib/componentes/Copia.svelte';
	import Seguir from '#lib/componentes/Seguir.svelte';

	let { data } = $props();
</script>

<svelte:head><title>Aprender · Algoritmos</title></svelte:head>

<h1>Aprender</h1>
<p class="lectura">
	Cuatro bloques, y en cada uno cuatro etapas que empiezan con una pregunta. El orden importa,
	porque cada etapa usa lo de las anteriores, pero nada está bloqueado.
</p>
<p><Seguir fichas={data.fichas} /></p>

{#each data.bloques as { titulo, podras, etapas } (titulo)}
	<h2>{titulo}</h2>
	<p class="lectura"><b>Al terminar podrás</b> {@html podras}</p>
	<ol>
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
		margin: 4rem 0 0;
		font-size: 1.5rem;
	}
	h2 + p {
		margin-top: 0.35rem;
	}
	ol {
		margin: 1.5rem 0 0;
		padding: 0;
		list-style: none;
		border-bottom: 1px solid var(--linea);
	}
	li {
		border-top: 1px solid var(--linea);
	}
	a,
	div {
		display: grid;
		grid-template-columns: 2.5rem minmax(0, 1fr) auto;
		gap: 0.25rem 1rem;
		align-items: baseline;
		padding: 1.25rem 0;
		text-decoration: none;
	}
	div {
		color: var(--gris);
	}
	.numero {
		width: auto;
		padding: 0;
	}
	strong {
		display: block;
		font-size: 1.25rem;
		font-weight: 500;
		letter-spacing: -0.01em;
	}
	a:hover strong {
		text-decoration: underline;
		text-decoration-thickness: 1px;
	}
	details {
		margin: -0.75rem 0 1rem 3.5rem;
		font-size: 0.875rem;
		color: var(--gris);
	}
	details p {
		margin: 0.25rem 0 0;
	}
	summary {
		cursor: pointer;
	}
	@media (max-width: 34rem) {
		details {
			margin-left: 2.75rem;
		}
		a,
		div {
			grid-template-columns: 1.75rem minmax(0, 1fr);
		}
		a > :global(:last-child) {
			grid-column: 2;
			margin-top: 0.35rem;
		}
	}
</style>
