<script lang="ts">
	import type { PropsFigura } from './figuras.ts';
	import { lista } from './numeros.ts';

	let { recorrido, actual }: PropsFigura = $props();

	// Tres renglones: los coeficientes, lo que se lleva multiplicado por x, y la suma.
	const inicio = $derived(recorrido.pasos[0]!.variables);
	const columnas = $derived.by(() => {
		const sumas = recorrido.pasos.flatMap(({ linea, variables }, i) =>
			linea === 4
				? [{ paso: i, antes: variables.total!, despues: recorrido.pasos[i + 1]!.variables.total! }]
				: []
		);
		return lista(inicio.coeficientes).map((c, i) => ({ c, ...sumas[i]! }));
	});
	const producto = (antes: string) =>
		`${Number((Number(antes) * Number(inicio.x)).toPrecision(9))}`;
	const fin = $derived(recorrido.pasos[actual]!.devuelve !== undefined);

	const ROTULO = 92;
	const [Y1, Y2, Y3] = [16, 62, 116];
	let caja = $state(620);
	const ancho = $derived(Math.min(96, Math.max(0, caja - ROTULO) / columnas.length));
	const x = $derived((i: number) => ROTULO + (i + 0.5) * ancho);
</script>

<div bind:clientWidth={caja}>
	<svg
		viewBox="0 0 {caja} 130"
		role="img"
		aria-label="Lo que se lleva calculado: {recorrido.pasos[actual]!.variables.total ?? 'nada'}"
	>
		<text class="rotulo" y={Y1} dy="0.35em">coeficientes</text>
		<text class="rotulo" y={Y2} dy="0.35em">total × {inicio.x}</text>
		<text class="rotulo" y={Y3} dy="0.35em">total</text>
		<path class="raya" d="M0 {(Y2 + Y3) / 2}H{ROTULO + columnas.length * ancho}" />
		{#each columnas as { c, paso, antes, despues }, i (i)}
			<text class={{ ahora: actual === paso }} x={x(i)} y={Y1} dy="0.35em">{c}</text>
			<g class={['entra', { visible: actual >= paso, ahora: actual === paso }]}>
				{#if i > 0}
					<path d="M{x(i - 1) + 14} {Y3 - 12}L{x(i) - 16} {Y2 + 12}" />
					<path d="M{x(i) - 23} {Y2 + 13}l7 -1l-1 7" />
				{/if}
				<text x={x(i)} y={Y2} dy="0.35em">{producto(antes)}</text>
			</g>
			<text
				class={['entra', { visible: actual > paso, resultado: fin && i === columnas.length - 1 }]}
				x={x(i)}
				y={Y3}
				dy="0.35em"
			>
				{despues}
			</text>
		{/each}
	</svg>
</div>

<style>
	svg {
		display: block;
		width: 100%;
		overflow: visible;
	}
	text {
		font: 500 15px var(--mono);
		text-anchor: middle;
		fill: var(--texto);
	}
	.rotulo {
		font: 400 13px var(--letra);
		text-anchor: start;
		fill: var(--gris);
	}
	path {
		fill: none;
		stroke: var(--tenue);
		stroke-width: 1.25;
	}
	.raya {
		stroke: var(--linea);
	}
	.entra {
		opacity: 0;
		transition: opacity 0.4s;
	}
	.visible {
		opacity: 1;
	}
	.ahora text,
	text.ahora,
	.resultado {
		fill: var(--acento);
	}
	.ahora path {
		stroke: var(--acento);
	}
</style>
