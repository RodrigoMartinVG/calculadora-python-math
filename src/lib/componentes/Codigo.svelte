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
		margin: 1.25rem 0 0.5rem;
		overflow-x: auto;
	}
	.linea {
		display: flex;
		justify-content: flex-start;
		gap: 0;
		width: max-content;
		min-width: 100%;
		min-height: 0;
		padding: 0 0.75rem 0 0;
		line-height: 2.1;
		border-radius: 5px;
		transition: background 0.25s;
	}
	button.linea {
		border: 0;
		font-weight: 400;
	}
	button.linea:hover {
		background: var(--sutil);
	}
	button.linea:focus-visible {
		outline-offset: -2px;
	}
	.linea.activa,
	button.linea.activa {
		background: var(--tinte);
	}
	.activa .numero {
		color: var(--acento);
	}
</style>
