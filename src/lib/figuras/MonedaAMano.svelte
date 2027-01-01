<script lang="ts">
	import Histograma from './Histograma.svelte';

	/** Paseos de cuatro pasos, con una moneda. Cada final se queda apuntado debajo. */
	const PASOS = 4;
	let camino = $state([0]);
	let finales = $state<number[]>([]);
	let cara = $state<boolean | null>(null);
	const esta = $derived(camino.at(-1)!);
	const acabado = $derived(camino.length > PASOS);

	function echar() {
		if (acabado) camino = [0];
		cara = Math.random() < 0.5;
		camino = [...camino, camino.at(-1)! + (cara ? 1 : -1)];
		if (camino.length > PASOS) finales = [...finales, camino.at(-1)!];
	}
	function muchos() {
		cara = null;
		for (let i = 0; i < 20; i++) {
			camino = [0];
			while (camino.length <= PASOS) camino.push(camino.at(-1)! + (Math.random() < 0.5 ? 1 : -1));
			finales.push(camino.at(-1)!);
		}
	}
	const x = (lugar: number) => 170 + lugar * 34;
	const y = (cuantos: number) => 14 + cuantos * 26;
	const escrito = (n: number) => `${n}`.replace('-', '−');
</script>

<div class="calle">
	<svg viewBox="0 0 340 130" role="img" aria-label="El paseo: {camino.map(escrito).join(', ')}">
		{#each { length: PASOS + 1 }, n (n)}
			{#each { length: n + 1 }, i (i)}
				<circle cx={x(2 * i - n)} cy={y(n)} r="2" />
			{/each}
		{/each}
		<path d="M{camino.map((lugar, n) => `${x(lugar)} ${y(n)}`).join('L')}" />
		<circle class="ahora" cx={x(esta)} cy={y(camino.length - 1)} r="6" />
	</svg>
	<Histograma
		columnas={[-4, -2, 0, 2, 4].map((lugar) => ({
			nombre: escrito(lugar),
			veces: finales.filter((uno) => uno === lugar).length,
			ahora: acabado && lugar === esta
		}))}
		mayor={Math.max(6, ...[-4, -2, 0, 2, 4].map((l) => finales.filter((uno) => uno === l).length))}
		dice="Dónde han acabado {finales.length} paseos"
	/>
</div>
<p aria-live="polite">
	{#if cara === null}
		{finales.length ? `${finales.length} paseos.` : 'Cara, a la derecha. Cruz, a la izquierda.'}
	{:else if acabado}
		{cara ? 'Cara' : 'Cruz'}. Ha acabado en el {escrito(esta)}.
		{finales.length === 1 ? 'Un paseo' : `${finales.length} paseos`}.
	{:else}
		{cara ? 'Cara' : 'Cruz'}. Está en el {escrito(esta)}.
	{/if}
</p>
<div class="mandos">
	<button type="button" onclick={echar}>{acabado ? 'Otro paseo' : 'Echar la moneda'}</button>
	<button type="button" onclick={muchos}>20 paseos de golpe</button>
</div>

<style>
	.calle {
		width: min(100%, 21.25rem);
		margin-inline: auto;
	}
	svg {
		display: block;
		width: 100%;
	}
	circle {
		fill: var(--tenue);
	}
	path {
		fill: none;
		stroke: var(--acento);
		stroke-width: 2;
	}
	.ahora {
		fill: var(--acento);
	}
	p {
		min-height: 1.5rem;
		margin: 0;
		text-align: center;
		font-size: 0.875rem;
	}
	.mandos {
		display: flex;
		flex-wrap: wrap;
		justify-content: center;
		gap: 0.5rem;
		margin-top: 0.5rem;
	}
</style>
