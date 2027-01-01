<script lang="ts">
	import { tema } from '#lib/tema.svelte.ts';
	import type { PropsFigura } from './figuras.ts';
	import { decir } from './numeros.ts';
	import Tamano from './Tamano.svelte';

	/**
	 * bifurcacion: el mapa, columna a columna, con el entero muy flojo al fondo. La columna elegida se
	 * ve debajo como lo que es: los últimos años de un estanque.
	 */
	let { recorrido, actual, alCambiar }: PropsFigura = $props();

	type Columna = [number, number[]];
	const inicio = $derived(recorrido.pasos[0]!.variables);
	const [desde, hasta, columnas] = $derived(
		[inicio.desde, inicio.hasta, inicio.columnas].map(Number) as [number, number, number]
	);
	const fondo = $derived(recorrido.ademas as Columna[]);
	const paso = $derived(recorrido.pasos[actual]!);
	const fin = $derived(paso.devuelve !== undefined);
	const erre = (i: number) => desde + ((hasta - desde) * i) / (columnas - 1);

	const ultimos = (r: number) => {
		let x = 0.5;
		return Array.from({ length: 600 }, () => (x = r * x * (1 - x))).slice(-64);
	};
	const puntos = (r: number) => [...new Set(ultimos(r).map((x) => x.toFixed(4)))].map(Number);
	/** Las que ya están apuntadas: una más cada vez que se pasa por la línea que apunta. */
	const hechas = $derived(
		recorrido.pasos.slice(0, actual).filter(({ linea }) => linea === 6).length
	);
	/** La que se está haciendo, desde que se sabe su `r`. */
	const haciendo = $derived(!fin && (paso.linea === 5 || paso.linea === 6) ? hechas : -1);

	let tocada = $state<number | null>(null);
	$effect(() => {
		// Con otro mapa, la que se tocó ya no es la misma.
		void recorrido;
		tocada = null;
	});
	const mirada = $derived(tocada !== null && tocada < hechas ? tocada : hechas - 1);
	const suyos = $derived(mirada < 0 ? [] : ultimos(erre(mirada)).slice(-24));
	const distintos = $derived(mirada < 0 ? 0 : puntos(erre(mirada)).length);

	const [ANCHO, ALTO] = [340, 210];
	const x = (r: number) => 10 + ((r - desde) / (hasta - desde)) * (ANCHO - 20);
	const y = (v: number) => 8 + (1 - v) * (ALTO - 30);

	/** Son miles de puntos: se pintan en un lienzo. */
	let lienzo = $state<HTMLCanvasElement>();
	$effect(() => {
		void tema.oscuro;
		const pincel = lienzo?.getContext('2d');
		if (!lienzo || !pincel) return;
		pincel.clearRect(0, 0, lienzo.width, lienzo.height);
		pincel.fillStyle = getComputedStyle(lienzo).color;
		// Solo hasta donde ya se ha llegado: lo que viene después se pregunta.
		const hasta = fin ? Infinity : hechas ? erre(hechas - 1) : -Infinity;
		for (const [r, valores] of fondo)
			for (const v of r <= hasta ? valores : []) pincel.fillRect(2 * x(r) - 1, 2 * y(v) - 1, 2, 2);
	});

	function tocar(evento: PointerEvent & { currentTarget: HTMLElement }) {
		const caja = evento.currentTarget.getBoundingClientRect();
		const donde = ((evento.clientX - caja.left) / caja.width) * ANCHO;
		const i = Math.round(((donde - 10) / (ANCHO - 20)) * (columnas - 1));
		tocada = Math.max(0, Math.min(hechas - 1, i));
	}
</script>

<div class="mapa">
	<canvas bind:this={lienzo} width={2 * ANCHO} height={2 * ALTO} aria-hidden="true"></canvas>
	<svg viewBox="0 0 {ANCHO} {ALTO}" role="img" aria-label="El mapa, con {hechas} columnas hechas">
		<path class="eje" d="M10 {y(0)}H{ANCHO - 10}" />
		{#if mirada >= 0}
			<path class="mirada" d="M{x(erre(mirada))} 4V{y(0)}" />
		{/if}
		{#if haciendo >= 0}
			<path class="haciendo" d="M{x(erre(haciendo))} 4V{y(0)}" />
		{/if}
		{#each { length: hechas }, i}
			{#each puntos(erre(i)) as v (v)}
				<circle cx={x(erre(i))} cy={y(v)} r={columnas > 40 ? 1 : 1.8} />
			{/each}
		{/each}
		<text x="10" y={ALTO - 6}>{decir(desde)}</text>
		<text x={ANCHO - 10} y={ALTO - 6} text-anchor="end">{decir(hasta)}</text>
	</svg>
	{#if hechas}
		<button type="button" aria-label="Elegir una columna del mapa" onpointerdown={tocar}></button>
	{/if}
</div>
<div class="suya">
	{#if mirada >= 0}
		<p>
			Con {decir(erre(mirada))}: {distintos > 8
				? 'no se repite'
				: distintos === 1
					? 'un solo valor'
					: `${distintos} valores`}
		</p>
		<svg
			class="anos"
			viewBox="0 0 {ANCHO} 64"
			role="img"
			aria-label="Sus últimos años: {suyos
				.slice(-8)
				.map((uno) => decir(uno, 3))
				.join('; ')}"
		>
			<path
				class="serie"
				d="M{suyos
					.map((v, i) => `${10 + (i * 320) / 23} ${(4 + (1 - v) * 56).toFixed(1)}`)
					.join('L')}"
			/>
			{#each suyos as v, i (i)}
				<circle cx={10 + (i * 320) / 23} cy={4 + (1 - v) * 56} r="2" />
			{/each}
		</svg>
		<label>
			<span>La columna {mirada + 1} de {columnas}</span>
			<input
				type="range"
				min="0"
				max={Math.max(1, hechas - 1)}
				disabled={hechas < 2}
				value={mirada}
				style:--lleno="{(100 * mirada) / Math.max(1, hechas - 1)}%"
				oninput={(evento) => (tocada = Number(evento.currentTarget.value))}
			/>
		</label>
	{/if}
</div>
{#if alCambiar}
	<Tamano
		que="columnas"
		tamanos={[15, 29, 57, 113]}
		elegido={columnas}
		alElegir={(cuantas) => alCambiar([inicio.desde ?? '', inicio.hasta ?? '', `${cuantas}`], fin)}
	/>
{/if}

<style>
	.mapa {
		position: relative;
	}
	canvas,
	svg {
		display: block;
		width: 100%;
	}
	canvas {
		position: absolute;
		inset: 0;
		height: 100%;
		color: var(--tenue);
	}
	.mapa svg {
		position: relative;
	}
	.mapa button {
		position: absolute;
		inset: 0;
		min-height: 0;
		border: 0;
		background: none;
		cursor: pointer;
	}
	.suya {
		min-height: 11rem;
	}
	path {
		fill: none;
	}
	.eje {
		stroke: var(--tenue);
	}
	.mirada {
		stroke: var(--tinte);
		stroke-width: 10;
	}
	.haciendo {
		stroke: var(--acento);
		stroke-dasharray: 3 3;
	}
	.serie {
		stroke: var(--acento);
		stroke-width: 1.25;
	}
	circle {
		fill: var(--acento);
	}
	text {
		font: 12px var(--mono);
		fill: var(--gris);
	}
	p {
		margin: 0.25rem 0;
		text-align: center;
		font-size: 0.875rem;
	}
	label {
		display: grid;
		gap: 0.25rem;
		margin-top: 0.25rem;
		font-size: 0.8125rem;
		color: var(--gris);
	}
</style>
