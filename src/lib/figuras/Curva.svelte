<script lang="ts">
	/** La gráfica de una función, o de varias. Donde no existe, el trazo se corta. */
	type Punto = [x: number, y: number | null];
	interface Props {
		curvas: { nombre: string; puntos: Punto[] }[];
		/** Solo los puntos, sin unirlos. */
		sueltos?: boolean;
		alto?: number;
	}
	let { curvas, sueltos = false, alto = 170 }: Props = $props();

	const M = { izq: 4, der: 4, arriba: 14, abajo: 20 };
	let ancho = $state(280);

	const alturas = $derived(
		curvas
			.flatMap(({ puntos }) => puntos.flatMap(([, y]) => (y === null ? [] : [y])))
			.sort((a, b) => a - b)
	);
	/** Si se dispara, como 1/x cerca de 0, se enseña lo que hay en el medio. */
	const [bajo, arriba] = $derived.by(() => {
		if (!alturas.length) return [-1, 1];
		const en = (parte: number) => alturas[Math.round((alturas.length - 1) * parte)]!;
		let [a, b] = [en(0), en(1)];
		const [c, d] = [en(0.05), en(0.95)];
		if (b - a > 8 * (d - c) && d > c) [a, b] = [c, d];
		return a === b ? [a - 1, b + 1] : [a, b];
	});
	const equis = $derived(curvas.flatMap(({ puntos }) => puntos.map(([x]) => x)));
	const [desde, hasta] = $derived([Math.min(...equis), Math.max(...equis)]);
	const x = $derived(
		(v: number) => M.izq + ((v - desde) / (hasta - desde || 1)) * (ancho - M.izq - M.der)
	);
	const y = $derived(
		(v: number) => M.arriba + ((arriba - v) / (arriba - bajo)) * (alto - M.arriba - M.abajo)
	);
	function trazo(puntos: Punto[]) {
		let texto = '';
		let antes: number | null = null;
		for (const [px, py] of puntos) {
			// Un salto enorme entre dos puntos seguidos no es una línea: es un hueco.
			const sigue = antes !== null && py !== null && Math.abs(py - antes) < 3 * (arriba - bajo);
			if (py !== null) texto += `${sigue ? 'L' : 'M'}${x(px).toFixed(1)} ${y(py).toFixed(1)}`;
			antes = py;
		}
		return texto;
	}
	const corto = (v: number) =>
		Number(v.toPrecision(3)).toLocaleString('es', { useGrouping: false });
	const id = $props.id();
</script>

<div bind:clientWidth={ancho}>
	<svg
		viewBox="0 0 {ancho} {alto}"
		height={alto}
		role="img"
		aria-label="Gráfica de {curvas.map((c) => c.nombre).join(' y ')}, entre {corto(desde)} y {corto(
			hasta
		)}: va de {corto(bajo)} a {corto(arriba)}"
	>
		<clipPath {id}>
			<rect y={M.arriba - 2} width={ancho} height={alto - M.arriba - M.abajo + 4} />
		</clipPath>
		{#if bajo <= 0 && arriba >= 0}<path class="eje" d="M0 {y(0)}H{ancho}" />{/if}
		{#if desde <= 0 && hasta >= 0}<path class="eje" d="M{x(0)} {M.arriba}V{alto - M.abajo}" />{/if}
		<g clip-path="url(#{id})">
			{#each curvas as { nombre, puntos }, i (nombre)}
				{#if sueltos}
					{#each puntos as [px, py] (px)}
						{#if py !== null}<circle class={{ otra: i > 0 }} cx={x(px)} cy={y(py)} r="2.5" />{/if}
					{/each}
				{:else}
					<path class={['curva', { otra: i > 0 }]} d={trazo(puntos)} />
				{/if}
			{/each}
		</g>
		<text x={M.izq} y={alto - 5}>{corto(desde)}</text>
		<text x={ancho - M.der} y={alto - 5} text-anchor="end">{corto(hasta)}</text>
		<text x={ancho - M.der} y={M.arriba - 3} text-anchor="end">{corto(arriba)}</text>
		<text x={ancho - M.der} y={alto - M.abajo - 3} text-anchor="end">{corto(bajo)}</text>
	</svg>
</div>

<style>
	svg {
		display: block;
		width: 100%;
	}
	path {
		fill: none;
	}
	.eje {
		stroke: var(--linea);
	}
	.curva {
		stroke: var(--acento);
		stroke-width: 1.5;
	}
	circle {
		fill: var(--acento);
	}
	path.otra {
		stroke: var(--texto);
		stroke-dasharray: 5 3;
	}
	circle.otra {
		fill: var(--texto);
	}
	text {
		font: 0.6875rem var(--mono);
		fill: var(--gris);
		paint-order: stroke;
		stroke: var(--papel);
		stroke-width: 3px;
	}
</style>
