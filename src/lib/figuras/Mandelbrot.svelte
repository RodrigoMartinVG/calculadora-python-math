<script lang="ts">
	import { tema } from '#lib/tema.svelte.ts';
	import type { PropsFigura } from './figuras.ts';
	import { pintar } from './manchas.ts';
	import { complejo, decir } from './numeros.ts';

	/**
	 * se_escapa: el mapa, y encima el camino de un punto, vuelta a vuelta. Al terminar, el conjunto de
	 * Julia de ese mismo número.
	 */
	let { recorrido, actual, alCambiar }: PropsFigura = $props();

	type Punto = [number, number];
	const [ANCHO, ALTO, UNIDAD] = [340, 300, 72];
	const x = (n: number) => ANCHO / 2 + n * UNIDAD;
	const y = (n: number) => ALTO / 2 - n * UNIDAD;

	const inicio = $derived(recorrido.pasos[0]!.variables);
	const c = $derived(complejo(inicio.c)!);
	const paso = $derived(recorrido.pasos[actual]!);
	const fin = $derived(paso.devuelve !== undefined);
	/** Por dónde va pasando: uno cada vez que se mira a qué distancia está. */
	const camino = $derived(
		recorrido.pasos
			.slice(0, actual + 1)
			.filter(({ linea, devuelve }) => linea === 4 && devuelve === undefined)
			.map(({ variables }) => complejo(variables.z)!)
	);
	const aqui = $derived(camino.at(-1));
	const trazo = $derived(`M${camino.map(([a, b]) => `${x(a)} ${y(b)}`).join('L')}`);

	const escribir = ([a, b]: Punto) =>
		!b ? decir(a) : `${a ? decir(a) : ''}${b < 0 ? ' − ' : a ? ' + ' : ''}${decir(Math.abs(b))}j`;
	const dePython = ([a, b]: Punto) => (b ? `${a}${b < 0 ? '-' : '+'}${Math.abs(b)}j` : `${a}`);

	let mapa = $state<HTMLCanvasElement>();
	let julia = $state<HTMLCanvasElement>();
	$effect(() => {
		void tema.oscuro;
		if (mapa) pintar(mapa, { ancho: ANCHO / UNIDAD, alto: ALTO / UNIDAD });
	});
	$effect(() => {
		void tema.oscuro;
		if (julia) pintar(julia, { ancho: 3.8, alto: 2.6, c });
	});

	const probar = (cual: Punto) => alCambiar?.([dePython(cual), inicio.vueltas ?? '30'], true);
	function tocar(evento: PointerEvent & { currentTarget: HTMLElement }) {
		const caja = evento.currentTarget.getBoundingClientRect();
		const donde = (cuanto: number, mide: number, total: number) =>
			((cuanto / mide - 0.5) * total) / UNIDAD;
		const redondo = (n: number) => Math.round(n * 100) / 100;
		probar([
			redondo(donde(evento.clientX - caja.left, caja.width, ANCHO)),
			redondo(-donde(evento.clientY - caja.top, caja.height, ALTO))
		]);
	}
	const CURIOSOS: Punto[] = [
		[0.4, 0.4],
		[-1, 0],
		[-0.12, 0.74],
		[0.3, 0.5],
		[-0.75, 0.1]
	];
</script>

