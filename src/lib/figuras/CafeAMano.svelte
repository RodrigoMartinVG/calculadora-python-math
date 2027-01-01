<script lang="ts">
	import Ejes from './Ejes.svelte';
	import { decir } from './numeros.ts';

	/** Un café que se enfría, a saltos: el ritmo se mira al empezar cada uno. */
	const [COCINA, FIN] = [20, 20];
	let camino = $state([{ t: 0, y: 90 }]);
	const esta = $derived(camino.at(-1)!);
	const ritmo = $derived(-0.1 * (esta.y - COCINA));
	const acabado = $derived(esta.t >= FIN);
	const verdad = (t: number) => COCINA + 70 * Math.exp(-0.1 * t);
	const curva = Array.from({ length: 41 }, (_, i) => ({ t: i / 2, y: verdad(i / 2) }));
	const error = $derived(Math.abs(esta.y - verdad(FIN)));

	function avanzar(minutos: number) {
		const h = Math.min(minutos, FIN - esta.t);
		camino = [...camino, { t: esta.t + h, y: esta.y + h * ritmo }];
	}
	const dice = (n: number) => decir(n, 3);
</script>

<Ejes
	desde={0}
	hasta={FIN}
	valores={[0, 90, ...camino.map(({ y }) => y)]}
	alto={190}
	unidad="min"
	describe="La temperatura del café: {camino.map(({ t, y }) => `${t} min, ${dice(y)}`).join('; ')}"
>
	{#snippet children({ x, y })}
		{#if acabado}
			<path
				class="verdad"
				d="M{curva.map((uno) => `${x(uno.t).toFixed(1)} ${y(uno.y).toFixed(1)}`).join('L')}"
			/>
		{/if}
		<path class="cocina" d="M{x(0)} {y(COCINA)}H{x(FIN)}" />
		<text x={x(0) + 6} y={y(COCINA) + 16}>la cocina, a 20</text>
		<path class="camino" d="M{camino.map((uno) => `${x(uno.t)} ${y(uno.y)}`).join('L')}" />
		{#each camino as uno, i (i)}
			<circle class={{ ahora: uno === esta }} cx={x(uno.t)} cy={y(uno.y)} r="4" />
		{/each}
	{/snippet}
</Ejes>
<p aria-live="polite">
	{#if acabado}
		Te sale a {dice(esta.y)}. El de verdad, la línea fina, acaba a 29,5.
		{error < 1 ? 'Casi.' : `Te equivocas en ${dice(error)}.`}
	{:else}
		Minuto {dice(esta.t)}: está a {dice(esta.y)} y pierde {dice(-ritmo)} por minuto.
	{/if}
</p>
<div class="mandos">
	{#if acabado}
		<button type="button" onclick={() => (camino = [{ t: 0, y: 90 }])}>Otro café</button>
	{:else}
		{#each [1, 4, 10] as minutos (minutos)}
			<button type="button" onclick={() => avanzar(minutos)}>
				{minutos} min
			</button>
		{/each}
	{/if}
</div>

<style>
	path {
		fill: none;
	}
	.verdad {
		stroke: var(--gris);
	}
	.cocina {
		stroke: var(--tenue);
		stroke-dasharray: 3 4;
	}
	text {
		font-size: 12px;
		fill: var(--gris);
	}
	.camino {
		stroke: var(--acento);
		stroke-width: 2;
	}
	circle {
		fill: var(--papel);
		stroke: var(--acento);
		stroke-width: 1.5;
	}
	.ahora {
		fill: var(--acento);
	}
	p {
		min-height: 3rem;
		margin: 0.25rem 0 0;
		text-align: center;
		font-size: 0.875rem;
	}
	.mandos {
		display: flex;
		flex-wrap: wrap;
		justify-content: center;
		gap: 0.5rem;
		min-height: 2.75rem;
	}
</style>
