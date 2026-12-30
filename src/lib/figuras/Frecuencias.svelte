<script lang="ts">
	import { cifras } from './numeros.ts';

	/** Cuántas veces salió cada valor, con una raya en lo que se esperaba. */
	interface Props {
		nombre: string;
		barras: { texto: string; veces: number; esperado: number }[];
	}
	let { nombre, barras }: Props = $props();

	const ALTO = 130;
	const M = { arriba: 16, abajo: 20 };
	let caja = $state(280);
	const tope = $derived(Math.max(1, ...barras.flatMap((b) => [b.veces, b.esperado])));
	const y = $derived((veces: number) => M.arriba + (1 - veces / tope) * ALTO);
	const paso = $derived(Math.min(56, caja / barras.length));
	const hueco = $derived(paso > 12 ? 4 : 1);
	/** El número va encima de la barra, o de la raya si la cruzaría. */
	const encima = $derived((veces: number, esperado: number) =>
		y(veces) - y(esperado) > 0 && y(veces) - y(esperado) < 16 ? y(esperado) - 4 : y(veces) - 4
	);
	/** Los nombres se ponen de varios en varios si no caben. */
	const largo = $derived(Math.max(...barras.map(({ texto }) => texto.length)) * 7 + 6);
	const cada = $derived(Math.max(1, Math.ceil(largo / paso)));
	const mayor = $derived(barras.reduce((a, b) => (b.veces > a.veces ? b : a), barras[0]!));
	const total = $derived(barras.reduce((suma, { veces }) => suma + veces, 0));
</script>

<div bind:clientWidth={caja}>
	<svg
		viewBox="0 0 {caja} {ALTO + M.arriba + M.abajo}"
		height={ALTO + M.arriba + M.abajo}
		role="img"
		aria-label="{nombre}: {cifras(
			total
		)} valores. El que más sale es {mayor.texto}, {mayor.veces} veces"
	>
		{#each barras as { texto, veces, esperado }, i (i)}
			{const x = $derived(i * paso)}
			<rect {x} y={y(veces)} width={paso - hueco} height={y(0) - y(veces)} />
			<path class="esperado" d="M{x - hueco / 2} {y(esperado)}h{paso}" />
			{#if paso > 18}
				<text x={x + (paso - hueco) / 2} y={encima(veces, esperado)}>{veces}</text>
			{/if}
			{#if i % cada === 0}
				<text class="valor" x={x + (paso - hueco) / 2} y={y(0) + 14}>{texto}</text>
			{/if}
		{/each}
		<path class="suelo" d="M0 {y(0)}H{barras.length * paso}" />
	</svg>
</div>

<style>
	svg {
		display: block;
		width: 100%;
	}
	rect {
		fill: var(--tinte);
		stroke: var(--tenue);
	}
	path {
		fill: none;
	}
	.suelo {
		stroke: var(--gris);
	}
	.esperado {
		stroke: var(--acento);
		stroke-width: 1.5;
	}
	text {
		font: 0.6875rem var(--mono);
		fill: var(--gris);
		text-anchor: middle;
		paint-order: stroke;
		stroke: var(--papel);
		stroke-width: 3px;
	}
	.valor {
		fill: var(--texto);
	}
</style>
