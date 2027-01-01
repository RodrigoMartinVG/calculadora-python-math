<script lang="ts">
	import type { PropsFigura } from './figuras.ts';
	import { lista } from './numeros.ts';
	import Reloj, { type Marca, type Salto } from './Reloj.svelte';
	import Tamano from './Tamano.svelte';

	/** azar: de cada hora se salta siempre a la misma, y tarde o temprano se vuelve a empezar. */
	let { recorrido, actual, dicha, alElegir, alCambiar }: PropsFigura = $props();

	const paso = $derived(recorrido.pasos[actual]!);
	const v = $derived(paso.variables);
	const primero = $derived(recorrido.pasos[0]!.variables);
	const horas = $derived(Number(primero.horas));
	const fin = $derived(paso.devuelve !== undefined);
	const dados = $derived(lista(v.salida).map(Number));
	/** Desde la semilla, por dónde ha pasado. En la línea 5 ya ha saltado, y aún no lo ha apuntado. */
	const camino = $derived([
		Number(primero.semilla),
		...dados,
		...(paso.linea === 5 ? [Number(v.semilla)] : [])
	]);
	const esta = $derived(camino.at(-1)!);
	const marcas = $derived(
		new Map<number, Marca>([
			...camino.map((hora): [number, Marca] => [hora % horas, 'vista']),
			...(Number(dicha) >= 0 && dicha !== undefined && alElegir
				? [[Number(dicha), 'meta'] as [number, Marca]]
				: []),
			[esta % horas, 'ahora']
		])
	);
	const saltos = $derived(
		camino
			.slice(1)
			.map((a, i): Salto => ({ de: camino[i]! % horas, a, ahora: i === camino.length - 2 }))
	);
	const distintas = $derived(new Set(dados).size);
	const cambiar = (por: string, cuantos: string) =>
		alCambiar?.([primero.semilla!, cuantos, por, primero.mas!, primero.horas!], fin);
</script>

<Reloj
	{horas}
	dice="Un reloj de {horas} horas. Está en el {esta}"
	lado={320}
	{marcas}
	{saltos}
	alTocar={alElegir && ((hora) => alElegir(`${hora}`))}
/>
<p>
	{#if alElegir}
		Toca la hora a la que salta.
	{:else if dados.length}
		{dados.length}
		{dados.length === 1 ? 'número' : 'números'}, {distintas}
		{distintas === 1 ? 'hora distinta' : 'horas distintas'} de {horas}.
	{:else}
		Sale de la semilla, el {primero.semilla}.
	{/if}
</p>
{#if alCambiar}
	<div class="mandos">
		<Tamano
			que="por"
			tamanos={[5, 3, 6, 8, 13]}
			elegido={Number(primero.por)}
			alElegir={(por) => cambiar(`${por}`, primero.cuantos!)}
		/>
		<Tamano
			que="cuantos"
			tamanos={[6, 16]}
			elegido={Number(primero.cuantos)}
			alElegir={(cuantos) => cambiar(primero.por!, `${cuantos}`)}
		/>
	</div>
{/if}

<style>
	p {
		min-height: 1.25rem;
		margin: 0.75rem 0 0;
		text-align: center;
		font-size: 0.8125rem;
		color: var(--gris);
	}
	.mandos {
		display: flex;
		flex-wrap: wrap;
		justify-content: center;
		column-gap: 1.5rem;
	}
</style>
