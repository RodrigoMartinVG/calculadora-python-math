<script lang="ts">
	import type { PropsFigura } from './figuras.ts';
	import { lista } from './numeros.ts';

	let { recorrido, actual, alElegir }: PropsFigura = $props();

	// Cada paso a la derecha multiplica. Así, las parejas quedan a la misma distancia de la raíz.
	const n = $derived(Number(recorrido.pasos[0]!.variables.n));
	const paso = $derived(recorrido.pasos[actual]!);
	const d = $derived(Number(paso.variables.d ?? 0));
	const hallados = $derived(lista(paso.variables.encontrados).map(Number));

	const LADO = 14;
	const ALTO = 150;
	let caja = $state(620);
	const ancho = $derived(Math.max(0, caja - 2 * LADO));
	const x = $derived((k: number) => LADO + (n > 1 ? Math.log(k) / Math.log(n) : 0.5) * ancho);

	const numeros = $derived(Array.from({ length: n }, (_, i) => i + 1));
	/** Los números que no caben junto al anterior bajan un renglón. */
	const divisores = $derived.by(() => {
		let libre = -Infinity;
		return numeros
			.filter((k) => n % k === 0)
			.map((k) => {
				const baja = x(k) - libre < 6 + String(k).length * 8;
				if (!baja) libre = x(k) + String(k).length * 4;
				return { k, baja };
			});
	});
	const arcos = $derived(
		numeros
			.filter((k) => n % k === 0 && k * k <= n)
			.map((k) => {
				const radio = Math.max(7, (x(n / k) - x(k)) / 2);
				const alto = Math.min(radio, (radio / (ancho / 2 || 1)) * (ALTO - 38) + 8);
				const centro = (x(k) + x(n / k)) / 2;
				return {
					k,
					otro: n / k,
					d: `M${centro - radio} ${ALTO}A${radio} ${alto} 0 0 1 ${centro + radio} ${ALTO}`
				};
			})
	);
	const visto = (k: number) => hallados.includes(k) || (paso.linea === 5 && k === d);
	const unido = (k: number) => hallados.includes(k) || (paso.linea === 5 && k === d && !alElegir);
</script>

<div bind:clientWidth={caja}>
	<svg
		viewBox="0 0 {caja} {ALTO + 46}"
		role="img"
		aria-label="Divisores de {n} encontrados: {hallados.join(', ') || 'ninguno todavía'}"
	>
		<path class="raiz" d="M{x(1) + (x(n) - x(1)) / 2} 18V{ALTO}" />
		<text class="titulo" x={x(1) + (x(n) - x(1)) / 2} y="10">raíz de {n}</text>
		{#each arcos as { k, otro, d: arco } (k)}
			<path
				class={[
					'arco',
					{
						visible: unido(k),
						completo: hallados.includes(otro),
						ahora: paso.linea === 5 && (k === d || otro === d)
					}
				]}
				d={arco}
			/>
		{/each}
		{#each numeros as k (k)}
			<path class={['marca', { probada: k <= d }]} d="M{x(k)} {ALTO - 4}v8" />
		{/each}
		<path class="recta" d="M{x(1)} {ALTO}H{x(n)}" />
		{#each divisores as { k, baja } (k)}
			<g class={['divisor', { visible: visto(k), ahora: paso.linea === 5 && k === d }]}>
				<circle cx={x(k)} cy={ALTO} r="4" />
				<text x={x(k)} y={ALTO + (baja ? 39 : 22)}>{k}</text>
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
	path {
		fill: none;
		stroke: var(--linea);
	}
	.recta {
		stroke: var(--gris);
	}
	.raiz {
		stroke: var(--tenue);
		stroke-dasharray: 3 4;
	}
	.marca {
		transition: stroke 0.3s;
	}
	.marca.probada {
		stroke: var(--gris);
	}
	.arco,
	.divisor {
		opacity: 0;
		transition:
			opacity 0.4s,
			stroke 0.4s;
	}
	.arco {
		stroke: var(--gris);
		stroke-width: 1.25;
		stroke-dasharray: 4 4;
	}
	.arco.completo {
		stroke-dasharray: none;
	}
	.arco.ahora {
		stroke: var(--acento);
	}
	.visible {
		opacity: 1;
	}
	circle {
		fill: var(--texto);
	}
	text {
		font: 500 13px var(--mono);
		text-anchor: middle;
		fill: var(--texto);
	}
	.titulo {
		font-weight: 400;
		fill: var(--gris);
	}
	.divisor.ahora circle,
	.divisor.ahora text {
		fill: var(--acento);
	}
</style>
