<script lang="ts">
	import type { PropsFigura } from './figuras.ts';

	/** cifras_binarias: en cada columna se dobla lo que queda, y si llega a la raya sale un 1. */
	let { recorrido, actual, alCambiar }: PropsFigura = $props();

	const inicio = $derived(recorrido.pasos[0]!.variables);
	const [num, den] = $derived([Number(inicio.num), Number(inicio.den)]);
	const cuantas = $derived(Number(inicio.cuantas));
	const paso = $derived(recorrido.pasos[actual]!);
	const fin = $derived(paso.devuelve !== undefined);

	/** De cada cifra: con qué se empieza, su doble, la cifra y lo que queda. */
	const columnas = $derived.by(() => {
		let queda = num;
		return Array.from({ length: cuantas }, () => {
			const [antes, doble] = [queda, queda * 2];
			queda = doble % den;
			return { antes, doble, cifra: Math.floor(doble / den), queda };
		});
	});
	/** En qué parte de cada columna se está: 0, sin empezar; 1, doblada; 2, con su cifra; 3, hecha. */
	const llega = $derived.by(() => {
		const hechas = recorrido.vueltas.filter(({ numero, paso }) => numero && paso <= actual).length;
		return (k: number) => {
			if (fin || k < hechas - 1) return 3;
			if (k > hechas - 1) return 0;
			return { 5: 1, 6: 2, 3: 3, 7: 3 }[paso.linea] ?? 0;
		};
	});

	/** El trozo que se repite: desde que se vuelve a tener lo mismo que ya se tuvo. */
	const periodo = $derived.by(() => {
		const vistos = [num];
		for (const [k, { queda }] of columnas.entries()) {
			if (queda === 0) return null;
			const lugar = vistos.indexOf(queda);
			if (lugar >= 0) return llega(k) === 3 ? { desde: lugar, hasta: k + 1 } : null;
			vistos.push(queda);
		}
		return null;
	});

	const van = $derived(columnas.filter((_, k) => llega(k) >= 2));
	const suma = $derived(van.reduce((total, { cifra }, k) => total + cifra / 2 ** (k + 1), 0));
	const falta = $derived(num / den - suma);

	let caja = $state(374);
	const ancho = $derived(Math.min(38, caja / cuantas));
	const x = $derived((k: number) => k * ancho);
	const RAYA = 66;
	const SUELO = 122;
	const y = $derived((cuanto: number) => SUELO - (cuanto / den) * (SUELO - RAYA));
	const TOPE = 16;

	const cambiar = (nuevas: number) =>
		alCambiar?.([inicio.num ?? '', inicio.den ?? '', `${nuevas}`], true);
</script>

<div bind:clientWidth={caja}>
	<svg
		viewBox="0 0 {caja} 214"
		role="img"
		aria-label="Cifras hasta ahora: 0,{van.map(({ cifra }) => cifra).join('') || '…'}"
	>
		{#each columnas as { antes, doble, cifra, queda }, k (k)}
			{const va = $derived(llega(k))}
			<g class={{ ahora: va > 0 && va < 3 }}>
				{#if va > 0}
					<rect
						class="barra"
						x={x(k) + 3}
						y={y(va > 2 ? queda : doble)}
						width={ancho - 6}
						height={SUELO - y(va > 2 ? queda : doble)}
					/>
				{:else if k === 0 || llega(k - 1) === 3}
					<rect
						class="barra"
						x={x(k) + 3}
						y={y(antes)}
						width={ancho - 6}
						height={SUELO - y(antes)}
					/>
				{/if}
				<rect class="casilla" x={x(k) + 2} y={SUELO + 8} width={ancho - 4} height="32" rx="4" />
				{#if va > 1}
					<text class={['cifra', { uno: cifra }]} x={x(k) + ancho / 2} y={SUELO + 25}>{cifra}</text>
				{/if}
				{#if va > 2}
					<text class="queda" x={x(k) + ancho / 2} y={SUELO + 53}>{queda}</text>
				{/if}
			</g>
		{/each}
		<path class="raya" d="M0 {RAYA}H{x(cuantas)}" />
		<path class="suelo" d="M0 {SUELO}H{x(cuantas)}" />
		<text class="rotulo" x="0" y={RAYA - 9}>{den}</text>
		{#if periodo}
			<path class="repite" d="M{x(periodo.desde) + 4} {SUELO + 66}v6H{x(periodo.hasta) - 4}v-6" />
			<text class="rotulo" x={x(periodo.desde) + 4} y={SUELO + 86}> desde aquí se repite </text>
		{/if}
	</svg>
	<p aria-live="polite">
		{#if !van.length}
			La raya es {den}. Lo que queda se dobla: si llega a la raya, sale un 1.
		{:else if falta === 0}
			Las cifras suman {suma}, justo {num} entre {den}: es exacta.
		{:else}
			Las cifras suman {suma.toFixed(8)}. Para {num} entre {den} faltan {falta.toFixed(8)}.
		{/if}
	</p>
	<div class={['fila', { oculta: !fin }]}>
		<button type="button" disabled={!fin || cuantas <= 1} onclick={() => cambiar(cuantas - 1)}>
			Quitar una pesa
		</button>
		<button type="button" disabled={!fin || cuantas >= TOPE} onclick={() => cambiar(cuantas + 1)}>
			Poner una pesa
		</button>
	</div>
</div>

<style>
	svg {
		display: block;
		width: 100%;
		overflow: visible;
	}
	.barra {
		fill: var(--linea);
		transition:
			y 0.4s var(--curva),
			height 0.4s var(--curva);
	}
	.ahora .barra {
		fill: var(--tinte);
		stroke: var(--acento);
	}
	.casilla {
		fill: none;
		stroke: var(--linea);
	}
	.ahora .casilla {
		stroke: var(--acento);
	}
	path {
		fill: none;
		stroke: var(--tenue);
	}
	.raya {
		stroke: var(--gris);
		stroke-dasharray: 4 4;
	}
	.repite {
		stroke: var(--acento);
		stroke-width: 1.5;
	}
	text {
		font: 500 14px var(--mono);
		text-anchor: middle;
		dominant-baseline: central;
		fill: var(--gris);
	}
	.cifra {
		font-size: 17px;
	}
	.uno {
		fill: var(--texto);
	}
	.queda,
	.rotulo {
		font-size: 13px;
		font-weight: 400;
	}
	.rotulo {
		text-anchor: start;
	}
	p {
		min-height: 3.2em;
		margin: 0.75rem 0;
	}
	.oculta {
		visibility: hidden;
	}
</style>
