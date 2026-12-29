<script lang="ts">
	import type { Algoritmo } from '#lib/fichas.ts';

	let { algoritmo }: { algoritmo: Algoritmo } = $props();
</script>

<section>
	<h2>Línea por línea</h2>
	{#each algoritmo.lineas as html, i (i)}
		<div class="par">
			<div class="linea">
				<span class="numero" aria-hidden="true">{i + 1}</span><code>{@html html}</code>
			</div>
			<p>{@html algoritmo.explicaciones[i]}</p>
		</div>
	{/each}
</section>

<style>
	.par {
		display: grid;
		grid-template-columns: minmax(0, 1.35fr) minmax(0, 1fr);
		gap: 0 1.25rem;
		padding: 0.5rem 0;
		border-top: 1px solid var(--linea);
	}
	.linea {
		display: flex;
		overflow-x: auto;
	}
	.linea .numero {
		width: 1.8rem;
		padding-right: 0.7rem;
	}
	p {
		margin: 0;
		font-size: 1rem;
	}
	@media (max-width: 40rem) {
		.par {
			grid-template-columns: minmax(0, 1fr);
		}
		p {
			padding-left: 1.8rem;
		}
	}
</style>
