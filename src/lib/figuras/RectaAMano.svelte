<script lang="ts">
	import Ejes from './Ejes.svelte';
	import { decir } from './numeros.ts';

	/** Los cinco viajes del ascensor, y una recta que se mueve con dos mandos. Hay que acertarla. */
	const PISOS = [1, 2, 3, 4, 5];
	const SEGUNDOS = [4, 5, 9, 10, 12];
	const MEJOR = 1.9;
	let empieza = $state(4);
	let sube = $state(1);
	const sale = $derived((pisos: number) => empieza + sube * pisos);
	const suma = $derived(PISOS.reduce((total, p, i) => total + (sale(p) - SEGUNDOS[i]!) ** 2, 0));
	const hecho = $derived(suma < MEJOR + 0.005);
	const MANDOS = $derived([
		{ que: 'Puertas', valor: empieza, tope: 8, pon: (v: number) => (empieza = v) },
		{ que: 'Por piso', valor: sube, tope: 4, pon: (v: number) => (sube = v) }
	]);
</script>

<Ejes
	desde={0}
	hasta={5.5}
	valores={[0, 16]}
	alto={230}
	unidad="pisos"
	describe="Cinco viajes y una recta que empieza en {decir(empieza)} y sube {decir(sube)} por piso"
>
	{#snippet children(e)}
		{#each PISOS as p, i (p)}
			{const [medido, recta] = $derived([e.y(SEGUNDOS[i]!), e.y(sale(p))])}
			{const lado = $derived(Math.abs(medido - recta))}
			<rect
				x={e.x(p) - (p > 2 ? lado : 0)}
				y={Math.min(medido, recta)}
				width={lado}
				height={lado}
			/>
		{/each}
		<path d="M{e.x(0)} {e.y(sale(0))}L{e.x(5.5)} {e.y(sale(5.5))}" />
		{#each PISOS as p, i (p)}<circle cx={e.x(p)} cy={e.y(SEGUNDOS[i]!)} r="4.5" />{/each}
	{/snippet}
</Ejes>
<p aria-live="polite">
	Los cuadrados suman <b>{decir(suma, 3)}</b>.
	{hecho ? 'Ya no se puede bajar más: esa es la recta.' : 'Bájalo todo lo que puedas.'}
</p>
{#each MANDOS as { que, valor, tope, pon } (que)}
	<label>
		<span>{que}: <b>{decir(valor)}</b> segundos</span>
		<input
			type="range"
			min="0"
			max={tope}
			step="0.1"
			value={valor}
			oninput={(evento) => pon(evento.currentTarget.valueAsNumber)}
			style:--lleno="{(valor / tope) * 100}%"
		/>
	</label>
{/each}

<style>
	path {
		fill: none;
		stroke: var(--acento);
		stroke-width: 2;
	}
	rect {
		fill: var(--tinte);
		stroke: var(--acento);
	}
	circle {
		fill: var(--texto);
	}
	p {
		min-height: 2.5rem;
		margin: 0.5rem 0 0;
		text-align: center;
		font-size: 0.8125rem;
		color: var(--gris);
	}
	b {
		font-weight: 500;
		color: var(--texto);
	}
	label {
		display: grid;
		gap: 0.25rem;
		margin-top: 0.5rem;
		font-size: 0.8125rem;
		color: var(--gris);
	}
</style>
