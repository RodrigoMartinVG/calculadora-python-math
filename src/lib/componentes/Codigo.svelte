<script lang="ts">
	interface Props {
		/** HTML de cada línea, ya coloreado. */
		lineas: string[];
		activa?: number | null;
		alTocar?: (linea: number) => void;
	}
	let { lineas, activa = null, alTocar }: Props = $props();
</script>

<div class="codigo">
	{#each lineas as html, i (i)}
		{#if alTocar}
			<button
				type="button"
				class={['linea', { activa: activa === i + 1 }]}
				aria-pressed={activa === i + 1}
				onclick={() => alTocar(i + 1)}
			>
				<span class="numero" aria-hidden="true">{i + 1}</span><code>{@html html}</code>
			</button>
		{:else}
			<div class={['linea', { activa: activa === i + 1 }]}>
				<span class="numero" aria-hidden="true">{i + 1}</span><code>{@html html}</code>
			</div>
		{/if}
	{/each}
</div>

<style>
	.codigo {
		background: var(--panel);
		border-radius: 8px;
		padding: 0.6rem 0;
		margin: 1rem 0 0.5rem;
		overflow-x: auto;
	}
	.linea {
		display: flex;
		width: max-content;
		min-width: 100%;
		padding: 0.1rem 1rem 0.1rem 0;
		line-height: 1.6;
	}
	button.linea {
		border: 0;
		border-radius: 0;
		background: none;
		text-align: left;
		font-size: inherit;
	}
	button.linea:hover {
		background: var(--linea);
	}
	button.linea:focus-visible {
		outline-offset: -2px;
	}
	.linea.activa,
	button.linea.activa {
		background: var(--marca);
	}
</style>
