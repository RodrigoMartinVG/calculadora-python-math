<script lang="ts">
	import { decir } from './numeros.ts';
	import Tamano from './Tamano.svelte';

	/** El juego, en una regla de −2 a 2: por sí mismo, más el que elegiste. */
	let c = $state(1);
	let valores = $state([0]);
	const z = $derived(valores.at(-1)!);
	const fuera = $derived(Math.abs(z) > 2);
	const x = (n: number) => 170 + Math.max(-2.3, Math.min(2.3, n)) * 68;
	/** En el texto, los números llevan el signo menos de verdad. */
	const escribir = (n: number) => decir(n, 5).replace('-', '−');

	function elegir(cual: number) {
		[c, valores] = [cual, [0]];
	}
	const sigue = () => (valores = [...valores, z * z + c]);
</script>

<svg
	viewBox="0 0 340 84"
	role="img"
	aria-label="Una regla de −2 a 2. {fuera ? 'Se ha salido' : `Está en ${escribir(z)}`}"
>
	<path class="regla" d="M{x(-2)} 50H{x(2)}" />
	{#each [-2, -1, 0, 1, 2] as n (n)}
		<path class="regla" d="M{x(n)} 45v10" />
		<text x={x(n)} y="72">{escribir(n)}</text>
	{/each}
	{#each valores.slice(-5, -1) as antes, i (i)}
		{const despues = $derived(valores.slice(-4)[i]!)}
		<path
			class="salto"
			d="M{x(antes)} 50Q{(x(antes) + x(despues)) / 2} {50 -
				Math.min(44, 8 + Math.abs(x(antes) - x(despues)) / 2)} {x(despues)} 50"
		/>
	{/each}
	{#if fuera}
		<path class="flecha" d="M{x(z)} 50l{z > 0 ? -9 : 9} -6v12z" />
	{:else}
		<circle cx={x(z)} cy="50" r="6" />
	{/if}
</svg>
<p aria-live="polite">
	<b>{valores.length > 7 ? '… → ' : ''}{valores.slice(-7).map(escribir).join(' → ')}</b>
	<span>
		{fuera
			? 'Se ha salido de la regla. Se escapa.'
			: valores.length > 8
				? 'Ahí sigue. ¿Hasta cuándo esperas?'
				: `${z ? `${escribir(z)} × ${escribir(z)}` : '0 × 0'} ${c < 0 ? '−' : '+'} ${escribir(Math.abs(c))} = ?`}
	</span>
</p>
<div class="mandos">
	<button type="button" disabled={fuera} onclick={sigue}>Otra vuelta</button>
	{#if valores.length > 1}
		<button type="button" onclick={() => elegir(c)}>Empezar</button>
	{/if}
</div>
<Tamano
	que="El que se suma"
	tamanos={[1, -1, -2, 0.5, 0.2]}
	{escribir}
	elegido={c}
	alElegir={elegir}
/>

<style>
	svg {
		display: block;
		width: 100%;
		max-width: 28rem;
		margin: 0 auto;
	}
	.regla {
		stroke: var(--gris);
	}
	.salto {
		fill: none;
		stroke: var(--acento);
		opacity: 0.5;
	}
	.flecha,
	circle {
		fill: var(--acento);
	}
	text {
		text-anchor: middle;
		font: 12px var(--mono);
		fill: var(--gris);
	}
	p {
		display: grid;
		gap: 0.25rem;
		min-height: 3.5rem;
		margin: 0.25rem 0 0.5rem;
		text-align: center;
		font-size: 0.875rem;
	}
	b {
		font-family: var(--mono);
		font-weight: 500;
	}
	span {
		color: var(--gris);
	}
	.mandos {
		display: flex;
		justify-content: center;
		gap: 0.5rem;
	}
</style>
