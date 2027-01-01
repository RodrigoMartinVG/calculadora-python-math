<script lang="ts">
	import Ejes from './Ejes.svelte';
	import type { PropsFigura } from './figuras.ts';
	import { decir } from './numeros.ts';
	import Tamano from './Tamano.svelte';

	/** runge_kutta: un paso de cerca, con la cuesta que ve cada mirada, y debajo el camino entero. */
	let { recorrido, actual, alCambiar }: PropsFigura = $props();

	const inicio = $derived(recorrido.pasos[0]!.variables);
	const [t0, t1, pasos, y0] = $derived(
		[inicio.t0, inicio.t1, inicio.pasos, inicio.y].map(Number) as [number, number, number, number]
	);
	const h = $derived((t1 - t0) / pasos);
	const ademas = $derived(recorrido.ademas as { curva: number[]; euler: number });
	const verdad = $derived(
		ademas.curva.map((v, i) => ({ t: t0 + ((t1 - t0) * i) / (ademas.curva.length - 1), v }))
	);
	const paso = $derived(recorrido.pasos[actual]!);
	const fin = $derived(paso.devuelve !== undefined);

	const apuntados = $derived(
		recorrido.pasos
			.map(({ linea, variables }, i) => ({ linea, i, v: Number(variables.y) }))
			.filter(({ linea }) => linea === 11)
	);
	const camino = $derived([y0, ...apuntados.filter(({ i }) => i <= actual).map(({ v }) => v)]);
	/** El paso que se ve de cerca: el que se está dando o, entre uno y otro, el que se acaba de dar. */
	const avanzado = $derived(paso.linea === 11 || paso.linea === 4 || paso.linea === 12 || fin);
	const cual = $derived(Math.max(0, camino.length - (avanzado && camino.length > 1 ? 2 : 1)));
	const dado = $derived(avanzado && camino.length > 1);
	const t = $derived(t0 + cual * h);
	const sale = $derived(camino[cual]!);

	/** Lo que vio cada mirada de ese paso. Se saca de la línea que lo apunta, que ya las tiene todas. */
	const k = $derived.by(() => {
		const todas = recorrido.pasos[apuntados[cual]?.i ?? -1]?.variables;
		const vistas = dado ? 4 : Math.max(0, Math.min(4, paso.linea - 6));
		return [todas?.k1, todas?.k2, todas?.k3, todas?.k4].slice(0, vistas).map(Number);
	});
	const SITIOS = [0, 0.5, 0.5, 1];
	/** Dónde mira: cada una llega hasta allí con lo que vio la anterior. */
	const miradas = $derived(
		SITIOS.map((parte, i) => ({
			t: t + parte * h,
			y: i ? sale + parte * h * (k[i - 1] ?? NaN) : sale,
			cuesta: k[i]
		})).filter((una) => Number.isFinite(una.y))
	);
	const media = $derived(k.length === 4 ? (k[0]! + 2 * k[1]! + 2 * k[2]! + k[3]!) / 6 : undefined);
	/** La hoja no se mueve mientras se dan las miradas: se prepara para las cuatro. */
	const cabe = $derived.by(() => {
		const todas = recorrido.pasos[apuntados[cual]?.i ?? -1]?.variables;
		const suyas = [0, todas?.k1, todas?.k2, todas?.k3].map(
			(uno, i) => sale + SITIOS[i]! * h * Number(uno)
		);
		return [
			...suyas,
			sale + 0.11 * h * Number(todas?.k1),
			...[todas?.k2, todas?.k3, todas?.k4].flatMap((uno, i) =>
				[-0.11, 0.11].map((largo) => suyas[i + 1]! + largo * h * Number(uno))
			),
			apuntados[cual]?.v ?? sale,
			...verdad.filter((uno) => uno.t >= t - 1e-9 && uno.t <= t + h + 1e-9).map(({ v }) => v)
		];
	});
	const linea = (puntos: [number, number][]) =>
		`M${puntos.map(([a, b]) => `${a.toFixed(1)} ${b.toFixed(1)}`).join('L')}`;
	const error = $derived(Math.abs(camino.at(-1)! - ademas.curva.at(-1)!));
	const errorEuler = $derived(Math.abs(ademas.euler - ademas.curva.at(-1)!));
</script>

<Ejes
	desde={t}
	hasta={t + h}
	valores={cabe}
	alto={200}
	unidad="min"
	describe="Un paso de cerca, desde el minuto {decir(t)}. Las miradas ven {k
		.map((uno) => decir(uno))
		.join('; ')}"
