<script lang="ts">
	import { cifras } from './numeros.ts';

	/** Cinco sueldos. Al subir el último, la media se va con él, y la mediana no se mueve. */
	const SUELDOS = [12, 13, 15, 16];
	const ULTIMO = [19, 25, 40, 75, 150, 400, 1000];
	let cual = $state(0);
	const todos = $derived([...SUELDOS, ULTIMO[cual]!]);
	const media = $derived(todos.reduce((suma, x) => suma + x, 0) / todos.length);
	const MEDIANA = 15;
	const tope = $derived(Math.max(24, ULTIMO[cual]! * 1.05));
	const x = $derived((sueldo: number) => 12 + (sueldo / tope) * 316);
	const numero = (n: number) => cifras(Number(n.toFixed(1))).replace('.', ',');
</script>

<label>
	<span>La última gana <b>{cifras(ULTIMO[cual]! * 1000)} €</b></span>
	<input
		type="range"
		min="0"
		max={ULTIMO.length - 1}
		bind:value={cual}
		aria-valuetext="{cifras(ULTIMO[cual]! * 1000)} euros"
		style:--lleno="{(cual / (ULTIMO.length - 1)) * 100}%"
	/>
</label>
<svg
	viewBox="0 0 340 92"
	role="img"
	aria-label="Cinco sueldos en una recta. La media está en {numero(
		media
	)}, y la mediana, en {MEDIANA}"
>
	<path class="recta" d="M4 40H336" />
	{#each todos as sueldo, i (i)}
		<circle class={{ ultimo: i === 4 }} cx={x(sueldo)} cy="32" r="6" />
	{/each}
	<g style:transform="translateX({x(media)}px)">
		<path class="media" d="M0 42l7 12h-14z" />
	</g>
	<g style:transform="translateX({x(MEDIANA)}px)">
		<path class="mediana" d="M0 42v32" />
	</g>
	<text class="de-media" x={Math.max(34, Math.min(306, x(media)))} y="68">media</text>
	<text x={Math.max(30, x(MEDIANA))} y="86">mediana</text>
</svg>
<dl>
	<div class="media">
		<dt>La media</dt>
		<dd>{numero(media)}</dd>
	</div>
	<div>
		<dt>La mediana</dt>
		<dd>{MEDIANA}</dd>
	</div>
	<div>
		<dt>Ganan menos que la media</dt>
		<dd>{todos.filter((sueldo) => sueldo < media).length} de 5</dd>
	</div>
</dl>

<style>
	label {
		display: grid;
		gap: 0.25rem;
		width: min(100%, 20rem);
		margin-inline: auto;
		text-align: center;
		font-size: 0.875rem;
	}
	input {
		width: 100%;
		accent-color: var(--acento);
	}
	svg {
		display: block;
		width: min(100%, 28rem);
		margin: 0.75rem auto 0;
	}
	path {
		fill: none;
	}
	.recta {
		stroke: var(--texto);
		stroke-width: 1.5;
	}
	circle {
		fill: var(--papel);
		stroke: var(--gris);
		stroke-width: 1.5;
	}
	.ultimo {
		fill: var(--tinte);
		stroke: var(--acento);
	}
	circle,
	g,
	text {
		transition: all 0.4s var(--curva);
	}
	path.media {
		fill: var(--acento);
	}
	path.mediana {
		stroke: var(--texto);
		stroke-width: 1.5;
	}
	text {
		font: 500 12px var(--mono);
		text-anchor: middle;
		fill: var(--texto);
		/* Para que se lea aunque una raya le pase por detrás. */
		paint-order: stroke;
		stroke: var(--papel);
		stroke-width: 4px;
	}
	.de-media {
		fill: var(--acento);
	}
	dl {
		display: grid;
		gap: 0.25rem;
		width: min(100%, 20rem);
		margin: 0.5rem auto 0;
		font-size: 0.875rem;
	}
	div {
		display: flex;
		justify-content: space-between;
		gap: 1rem;
	}
	dt {
		color: var(--gris);
	}
	dd {
		margin: 0;
		font: 500 0.875rem/1.5 var(--mono);
	}
	.media dd {
		color: var(--acento);
	}
</style>
