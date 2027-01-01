<script lang="ts">
	import type { PropsFigura } from './figuras.ts';
	import { leer } from './numeros.ts';
	import Tamano from './Tamano.svelte';

	/** quien_queda: los sitios de la cola, en círculo. Quien pasa al final se sienta en el primer hueco de detrás. */
	let { recorrido, actual, dicha, alElegir, alCambiar }: PropsFigura = $props();

	const paso = $derived(recorrido.pasos[actual]!);
	const primero = $derived(recorrido.pasos[0]!.variables);
	const personas = $derived(leer(primero.personas) as string[]);
	const cada = $derived(Number(primero.cada));
	const fin = $derived(paso.devuelve !== undefined && !recorrido.error);
	/** Al terminar, la cola ya está vacía: se enseña la de justo antes. */
	const v = $derived((fin ? recorrido.pasos[actual - 1]! : paso).variables);
	const datos = $derived((leer(v['corro.datos']) as (string | null)[]) ?? personas.map(() => null));
	const frente = $derived(Number(v['corro.primero'] ?? 0));
	const cuantos = $derived(Number(v['corro.cuantos'] ?? 0));
	const hechos = $derived(recorrido.pasos.slice(0, actual));
	/** Cuántas veces ha avanzado la aguja: así da vueltas siempre hacia el mismo lado. */
	const avances = $derived(hechos.filter(({ linea }) => linea === 29 || linea === 30).length);
	const fuera = $derived(
		hechos
			.filter(({ linea }) => linea === 30)
			.map(
				({ variables }) =>
					(leer(variables['corro.datos']) as string[])[Number(variables['corro.primero'])]!
			)
	);
	/** Por qué número va la cuenta. Con la pregunta abierta, todavía no ha empezado. */
	const cuenta = $derived.by(() => {
		if (![28, 29, 30].includes(paso.linea) || alElegir) return null;
		const ronda = hechos.findLastIndex(({ linea }) => linea === 27);
		return hechos.slice(ronda).filter(({ linea }) => linea === 29).length + 1;
	});
	const sitios = $derived(
		datos.map((quien, i) => {
			const giro = (2 * Math.PI * i) / datos.length;
			return {
				quien,
				x: 50 + 40 * Math.sin(giro),
				y: 50 - 40 * Math.cos(giro),
				esta: (i - frente + datos.length) % datos.length < cuantos,
				va: i === frente && cuantos > 0
			};
		})
	);

	const NOMBRES = ['Ana', 'Leo', 'Eva', 'Hugo', 'Iris', 'Luz', 'Nico', 'Sara', 'Teo', 'Vera'];
	const alguien = $derived([
		...personas,
		...NOMBRES.filter((nombre) => !personas.includes(nombre))
	]);
	const cambiar = (cuantas: number, por: number) =>
		alCambiar?.(
			[
				`[${alguien
					.slice(0, cuantas)
					.map((nombre) => JSON.stringify(nombre))
					.join(', ')}]`,
				`${por}`
			],
			fin
		);
</script>

<div class="corro" role="group" aria-label="El corro: {cuantos} personas">
	<div class="borde"></div>
	{#if cuantos}
		<div class="aguja" style:transform="rotate({(avances * 360) / datos.length}deg)"></div>
	{/if}
	{#each sitios as { quien, x, y, esta, va }, i (i)}
		<svelte:element
			this={alElegir && esta ? 'button' : 'span'}
			type={alElegir && esta ? 'button' : undefined}
			class={[
				'sitio',
				{
					vacio: !esta,
					va: esta && va && !fin,
					queda: fin && va,
					dicha: esta && !!alElegir && quien === dicha
				}
			]}
			style:left="{x}%"
			style:top="{y}%"
			role={alElegir && esta ? 'button' : undefined}
			tabindex={alElegir && esta ? 0 : undefined}
			onclick={alElegir && esta ? () => alElegir(quien!) : undefined}
		>
			{esta ? quien : ''}<small>{i}</small>
		</svelte:element>
	{/each}
	<div class="centro">
		{#if cuenta}<b>{cuenta}</b>{:else if fin}<span>queda</span>{/if}
	</div>
</div>
<p>
	{#if fuera.length}
		Se {fuera.length === 1 ? 'ha' : 'han'} ido: {fuera.join(', ')}.
	{:else}
		La aguja señala a quien va primero.
	{/if}
</p>
{#if alCambiar && !alElegir}
	<div class="mandos">
		<Tamano
			que="Personas"
			tamanos={[3, 4, 5, 6, 7, 8]}
			elegido={personas.length}
			alElegir={(n) => cambiar(n, cada)}
		/>
		<Tamano
			que="Se va el"
			tamanos={[1, 2, 3, 4, 5]}
			elegido={cada}
			alElegir={(n) => cambiar(personas.length, n)}
		/>
	</div>
{/if}

<style>
	.corro {
		position: relative;
		width: min(20rem, 100%);
		margin-inline: auto;
		aspect-ratio: 1;
	}
	.borde {
		position: absolute;
		inset: 10%;
		border: 1px solid var(--linea);
		border-radius: 50%;
	}
	.sitio {
		position: absolute;
		display: grid;
		place-items: center;
		min-width: 3.25rem;
		height: 1.875rem;
		min-height: 0;
		padding: 0 0.5rem;
		font: 500 0.8125rem var(--mono);
		color: var(--texto);
		background: var(--papel);
		border: 1px solid var(--gris);
		border-radius: 6px;
		transform: translate(-50%, -50%);
		transition:
			background 0.3s,
			border-color 0.3s;
	}
	small {
		position: absolute;
		top: calc(100% + 1px);
		font-size: 0.625rem;
		font-weight: 400;
		line-height: 1;
		padding: 0 0.1875rem;
		color: var(--gris);
		background: var(--papel);
	}
	button.sitio:hover {
		border-color: var(--acento);
	}
	.vacio {
		border: 1px dashed var(--tenue);
	}
	.va {
		background: var(--tinte);
		border-color: var(--acento);
	}
	.dicha {
		border: 1.5px dashed var(--acento);
	}
	.queda {
		color: var(--sobre-acento);
		background: var(--acento);
		border-color: var(--acento);
	}
	.aguja {
		position: absolute;
		left: calc(50% - 0.75px);
		bottom: 50%;
		width: 1.5px;
		height: 27%;
		background: linear-gradient(var(--acento) 45%, transparent 45%);
		transform-origin: 50% 100%;
		transition: transform 0.5s var(--curva);
	}
	.aguja::before {
		content: '';
		position: absolute;
		top: -2px;
		left: -3.5px;
		border: 4px solid transparent;
		border-top: 0;
		border-bottom: 7px solid var(--acento);
	}
	.centro {
		position: absolute;
		inset: 0;
		display: grid;
		place-items: center;
		font-size: 0.8125rem;
		color: var(--gris);
		pointer-events: none;
	}
	b {
		font: 500 1.75rem var(--mono);
		color: var(--texto);
	}
	p {
		min-height: 1.3125rem;
		margin: 0.5rem 0 0;
		text-align: center;
		font-size: 0.8125rem;
		color: var(--gris);
	}
	.mandos {
		display: flex;
		flex-wrap: wrap;
		justify-content: center;
		gap: 0 2rem;
	}
</style>
