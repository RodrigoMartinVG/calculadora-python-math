<script lang="ts">
	import type { PropsFigura } from './figuras.ts';
	import Histograma from './Histograma.svelte';
	import { leer, sinComillas } from './numeros.ts';
	import Red from './Red.svelte';
	import Tamano from './Tamano.svelte';

	/** encadenar: las palabras con sus flechas, y qué parte del tiempo lleva en cada una. */
	let { recorrido, actual, alCambiar }: PropsFigura = $props();

	const primero = $derived(recorrido.pasos[0]!.variables);
	const sigue = $derived(leer(primero.sigue) as Record<string, string[]>);
	const palabras = $derived([
		...new Set(Object.entries(sigue).flatMap(([una, van]) => [una, ...van]))
	]);
	const paso = $derived(recorrido.pasos[actual]!);
	const fin = $derived(paso.devuelve !== undefined && !recorrido.error);
	const pasos = $derived(Number(primero.pasos));
	const camino = $derived([
		sinComillas(primero.estado),
		...recorrido.pasos
			.slice(0, actual + 1)
			.filter(({ linea }) => linea === 8)
			.map(({ variables }) => sinComillas(variables.estado))
	]);
	const esta = $derived(camino.at(-1)!);
	/** Mientras elige, la flecha por la que llegó ya no importa. */
	const viene = $derived(paso.linea === 8 || fin ? camino.at(-2) : undefined);

	const flechas = $derived(
		Object.entries(sigue).flatMap(([uno, van]) =>
			[...new Set(van)].map((otro) => ({
				uno,
				otro,
				peso: van.filter((una) => una === otro).length,
				ahora: uno === viene && otro === esta
			}))
		)
	);
	const larga = $derived(recorrido.ademas as Record<string, number> | null);
	const columnas = $derived(
		palabras.map((nombre) => ({
			nombre,
			veces: camino.filter((una) => una === nombre).length / camino.length,
			ahora: nombre === esta,
			meta: larga?.[nombre] ?? (larga ? 0 : undefined)
		}))
	);
	const cambiar = (estado: string, cuantos: number, semilla: string) =>
		alCambiar?.([escrita, JSON.stringify(estado), `${cuantos}`, semilla], fin);
	const escrita = $derived(
		`{${Object.entries(sigue)
			.map(
				([una, van]) =>
					`${JSON.stringify(una)}: [${van.map((otra) => JSON.stringify(otra)).join(', ')}]`
			)
			.join(', ')}}`
	);
</script>

<Red
	cual="encadenar {palabras.join()}"
	puntos={palabras.map((nombre) => ({ nombre, clase: nombre === esta ? 'ahora' : undefined }))}
	lineas={[]}
	{flechas}
	dice="Las palabras, con una flecha a cada una de las que les han seguido. Está en {esta}"
	alTocar={alCambiar && ((nombre) => cambiar(nombre, pasos, primero.semilla!))}
	tocable={(nombre) => nombre in sigue}
/>
<p class="frases">
	{camino.length > 14 ? '… ' : ''}{camino.slice(-14).join(' ')}
</p>
<Histograma
	{columnas}
	mayor={Math.max(0.3, ...columnas.flatMap(({ veces, meta = 0 }) => [veces, meta]))}
	alto={64}
	dice="Qué parte del tiempo lleva en cada palabra, con una marca en la que le tocará a la larga"
/>
<p>La raya es la parte que le tocará a la larga.</p>
{#if alCambiar}
	<div class="mandos">
		<button
			type="button"
			onclick={() =>
				cambiar(sinComillas(primero.estado), pasos, `${(Number(primero.semilla) || 0) + 1}`)}
		>
			Otra frase
		</button>
		<Tamano
			que="pasos"
			tamanos={[12, 60, 600]}
			elegido={pasos}
			alElegir={(cuantos) => cambiar(sinComillas(primero.estado), cuantos, primero.semilla!)}
		/>
	</div>
{/if}

<style>
	p {
		margin: 0;
		text-align: center;
		font-size: 0.8125rem;
		color: var(--gris);
	}
	.frases {
		display: grid;
		align-items: center;
		height: 2.75rem;
		margin: 0.5rem 0;
		color: var(--texto);
	}
	.mandos {
		display: flex;
		flex-wrap: wrap;
		align-items: end;
		justify-content: center;
		column-gap: 1.5rem;
	}
</style>
