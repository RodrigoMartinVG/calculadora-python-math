<script lang="ts">
	import Ejes from './Ejes.svelte';

	/** Ocho medidas de una onda. Con más de cuatro vueltas, son las mismas que las de otra más lenta. */
	const MEDIDAS = 8;
	let vueltas = $state(1);
	const parece = $derived(Math.min(vueltas % MEDIDAS, MEDIDAS - (vueltas % MEDIDAS)));
	const altura = (cuantas: number, t: number) => Math.cos((2 * Math.PI * cuantas * t) / MEDIDAS);
	const cuenta = (cuantas: number) => (cuantas === 1 ? '1 vuelta' : `${cuantas} vueltas`);
</script>

<Ejes
	desde={0}
	hasta={MEDIDAS}
	valores={[-1, 1]}
	alto={170}
	describe="Una onda de {cuenta(vueltas)}, medida {MEDIDAS} veces"
>
	{#snippet children({ x, y })}
		{const puntos = (cuantas: number) =>
			'M' +
			Array.from({ length: 401 }, (_, i) => {
				const t = (i / 400) * MEDIDAS;
				return `${x(t).toFixed(1)} ${y(altura(cuantas, t)).toFixed(1)}`;
			}).join('L')}
		<path class="onda" d={puntos(vueltas)} />
		{#if parece !== vueltas}<path class="parece" d={puntos(parece)} />{/if}
		{#each { length: MEDIDAS }, i}
			<circle cx={x(i)} cy={y(altura(vueltas, i))} r="4.5" />
		{/each}
	{/snippet}
</Ejes>
<label>
	<span>Vueltas</span>
	<input
		type="range"
		min="0"
		max="16"
		step="1"
		bind:value={vueltas}
		style:--lleno="{(vueltas / 16) * 100}%"
	/>
	<output>{vueltas}</output>
</label>
<p aria-live="polite">
	{#if parece === vueltas}
		La onda da {cuenta(vueltas)}, y por los puntos se ve.
	{:else}
		La onda da {cuenta(vueltas)}. Por los puntos, parece que da <b>{parece}</b>.
	{/if}
</p>

<style>
	path {
		fill: none;
		stroke-linejoin: round;
	}
	.onda {
		stroke: var(--tenue);
	}
	.parece {
		stroke: var(--acento);
		stroke-width: 1.5;
		stroke-dasharray: 5 4;
	}
	circle {
		fill: var(--acento);
	}
	label {
		display: grid;
		grid-template-columns: auto 1fr 1.5rem;
		align-items: center;
		gap: 0.75rem;
		max-width: 19rem;
		margin: 0.5rem auto 0;
		font-size: 0.8125rem;
		color: var(--gris);
	}
	output {
		font-family: var(--mono);
		color: var(--texto);
	}
	p {
		margin: 0.5rem 0 0;
		text-align: center;
		font-size: 0.8125rem;
		color: var(--gris);
	}
	b {
		font-weight: 500;
		color: var(--texto);
	}
</style>
