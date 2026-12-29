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
		grid-template-columns: minmax(0, 24rem) minmax(0, 1fr);
		gap: 0 2.5rem;
		padding: 0.75rem 0;
		border-top: 1px solid var(--linea);
	}
	.linea {
		display: flex;
		overflow-x: auto;
	}
	.linea .numero {
		width: 2rem;
		padding: 0;
	}
	p {
		margin: 0;
		max-width: 34rem;
	}
	@media (max-width: 40rem) {
		.par {
			grid-template-columns: minmax(0, 1fr);
		}
		p {
			padding-left: 2rem;
		}
	}
</style>
