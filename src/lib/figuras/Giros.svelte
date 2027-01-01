<script lang="ts">
	import type { PropsFigura } from './figuras.ts';
	import { decir, lista } from './numeros.ts';

	/**
	 * dft: cada medida es un paso, en una dirección que va girando. Si la señal gira al mismo ritmo,
	 * los pasos se empujan unos a otros y se acaba lejos. Si no, se deshacen y se vuelve al principio.
	 */
	let { recorrido, actual, alCambiar }: PropsFigura = $props();

	type Punto = [number, number];
	const paso = $derived(recorrido.pasos[actual]!);
	const fin = $derived(paso.devuelve !== undefined && !recorrido.error);
	const senal = $derived(lista(recorrido.pasos[0]!.variables.senal).map(Number));
	const n = $derived(senal.length);
	/** Dónde se está después de cada medida, con la onda que da `k` vueltas. */
	const camino = $derived((k: number) => {
		const puntos: Punto[] = [[0, 0]];
		for (const [i, medida] of senal.entries()) {
			const angulo = (-2 * Math.PI * k * i) / n;
			const [x, y] = puntos.at(-1)!;
			puntos.push([x + medida * Math.cos(angulo), y + medida * Math.sin(angulo)]);
		}
		return puntos;
	});
	const todos = $derived(senal.map((_, k) => camino(k)));
	const k = $derived(Number(paso.variables.k ?? 0));
	/** Cuántas medidas se han sumado ya con esta onda. */
	const sumadas = $derived.by(() => {
		const hasta = recorrido.pasos.slice(0, actual);
		const empieza = hasta.findLastIndex(({ linea }) => linea === 8);
		if (empieza < 0 || paso.linea === 7 || paso.linea === 8) return 0;
		return hasta.slice(empieza).filter(({ linea }) => linea === 10).length;
	});
	const puntos = $derived((todos[k] ?? [[0, 0]]).slice(0, sumadas + 1));
	const [llegaX, llegaY] = $derived(puntos.at(-1)!);
	const hechas = $derived(
		fin ? n : recorrido.pasos.slice(0, actual).filter(({ linea }) => linea === 11).length
	);
	const fuerzas = $derived(todos.map((uno) => Math.hypot(...uno.at(-1)!)));
	const ahora = $derived(paso.linea === 10 ? Number(paso.variables.i) : -1);

	const LADO = 220;
	const MEDIO = LADO / 2;
	const lejos = $derived(Math.max(1, ...todos.flat().map(([x, y]) => Math.hypot(x, y))));
	const px = $derived((x: number) => MEDIO + (x / lejos) * (MEDIO - 10));
	const py = $derived((y: number) => MEDIO - (y / lejos) * (MEDIO - 10));
	const alta = $derived(Math.max(1, ...senal.map(Math.abs)));
	const fuerte = $derived(Math.max(1, ...fuerzas));

	const LENTA = 1;
	const RAPIDA = 3;
	const mezclar = (lenta: number, rapida: number) =>
		Array.from({ length: 8 }, (_, i) =>
			Math.round(
				lenta * Math.cos((LENTA * i * Math.PI) / 4) + rapida * Math.cos((RAPIDA * i * Math.PI) / 4)
			)
		);
	let mezcla = $state({ lenta: 10, rapida: 6 });
	/** Los mandos solo valen mientras la señal sea la que ellos hacen. */
	const suya = $derived(String(mezclar(mezcla.lenta, mezcla.rapida)) === String(senal));
	const ONDAS = [
		{ cual: 'lenta', nombre: 'La de 1 vuelta' },
		{ cual: 'rapida', nombre: 'La de 3 vueltas' }
	] as const;
	function mover(cual: 'lenta' | 'rapida', cuanto: number) {
		mezcla[cual] = cuanto;
		alCambiar?.([`[${mezclar(mezcla.lenta, mezcla.rapida).join(', ')}]`], true);
	}
</script>

<svg
	class="senal"
	viewBox="0 0 {n * 20} 60"
	role="img"
	aria-label="La señal: {senal.map((x) => decir(x)).join(', ')}"
>
	<path class="eje" d="M0 30H{n * 20}" />
	{#each senal as medida, i (i)}
		<path
			class={['medida', { ahora: i === ahora, ya: i < sumadas }]}
			d="M{i * 20 + 10} 30V{30 - (medida / alta) * 26}"
		/>
	{/each}
</svg>
<svg
	class="camino"
	viewBox="0 0 {LADO} {LADO}"
	role="img"
	aria-label="Con {k} vueltas, después de {sumadas} medidas, a {decir(
		Math.hypot(llegaX, llegaY),
		4
	)} del principio"
