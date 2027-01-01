<script lang="ts">
	import { decir } from './numeros.ts';

	/** Las gotas de un grifo, una detrás de otra. El rato entre ellas sale de la misma cuenta. */
	const CUANTAS = 14;
	let abierto = $state(2.8);
	const ratos = $derived.by(() => {
		let x = 0.5;
		const todos = Array.from({ length: 600 }, () => (x = abierto * x * (1 - x)));
		return todos.slice(-CUANTAS);
	});
	/** El rato entre dos gotas: un poco más de lo que dice la cuenta, para que nunca caigan juntas. */
	const sitios = $derived.by(() => {
		const total = ratos.reduce((a, b) => a + b + 0.15, 0);
		let va = 0;
		return [0, ...ratos.map((uno) => (va += uno + 0.15) / total)];
	});
	const distintos = $derived(new Set(ratos.map((uno) => uno.toFixed(3))).size);
	const suena = $derived(
		distintos === 1
			? 'Tic, tic, tic. Un solo rato, siempre igual.'
			: distintos <= 4
				? `${distintos === 2 ? 'Tic-tac, tic-tac' : 'Un compás más largo'}. ${distintos} ratos distintos, en el mismo orden.`
				: 'Sin ritmo. Ningún rato se repite.'
	);
</script>

<svg
	viewBox="0 0 340 84"
	role="img"
	aria-label="Las gotas de un grifo. {distintos > 4
		? 'Ningún'
		: distintos} rato distinto entre gotas"
>
	<path class="tiempo" d="M10 58H330" />
	{#each sitios as sitio, i (i)}
		<path
			class="gota"
			d="M0 -14c5 8 7 11 7 15a7 7 0 0 1 -14 0c0 -4 2 -7 7 -15z"
			transform="translate({10 + 320 * sitio} 34) scale(0.8)"
		/>
		<path class="marca" d="M{10 + 320 * sitio} 53v10" />
	{/each}
	<text x="330" y="78" text-anchor="end">el tiempo →</text>
</svg>
<p aria-live="polite">{suena}</p>
<label>
	<span>El grifo, abierto en {decir(abierto)}</span>
	<input
		type="range"
		min="2.8"
		max="3.9"
		step="0.05"
		style:--lleno="{((abierto - 2.8) / 1.1) * 100}%"
		bind:value={abierto}
	/>
</label>

<style>
	svg {
		display: block;
		width: 100%;
		max-width: 30rem;
		margin: 0 auto;
	}
	path {
		fill: none;
	}
	.tiempo {
		stroke: var(--tenue);
	}
	.marca {
		stroke: var(--gris);
	}
	.gota {
		fill: var(--acento);
	}
	text {
		font-size: 11px;
		fill: var(--gris);
	}
	p {
		min-height: 1.5rem;
		margin: 0.25rem 0 0.75rem;
		text-align: center;
		font-size: 0.875rem;
	}
	label {
		display: grid;
		gap: 0.25rem;
		font-size: 0.8125rem;
		color: var(--gris);
	}
</style>
