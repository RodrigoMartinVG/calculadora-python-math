<script lang="ts">
	/**
	 * El suelo de 48 por 18 del que sale Euclides. Con `baldosa`, cubierto con baldosas de ese
	 * lado, y lo que sobra, rayado. Sin ella, con los cuadrados que se van marcando a mano.
	 */
	let { baldosa }: { baldosa?: number } = $props();

	const [LARGO, ALTO] = [48, 18];
	const trama = $props.id();

	interface Cuadro {
		x: number;
		y: number;
		lado: number;
	}
	const CORTES: Cuadro[] = [
		{ x: 0, y: 0, lado: 18 },
		{ x: 18, y: 0, lado: 18 },
		{ x: 36, y: 0, lado: 12 },
		{ x: 36, y: 12, lado: 6 },
		{ x: 42, y: 12, lado: 6 }
	];
	const cubierto = $derived.by(() => {
		if (!baldosa) return null;
		const lado = baldosa;
		const [columnas, filas] = [Math.floor(LARGO / lado), Math.floor(ALTO / lado)];
		return {
			lado,
			ancho: columnas * lado,
			alto: filas * lado,
			cuadros: Array.from({ length: columnas * filas }, (_, i): Cuadro => ({
				x: (i % columnas) * lado,
				y: Math.floor(i / columnas) * lado,
				lado
			}))
		};
	});
	const justo = $derived(cubierto?.ancho === LARGO && cubierto.alto === ALTO);
	const nombre = $derived(
		cubierto
			? `Suelo de ${LARGO} por ${ALTO} con baldosas de ${cubierto.lado}`
			: `Suelo de ${LARGO} por ${ALTO} dividido en dos cuadrados de 18, uno de 12 y dos de 6`
	);
</script>

<div class="suelo">
	<svg viewBox="0 0 {LARGO} {ALTO}" role="img" aria-label={nombre}>
		<defs>
			<pattern
				id={trama}
				width="0.9"
				height="0.9"
				patternUnits="userSpaceOnUse"
				patternTransform="rotate(45)"
			>
				<path d="M0 0V0.9" />
			</pattern>
		</defs>
		{#if cubierto && !justo}
			<path
				fill="url(#{trama})"
				d="M{cubierto.ancho} 0H{LARGO}V{ALTO}H0V{cubierto.alto}H{cubierto.ancho}z"
			/>
		{/if}
		{#each cubierto?.cuadros ?? CORTES as { x, y, lado }, i (i)}
			<rect class={{ justo, corte: !cubierto }} {x} {y} width={lado} height={lado} />
			{#if !cubierto}<text x={x + lado / 2} y={y + lado / 2} dy="0.35em">{lado}</text>{/if}
		{/each}
		<rect class="marco" width={LARGO} height={ALTO} />
	</svg>
	<span aria-hidden="true">{ALTO}</span>
	<span aria-hidden="true">{LARGO}</span>
</div>

<style>
	.suelo {
		display: grid;
		grid-template-columns: minmax(0, 1fr) auto;
		gap: 0.35rem 0.75rem;
		align-items: center;
		justify-items: center;
		font: 500 0.875rem var(--mono);
	}
	svg {
		display: block;
		width: 100%;
		overflow: visible;
	}
	rect {
		fill: var(--sutil);
		stroke: var(--gris);
		vector-effect: non-scaling-stroke;
	}
	.corte {
		fill: none;
	}
	.justo {
		fill: var(--tinte);
		stroke: var(--acento);
	}
	.marco {
		fill: none;
		stroke: var(--texto);
		stroke-width: 1.25;
	}
	pattern path {
		stroke: var(--gris);
		stroke-width: 0.18;
	}
	text {
		font-size: 1.9px;
		text-anchor: middle;
		fill: var(--texto);
	}
</style>
