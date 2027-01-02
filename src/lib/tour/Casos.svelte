<script lang="ts">
	import Check from '@lucide/svelte/icons/check';
	import X from '@lucide/svelte/icons/x';
	import type { Caso, Probado } from './tour.ts';

	/** Con qué se prueba lo que se escribe desde cero, y qué ha dado con cada dato. */
	let { casos, probados }: { casos: Caso[]; probados: Probado[] } = $props();
</script>

<div>
	<p class="nota">Se prueba con:</p>
	<ul>
		{#each casos as { con, da }, i (con)}
			{const suyo = $derived(probados[i])}
			<li>
				<code>{con}</code>
				<span>
					{#if suyo?.bien}<Check aria-label="Bien:" />{:else if suyo}<X aria-label="Mal:" />{/if}
					<code>{da}</code>{#if suyo?.falta}, pero falta la línea <code>{suyo.falta}</code>
					{:else if suyo && !suyo.bien}, pero da <code>{suyo.dio || 'nada'}</code>{/if}
				</span>
			</li>
		{/each}
	</ul>
</div>

<style>
	div {
		padding: 0.75rem 1rem;
		font-size: 0.9375rem;
		border-top: 1px solid var(--linea);
	}
	p {
		margin: 0;
	}
	ul {
		margin: 0.35rem 0 0;
		padding: 0;
		list-style: none;
	}
	li {
		display: grid;
		grid-template-columns: minmax(0, 1fr) minmax(0, 1.3fr);
		gap: 0 1rem;
		padding: 0.3rem 0;
		border-top: 1px solid var(--linea);
	}
	code {
		overflow-wrap: anywhere;
		white-space: pre-wrap;
	}
	div :global(.lucide-icon) {
		vertical-align: -0.15em;
		color: var(--bien);
	}
	div :global(.lucide-x) {
		color: var(--mal);
	}
</style>
