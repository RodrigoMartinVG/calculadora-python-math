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
	Dieciséis etapas, cada una con su pregunta. El orden importa, porque cada etapa usa lo de las
	anteriores, pero nada está bloqueado.
</p>
<p><Seguir fichas={data.fichas} /></p>

<ol>
	{#each data.etapas as { numero, titulo, pregunta, temas, fichas } (numero)}
		<li>
			{#if fichas.length}
				<a href={resolve('/aprender/[etapa]', { etapa: `${numero}` })}>
					<span class="numero">{numero}</span>
					<span>
						<strong>{titulo}</strong>
						{pregunta}
					</span>
					<Avance {fichas} total={temas.length} />
				</a>
			{:else}
				<div>
					<span class="numero">{numero}</span>
					<span>
						<strong>{titulo}</strong>
						{pregunta}
						<small>En preparación: {temas.join(', ')}.</small>
					</span>
				</div>
			{/if}
		</li>
	{/each}
</ol>
<Copia />

<style>
	p {
		margin: 1rem 0 0;
	}
	ol {
		margin: 3rem 0 0;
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
	small {
		display: block;
		margin-top: 0.35rem;
		font-size: 0.875rem;
	}
	@media (max-width: 34rem) {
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
