<script lang="ts">
	import type { PropsFigura } from './figuras.ts';
	import Histograma from './Histograma.svelte';
	import Tamano from './Tamano.svelte';

	/** paseo: el camino baja un piso por paso, y debajo, en la misma calle, dónde acaban otros mil. */
	let { recorrido, actual, alCambiar }: PropsFigura = $props();

	const primero = $derived(recorrido.pasos[0]!.variables);
	const pasos = $derived(Number(primero.pasos));
	const paso = $derived(recorrido.pasos[actual]!);
	const fin = $derived(paso.devuelve !== undefined);
	const sitiosDe = (hasta: number) => [
		0,
		...recorrido.pasos
			.slice(0, hasta)
			.filter(({ linea }) => linea === 9)
			.map(({ variables }) => Number(variables.lugar))
	];
	const camino = $derived(sitiosDe(actual + 1));
	const esta = $derived(camino.at(-1)!);

	const acaban = $derived(recorrido.ademas as Record<string, number> | null);
	/** Hasta dónde se dibuja la calle: donde acaban casi todos, y donde llegue este. */
	const borde = $derived.by(() => {
		const lejos = [...sitiosDe(recorrido.pasos.length), ...Object.keys(acaban ?? {})].map((uno) =>
			Math.abs(Number(uno))
		);
		const hasta = Math.max(1, ...lejos);
		return hasta + ((hasta - pasos) % 2 === 0 ? 0 : 1);
	});
	let ancho = $state(340);
	const portal = $derived(ancho / (borde + 1));
	const x = $derived((lugar: number) => ((lugar + borde + 1) / 2) * portal);
	const HONDO = 180;
	const y = $derived((cuantos: number) => 8 + (cuantos / Math.max(1, pasos)) * (HONDO - 16));
	const columnas = $derived(
		Array.from({ length: borde + 1 }, (_, i) => {
			const lugar = 2 * i - borde;
			return {
				nombre: `${lugar}`.replace('-', '−'),
				veces: acaban?.[`${lugar}`] ?? 0,
				ahora: fin && lugar === esta
			};
		})
	);
	const cambiar = (cuantos: number, semilla: number) =>
		alCambiar?.([`${cuantos}`, `${semilla}`], fin);
</script>

<div bind:clientWidth={ancho}>
	<svg
		viewBox="0 0 {ancho} {HONDO}"
		height={HONDO}
		role="img"
		aria-label="Una calle con la puerta en el 0. Después de {camino.length -
			1} pasos está en el {esta}"
	>
		<path class="puerta" d="M{x(0)} 0V{HONDO}" />
		<path
			class="camino"
			d="M{camino.map((lugar, i) => `${x(lugar).toFixed(1)} ${y(i).toFixed(1)}`).join('L')}"
		/>
		<circle cx={x(0)} cy={y(0)} r="3" />
		<circle class="ahora" cx={x(esta)} cy={y(camino.length - 1)} r="5" />
	</svg>
</div>
{#if acaban}
	<Histograma
		{columnas}
		alto={88}
		cada={Math.ceil(30 / portal)}
		dice="Dónde acaban mil paseos de {pasos} pasos: muchos cerca de la puerta, y cada vez menos según se aleja"
	/>
{/if}
<p>
	{#if fin && acaban}
		De los mil, {acaban[`${esta}`] ?? 0} acaban donde este, en el {`${esta}`.replace('-', '−')}.
	{:else if acaban}
		Abajo, dónde acaban mil paseos de {pasos} {pasos === 1 ? 'paso' : 'pasos'}.
	{:else}
		Con más de 200 pasos no se dan los otros mil.
	{/if}
</p>
{#if alCambiar}
	<div class="mandos">
		<button type="button" onclick={() => cambiar(pasos, (Number(primero.semilla) || 0) + 1)}>
			Otro paseo
		</button>
		<Tamano
			que="pasos"
			tamanos={[4, 20, 100]}
			elegido={pasos}
			alElegir={(cuantos) => cambiar(cuantos, Number(primero.semilla) || 0)}
		/>
	</div>
{/if}

<style>
	svg {
		display: block;
		width: 100%;
	}
	path {
		fill: none;
	}
	.puerta {
		stroke: var(--tenue);
		stroke-dasharray: 3 4;
	}
	.camino {
		stroke: var(--acento);
		stroke-width: 1.5;
		stroke-linejoin: round;
	}
	circle {
		fill: var(--gris);
	}
	.ahora {
		fill: var(--acento);
		transition:
			cx 0.3s var(--curva),
			cy 0.3s var(--curva);
	}
	p {
		min-height: 1.25rem;
		margin: 0;
		text-align: center;
		font-size: 0.8125rem;
		color: var(--gris);
	}
	.mandos {
		display: flex;
		flex-wrap: wrap;
		align-items: end;
		justify-content: center;
		column-gap: 1.5rem;
	}
</style>
