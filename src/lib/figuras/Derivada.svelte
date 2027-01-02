<script lang="ts">
	import { untrack } from 'svelte';
	import type { PropsFigura } from './figuras.ts';
	import Grafica from './Grafica.svelte';
	import { corto } from './numeros.ts';

	/** derivada: la curva con sus dos puntos, lo mismo de cerca y las cifras buenas con cada h. */
	let { recorrido, actual, alCambiar }: PropsFigura = $props();

	const inicio = $derived(recorrido.pasos[0]!.variables);
	const [x0, h] = $derived([Number(inicio.x), Number(inicio.h)]);
	const paso = $derived(recorrido.pasos[actual]!);
	const fin = $derived(paso.devuelve !== undefined);
	const leer = $derived((cual: string) =>
		paso.variables[cual] === undefined ? null : Number(paso.variables[cual])
	);
	const [antes, despues] = $derived([leer('antes'), leer('despues')]);

	const entera = $derived(recorrido.entera!);
	/** Con h diminuta, los escalones son los decimales que existen: no son saltos de la función. */
	const cerca = $derived({
		...recorrido.curvas[0]!,
		...(h < 1e-9 && { huecos: [] })
	});
	/** Con los puntos tan juntos que ya son el mismo número, no hay nada que ver de cerca. */
	const juntos = $derived(cerca.desde === cerca.hasta);
	const puntos = $derived(
		[
			{ nombre: 'antes', lugar: x0 - h, vale: antes },
			{ nombre: 'despues', lugar: x0 + h, vale: despues }
		].filter(({ vale }) => vale !== null) as { nombre: string; lugar: number; vale: number }[]
	);

	/** Cuántas cifras buenas da cada h, de 1 a una diezmilbillonésima. */
	const ademas = $derived(recorrido.ademas as { salen: (number | null)[]; buena: number } | null);
	const buenas = $derived(
		(ademas?.salen ?? []).map((sale) => {
			if (sale === null || !ademas) return 0;
			const error = Math.abs(sale - ademas.buena) / Math.max(Math.abs(ademas.buena), 1e-9);
			return Math.max(0, Math.min(12, Math.floor(-Math.log10(Math.max(error, 1e-12)))));
		})
	);
	/** Si la buena es 0, o hay un pico, no hay cifras que contar: las barras solo eligen h. */
	const seCuentan = $derived(!!ademas && Math.abs(ademas.buena) > 1e-6);
	const elegida = $derived(buenas.findIndex((_, k) => Math.abs(h / 10 ** -k - 1) < 1e-9));
	const ALTO = 72;
	const mejor = $derived(buenas.indexOf(Math.max(...buenas)));

	/** Python escribe 0.0001 y 1e-05: aquí igual. */
	const escrita = (k: number) => (k < 5 ? `${10 ** -k}` : `1e-${`${k}`.padStart(2, '0')}`);
	/** Lo último que se pidió. Python contesta después, y otra tecla ya cuenta desde aquí. */
	let pedida = untrack(() => elegida);
	const elegir = (k: number) => {
		if (k < 0 || k >= buenas.length || k === pedida) return;
		pedida = k;
		alCambiar?.([inicio.f ?? '', inicio.x ?? '', escrita(k)], true);
	};
	const SALTOS: Record<string, number> = {
		ArrowLeft: -1,
		ArrowDown: -1,
		ArrowRight: 1,
		ArrowUp: 1
	};
	let barras = $state<HTMLDivElement>();
	function mover(evento: KeyboardEvent) {
		const a = { Home: 0, End: buenas.length - 1 }[evento.key];
		const salto = SALTOS[evento.key];
		if (a === undefined && !salto) return;
		evento.preventDefault();
		elegir(a ?? pedida + salto!);
	}
	function tocar(evento: PointerEvent) {
		if (evento.type === 'pointermove' && !evento.buttons) return;
		const { left, width } = barras!.getBoundingClientRect();
		const k = Math.floor(((evento.clientX - left) / width) * buenas.length);
		elegir(Math.max(0, Math.min(buenas.length - 1, k)));
	}
</script>

<Grafica
	curva={entera}
	alto={150}
	pie={12}
	describe="La función, y la recta que une los dos puntos que se miran: {corto(x0 - h)} y {corto(
		x0 + h
	)}"
