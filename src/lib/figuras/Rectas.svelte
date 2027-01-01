<script lang="ts">
	/** Las ecuaciones de dos incógnitas, cada una como una recta, y el punto en el que se cruzan. */
	interface Props {
		/** Los números de `a·x + b·y = c`. */
		rectas: [a: number, b: number, c: number][];
		incognitas: [string, string];
		solucion: [number, number] | null;
	}
	let { rectas, incognitas, solucion }: Props = $props();

	const ALTO = 230;
	let caja = $state(320);
	const ancho = $derived(Math.min(caja, 420));

	/** Lo que se ve: el cero, la solución y, si caben, los cortes con los ejes. */
	const [cx, cy, radio] = $derived.by(() => {
		const [sx, sy] = solucion ?? [0, 0];
		const lejos = Math.max(Math.abs(sx), Math.abs(sy));
		const cortes = rectas
			.flatMap(([a, b, c]) => [a ? c / a : 0, b ? c / b : 0])
			.map(Math.abs)
			.filter((corte) => corte <= 3 * Math.max(lejos, 3));
		const r = Math.max(2, lejos, ...cortes) * 1.15;
		return [0, 0, r];
	});
	const escala = $derived(Math.min(ancho, ALTO) / (2 * radio));
	const x = $derived((v: number) => ancho / 2 + (v - cx) * escala);
	const y = $derived((v: number) => ALTO / 2 - (v - cy) * escala);
	/** La recta, larga de sobra: lo que sale del dibujo se corta. */
	const trazo = $derived(([a, b, c]: [number, number, number]) => {
		const largo = Math.hypot(a, b);
		if (!largo) return '';
		const [px, py] = [(a * c) / largo ** 2, (b * c) / largo ** 2];
		const lejos = 4 * radio + Math.hypot(px, py);
		const [dx, dy] = [(-b / largo) * lejos, (a / largo) * lejos];
		return `M${x(px - dx)} ${y(py - dy)}L${x(px + dx)} ${y(py + dy)}`;
	});
	const corto = (n: number) => Number(n.toFixed(2)).toLocaleString('es');
	/** Una rayita en cada unidad, o de varias en varias. */
	const cada = $derived(
		[1, 2, 5, 10, 20, 50, 100, 200, 500, 1000].find((n) => n * escala > 22) ??
			10 ** Math.ceil(Math.log10(radio / 3))
	);
	const marcas = $derived(
		Array.from({ length: 41 }, (_, k) => (k - 20) * cada).filter(
			(v) => v && Math.abs(v) * escala < Math.max(ancho, ALTO) / 2 - 8
		)
	);
	const id = $props.id();
</script>

<div bind:clientWidth={caja}>
	<svg
		viewBox="0 0 {ancho} {ALTO}"
		width={ancho}
		height={ALTO}
		role="img"
		aria-label="{rectas.length} rectas{solucion
			? `, que se cruzan en ${incognitas[0]} = ${corto(solucion[0])}, ${incognitas[1]} = ${corto(solucion[1])}`
			: ''}"
	>
		<clipPath {id}><rect width={ancho} height={ALTO} /></clipPath>
		<g clip-path="url(#{id})">
			<path class="eje" d="M0 {y(0)}H{ancho}M{x(0)} 0V{ALTO}" />
			{#each marcas as v (v)}
				<path class="eje" d="M{x(v)} {y(0) - 3}v6M{x(0) - 3} {y(v)}h6" />
				<text x={x(v)} y={y(0) + 14} text-anchor="middle">{v}</text>
				{#if Math.abs(v) * escala < ALTO / 2 - 14}
					<text x={x(0) - 6} y={y(v) + 4} text-anchor="end">{v}</text>
				{/if}
			{/each}
			{#each rectas as recta, i (i)}
				<path class={['recta', `estilo-${i % 3}`]} d={trazo(recta)} />
			{/each}
			{#if solucion}
				<circle cx={x(solucion[0])} cy={y(solucion[1])} r="4.5" />
			{/if}
			<text class="nombre" x={ancho - 6} y={y(0) - 6} text-anchor="end">{incognitas[0]}</text>
			<text class="nombre" x={x(0) + 8} y="12">{incognitas[1]}</text>
		</g>
	</svg>
</div>

<style>
	svg {
		display: block;
		max-width: 100%;
	}
	path {
		fill: none;
	}
	.eje {
		stroke: var(--linea);
	}
	.recta {
		stroke: var(--texto);
		stroke-width: 1.5;
	}
	/* Cada recta, con un trazo distinto. El azul es para la solución. */
	.estilo-1 {
		stroke-dasharray: 6 3;
	}
	.estilo-2 {
		stroke-dasharray: 2 3;
	}
	circle {
		fill: var(--acento);
		stroke: var(--papel);
		stroke-width: 1.5;
	}
	text {
		font: 0.6875rem var(--mono);
		fill: var(--gris);
		paint-order: stroke;
		stroke: var(--papel);
		stroke-width: 3px;
	}
	.nombre {
		fill: var(--texto);
	}
</style>
