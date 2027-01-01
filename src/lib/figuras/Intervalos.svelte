<script lang="ts">
	import type { PropsFigura } from './figuras.ts';

	let { recorrido, actual }: PropsFigura = $props();

	// La respuesta está siempre entre bajo y alto. Cada vuelta descarta la mitad del tramo.
	const n = $derived(Number(recorrido.pasos[0]!.variables.n));
	const filas = $derived(
		recorrido.vueltas.map(({ paso, cierre, numero, valores, nuevas }) => ({
			paso,
			cierre: cierre ?? Infinity,
			bajo: Number(valores.bajo),
			alto: Number(valores.alto),
			// En la primera vuelta «medio» es nuevo; después ya está en la columna siguiente.
			medio: numero ? Number(recorrido.pasos[paso + 1]?.variables.medio ?? nuevas.medio) : null
		}))
	);

	const LADO = 44;
	const ARRIBA = 40;
	const ALTO = 38;
	const vistas = $derived(
		filas.map((fila, i) => ({
			...fila,
			y: ARRIBA + i * ALTO,
			visible: actual >= fila.paso,
			ahora: actual >= fila.paso && actual < fila.cierre
		}))
	);
	let caja = $state(620);
	const x = $derived((valor: number) => LADO + (valor / (n + 1)) * Math.max(0, caja - 2 * LADO));
</script>

<div bind:clientWidth={caja}>
	<svg
		viewBox="0 0 {caja} {ARRIBA + filas.length * ALTO - 16}"
		role="img"
		aria-label="El tramo entre bajo y alto, que se parte por la mitad en cada vuelta"
	>
		<text class="titulo fin" x={LADO} y="10">bajo</text>
		<text class="titulo" x={caja - LADO} y="10">alto</text>
		{#each vistas as { paso, bajo, alto, medio, y, visible, ahora } (paso)}
			<g class={{ visible, ahora, hallado: medio === null }}>
				<path class="recta" d="M{x(0)} {y}H{x(n + 1)}" />
				<path
					class="tramo"
					d="M{x(bajo)} {y}H{x(alto)}M{x(bajo)} {y - 5}v10M{x(alto)} {y - 5}v10"
				/>
				<text class="fin" x={x(bajo) - 9} {y} dy="0.35em">{bajo}</text>
				<text x={x(alto) + 9} {y} dy="0.35em">{alto}</text>
				{#if medio === null}
					<circle cx={x(bajo)} cy={y} r="5" />
				{:else}
					<g class={['medio', { puesto: actual > paso }]}>
						<circle cx={x(medio)} cy={y} r="3.5" />
						<text x={x(medio)} y={y - 9}>{medio}</text>
					</g>
				{/if}
			</g>
		{/each}
	</svg>
</div>

<style>
	svg {
		display: block;
		width: 100%;
		overflow: visible;
	}
	g {
		opacity: 0;
		transition: opacity 0.4s;
	}
	.visible,
	.puesto {
		opacity: 1;
	}
	path {
		fill: none;
	}
	.recta {
		stroke: var(--linea);
	}
	.tramo {
		stroke: var(--gris);
		stroke-width: 1.5;
		transition: stroke 0.4s;
	}
	circle {
		fill: var(--gris);
		transition: fill 0.4s;
	}
	text {
		font: 500 13px var(--mono);
		fill: var(--gris);
		paint-order: stroke;
		stroke: var(--papel);
		stroke-width: 6px;
	}
	.titulo {
		font-weight: 400;
	}
	.fin {
		text-anchor: end;
	}
	.medio text {
		text-anchor: middle;
	}
	.ahora > text {
		fill: var(--texto);
	}
	.ahora .tramo {
		stroke: var(--acento);
	}
	.ahora circle {
		fill: var(--acento);
	}
	.ahora .medio text,
	.hallado .fin {
		fill: var(--acento);
	}
</style>
