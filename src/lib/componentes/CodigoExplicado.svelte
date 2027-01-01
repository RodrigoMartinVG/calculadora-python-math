<script lang="ts">
	import type { Algoritmo } from '#lib/fichas.ts';

	let { algoritmo }: { algoritmo: Algoritmo } = $props();

	const largo = $derived(Math.max(...algoritmo.fuente.split('\n').map((linea) => linea.length)));
</script>

<details class="pieza">
	<summary>El algoritmo, línea por línea</summary>
	{#each algoritmo.lineas as html, i (i)}
		<div class="par" style:--largo={largo}>
			<div class="linea">
				<span class="numero" aria-hidden="true">{i + 1}</span><code>{@html html}</code>
			</div>
			<p>{@html algoritmo.explicaciones[i] ?? ''}</p>
		</div>
	{/each}
</details>

<style>
	details {
		margin-top: 1.5rem;
		overflow: clip;
	}
	summary {
		padding: 0.75rem 1rem;
		font-weight: 600;
	}
	summary:hover {
		background: var(--sutil);
	}
	.par {
		display: grid;
		/* Lo que ocupa la línea más larga, con su número. */
		grid-template-columns: max(24rem, calc(var(--largo) * 0.565rem + 2rem)) minmax(0, 1fr);
		gap: 0 2.5rem;
		padding: 0.75rem 1rem;
		border-top: 1px solid var(--linea);
	}
	.linea {
		display: flex;
	}
	.linea .numero {
		width: 2rem;
		padding: 0;
	}
	p {
		margin: 0;
		max-width: 34rem;
	}
	@media (max-width: 60rem) {
		.par {
			grid-template-columns: minmax(0, 1fr);
		}
		.linea code {
			white-space: pre-wrap;
			overflow-wrap: anywhere;
		}
		p {
			padding-left: 2rem;
		}
	}
</style>
