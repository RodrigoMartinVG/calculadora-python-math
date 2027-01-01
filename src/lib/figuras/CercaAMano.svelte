<script lang="ts">
	import { decir } from './numeros.ts';

	/**
	 * Dos pesadas de lo mismo, 4 y 6, son el punto (4, 6). Lo que puede salir, si no hubiera fallos,
	 * es la línea de los iguales. El más cercano está donde se llega de pie: es su sombra.
	 */
	const [A, B] = [4, 6];
	let x = $state(2);
	const falla = $derived((x - A) ** 2 + (x - B) ** 2);
	const recto = $derived(Math.abs(x - 5) < 0.001);
	const LADO = 224;
	const L = LADO / 8.6;
	const px = (v: number) => (v + 0.3) * L;
	const py = (v: number) => LADO - (v + 0.3) * L;
</script>

<svg
	viewBox="0 0 {LADO} {LADO}"
	role="img"
	aria-label="El punto 4, 6 y la línea de los iguales. Ahora, en {decir(x)}, {decir(x)}"
>
	{#each { length: 9 }, i (i)}
		<path class={['guia', { eje: i === 0 }]} d="M{px(i)} 0V{py(0)}M{px(0)} {py(i)}H{LADO}" />
	{/each}
	<path class="iguales" d="M{px(0)} {py(0)}L{px(8.2)} {py(8.2)}" />
	<path class="falla" d="M{px(A)} {py(B)}V{py(x)}H{px(x)}" />
	<path class={['lejos', { recto }]} d="M{px(A)} {py(B)}L{px(x)} {py(x)}" />
	{#if recto}
		<path class="esquina" d="M{px(4.72)} {py(4.72)}L{px(4.44)} {py(5)}L{px(4.72)} {py(5.28)}" />
	{/if}
	<circle class="medido" cx={px(A)} cy={py(B)} r="4.5" />
	<circle class="ahora" cx={px(x)} cy={py(x)} r="5.5" />
	<text x={px(A) - 8} y={py(B) - 9}>4 y 6</text>
</svg>
<p aria-live="polite">
	Si pesara <b>{decir(x)}</b>, fallan {decir(Math.abs(x - A))} y {decir(Math.abs(x - B))}. Los
	cuadrados suman <b>{decir(falla)}</b>{recto ? ', y se llega de pie.' : '.'}
</p>
<label>
	<span>Peso</span>
	<input type="range" min="0" max="8" step="0.25" bind:value={x} style:--lleno="{(x / 8) * 100}%" />
</label>

<style>
	svg {
		display: block;
		width: 100%;
		max-width: 16rem;
		margin: 0 auto;
	}
	path {
		fill: none;
	}
	.guia {
		stroke: var(--linea);
	}
	.eje {
		stroke: var(--tenue);
	}
	.iguales {
		stroke: var(--gris);
		stroke-width: 1.5;
	}
	.falla {
		stroke: var(--tenue);
		stroke-dasharray: 3 3;
	}
	.lejos {
		stroke: var(--texto);
		stroke-width: 1.75;
	}
	.lejos.recto,
	.esquina {
		stroke: var(--acento);
	}
	.medido {
		fill: var(--texto);
	}
	.ahora {
		fill: var(--papel);
		stroke: var(--acento);
		stroke-width: 2;
	}
	text {
		font: 500 12px var(--mono);
		text-anchor: middle;
		fill: var(--texto);
	}
	p {
		min-height: 2.5rem;
		margin: 0.75rem 0 0;
		text-align: center;
		font-size: 0.8125rem;
		color: var(--gris);
	}
	b {
		font-weight: 500;
		color: var(--texto);
	}
	label {
		display: grid;
		gap: 0.25rem;
		font-size: 0.8125rem;
		color: var(--gris);
	}
</style>
