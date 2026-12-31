<script lang="ts" module>
	/** Pasan de un valor a su lugar en el dibujo. */
	export interface Escala {
		x: (valor: number) => number;
		y: (valor: number) => number;
		/** Dónde empieza y dónde acaba el hueco, de arriba abajo. */
		arriba: number;
		abajo: number;
	}
</script>

<script lang="ts">
	import type { Snippet } from 'svelte';
	import type { Curva } from '#lib/python/python.svelte.ts';

	/** Una función entre dos extremos, con la raya del 0. Encima, lo que ponga cada dibujo. */
	interface Props {
		curva: Curva;
		alto?: number;
		/** El hueco de abajo, para lo que se escriba ahí. */
		pie?: number;
		/** Para ver un trozo de cerca: solo lo que ocupa la curva, aunque el 0 quede fuera. */
		sinCero?: boolean;
		/** Lo que cuenta a quien no la ve. */
		describe: string;
		/** Debajo de la curva y encima de ella. */
		fondo?: Snippet<[Escala]>;
		children?: Snippet<[Escala]>;
	}
	let { curva, alto = 180, pie = 24, sinCero = false, describe, fondo, children }: Props = $props();

	let ancho = $state(374);
	const MARGEN = { lado: 26, arriba: 20 };

	/** El 0 siempre se ve. Si da un salto y se dispara, como 1/x, se enseña lo de en medio. */
	const [bajo, alta] = $derived.by(() => {
		const todas = curva.valores.filter((v) => v !== null).sort((a, b) => a - b);
		const en = (parte: number) => todas[Math.round((todas.length - 1) * parte)] ?? 0;
		let [a, b] = [en(0), en(1)];
		const [c, d] = [en(0.05), en(0.95)];
		if (curva.huecos.length && b - a > 3 * (d - c) && d > c) [a, b] = [c, d];
		if (sinCero) return a === b ? [a - 1, b + 1] : [a, b];
		[a, b] = [Math.min(a, 0), Math.max(b, 0)];
		return a === b ? [-1, 1] : [a, b];
	});
	const escala = $derived.by((): Escala => {
		const { desde, hasta } = curva;
		const [largo, hondo] = [ancho - 2 * MARGEN.lado, alto - MARGEN.arriba - pie];
		return {
			x: (v) => MARGEN.lado + ((v - desde) / (hasta - desde || 1)) * largo,
			y: (v) => MARGEN.arriba + ((alta - v) / (alta - bajo)) * hondo,
			arriba: MARGEN.arriba,
			abajo: alto - pie
		};
	});
	const trazo = $derived.by(() => {
		const { valores, huecos } = curva;
		let [texto, sigue] = ['', false];
		for (const [k, v] of valores.entries()) {
			// Por su puesto y no por su valor: muy de cerca, los de al lado son el mismo decimal.
			const x = MARGEN.lado + ((ancho - 2 * MARGEN.lado) * k) / (valores.length - 1);
			if (v !== null) texto += `${sigue ? 'L' : 'M'}${x.toFixed(1)} ${escala.y(v).toFixed(1)}`;
			sigue = v !== null && !huecos.includes(k);
		}
		return texto;
	});
	const id = $props.id();
</script>

<div bind:clientWidth={ancho}>
	<svg viewBox="0 0 {ancho} {alto}" height={alto} role="img" aria-label={describe}>
		<clipPath {id}><rect y="4" width={ancho} height={alto - 8} /></clipPath>
		{@render fondo?.(escala)}
		{#if !sinCero}
			<path class="cero" d="M4 {escala.y(0)}H{ancho - 4}" />
			<text x="4" y={escala.y(0) - 8}>0</text>
		{/if}
		<path class="curva" d={trazo} clip-path="url(#{id})" />
		{@render children?.(escala)}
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
	.cero {
		stroke: var(--tenue);
	}
	.curva {
		stroke: var(--texto);
		stroke-width: 1.5;
	}
	text {
		font: 13px var(--mono);
		fill: var(--gris);
	}
</style>
