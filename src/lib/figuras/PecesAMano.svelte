<script lang="ts">
	import { decir } from './numeros.ts';
	import Tamano from './Tamano.svelte';

	/** Un estanque donde caben mil peces, año a año. Cada uno del dibujo son diez. */
	const CABEN = 100;
	let r = $state(2.5);
	let anos = $state([0.2]);
	const hay = $derived(anos.at(-1)!);
	const nadan = $derived(Math.round(hay * CABEN));
	/** Sitios repartidos sin que se vea la cuadrícula. Siempre los mismos, para ver quién falta. */
	const SITIOS = Array.from({ length: CABEN }, (_, i) => {
		const cual = (i * 37) % CABEN;
		const mueve = (cuanto: number) => ((i * cuanto) % 7) - 3;
		return {
			x: 20 + (cual % 10) * 32 + mueve(5),
			y: 14 + Math.floor(cual / 10) * 13 + mueve(3) * 0.8,
			mira: i % 3 ? 1 : -1
		};
	});

	const pasa = () => (anos = [...anos, r * hay * (1 - hay)]);
	function elegir(cual: number) {
		[r, anos] = [cual, [0.2]];
	}
</script>

<svg
	viewBox="0 0 328 146"
	role="img"
	aria-label="Un estanque con {nadan * 10} peces. Caben {CABEN * 10}"
>
	<rect width="328" height="146" rx="8" />
	{#each SITIOS.slice(0, nadan) as { x, y, mira }, i (i)}
		<path
			d="M0 0c3 -4 9 -4 12 0c-3 4 -9 4 -12 0l-5 -3v6z"
			transform="translate({x} {y}) scale({mira} 1)"
		/>
	{/each}
</svg>
<p aria-live="polite">
	<b>Año {anos.length - 1}: {decir(hay, 3)}</b>
	<span>
		{anos
			.slice(-6)
			.map((uno) => decir(uno, 2))
			.join(' → ')}
	</span>
</p>
<div class="mandos">
	<button type="button" onclick={pasa}>Pasa un año</button>
	{#if anos.length > 1}
		<button type="button" onclick={() => elegir(r)}>Empezar</button>
	{/if}
</div>
<Tamano
	que="Crían a"
	tamanos={[2.5, 3.2, 3.9]}
	escribir={(n) => decir(n)}
	elegido={r}
	alElegir={elegir}
/>

<style>
	svg {
		display: block;
		width: 100%;
		max-width: 26rem;
		margin: 0 auto;
	}
	rect {
		fill: var(--tinte);
	}
	path {
		fill: var(--acento);
	}
	p {
		display: grid;
		min-height: 3rem;
		margin: 0.5rem 0;
		text-align: center;
		font-size: 0.875rem;
	}
	b {
		font-weight: 500;
	}
	span {
		font: 0.8125rem var(--mono);
		color: var(--gris);
	}
	.mandos {
		display: flex;
		flex-wrap: wrap;
		justify-content: center;
		gap: 0.5rem;
	}
</style>
