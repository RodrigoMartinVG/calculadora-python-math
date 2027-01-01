<script lang="ts">
	import Ejes from './Ejes.svelte';
	import type { PropsFigura } from './figuras.ts';
	import { decir } from './numeros.ts';
	import Tamano from './Tamano.svelte';

	/**
	 * logistico: los años, con otro estanque que empezó casi igual. Debajo, la curva que lleva de un
	 * año al siguiente: se sube hasta ella, y la diagonal lo trae de vuelta abajo.
	 */
	let { recorrido, actual, alCambiar }: PropsFigura = $props();

	const inicio = $derived(recorrido.pasos[0]!.variables);
	const [r, x0, pasos] = $derived(
		[inicio.r, inicio.x, inicio.pasos].map(Number) as [number, number, number]
	);
	const otro = $derived(recorrido.ademas as number[]);
	const paso = $derived(recorrido.pasos[actual]!);
	const fin = $derived(paso.devuelve !== undefined);
	const anos = (hasta: number) => [
		x0,
		...recorrido.pasos
			.slice(0, hasta)
			.filter(({ linea }) => linea === 5)
			.map(({ variables }) => Number(variables.x))
	];
	const camino = $derived(anos(actual + 1));
	const todos = $derived(anos(recorrido.pasos.length));
	const van = $derived(camino.length - 1);
	/** El primer año en el que ya no se parecen. */
	const separados = $derived(todos.findIndex((uno, i) => Math.abs(uno - otro[i]!) > 0.1));

	const LADO = 190;
	const a = (v: number) => 8 + v * (LADO - 16);
	const curva = $derived(
		Array.from({ length: 41 }, (_, i) => {
			const v = i / 40;
			return `${a(v).toFixed(1)} ${(LADO - a(r * v * (1 - v))).toFixed(1)}`;
		}).join('L')
	);
	/** El recorrido: de la diagonal a la curva, y de la curva a la diagonal. Los últimos, más claros. */
	const vueltas = $derived(
		camino
			.slice(1)
			.map((sale, i) => {
				const llega = camino[i]!;
				return `M${a(llega)} ${LADO - a(i ? llega : 0)}V${LADO - a(sale)}H${a(sale)}`;
			})
			.slice(-24)
	);
	const hay = $derived(camino.at(-1)!);

	const cambiar = (cria: number, cuantos: number) =>
		alCambiar?.([`${cria}`, inicio.x ?? '', `${cuantos}`], fin);
	const trazo = (x: (v: number) => number, y: (v: number) => number, lista: number[]) =>
		`M${lista.map((v, i) => `${x(i).toFixed(1)} ${y(v).toFixed(1)}`).join('L')}`;
</script>

<Ejes
	desde={0}
	hasta={pasos}
	valores={[0, 1]}
	alto={170}
	unidad="años"
	describe="Año {van}: el estanque está lleno en {decir(hay, 3)}, y el otro, en {decir(
		otro[van]!,
		3
	)}"
>
	{#snippet children({ x, y })}
		<path class="otro" d={trazo(x, y, otro.slice(0, van + 1))} />
		<path class="camino" d={trazo(x, y, camino)} />
		{#if pasos <= 40}
			{#each camino as v, i (i)}
				<circle class={{ ahora: i === van }} cx={x(i)} cy={y(v)} r="3" />
			{/each}
		{/if}
	{/snippet}
</Ejes>
<svg
	class="curva"
	viewBox="0 0 {LADO} {LADO}"
	role="img"
	aria-label="De un año al siguiente, con {decir(r)}"
>
	<path class="eje" d="M8 8V{LADO - 8}H{LADO - 8}" />
	<path class="diagonal" d="M8 {LADO - 8}L{LADO - 8} 8" />
	<path class="parabola" d="M{curva}" />
	{#each vueltas as vuelta, i (i)}
		<path class="vuelta" opacity={0.25 + (0.75 * (i + 1)) / vueltas.length} d={vuelta} />
	{/each}
	<circle class="ahora" cx={a(hay)} cy={LADO - a(van ? hay : 0)} r="4" />
	<text x={LADO - 10} y={LADO - 14} text-anchor="end">este año →</text>
	<text x="13" y="14">↑ el que viene</text>
</svg>
<p>
	{#if !fin}
		Se sube hasta la curva, y de ahí se va a la diagonal: el año que viene ya es este.
	{:else if separados < 0}
		El otro estanque empezó casi igual y ha acabado igual.
	{:else}
		El otro empezó casi igual. Desde el año {separados} ya no se parecen.
	{/if}
</p>
{#if alCambiar}
	<label>
		<span>Crían a {decir(r)}</span>
		<input
			type="range"
			min="0"
			max="4"
			step="0.05"
			value={r}
			style:--lleno="{r * 25}%"
			oninput={(evento) => cambiar(Number(evento.currentTarget.value), pasos)}
		/>
	</label>
	<Tamano
		que="años"
		tamanos={[10, 20, 40, 80]}
		elegido={pasos}
		alElegir={(cuantos) => cambiar(r, cuantos)}
	/>
{/if}

<style>
	.curva {
		display: block;
		width: 70%;
		max-width: 16rem;
		margin: 0.5rem auto 0;
	}
	path {
		fill: none;
	}
	.camino {
		stroke: var(--acento);
		stroke-width: 1.5;
		stroke-linejoin: round;
	}
	.otro {
		stroke: var(--gris);
		stroke-dasharray: 4 3;
	}
	.eje {
		stroke: var(--tenue);
	}
	.diagonal {
		stroke: var(--tenue);
		stroke-dasharray: 3 3;
	}
	.parabola {
		stroke: var(--texto);
		stroke-width: 1.5;
	}
	.vuelta {
		stroke: var(--acento);
		stroke-width: 1.25;
	}
	circle {
		fill: var(--papel);
		stroke: var(--acento);
		stroke-width: 1.5;
	}
	.ahora {
		fill: var(--acento);
	}
	text {
		font-size: 9px;
		fill: var(--gris);
	}
	p {
		min-height: 2.5rem;
		margin: 0.5rem 0;
		text-align: center;
		font-size: 0.8125rem;
		color: var(--gris);
	}
	label {
		display: grid;
		gap: 0.25rem;
		font-size: 0.8125rem;
		color: var(--gris);
	}
</style>
