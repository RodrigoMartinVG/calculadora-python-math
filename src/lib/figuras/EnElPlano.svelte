<script lang="ts">
	import { decir } from './numeros.ts';

	/** Números complejos, cada uno en su sitio: a la derecha la parte real, y arriba la imaginaria. */
	let { nombre, numeros }: { nombre: string; numeros: [number, number][] } = $props();

	const L = 190;
	const uno = $derived(numeros.length === 1 ? numeros[0]! : null);
	const radio = $derived(
		(Math.max(...numeros.flat().map(Math.abs)) || 1) * 1.2 // con sitio para la punta
	);
	const x = $derived((valor: number) => L / 2 + (valor / radio) * (L / 2));
	const y = $derived((valor: number) => L / 2 - (valor / radio) * (L / 2));
	const modulo = $derived(uno ? Math.hypot(...uno) : 0);
	const grados = $derived(uno ? (Math.atan2(uno[1], uno[0]) * 180) / Math.PI : 0);
</script>

<figure>
	<svg
		viewBox="0 0 {L} {L}"
		role="img"
		aria-label={uno
			? `${nombre} está a ${decir(uno[0])} del cero en horizontal y a ${decir(uno[1])} en vertical`
			: `${nombre}: ${numeros.length} números complejos en el plano`}
	>
		<path class="eje" d="M0 {L / 2}H{L}M{L / 2} 0V{L}" />
		{#if uno}
			<path class="partes" d="M{x(0)} {y(uno[1])}H{x(uno[0])}V{y(0)}" />
			<path class="modulo" d="M{x(0)} {y(0)}L{x(uno[0])} {y(uno[1])}" />
		{/if}
		{#each numeros as [a, b], i (i)}<circle cx={x(a)} cy={y(b)} r="3.5" />{/each}
	</svg>
	<figcaption>
		{#if uno}
			A la derecha, su parte real; hacia arriba, la imaginaria. Está a {decir(modulo)} del cero{modulo
				? `, con un ángulo de ${decir(grados)}°`
				: ''}.
		{:else}
			A la derecha, la parte real de cada uno; hacia arriba, la imaginaria. Los que están sobre la
			línea horizontal son números corrientes.
		{/if}
	</figcaption>
</figure>

<style>
	figure {
		margin: 0.75rem 0 0;
	}
	svg {
		display: block;
		width: 100%;
		max-width: 190px;
	}
	path {
		fill: none;
		stroke: var(--linea);
	}
	.partes {
		stroke: var(--gris);
		stroke-dasharray: 3 3;
	}
	.modulo {
		stroke: var(--acento);
		stroke-width: 1.5;
	}
	circle {
		fill: var(--acento);
	}
	figcaption {
		margin-top: 0.5rem;
		font-size: 0.875rem;
		color: var(--gris);
	}
</style>
