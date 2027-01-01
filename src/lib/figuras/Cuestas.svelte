<script lang="ts">
	import Ejes from './Ejes.svelte';
	import type { PropsFigura } from './figuras.ts';
	import { decir } from './numeros.ts';
	import Tamano from './Tamano.svelte';

	/** euler: los tramos rectos, cada uno con la cuesta que había al empezarlo, y la curva de verdad. */
	let { recorrido, actual, alCambiar }: PropsFigura = $props();

	const inicio = $derived(recorrido.pasos[0]!.variables);
	const [t0, t1, pasos, y0] = $derived(
		[inicio.t0, inicio.t1, inicio.pasos, inicio.y].map(Number) as [number, number, number, number]
	);
	const h = $derived((t1 - t0) / pasos);
	const verdad = $derived((recorrido.ademas as { curva: number[] }).curva);
	const paso = $derived(recorrido.pasos[actual]!);
	const fin = $derived(paso.devuelve !== undefined);

	/** Por dónde pasa: cada sitio se sabe al llegar a la línea que lo apunta. */
	const sitios = (hasta: number) => [
		y0,
		...recorrido.pasos
			.slice(0, hasta)
			.filter(({ linea }) => linea === 7)
			.map(({ variables }) => Number(variables.y))
	];
	const todos = $derived(sitios(recorrido.pasos.length));
	const camino = $derived(sitios(actual + 1));
	const ultimo = $derived(camino.length - 1);
	const t = $derived((i: number) => t0 + i * h);
	/** Mientras se calcula el paso se ve hacia dónde apunta, y no hasta dónde llega. */
	const apunta = $derived(
		paso.linea === 6 && !fin && todos[camino.length] !== undefined
			? (todos[camino.length]! - camino.at(-1)!) * 0.5
			: null
	);
	const error = $derived(Math.abs(camino.at(-1)! - verdad.at(-1)!));

	const cambiar = (empieza: number, cuantos: number) =>
		alCambiar?.(
			[inicio.f ?? '', `${empieza}`, inicio.t0 ?? '', inicio.t1 ?? '', `${cuantos}`],
			fin
		);
</script>

<Ejes
	desde={t0}
	hasta={t1}
	valores={[...verdad, ...todos]}
	alto={230}
	unidad="min"
	describe="Después de {ultimo} pasos de {pasos} va por {decir(camino.at(-1)!)}"
>
	{#snippet children({ x, y })}
		<path
			class="verdad"
			d="M{verdad
				.map(
					(v, i) => `${x(t0 + ((t1 - t0) * i) / (verdad.length - 1)).toFixed(1)} ${y(v).toFixed(1)}`
				)
				.join('L')}"
		/>
		<path class="camino" d="M{camino.map((v, i) => `${x(t(i))} ${y(v)}`).join('L')}" />
		{#if apunta !== null}
			<path
				class="apunta"
				d="M{x(t(ultimo))} {y(camino.at(-1)!)}L{x(t(ultimo) + h * 0.5)} {y(
					camino.at(-1)! + apunta
				)}"
			/>
		{/if}
		{#if fin}
			<path class="error" d="M{x(t1)} {y(camino.at(-1)!)}V{y(verdad.at(-1)!)}" />
		{/if}
		{#if pasos <= 20}
			{#each camino as v, i (i)}
				<circle class={{ ahora: i === ultimo }} cx={x(t(i))} cy={y(v)} r={pasos > 10 ? 3 : 4} />
			{/each}
		{/if}
	{/snippet}
</Ejes>
<p>
	{#if fin}
		Acaba en {decir(camino.at(-1)!)}. El de verdad, en {decir(verdad.at(-1)!)}: se equivoca en
		{decir(error)}.
	{:else}
		En fino, lo que pasa de verdad. En azul, lo que calcula el programa.
	{/if}
</p>
{#if alCambiar}
	<label>
		<span>Al empezar hay {decir(y0)}</span>
		<input
			type="range"
			min="0"
			max={Math.max(100, y0)}
			step="5"
			value={y0}
			style:--lleno="{(100 * y0) / Math.max(100, y0)}%"
			oninput={(evento) => cambiar(Number(evento.currentTarget.value), pasos)}
		/>
	</label>
	<Tamano
		que="pasos"
		tamanos={[1, 2, 5, 10, 20]}
		elegido={pasos}
		alElegir={(cuantos) => cambiar(y0, cuantos)}
	/>
{/if}

<style>
	path {
		fill: none;
	}
	.verdad {
		stroke: var(--gris);
	}
	.camino {
		stroke: var(--acento);
		stroke-width: 2;
		stroke-linejoin: round;
	}
	.apunta {
		stroke: var(--acento);
		stroke-width: 2;
		stroke-dasharray: 5 3;
	}
	.error {
		stroke: var(--mal);
		stroke-width: 3;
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
		min-height: 2.5rem;
		margin: 0.25rem 0 0.5rem;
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
