<script lang="ts">
	import type { PropsFigura } from './figuras.ts';

	let { recorrido, actual }: PropsFigura = $props();

	// n puntos repartidos en grupos de d. Si no sobra ninguno, n no es primo.
	const ALTO = 230;
	const n = $derived(Number(recorrido.pasos[0]!.variables.n));
	const paso = $derived(recorrido.pasos[actual]!);
	const d = $derived(Number(paso.variables.d ?? 1));
	const divide = $derived(d > 1 && n % d === 0 && d < n);
	const grupos = $derived(Math.floor(n / d));
	const sobran = $derived(n % d);
	// Lo que sobra se señala al probar d; al empezar la vuelta todavía no se sabe.
	const probando = $derived([6, 7, 8].includes(paso.linea));

	let caja = $state(620);
	const medir = $derived((d: number) =>
		Math.min(Math.max(0, caja - 74) / Math.ceil(n / d), ALTO / d, 28)
	);
	const lado = $derived(medir(d));
	/** El alto del reparto más alto de todos, para que nada salte al avanzar. */
	const reserva = $derived(
		Math.max(...recorrido.pasos.map(({ variables: { d = 1 } }) => Number(d) * medir(Number(d))))
	);
	const puntos = $derived(
		Array.from({ length: n }, (_, i) => ({
			x: (Math.floor(i / d) + 0.5) * lado,
			y: ((i % d) + 0.5) * lado,
			resalta: probando && (divide ? i < d : i >= n - sobran)
		}))
	);
	const X = $derived(Math.ceil(n / d) * lado);
	const Y = $derived(d * lado);
</script>

<div bind:clientWidth={caja}>
	<svg
		viewBox="0 0 {caja} {reserva + 34}"
		role="img"
		aria-label="{n} puntos repartidos en grupos de {d}"
	>
		{#each puntos as { x, y, resalta }, i (i)}
			<circle
				class={{ resalta }}
				style:transform="translate({x}px, {y}px) scale({lado * 0.31})"
				style:transition-delay="{(i / n) * 220}ms"
				r="1"
			/>
		{/each}
		{#if d > 1}
			<g class="cota" style:transform="translate({X}px, 0)">
				<path d="M9 1h10M9 {Y - 1}h10M14 1V{Y - 1}" />
				<text x="25" y={Y / 2} dy="0.35em">d = {d}</text>
			</g>
		{/if}
		<text class="cuenta" style:transform="translateY({Y + 26}px)">
			{#if d === 1}
				{n} puntos
			{:else if probando}
				{n} = {grupos} × {d}{sobran ? ` + ${sobran}` : ''}
			{:else}
				grupos de {d}
			{/if}
		</text>
	</svg>
</div>

<style>
	svg {
		display: block;
		width: 100%;
		overflow: visible;
	}
	circle {
		fill: var(--tenue);
		transition:
			transform 0.6s var(--curva),
			fill 0.3s;
	}
	circle.resalta {
		fill: var(--acento);
	}
	.cota,
	.cuenta {
		transition: transform 0.6s var(--curva);
	}
	path {
		fill: none;
		stroke: var(--gris);
	}
	text {
		font: 500 13px var(--mono);
		fill: var(--texto);
	}
</style>
