<script lang="ts">
	import type { PropsFigura } from './figuras.ts';
	import Grafica from './Grafica.svelte';
	import { corto } from './numeros.ts';

	/** biseccion: la curva entera, con el tramo que queda, y debajo ese tramo visto de cerca. */
	let { recorrido, actual }: PropsFigura = $props();

	const paso = $derived(recorrido.pasos[actual]!);
	const entera = $derived(recorrido.curvas[0]!);
	const cerca = $derived(recorrido.curvas[paso.curva ?? 0]!);
	const [a, b] = $derived([Number(paso.variables.a), Number(paso.variables.b)]);
	const fin = $derived(paso.devuelve !== undefined);
	/** Mientras se decide, el punto que se acaba de mirar. */
	const medio = $derived([4, 5, 7].includes(paso.linea) ? Number(paso.variables.medio) : null);

	/** Lo que vale la función en un punto del tramo, según su dibujo de cerca. */
	const enCurva = $derived((parte: number) => cerca.valores[(cerca.valores.length - 1) * parte]);
	const puntos = $derived([
		{ nombre: 'a', lugar: a, vale: enCurva(0) },
		...(medio === null ? [] : [{ nombre: 'medio', lugar: medio, vale: enCurva(0.5) }]),
		{ nombre: 'b', lugar: b, vale: enCurva(1) }
	]);
	const ancho = $derived(b - a);
	/** Con el tramo ya muy estrecho, los extremos solo se distinguen con muchas cifras. */
	const cuantas = $derived(
		Math.min(17, Math.max(7, Math.ceil(Math.log10(Math.max(-a, b) / ancho)) + 3))
	);
	const escrito = $derived((v: number) => corto(v, cuantas));
	const hallado = $derived(enCurva(0.5) ?? 0);
</script>

<Grafica
	curva={entera}
	alto={140}
	pie={20}
	describe="La función entera, y el tramo que queda: de {escrito(a)} a {escrito(b)}"
>
	{#snippet fondo({ x, arriba, abajo })}
		<rect class="tramo" x={x(a)} y={arriba - 12} width={x(b) - x(a)} height={abajo - arriba + 24} />
		<path class="borde" d="M{x(a)} {arriba - 12}V{abajo + 12}M{x(b)} {arriba - 12}V{abajo + 12}" />
	{/snippet}
	{#snippet children({ x, y })}
		{#if fin && y(hallado) > 0 && y(hallado) < 140}
			<circle class="hallado" cx={x((a + b) / 2)} cy={y(hallado)} r="5" />
		{/if}
	{/snippet}
</Grafica>
<p class="titulo">El mismo tramo, de cerca</p>
<Grafica
	curva={cerca}
	alto={180}
	pie={42}
	describe="De cerca: {puntos
		.map(({ nombre, vale }) => `en ${nombre} vale ${corto(vale ?? 0, 3)}`)
		.join(', ')}"
>
	{#snippet children({ x, y, abajo })}
		{#each puntos as { nombre, lugar, vale } (nombre)}
			<g class={{ medio: nombre === 'medio' }}>
				{#if vale !== null && vale !== undefined}
					<path class="sube" d="M{x(lugar)} {y(0)}V{y(vale)}" />
					<circle cx={x(lugar)} cy={y(vale)} r="4" />
					<text class="signo" x={x(lugar)} y={y(vale) + (vale < 0 ? 16 : -10)}>
						{vale > 0 ? '+' : vale < 0 ? '−' : '0'}
					</text>
				{/if}
				<text x={x(lugar)} y={abajo + 36}>{nombre}</text>
			</g>
		{/each}
	{/snippet}
</Grafica>
<p class="medida">
	{#if fin}
		Entre los dos extremos hay menos de 0.0000000001.
	{:else}
		a = {escrito(a)}, b = {escrito(b)}. El tramo mide {corto(ancho, 3)}.
	{/if}
</p>

<style>
	.tramo {
		fill: var(--tinte);
		transition:
			x 0.4s var(--curva),
			width 0.4s var(--curva);
	}
	path {
		fill: none;
	}
	.borde {
		stroke: var(--acento);
	}
	.sube {
		stroke: var(--gris);
		stroke-dasharray: 3 4;
	}
	circle {
		fill: var(--papel);
		stroke: var(--texto);
		stroke-width: 1.5;
	}
	.hallado {
		fill: var(--acento);
		stroke: none;
	}
	.medio circle {
		stroke: var(--acento);
	}
	text {
		font: 500 13px var(--mono);
		text-anchor: middle;
		fill: var(--texto);
	}
	.medio text {
		fill: var(--acento);
	}
	.signo {
		font-size: 17px;
	}
	p {
		margin: 0.75rem 0 0;
	}
	.titulo {
		font-size: 0.8125rem;
		color: var(--gris);
	}
	.medida {
		min-height: 3.2em;
		font-family: var(--mono);
		font-size: 0.875rem;
	}
</style>
