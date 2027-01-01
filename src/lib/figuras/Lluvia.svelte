<script lang="ts">
	import type { PropsFigura } from './figuras.ts';
	import { corto } from './numeros.ts';
	import Tamano from './Tamano.svelte';

	/** estimar_pi: las gotas en la esquina del patio, y cómo se va acercando la cuenta a π. */
	let { recorrido, actual, alElegir, alCambiar }: PropsFigura = $props();

	const primero = $derived(recorrido.pasos[0]!.variables);
	const puntos = $derived(Number(primero.puntos));
	const paso = $derived(recorrido.pasos[actual]!);
	const fin = $derived(paso.devuelve !== undefined);

	/** Cada gota, y lo que salía después de ella. */
	const gotas = $derived.by(() => {
		let dentro = 0;
		return recorrido.pasos
			.filter(({ linea }) => linea === 9)
			.map(({ variables }, i) => {
				const [x, y] = [Number(variables.x), Number(variables.y)];
				const cae = x * x + y * y <= 1;
				if (cae) dentro++;
				return { x, y, cae, sale: (4 * dentro) / (i + 1) };
			});
	});
	const caidas = $derived(
		recorrido.pasos.slice(0, actual).filter(({ linea }) => linea === 9).length
	);
	const ahora = $derived(
		paso.linea === 8 || paso.linea === 9
			? { x: Number(paso.variables.x), y: paso.linea === 9 ? Number(paso.variables.y) : null }
			: null
	);
	const sale = $derived(gotas[caidas - 1]?.sale);

	const LADO = 200;
	const R = $derived(puntos > 150 ? 1.75 : 3);
	const [BAJO, ALTO, HONDO] = [2.2, 4, 80];
	const y = (valor: number) =>
		((ALTO - Math.max(BAJO, Math.min(ALTO, valor))) / (ALTO - BAJO)) * HONDO;
	let ancho = $state(340);
	const x = $derived((cuantas: number) => (cuantas / puntos) * (ancho - 20));
	const camino = $derived(
		gotas
			.slice(0, caidas)
			.map((gota, i) => `${x(i + 1).toFixed(1)} ${y(gota.sale).toFixed(1)}`)
			.join('L')
	);
	const otra = (cuantas: number, semilla: number) => alCambiar?.([`${cuantas}`, `${semilla}`], fin);
</script>

<svg
	class="patio"
	viewBox="-8 -8 {LADO + 16} {LADO + 16}"
	role="img"
	aria-label="La esquina del patio, con un cuarto de fuente. Han caído {caidas} gotas, {gotas
		.slice(0, caidas)
		.filter(({ cae }) => cae).length} dentro"
>
	<path class="fuente" d="M0 {LADO}V0A{LADO} {LADO} 0 0 1 {LADO} {LADO}z" />
	<rect width={LADO} height={LADO} />
	{#each gotas.slice(0, caidas) as gota, i (i)}
		<circle class={{ dentro: gota.cae }} cx={gota.x * LADO} cy={(1 - gota.y) * LADO} r={R} />
	{/each}
	{#if ahora}
		<path class="medida" d="M{ahora.x * LADO} {LADO + 7}v-14" />
		{#if ahora.y !== null}
			<path class="medida" d="M-7 {(1 - ahora.y) * LADO}h14" />
			{#if !alElegir}
				<path class="radio" d="M0 {LADO}L{ahora.x * LADO} {(1 - ahora.y) * LADO}" />
				<circle class="ahora" cx={ahora.x * LADO} cy={(1 - ahora.y) * LADO} r="5" />
			{/if}
		{/if}
	{/if}
</svg>
<p>
	<span>Lo que va saliendo</span>
	<b>{sale === undefined ? '—' : corto(sale)}</b>
</p>
<div bind:clientWidth={ancho}>
	<svg
		viewBox="0 0 {ancho} {HONDO + 8}"
		height={HONDO + 8}
		role="img"
		aria-label="Lo que sale después de cada gota, al lado de la línea de π"
	>
		<path class="pi" d="M0 {y(Math.PI) + 4}H{ancho - 18}" />
		<text x={ancho} y={y(Math.PI) + 8}>π</text>
		{#if camino}<path class="camino" d="M{camino}" transform="translate(0 4)" />{/if}
	</svg>
</div>
{#if alCambiar}
	<div class="mandos">
		<button type="button" onclick={() => otra(puntos, (Number(primero.semilla) || 0) + 1)}>
			Otra lluvia
		</button>
		<Tamano
			que="gotas"
			tamanos={[40, 100, 400]}
			elegido={puntos}
			alElegir={(cuantas) => otra(cuantas, Number(primero.semilla) || 0)}
		/>
	</div>
{/if}

<style>
	svg {
		display: block;
		width: 100%;
	}
	.patio {
		width: min(100%, 15rem);
		margin-inline: auto;
	}
	path {
		fill: none;
	}
	rect {
		fill: none;
		stroke: var(--gris);
	}
	.fuente {
		fill: var(--tinte);
		stroke: var(--gris);
	}
	circle {
		fill: var(--gris);
	}
	.dentro {
		fill: var(--acento);
	}
	.medida {
		stroke: var(--texto);
		stroke-width: 2;
	}
	.radio {
		stroke: var(--texto);
		stroke-dasharray: 3 3;
	}
	.ahora {
		fill: var(--papel);
		stroke: var(--texto);
		stroke-width: 2;
	}
	.pi {
		stroke: var(--gris);
		stroke-dasharray: 4 4;
	}
	.camino {
		stroke: var(--acento);
		stroke-width: 1.5;
	}
	text {
		font: 500 0.875rem var(--mono);
		text-anchor: end;
		fill: var(--gris);
	}
	p {
		display: flex;
		justify-content: space-between;
		margin: 0.25rem 0;
		font-size: 0.8125rem;
		color: var(--gris);
	}
	b {
		font: 500 0.875rem var(--mono);
		color: var(--acento);
	}
	.mandos {
		display: flex;
		flex-wrap: wrap;
		align-items: end;
		justify-content: center;
		column-gap: 1.5rem;
	}
</style>
