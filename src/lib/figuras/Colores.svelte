<script lang="ts">
	/** Una matriz vista desde lejos: cuanto mayor es el número, más oscura la casilla. */
	let { nombre, filas }: { nombre: string; filas: number[][] } = $props();

	const L = 190;
	const ancho = $derived(Math.max(...filas.map((fila) => fila.length)));
	const lado = $derived(Math.min(30, L / Math.max(ancho, filas.length)));
	const mayor = $derived(Math.max(...filas.flat().map(Math.abs)) || 1);
	const hayNegativos = $derived(filas.flat().some((v) => v < 0));
</script>

<figure>
	<svg
		viewBox="0 0 {ancho * lado} {filas.length * lado}"
		width={ancho * lado}
		role="img"
		aria-label="{nombre} en colores: {filas.length} filas y {ancho} columnas"
	>
		{#each filas as fila, i (i)}
			{#each fila as valor, j (j)}
				<rect
					class={{ menos: valor < 0 }}
					x={j * lado + 0.5}
					y={i * lado + 0.5}
					width={Math.max(0.5, lado - 1)}
					height={Math.max(0.5, lado - 1)}
					fill-opacity={Math.abs(valor) / mayor}
				/>
			{/each}
		{/each}
	</svg>
	<figcaption>
		Más oscuro, mayor{hayNegativos ? '. En gris, los negativos' : ''}.
	</figcaption>
</figure>

<style>
	figure {
		margin: 0;
	}
	svg {
		display: block;
		max-width: 100%;
	}
	rect {
		fill: var(--acento);
		stroke: var(--linea);
		stroke-width: 0.5;
	}
	.menos {
		fill: var(--texto);
	}
	figcaption {
		margin-top: 0.5rem;
		font-size: 0.875rem;
		color: var(--gris);
	}
</style>
