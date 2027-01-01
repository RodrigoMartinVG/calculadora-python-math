<script lang="ts">
	/** Lo que hace una matriz de 2 por 2 con el plano: a dónde lleva un cuadrado. */
	let { nombre, filas }: { nombre: string; filas: (string | number)[][] } = $props();

	const L = 190;
	const [a, b, c, d] = $derived(filas.flat().map(Number) as [number, number, number, number]);
	/** Las cuatro esquinas del cuadrado, antes y después. */
	const antes = [
		[0, 0],
		[1, 0],
		[1, 1],
		[0, 1]
	] as const;
	const despues = $derived(antes.map(([x, y]) => [a * x + b * y, c * x + d * y] as const));
	const radio = $derived(
		Math.max(1, ...despues.flatMap(([x, y]) => [Math.abs(x), Math.abs(y)])) * 1.15
	);
	const trazo = $derived((puntos: readonly (readonly [number, number])[]) =>
		puntos
			.map(([x, y]) => `${L / 2 + (x / radio) * (L / 2)} ${L / 2 - (y / radio) * (L / 2)}`)
			.join('L')
	);
</script>

<figure>
	<svg
		viewBox="0 0 {L} {L}"
		role="img"
		aria-label="{nombre} lleva el cuadrado de lado 1 a un paralelogramo con lados ({a}, {c}) y ({b}, {d})"
	>
		<path class="eje" d="M0 {L / 2}H{L}M{L / 2} 0V{L}" />
		<path class="antes" d="M{trazo(antes)}z" />
		<path class="despues" d="M{trazo(despues)}z" />
	</svg>
	<figcaption>
		En punteado, un cuadrado de lado 1. En azul, a dónde lo lleva <code>{nombre}</code>.
	</figcaption>
</figure>

<style>
	figure {
		margin: 1rem 0 0;
	}
	svg {
		display: block;
		width: 100%;
		max-width: 190px;
	}
	path {
		fill: none;
	}
	.eje {
		stroke: var(--linea);
	}
	.antes {
		stroke: var(--gris);
		stroke-dasharray: 3 3;
	}
	.despues {
		fill: var(--tinte);
		stroke: var(--acento);
		stroke-width: 1.5;
		transition: d 0.5s var(--curva);
	}
	figcaption {
		margin-top: 0.5rem;
		font-size: 0.875rem;
		color: var(--gris);
	}
</style>
