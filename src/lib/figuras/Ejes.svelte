<script lang="ts">
	import type { Snippet } from 'svelte';
	import type { Escala } from './Grafica.svelte';
	import { decir } from './numeros.ts';

	/** Una hoja con sus dos medidas, para ver cómo cambia algo. Encima, lo que ponga cada dibujo. */
	interface Props {
		desde: number;
		hasta: number;
		/** Todo lo que tiene que caber de abajo arriba. */
		valores: number[];
		alto?: number;
		/** Lo que se mide de izquierda a derecha: «minutos». */
		unidad?: string;
		/** Lo que cuenta a quien no la ve. */
		describe: string;
		children: Snippet<[Escala]>;
	}
	let { desde, hasta, valores, alto = 200, unidad = '', describe, children }: Props = $props();

	let ancho = $state(360);
	const [bajo, alta] = $derived.by(() => {
		const buenos = valores.filter(Number.isFinite);
		const [a, b] = [Math.min(...buenos), Math.max(...buenos)];
		return a === b ? [a - 1, b + 1] : [a, b];
	});
	const escrito = (n: number) => decir(n, 3);
	/** Los números de la izquierda, por largos que sean, caben enteros. */
	const MARGEN = $derived({
		izquierda: 10 + 7.3 * Math.max(3, escrito(bajo).length, escrito(alta).length),
		derecha: 12,
		arriba: 14,
		abajo: 24
	});
	const escala = $derived<Escala>({
		x: (v) =>
			MARGEN.izquierda +
			((v - desde) / (hasta - desde || 1)) * (ancho - MARGEN.izquierda - MARGEN.derecha),
		y: (v) => MARGEN.arriba + ((alta - v) / (alta - bajo)) * (alto - MARGEN.arriba - MARGEN.abajo),
		arriba: MARGEN.arriba,
		abajo: alto - MARGEN.abajo
	});
</script>

<div bind:clientWidth={ancho}>
	<svg viewBox="0 0 {ancho} {alto}" height={alto} role="img" aria-label={describe}>
		<path
			class="eje"
			d="M{MARGEN.izquierda} {escala.arriba}V{escala.abajo}H{ancho - MARGEN.derecha}"
		/>
		{#if bajo < 0 && alta > 0}
			<path class="cero" d="M{MARGEN.izquierda} {escala.y(0)}H{ancho - MARGEN.derecha}" />
		{/if}
		<text class="lado" x={MARGEN.izquierda - 6} y={escala.arriba + 4}>{escrito(alta)}</text>
		<text class="lado" x={MARGEN.izquierda - 6} y={escala.abajo}>{escrito(bajo)}</text>
		<text x={MARGEN.izquierda} y={alto - 8}>{escrito(desde)}</text>
		<text class="lado" x={ancho - MARGEN.derecha} y={alto - 8}>{escrito(hasta)} {unidad}</text>
		{@render children(escala)}
	</svg>
</div>

<style>
	svg {
		display: block;
		width: 100%;
	}
	.eje,
	.cero {
		fill: none;
		stroke: var(--tenue);
	}
	.cero {
		stroke-dasharray: 2 4;
	}
	text {
		font: 12px var(--mono);
		fill: var(--gris);
	}
	.lado {
		text-anchor: end;
	}
</style>