>
	<circle class="lejos" cx={MEDIO} cy={MEDIO} r={MEDIO - 10} />
	<path class="eje" d="M{MEDIO} 0V{LADO}M0 {MEDIO}H{LADO}" />
	{#if sumadas}
		<path class="pasos" d="M{puntos.map(([x, y]) => `${px(x)} ${py(y)}`).join('L')}" />
		{#each puntos.slice(1, -1) as [x, y], i (i)}
			<circle class="paso" cx={px(x)} cy={py(y)} r="2.5" />
		{/each}
		<path class="total" d="M{MEDIO} {MEDIO}L{px(llegaX)} {py(llegaY)}" />
	{/if}
	<circle class="llega" cx={px(llegaX)} cy={py(llegaY)} r="4.5" />
</svg>
<p aria-live="polite">
	{k === 1 ? '1 vuelta' : `${k} vueltas`}: a
	<b>{decir(Math.hypot(llegaX, llegaY), 4)}</b> del principio
</p>
<ol class="fuerzas" aria-label="Lo lejos que se acaba con cada onda">
	{#each fuerzas as fuerza, cual (cual)}
		<li class={{ esta: cual === k && !fin }}>
			{#if cual < hechas}<i style:height="{(fuerza / fuerte) * 100}%"></i>{:else}<span></span>{/if}
			<b>{cual < hechas ? decir(fuerza, 3) : ''}</b>
			<span>{cual}</span>
		</li>
	{/each}
</ol>
{#if alCambiar && n === 8}
	<div class="mandos">
		{#each ONDAS as { cual, nombre } (cual)}
			<label>
				<span>{nombre}</span>
				<input
					type="range"
					min="0"
					max="10"
					step="1"
					value={mezcla[cual]}
					style:--lleno="{mezcla[cual] * 10}%"
					oninput={(e) => mover(cual, e.currentTarget.valueAsNumber)}
				/>
				<output>{suya ? mezcla[cual] : '–'}</output>
			</label>
		{/each}
	</div>
{/if}

<style>
	svg {
		display: block;
		width: 100%;
		margin: 0 auto;
	}
	.senal {
		max-width: 18rem;
		height: 3.75rem;
	}
	.camino {
		max-width: 15rem;
	}
	path,
	.lejos {
		fill: none;
	}
	.eje {
		stroke: var(--linea);
	}
	.lejos {
		stroke: var(--linea);
		stroke-dasharray: 3 4;
	}
	.medida {
		stroke: var(--tenue);
		stroke-width: 5;
	}
	.ya {
		stroke: var(--gris);
	}
	.ahora {
		stroke: var(--acento);
	}
	.pasos {
		stroke: var(--gris);
		stroke-linejoin: round;
	}
	.paso {
		fill: var(--gris);
	}
	.total {
		stroke: var(--acento);
		stroke-width: 2;
	}
	.llega {
		fill: var(--acento);
	}
	p {
		margin: 0.25rem 0 0.75rem;
		text-align: center;
		font-size: 0.8125rem;
		color: var(--gris);
	}
	p b {
		font-weight: 500;
		color: var(--texto);
	}
	.fuerzas {
		display: flex;
		justify-content: center;
		gap: 0.25rem;
		margin: 0;
		padding: 0;
		list-style: none;
	}
	li {
		display: grid;
		flex: 0 1 2.25rem;
		grid-template-rows: 3.5rem auto auto;
		justify-items: center;
		min-width: 0;
		margin: 0;
		font-size: 0.6875rem;
		color: var(--gris);
	}
	li i {
		align-self: end;
		width: 0.875rem;
		background: var(--tinte);
		border-top: 1px solid var(--acento);
	}
	li b {
		min-height: 1rem;
		font-family: var(--mono);
		font-weight: 400;
		color: var(--texto);
	}
	li span {
		font-family: var(--mono);
	}
	.esta span {
		font-weight: 600;
		color: var(--acento);
	}
	.mandos {
		display: grid;
		gap: 0.25rem;
		max-width: 19rem;
		margin: 0.75rem auto 0;
	}
	label {
		display: grid;
		grid-template-columns: 6.5rem minmax(0, 1fr) 1.5rem;
		align-items: center;
		gap: 0.5rem;
		font-size: 0.8125rem;
		color: var(--gris);
	}
	input {
		width: 100%;
		min-width: 0;
	}
	output {
		font-family: var(--mono);
		color: var(--texto);
	}
</style>
