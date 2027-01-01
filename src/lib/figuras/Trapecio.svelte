<script lang="ts">
	import type { PropsFigura } from './figuras.ts';
	import Grafica from './Grafica.svelte';
	import { corto } from './numeros.ts';

	/** trapecio: el área bajo la curva, trozo a trozo, y cuánto se equivoca con más trozos. */
	let { recorrido, actual, alCambiar }: PropsFigura = $props();

	const inicio = $derived(recorrido.pasos[0]!.variables);
	const n = $derived(Number(inicio.n));
	const [a, b] = $derived([Number(inicio.a), Number(inicio.b)]);
	const ancho = $derived((b - a) / n);
	const paso = $derived(recorrido.pasos[actual]!);
	const fin = $derived(paso.devuelve !== undefined);
	const total = $derived(Number(paso.variables.total ?? 0));
	const entera = $derived(recorrido.entera!);

	/** `alturas` está en los bordes de los trozos; `salen`, con 1, 2, 4… trozos. */
	const ademas = $derived(
		recorrido.ademas as { alturas: number[]; salen: number[]; buena: number; casi: number }
	);
	const trozos = $derived(
		Array.from({ length: n }, (_, i) => ({
			i,
			desde: a + i * ancho,
			hasta: a + (i + 1) * ancho,
			empieza: ademas.alturas[i]!,
			acaba: ademas.alturas[i + 1]!
		}))
	);
	/** El trozo que se está sumando, y los que ya están dentro del total. */
	const ahora = $derived(paso.linea === 6 && !fin ? Number(paso.variables.i) : -1);
	const sumados = $derived.by(() => {
		if (fin) return n;
		if (paso.variables.i === undefined) return 0;
		const i = Number(paso.variables.i);
		return paso.linea === 4 ? i + 1 : i;
	});

	const CUANTOS = [1, 2, 4, 8, 16, 32];
	const errores = $derived(ademas.salen.map((sale) => Math.abs(sale - ademas.buena)));
	const mayor = $derived(Math.max(...errores));
	const elegido = $derived(CUANTOS.indexOf(n));
	const ALTO = 72;
	const elegir = (k: number) => {
		if (k < 0 || k >= CUANTOS.length || k === elegido) return;
		alCambiar?.([inicio.f ?? '', inicio.a ?? '', inicio.b ?? '', `${CUANTOS[k]}`], true);
	};
	/** También se calcula, con muchos trozos. Si con la mitad no sale lo mismo, no es segura. */
	const area = $derived(
		Math.abs(ademas.buena - ademas.casi) < 1e-6
			? corto(ademas.buena)
			: `más o menos ${corto(ademas.buena, 3)}`
	);
	/** Los errores de verdad pequeños son del redondeo, y no del método. */
	const escrito = (error: number) => (error < 1e-9 ? '0' : corto(error, 2));
</script>

<Grafica
	curva={entera}
	alto={240}
	pie={16}
	describe="La función de {corto(a)} a {corto(b)}, con {sumados} de {n} trozos ya sumados"
>
	{#snippet fondo({ x, y })}
		{#each trozos as { i, desde, hasta, empieza, acaba } (i)}
			<path
				class={{ sumado: i < sumados, ahora: i === ahora }}
				d="M{x(desde)} {y(0)}V{y(empieza)}L{x(hasta)} {y(acaba)}V{y(0)}Z"
			/>
		{/each}
	{/snippet}
</Grafica>
<p class="medida">
	total = {paso.variables.total ?? '…'}{#if fin}
		<span>
			{#if Math.abs(total - ademas.buena) < 1e-9}
				Es el área justa.
			{:else}
				El área es {area}: {total > ademas.buena ? 'sobran' : 'faltan'}
				{escrito(Math.abs(total - ademas.buena))}.
			{/if}
		</span>
	{/if}
</p>
<p class="titulo" id="trozos">Cuánto se equivoca con cada número de trozos</p>
<div class="barras" role="group" aria-labelledby="trozos">
	{#each CUANTOS as cuantos, k (cuantos)}
		<button type="button" aria-pressed={k === elegido} onclick={() => elegir(k)}>
			<span><em class="oculto">Se equivoca en </em>{escrito(errores[k]!)}</span>
			<i style:height="{mayor > 1e-9 ? (errores[k]! / mayor) * ALTO + 2 : 2}px"></i>
			<b>
				<em class="oculto">con </em>{cuantos}<em class="oculto">
					{cuantos === 1 ? 'trozo' : 'trozos'}
				</em>
			</b>
		</button>
	{/each}
</div>

<style>
	path {
		fill: none;
		stroke: var(--linea);
	}
	.sumado {
		fill: var(--tinte);
		stroke: var(--acento);
	}
	.ahora {
		fill: var(--tinte);
		stroke: var(--acento);
		stroke-width: 2;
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
	.barras {
		display: grid;
		grid-auto-columns: 1fr;
		grid-auto-flow: column;
		height: 136px;
		margin-top: 0.5rem;
	}
	button {
		display: flex;
		flex-direction: column;
		align-items: stretch;
		justify-content: end;
		text-align: center;
		padding: 0;
		font-size: 0.8125rem;
		color: var(--gris);
		background: none;
		border: 0;
	}
	button span,
	b {
		font: 500 0.8125rem/1.6 var(--mono);
	}
	i {
		margin: 0 4px;
		background: var(--linea);
		border-radius: 2px 2px 0 0;
	}
	[aria-pressed='true'] {
		color: var(--acento);
	}
	[aria-pressed='true'] i {
		background: var(--acento);
	}
</style>