>
	{#snippet children({ x, y })}
		{#if fin && antes !== null && despues !== null && !juntos}
			{const cuesta = $derived((despues - antes) / (2 * h))}
			<path
				class="recta"
				d="M{x(entera.desde)} {y(antes + cuesta * (entera.desde - x0 + h))}L{x(entera.hasta)} {y(
					antes + cuesta * (entera.hasta - x0 + h)
				)}"
			/>
		{/if}
		{#each puntos as { nombre, lugar, vale } (nombre)}
			<circle cx={x(lugar)} cy={y(vale)} r="4" />
		{/each}
	{/snippet}
</Grafica>
<p class="titulo">De cerca, entre los dos puntos</p>
{#if juntos}
	<p class="vacio">Los dos puntos son ya el mismo número.</p>
{:else}
	<Grafica
		curva={cerca}
		alto={150}
		pie={12}
		sinCero
		describe="De cerca, la función entre los dos puntos"
	>
		{#snippet children({ x, y })}
			{#each puntos as { nombre, lugar, vale } (nombre)}
				<circle cx={x(lugar)} cy={y(vale)} r="4" />
			{/each}
		{/snippet}
	</Grafica>
	<p class="valores">
		{#each puntos as { nombre, vale } (nombre)}
			<span>{nombre} = {vale}</span>
		{/each}
	</p>
{/if}

{#if buenas.length}
	<p class="titulo">{seCuentan ? 'Cifras buenas con cada h' : 'Con qué h'}</p>
	<div
		class="barras"
		bind:this={barras}
		role="slider"
		tabindex="0"
		aria-label="Cuánto se apartan los puntos"
		aria-valuemin={0}
		aria-valuemax={buenas.length - 1}
		aria-valuenow={Math.max(0, elegida)}
		aria-valuetext={elegida < 0
			? `h = ${corto(h)}`
			: `h = ${escrita(elegida)}${seCuentan ? `, ${buenas[elegida]} cifras buenas` : ''}`}
		onpointerdown={(evento) => {
			evento.currentTarget.setPointerCapture(evento.pointerId);
			tocar(evento);
		}}
		onpointermove={tocar}
		onkeydown={mover}
	>
		{#each buenas as cuantas, k (k)}
			<div class={{ elegida: k === elegida }}>
				<span>{seCuentan && (k === elegida || k === mejor) ? cuantas : ''}</span>
				<i style:height="{seCuentan ? (cuantas / 12) * ALTO + 2 : ALTO / 4}px"></i>
			</div>
		{/each}
	</div>
	<p class="lados"><span>h = 1</span><span>h = 1e-16</span></p>
{/if}
<p class="medida" aria-live="polite">
	{#if fin}
		h = {inicio.h}. Sale {paso.devuelve}
	{:else}
		h = {inicio.h}
	{/if}
</p>

<style>
	path {
		fill: none;
	}
	.recta {
		stroke: var(--acento);
		stroke-width: 1.5;
	}
	circle {
		fill: var(--papel);
		stroke: var(--acento);
		stroke-width: 1.5;
	}
	p {
		margin: 0.75rem 0 0;
	}
	.titulo {
		font-size: 0.8125rem;
		color: var(--gris);
	}
	.vacio {
		display: grid;
		height: 150px;
		margin: 0;
		place-items: center;
	}
	.barras {
		display: grid;
		grid-auto-columns: 1fr;
		grid-auto-flow: column;
		align-items: end;
		height: 96px;
		cursor: pointer;
		touch-action: pan-y;
	}
	.barras > div {
		display: grid;
		justify-items: center;
	}
	.barras span {
		font: 500 0.8125rem var(--mono);
	}
	.barras i {
		width: calc(100% - 4px);
		background: var(--linea);
		border-radius: 2px 2px 0 0;
	}
	.elegida i {
		background: var(--acento);
	}
	.elegida span {
		color: var(--acento);
	}
	.lados,
	.valores {
		display: flex;
		flex-wrap: wrap;
		justify-content: space-between;
		gap: 0 1rem;
		margin-top: 0.25rem;
	}
	.valores {
		min-height: 1.6em;
		font: 500 0.8125rem/1.6 var(--mono);
	}
	.lados {
		font: 0.8125rem var(--mono);
		color: var(--gris);
	}
	.medida {
		min-height: 1.6em;
		font-family: var(--mono);
		font-size: 0.875rem;
	}
</style>