<div class="mapa">
	<canvas bind:this={mapa} width={2 * ANCHO} height={2 * ALTO} aria-hidden="true"></canvas>
	<svg
		viewBox="0 0 {ANCHO} {ALTO}"
		role="img"
		aria-label="El mapa, con el camino de {escribir(c)}{aqui ? `. Está en ${escribir(aqui)}` : ''}"
	>
		<circle class="limite" cx={x(0)} cy={y(0)} r={2 * UNIDAD} />
		<path class="ejes" d="M0 {y(0)}H{ANCHO}M{x(0)} 0V{ALTO}" />
		{#if aqui}
			<path class="borde" d={trazo} />
			<path class="camino" d={trazo} />
		{/if}
		{#each camino.slice(0, -1) as [a, b], i (i)}
			<circle class="antes" cx={x(a)} cy={y(b)} r="2.5" />
		{/each}
		<path class="elegido" d="M{x(c[0]) - 5} {y(c[1])}h10m-5 -5v10" />
		{#if aqui}
			<circle class="aqui" cx={x(aqui[0])} cy={y(aqui[1])} r="5" />
		{/if}
		<text x={x(2) - 4} y={y(0) + 13} text-anchor="end">2</text>
		<text x={x(0) + 4} y={y(2) + 13}>2</text>
	</svg>
	{#if alCambiar}
		<button type="button" aria-label="Elegir un punto del mapa" onpointerdown={tocar}></button>
	{/if}
</div>
<p class="donde">
	<span><b class="cruz" aria-hidden="true">+</b> c = {escribir(c)}</span>
	{#if aqui}
		<span><i aria-hidden="true"></i> z = {escribir(aqui)}</span>
	{/if}
</p>
{#if alCambiar}
	<div class="curiosos" role="group" aria-label="Otros números para probar">
		{#each CURIOSOS as uno (uno.join())}
			<button
				type="button"
				aria-pressed={uno[0] === c[0] && uno[1] === c[1]}
				onclick={() => probar(uno)}
			>
				{escribir(uno)}
			</button>
		{/each}
	</div>
{/if}
{#if fin}
	<figure>
		<canvas bind:this={julia} width="570" height="390" aria-hidden="true"></canvas>
		<figcaption>
			{paso.devuelve === inicio.vueltas
				? `Su conjunto de Julia: los comienzos que se quedan si se suma siempre ${escribir(c)}.`
				: `Su conjunto de Julia es polvo: sumando siempre ${escribir(c)}, casi ningún comienzo se queda.`}
		</figcaption>
	</figure>
{/if}

<style>
	.mapa {
		position: relative;
		overflow: hidden;
		border-radius: 0.5rem;
	}
	canvas {
		display: block;
		width: 100%;
		/* De aquí salen los dos colores con los que se pinta. */
		color: var(--gris);
		outline: 0 none var(--acento);
	}
	svg,
	.mapa button {
		position: absolute;
		inset: 0;
		width: 100%;
		height: 100%;
	}
	.mapa button {
		min-height: 0;
		border: 0;
		background: none;
		cursor: crosshair;
	}
	path,
	.limite {
		fill: none;
	}
	.ejes {
		stroke: var(--texto);
		opacity: 0.2;
	}
	.limite {
		stroke: var(--texto);
		stroke-dasharray: 4 4;
		opacity: 0.6;
	}
	.borde {
		stroke: var(--papel);
		stroke-width: 4;
		stroke-linejoin: round;
	}
	.camino {
		stroke: var(--texto);
		stroke-width: 1.5;
		stroke-linejoin: round;
	}
	.antes {
		fill: var(--texto);
		stroke: var(--papel);
	}
	.aqui {
		fill: var(--acento);
		stroke: var(--papel);
		stroke-width: 2;
	}
	.elegido {
		stroke: var(--texto);
		stroke-width: 2.5;
	}
	text {
		font: 12px var(--mono);
		fill: var(--texto);
	}
	.donde {
		display: flex;
		flex-wrap: wrap;
		justify-content: center;
		gap: 0 1.25rem;
		margin: 0.5rem 0;
		font-family: var(--mono);
		font-size: 0.8125rem;
	}
	i {
		display: inline-block;
		width: 0.625rem;
		height: 0.625rem;
		border-radius: 50%;
		background: var(--acento);
	}
	.curiosos {
		display: flex;
		flex-wrap: wrap;
		justify-content: center;
		gap: 0.25rem;
	}
	.curiosos button {
		padding: 0.25rem 0.5rem;
		font-family: var(--mono);
		font-size: 0.75rem;
	}
	.curiosos [aria-pressed='true'] {
		border-color: var(--acento);
		color: var(--acento);
	}
	figure {
		max-width: 19rem;
		margin: 1rem auto 0;
	}
	figcaption {
		margin-top: 0.25rem;
		text-align: center;
		font-size: 0.8125rem;
		color: var(--gris);
	}
</style>
