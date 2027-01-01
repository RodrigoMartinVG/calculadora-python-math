<script lang="ts">
	/** Una lista de números, en barras. Las negativas cuelgan del cero. */
	let { nombre, numeros }: { nombre: string; numeros: number[] } = $props();

	const ALTO = 110;
	const [bajo, alto] = $derived([Math.min(0, ...numeros), Math.max(0, ...numeros)]);
	const y = $derived((valor: number) => ((alto - valor) / (alto - bajo || 1)) * ALTO);
	let caja = $state(280);
	const paso = $derived(Math.min(28, caja / numeros.length));
	const grosor = $derived(Math.max(1, paso - (paso > 6 ? 3 : 1)));
</script>

<div bind:clientWidth={caja}>
	<svg
		viewBox="0 0 {caja} {ALTO + 2}"
		role="img"
		aria-label="{nombre}: {numeros.length} números, entre {Math.min(...numeros)} y {Math.max(
			...numeros
		)}"
	>
		{#each numeros as valor, i (i)}
			<rect
				x={i * paso}
				y={Math.min(y(valor), y(0))}
				width={grosor}
				height={Math.max(1, Math.abs(y(valor) - y(0)))}
			/>
		{/each}
		<path d="M0 {y(0)}H{numeros.length * paso}" />
	</svg>
</div>

<style>
	svg {
		display: block;
		width: 100%;
	}
	rect {
		fill: var(--tenue);
	}
	path {
		stroke: var(--gris);
	}
</style>
