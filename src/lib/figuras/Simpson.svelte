<script lang="ts">
	import type { PropsFigura } from './figuras.ts';
	import Grafica from './Grafica.svelte';
	import { corto } from './numeros.ts';

	/** simpson: un arco por cada dos trozos, y lo que se equivoca al lado de las rectas. */
	let { recorrido, actual, alCambiar }: PropsFigura = $props();

	const inicio = $derived(recorrido.pasos[0]!.variables);
	const n = $derived(Number(inicio.n));
	const [a, b] = $derived([Number(inicio.a), Number(inicio.b)]);
	const paso = $derived(recorrido.pasos[actual]!);
	const fin = $derived(paso.devuelve !== undefined);

	/** `alturas` está en los bordes de los trozos; `rectas` y `arcos`, con 2, 4, 8 y 16. */
	const ademas = $derived(
		recorrido.ademas as {
			alturas: number[];
			rectas: number[];
			arcos: number[];
			buena: number;
			casi: number;
		}
	);
	const CUANTOS = [2, 4, 8, 16];
	const i = $derived(Number(paso.variables.i ?? 0));
	/** Los dos de fuera se cuentan los primeros. De los de dentro, los que ya están en el total. */
	const empezado = $derived(paso.variables.total !== undefined);
	const dentro = $derived(fin || paso.linea === 4 || paso.linea === 9 ? i : i - 1);
	const ahora = $derived(!fin && [5, 6, 8].includes(paso.linea) ? i : -1);
	const puntos = $derived(
		ademas.alturas.map((alto, k) => ({
			k,
			alto,
			x: a + (k * (b - a)) / n,
			veces: k === 0 || k === n ? 1 : k % 2 ? 4 : 2,
			contado: empezado && (k === 0 || k === n || k <= dentro)
		}))
	);
	/** Cada pareja de trozos, con sus tres puntos. Si son impares, el último se queda solo. */
	const parejas = $derived(
		Array.from({ length: Math.floor(n / 2) }, (_, k) => puntos.slice(2 * k, 2 * k + 3))
	);

	const sale = $derived(Number(paso.devuelve));
	const falta = $derived(Math.abs(sale - ademas.buena));
	/** También se calcula, con muchos trozos. Si con la mitad no sale lo mismo, no es segura. */
	const area = $derived(
		Math.abs(ademas.buena - ademas.casi) < 1e-6
			? corto(ademas.buena)
			: `más o menos ${corto(ademas.buena, 3)}`
	);
	const escrito = (error: number) => (Math.abs(error) < 1e-9 ? '0' : corto(Math.abs(error), 2));
	const elegir = (cuantos: number) => {
		if (cuantos !== n)
			alCambiar?.([inicio.f ?? '', inicio.a ?? '', inicio.b ?? '', `${cuantos}`], true);
	};
</script>

<Grafica
	curva={recorrido.entera!}
	alto={260}
	pie={16}
	describe="La función de {corto(a)} a {corto(b)}, con {parejas.length} arcos de tres puntos"
>
	{#snippet fondo({ x, y })}
		{#each parejas as [uno, dos, tres] (uno!.k)}
			<path
				class={{ arco: true, lleno: tres!.contado && dos!.contado }}
				d="M{x(uno!.x)} {y(0)}V{y(uno!.alto)}Q{x(dos!.x)} {y(
					2 * dos!.alto - (uno!.alto + tres!.alto) / 2
				)} {x(tres!.x)} {y(tres!.alto)}V{y(0)}Z"
			/>
		{/each}
		<path class="recta" d="M{puntos.map((p) => `${x(p.x)} ${y(p.alto)}`).join('L')}" />
	{/snippet}
	{#snippet children({ x, y })}
		{#each puntos as { k, alto, x: donde, veces, contado } (k)}
			<circle class={{ contado, ahora: k === ahora }} cx={x(donde)} cy={y(alto)} r="4" />
			{#if contado}
				<text class="veces" x={x(donde)} y={y(alto) - 10}>×{veces}</text>
			{/if}
		{/each}
	{/snippet}
</Grafica>
<p class="medida">
	{#if fin}
		{paso.devuelve}
		<span>
			{#if n % 2}
				El último trozo no tiene pareja, y la cuenta sale mal.
			{:else if falta < 1e-9}
				Es el área justa.
			{:else}
				El área es {area}: {sale > ademas.buena ? 'sobran' : 'faltan'}
				{escrito(falta)}.
			{/if}
		</span>
	{:else}
		total = {paso.variables.total ?? '…'}
	{/if}
</p>
<p class="titulo" id="errores">Cuánto se equivoca con los mismos puntos</p>
<div class="errores" role="group" aria-labelledby="errores">
	<p><span>Trozos</span><span>Con rectas</span><span>Con arcos</span></p>
	{#each CUANTOS as cuantos, k (cuantos)}
		{const recta = $derived(escrito(ademas.rectas[k]! - ademas.buena))}
		{const arco = $derived(escrito(ademas.arcos[k]! - ademas.buena))}
		<button type="button" aria-pressed={cuantos === n} onclick={() => elegir(cuantos)}>
			<span>{cuantos}<i class="oculto"> trozos: con rectas se equivoca en </i></span>
			<span>{recta}<i class="oculto">, y con arcos, en </i></span>
			<span>{arco}</span>
		</button>
	{/each}
</div>

<style>
	.arco {
		fill: none;
		stroke: var(--linea);
	}
	.lleno {
		fill: var(--tinte);
		stroke: var(--acento);
	}
	.recta {
		fill: none;
		stroke: var(--gris);
		stroke-dasharray: 3 3;
	}
	circle {
		fill: var(--papel);
		stroke: var(--gris);
		stroke-width: 1.5;
	}
	.contado {
		fill: var(--acento);
		stroke: var(--acento);
	}
	circle.ahora {
		stroke: var(--acento);
		stroke-width: 2.5;
	}
	.veces {
		font: 500 0.75rem/1 var(--mono);
		text-anchor: middle;
		fill: var(--acento);
	}
	p {
		margin: 0.75rem 0 0;
	}
	.medida {
		min-height: 3.2em;
		font-family: var(--mono);
		font-size: 0.875rem;
	}
	.medida span {
		display: block;
		font-family: var(--letra);
	}
	.titulo {
		font-size: 0.8125rem;
		color: var(--gris);
	}
	.errores {
		display: grid;
		margin-top: 0.5rem;
		font: 0.875rem/1.5 var(--mono);
	}
	.errores p,
	button {
		display: grid;
		grid-template-columns: 4rem 1fr 1fr;
		gap: 0.75rem;
		padding: 0.375rem 0.5rem;
		text-align: right;
	}
	.errores p {
		margin: 0;
		font: 0.8125rem/1.5 var(--letra);
		color: var(--gris);
	}
	button {
		font: inherit;
		color: inherit;
		background: none;
		border: 0;
		border-top: 1px solid var(--linea);
		border-radius: 0;
	}
	[aria-pressed='true'] {
		color: var(--acento);
		background: var(--tinte);
	}
</style>
