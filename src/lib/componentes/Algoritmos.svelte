<script lang="ts">
	import ChevronRight from '@lucide/svelte/icons/chevron-right';
	import { mesa } from '#lib/laboratorio.svelte.ts';

	/** Lo primero que se ejecuta en un cuaderno, sin que haya que escribirlo, y lo que trae. */
	let { etapas }: { etapas: { titulo: string; algoritmos: string[] }[] } = $props();

	const cuantos = $derived(etapas.flatMap(({ algoritmos }) => algoritmos).length);
</script>

<details class="pieza">
	<summary>
		<ChevronRight /><code>from algoritmos import *</code>
		<span>{cuantos} algoritmos ya cargados</span>
	</summary>
	<dl>
		{#each etapas as { titulo, algoritmos } (titulo)}
			<dt>{titulo}</dt>
			<dd>
				{#each algoritmos as nombre (nombre)}
					<button type="button" onclick={() => mesa.consultar(`algoritmo/${nombre}`)}>
						{nombre}
					</button>
				{/each}
			</dd>
		{/each}
	</dl>
</details>

<style>
	summary {
		display: flex;
		flex-wrap: wrap;
		gap: 0 0.6rem;
		align-items: center;
		padding: 0.35rem 0.85rem;
		font-size: 0.8125rem;
		color: var(--gris);
		border-radius: 7px;
	}
	summary:hover {
		background: var(--sutil);
	}
	summary :global(.lucide-icon) {
		width: 0.875rem;
		height: 0.875rem;
		transition: rotate 0.15s;
	}
	[open] summary :global(.lucide-icon) {
		rotate: 90deg;
	}
	[open] summary {
		border-bottom: 1px solid var(--linea);
		border-radius: 7px 7px 0 0;
	}
	summary span {
		margin-left: auto;
	}
	dl {
		display: grid;
		grid-template-columns: max-content minmax(0, 1fr);
		gap: 0.6rem 1.25rem;
		margin: 0;
		padding: 0.75rem 0.85rem;
	}
	dt {
		font-size: 0.8125rem;
		line-height: 1.625rem;
		color: var(--gris);
	}
	dd {
		display: flex;
		flex-wrap: wrap;
		gap: 0.35rem;
		margin: 0;
	}
	button {
		min-height: 1.625rem;
		padding: 0 0.5rem;
		font: 0.8125rem var(--mono);
		border-radius: 5px;
	}
	button:hover:not(:disabled) {
		border-color: var(--acento);
	}
	@media (pointer: coarse) {
		summary {
			min-height: 2.75rem;
		}
		button {
			min-height: 2.5rem;
		}
	}
	@container centro (max-width: 34rem) {
		dl {
			grid-template-columns: minmax(0, 1fr);
			gap: 0.25rem;
		}
		dd + dt {
			margin-top: 0.5rem;
		}
	}
</style>