>
	{#snippet children({ x, y })}
		<path
			class="verdad"
			d={linea(
				verdad
					.filter((uno) => uno.t >= t - 1e-9 && uno.t <= t + h + 1e-9)
					.map((uno) => [x(uno.t), y(uno.v)])
			)}
		/>
		{#each miradas as una, i (i)}
			{#if i}
				<path class="va" d="M{x(t)} {y(sale)}L{x(una.t)} {y(una.y)}" />
			{/if}
		{/each}
		{#if dado}
			<path class="paso" d="M{x(t)} {y(sale)}L{x(t + h)} {y(camino[cual + 1]!)}" />
		{/if}
		{#each miradas as una, i (i)}
			{const largo = $derived(h * 0.11)}
			{const ultima = $derived(!dado && i === miradas.length - 1)}
			{#if una.cuesta !== undefined}
				<path
					class={['cuesta', { ahora: !dado && i === k.length - 1 }]}
					d="M{x(una.t - (i === 0 ? 0 : largo))} {y(una.y - (i === 0 ? 0 : largo) * una.cuesta)}L{x(
						una.t + (i === 3 ? 0 : largo)
					)} {y(una.y + (i === 3 ? 0 : largo) * una.cuesta)}"
				/>
			{/if}
			<circle class={{ ahora: ultima }} cx={x(una.t)} cy={y(una.y)} r="4" />
		{/each}
	{/snippet}
</Ejes>
<ol>
	{#each ['Empieza', 'Medio', 'Medio', 'Acaba'] as sitio, i (i)}
		<li class={{ ahora: !dado && i === k.length - 1 }}>
			<span>{sitio}{i === 1 || i === 2 ? ' ×2' : ''}</span>
			<b>{k[i] === undefined ? '·' : decir(k[i]!, 3)}</b>
		</li>
	{/each}
	<li class={['media', { ahora: dado }]}>
		<span>Media</span><b>{media === undefined ? '·' : decir(media, 3)}</b>
	</li>
</ol>
<Ejes
	desde={t0}
	hasta={t1}
	valores={[...ademas.curva, y0, ...apuntados.map(({ v }) => v)]}
	alto={120}
	unidad="min"
	describe="El camino entero: {camino.length - 1} pasos de {pasos}, y va por {decir(
		camino.at(-1)!
	)}"
>
	{#snippet children({ x, y, arriba, abajo })}
		<rect
			x={Math.min(x(t), x(t + h))}
			y={arriba}
			width={Math.abs(x(t + h) - x(t))}
			height={abajo - arriba}
		/>
		<path class="verdad" d={linea(verdad.map((uno) => [x(uno.t), y(uno.v)]))} />
		<path class="paso" d={linea(camino.map((v, i) => [x(t0 + i * h), y(v)]))} />
		{#each camino as v, i (i)}
			<circle class={{ ahora: i === camino.length - 1 }} cx={x(t0 + i * h)} cy={y(v)} r="3" />
		{/each}
	{/snippet}
</Ejes>
<p>
	{#if fin}
		Ha mirado {4 * pasos} veces y se equivoca en {decir(error, 2)}. Euler, mirando las mismas, en
		{decir(errorEuler, 2)}.
	{:else}
		En fino, lo que pasa de verdad.
	{/if}
</p>
{#if alCambiar}
	<Tamano
		que="pasos"
		tamanos={[1, 2, 5, 10]}
		elegido={pasos}
		alElegir={(cuantos) =>
			alCambiar(
				[inicio.f ?? '', inicio.y ?? '', inicio.t0 ?? '', inicio.t1 ?? '', `${cuantos}`],
				fin
			)}
	/>
{/if}

<style>
	path {
		fill: none;
	}
	.verdad {
		stroke: var(--gris);
	}
	.va {
		stroke: var(--gris);
		stroke-dasharray: 2 4;
	}
	.paso {
		stroke: var(--acento);
		stroke-width: 2;
	}
	.cuesta {
		stroke: var(--gris);
		stroke-width: 4;
		stroke-linecap: round;
	}
	.cuesta.ahora {
		stroke: var(--acento);
	}
	circle {
		fill: var(--papel);
		stroke: var(--gris);
		stroke-width: 1.5;
	}
	circle.ahora {
		fill: var(--acento);
		stroke: var(--acento);
	}
	rect {
		fill: var(--tinte);
	}
	ol {
		display: grid;
		grid-template-columns: repeat(5, 1fr);
		margin: 0.25rem 0 0.75rem;
		padding: 0;
		border: 1px solid var(--linea);
		border-radius: 0.375rem;
		list-style: none;
		text-align: center;
	}
	li {
		display: grid;
		padding: 0.25rem 0;
		font-size: 0.75rem;
		color: var(--gris);
	}
	li + li {
		border-left: 1px solid var(--linea);
	}
	b {
		font: 500 0.875rem var(--mono);
		color: var(--texto);
	}
	li.ahora b {
		color: var(--acento);
	}
	p {
		min-height: 2.5rem;
		margin: 0.25rem 0 0;
		text-align: center;
		font-size: 0.8125rem;
		color: var(--gris);
	}
</style>
