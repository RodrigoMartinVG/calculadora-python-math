<script lang="ts">
	import type { PropsFigura } from './figuras.ts';
	import Histograma from './Histograma.svelte';
	import { leer } from './numeros.ts';
	import Tamano from './Tamano.svelte';

	/** barajar: las cartas, con las que ya están fijas, y cuántas veces sale cada orden. */
	let { recorrido, actual, alCambiar }: PropsFigura = $props();

	const primero = $derived(recorrido.pasos[0]!.variables);
	const cartas = $derived(leer(primero.lista) as string[]);
	const paso = $derived(recorrido.pasos[actual]!);
	const fin = $derived(paso.devuelve !== undefined);
	const i = $derived([7, 8].includes(paso.linea) ? Number(paso.variables.i) : null);
	const j = $derived(paso.linea === 8 ? Number(paso.variables.j) : null);

	/** En qué orden están, cada una con el sitio que tenía al principio. */
	const cambios = $derived(recorrido.pasos.slice(0, actual).filter(({ linea }) => linea === 8));
	const orden = $derived.by(() => {
		const van = cartas.map((_, lugar) => lugar);
		for (const { variables } of cambios) {
			const [a, b] = [Number(variables.i), Number(variables.j)];
			[van[a], van[b]] = [van[b]!, van[a]!];
		}
		return van;
	});
	const sueltas = $derived(
		cambios.length >= cartas.length - 1 && paso.linea !== 4 && paso.linea !== 5
			? 0
			: cartas.length - cambios.length
	);

	const ordenes = (quedan: number[]): number[][] =>
		quedan.length
			? quedan.flatMap((uno) =>
					ordenes(quedan.filter((otro) => otro !== uno)).map((resto) => [uno, ...resto])
				)
			: [[]];
	type Cuentas = Record<'bien' | 'mal', Record<string, number>>;
	const salen = $derived(recorrido.ademas as Cuentas | null);
	const mayor = $derived(
		salen ? Math.max(...Object.values(salen).flatMap((cuentas) => Object.values(cuentas))) : 1
	);
	const columnas = $derived((cual: 'bien' | 'mal') =>
		ordenes(cartas.map((_, lugar) => lugar)).map((suyo) => ({
			nombre: suyo.map((lugar) => cartas[lugar]).join(''),
			veces: salen![cual][`[${suyo.join(', ')}]`] ?? 0,
			ahora: cual === 'bien' && fin && suyo.join() === orden.join()
		}))
	);

	const escribir = (lista: string[]) => `[${lista.map((uno) => JSON.stringify(uno)).join(', ')}]`;
	const otra = () => alCambiar?.([escribir(cartas), `${(Number(primero.semilla) || 0) + 1}`], true);
</script>

<div
	class="mesa"
	style:--cuantas={cartas.length}
	role="img"
	aria-label="Las cartas: {orden.map((lugar) => cartas[lugar]).join(', ')}. {cartas.length -
		sueltas} ya en su sitio"
>
	{#each cartas as carta, id (id)}
		{const lugar = $derived(orden.indexOf(id))}
		<span
			class={{ fija: lugar >= sueltas, toca: lugar === i, sale: lugar === j }}
			style:left="{((lugar + 0.5) / cartas.length) * 100}%"
		>
			{carta}
		</span>
	{/each}
	{#each cartas as _, lugar (lugar)}
		<small class={{ toca: lugar === i }} style:left="{((lugar + 0.5) / cartas.length) * 100}%">
			{lugar + 1}
		</small>
	{/each}
</div>
{#if salen}
	<p>6000 veces, como la función</p>
	<Histograma
		columnas={columnas('bien')}
		{mayor}
		raya={6000 / columnas('bien').length}
		cada={cartas.length < 4 ? 1 : 0}
		alto={56}
		dice="Cuántas veces sale cada orden al barajar 6000 veces como la función: todas las columnas son casi iguales"
	/>
	<p>6000 veces, cambiando cada carta con cualquiera</p>
	<Histograma
		columnas={columnas('mal')}
		{mayor}
		raya={6000 / columnas('mal').length}
		cada={cartas.length < 4 ? 1 : 0}
		alto={56}
		dice="Cuántas veces sale cada orden cambiando cada carta con cualquiera: unas columnas son más altas que otras"
	/>
	<p class="nota-pie">La raya es lo que le toca a cada orden.</p>
{:else}
	<p class="nota-pie">Con más de cuatro cartas hay demasiados órdenes para dibujarlos.</p>
{/if}
{#if alCambiar}
	<div class="mandos">
		<button type="button" onclick={otra}>Otra baraja</button>
		<Tamano
			que="cartas"
			tamanos={[3, 4, 8]}
			elegido={cartas.length}
			alElegir={(cuantas) =>
				alCambiar([escribir([...'ABCDEFGH'].slice(0, cuantas)), primero.semilla!], fin)}
		/>
	</div>
{/if}

<style>
	.mesa {
		position: relative;
		height: 5.25rem;
		width: min(100%, calc(var(--cuantas) * 4rem));
		margin: 0 auto 0.5rem;
	}
	.mesa span,
	small {
		position: absolute;
		display: grid;
		place-items: center;
		width: min(3rem, calc(100% / var(--cuantas) - 0.25rem));
		transform: translateX(-50%);
	}
	.mesa span {
		height: 3.5rem;
		font: 500 1rem var(--mono);
		background: var(--papel);
		border: 1px solid var(--gris);
		border-radius: 6px;
		transition:
			left 0.5s var(--curva),
			background 0.3s,
			border-color 0.3s;
	}
	.mesa .fija {
		background: var(--tinte);
		border-color: var(--acento);
	}
	.mesa span.toca {
		border: 2px solid var(--acento);
	}
	.mesa .sale {
		color: var(--sobre-acento);
		background: var(--acento);
		border-color: var(--acento);
	}
	small {
		top: 3.75rem;
		font: 500 0.75rem/1.25rem var(--mono);
		color: var(--gris);
	}
	small.toca {
		color: var(--acento);
	}
	p {
		margin: 0 0 0.25rem;
		font-size: 0.8125rem;
		color: var(--gris);
	}
	.nota-pie {
		text-align: center;
	}
	.mandos {
		display: flex;
		flex-wrap: wrap;
		align-items: end;
		justify-content: center;
		column-gap: 1.5rem;
	}
</style>
