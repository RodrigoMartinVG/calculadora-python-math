<script lang="ts">
	/** Los tres palos de Hanoi. Cada disco es siempre el mismo, y se le ve pasar de uno a otro. */
	interface Props {
		nombres: string[];
		/** Los discos de cada palo, de abajo arriba. El 1 es el más chico. */
		torres: number[][];
		/** El que está en el aire, encima de su palo. */
		alzado?: number | null;
		hecho?: boolean;
		/** Si se puede jugar: cada palo es un botón. */
		alTocar?: (palo: number) => void;
	}
	let { nombres, torres, alzado = null, hecho = false, alTocar }: Props = $props();

	const cuantos = $derived(torres.flat().length);
	const discos = $derived(
		torres
			.flatMap((torre, palo) => torre.map((disco, altura) => ({ disco, palo, altura })))
			.sort((a, b) => a.disco - b.disco)
	);
	const dice = (palo: number) =>
		torres[palo]!.length ? `discos ${torres[palo]!.toReversed().join(', ')}` : 'vacío';
</script>

<div class="palos" style:--n={cuantos}>
	{#each nombres as nombre, palo (palo)}
		{#if alTocar}
			<button
				type="button"
				class="palo"
				aria-label="Palo {nombre}: {dice(palo)}"
				onclick={() => alTocar(palo)}
			>
				<i></i><b>{nombre}</b>
			</button>
		{:else}
			<div class="palo"><i></i><b>{nombre}</b></div>
		{/if}
	{/each}
	{#each discos as { disco, palo, altura } (disco)}
		<span
			class={['disco', { alzado: disco === alzado, hecho }]}
			style:--palo={palo}
			style:--altura={disco === alzado ? cuantos + 0.6 : altura}
			style:--ancho={cuantos > 1 ? 0.34 + (0.56 * (disco - 1)) / (cuantos - 1) : 0.6}
		>
			{disco}
		</span>
	{/each}
</div>

<style>
	.palos {
		--alto: 1.375rem;
		--rotulo: 1.75rem;
		position: relative;
		display: grid;
		grid-template-columns: repeat(3, 1fr);
		max-width: 34rem;
		height: calc((var(--n) + 1.8) * var(--alto) + var(--rotulo));
		margin-inline: auto;
	}
	.palo {
		position: relative;
		display: grid;
		grid-template-columns: 100%;
		align-items: end;
		justify-items: center;
		width: 100%;
		height: 100%;
		padding: 0;
		font: 500 0.875rem var(--mono);
		color: var(--gris);
		background: none;
		border: none;
		border-radius: 6px;
	}
	button.palo {
		cursor: pointer;
	}
	button.palo:hover {
		background: var(--sutil);
	}
	.palo b {
		height: var(--rotulo);
		padding-top: 0.375rem;
		font-weight: 500;
		width: 100%;
		border-top: 1px solid var(--gris);
		text-align: center;
	}
	i {
		position: absolute;
		bottom: var(--rotulo);
		width: 1px;
		height: calc((var(--n) + 0.4) * var(--alto));
		background: var(--tenue);
	}
	.disco {
		position: absolute;
		left: calc((var(--palo) + 0.5 - var(--ancho) / 2) * 100% / 3);
		bottom: calc(var(--rotulo) + var(--altura) * var(--alto));
		display: grid;
		place-items: center;
		width: calc(var(--ancho) * 100% / 3);
		height: calc(var(--alto) - 2px);
		font: 500 0.75rem var(--mono);
		background: var(--papel);
		border: 1px solid var(--gris);
		border-radius: 4px;
		pointer-events: none;
		transition:
			left 0.45s var(--curva),
			bottom 0.45s var(--curva),
			background 0.3s,
			border-color 0.3s,
			color 0.3s;
	}
	.alzado {
		background: var(--tinte);
		border-color: var(--acento);
	}
	.hecho {
		background: var(--acento);
		border-color: var(--acento);
		color: var(--sobre-acento);
	}
</style>
